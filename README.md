# MindMesh

**Discover how your brain learns, then read anything in a way that fits it.**

Live demo: https://m1ndm3sh.vercel.app/

MindMesh is an AI-powered learning tool. A 45-second quiz with no typing works out your *cognitive learning profile*. MindMesh then uses a large language model to rewrite any text or PDF to match that profile, with a dyslexia-friendly reading mode, key takeaways, and auto-generated diagrams and charts.

---

## How it works

```
Landing ─▶ 3 micro-tasks (~45s) ─▶ Cognitive profile card ─▶ Content Transformer
```

### 1. Micro-task quiz (no typing, no forms)

| Task | What it measures | How |
|---|---|---|
| **Modality Check** | `visual` vs `verbal` | You choose between a paragraph and a bullet/diagram explanation of how a bicycle works |
| **Overwhelm Check** | `low` / `medium` / `high` threshold | You read a dense quantum-physics paragraph. MindMesh times how long you stay (< 4s = low, 4–10s = medium, > 10s = high; it moves on by itself at 12s) |
| **Processing Order** | `example_first` vs `theory_first` | You choose which explanation of lossy compression clicked faster |

A progress bar shows which task you're on.

### 2. Cognitive profile

Your answers map to one of four learner types:

| Type | Typical profile |
|---|---|
| ⚡ **The Spark** | Visual, examples first, low overwhelm threshold |
| 🏛️ **The Architect** | Verbal, theory first, high threshold |
| 🗺️ **The Mapper** | Visual, theory first |
| 📖 **The Storyteller** | Verbal, examples first |

The profile card shows:
- Type name, icon, description and trait badges (modality, threshold, processing order)
- An **analogy domain picker** (Sports, Cooking, Gaming, Music, Movies, Travel). The AI then explains concepts through analogies from the world you choose.
- **Sharing:** download a PNG share card (made with `html2canvas`), plus share buttons for Instagram (downloads the image), Facebook, LinkedIn and X
- **Retake Quiz**

### 3. Content Transformer (AI)

Paste text or **upload a PDF** (text is extracted in the browser with PDF.js), then click **Transform for My Brain**.

| Feature | Description |
|---|---|
| **Cognitive Load Score** | The AI rates the text's complexity from 1 to 10 with a one-line reason. It's shown as an animated meter (Easy / Moderate / Dense) and warns you if the text is dense. |
| **Profile-adapted rewrite** | Visual learners get bullets and tables, verbal learners get prose. Examples-first learners get the example before the theory, theory-first learners the reverse. A low threshold means small chunks with secondary details collapsed behind *Show more*. |
| **Analogies** | Uses only your chosen analogy domain |
| **Key Takeaways** | 3 takeaways (each 15 words or fewer) chosen for your learner type |
| **Word-count badge** | e.g. "Cognitive load reduced by 42% · 800 → 460 words" |
| **Auto diagram** | If the rewrite describes a diagram, it's turned into a Mermaid flowchart |
| **Visual extras** (visual learners only) | 🗺️ Concept map (Mermaid), 📊 concept importance bar chart, 🥧 content breakdown pie chart (Recharts) |
| **Original / Adapted toggle** | Compare the rewrite with the source text |
| **Loading messages per type** | e.g. "⚡ Cutting the fluff…", "🗺️ Drawing your map…" |

### 4. Dyslexia-friendly mode

A toggle in the transformer output (your choice is remembered in `localStorage`):
- **OpenDyslexic** font
- Wider letter spacing (0.05em) and word spacing (0.3em), line height 2
- Shorter lines (max 65 characters wide)
- Text split into chunks of up to 3 sentences
- **Line focus:** the chunk under your cursor is highlighted

### 5. Other

- Light/dark theme toggle (saved in `localStorage`)
- Fade-in screen transitions, purple glow styling
- Responsive two-column layout

---

## Is it AI-based?

**Yes.** All content analysis and rewriting uses **Llama 3.3 70B** (`llama-3.3-70b-versatile`) through the **Groq API**. Each transformation makes up to 7 LLM calls:

1. Cognitive load score
2. Profile-adapted rewrite
3. Key takeaways (runs alongside 2)
4. Diagram description → Mermaid code (only if the rewrite includes a diagram)
5–7. Concept map, concept importance and content breakdown (visual learners only, run in parallel)

The quiz and learner-type assignment are **rule-based**, not AI.

---

## Tech stack

- **React 18** + **Vite 6**
- **Tailwind CSS 3**
- **Groq API** (Llama 3.3 70B)
- **Mermaid** for diagrams, **Recharts** for charts
- **PDF.js** (from a CDN) for PDF text extraction
- **html2canvas** for the share image
- **OpenDyslexic** and **Inter** fonts

## Project structure

```
src/
├── App.jsx                  # Screen router: landing → tasks → profile → transformer
├── main.jsx                 # Entry point, wraps the app in ThemeProvider
├── index.css                # Global styles, animations, prose styling
├── context/ThemeContext.jsx # Light/dark state (saved in localStorage)
└── components/
    ├── Landing.jsx          # Hero page
    ├── MicroTasks.jsx       # The 3 profiling tasks
    ├── ProfileCard.jsx      # Learner type, analogy picker, sharing
    ├── Transformer.jsx      # AI pipeline, dyslexia mode, charts, markdown renderer
    └── ThemeToggle.jsx
```

## Getting started

```bash
npm install
echo "GROQ_API_KEY=your_groq_key_here" > .env
npm run dev
```

You can get a free key at https://console.groq.com. Other scripts: `npm run build` and `npm run preview`.

### How the API key is kept private

The browser never talks to Groq directly. It sends requests to `/api/groq`, a Vercel serverless function ([api/groq.js](api/groq.js)) that adds the key on the server. During `npm run dev`, a small Vite plugin in `vite.config.js` serves the same handler locally. The model and generation settings are fixed on the server, and each request is limited to 60,000 characters.

**Deploying to Vercel:** add `GROQ_API_KEY` under *Project → Settings → Environment Variables*. Don't use a `VITE_` prefix, because Vite builds any `VITE_` variable into the public JavaScript.

## Privacy

MindMesh has no accounts and no database. Text you transform is sent to Groq to be processed and isn't saved by MindMesh. Only your theme and dyslexia-mode preferences are kept, in your browser's `localStorage`.
