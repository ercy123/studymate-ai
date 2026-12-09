# 📘 StudyMate AI

**Turn any notes or PDF into a complete study kit (summary, key concepts, flashcards, quiz and an AI tutor) in seconds.**

Built by **Lee Sangyong** and **Yu Sihyang** for the [Build Your First AI App](https://build-your-first-ai-app.devpost.com/) hackathon.

- **Live demo:** https://GITHUB_USER.github.io/studymate-ai/
- **One-click demo (no API key needed):** https://GITHUB_USER.github.io/studymate-ai/?demo

![StudyMate AI summary view](screenshots/summary.png)

## The problem

Students spend more time *organizing* what they need to study than actually studying. Turning a 30-page lecture PDF into summaries, flashcards and practice questions takes hours, and most students skip it, even though active recall (flashcards and quizzes) is one of the most effective ways to learn.

## What it does

1. **Add material:** upload a PDF or TXT file, or paste notes.
2. **Generate a study kit** with one click:
   - **Summary** and **key concepts** with definitions
   - **Flashcards:** flip with a click; use ← → to move between cards
   - **Quiz:** 5 multiple-choice questions, scored, with an explanation for every answer
   - **Ask the tutor:** a chat that answers *only from your material* and says so when the answer isn't there
3. **Choose the output language** (English, Korean, Spanish, Japanese) and the **level** (beginner, intermediate or advanced).
4. **Download** the whole kit as Markdown to keep or print.

## How AI is used

| Feature | How |
|---|---|
| Study kit generation | One call to **Google Gemini** (`gemini-2.5-flash` by default) with a structured prompt and `responseMimeType: application/json`, so the model returns a JSON object that the app checks before showing it |
| Grounded tutor | Multi-turn chat with a system instruction that contains the student's material and limits answers to it, which reduces hallucination |
| Personalization | The prompt adapts to the chosen language and learner level |

## Tech stack

- Plain **HTML, CSS and JavaScript**: no build step and no backend
- **Google Gemini API** (free tier from Google AI Studio)
- **PDF.js** (Mozilla) to extract text from PDFs in the browser
- Hosted on **GitHub Pages**

Your API key is stored only in your browser (`localStorage`) and is sent only to Google's API.

## Run it

**Online:** open the live demo link above.

**Locally:**
```bash
git clone https://github.com/GITHUB_USER/studymate-ai.git
cd studymate-ai
python -m http.server 8000     # or just double-click index.html
# open http://localhost:8000
```

**Live AI mode:**
1. Get a free API key at https://aistudio.google.com/app/apikey
2. Click **⚙ API settings**, paste the key and save.
3. Upload your own PDF or notes and click **Generate study kit**.

**Demo mode:** without a key, click **Use sample notes**, then **Generate study kit**, or open `?demo`. A pre-built kit for the sample photosynthesis notes shows every feature.

## Project structure

```
index.html   page layout
style.css    styles
app.js       app logic: PDF reading, Gemini calls, flashcards, quiz, tutor chat, export
sample.js    sample notes and the demo-mode study kit
screenshots/ images for the README and the Devpost gallery
```

## Challenges

- **Getting reliable structured output.** We used Gemini's JSON response mode, described the exact schema in the prompt and checked the result (for example, every quiz answer index must point to a real option) before rendering.
- **Keeping the tutor honest.** The material goes into the system instruction, and the model is told to say "not in your material" rather than guess.
- **Making it testable without a key.** Judges and classmates may not have an API key, so we added a demo mode and a `?demo` link.

## What's next

- OCR for scanned PDFs
- Spaced-repetition scheduling for flashcards
- Saving several study kits and tracking quiz scores over time

## Credits and third-party resources

- [Google Gemini API](https://ai.google.dev/): language model
- [PDF.js](https://github.com/mozilla/pdf.js) by Mozilla (Apache-2.0): PDF text extraction, loaded from the jsDelivr CDN
- AI coding assistant: Claude Code helped write parts of the code; the team designed the app, chose the features and reviewed and tested the code.

## Team

- **Lee Sangyong**
- **Yu Sihyang**

## License

[MIT](LICENSE)
