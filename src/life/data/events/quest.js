import { c, has, working } from "./helpers";
import { hire, payAt, quitJob } from "../../engine/career";
import { addLoan } from "../../engine/finance";
import { clamp, money, scaled } from "../../engine/util";

const leaveJob = (s) => {
  if (s.job && !s.past.includes(s.job.career)) s.past.push(s.job.career);
  quitJob(s);
};

// 玩家在「職涯」頁主動展開的長期計畫，以及它們的後續
export default [
  // ── 國考 ──
  {
    id: "q_exam_start", manual: true, cat: "work", title: "翻開第一本考古題", term: "stable",
    text: "書比想像中厚。補習班說平均要準備一年半，錄取率大約一成。你把考試日期寫在月曆上，用紅筆圈了兩圈。",
    choices: [
      c("辭職，全心準備", "你把鬧鐘設在六點，圖書館的同一個位子，坐了一整年。", { stress: 8, run: (s) => { leaveJob(s); s.flags.examPrep = 2; s.queue.push({ id: "q_exam_day", at: s.q + 4 }); }, log: "辭職準備國家考試。" }),
      c("邊工作邊念", "下班後的三個小時、捷運上的四十分鐘、午休的二十分鐘。你把一天切得很碎。", { stress: 9, run: (s) => { s.flags.examPrep = 1; s.queue.push({ id: "q_exam_day", at: s.q + 4 }); }, log: "開始準備國家考試。" }),
      c("想清楚再說", "你把書闔上，書還很新，可以賣個好價錢。", { wisdom: 1 }),
    ],
  },
  {
    id: "q_exam_day", manual: true, cat: "work", title: "考場外的樹", term: null, when: (s) => has(s, "examPrep"),
    text: "鐘聲響起，所有人同時翻開試卷，聲音像一群鳥飛起來。",
    choices: [
      c("寫到最後一秒", [
        [(s) => 0.08 + s.flags.examPrep * 0.13 + s.stat.skill / 260 + (s.flags.examTries ?? 0) * 0.12, "放榜那天，你重新整理了十一次。你的名字在第三頁，正中間。", { mood: 22, stress: -14, parents: 14, flag: "passedExam", log: "考上公務員。", tone: "good", run: (s) => { s.offer = { career: "civil", level: 0, salary: payAt(s, "civil", 0) }; s.forced.push("sys_offer"); delete s.flags.examPrep; } }],
        [0.62, "差 3.2 分。你坐在考場外的樹下，把准考證摺成一架紙飛機。", { mood: -13, stress: 7, skill: 5, run: (s) => { delete s.flags.examPrep; s.flags.examTries = (s.flags.examTries ?? 0) + 1; s.queue.push({ id: "q_exam_again", at: s.q + 1 }); } }],
      ]),
    ],
  },
  {
    id: "q_exam_again", manual: true, cat: "work", title: "再考一年？", term: "sunkcost", when: (s) => !has(s, "passedExam"),
    text: "書還堆在桌角。你已經花了一年，差一點點。但「差一點點」每年都有很多人。",
    choices: [
      c("再給自己一年", "你換了一枝筆，把錯題本從頭抄一遍。", { stress: 7, run: (s) => { s.flags.examPrep = s.job ? 1 : 2; s.queue.push({ id: "q_exam_day", at: s.q + 3 }); } }),
      c("到這裡就好", "你把書送給圖書館裡坐在對面的那個人。已經花掉的時間不該決定接下來的時間。", { mood: 8, stress: -11, wisdom: 7 }),
    ],
  },
  // ── 研究所 ──
  {
    id: "q_master_start", manual: true, cat: "work", title: "錄取通知：碩士班", term: "humancapital",
    text: "兩年，學費加起來大約 {120000}，還有兩年少賺的薪水，那才是最大的成本。",
    choices: [
      c("全職念，辭掉工作", "你又有學生證了。學生餐廳的飯還是一樣軟。", { mood: 6, log: "回學校念碩士。", run: (s) => { leaveJob(s); s.flags.studying = "full"; s.queue.push({ id: "q_master_end", at: s.q + 8 }); } }, { cost: 120000 }),
      c("念在職專班", "學費比較貴，每週五晚上和星期六一整天。你的週末消失了，但薪水還在。", { stress: 8, log: "邊工作邊念碩士在職專班。", run: (s) => { s.flags.studying = "part"; s.queue.push({ id: "q_master_end", at: s.q + 8 }); } }, { cost: 260000, need: (s) => (working(s) ? true : "需要有工作") }),
      c("放棄入學", "你把通知書收進資料夾。知道自己考得上，也是一種答案。", { mood: -2 }),
    ],
  },
  {
    id: "q_master_end", manual: true, cat: "work", title: "口試結束", term: "humancapital", when: (s) => has(s, "studying"),
    text: "教授們請你先到走廊等。你盯著地板的磁磚數了三遍。門開了：「恭喜。」",
    choices: [
      c("謝謝一路上的每一個人", "致謝詞你寫了兩頁，教授說比論文好看。新的學歷很快換來更好的薪水。", { mood: 16, stress: -11, network: 6, run: finishMaster }),
      c("把論文寄給當年拒絕過你的公司", "對方回信了，這次的第一句是「您好，久仰」。", { mood: 13, stress: -8, network: 9, run: finishMaster }),
    ],
  },
  // ── 創業 ──
  {
    id: "q_shop_start", manual: true, cat: "work", title: "街角的空店面", term: "breakeven",
    text: "玻璃上貼著「頂讓」。你站在對街看了三個傍晚，數經過的人。你有一本寫了很久的筆記，封面寫著店名。",
    choices: (s) => [
      c("開咖啡店", "你自己刷了牆。第一個客人是送貨的司機，他說：「這裡的味道好香。」", { mood: 14, stress: 12, log: "開了一間咖啡店。", tone: "good", run: openShop("咖啡店", 34) }, { cost: 600000 }),
      c("開小工作室，接自己的案子", "你把名片印好，職稱那一欄想了一個晚上，最後只印了名字。", { mood: 11, stress: 10, log: "成立自己的工作室。", tone: "good", run: openShop("工作室", 30 + s.stat.skill * 0.14) }, { cost: 250000 }),
      c("再存一點錢", "你把筆記本闔上，撫平封面的摺角。", { wisdom: 4, term: "runway" }),
    ],
  },
  {
    id: "shop_first", cat: "shop", w: 14, when: (s) => s.shop && s.q - s.shop.since < 4, title: "第一個月的帳", term: "breakeven",
    text: "營業額看起來很多。扣掉房租、材料、人事、水電，你把計算機按了三次，剩下的數字還是一樣小。",
    choices: [
      c("學會看成本結構，調整品項", "賣得最好的那一項，其實每賣一份賠三元。你把它改了，沒有人發現，除了利潤。", { wisdom: 8, stress: 4, run: (s) => { s.shop.quality += 9; } }),
      c("降價衝人氣", "人變多了，錢沒有變多。你的腰倒是更痛了。", { stress: 8, network: 6, run: (s) => { s.shop.quality -= 3; } }),
      c("把店做成附近的客廳", "有人來寫論文，有人來躲雨，有人只是來跟你說今天很好。", { network: 9, mood: 8, run: (s) => { s.shop.quality += 5; } }),
    ],
  },
  {
    id: "shop_staff", cat: "shop", w: 7, when: (s) => s.shop && s.q - s.shop.since >= 3, title: "第一次當老闆", term: "laborins",
    text: "你請了一位員工，十九歲，第一份工作。投保、勞退、加班費，忽然都變成你要付的錢。",
    choices: [
      c("照規定全部給足", "你記得自己當年第一張薪資單的樣子。這個人後來跟了你很多年。", { mood: 7, wisdom: 4, stress: 3, run: (s) => { s.shop.quality += 8; } }, { cost: 24000 }),
      c("先口頭約定，以後再補", [
        [0.5, "沒有人說什麼，但你每次經過勞工局都會走快一點。", { stress: 7 }],
        [0.5, "勞檢來了。罰款比保費貴很多，員工也走了。", { cash: -60000, stress: 12, mood: -9, wisdom: 6, run: (s) => { s.shop.quality -= 8; } }],
      ]),
    ],
  },
  {
    id: "shop_review", cat: "shop", w: 6, once: false, cool: 10, when: (s) => s.shop, title: "一顆星的評論", term: null,
    text: "「老闆看起來很累。」只有這一句，一顆星。你對著冰箱的反光看了看自己。",
    choices: [
      c("公休三天", "你在門口貼上「老闆去睡覺」。這張公告被分享了兩千次。", { stress: -14, mood: 7, run: (s) => { s.shop.quality += 5; } }),
      c("認真回覆，謝謝對方", "那個人第二天帶了一盒蛋塔來，坐在吧台說：「我其實是擔心你。」", { mood: 9, network: 4 }),
    ],
  },
  {
    id: "shop_big", cat: "shop", w: 5, when: (s) => s.shop && s.shop.quality > 58 && s.q - s.shop.since > 6, title: "百貨公司來邀櫃", term: "leverage",
    text: "年輕的招商經理坐在你店裡，喝了兩杯。「我們很需要像你這樣有故事的店。」抽成兩成五，裝潢自付 {800000}。",
    choices: [
      c("貸款去設櫃", [
        [0.5, "週年慶那天，你的攤位前面排到手扶梯。你在庫房裡坐在紙箱上，笑到流眼淚。", { mood: 15, stress: 12, network: 9, cash: 500000, run: (s) => { s.shop.quality += 14; addLoan(s, { type: "personal", name: "展店貸款", amount: scaled(s, 800000), rate: 0.045, months: 60 }); } }],
        [0.5, "抽成、人事、檔期活動，每一項都吃掉一點。一年後你撤櫃，回到街角，老客人說：「歡迎回來。」", { stress: 14, mood: -8, wisdom: 9, run: (s) => { addLoan(s, { type: "personal", name: "展店貸款", amount: scaled(s, 800000), rate: 0.045, months: 60 }); } }],
      ]),
      c("維持小小的一間", "你想起開店的理由，不是為了很多間，是為了這一間。", { mood: 9, stress: -5, run: (s) => { s.shop.quality += 5; } }),
    ],
  },
  {
    id: "shop_crisis", manual: true, cat: "shop", title: "連續虧損", term: "sunkcost", when: (s) => s.shop,
    text: "已經三季沒有賺錢了。你把椅子倒放在桌上，燈關了一半，坐在黑暗的那一半裡。",
    choices: [
      c("收掉，把損失停在這裡", "最後一天，來了好多人。有人帶走一張椅子，有人帶走菜單，你帶走那盞燈。", { mood: -9, stress: -13, wisdom: 9, log: "把店收掉了。", tone: "bad", run: closeShop(80000) }),
      c("再撐一季，徹底改變做法", [
        [(s) => 0.3 + s.stat.skill / 220 + s.stat.network / 260, "你砍掉一半品項，改成預約制。第二個月，數字終於變成黑色的。", { mood: 11, stress: 7, wisdom: 6, run: (s) => { s.shop.quality += 17; s.shop.lossRun = 0; } }],
        [0.45, "你盡力了，真的盡力了。鐵門拉下來的聲音，比你記得的還大聲。", { mood: -14, stress: 5, cash: -120000, wisdom: 8, log: "撐到最後，還是把店收掉了。", tone: "bad", run: closeShop(0) }],
      ]),
    ],
  },
  {
    id: "shop_sell", cat: "shop", w: 3, when: (s) => s.shop && s.shop.quality > 70 && s.q - s.shop.since > 12, title: "有人想買下你的店", term: "equity",
    text: "一間連鎖品牌開出價錢，條件是保留店名，還有你。",
    choices: [
      c("賣掉，領一份薪水繼續做", "你簽下名字，忽然不用再煩惱水電費了。你在自己的店裡，第一次準時下班。", { cash: 2400000, mood: 11, stress: -15, log: "賣掉一手做起來的店。", tone: "good", run: (s) => { closeShop(0)(s); hire(s, "food", 3, 78000 * s.eco.wage); } }),
      c("不賣", "「那你想要多少？」對方問。你看了看窗邊那位每天都來的老先生：「這個不好算。」", { mood: 13, network: 4 }),
    ],
  },
  // ── 打工度假 ──
  {
    id: "q_whv_start", manual: true, cat: "work", title: "一張單程機票", term: "opportunity",
    text: "三十歲以前的最後幾次機會。你把行李箱攤開在床上，它看起來很小，世界看起來很大。",
    choices: [
      c("去澳洲，賺第一桶金", "你摘過櫻桃、刷過馬桶、在凌晨四點的麵包店揉麵團。時薪很高，手很粗，夕陽是粉紅色的。", { stress: 7, mood: 9, health: 4, run: goAbroad("去澳洲打工度假。", 540000, 1) }, { cost: 90000 }),
      c("去日本，過慢一點的生活", "你在小鎮的旅館工作，學會摺棉被、泡茶，和安靜地說早安。", { stress: -9, mood: 16, run: goAbroad("去日本打工度假。", 210000, 0) }, { cost: 90000 }),
      c("還是不去了", "你把行李箱推回床底下。它在那裡，隨時可以拿出來。", { mood: -3 }),
    ],
  },
  {
    id: "q_whv_back", manual: true, cat: "work", title: "回來了", term: "humancapital", when: (s) => has(s, "whv"),
    text: "機場的熱氣撲上來，空氣裡有一點熟悉的潮濕。媽媽說你變黑了，也變壯了。戶頭裡多了一筆錢，腦袋裡多了一整年。",
    choices: [
      c("帶著新的眼光重新找工作", "面試官問：「這一年空白是？」你笑了：「那一年最滿。」", { network: 7, skill: 6, mood: 7, run: (s) => { const pay = s.flags.whv; s.cash += Math.round(pay * s.eco.cpi); delete s.flags.whv; const last = s.jobs.at(-1); hire(s, last.career, Math.min(last.level, 4)); s.log.push({ q: s.q, text: "回台灣，重新找到工作。", tone: "life" }); } }),
    ],
  },
  // ── 辭職與待業 ──
  {
    id: "q_quit", manual: true, cat: "work", title: "遞出辭呈", term: "runway", when: working,
    text: (s) => `辭呈只有兩行字，你改了七個版本。主動離職沒有資遣費，也領不到失業給付。你算過，手上的錢大約可以撐 ${Math.max(0, Math.floor((s.cash + s.deposit) / 25000 / s.eco.cpi))} 個月。`,
    choices: [
      c("交出去", "你把識別證放進信封，走出大樓。風很大，天很藍，明天是星期二，你沒有任何地方要去。", { stress: -17, mood: 9, log: "離職。", run: leaveJob }),
      c("收回來", "你把檔案另存成「辭呈_最終版_真的最終版」。", { stress: 2 }),
    ],
  },
  {
    id: "q_jobless", manual: true, cat: "work", when: (s) => !s.job && !s.shop && !has(s, "studying") && !has(s, "whv") && !has(s, "examPrep"), title: "沒有鬧鐘的日子", term: "runway",
    text: "第一週很自由，第三週開始分不清星期幾。你發現，工作除了薪水，還給了日子一個形狀。",
    choices: [
      c("先找一份過渡的工作", "餐廳的制服有點大。你靠自己的手賺到今天的晚餐，覺得踏實。", { mood: 4, stress: 4, run: (s) => { hire(s, "food", 0); s.log.push({ q: s.q, text: "先到餐飲業工作一陣子。", tone: "life" }); } }),
      c("跑外送，保持彈性", "你認識了這座城市每一條巷子，也認識了每一種天氣。", { cash: 62000, health: -4, stress: 5, network: 2 }),
      c("給自己訂作息，認真投履歷", "九點起床，十點投件，三點運動。你把找工作當成一份工作。", { skill: 4, network: 5, mood: 3, stress: 2 }),
    ],
  },
  {
    id: "q_train", manual: true, cat: "work", title: "職業訓練班", term: "humancapital",
    text: "政府補助大部分的學費，三個月，每週二十小時。班上有二度就業的媽媽、退伍的軍人，還有一位學過七種技能的先生。",
    choices: [
      c("報名水電班", "你第一次把燈點亮的時候，全班鼓掌。", { skill: 6, mood: 8, stress: 3, flag: "trained_trade" }, { cost: 9000 }),
      c("報名程式設計班", "你的第一支程式印出「哈囉世界」。你也對螢幕說了聲哈囉。", { skill: 6, mood: 6, stress: 5, flag: "trained_software" }, { cost: 14000 }),
      c("報名數位設計班", "老師說你的配色很大膽。你把它當成稱讚。", { skill: 6, mood: 8, stress: 3, flag: "trained_design" }, { cost: 12000 }),
      c("報名金融證照班", "你考到兩張證照，也終於看懂了自己當年簽的那份保單。", { skill: 6, wisdom: 6, stress: 4, flag: "trained_finance" }, { cost: 11000 }),
    ],
  },
];

function openShop(name, quality) {
  return (s) => {
    leaveJob(s);
    s.shop = { name, quality, since: s.q, profit: 0, earned: 0, lossRun: 0 };
    s.flags.founder = s.q || 0.5;
  };
}
function closeShop(back) {
  return (s) => {
    if (s.shop) s.flags.shopEarned = Math.round(s.shop.earned);
    s.cash += back;
    s.shop = null;
  };
}
function goAbroad(text, pay, hard) {
  return (s) => {
    leaveJob(s);
    s.flags.whv = pay;
    s.flags.whvDone = s.q;
    if (s.partner) s.partner.bond = clamp(s.partner.bond - 16);
    if (!s.home.own) s.home = { ...s.home, type: s.home.city === s.hometown ? "parents" : "share", deal: 1, since: s.q };
    s.stat.health = clamp(s.stat.health - hard * 2);
    s.log.push({ q: s.q, text, tone: "life" });
    s.queue.push({ id: "q_whv_back", at: s.q + 4 });
  };
}

/** 畢業後：全職生拿到新工作，在職生加薪。 */
export function finishMaster(s) {
  const full = s.flags.studying === "full";
  delete s.flags.studying;
  s.flags.master = s.q;
  s.stat.skill = clamp(s.stat.skill + 15);
  s.log.push({ q: s.q, text: "拿到碩士學位。", tone: "good" });
  if (full && !s.job) {
    const last = s.jobs.at(-1);
    const level = Math.min(4, last.level + 1);
    hire(s, last.career, level, payAt(s, last.career, level) * 1.06);
    s.flags.layoffNote = `碩士畢業後找到新工作，月薪 ${money(s.job.salary)}`;
  } else if (s.job) s.job.salary = Math.round((s.job.salary * 1.12) / 100) * 100;
}
