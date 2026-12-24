// 台灣制度與物價參數。
// 標示 [來源] 的數字在 2026 年 12 月查證，出處列在 README；標示 [假設] 的是遊戲自訂值。
// 金額單位都是新臺幣元，遊戲開始後會隨物價指數（s.eco.cpi）調整。

export const START_YEAR = 2027;
export const START_AGE = 22;
export const QUARTERS = 72; // 22 歲夏天到 40 歲夏天

export const MIN_WAGE = 30900; // [來源] 2027 年最低工資

export const LABOR = {
  rate: 0.13, // [來源] 2027 年勞保加就保費率
  workerShare: 0.2,
  cap: 45800, // [來源] 勞保投保薪資上限
  pensionRate: 0.06, // [來源] 雇主提繳下限，也是自提上限
  pensionCap: 150000,
};

export const NHI = {
  rate: 0.0517, // [來源] 2026 年費率，2027 年尚未公告，沿用
  workerShare: 0.3,
  cap: 313000,
  supplementary: 0.0211,
};

export const TAX = {
  exemption: 101000, // [來源] 115 年度
  childExemption: 151500, // [來源] 未成年子女免稅額加 50%
  standard: 136000,
  salary: 227000,
  rent: 180000, // [來源] 房屋租金支出特別扣除額上限
  preschool: [150000, 225000], // [來源] 第一名、第二名以上子女
  savings: 270000,
  brackets: [
    [610000, 0.05],
    [1380000, 0.12],
    [2770000, 0.2],
    [5190000, 0.3],
    [Infinity, 0.4],
  ],
  dividendCredit: 0.085,
  dividendCreditCap: 80000,
};

export const STUDENT_LOAN = {
  principal: 300000,
  rate: 0.00775, // [來源] 學生負擔利率
  graceQuarters: 8, // [來源] 畢業滿兩年後開始還
  months: 96,
};

export const RATES = {
  policy: 0.02125, // [來源] 2026/12/18 起的重貼現率
  mortgageSpread: 0.0031, // [來源] 升息後一般房貸約 2.437%
  youthSpread: 0.00275, // [來源] 青安原始利率約 2.4%
  youthSubsidy: [0.005, 0.005, 0.005, 0.00375, 0.0025, 0.00125], // [來源] 青安 3.0 逐年遞減補貼
  depositSpread: -0.00275, // [來源] 郵局一年定存約 1.85%
  demand: 0.007,
  card: 0.15, // [來源] 循環利率法定上限
  personal: 0.075, // [假設]
  family: 0,
};

export const YOUTH_LOAN = {
  // [來源] 青安 3.0；原定辦到 2029/7/31，遊戲假設之後延續同樣條件
  cap: { single: 10000000, newlywed: 12000000, kids: 15000000 },
  incomeCap: 2000000,
  ltv: 0.8,
  months: 480,
  graceMonths: 60,
};

// ping：[來源] 住商機構統計 2026 年 1–2 月中古屋均價，新竹為 [假設]。
// rent、cost：[假設] 依城市相對水準設定。
export const CITIES = {
  taipei: { name: "台北", cost: 1.22, ping: 960000, rent: { share: 10000, studio: 17000, apt: 33000 }, priceCap: 35000000, subsidy: 4500, pay: 1.08 },
  newtaipei: { name: "新北", cost: 1.1, ping: 448000, rent: { share: 8000, studio: 13000, apt: 24000 }, priceCap: 25000000, subsidy: 3800, pay: 1.04 },
  taoyuan: { name: "桃園", cost: 1.02, ping: 307000, rent: { share: 6500, studio: 10000, apt: 19000 }, priceCap: 20000000, subsidy: 3000, pay: 1.02 },
  hsinchu: { name: "新竹", cost: 1.08, ping: 450000, rent: { share: 7000, studio: 11500, apt: 22000 }, priceCap: 25000000, subsidy: 3000, pay: 1.06 },
  taichung: { name: "台中", cost: 1, ping: 317000, rent: { share: 6500, studio: 10500, apt: 20000 }, priceCap: 20000000, subsidy: 3000, pay: 1 },
  tainan: { name: "台南", cost: 0.92, ping: 251000, rent: { share: 5500, studio: 8500, apt: 16000 }, priceCap: 20000000, subsidy: 2600, pay: 0.95 },
  kaohsiung: { name: "高雄", cost: 0.94, ping: 242000, rent: { share: 5500, studio: 8800, apt: 16500 }, priceCap: 20000000, subsidy: 2600, pay: 0.96 },
};

export const HOMES = {
  parents: { name: "爸媽家", mood: -2, comfort: 1 },
  share: { name: "分租雅房", mood: -3, comfort: 0 },
  studio: { name: "獨立套房", mood: 2, comfort: 1 },
  apt: { name: "兩房公寓", mood: 5, comfort: 2 },
  own: { name: "自己的房子", mood: 7, comfort: 2 },
};

export const UNITS = {
  studio: { name: "小套房", ping: 13, premium: 1.12 },
  two: { name: "兩房", ping: 24, premium: 1 },
  three: { name: "三房", ping: 34, premium: 0.96 },
};

// 每月開銷 [假設]，以台中為基準
export const LIVING = {
  base: 3300,
  food: [
    { name: "省著吃", note: "自己煮、超商特價", cost: 6000, health: -0.7, mood: -4 },
    { name: "正常吃", note: "便當加偶爾小吃店", cost: 9500, health: 0, mood: 0 },
    { name: "好好吃", note: "原型食物、偶爾餐廳", cost: 15000, health: 0.7, mood: 4 },
  ],
  fun: [
    { name: "幾乎不花", note: "公園、圖書館、免費活動", cost: 800, mood: -6, stress: 0.8 },
    { name: "偶爾放鬆", note: "看電影、聚餐、短途旅行", cost: 4000, mood: 1, stress: -0.6 },
    { name: "盡情享受", note: "演唱會、出國、新玩具", cost: 11000, mood: 8, stress: -2 },
  ],
  transport: {
    transit: { name: "大眾運輸", cost: 1200, mood: 0 },
    scooter: { name: "機車", cost: 1700, mood: 1, price: 85000 },
    car: { name: "汽車", cost: 8800, mood: 4, price: 750000 },
  },
  family: [0, 3000, 8000, 15000],
  pet: 1800,
};

export const INSURANCE = {
  med: { name: "實支實付醫療險", cost: 650, note: "住院、手術自費項目由保險公司負擔大部分" },
  acc: { name: "意外險", cost: 200, note: "意外受傷的醫療與失能給付" },
  life: { name: "定期壽險", cost: 450, note: "有房貸或小孩時，替家人準備的保障" },
};

// 扣除托育補助後的自付額 [假設]；六歲以下另有育兒津貼 [來源]
export const KID_COST = [
  { until: 3, cost: 15000, time: 2 },
  { until: 6, cost: 10000, time: 1 },
  { until: 12, cost: 11000, time: 1 },
  { until: 99, cost: 13000, time: 0 },
];
export const KID_ALLOWANCE = [5000, 6000, 7000];
export const BIRTH_GRANT = 100000; // [來源] 2026 年起每胎 10 萬元

export const ASSETS = {
  tw: { name: "台股大盤 ETF", short: "台股", note: "一次買進台灣最大的一群公司", dividend: 0.028, sellFee: 0.0019, risk: 3 },
  global: { name: "全球股票 ETF", short: "全球", note: "分散到幾十個國家、幾千家公司", dividend: 0, sellFee: 0.0019, risk: 3 },
  div: { name: "高股息 ETF", short: "高股息", note: "配息多，長期總報酬通常略低於大盤", dividend: 0.06, sellFee: 0.0019, risk: 3 },
  bond: { name: "投資等級債 ETF", short: "債券", note: "波動較小，升息時價格會跌", dividend: 0, sellFee: 0.0009, risk: 2 },
  stock: { name: "自己選的個股", short: "個股", note: "集中押在幾家公司，可能大賺也可能腰斬", dividend: 0.02, sellFee: 0.0039, risk: 4 },
  crypto: { name: "加密貨幣", short: "加密幣", note: "沒有現金流，價格起伏極大", dividend: 0, sellFee: 0.002, risk: 5 },
};
export const BUY_FEE = 0.0009;

export const TIME = {
  work: { name: "工作衝刺", note: "績效與升遷機會上升，壓力也上升" },
  learn: { name: "進修學習", note: "提升專業能力" },
  move: { name: "運動", note: "健康上升、壓力下降" },
  social: { name: "朋友人脈", note: "友情、人脈與心情" },
  love: { name: "家人伴侶", note: "感情需要時間" },
  side: { name: "副業接案", note: "多一份收入，也多一份累" },
  rest: { name: "好好休息", note: "壓力大幅下降" },
};
export const TIME_POINTS = 7;
