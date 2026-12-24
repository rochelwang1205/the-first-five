export default {
  documentTitle: "THE FIRST FIVE: The Post-Grad Financial Navigator",
  nav: { about: "ABOUT", faq: "FAQs" },
  footer: [
    "For educational and informational purposes only.",
    "This is not investment advice. You are solely responsible for your own financial decisions.",
  ],
  reminder: {
    title: "Friendly Reminder",
    purpose: "The scenarios and information in this game are designed to inspire you to think critically about personal finance and to provide foundational knowledge for the challenges ahead.",
    disclaimer: "This content is for educational purposes only and does not constitute any form of financial or investment advice. The rules and amounts are based on Taiwan as of December 2026 and may change.",
    closing: "Real-world financial planning requires careful consideration of your personal circumstances. We hope this empowers you to build a strong financial future!",
    confirm: "I understand",
  },
  home: {
    beforeYears: "After ",
    years: "5",
    afterYears: " years,",
    line2: "I encountered",
    line3: "these things...",
    start: "START",
    life: "Life simulator: 22 to 40 (in Chinese)",
  },
  about: {
    title: "About",
    text: "THE FIRST FIVE (TF5) is an online financial learning simulator that provides university students in Taiwan with a variety of financial situations they might encounter over the next five years. Through scenario-based thinking and relevant resources, it helps the general public improve their financial literacy. The platform utilizes a simple, interactive web interface with visual prompts and guidance for self-reflection.",
    disclaimerTitle: "Formal Disclaimer",
    disclaimer: "This application, The First Five, is intended to provide users with foundational financial knowledge through simulated scenarios and to spark interest in personal financial planning. All content, including but not limited to scenarios, options, and explanations, is hypothetical and for educational purposes only. It should not be considered or used as a substitute for professional investment, legal, tax, or financial advice. Before making any actual financial decisions, users should conduct their own research and consider their individual financial situation, goals, and risk tolerance. If necessary, seek the guidance of a qualified professional financial advisor. You are fully and solely responsible for all financial decisions you make.",
  },
  faq: {
    title: "FAQs",
    items: [
      {
        question: "What is THE FIRST FIVE (TF5)?",
        answer: "This is an online learning simulator that provides various financial application scenarios. Here you may find questions you have never thought about before, think in advance and get some directions and suggested resources.",
      },
      {
        question: "What led to the creation of TF5?",
        answer: "In an era of rapid digital financial development and rampant financial fraud, people are generally facing a lack of financial knowledge. This is particularly true for younger generations, who face a gap between their thinking and behavior when it comes to understanding financial products, using digital tools, and financial planning. Therefore, improving financial literacy has become a crucial issue. TF5 was created to empower people to proactively think ahead and grow.",
      },
      {
        question: "Who can use TF5?",
        answer: "We hope this platform can help high school and college students who lack knowledge and experience or feel uncertain about their future. Of course, the general public who is interested in financial literacy can also participate in TF5.",
      },
      {
        question: "How to use TF5?",
        answer: "You can begin a deep reflection journey directly from the homepage, with various real-life scenarios and guidance to help you expand your financial reflection and self-practice. Finally, you'll receive additional online resources to help you continue your exploration and development of financial literacy.",
      },
    ],
    teamTitle: "Team member",
    team: [
      "Engineer｜Rochelle Wang, Developer. Develop for TF5.",
      "Designer｜Sophie Wang, visual designer. Designing the visual identity and UI for TF5.",
    ],
  },
  notFound: {
    title: "NOT FOUND",
    text: "Sorry, the page you are looking for does not exist.",
    home: "Go to Home",
  },
  scenario: { decision: "Decision", selected: "selected", next: "Next", summary: "See Summary" },
  summary: {
    completeTitle: "🎉 Congratulations on Completing Your Journey!",
    completeText: "You've successfully navigated some of the biggest financial decisions you may face in the first five years after college. The goal of this simulation wasn't to find the single \"right\" answer, but to explore the trade-offs and long-term effects of each choice. Every decision, big or small, is a step on your financial path. The most important thing is that you're thinking about it now.",
    incompleteTitle: "Your journey isn't finished yet.",
    continueWith: (id) => `Continue with scenario ${id}`,
    recapTitle: ["Your Financial Journey:", "A Recap"],
    recapText: "Here’s a look at the path you took through the simulation. Reflect on why you made these choices and what you might do differently in the real world.",
    noAnswer: "No Answer",
    restart: "Restart My Journey",
    life: "Go further: life simulator, 22 to 40 (in Chinese)",
    resourcesTitle: ["Continue Your Journey:", "Resources & Next Steps"],
    resourcesText: "This simulation is just the beginning. Use these trusted resources to continue learning and start building your real-life financial plan. The websites are in Chinese.",
    officialTitle: "Official Government Resources",
    official: [
      { href: "https://www.edu.tw/helpdreams/cp.aspx?n=D862A99E08414877", name: "Ministry of Education: student loans", text: "Current interest rates, grace period, principal deferment and interest-only repayment." },
      { href: "https://www.bli.gov.tw/", name: "Bureau of Labor Insurance", text: "How the labor pension and voluntary contributions work, and how to look up your own account." },
      { href: "https://moneywise.fsc.gov.tw/", name: "Financial Supervisory Commission: MoneyWise", text: "Plain-language lessons on saving, credit cards, loans, insurance and investing." },
      { href: "https://165.npa.gov.tw/", name: "165 Anti-Fraud", text: "The police anti-fraud site. Call 165 when an investment offer or a message looks suspicious." },
    ],
    booksTitle: "Recommended Books for Your Financial Bookshelf",
    books: [
      ["The Psychology of Money", "Morgan Housel"],
      ["I Will Teach You to Be Rich", "Ramit Sethi"],
      ["The Simple Path to Wealth", "JL Collins"],
    ],
    booksNote: "The last two are written for readers in the US, so their accounts and tax rules do not apply in Taiwan.",
    supportTitle: "Personal Support",
    support: [
      "Your university's student affairs office: help with student loans, grants and emergency aid.",
      "The bank that holds your student loan: applications for deferment or interest-only repayment.",
    ],
    closing: "Knowledge is the best investment you can make. Good luck!",
  },
  scenarios: {
    1: {
      title: "The Student Loan Crossroads",
      description: "The trade-offs between short-term cash flow and long-term debt cost.",
      prompt: "You've graduated with NT$300,000 in student loans, borrowed over 8 semesters. Repayment starts two years after graduation, at 0.775% a year. How do you repay?",
      options: {
        A: "Standard plan: one year for each semester borrowed, so 8 years at about NT$3,220 a month.",
        B: "Interest-only period: about NT$190 a month for now, with the principal still to repay later.",
        C: "Principal deferment: pay nothing for a year, if you earned under NT$50,000 a month on average last year.",
      },
      feedback: {
        A: "You're tackling your debt head-on! Interest is the extra money you pay for the service of borrowing. At this low rate, it adds up to only about NT$9,500 over the 8 years, and your debt is gone on schedule. The cost is a fixed payment every month, so make sure it fits your budget.",
        B: "This option gives you more financial breathing room each month. You can use it for up to 12 years, but none of those payments reduce what you owe. A full 12 years would add about NT$27,900 in interest, and the 8 years of regular payments would still be ahead of you.",
        C: "This is a pause that keeps your debt from growing, because the government pays the interest while you defer. You apply one year at a time, up to 12 times. The trade-off is time: the full principal is still there, and you'll be paying it off later in life, when you may have other big goals.",
      },
    },
    2: {
      title: "The First Job Offer",
      description: "Introduces the labor pension, voluntary contributions, and the power of starting to invest early.",
      prompt: "You receive a job offer for NT$36,000 a month. By law, your employer also puts at least 6% of your wage into your labor pension account. You can add up to 6% of your own. What do you do?",
      options: {
        A: "Contribute the full 6%, about NT$2,200 a month.",
        B: "Contribute 3%, about NT$1,100 a month, and keep the rest flexible.",
        C: "Contribute nothing for now to maximize your take-home pay.",
      },
      feedback: {
        A: "You're putting your future self in a great position. Your money has more time for compounding, where your earnings start earning their own money. The fund also guarantees at least the return of a two-year bank deposit by the time you retire. The trade-off is access: you can't withdraw it until you turn 60, so build an emergency fund as well.",
        B: "You're balancing the future with the present. You start compounding early and still keep cash for emergencies or other goals. You can raise your contribution as your salary grows. Contributions are also deducted from your taxable income, which matters more once you earn enough to owe income tax.",
        C: "Your employer's 6% goes in either way, so you aren't losing it. More cash today can be the right call while you build an emergency fund. But time is the biggest advantage you have, and money you don't invest in your twenties misses decades of compounding. Set a date to look at this again.",
      },
    },
    3: {
      title: "The First Apartment Hunt",
      description: "Balances quality of life with the huge impact of housing on a budget.",
      prompt: "Time to get your own place! What's your move?",
      options: {
        A: "A cheap apartment with a long commute.",
        B: "A nicer, more expensive apartment close to work.",
        C: "Live with your parents for a year to save money.",
      },
      feedback: {
        A: "You're making a trade-off. By accepting a longer commute, you're freeing up a significant amount of money that can be used for other goals, like investing or saving for a down payment. This is a powerful financial concept called opportunity cost: the value of the next-best thing you give up when you make a choice. Here, part of that cost is your time.",
        B: "You're choosing to spend more on a major life expense: housing. There's no right or wrong answer, but every extra dollar spent on rent is a dollar that can't go toward other goals. This decision directly impacts your cash flow, the amount of money left over after your expenses are paid. Check whether you qualify for the government's rent subsidy, which gives extra support to single renters under 40.",
        C: "This is a financial superpower. By temporarily removing your biggest potential expense, you have a unique opportunity to build a strong financial foundation. Decide in advance how much you'll save each month, so the money you don't spend on rent doesn't quietly disappear.",
      },
    },
    4: {
      title: "The “Windfall” Choice",
      description: "The core financial dilemma: paying down debt vs. investing vs. saving for emergencies.",
      prompt: "You get a NT$50,000 year-end bonus! What do you do with it?",
      options: {
        A: "Make a big extra payment on your student loans.",
        B: "Put it all into an ETF that tracks the Taiwan stock market.",
        C: "Put it in a high-interest savings account as an emergency fund.",
      },
      feedback: {
        A: "You're buying your future freedom. Paying down debt gives you a guaranteed return: the interest you no longer pay. How much that is worth depends on the rate. On a student loan at 0.775%, it saves less than NT$400 a year. If you also carry a credit card balance, pay that first, because its rate is many times higher.",
        B: "You're prioritizing long-term growth. Over long periods, stock markets have historically returned more than the interest on a student loan. But the value can also fall sharply, and you may need the money at a bad time. This strategy takes risk to potentially build wealth faster, and nothing is guaranteed.",
        C: "You're building your financial safety net. An emergency fund is the foundation of financial security. It's the money that protects you from life's surprises, like a scooter repair or a sudden job loss, and keeps you from having to take on expensive debt when you're in a tough spot. Check how much of your balance earns the advertised rate, because many accounts cap it.",
      },
    },
  },
};
