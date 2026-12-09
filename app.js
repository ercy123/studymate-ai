// StudyMate AI — client-side app. Calls the Google Gemini API directly from the browser.
// No backend: the user's API key stays in localStorage and is sent only to Google.

const $ = (id) => document.getElementById(id);
const MAX_CHARS = 60000; // keep prompts well inside the model's context window
const DEFAULT_MODEL = "gemini-2.5-flash";

const state = {
  kit: null,        // { title, summary, concepts[], flashcards[], quiz[] }
  source: "",       // the text the kit was built from
  card: 0,
  chat: [],         // [{ role: "user" | "model", text }]
  demo: false,
};

// ---------- settings ----------
const settings = {
  get key() { return localStorage.getItem("sm_key") || ""; },
  set key(v) { v ? localStorage.setItem("sm_key", v) : localStorage.removeItem("sm_key"); },
  get model() { return localStorage.getItem("sm_model") || DEFAULT_MODEL; },
  set model(v) { localStorage.setItem("sm_model", v || DEFAULT_MODEL); },
};

function refreshBadge() {
  const b = $("modeBadge");
  if (settings.key) { b.textContent = `Live AI · ${settings.model}`; b.className = "badge"; }
  else { b.textContent = "Demo mode — add a free Gemini key in ⚙ for live AI"; b.className = "badge demo"; }
}

$("settingsBtn").onclick = () => {
  $("apiKey").value = settings.key;
  $("modelName").value = settings.model;
  $("settingsDlg").showModal();
};
$("saveSettings").onclick = () => { settings.key = $("apiKey").value.trim(); settings.model = $("modelName").value.trim(); refreshBadge(); };
$("clearKey").onclick = () => { settings.key = ""; refreshBadge(); };

// ---------- input ----------
const updateCount = () => {
  const n = $("sourceText").value.length;
  $("charCount").textContent = `${n.toLocaleString()} characters` + (n > MAX_CHARS ? ` (only the first ${MAX_CHARS.toLocaleString()} will be used)` : "");
};
$("sourceText").addEventListener("input", updateCount);
$("sampleBtn").onclick = () => { $("sourceText").value = window.SAMPLE_NOTES; $("fileStatus").textContent = "Sample: Photosynthesis lecture notes"; updateCount(); };

$("fileInput").addEventListener("change", async (e) => {
  const file = e.target.files[0];
  if (!file) return;
  $("fileStatus").textContent = `Reading ${file.name}…`;
  try {
    const text = file.name.toLowerCase().endsWith(".pdf") ? await readPdf(file) : await file.text();
    if (!text.trim()) throw new Error("No text found. Scanned (image-only) PDFs are not supported yet.");
    $("sourceText").value = text;
    $("fileStatus").textContent = `Loaded ${file.name}`;
    updateCount();
  } catch (err) {
    $("fileStatus").textContent = "";
    showError(`Could not read the file: ${err.message}`);
  }
});

async function readPdf(file) {
  const pdfjs = window.pdfjsLib;
  if (!pdfjs) throw new Error("PDF reader failed to load. Check your internet connection.");
  pdfjs.GlobalWorkerOptions.workerSrc = "https://cdn.jsdelivr.net/npm/pdfjs-dist@3.11.174/build/pdf.worker.min.js";
  const pdf = await pdfjs.getDocument({ data: await file.arrayBuffer() }).promise;
  const pages = [];
  for (let i = 1; i <= pdf.numPages; i++) {
    const content = await (await pdf.getPage(i)).getTextContent();
    pages.push(content.items.map((it) => it.str).join(" "));
  }
  return pages.join("\n\n");
}

function showError(msg) { const e = $("errorBox"); e.textContent = msg; e.hidden = !msg; }

// ---------- Gemini ----------
async function gemini(contents, { json = false, system } = {}) {
  const url = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(settings.model)}:generateContent`;
  const body = {
    contents,
    generationConfig: { temperature: 0.4, ...(json ? { responseMimeType: "application/json" } : {}) },
  };
  if (system) body.systemInstruction = { parts: [{ text: system }] };
  const res = await fetch(url, {
    method: "POST",
    headers: { "Content-Type": "application/json", "x-goog-api-key": settings.key },
    body: JSON.stringify(body),
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    const msg = data?.error?.message || res.statusText;
    if (res.status === 429) throw new Error("Rate limit reached on the free tier. Wait a minute and try again.");
    if (res.status === 400 && /API key/i.test(msg)) throw new Error("The API key is not valid. Check it in ⚙ API settings.");
    if (res.status === 404) throw new Error(`Model "${settings.model}" was not found. Pick another model in ⚙ API settings.`);
    throw new Error(msg);
  }
  const text = data?.candidates?.[0]?.content?.parts?.map((p) => p.text || "").join("") || "";
  if (!text) throw new Error("The model returned an empty answer (it may have been blocked by safety filters). Try different material.");
  return text;
}

function kitPrompt(source, lang, level) {
  return `You are an expert teacher. Build a study kit from the STUDY MATERIAL below for a ${level} learner.
Write every value in ${lang}. Use only facts found in the material.

Return JSON exactly in this shape:
{
  "title": "short title of the topic",
  "summary": "a clear 4-6 sentence summary",
  "concepts": [{"term": "...", "definition": "one sentence"}],          // 5-8 items
  "flashcards": [{"front": "question or term", "back": "short answer"}], // 8-12 items
  "quiz": [{"question": "...", "options": ["A","B","C","D"], "answer": 0, "explanation": "why the answer is right"}] // 5 items, answer = index 0-3
}

STUDY MATERIAL:
"""
${source}
"""`;
}

function validateKit(k) {
  const ok = k && typeof k.summary === "string" && Array.isArray(k.concepts) && Array.isArray(k.flashcards) && Array.isArray(k.quiz);
  if (!ok) throw new Error("The AI answer was not in the expected format. Please try again.");
  k.quiz = k.quiz.filter((q) => Array.isArray(q.options) && q.options.length >= 2 && Number.isInteger(q.answer) && q.answer >= 0 && q.answer < q.options.length);
  k.title = k.title || "Study kit";
  return k;
}

// ---------- generate ----------
$("generateBtn").onclick = async () => {
  showError("");
  const source = $("sourceText").value.trim().slice(0, MAX_CHARS);
  if (source.length < 80) return showError("Please add some study material first (at least a paragraph), or click “Use sample notes”.");

  const btn = $("generateBtn");
  btn.disabled = true; btn.innerHTML = '<span class="spinner"></span> Generating…';
  try {
    if (!settings.key) {
      if (source !== window.SAMPLE_NOTES.trim()) {
        throw new Error("Demo mode only works with the sample notes. Add a free Gemini API key in ⚙ API settings to use your own material.");
      }
      await new Promise((r) => setTimeout(r, 700));
      state.kit = structuredClone(window.SAMPLE_KIT);
      state.demo = true;
    } else {
      const raw = await gemini([{ role: "user", parts: [{ text: kitPrompt(source, $("langSelect").value, $("levelSelect").value) }] }], { json: true });
      state.kit = validateKit(JSON.parse(raw.replace(/^```json\s*|```$/g, "")));
      state.demo = false;
    }
    state.source = source; state.card = 0; state.chat = [];
    render();
  } catch (err) {
    showError(err.message);
  } finally {
    btn.disabled = false; btn.textContent = "✨ Generate study kit";
  }
};

// ---------- render ----------
const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

function render() {
  const k = state.kit;
  $("resultCard").hidden = false;
  $("kitTitle").textContent = k.title;
  $("summaryText").textContent = k.summary;
  $("conceptList").innerHTML = k.concepts.map((c) => `<li><b>${esc(c.term)}</b> — ${esc(c.definition)}</li>`).join("");
  showCard();
  renderQuiz();
  $("chatLog").innerHTML = "";
  addMsg("model", state.demo
    ? "Hi! I'm your tutor (demo mode). Try: “Where does the oxygen come from?”"
    : "Hi! Ask me anything about your material.", false);
  selectTab("summary");
  $("resultCard").scrollIntoView({ behavior: "smooth" });
}

function selectTab(name) {
  document.querySelectorAll(".tabs button").forEach((b) => b.classList.toggle("active", b.dataset.tab === name));
  document.querySelectorAll(".tab").forEach((t) => (t.hidden = t.id !== `tab-${name}`));
}
document.querySelectorAll(".tabs button").forEach((b) => (b.onclick = () => selectTab(b.dataset.tab)));

// flashcards
function showCard() {
  const cards = state.kit.flashcards;
  const c = cards[state.card];
  $("flashcard").classList.remove("flipped");
  $("cardFront").textContent = c.front;
  $("cardBack").textContent = c.back;
  $("cardIndex").textContent = `${state.card + 1} / ${cards.length}`;
}
const moveCard = (d) => { const n = state.kit.flashcards.length; state.card = (state.card + d + n) % n; showCard(); };
$("flashcard").onclick = () => $("flashcard").classList.toggle("flipped");
$("flashcard").onkeydown = (e) => {
  if (e.key === " " || e.key === "Enter") { e.preventDefault(); $("flashcard").classList.toggle("flipped"); }
  if (e.key === "ArrowRight") moveCard(1);
  if (e.key === "ArrowLeft") moveCard(-1);
};
$("nextCard").onclick = () => moveCard(1);
$("prevCard").onclick = () => moveCard(-1);

// quiz
function renderQuiz() {
  $("quizScore").textContent = "";
  $("quizBox").innerHTML = state.kit.quiz.map((q, i) => `
    <div class="q">
      <p>${i + 1}. ${esc(q.question)}</p>
      ${q.options.map((o, j) => `<label><input type="radio" name="q${i}" value="${j}"> ${esc(o)}</label>`).join("")}
      <div class="why" hidden>${esc(q.explanation || "")}</div>
    </div>`).join("");
}
$("checkQuiz").onclick = () => {
  let score = 0;
  state.kit.quiz.forEach((q, i) => {
    const box = $("quizBox").children[i];
    const picked = box.querySelector("input:checked");
    box.querySelectorAll("label").forEach((l, j) => {
      l.classList.toggle("correct", j === q.answer);
      l.classList.toggle("wrong", picked && j === +picked.value && j !== q.answer);
    });
    box.querySelector(".why").hidden = false;
    if (picked && +picked.value === q.answer) score++;
  });
  $("quizScore").textContent = `Score: ${score} / ${state.kit.quiz.length}`;
};
$("retryQuiz").onclick = renderQuiz;

// tutor chat
function addMsg(role, text, record = true) {
  const d = document.createElement("div");
  d.className = `msg ${role === "user" ? "user" : "ai"}`;
  d.textContent = text;
  $("chatLog").appendChild(d);
  $("chatLog").scrollTop = $("chatLog").scrollHeight;
  if (record) state.chat.push({ role, text });
  return d;
}

$("chatForm").onsubmit = async (e) => {
  e.preventDefault();
  const q = $("chatInput").value.trim();
  if (!q) return;
  $("chatInput").value = "";
  addMsg("user", q);
  const pending = addMsg("model", "Thinking…", false);
  try {
    let answer;
    if (state.demo || !settings.key) {
      const hit = window.SAMPLE_QA.find((x) => x.keys.some((k) => q.toLowerCase().includes(k)));
      answer = hit ? hit.answer : "Demo mode has a few canned answers (try asking about oxygen, the Calvin cycle, chlorophyll, limiting factors or ATP). Add a free Gemini API key in ⚙ to ask anything.";
      await new Promise((r) => setTimeout(r, 400));
    } else {
      const system = `You are a patient tutor. Answer in ${$("langSelect").value} using ONLY the study material below. ` +
        `If the answer is not in the material, say so and suggest what to look up. Keep answers short and clear.\n\nSTUDY MATERIAL:\n"""\n${state.source}\n"""`;
      const contents = state.chat.slice(-10).map((m) => ({ role: m.role, parts: [{ text: m.text }] }));
      answer = await gemini(contents, { system });
    }
    pending.textContent = answer;
    state.chat.push({ role: "model", text: answer });
  } catch (err) {
    pending.textContent = `⚠ ${err.message}`;
    state.chat.pop(); // drop the unanswered question so history stays valid
  }
};

// export
$("exportBtn").onclick = () => {
  const k = state.kit;
  const md = [
    `# ${k.title}`, "", "## Summary", k.summary, "", "## Key concepts",
    ...k.concepts.map((c) => `- **${c.term}** — ${c.definition}`), "", "## Flashcards",
    ...k.flashcards.map((c) => `- Q: ${c.front}\n  A: ${c.back}`), "", "## Quiz",
    ...k.quiz.map((q, i) => `${i + 1}. ${q.question}\n${q.options.map((o, j) => `   ${"ABCD"[j] || j + 1}) ${o}`).join("\n")}\n   Answer: ${"ABCD"[q.answer] || q.answer + 1} — ${q.explanation || ""}`),
    "", "_Generated with StudyMate AI_",
  ].join("\n");
  const a = document.createElement("a");
  a.href = URL.createObjectURL(new Blob([md], { type: "text/markdown" }));
  a.download = `${k.title.replace(/[^\p{L}\p{N}]+/gu, "-")}-study-kit.md`;
  a.click();
  URL.revokeObjectURL(a.href);
};

refreshBadge();
updateCount();

// ?demo in the URL loads the sample and builds the kit right away (handy for judges);
// ?demo&tab=quiz opens a given tab.
const params = new URLSearchParams(location.search);
if (params.has("demo")) {
  $("sampleBtn").click();
  $("generateBtn").click();
  const tab = params.get("tab");
  if (tab) setTimeout(() => selectTab(tab), 900);
}
