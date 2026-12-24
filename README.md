# THE FIRST FIVE: The Post-Grad Financial Navigator

[**Live Demo**](https://rochelwang1205.github.io/the-first-five/)

THE FIRST FIVE (TF5) is an online simulator that walks students through four money decisions they may face in the first five years after college: repaying student loans, choosing a retirement contribution, renting a first apartment, and using an unexpected bonus. Each choice gets short feedback on its trade-offs, and the last page recaps the choices and lists resources for learning more.

THE FIRST FIVE（TF5）是線上財務學習模擬器，帶學生走過畢業後五年內可能遇到的四個財務決定：償還學貸、提撥退休金、租第一間房子，以及運用意外獎金。每個選擇都會說明其中的取捨，最後一頁回顧所有選擇，並提供延伸學習資源。

![TF5 screenshot](./public/images/screenshot.png)

> For educational purposes only. This is not financial or investment advice.
> 內容僅供教育用途，不構成任何財務或投資建議。

## Why we built it

Digital finance is growing quickly and financial fraud is common, yet many people never learn the basics. Younger people in particular face a gap between how they think about money and how they act on it. TF5 lets high school and college students think through these decisions before they have to make them.

## Tech stack

| Area | Tool |
| --- | --- |
| UI | React 19, React Bootstrap, Bootstrap 5 (Sass) |
| Routing | React Router (hash routes, so GitHub Pages needs no rewrite rules) |
| State | Zustand, saved in `sessionStorage` |
| Animation | CSS keyframes, AOS |
| Build and tests | Vite, Vitest, Testing Library, ESLint |
| Hosting | GitHub Pages |

## Getting started

Requires Node.js 22.22.2 or later (22.x), or 24.15 or later.

```bash
npm install
npm run dev
```

| Command | What it does |
| --- | --- |
| `npm run dev` | Start the dev server |
| `npm run build` | Build to `dist/` |
| `npm run preview` | Serve the build locally |
| `npm run lint` | Run ESLint |
| `npm test` | Run the tests |
| `npm run deploy` | Build, then publish `dist/` to the `gh-pages` branch |

Merging to `main` does not update the live site. Run `npm run deploy` to publish.

## Project structure

```
src/
├── components/Layout/   page frame, navigation, footer
├── data/scenarios.js    scenario text, options and feedback
├── features/            one folder or file per page
├── routes/Router.jsx    routes, generated from the scenario list
├── store/               the player's choices
├── styles/              Bootstrap theme and global styles
└── test/                data checks and full-journey tests
```

To add a scenario, append an entry to `src/data/scenarios.js` with the next `id`, and put its illustration in `src/assets/illustration/`. The route, progress counter and recap follow from the list.

## Team

- **Rochelle Wang**, engineer: [GitHub](https://github.com/rochelwang1205), [Twitter](https://twitter.com/RochelWang4)
- **Sophie Wang**, visual designer: visual identity and UI

## References

- [esteban_site](https://github.com/3stbn/esteban_site) and its [video](https://www.youtube.com/watch?v=XGLRr7hrr1w)
- [iThome 鐵人賽系列文章](https://ithelp.ithome.com.tw/users/20130695/ironman/5397)
