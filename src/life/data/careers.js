// 薪資為 2027 年幣值的月薪。起薪參考勞動部 2025 年初任人員調查與 2027 年公務人員待遇，
// 之後的級距是遊戲假設。bonus 是年終與獎金的月數，stress 為 0–10。
// majors：本科系可直接入行；skill：各級需要的專業能力；quarters：在前一級至少待幾季。
const lv = (title, pay, skill, quarters) => ({ title, pay, skill, quarters });

export const CAREERS = {
  software: {
    name: "軟體工程師", icon: "code", majors: ["cs"], bonus: 2, stress: 6, layoff: 0.012, side: 1.5,
    note: "起薪不錯，技術變化快，景氣差時會裁員。",
    levels: [lv("初階工程師", 46000, 0, 0), lv("工程師", 63000, 34, 6), lv("資深工程師", 88000, 52, 10), lv("技術主管", 120000, 70, 12), lv("工程總監", 165000, 86, 14)],
  },
  chip: {
    name: "半導體工程師", icon: "chip", majors: ["engineering", "cs"], bonus: 4.5, stress: 8, layoff: 0.008, side: 0.8,
    note: "獎金豐厚，但要輪班待命，工時很長。",
    levels: [lv("製程工程師", 50000, 0, 0), lv("工程師", 62000, 34, 6), lv("資深工程師", 82000, 52, 10), lv("課長", 110000, 70, 12), lv("部門經理", 150000, 86, 14)],
  },
  nurse: {
    name: "護理師", icon: "care", majors: ["nursing"], locked: true, bonus: 1.8, stress: 8, layoff: 0.001, side: 0.8,
    note: "到哪裡都找得到工作，輪三班很傷身體。",
    levels: [lv("新進護理師", 44000, 0, 0), lv("護理師", 51000, 30, 5), lv("資深護理師", 60000, 50, 10), lv("小組長", 72000, 68, 12), lv("護理長", 90000, 84, 14)],
  },
  civil: {
    name: "公務員", icon: "gov", majors: [], locked: true, bonus: 2.5, stress: 4, layoff: 0, side: 0.2,
    note: "要先考上。穩定、有考績獎金，升遷慢，副業受限。",
    levels: [lv("科員", 46800, 0, 0), lv("資深科員", 56000, 36, 9), lv("專員", 66000, 54, 13), lv("股長", 76000, 70, 14), lv("科長", 93000, 85, 16)],
  },
  teacher: {
    name: "老師", icon: "book", majors: ["education"], bonus: 1.8, stress: 6, layoff: 0.004, side: 1,
    note: "先從代理老師做起，考上正式後就穩定。",
    levels: [lv("代理老師", 43000, 0, 0), lv("正式老師", 51000, 42, 6), lv("資深老師", 60000, 56, 12), lv("組長", 69000, 70, 14), lv("主任", 81000, 84, 16)],
  },
  sales: {
    name: "業務", icon: "handshake", majors: ["business", "language", "design", "cs", "engineering", "education", "nursing"], bonus: 1, stress: 7, layoff: 0.012, side: 1, variable: true,
    note: "底薪低，業績獎金看能力、人脈和景氣。",
    levels: [lv("業務專員", 33000, 0, 0), lv("業務", 40000, 30, 5), lv("資深業務", 52000, 48, 8), lv("業務經理", 72000, 66, 11), lv("業務總監", 105000, 84, 14)],
  },
  marketing: {
    name: "行銷企劃", icon: "megaphone", majors: ["business", "language", "design"], bonus: 1.5, stress: 6, layoff: 0.013, side: 1.3,
    note: "創意和數據都要會，公司之間跳槽很常見。",
    levels: [lv("行銷專員", 35500, 0, 0), lv("資深專員", 44000, 32, 6), lv("行銷主任", 57000, 50, 9), lv("行銷經理", 78000, 68, 12), lv("行銷總監", 115000, 85, 14)],
  },
  design: {
    name: "設計師", icon: "pen", majors: ["design"], bonus: 1.3, stress: 6, layoff: 0.013, side: 1.8,
    note: "起薪偏低，作品集就是談判籌碼，接案機會多。",
    levels: [lv("助理設計師", 34500, 0, 0), lv("設計師", 43000, 34, 6), lv("資深設計師", 57000, 53, 9), lv("設計主管", 78000, 70, 12), lv("創意總監", 108000, 86, 14)],
  },
  finance: {
    name: "銀行金融", icon: "bank", majors: ["business"], bonus: 4, stress: 7, layoff: 0.005, side: 0.5,
    note: "獎金多、證照多，也有業績壓力。",
    levels: [lv("理財專員", 39500, 0, 0), lv("專員", 48000, 34, 6), lv("襄理", 62000, 52, 10), lv("副理", 82000, 70, 13), lv("分行經理", 120000, 86, 15)],
  },
  admin: {
    name: "行政人員", icon: "folder", majors: ["business", "language", "design", "cs", "engineering", "education", "nursing"], bonus: 1.5, stress: 3, layoff: 0.007, side: 1,
    note: "準時下班，有時間過生活，薪水成長比較慢。",
    levels: [lv("行政助理", 33000, 0, 0), lv("行政專員", 38000, 26, 6), lv("資深專員", 45000, 44, 10), lv("行政主任", 55000, 62, 12), lv("管理部經理", 72000, 80, 15)],
  },
  food: {
    name: "餐飲業", icon: "cup", majors: ["business", "language", "design", "cs", "engineering", "education", "nursing"], bonus: 1, stress: 6, layoff: 0.014, side: 0.9,
    note: "入行容易、假日要上班，學到的手藝能拿來創業。",
    levels: [lv("門市夥伴", 33000, 0, 0), lv("值班主管", 38500, 26, 5), lv("副店長", 46000, 42, 7), lv("店長", 60000, 60, 10), lv("區經理", 85000, 78, 13)],
  },
  trade: {
    name: "水電師傅", icon: "wrench", majors: ["engineering", "cs", "business", "language", "design", "education", "nursing"], bonus: 1, stress: 5, layoff: 0.005, side: 1.9,
    note: "當學徒很辛苦，出師之後一直有人找，自己接案收入高。",
    levels: [lv("學徒", 33000, 0, 0), lv("半技師傅", 45000, 30, 6), lv("水電師傅", 63000, 50, 8), lv("領班", 82000, 66, 11), lv("工程行老闆", 112000, 82, 13)],
  },
};

export const MAJORS = {
  cs: { name: "資訊工程", start: "software", skill: 20 },
  engineering: { name: "理工", start: "chip", skill: 20 },
  business: { name: "商管", start: "finance", skill: 17 },
  nursing: { name: "護理", start: "nurse", skill: 22 },
  education: { name: "教育", start: "teacher", skill: 20 },
  design: { name: "設計", start: "design", skill: 19 },
  language: { name: "人文外語", start: "marketing", skill: 17 },
};
