import { c, age, coupled, dating, eldest, has, married, months, parent, since, single, together, working, youngest } from "./helpers";
import { KID_NAMES, PARTNERS } from "../people";
import { moveTo } from "../../engine/housing";
import { BIRTH_GRANT } from "../../engine/params";
import { clamp } from "../../engine/util";

const known = (s, id) => s.exes.some((x) => x.id === id) || s.partner?.id === id;
const start = (id, bond = 52) => (s) => {
  const p = PARTNERS[id];
  s.partner = { id, name: p.name, income: p.income, stage: "dating", bond, since: s.q, marriedAt: null };
  s.time.love = Math.max(1, s.time.love);
  s.log.push({ q: s.q, text: `和${p.name}在一起了。`, tone: "love" });
  s.flags.lastLove = s.q || 0.5;
};
const canMeet = (id) => (s) => single(s) && !known(s, id) && since(s, "lastLove") > 2;
const meetW = (s) => 2.2 + s.time.social * 0.9 + s.time.love * 0.5;
const flavor = (s, map) => map[s.partner.id] ?? map.other;

export default [
  {
    id: "l_meet_ziqing", cat: "love", w: meetW, age: [23, 37], when: canMeet("ziqing"), who: "ziqing", title: "咖啡店裡的記帳表",
    text: "你們共用一張大桌子。對方的筆電開著試算表，顏色分得非常漂亮。發現你在看，子晴把螢幕轉過來：「我有一格叫做『快樂』，每個月兩千，一定要花完。」",
    choices: [
      c("問能不能把那張表傳給你", "你收到檔案，裡面多了一個分頁，寫著「一起吃飯的預算」。", { mood: 13, wisdom: 4, run: start("ziqing", 56) }),
      c("笑一笑，回去做自己的事", "你離開時桌上多了一張便利貼：「快樂那一格，記得要設。」", { mood: 3, wisdom: 2 }),
    ],
  },
  {
    id: "l_meet_yuchen", cat: "love", w: meetW, age: [22, 36], when: canMeet("yuchen"), who: "yuchen", title: "河堤上的相機",
    text: "傍晚的河堤，有人蹲在地上拍一隻貓的影子。貓走了，宇辰轉頭問你：「可以借我你的影子嗎？」",
    choices: [
      c("好，要怎麼站？", "你站了二十分鐘。後來那張照片掛在你們的房間裡，沒有人知道那是你。", { mood: 15, run: start("yuchen", 60) }),
      c("你趕著回家", "你走了一段路回頭看，夕陽剛好落在鏡頭上。", { mood: 2 }),
    ],
  },
  {
    id: "l_meet_pinan", cat: "love", w: meetW, age: [24, 38], when: canMeet("pinan"), who: "pinan", title: "搶同一台計程車",
    text: "大雨，兩隻手同時握住車門。「你去哪？」「火車站。」「順路，上車。」品安一路上接了三通電話，掛掉最後一通時說：「抱歉，我平常沒那麼忙。好吧，我平常就是這麼忙。」",
    choices: [
      c("交換聯絡方式，說要還車錢", "車錢一直沒有還清，因為每次見面，你們都又多欠了對方一頓飯。", { mood: 13, network: 5, run: start("pinan", 53) }),
      c("各自付一半，說再見", "幾個月後你在雜誌專訪上看到那張臉，標題是「不會累的人」。你覺得那天看起來挺累的。", { mood: 1 }),
    ],
  },
  {
    id: "l_meet_ruoning", cat: "love", w: meetW, age: [23, 38], when: canMeet("ruoning"), who: "ruoning", title: "朋友帶來的朋友",
    text: "聚餐上有人把香菜一根一根挑掉，動作跟你一模一樣。若寧抬頭看見，把自己的碗推過來：「我幫你檢查過了，這碗沒有。」",
    choices: [
      c("約下次一起去吃沒有香菜的店", "你們列了一張清單，從第一間開始吃。清單越來越長，沒有人想把它吃完。", { mood: 14, run: start("ruoning", 59) }),
      c("說聲謝謝", "你回家的路上想了很久，沒有想出一個傳訊息的理由。", { mood: 1 }),
    ],
  },
  {
    id: "l_first_trip", cat: "love", w: 5, when: (s) => dating(s) && s.q - s.partner.since < 8, title: "第一次一起旅行", term: "couplemoney",
    text: (s) => flavor(s, {
      ziqing: "子晴做了一份十二頁的行程表，附上交通備案、預算分配和雨天版本。你們在第一站就下雨了。",
      yuchen: "宇辰忘了訂房。晚上九點，你們站在陌生的車站前，宇辰說：「你看，今天有月亮。」",
      pinan: "品安的筆電出現在海邊的陽傘下。「十分鐘就好。」四十分鐘後，你的冰已經融化了。",
      other: "若寧準備了兩人份的雨衣、藥和零食。你什麼都沒帶，只帶了自己。",
    }),
    choices: [
      c("笑著接受，這就是{p}", "很多年後，你們最常說起的就是這一天。", { love: 13, mood: 9 }, { cost: 7000 }),
      c("說出自己的感受", [
        [0.65, "{p}安靜聽完，說：「謝謝你告訴我。」後半段旅程，你們找到了兩個人的節奏。", { love: 15, mood: 7 }],
        [0.35, "你們在高鐵上沒有說話。到站時，一隻手伸過來接走了你的行李。", { love: 3, mood: -3 }],
      ], null, { cost: 7000 }),
    ],
  },
  {
    id: "l_style", cat: "love", w: 3.4, when: (s) => coupled(s) && s.q - s.partner.since > 2, title: "兩種花錢的方式", term: "couplemoney",
    text: (s) => flavor(s, {
      ziqing: "子晴看著你剛買的耳機：「這個，有在預算裡嗎？」語氣很平靜，平靜得讓你緊張。",
      yuchen: "宇辰把這個月的稿費全部拿去買了一顆鏡頭，然後問你可不可以先付房租。",
      pinan: "品安訂了一間很貴的餐廳慶祝加薪，每週都在慶祝。你看著帳單，算了一下存款。",
      other: "若寧想把錢全部放郵局定存：「這樣最安心呀。」你剛讀完一本投資書，有很多話想說。",
    }),
    choices: [
      c("一起設一個共同目標", "你們選了一個地方、一個數字、一個日期。從那天起，花錢之前多了一個共同的問題：這個會讓我們更靠近嗎？", { love: 11, wisdom: 4 }),
      c("尊重對方，各自管好各自的", "你們約好：重大支出先講一聲，其他的不問。這個約定撐過了很多個月。", { love: 5, wisdom: 2 }),
      c("試著說服{p}照你的方法", [
        [0.3, "你講了一個小時，{p}點點頭。後來你發現，點頭的意思是「我聽累了」。", { love: -4, stress: 2 }],
        [0.7, "「你是在教我怎麼生活嗎？」這句話在房間裡停了很久。", { love: -10, mood: -5 }],
      ]),
    ],
  },
  {
    id: "l_cohabit", cat: "love", w: 5, when: (s) => dating(s) && s.q - s.partner.since >= 4 && s.partner.bond > 48, title: "牙刷", term: "couplemoney",
    text: "你發現浴室裡{p}的牙刷已經放了三個月。{p}假裝不經意地說：「我的租約下個月到期。」",
    choices: [
      c("一起找一間兩房公寓", "兩個人的書放在同一個書架上，有三本重複。你們一本都捨不得丟。", { love: 15, mood: 11, run: (s) => { s.partner.stage = "cohabit"; if (!s.home.own) moveTo(s, "apt"); s.log.push({ q: s.q, text: `和${s.partner.name}一起住。`, tone: "love" }); } }),
      c("先一起擠套房，省房租", "晚上翻身要先喊口令。你們存錢的速度變快了，吵架的速度也是。", { love: 9, wisdom: 2, run: (s) => { s.partner.stage = "cohabit"; if (!s.home.own && s.home.type !== "studio") moveTo(s, "studio"); s.log.push({ q: s.q, text: `和${s.partner.name}擠進一間套房。`, tone: "love" }); } }),
      c("再等等", "{p}把牙刷收進袋子裡，說沒關係。牙刷架上留了一圈淡淡的水痕。", { love: -9 }),
    ],
  },
  {
    id: "l_busy", cat: "love", w: (s) => (s.partner && s.time.love <= 1 ? 4 : 1), once: false, cool: 10, when: coupled, title: "行事曆上沒有對方", term: null,
    text: "{p}傳來一張照片，是兩人份的晚餐，其中一份已經涼了。你還在公司，或者在兼差，你也想不起來了。",
    choices: [
      c("現在就回家", "你跑進門時滿頭大汗。{p}把菜重新熱過，沒有生氣，只是說：「下次早點講。」", { love: 11, perf: -3, mood: 5 }),
      c("傳一個道歉的貼圖", "已讀。", { love: -8, mood: -3 }),
      c("訂一個每週固定的約會日", "星期四，不管發生什麼事。你們把它稱作「不可抗力日」。", { love: 14, stress: 1 }),
    ],
  },
  {
    id: "l_propose", cat: "love", w: (s) => (s.partner?.bond > 65 ? 6 : 3), age: [25, 40], when: (s) => s.partner?.stage === "cohabit" && s.q - s.partner.since >= 8 && s.partner.bond > 55, title: "超市裡的問題", term: "wedding",
    text: "你們在冷藏櫃前比較兩種牛奶的價格。{p}忽然說：「如果以後每個星期天都這樣，好像也不錯。」你手上還拿著打折的那一瓶。",
    choices: [
      c("「那我們結婚吧。」", "收銀台的阿姨問為什麼你們兩個在哭，然後送了你們一包糖果。", { love: 18, mood: 18, stress: 4, run: (s) => { s.partner.stage = "engaged"; }, queue: { l_wedding: 2 } }),
      c("「每個星期天都可以啊，不用結婚也行。」", [
        [0.55, "{p}想了想，笑著說對。你們互相指定對方為醫療代理人，把牛奶放進推車裡。", { love: 8, mood: 6, flag: "noWed" }],
        [0.45, "{p}笑了笑，把牛奶放回架上。你們走回家時，中間隔了一個人的距離。", { love: -11, mood: -4, flag: "noWed" }],
      ]),
    ],
  },
  {
    id: "l_wedding", manual: true, cat: "love", title: "婚禮要多大", when: (s) => s.partner?.stage === "engaged", term: "wedding",
    text: "雙方爸媽開出的名單加起來有兩百六十人，其中你認識四十個。婚禮顧問遞來一份報價，字很小，數字很大。",
    choices: [
      c("照爸媽的意思，辦二十六桌", "你換了三套衣服，敬了二十六次酒，沒有吃到任何一口菜。散場後你們坐在休息室，吃著冷掉的炒米粉，笑得東倒西歪。", { cash: -230000, parents: 14, mood: 7, stress: 9, love: 4, network: 6, run: wed("辦了二十六桌的婚禮。") }),
      c("三十個人的小婚禮", "每一個來的人，你都說得出和他們的故事。媽媽一開始不太高興，結束時哭得最慘。", { cash: -160000, parents: 2, mood: 15, love: 12, run: wed("辦了一場三十人的小婚禮。") }),
      c("登記就好，錢拿去當頭期款", "戶政事務所的人說恭喜，你們在門口拍了一張照片，然後去吃巷口的牛肉麵。", { cash: -4000, parents: -6, mood: 9, love: 8, wisdom: 3, run: wed("去戶政事務所登記結婚。") }),
    ],
  },
  {
    id: "l_kid_talk", cat: "love", w: (s) => (s.kids.length ? 5 : 14), once: false, cool: 10, age: [26, 40], when: (s) => married(s) && s.kids.length < 2 && !has(s, "noKids") && !has(s, "expecting") && s.partner.bond > 42 && youngest(s) > 1, title: (s) => (s.kids.length ? "再一個？" : "要不要有小孩"), term: "childcost",
    text: (s) => (s.kids.length
      ? "{kid}抱著娃娃，忽然問你：「我什麼時候會有弟弟妹妹？」你和{p}對看了一眼。"
      : "朋友的小孩在你們家睡著了，小小的手抓著{p}的衣角。回家的路上，誰都沒有先開口。生育補助有 10 萬元，育兒津貼每月 5,000 元起，但你們知道，真正的花費是時間。"),
    choices: [
      c("我們準備好了", [
        [(s) => (age(s) < 35 ? 0.8 : 0.55), "你們把書房清空，刷成淡淡的黃色。", { mood: 11, love: 9, stress: 4, flag: "expecting", queue: { l_birth: 3 } }],
        [(s) => (age(s) < 35 ? 0.2 : 0.45), "試了很久，醫院的走廊你們已經很熟了。{p}說沒關係，你也說沒關係，然後在車上哭了一場。", { mood: -11, stress: 8, love: 5, cash: -60000 }],
      ]),
      c("現在還不是時候", "你們說好兩年後再談一次，然後去看了一場午夜場電影。", { love: 2, stress: -2 }),
      c((s) => (s.kids.length ? "一個就很好" : "我們兩個人就很好"), "這是你們一起做的決定，沒有誰遷就誰。之後每次被親戚問起，你們就在桌子底下握一下手。", { love: 9, mood: 5, parents: -3, flag: "noKids" }),
    ],
  },
  {
    id: "l_birth", manual: true, cat: "love", title: "凌晨四點十二分", when: (s) => coupled(s), term: "childcost",
    text: "護理師把一個很小、很皺、很大聲的人放進你懷裡。你忽然忘記自己這輩子學過的所有字。",
    choices: [
      c("請育嬰假，陪孩子長大一點", "育嬰留停期間有八成薪的津貼，領半年。你學會用一隻手做所有的事，也沒有錯過第一次翻身。", { mood: 14, love: 14, stress: 5, perf: -10, run: birth(0.16) }),
      c("請家人幫忙，盡快回去上班", "媽媽提著兩大袋東西住了進來。你白天開會，晚上聞著奶香睡著。", { mood: 10, parents: 9, stress: 8, love: -2, run: birth(0) }),
      c("找月子中心和托嬰中心", "很貴，但每個人都有睡覺。你們認為這是今年最值得的一筆錢。", { mood: 11, stress: 2, love: 5, cash: -190000, run: birth(0) }),
    ],
  },
  {
    id: "l_newborn", cat: "love", w: 6, when: (s) => youngest(s) < 1, title: "凌晨三點的客廳", term: null,
    text: "你抱著{kid}繞著沙發走第四十圈。每次停下來，哭聲就會再開始。窗外有一戶人家也亮著燈。",
    choices: [
      c("和{p}排班輪流", "你們把夜晚切成兩半。早上在廚房交接時，用一個擁抱代替早安。", { love: 9, stress: -4 }),
      c("讓{p}睡，你來", "你唱了所有記得的歌，包括國歌。{kid}在第二段睡著了。", { love: 8, stress: 6, mood: 6, health: -3 }),
      c("請爸媽來幫忙幾天", "媽媽抱過去，三秒就不哭了。她說：「你小時候也這樣。」", { parents: 8, stress: -5, mood: 4 }),
    ],
  },
  {
    id: "l_kid_word", cat: "love", w: 5, when: (s) => youngest(s) === 1, title: "第一個字", term: null,
    text: "{kid}看著你，很認真地說了第一個字。不是爸爸，也不是媽媽，是「包」。桌上有一顆豆沙包。",
    choices: [
      c("把豆沙包掰一小塊給{kid}", "從此以後，全家都用「包」來表示「我愛你」。", { mood: 13, love: 6, stress: -4 }),
      c("錄下來傳給所有人", "你收到四十二個愛心。爸爸把影片設成了手機鈴聲。", { mood: 11, parents: 7 }),
    ],
  },
  {
    id: "l_kid_edu", cat: "love", w: 4, when: (s) => eldest(s) >= 3 && eldest(s) < 7, title: "幼兒園說明會", term: "opportunity",
    text: "雙語、蒙特梭利、體能館，每學期 {90000}。旁邊的公立幼兒園每月不到三千元，抽籤，中籤率三成。",
    choices: [
      c("抽公幼，沒抽到再說", [
        [0.4, "抽中了！你在里長面前跳了起來。", { mood: 10, cash: 40000 }],
        [0.6, "候補二十三號。你們選了一間準公共化的，老師很溫柔，院子裡有一棵芒果樹。", { mood: 4 }],
      ]),
      c("念雙語", "{kid1}回家用英文說了一個句子，你聽了三次，發現是在要求吃餅乾。", { mood: 4, stress: 4 }, { cost: 180000 }),
    ],
  },
  {
    id: "l_kid_money", cat: "love", w: 5, when: (s) => eldest(s) >= 6, title: "第一次給零用錢", term: "budget",
    text: "{kid1}拿到五十元，立刻跑去買了一顆會發光的球。五分鐘後，球壞了。眼淚掉了下來。",
    choices: [
      c("陪著哭完，再聊聊下次怎麼辦", "下個禮拜，{kid1}在貨架前站了很久，然後把球放回去，牽起你的手。你比存到一百萬還感動。", { mood: 14, wisdom: 4, love: 3 }),
      c("再買一顆", "哭聲停了。你知道這樣不太對，但今天真的很累。", { mood: 3 }, { cost: 50 }),
      c("給三個罐子：花掉、存起來、送給別人", "一年後，第三個罐子裝滿了。{kid1}說要給街上那個募款的姐姐。", { mood: 12, wisdom: 5 }),
    ],
  },
  {
    id: "l_kid_sick", cat: "love", w: 2.4, once: false, cool: 14, when: (s) => youngest(s) < 5, title: "一家三口輪流發燒", term: "medical",
    text: "托兒所的腸病毒通知來了，停課七天。你的特休只剩兩天，{p}的只剩一天。",
    choices: [
      c("請無薪的家庭照顧假", "你們在客廳搭了一個帳篷。{kid}以為這是最棒的假期。", { cash: -9000, mood: 5, love: 5, stress: 4 }),
      c("找臨時保母", "陌生的阿姨很專業。你在公司每半小時看一次手機。", { stress: 7 }, { cost: 14000 }),
      c("拜託爸媽", "爸爸學會了怎麼用體溫計貼紙，非常得意。", { parents: 6, stress: 2, phealth: -1 }),
    ],
  },
  {
    id: "l_inlaws", cat: "love", w: 3, when: (s) => married(s), title: "過年回誰家", term: null,
    text: "除夕只有一個。兩邊的媽媽都說「沒關係，你們決定」，而你們都聽得出來，那不是沒關係的意思。",
    choices: [
      c("一年一邊，輪流", "你們把輪值表貼在冰箱上，一路排到十年後。兩邊的媽媽都拍了照。", { love: 8, parents: 1, stress: 2 }),
      c("把兩家人請到一起吃飯", [
        [0.6, "兩個爸爸聊起了釣魚，約好春天要一起去。你和{p}在廚房裡擊掌。", { love: 11, parents: 9, mood: 9 }],
        [0.4, "席間為了選舉安靜了十五分鐘。幸好甜點及時端上來。", { stress: 8, love: 2 }],
      ], null, { cost: 9000 }),
      c("我們兩個出國過年", "你們在異國的旅館吃泡麵，倒數時電視上講著聽不懂的語言。", { love: 11, mood: 9, parents: -9 }, { cost: 70000 }),
    ],
  },
  {
    id: "l_partner_quit", cat: "love", w: 2.8, when: (s) => together(s) && !has(s, "partnerQuit"), title: "「我想辭職」", term: "runway",
    text: (s) => flavor(s, {
      ziqing: "子晴說忙季又到了，已經三十天沒有在十二點前回家。「我算過了，我們撐得住半年。」表格做得很完整，眼睛很紅。",
      yuchen: "宇辰想辦一場自己的攝影展，需要專心拍半年。",
      pinan: "品安坐在床邊，第一次說出「我好累」。",
      other: "若寧想停下來，去念特殊教育的學分。「有些孩子，我現在還不知道怎麼幫。」",
    }),
    choices: [
      c("「去吧，家裡有我。」", "接下來的半年，你變成唯一的收入。{p}每天早上幫你準備便當，便利貼上畫著不同的動物。", { love: 24, stress: 9, flag: "partnerQuit", run: (s) => { s.partner.income *= 0.35; s.queue.push({ id: "l_partner_back", at: s.q + 3 }); } }),
      c("一起想折衷的辦法", "{p}改成兼職。收入少一點，睡眠多很多。", { love: 11, stress: 3, flag: "partnerQuit", run: (s) => { s.partner.income *= 0.8; } }),
      c("希望對方再撐一下", "{p}點點頭，把那張紙摺起來收進口袋。後來有很多話，也都收進了那個口袋。", { love: -17, mood: -4, flag: "partnerQuit" }),
    ],
  },
  {
    id: "l_partner_back", manual: true, cat: "love", title: "半年之後", when: coupled, term: "humancapital",
    text: (s) => flavor(s, {
      ziqing: "子晴找到了一間準時下班的公司，把那張撐過半年的表格印出來裱框。",
      yuchen: "攝影展開幕那天來了四十個人。最大的那張照片，是你在河堤上的影子。",
      pinan: "品安開了自己的小公司，規定員工六點以後不准傳訊息。",
      other: "若寧拿到證書，第一天上班回來時說：「有個孩子今天看著我的眼睛了。」",
    }),
    choices: [c("為{p}感到驕傲", "你們開了一瓶便宜的氣泡酒，碰杯的聲音很清脆。", { love: 13, mood: 13, run: (s) => { s.partner.income = Math.round(PARTNERS[s.partner.id].income * 1.2); } })],
  },
  {
    id: "l_temptation", cat: "love", w: 1.3, age: [27, 38], when: (s) => coupled(s) && s.partner.bond < 60, title: "太好聊的人", term: null,
    text: "專案的合作夥伴很懂你，訊息從工作聊到電影，再聊到凌晨。你發現自己把手機轉成靜音，面朝下放著。",
    choices: [
      c("停下來，問自己缺的是什麼", "答案是有人聽你說話。那天晚上，你把這件事說給{p}聽，兩個人聊到天亮。", { love: 13, mood: 3, stress: 3, wisdom: 2 }),
      c("繼續聊，反正沒有怎樣", [
        [0.5, "專案結束，訊息也慢慢停了。你刪掉對話，心裡有一塊地方空空的。", { love: -9, mood: -4 }],
        [0.5, "{p}在幫你充電時看到了通知。沒有大吵，只有很長的安靜。", { love: -27, mood: -12, stress: 9 }],
      ]),
    ],
  },
  {
    id: "l_anniv", cat: "love", w: 2, once: false, cool: 8, when: (s) => coupled(s) && s.q - s.partner.since >= 4, title: "紀念日", term: null,
    text: "你在日曆上看到那個小小的星星，是今天。現在下午五點四十分。",
    choices: [
      c("訂一間好餐廳", "燭光、甜點盤上的字。{p}說：「你今天早上才想起來對不對？」你們笑到服務生過來關心。", { love: 9, mood: 6 }, { cost: 4500 }),
      c("親手做一頓飯", "牛排有點老，飯有點硬，{p}吃完了，還舔了盤子。", { love: 12, mood: 7 }, { cost: 900 }),
      c("裝作沒這回事", "{p}什麼都沒說，只是把日曆翻到下一頁。", { love: -9 }),
    ],
  },
  {
    id: "l_ex_wedding", cat: "love", w: 3, when: (s) => s.exes.length > 0 && since(s, "lastLove") > 8, title: "前任的喜帖", term: null,
    text: (s) => `信封上的字你一眼就認出來了。${s.exes[0].name}要結婚了，卡片裡夾著一張紙條：「謝謝你陪過我那幾年。」`,
    choices: [
      c("去參加", "你坐在最後一桌。新人走過來時你們碰了杯，什麼都沒說，什麼都說了。", { mood: 9, wisdom: 2, network: 3 }, { cost: 3600 }),
      c("寄一份禮物", "你寄了一個很好的鍋子。你們以前那個，總是黏底。", { mood: 6 }, { cost: 2800 }),
      c("把卡片收進盒子裡", "盒子裡還有兩張電影票根。你看了一會，把蓋子蓋上。", { mood: -2, stress: 1 }),
    ],
  },
  {
    id: "l_app", cat: "love", w: (s) => 1.4 + s.time.love * 0.5, once: false, cool: 14, age: [23, 38], when: (s) => single(s), title: "交友軟體的第三週", term: "scam",
    text: "有人長得像雜誌封面，在國外當工程師，每天早晚問候。第十九天，對方說有個投資平台想介紹給你，「為了我們的未來」。",
    choices: [
      c("把照片拿去以圖搜尋", "是一位外國演員。你把帳號檢舉，順便看完了那位演員的影集，還不錯。", { wisdom: 6, mood: 1 }),
      c("先問問能不能視訊", "對方說鏡頭壞了，壞了三個星期。你按下封鎖，叫了一份炸雞。", { wisdom: 5, mood: 1 }),
      c("投一點點看看", "錢進去了，人也不見了。你難過的，其實不是錢。", { cash: -45000, mood: -14, stress: 7, wisdom: 8, flag: "scammed" }),
    ],
  },
  {
    id: "l_single_ok", cat: "love", w: 2.4, age: [29, 39], when: (s) => single(s), title: "「怎麼還不找一個？」", term: null,
    text: "年夜飯桌上，六個親戚同時看向你。火鍋的蒸氣升起來，剛好擋住你的臉。",
    choices: [
      c("「我現在過得很好。」", "你發現自己說的是真話。小姑姑在桌子底下對你比了一個讚。", { mood: 9, stress: -3 }),
      c("「有在找啦。」", "大家滿意地轉向下一個受害者，你的表弟。", { mood: -2 }),
      c("認真想想自己要什麼", "回程的車上，你列了一張單子：理想的早晨、理想的週末、理想的吵架方式。你想先把前兩項過好。", { mood: 5, wisdom: 3 }),
    ],
  },
  {
    id: "l_crisis_debt", cat: "love", w: 3, when: (s) => together(s) && s.card > 40000, title: "藏起來的帳單", term: "revolving",
    text: "{p}在書架後面找到那疊信用卡帳單。「這是什麼時候的事？」",
    choices: [
      c("全部說出來", "你說了兩個小時。{p}生氣的不是錢，是你一個人扛。你們一起把帳單排成一條線，從利率最高的開始。", { love: 7, stress: -11, wisdom: 4, run: (s) => { const v = Math.min(s.card, 40000 * s.eco.cpi); s.card -= v; } }),
      c("「我自己會處理。」", "門關上的聲音很輕。你寧願它很大聲。", { love: -18, stress: 6 }),
    ],
  },
  {
    id: "l_secret_save", cat: "love", w: 1.6, when: (s) => together(s) && months(s) > 4, title: "衣櫃裡的餅乾盒", term: null,
    text: "你在找冬天的被子時，發現一個餅乾盒，裡面是一疊現金和一張紙：「給我們的極光基金」。",
    choices: [
      c("偷偷放進去一點", "半年後{p}打開盒子，數了三次，然後大喊你的名字。", { love: 15, mood: 9 }, { cost: 20000 }),
      c("原封不動蓋回去", "你什麼都沒說，只是從那天起，常常查極光的季節。", { love: 5, mood: 7 }),
    ],
  },
  {
    id: "l_kid_draw", cat: "love", w: 3, when: (s) => eldest(s) >= 4, title: "我的家", term: null,
    text: "幼兒園的作業：畫出你的家人。{kid1}把每個人都畫得很大，只有你站在很遠的角落，手上拿著一個方形的東西。「那是你的手機呀。」",
    choices: [
      c("這個週末把手機關機", "你們去撿了一整袋的落葉。星期一交出來的新圖裡，你站在正中間。", { mood: 12, love: 7, perf: -2, stress: -5 }),
      c("把畫貼在辦公桌前", "每次想多留一個小時，你就抬頭看它一眼。", { mood: 4, stress: 2 }),
    ],
  },
  {
    id: "l_vow", cat: "love", w: 4, age: [35, 40], when: (s) => married(s) && s.partner.bond > 60 && s.q - s.partner.since > 24, title: "還是那間超市", term: null,
    text: "冷藏櫃換成了新的，牛奶漲了好幾次價。{p}拿起打折的那一瓶，看了看你：「你還記得嗎？」",
    choices: [
      c("「每個星期天。」", "收銀台換了一個年輕人。他不知道為什麼這兩個人看著一瓶牛奶笑成這樣。", { love: 14, mood: 14 }),
      c("假裝不記得", "{p}瞪了你一眼。你從口袋裡拿出一包糖果，跟當年那包一樣。", { love: 16, mood: 13 }),
    ],
  },
  {
    id: "l_reunite", cat: "love", w: 2.4, age: [28, 39], when: (s) => single(s) && s.exes.some((x) => x.stage !== "married") && since(s, "lastLove") > 10, title: "在書店遇見以前的人", term: null,
    text: (s) => `同一個書架，伸手拿同一本書。${s.exes.find((x) => x.stage !== "married").name}剪了頭髮，笑起來還是一樣。「你也變了。」對方說。`,
    choices: [
      c("一起喝杯咖啡", [
        [0.5, "咖啡續了三次。你們都不是當年的那兩個人了，也許這正是重點。", { mood: 14, run: (s) => { const x = s.exes.find((e) => e.stage !== "married"); s.exes = s.exes.filter((e) => e !== x); start(x.id, 58)(s); } }],
        [0.5, "你們聊得很開心，然後在路口說了再見。這次沒有人哭。", { mood: 8, stress: -3 }],
      ]),
      c("把書讓給對方", "你走出書店時下起小雨，你發現自己沒有回頭。", { mood: 4 }),
    ],
  },
  {
    id: "l_layoff_partner", cat: "love", w: (s) => (["crisis", "slow"].includes(s.eco.regime) ? 6 : 0.3), when: (s) => together(s) && working(s) && !has(s, "partnerQuit"), title: "{p}被裁員了", term: "emergency",
    text: "{p}比平常早回家，手上抱著一個紙箱，裡面有一盆多肉和一個馬克杯。",
    choices: [
      c("把緊急預備金的帳戶打開給{p}看", "「你看，我們有準備。」{p}靠在你肩上，過了很久才說話。三個月後，新工作找到了。", { love: 17, wisdom: 4, stress: 5 }, { cost: 60000 }),
      c("「你要趕快找工作。」", "你說的是事實，但那不是{p}那一刻需要的話。", { love: -15, stress: 6, cash: -40000 }),
    ],
  },
  {
    id: "l_divorce_after", cat: "love", w: 8, when: (s) => has(s, "divorced") && since(s, "divorced") < 8, title: "空出來的半邊衣櫃", term: null,
    text: "你還是只用左邊。右邊空著，掛著三個衣架，風吹進來時會互相碰撞。",
    choices: [
      c("把衣櫃重新整理一遍", "你買了一件從前不敢穿的顏色，掛在正中間。", { mood: 9, stress: -5 }, { cost: 2400 }),
      c("約朋友來家裡吃飯", "六個人擠在小小的餐桌旁，有人把醬油打翻了。那個家又有了聲音。", { mood: 12, network: 3, zhe: 5, yun: 5 }, { cost: 1800 }),
    ],
  },
  {
    id: "l_love_parent", cat: "love", w: 3, when: (s) => coupled(s) && s.q - s.partner.since >= 2, title: "帶{p}回家吃飯", term: null,
    text: (s) => flavor(s, {
      ziqing: "爸爸問子晴做什麼工作，聊到最後，爸爸拿出了自己的保單請教。",
      yuchen: "爸爸問宇辰：「攝影師，有固定薪水嗎？」桌上的湯忽然變得很燙。",
      pinan: "品安吃到一半接了電話，媽媽默默把菜拿去保溫。",
      other: "若寧和媽媽在廚房裡聊了一個小時，出來時兩個人都在笑，而且都在看你。",
    }),
    choices: [
      c("站在{p}這一邊", "你在桌子底下握住{p}的手。爸爸看見了，咳了一聲，夾了一塊魚到{p}碗裡。", { love: 13, parents: -1, mood: 5 }),
      c("努力炒熱氣氛", "你講了三個小時候的糗事。大家都笑了，你犧牲得很值得。", { love: 6, parents: 7, stress: 3 }),
    ],
  },
  {
    id: "l_single_parent", cat: "love", w: 5, when: (s) => parent(s) && single(s), title: "聯絡簿上的一行字", term: "opportunity",
    text: "老師寫著：「{kid1}今天說，我家有兩個家，所以我有兩張床。」你看了很久，不知道該笑還是該哭。",
    choices: [
      c("在下面回一行字", "你寫：「對，而且兩邊都很愛他。」老師畫了一顆很大的星星。", { mood: 9, stress: -4 }),
      c("加入單親家長的互助群組", "原來有這麼多人在凌晨一點醒著。你們互相接送小孩，互相借燉鍋。", { network: 8, mood: 8, stress: -7 }),
    ],
  },
];

function wed(text) {
  return (s) => {
    s.partner.stage = "married";
    s.partner.marriedAt = s.q;
    s.flags.married = s.q;
    s.log.push({ q: s.q, text: `和${s.partner.name}結婚，${text}`, tone: "love" });
  };
}

function birth(leave) {
  return (s) => {
    const used = s.kids.map((k) => k.name);
    const name = KID_NAMES.filter((n) => !used.includes(n))[(s.seed >>> 3) % (KID_NAMES.length - used.length)];
    s.kids.push({ name, born: s.q });
    s.cash += BIRTH_GRANT;
    delete s.flags.expecting;
    if (leave && s.job) {
      // 留停半年：少掉的薪水扣掉八成津貼（以投保薪資為上限）
      const lost = s.job.salary * 6 - Math.min(s.job.salary, 45800) * 0.8 * 6;
      s.cash = Math.max(0, s.cash - lost);
      s.flags.parentalLeave = s.q;
    }
    if (["share", "studio"].includes(s.home.type) && !s.home.own) moveTo(s, "apt");
    s.stat.stress = clamp(s.stat.stress + 4);
    s.log.push({ q: s.q, text: `${name}出生了。`, tone: "love" });
  };
}

