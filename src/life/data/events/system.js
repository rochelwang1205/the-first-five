import { c, together } from "./helpers";
import { CAREERS } from "../careers";
import { hire, layOff, payAt, quitJob } from "../../engine/career";
import { addLoan, debtOf, sellAsset } from "../../engine/finance";
import { moveTo } from "../../engine/housing";
import { money, clamp } from "../../engine/util";
import { ASSETS } from "../../engine/params";

const nextLevel = (s) => CAREERS[s.job.career].levels[s.job.level + 1];

export function endLove(s, amount = 0) {
  const p = s.partner;
  s.exes.push({ id: p.id, name: p.name, stage: p.stage, until: s.q });
  if (amount) s.cash += amount;
  s.partner = null;
  s.log.push({ q: s.q, text: `和${p.name}${p.stage === "married" ? "離婚" : "分手"}了。`, tone: "bad" });
}

// 由引擎觸發的事件，不會被隨機抽到
export default [
  {
    id: "sys_promo", manual: true, cat: "work", title: "主管找你進會議室",
    when: (s) => s.job && nextLevel(s),
    text: (s) => `「這幾季的表現大家都看在眼裡。${nextLevel(s).title}的位置，想請你來接。」新月薪大約 ${money(Math.max(payAt(s, s.job.career, s.job.level + 1), s.job.salary * 1.08))}，責任也會變重。`,
    choices: [
      c("接下來", "你在電梯裡傳訊息給家人，打了三次才把字打對。隔天，信箱裡多了十七封要你決定的信。", { stress: 7, mood: 8, network: 3, run: (s) => promote(s, 1), term: "raise" }),
      c("先談薪水再答應", [
        [(s) => 0.35 + s.stat.network / 180 + (s.trait === "brave" ? 0.15 : 0), "你把這兩年的成果列成一頁，語氣平穩地報了數字。主管看了很久，說：「合理。」", { stress: 6, mood: 11, wisdom: 2, run: (s) => promote(s, 1.07) }],
        [0.5, "主管說今年的預算就這樣了，不過答應明年優先調整。你還是升了，也學會下次要更早開口。", { stress: 7, mood: 4, wisdom: 2, run: (s) => promote(s, 1) }],
      ], { term: "raise" }),
      c("婉拒，現在的步調剛剛好", "主管有點意外。你走出會議室時肩膀很輕。升遷不是唯一的前進方式。", { stress: -6, mood: 4, perf: -8, run: (s) => { s.job.levelSince = s.q; s.flags.declinedPromo = s.q; } }),
    ],
  },
  {
    id: "sys_layoff", manual: true, cat: "work", title: "一封主旨是「組織調整」的信",
    when: (s) => s.job,
    text: "人資的語氣很溫和，桌上放著一包面紙和一份文件。公司要縮編，你的部門只留一半的人，而你不在那一半裡。",
    choices: () => layoffChoices,
  },
  {
    id: "sys_offer", manual: true, cat: "work", title: "錄取通知",
    when: (s) => s.offer,
    text: (s) => `${CAREERS[s.offer.career].name}「${CAREERS[s.offer.career].levels[s.offer.level].title}」，月薪 ${money(s.offer.salary)}。${s.job ? `你現在的月薪是 ${money(s.job.salary)}。` : "你已經有一陣子沒有固定收入了。"}`,
    choices: (s) => [
      c("接受", s.job ? "你花了兩週交接，最後一天收到一張大家簽名的卡片。新公司的咖啡機比較大台。" : "報到那天你提早四十分鐘到，在樓下便利商店坐著等。", { mood: 7, stress: 4, run: takeOffer, term: "jobhop" }),
      ...(s.job ? [c("拿這份 offer 跟現在的公司談", [
        [(x) => 0.3 + x.job.perf / 200, "主管問你要多少才願意留下。你說了一個數字，對方點頭。你們都知道，這張牌只能用一次。", { raise: 0.09, mood: 5, stress: 3, run: clearOffer }],
        [0.45, "主管祝你前程似錦。氣氛變得有點微妙，你決定還是去新公司。", { mood: 1, stress: 4, run: takeOffer }],
      ])] : []),
      c("婉拒", "你寫了一封得體的回信。知道自己有選擇，本身就是一種底氣。", { mood: 2, wisdom: 1, run: clearOffer }),
    ],
  },
  {
    id: "sys_nooffer", manual: true, cat: "work", title: "感謝您的投遞",
    text: "信寫得很客氣，每一封都祝你順利。你數了數，這一季投了二十三份，面試四次，沒有一份錄取。",
    choices: [
      c("寫信請教面試官哪裡可以更好", "有兩位回信了。其中一封寫得很長，你把它印出來貼在桌前。", { skill: 3, network: 2, mood: -2 }),
      c("休息幾天再說", "你睡到自然醒，去河邊走了一圈。履歷還在，機會也還會有。", { mood: 2, stress: -4 }),
    ],
  },
  {
    id: "sys_breakup", manual: true, cat: "love", title: "很久沒有好好說話",
    when: (s) => s.partner,
    text: (s) => `${s.partner.name}坐在桌子對面，手機面朝下放著。「我們是不是很久沒有好好說話了？」你想了想，上一次兩個人一起吃晚餐，好像是上個月的事。`,
    choices: (s) => [
      c("放下手邊的事，重新開始", [
        [(x) => 0.35 + x.stat.mood / 200, "你們把行事曆攤開，圈出每週一個晚上。一開始有點尷尬，第三週兩個人笑到停不下來。", { love: 38, stress: 3, run: (x) => { x.time.love = Math.max(x.time.love, 2); trim(x); } }],
        [0.45, "你很努力，{p}也看見了。但有些距離不是一個月能走回來的，你們決定到這裡。", { mood: -16, stress: 8, run: part }],
      ]),
      ...(s.partner.stage === "married" || s.partner.stage === "engaged" ? [c("一起去做伴侶諮商", "諮商師請你們輪流說話，另一個人只能聽。你第一次知道，{p}一直記得你忘記的那個生日。", { love: 44, mood: 4, wisdom: 2 }, { cost: 24000 })] : []),
      c("和平分開", "你們把共用的帳號一個一個改了密碼，像在拆一件織了很久的毛衣。", { mood: -14, stress: 5, run: part }),
    ],
  },
  {
    id: "sys_hospital", manual: true, cat: "health", title: "身體先喊停了",
    text: "你在上班途中眼前一黑，醒來時已經在急診室。醫師翻著報告，說你的身體透支了很久，需要住院觀察。",
    choices: (s) => [
      c(s.insurance.med ? "住院治療，申請醫療險理賠" : "住院治療", s.insurance.med
        ? "你住了六天。自費的檢查和病房差額，保險理賠了大部分。出院那天，陽光亮得不像話。"
        : "你住了六天。健保負擔了大部分，但自費檢查、病房差額和請假少掉的薪水，全都要自己出。",
      { cash: s.insurance.med ? -8000 : -62000, health: 26, stress: -22, mood: -6, perf: -6, term: "medical", log: "因為過勞住院六天。", tone: "bad" }),
      c("住三天就出院上班", "主管說辛苦了。你把藥袋收進抽屜最深處，身體記了一筆帳。", { cash: s.insurance.med ? -4000 : -30000, health: 11, stress: 4, mood: -8, term: "medical", log: "住院三天就回去上班。", tone: "bad" }),
    ],
  },
  {
    id: "sys_burnout", manual: true, cat: "health", title: "早上起不來的那種累",
    text: "鬧鐘響了四次。你盯著天花板，發現自己不是想睡，是不想面對今天。這樣的早晨已經連續三個星期了。",
    choices: (s) => [
      c("請長假，徹底休息", "第一週你還會半夜驚醒看信箱。第三週，你發現樓下的樹開花了。", { cash: -25000, stress: -34, health: 8, mood: 9, perf: -10, run: (x) => { x.time.rest = Math.max(x.time.rest, 3); trim(x); } }),
      c("去看身心科", "醫師聽你說了四十分鐘，沒有打斷。你拿到藥，也拿到一句「這不是你不夠努力」。", { cash: -4000, stress: -24, mood: 8, wisdom: 2, flag: "therapy" }),
      ...(s.job ? [c("辭職", "你把識別證放在桌上。沒有下一份工作，也沒有計畫，但那天晚上你睡了十一個小時。", { stress: -38, mood: 10, run: (x) => { quitJob(x); x.log.push({ q: x.q, text: "累到極限，辭掉工作。", tone: "life" }); } })] : []),
      c("撐過去就好", "你買了更貴的咖啡。身體沒有說話，只是默默記著。", { stress: -6, health: -13, mood: -8 }),
    ],
  },
  {
    id: "sys_low", manual: true, cat: "health", title: "什麼都提不起勁",
    text: "以前喜歡的事，現在都覺得很遠。朋友的訊息堆在那裡，你想回，但不知道該說什麼。",
    choices: [
      c("找一個信任的人說說話", "你只傳了「最近不太好」，對方二十分鐘後就出現在樓下，手上提著熱豆漿。說出來之後，事情沒有變少，但沒那麼重了。", { mood: 16, stress: -8, network: 2, parents: 2 }),
      c("找專業的人幫忙", "你撥了安心專線 1925，也預約了諮商。諮商師說，情緒低落跟感冒一樣，可以治療，也需要時間。", { cash: -8000, mood: 19, stress: -14, health: 3, wisdom: 2, flag: "therapy" }),
      c("帶自己去海邊走走", "你搭了最早的一班車。海很吵，心裡反而安靜下來。", { cash: -2500, mood: 11, stress: -9 }),
    ],
  },
  {
    id: "sys_cardwarn", manual: true, cat: "money", title: "這個月也只繳最低", term: "revolving",
    when: (s) => s.card > 1000,
    text: (s) => `信用卡帳單寫著未繳餘額 ${money(s.card)}。循環利率逼近 15%，光是利息，每個月就要 ${money((s.card * 0.15) / 12)}。最低應繳那一欄看起來很友善，其實最貴。`,
    choices: (s) => [
      c("借一筆利率較低的信貸，把卡債還清", "你用 7.5% 的信貸換掉 15% 的卡債，每個月固定還，看得到終點。卡片暫時交給抽屜保管。", { stress: -6, wisdom: 4, term: "consolidate", run: (x) => { addLoan(x, { type: "personal", name: "整合信貸", amount: Math.round(x.card), rate: 0.075, months: 60 }); x.card = 0; } }, { need: (x) => (x.job ? true : "沒有固定收入，銀行不核貸") }),
      ...(Object.keys(ASSETS).some((k) => s.inv[k].value > 5000) ? [c("賣掉投資來還", "賣的時候有點捨不得。但沒有哪一種投資能穩定賺到 15%，還卡債就是報酬最確定的一筆。", { stress: -8, wisdom: 4, run: (x) => {
        for (const k of ["crypto", "stock", "div", "tw", "global", "bond"]) {
          if (x.card < 1) break;
          const got = sellAsset(x, k, x.card * 1.01);
          const back = Math.min(got, x.card); x.card -= back; x.cash -= back;
        }
      } })] : []),
      c("砍掉所有娛樂，拚幾個月", "你退訂了四個串流平台，發現有兩個根本忘了自己有訂。", { mood: -6, wisdom: 2, run: (x) => { x.budget.fun = 0; x.budget.food = Math.min(x.budget.food, 1); x.budget.invest = 0; } }),
      c("先繳最低，下個月再說", "下個月的你收到了這個月的你留下的帳單。", { stress: 5, mood: -3 }),
    ],
  },
  {
    id: "sys_debt", manual: true, cat: "money", title: "銀行打來的第十一通電話", term: "negotiate",
    when: (s) => s.card > 1000,
    text: (s) => `負債滾到 ${money(debtOf(s))}，你開始不敢接陌生來電。客服這次沒有催繳，而是問你：「有沒有考慮過前置協商？」`,
    choices: [
      c("申請前置協商", "你把所有帳單攤在桌上，第一次看清楚總數。協商後利率降到 4%，分七年還。信用紀錄會留下痕跡，但電話終於不響了。", { stress: -18, mood: 5, wisdom: 6, log: "申請債務協商，重新開始。", run: (s) => {
        const amount = Math.round(s.card);
        addLoan(s, { type: "settled", name: "協商還款", amount, rate: 0.04, months: 84 });
        s.card = 0; s.flags.badCredit = s.q; s.budget.invest = 0; s.budget.fun = 0;
      } }),
      c("向家人開口", [
        [(s) => s.parents.bond / 100, "爸媽沉默了一會，隔天匯了一筆錢過來，備註寫「慢慢還」。你在提款機前站了很久。", { parents: -8, stress: -14, mood: -4, wisdom: 4, run: (s) => { const v = Math.min(s.card, 300000 * s.eco.cpi); s.card -= v; addLoan(s, { type: "family", name: "爸媽的借款", amount: v, rate: 0, months: 72 }); } }],
        [0.4, "電話那頭吵了起來，最後不歡而散。錢沒借到，話倒是說重了。", { parents: -14, mood: -10, stress: 6 }],
      ]),
    ],
  },
];

function promote(s, bonus) {
  const level = s.job.level + 1;
  s.job.salary = Math.round(Math.max(payAt(s, s.job.career, level), s.job.salary * 1.08) * bonus / 100) * 100;
  s.job.level = level;
  s.job.levelSince = s.q;
  s.job.perf = 54;
  s.maxLevel = Math.max(s.maxLevel, level);
  s.jobs.push({ career: s.job.career, level, from: s.q });
  s.log.push({ q: s.q, text: `升上${CAREERS[s.job.career].levels[level].title}。`, tone: "good" });
}
function takeOffer(s) {
  const { career, level, salary } = s.offer;
  if (s.job) { if (!s.past.includes(s.job.career)) s.past.push(s.job.career); s.jobs.at(-1).to = s.q; }
  const change = !s.job || s.job.career !== career;
  hire(s, career, level, salary);
  s.flags.hops = (s.flags.hops ?? 0) + 1;
  s.log.push({ q: s.q, text: `${change ? "開始" : "換公司，繼續"}當${CAREERS[career].levels[level].title}，月薪 ${money(salary)}。`, tone: "good" });
  clearOffer(s);
}
function clearOffer(s) { delete s.offer; }
function trim(s) {
  // 為伴侶或休息騰出時間：從副業、工作、進修開始減
  const total = () => Object.values(s.time).reduce((a, b) => a + b, 0);
  for (const k of ["side", "work", "learn", "social"]) while (total() > 7 && s.time[k] > 0) s.time[k]--;
}
function part(s) {
  const kids = s.kids.length;
  const wed = s.partner.stage === "married";
  const share = wed ? -Math.max(0, s.cash + s.deposit) * 0.25 : 0;
  const was = together(s);
  endLove(s);
  if (share) s.cash += share;
  if (s.cash < 0) { s.deposit = Math.max(0, s.deposit + s.cash); s.cash = 0; }
  if (kids) s.stat.stress = clamp(s.stat.stress + 6);
  if (was && !s.home.own && s.home.type === "apt" && !kids) moveTo(s, "studio");
  if (wed) s.flags.divorced = s.q;
}

/** 裁員：先算好資遣費與失業給付，再把實際金額寫進這一季的結算。 */
function layoff(label, multiple) {
  return (s) => {
    const { severance, amount } = layOff(s);
    const extra = Math.round((severance * (multiple - 1)) / 100) * 100;
    s.cash += extra;
    s.log.push({ q: s.q, text: "被裁員了。", tone: "bad" });
    s.flags.layoffNote = `${label}：資遣費 ${money(severance + extra)}，失業給付每月 ${money(amount)}，最多六個月`;
  };
}
const layoffChoices = [
  c("確認資遣費與非自願離職證明", "你逐條看完才簽名。資遣費依年資計算，離職證明也拿到了，可以去申請失業給付。走出大樓時，天還亮著。", { mood: -14, stress: 10, term: "severance", run: layoff("離職結算", 1) }),
  c("據理力爭，談更好的條件", [
    [(s) => 0.3 + s.stat.wisdom / 160, "你先查過勞基法，語氣平靜，每一條都說得出根據。對方離開十分鐘，回來時多加了一筆。", { mood: -8, stress: 8, wisdom: 3, run: layoff("爭取成功", 1.6) }],
    [0.45, "對方只重複說「這是公司的決定」。該有的你都拿到了，多的沒有。", { mood: -15, stress: 12, run: layoff("離職結算", 1) }],
  ], { term: "severance" }),
];
