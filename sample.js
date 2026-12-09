// Sample notes and a pre-built study kit used in Demo mode (no API key needed).
// The demo kit was written by the team for the sample notes below; with an API key
// the app generates a new kit from whatever material you provide.
window.SAMPLE_NOTES = `Photosynthesis — Lecture Notes (Biology 101)

Photosynthesis is the process by which plants, algae and some bacteria convert light energy into chemical energy stored in glucose. The overall equation is:
6 CO2 + 6 H2O + light energy -> C6H12O6 + 6 O2.

It takes place in the chloroplast. Chlorophyll, the green pigment in the thylakoid membranes, absorbs mostly red and blue light and reflects green light.

Stage 1 — Light-dependent reactions (thylakoid membranes):
- Light excites electrons in chlorophyll (Photosystem II and Photosystem I).
- Water is split (photolysis), releasing O2 as a by-product.
- The electron transport chain pumps H+ ions, and ATP synthase makes ATP.
- NADP+ is reduced to NADPH.

Stage 2 — Light-independent reactions / Calvin cycle (stroma):
- The enzyme RuBisCO fixes CO2 onto RuBP (carbon fixation).
- ATP and NADPH from stage 1 are used to make G3P, which builds glucose.
- RuBP is regenerated so the cycle can continue.

Limiting factors: light intensity, CO2 concentration and temperature. Increasing one factor raises the rate only until another factor becomes limiting.

Why it matters: photosynthesis produces the oxygen we breathe, forms the base of most food chains and removes CO2 from the atmosphere.`;

window.SAMPLE_KIT = {
  title: "Photosynthesis — Biology 101",
  summary: "Photosynthesis turns light energy into chemical energy (glucose) inside chloroplasts. It runs in two stages: the light-dependent reactions in the thylakoid membranes split water, release oxygen and make ATP and NADPH; the Calvin cycle in the stroma then uses that ATP and NADPH, with the enzyme RuBisCO, to fix CO2 into sugar. Its rate is limited by light, CO2 and temperature, and it supplies the planet's oxygen and the base of most food chains.",
  concepts: [
    { term: "Chloroplast", definition: "The organelle where photosynthesis happens; contains thylakoids and stroma." },
    { term: "Chlorophyll", definition: "Green pigment that absorbs red and blue light and reflects green." },
    { term: "Light-dependent reactions", definition: "Stage 1 in the thylakoids: splits water, releases O2, makes ATP and NADPH." },
    { term: "Calvin cycle", definition: "Stage 2 in the stroma: uses ATP and NADPH to fix CO2 into G3P and glucose." },
    { term: "RuBisCO", definition: "The enzyme that fixes CO2 onto RuBP in the Calvin cycle." },
    { term: "Limiting factor", definition: "The factor (light, CO2 or temperature) in shortest supply that caps the rate." }
  ],
  flashcards: [
    { front: "What is the overall equation of photosynthesis?", back: "6 CO2 + 6 H2O + light → C6H12O6 + 6 O2" },
    { front: "Where do the light-dependent reactions occur?", back: "In the thylakoid membranes of the chloroplast" },
    { front: "Where does the Calvin cycle occur?", back: "In the stroma of the chloroplast" },
    { front: "Where does the O2 released by photosynthesis come from?", back: "From splitting water (photolysis) in the light-dependent reactions" },
    { front: "Which two molecules carry energy from stage 1 to stage 2?", back: "ATP and NADPH" },
    { front: "What does RuBisCO do?", back: "Fixes CO2 onto RuBP — the first step of the Calvin cycle" },
    { front: "Why do leaves look green?", back: "Chlorophyll reflects green light while absorbing red and blue" },
    { front: "Name the three limiting factors of photosynthesis.", back: "Light intensity, CO2 concentration and temperature" }
  ],
  quiz: [
    { question: "Which gas is released as a by-product of photosynthesis?", options: ["Carbon dioxide", "Oxygen", "Nitrogen", "Hydrogen"], answer: 1, explanation: "O2 is released when water is split in the light-dependent reactions." },
    { question: "What is the main role of the Calvin cycle?", options: ["Splitting water", "Absorbing light", "Fixing CO2 into sugar", "Making chlorophyll"], answer: 2, explanation: "The Calvin cycle uses ATP and NADPH to turn CO2 into G3P and glucose." },
    { question: "Which colours of light does chlorophyll absorb most?", options: ["Green and yellow", "Red and blue", "Only green", "Infrared"], answer: 1, explanation: "Chlorophyll absorbs red and blue light and reflects green." },
    { question: "Raising light intensity stops increasing the rate when…", options: ["The plant runs out of chlorophyll", "Another factor such as CO2 becomes limiting", "Oxygen levels drop", "Glucose is used up"], answer: 1, explanation: "Once light is plentiful, CO2 or temperature becomes the limiting factor." },
    { question: "Which enzyme fixes carbon dioxide?", options: ["ATP synthase", "Amylase", "RuBisCO", "Catalase"], answer: 2, explanation: "RuBisCO attaches CO2 to RuBP in the Calvin cycle." }
  ]
};

// Canned tutor answers for Demo mode (keyword-matched against the sample notes).
window.SAMPLE_QA = [
  { keys: ["oxygen", "o2"], answer: "The oxygen comes from water. In the light-dependent reactions water is split (photolysis), and O2 is released as a by-product." },
  { keys: ["calvin", "stroma", "rubisco"], answer: "The Calvin cycle happens in the stroma. RuBisCO fixes CO2 onto RuBP, then ATP and NADPH from stage 1 turn it into G3P, which builds glucose. RuBP is regenerated so the cycle continues." },
  { keys: ["green", "chlorophyll", "colour", "color"], answer: "Chlorophyll absorbs mostly red and blue light and reflects green light, so leaves look green." },
  { keys: ["limit", "rate", "temperature", "light intensity"], answer: "The rate is limited by light intensity, CO2 concentration and temperature. Raising one only helps until another becomes the limiting factor." },
  { keys: ["atp", "nadph", "energy"], answer: "ATP and NADPH are made in the light-dependent reactions and carry energy to the Calvin cycle, where they are used to build sugar." }
];
