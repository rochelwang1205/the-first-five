# THE FIRST FIVE: The Post-Grad Financial Navigator

[**Live Demo**](https://rochelwang1205.github.io/the-first-five/)

THE FIRST FIVE (TF5) is an online simulator, in English and Traditional Chinese, that walks students in Taiwan through four money decisions they may face in the first five years after college: repaying student loans, choosing a labor pension contribution, renting a first apartment, and using an year-end bonus. Each choice gets short feedback on its trade-offs, and the last page recaps the choices and lists resources for learning more.

THE FIRST FIVE（TF5）是線上財務學習模擬器，提供繁體中文與英文，帶台灣的學生走過畢業後五年內可能遇到的四個財務決定：償還學貸、決定是否自願提繳勞工退休金、租第一間房子，以及運用年終獎金。每個選擇都會說明其中的取捨，最後一頁回顧所有選擇，並提供延伸學習資源。

![TF5 screenshot](./public/images/screenshot.png)

It also includes **22 to 40** with two modes. **Board mode** is a dice game for one player and three computer rivals: buy land in Taiwanese cities, collect rent, trade stocks, play item cards and draw fate cards. **Life simulation mode** is described below. Both are in Traditional Chinese at [`/#/life`](https://rochelwang1205.github.io/the-first-five/#/life).

The life simulation of **22 to 40**（《22 到 40》）, a long-form life and money simulator in Traditional Chinese at [`/#/life`](https://rochelwang1205.github.io/the-first-five/#/life): 72 quarterly turns of budgeting, investing, careers, housing, taxes, relationships and unexpected events, ending at age 40.

> For educational purposes only. This is not financial or investment advice.
> 內容僅供教育用途，不構成任何財務或投資建議。

## Why we built it

Digital finance is growing quickly and financial fraud is common, yet many people never learn the basics. Younger people in particular face a gap between how they think about money and how they act on it. TF5 lets high school and college students think through these decisions before they have to make them.

## Tech stack

| Area | Tool |
| --- | --- |
| UI | React 19, React Bootstrap, Bootstrap 5 (Sass) |
| Routing | React Router (hash routes, so GitHub Pages needs no rewrite rules) |
| State | Zustand: choices in `sessionStorage`; language and the life simulator in `localStorage` |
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
├── life/                the 22 to 40 life simulator (see below)
├── routes/Router.jsx    routes, generated from the scenario list
├── store/               the player's choices
├── styles/              Bootstrap theme and global styles
└── test/                data checks and full-journey tests
```

```
src/life/
├── board/      board mode: tiles, cards and rules in plain functions, screens, sound (its amounts are game settings)
├── engine/     rules in plain functions: economy, tax, housing, careers, story, turns, endings
├── data/       careers, people, events, glossary, news, achievements, endings
└── ui/         screens, illustrations and styles (all scoped under .life)
```

The simulator state is plain JSON with a seeded random number generator, saved in `localStorage` under `tf5-life` (board mode uses `tf5-board`). Raise `SAVE_VERSION` in `engine/state.js` when the shape changes: the collection is kept and the unfinished run is dropped. To add an event, append it to a file in `data/events/`; every glossary term it unlocks must exist in `data/glossary.js`.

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

## Taiwan rules used in 22 to 40

Checked in December 2026. The numbers live in `src/life/engine/params.js`, where anything marked `[假設]` is a game assumption.

| Rule | Source |
| --- | --- |
| 2027 minimum wage NT$30,900 a month | [CNA](https://www.cna.com.tw/news/ahel/202610160269.aspx) |
| Labor insurance 13% and NHI 5.17%, worker shares 20% and 30%, insured salary cap NT$45,800 for labor insurance, pension cap NT$150,000 | [Swingvy](https://www.swingvy.com/blog-tw/labor-insurance-and-nhi), [The News Lens](https://www.thenewslens.com/article/271852) |
| Income tax for 2026: exemption, deductions and brackets | [Ministry of Finance](https://www.mof.gov.tw/singlehtml/384fb3077bb349ea973e7fc6f13b6974?cntId=34b463dc8f1b49f29d440d92a6fd5139), [brackets](https://noblerise.com.tw/20260918/), [preschool and rent](https://blog.104.com.tw/preschool-and-rent-relief-for-young-children/) |
| Youth housing loan 3.0: 80% loan-to-value, 40 years, 5-year grace period, limits by city | [loans.tw](https://loans.tw/youth-housing-loan) |
| Policy rate and mortgage limits, December 2026 | [CNA](https://www.cna.com.tw/news/afe/202612170250.aspx), [taicalc](https://taicalc.com/news/2026-central-bank-rate-hike-half-code) |
| Birth grant, child allowance, rent subsidy | [udn](https://woman.udn.com/woman/story/123164/9953784) |
| Starting pay by industry, 2025; civil service pay, 2027 | [FTNN](https://www.ftnn.com.tw/news/544564), [sir.tw](https://www.sir.tw/Article/Detail/77037?lang=zh-TW) |

Game assumptions include market returns (stocks grow about 7% a year on average, with crashes), inflation, rents and living costs, house prices in Hsinchu, pay above entry level, and the youth housing loan continuing after July 2029.

## Team

- **Rochelle Wang**, engineer: [GitHub](https://github.com/rochelwang1205), [Twitter](https://twitter.com/RochelWang4)
- **Sophie Wang**, visual designer: visual identity and UI

## References

- [esteban_site](https://github.com/3stbn/esteban_site) and its [video](https://www.youtube.com/watch?v=XGLRr7hrr1w)
- [iThome 鐵人賽系列文章](https://ithelp.ithome.com.tw/users/20130695/ironman/5397)
