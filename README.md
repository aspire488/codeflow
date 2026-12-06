# CodeFlow

<p align="center">
  <a href="https://codeflow-app-sigma.vercel.app">
    <img src="docs/images/dashboard-dark.png" width="820" alt="CodeFlow v1.3 dashboard: the next lesson, its C program with the marigold program-counter triangle on the last line, the program's real output, and the course map">
  </a>
</p>

<p align="center">
  <strong>Learn programming by following the execution, not memorising the syntax.</strong>
  <br>
  <a href="https://codeflow-app-sigma.vercel.app">Launch CodeFlow</a> ·
  <a href="#what-you-can-do">Explore features</a> ·
  <a href="#run-locally">Run locally</a> ·
  <a href="LICENSE">MIT License</a>
</p>

<p align="center">
  <img src="https://img.shields.io/badge/RELEASE-v1.3.0-238636?style=for-the-badge" alt="Release v1.3.0">
  <img src="https://img.shields.io/badge/STACK-Vanilla%20JS-f1e05a?style=for-the-badge" alt="Vanilla JavaScript">
  <img src="https://img.shields.io/badge/LICENSE-MIT-1685d4?style=for-the-badge" alt="MIT license">
</p>

---

CodeFlow is a browser-based programming learning workspace for beginners. It turns passive reading into an active loop:

<p align="center">
  <strong>CHOOSE → UNDERSTAND → PREDICT → TRACE → PRACTISE → REVIEW</strong>
</p>

It covers **C Programming, HTML, CSS, JavaScript and the first module of Data Structures in C**, with a focus on the foundations taught to early-semester computer science students.

## At a glance

| 81 topics | 219 quiz questions | 38 output predictions | 124 DSA visualizations |
|:---:|:---:|:---:|:---:|
| C · HTML · CSS · JS · DSA | 3 per quiz, explained | Checked against gcc | Computed by running the algorithm |

## What you can do

| Learning area | What it provides |
| --- | --- |
| **Topics** | Browse 81 topics in collapsible subject groups, with live search |
| **Lessons** | Concept, example code with its real output, and line-by-line notes that highlight the line they explain |
| **Quizzes** | 219 explained multiple-choice questions, 3 per topic |
| **Predict the Output** | Predict what a C program prints; all 38 answers are checked against gcc |
| **C Visualizer** | Step through a program line by line, plus flow, pointer and recursion views |
| **DSA Visualizer** | 124 data structure and algorithm visualizations, computed by running the real algorithm |
| **DSA in C: Foundations** | 8 lessons with compiled, gcc-verified C programs (modules 2 to 11 arrive in v1.4) |
| **Challenge Path** | 12 stages with XP and unlocks: run a loop one action at a time, then predict outputs |
| **Code Structure** | Paste C, HTML, CSS or JavaScript and see its blocks as a tree; it explains structure, it does not find bugs |
| **Study Assistant** | A rule-based assistant over a curated knowledge base, not a language model |
| **Review Mistakes** | Topics you got wrong come back until you get them right |
| **Progress** | Subject progress, quiz results and XP, explained on first run instead of shown as zeros |
| **Installable PWA** | Install the app and revisit its cached shell offline |

## Screenshots

<p align="center">
  <img src="docs/images/dashboard-dark.png" width="820" alt="CodeFlow dashboard in dark mode: the next lesson, its C program with the marigold program-counter triangle on the last line, the program's real output, and a map of all 81 topics">
</p>

| Lesson with line-by-line notes | Paper-and-ink light theme |
| --- | --- |
| <img src="docs/images/lesson-dark.png" alt="A C lesson: concept list, example code with numbered lines, and its recorded output"> | <img src="docs/images/dashboard-light.png" alt="The dashboard in the light theme: warm paper background, ink text, dark code panel"> |

| C Visualizer on a phone | Challenge Path | DSA Visualizer |
| --- | --- | --- |
| <img src="docs/images/visualizer-mobile.png" width="260" alt="The C Visualizer at 390px wide, with the step controls pinned to the bottom of the screen"> | <img src="docs/images/challenge-path.png" alt="Challenge Path: stage 1 open, the other 11 stages unlock in order"> | <img src="docs/images/dsa-visualizer.png" alt="The DSA Visualizer catalogue of 124 algorithms"> |

## The learning loop

1. Pick a topic from the subject explorer.
2. Learn the concept through a focused lesson and example.
3. Predict the result before revealing the answer.
4. Use a visualiser to inspect supported execution paths.
5. Test understanding with quizzes and practice.
6. Track completion and performance in the progress dashboard.

Progress is stored in the browser using `localStorage`. The hosted app does not require an account, API key or backend service.

## Built with

- **Frontend:** HTML, CSS and vanilla JavaScript.
- **Navigation:** Hash-based client-side routing.
- **Content:** Local structured lesson and quiz data.
- **Persistence:** Browser `localStorage`.
- **Offline support:** Service worker and web app manifest.
- **Quality checks:** Node's built-in test runner and Playwright.

No frontend framework and no runtime API dependency.

## Run locally

**Requirements:** Node.js and npm.

```bash
git clone https://github.com/aspire488/codeflow.git
cd codeflow
npm install
npm run dev
```

For a static-server run:

```bash
npm run serve
```

The static server defaults to `http://127.0.0.1:4173`.

## Test and build

```bash
npm test
npx playwright install chromium
npm run test:e2e
npm run build
```

### v1.3.0 verification

Run locally on the release commit before deploying.

| Verification | Result |
| --- | ---: |
| Unit tests (`npm test`) | **186 passed** |
| Playwright checks, desktop and phone (`npx playwright test`) | **114 passed, 2 skipped** (one phone-only and one desktop-only check per viewport) |
| Output predictions compiled and run with gcc | **38 of 38 match** |
| C walkthrough final outputs compared with gcc | **53 of 53 match** |
| DSA Foundations programs compiled and run with gcc | **8 of 8** |

The browser suites cover every screen at 320 to 1920px, keyboard navigation and the skip link, the light and dark themes, lessons, quizzes, Predict the Output, the visualizers, Challenge Path, the study assistant and progress. v1.1.0 is tagged as [v1.1.0](https://github.com/aspire488/codeflow/releases/tag/v1.1.0); see the [changelog](CHANGELOG.md) for v1.3.

## Scope and limitations

CodeFlow is a learning aid, not a general-purpose programming runtime.

- **Visualisation is scoped.** Computed traces cover documented examples such as a supported `for` loop, factorial recursion and a pointer demonstration. Other lesson examples use authored walkthrough data.
- **The logic analyser is heuristic.** It is not a compiler, static proof engine or complete bug detector.
- **The study assistant is rule-based.** It searches a curated knowledge base; it is not an LLM and makes no model/API calls.
- **Challenge Path is a vertical slice.** Stage 1 is an interactive stepper; stages 2 to 12 are output predictions.
- **DSA in C is partial.** Module 1 (Foundations) ships with 8 lessons; modules 2 to 11 and the DSA arena are held for v1.4. The 124-algorithm DSA Visualizer is complete.
- **Progress is browser-local.** There is no account sync or cross-device persistence.
- **The Python backend and Electron folders are not part of the hosted product** and are not covered by production browser verification.
- Automated accessibility checks are not a WCAG conformance certification. Performance has not been independently benchmarked.

## Contributing

See [CONTRIBUTING.md](CONTRIBUTING.md). Keep the frontend framework-free, keep learning content in the data layer, and run the unit and browser suites before submitting changes.

## License

MIT. See [LICENSE](LICENSE).

---

<p align="center">
  <sub>Built to make the logic visible. <a href="https://codeflow-app-sigma.vercel.app">Open CodeFlow ↗</a></sub>
</p>
