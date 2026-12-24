# THE FIRST FIVE: The Post-Grad Financial Navigator

[**Live Demo**](https://rochelwang1205.github.io/the-first-five/)

THE FIRST FIVE (TF5) is an online simulator, in English and Traditional Chinese, that walks students in Taiwan through four money decisions they may face in the first five years after college: repaying student loans, choosing a labor pension contribution, renting a first apartment, and using an year-end bonus. Each choice gets short feedback on its trade-offs, and the last page recaps the choices and lists resources for learning more.

THE FIRST FIVE（TF5）是線上財務學習模擬器，提供繁體中文與英文，帶台灣的學生走過畢業後五年內可能遇到的四個財務決定：償還學貸、決定是否自願提繳勞工退休金、租第一間房子，以及運用年終獎金。每個選擇都會說明其中的取捨，最後一頁回顧所有選擇，並提供延伸學習資源。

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
| State | Zustand: choices in `sessionStorage`, language in `localStorage` |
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

Every push to `main` that passes the checks is published to the live site by GitHub Actions. `npm run deploy` does the same by hand.

## Project structure

```
src/
├── components/Layout/   page frame, navigation, footer
├── data/scenarios.js    scenario order, options and illustrations
├── features/            one folder or file per page
├── i18n/                all text in English (en.js) and Traditional Chinese (zh.js)
├── routes/Router.jsx    routes, generated from the scenario list
├── store/               the player's choices
├── styles/              Bootstrap theme and global styles
└── test/                data checks and full-journey tests
```

To add a scenario, append an entry to `src/data/scenarios.js` with the next `id`, add its text under `scenarios` in both `src/i18n/en.js` and `src/i18n/zh.js`, and put its illustration in `src/assets/illustration/`. The route, progress counter and recap follow from the list.

## Taiwan rules used in the scenarios

The amounts and rules were checked in December 2026. Update the text in `src/i18n/` when they change.

| Scenario | Rule | Source |
| --- | --- | --- |
| 1 | Repayment starts 2 years after graduation, one year per semester borrowed; the borrower pays 0.775% | [Regulations, Article 11](https://edu.law.moe.gov.tw/LawContent.aspx?id=FL008414), [Ministry of Education](https://www.edu.tw/helpdreams/cp.aspx?n=D862A99E08414877) |
| 1 | Principal deferment below NT$50,000 a month, interest paid by the government, one year at a time, up to 12 times; interest-only repayment for up to 12 years | [Ministry of Education](https://www.edu.tw/helpdreams/cp.aspx?n=D862A99E08414877) |
| 2 | Employer contributes at least 6%; voluntary contributions of up to 6% are deducted from taxable income; payable from age 60 | [Ministry of Labor](https://www.mol.gov.tw/1607/28162/28540/28560/28562/30453/) |
| 2 | Returns are guaranteed to be no lower than a two-year bank deposit | [Bureau of Labor Insurance](https://www.bli.gov.tw/0017639.html) |
| 2 | Average starting pay of university graduates in 2025: NT$36,000 a month | [Ministry of Labor](https://www.mol.gov.tw/1607/1632/1633/90149/) |
| 3 | Rent subsidy, with 1.2 times the amount for single renters aged 18 to 39 | [TVBS summary](https://news.tvbs.com.tw/life/3063226) |

## Team

- **Rochelle Wang**, engineer: [GitHub](https://github.com/rochelwang1205), [Twitter](https://twitter.com/RochelWang4)
- **Sophie Wang**, visual designer: visual identity and UI

## References

- [esteban_site](https://github.com/3stbn/esteban_site) and its [video](https://www.youtube.com/watch?v=XGLRr7hrr1w)
- [iThome 鐵人賽系列文章](https://ithelp.ithome.com.tw/users/20130695/ironman/5397)
