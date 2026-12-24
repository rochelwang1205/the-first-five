import { c, age, has, investing, months, single, working, coupled, since } from "./helpers";
import { buyAsset, investValue, sellAsset, liquid } from "../../engine/finance";
import { ASSETS } from "../../engine/params";
import { money } from "../../engine/util";

const sellAll = (s, part = 1, keys = Object.keys(ASSETS)) => keys.forEach((k) => sellAsset(s, k, s.inv[k].value * part));
const crash = (s) => s.eco.regime === "crisis";

export default [
  {
    id: "m_budget_app", cat: "money", w: 14, age: [22, 24], title: "錢都去哪了", term: "budget",
    text: "發薪日過了十天，你看著餘額，努力回想這個月到底買了什麼。飲料、外送、計程車，還有一筆你完全沒有印象的 399。",
    choices: [
      c("記帳一個月看看", "你發現自己每個月在手搖飲上花了 {2100}。不是要戒掉，只是終於知道了。", { wisdom: 6, stress: 1 }),
      c("分成三個帳戶：生活、儲蓄、玩樂", "玩樂帳戶花完就停，花的時候也不再有罪惡感。", { wisdom: 6, mood: 3, term: "payfirst" }),
      c("賺錢就是要花啊", "你點了一杯大杯的。", { mood: 4 }),
    ],
  },
  {
    id: "m_emergency", cat: "money", w: (s) => (months(s) < 3 ? 5 : 1), age: [22, 28], title: "手機掉進馬桶", term: "emergency",
    text: "撈起來的時候螢幕閃了兩下，就再也沒有亮過。維修要 {9000}，換新要 {26000}。",
    choices: [
      c("買一支堪用的二手機", "背面有一道刮痕，除此之外一切正常。你很快就忘記它是二手的。", { wisdom: 3 }, { cost: 7500 }),
      c("維修原本的", "三天後拿回來，照片都還在。你立刻把備份功能打開。", { wisdom: 1 }, { cost: 9000 }),
      c("直接換最新款", "開箱的那五分鐘非常快樂。", { mood: 7 }, { cost: 26000 }),
    ],
  },
  {
    id: "m_first_invest", cat: "money", w: 8, age: [22, 26], when: (s) => !investing(s), title: "同事都在聊股票", term: "etf",
    text: "午餐時間，隔壁桌在比誰的標的漲得多。你插不上話，只好專心吃便當。下午，你打開了開戶網站。",
    choices: [
      c("先買一點全球股票 ETF，每月固定扣款", "畫面跳出「委託成功」。沒有煙火，沒有音樂。你後來才知道，無聊正是它的優點。", { wisdom: 6, term: "dca", run: (s) => { buyAsset(s, "global", Math.min(s.cash * 0.4, 20000)); if (!s.budget.invest) s.budget.invest = 3000; } }),
      c("跟著同事買那支飆股", [
        [0.35, "一個月漲了三成。你開始覺得自己可能有天分，這是整件事裡最危險的部分。", { mood: 9, term: "concentration", run: (s) => { buyAsset(s, "stock", Math.min(s.cash * 0.5, 30000)); s.inv.stock.value *= 1.3; } }],
        [0.65, "你買在最高點。同事說他上週就賣了，忘記跟你講。", { mood: -8, wisdom: 6, term: "concentration", run: (s) => { buyAsset(s, "stock", Math.min(s.cash * 0.5, 30000)); s.inv.stock.value *= 0.68; } }],
      ]),
      c("先把緊急預備金存滿再說", "你把目標寫成「三個月生活費」。存到之前，隔壁桌的聲音就當背景音樂。", { wisdom: 5, term: "emergency" }),
    ],
  },
  {
    id: "m_scam_1", cat: "scam", w: 3.2, age: [23, 34], title: "「老師」的投資群組", term: "scam",
    text: "一則廣告把你帶進一個三百人的群組。每天早上有人貼對帳單，獲利全是紅色的。助理「小雅」私訊你：「老師這週有內線，要不要先用小額試試？」",
    choices: [
      c("截圖，撥 165 查證", "接線員一聽群組名稱就嘆了口氣：「這個月第四十通了。」你把群組檢舉、退出，順便提醒了家族群組。", { wisdom: 8, parents: 2 }),
      c("用 {10000} 試試水溫", "三天後，你真的領回 {13000}。小雅傳來一個灑花的貼圖：「下次可以放大部位喔。」", { cash: 3000, mood: 6, flag: "scamHook", queue: { m_scam_2: 1 } }),
      c("潛水看看就好", "你沒有投錢，但每天看著別人的對帳單，心裡有個地方癢癢的。", { stress: 3, queue: { m_scam_3: 2 } }),
    ],
  },
  {
    id: "m_scam_2", manual: true, cat: "scam", title: "加碼名額只剩三位", term: "scam",
    text: "小雅說這檔是「老師壓箱寶」，保證獲利 30%，要在今天下午三點前匯款。帳戶名稱是一間你沒聽過的貿易公司。群組裡大家都在刷「已上車」。",
    choices: [
      c("匯款 {200000}", "你看著 App 裡的數字漲到六十萬。要出金時，客服說要先繳兩成保證金，然後是稅金，然後就再也沒有人回了。三百人的群組，只有你一個是真人。", { mood: -24, stress: 20, wisdom: 12, log: "被假投資詐騙。", tone: "bad", flag: "scammed", queue: { m_scam_after: 1 } }, { cost: 200000 }),
      c("要求先把錢全部領出來", "小雅的語氣一下子變了。你忽然看清楚了，截圖存證，撥了 165。那賺到的三千元，你一直不敢花。", { wisdom: 9, stress: 5, unflag: "scamHook" }),
      c("問問小芸的意見", "她只回了四個字：「保證？獲利？」你盯著螢幕，背脊發涼，馬上退出了群組。", { wisdom: 8, yun: 4, unflag: "scamHook" }),
    ],
  },
  {
    id: "m_scam_3", manual: true, cat: "scam", title: "潛水的人被點名了", term: "scam",
    text: "小雅傳來訊息：「看你都沒上車，老師說可以幫你留一個體驗名額，不用錢，只要提供存摺封面和提款卡做身分驗證。」",
    choices: [
      c("拒絕並檢舉", "交出帳戶可能會變成詐騙集團的人頭，還會吃上官司。你把這件事告訴了身邊所有人。", { wisdom: 8, network: 1 }),
      c("只給存摺封面應該沒關係吧", [
        [0.5, "銀行行員打來，說有可疑款項要匯入，已經先擋下。你嚇出一身冷汗。", { stress: 9, wisdom: 8 }],
        [0.5, "帳戶被列為警示戶。你花了三個月跑警局、寫說明，才證明自己也是受害人。", { stress: 18, mood: -14, wisdom: 9, cash: -12000, flag: "badCredit", log: "帳戶被詐騙集團利用，花了三個月才解除警示。", tone: "bad" }],
      ]),
    ],
  },
  {
    id: "m_scam_after", manual: true, cat: "scam", title: "要不要告訴別人", when: (s) => has(s, "scammed"),
    text: "你已經三天沒有睡好。警察說能追回的機會不高。媽媽傳訊息問你最近好不好，你打了又刪。",
    choices: [
      c("告訴家人", "電話那頭安靜了一下。媽媽說：「人沒事就好，錢再賺。」你哭得像個小孩。", { mood: 15, stress: -14, parents: 7 }),
      c("寫下整個過程，匿名發出去", "留言有嘲笑，也有感謝。有一則寫著：「我剛剛正要匯款。」你救了一個人。", { mood: 11, stress: -8, network: 4, wisdom: 3 }),
      c("自己吞下去", "你把 App 刪掉，把那個數字記在心裡。每次路過提款機，都會想起來。", { mood: -5, stress: 5 }),
    ],
  },
  {
    id: "m_crash", cat: "market", w: (s) => (crash(s) ? 40 : 0), once: false, cool: 9, when: (s) => crash(s) && investing(s), title: "滿江綠油油", term: "volatility",
    text: (s) => `台股連跌了好幾週，新聞用紅色大字寫著「股災」。你的投資剩下 ${money(investValue(s))}，手指停在「全部賣出」的按鈕上。`,
    choices: [
      c("什麼都不做，關掉 App", "你去公園走了一圈。樹不知道股市跌了，狗也不知道。", { stress: 5, wisdom: 7, term: "holding", flag: "heldCrash" }),
      c("照原計畫，再多買一點", "按下去的時候手有點抖。你告訴自己，買的是未來十年，不是明天。", { stress: 8, wisdom: 7, term: "dca", flag: ["heldCrash", "boughtDip"], run: (s) => buyAsset(s, s.inv.global.value >= s.inv.tw.value ? "global" : "tw", s.cash * 0.35) }, { need: (s) => (s.cash > 20000 ? true : "手上的現金不夠") }),
      c("賣掉一半，睡得著比較重要", "你終於睡了一覺。市場沒有等你，但你的身體等到你了。", { stress: -6, mood: 2, wisdom: 2, run: (s) => sellAll(s, 0.5) }),
      c("全部賣掉", "畫面變成乾淨的零。你鬆了一口氣，同時知道，自己剛剛把帳面上的損失變成真的了。", { stress: -9, mood: -7, flag: "panicSold", run: (s) => sellAll(s) }),
    ],
  },
  {
    id: "m_crash_cash", cat: "market", w: (s) => (crash(s) ? 14 : 0), once: false, cool: 14, when: (s) => crash(s) && !investing(s) && liquid(s) > 50000, title: "大家都在喊跑", term: "volatility",
    text: "群組裡一片哀號，你手上全是現金，一點都沒有受傷。阿哲問你：「現在是不是該進場？」",
    choices: [
      c("分成六次，每月固定買進", "你不知道底部在哪裡，所以乾脆不猜。", { wisdom: 6, term: "dca", run: (s) => { s.budget.invest = Math.max(s.budget.invest, Math.round(s.cash / 6 / 1000) * 1000); s.budget.alloc = { tw: 40, global: 60, div: 0, bond: 0, stock: 0, crypto: 0 }; } }),
      c("一次全部買進", "你按下送出，然後整晚都在看盤後新聞。", { stress: 9, run: (s) => buyAsset(s, "tw", s.cash * 0.85) }),
      c("繼續觀望", "你等一個更低的點。後來它沒有來，或是來了你沒認出來。", { wisdom: 1 }),
    ],
  },
  {
    id: "m_boom", cat: "market", w: (s) => (s.eco.regime === "boom" && s.eco.since >= 2 ? 6 : 0), once: false, cool: 14, title: "計程車司機報明牌", term: "fomo",
    text: "司機從後照鏡看著你：「少年仔，現在不買股票就是笨蛋。」連樓下的早餐店都在討論要不要借錢進場。",
    choices: [
      c("檢查一下自己的配置比例", "股票漲太多，占比已經超過計畫。你賣掉一點換成債券，像幫植物修枝。", { wisdom: 7, term: "rebalance", run: (s) => { const v = (s.inv.tw.value + s.inv.stock.value + s.inv.crypto.value) * 0.2; for (const k of ["crypto", "stock", "tw"]) { const x = Math.min(s.inv[k].value, v / 2); if (x > 1000) buyAsset(s, "bond", sellAsset(s, k, x)); } } }),
      c("借 {300000} 信貸進場", "錢進來得很快。你告訴自己只要三個月就還。", { stress: 9, term: "leverage", loan: { amount: 300000, name: "投資用信貸" }, run: (s) => buyAsset(s, "stock", Math.min(s.cash, 300000 * s.eco.cpi)), flag: "leveraged" }, { need: (s) => (working(s) ? true : "沒有固定收入，銀行不核貸") }),
      c("謝謝大哥，前面右轉", "你下車時多給了二十元小費。", { mood: 2, wisdom: 2 }),
    ],
  },
  {
    id: "m_crypto", cat: "money", w: 1.8, age: [22, 34], who: "zhe", title: "阿哲的新大陸", term: "crypto",
    text: "「你聽我說，這個幣下個月要上大交易所。」阿哲把手機推過來，線圖幾乎是垂直的。他上一次這麼興奮，是在賣能量石的時候。",
    choices: [
      c("拿輸得起的錢玩玩", "你把金額設定成一頓大餐的錢。輸了，就當請自己吃過。", { zhe: 5, wisdom: 3, run: (s) => buyAsset(s, "crypto", Math.min(s.cash, 6000)) }),
      c("押上一半存款", [
        [0.24, "它真的漲了四倍。你在凌晨三點賣掉一半，手還在抖。阿哲在電話裡尖叫。", { mood: 16, zhe: 9, run: (s) => { buyAsset(s, "crypto", s.cash * 0.5); s.inv.crypto.value *= 4; sellAsset(s, "crypto", s.inv.crypto.value * 0.5); }, flag: "cryptoWin" }],
        [0.76, "專案團隊在週二下午消失，連官網都不見了。阿哲三天沒有回訊息，他投的是你的五倍。", { mood: -15, stress: 11, wisdom: 8, zhe: -6, run: (s) => { buyAsset(s, "crypto", s.cash * 0.5); s.inv.crypto.value *= 0.06; } }],
      ]),
      c("勸他也少放一點", [
        [0.45, "他嘴上說你保守，回家卻默默賣了一半。後來那個幣歸零，他傳來一句：「欠你一頓。」", { zhe: 10, wisdom: 4 }],
        [0.55, "「你就是不敢冒險。」他把手機收回去，這頓飯吃得很安靜。", { zhe: -7, wisdom: 3 }],
      ]),
    ],
  },
  {
    id: "m_insurance_friend", cat: "money", w: 6, age: [22, 27], title: "很久沒聯絡的同學", term: "insurance",
    text: "同學約你喝咖啡，聊了十分鐘近況後，拿出一份建議書。儲蓄險，每年繳 {60000}，繳六年，「利率比定存高喔」。",
    choices: [
      c("改問醫療險和意外險怎麼買", "他愣了一下，然後認真起來。最後你買了實支實付和意外險，每月不到一千元，保障到真正會讓你倒下的事。", { wisdom: 7, network: 2, run: (s) => { s.insurance.med = true; s.insurance.acc = true; } }),
      c("簽下儲蓄險", "簽完名，同學請你吃了蛋糕。後來你仔細讀條款，才發現前六年解約會賠本金。", { wisdom: 3, network: 2, term: "savingsins", flag: "savingsPolicy", queue: { m_policy_end: 24 } }, { cost: 60000 }),
      c("說你要回家想想", "他笑著說沒關係，之後再也沒有約過你。", { mood: -2, wisdom: 2 }),
    ],
  },
  {
    id: "m_policy_end", manual: true, cat: "money", title: "儲蓄險繳完了", term: "savingsins",
    text: "六年到了。你把總繳金額和現在能領回的數字放在一起看，又算了一下，如果當初把同樣的錢放進全球股票 ETF 會怎麼樣。",
    choices: [
      c("領回來，換成自己看得懂的投資", "你把這筆錢從黑盒子裡拿出來，每一塊錢都知道去了哪裡。", { cash: 375000, wisdom: 5 }),
      c("留著，當作強迫儲蓄", "它的報酬不高，但它讓你存下了本來會花掉的錢。這也是一種用處。", { mood: 3, run: (s) => { s.deposit += 368000; } }),
    ],
  },
  {
    id: "m_installment", cat: "spend", w: 3.4, age: [22, 32], title: "十二期零利率", term: "installment",
    text: "「一個月只要 {2900} 喔！」店員笑得很甜。最新的筆電閃閃發亮，你現在那台只是開機慢一點而已。",
    choices: [
      c("分期買下來", "開機只要三秒。你省下的那兩分鐘，拿來想接下來十二個月怎麼少花一點。", { mood: 9, skill: 1 }, { cost: 34800 }),
      c("幫舊筆電換顆硬碟", "花了 {2200}，它像年輕了五歲。", { wisdom: 5, mood: 3 }, { cost: 2200 }),
      c("放進願望清單，三十天後再看", "三十天後，你已經想不起當時為什麼那麼想要。", { wisdom: 5, term: "waitrule" }),
    ],
  },
  {
    id: "m_1111", cat: "spend", w: 2.6, once: false, cool: 14, when: (s) => (s.q + 2) % 4 === 3, title: "雙十一的購物車", term: "waitrule",
    text: "購物車裡有十九樣東西，倒數計時還剩四分鐘。滿三千折三百，你現在是 {2650}。",
    choices: [
      c("湊滿額", "你買了一台從來沒用過的鬆餅機。折了三百，多花了八百。", { mood: 4 }, { cost: 3450 }),
      c("只買真的需要的三樣", "關掉網頁的瞬間，你有一種贏了的感覺。", { wisdom: 3, mood: 2 }, { cost: 900 }),
      c("清空購物車，睡覺", "隔天醒來，世界沒有因為你沒買鬆餅機而改變。", { wisdom: 3, stress: -2 }),
    ],
  },
  {
    id: "m_concert", cat: "spend", w: 2, once: false, cool: 16, title: "搶到票了", term: "opportunity",
    text: "十年來第一次來台灣，你居然搶到了。搖滾區 {6800}，加上高鐵和住宿，大概一萬多。",
    choices: [
      c("去！這輩子就這一次", "最後一首歌，全場的燈光像海。你唱到沒有聲音，哭得一塌糊塗。這件事你會記得很久很久。", { mood: 16, stress: -9, zhe: 2 }, { cost: 12000 }),
      c("看台區就好", "很遠，人像火柴棒。但歌聲是一樣的。", { mood: 10, stress: -6 }, { cost: 4800 }),
      c("把票讓給更想去的人", "對方傳來現場影片，畫面晃得很厲害，她一直在尖叫。你在家裡也跟著笑了。", { mood: 4, network: 3 }),
    ],
  },
  {
    id: "m_travel", cat: "spend", w: (s) => (s.stat.mood < 50 ? 3 : 1.6), once: false, cool: 12, title: "機票特價的那個晚上", term: "opportunity",
    text: "來回日本 {7900}，凌晨兩點，行事曆剛好空著。",
    choices: [
      c("訂下去", "你在小車站等一班一小時一班的電車，陽光照在鐵軌上。那一刻你什麼都不想要了。", { mood: 15, stress: -13 }, { cost: 38000 }),
      c("改成台東三天兩夜", "你騎車沿著海，風很大，頭髮亂得不像話。", { mood: 11, stress: -10 }, { cost: 9000 }),
      c("關掉網頁", "你夢到自己在月台上，醒來時有點惆悵。", { mood: -2, wisdom: 1 }),
    ],
  },
  {
    id: "m_lend", cat: "money", w: 2.2, age: [23, 38], who: "zhe", title: "「能不能先借我」", term: "lending",
    text: "阿哲傳來一則很長的訊息，前面都在問你好不好，最後一行才是重點：他需要 {50000}，下個月還。",
    when: (s) => s.friends.zhe > 25,
    choices: [
      c("借，但當作送出去的錢", [
        [0.45, "他真的還了，晚了四個月，還附上一盒家裡種的芒果。", { zhe: 14, mood: 6 }],
        [0.55, "他沒有再提起，你也沒有。只是後來聚會，他總是坐在離你最遠的位子。", { zhe: -9, cash: -50000, mood: -7, wisdom: 4 }],
      ]),
      c("寫借據，約定分期還款", "他愣了一下，還是簽了。十個月，每月五千，一次都沒有遲。你們的友情好好的。", { zhe: 5, wisdom: 6 }),
      c("說明自己的狀況，改請他吃飯", "你們吃了三個小時的火鍋，他說出了真正的問題。你陪他列了一張還款順序。", { zhe: 8, wisdom: 3 }, { cost: 1200 }),
    ],
  },
  {
    id: "m_guarantor", cat: "money", w: 1.2, age: [25, 38], title: "「只是簽個名」", term: "guarantor",
    text: "表哥要貸款開店，請你當保證人。「只是形式啦，銀行規定而已。」他把筆遞給你，親戚們都在看。",
    choices: [
      c("簽名", [
        [0.45, "店開得還不錯。你每次路過都暗自替他祈禱。", { parents: 4, stress: 5 }],
        [0.55, "十個月後，銀行打給你。表哥搬走了，而你的名字留在合約上。", { cash: -280000, mood: -17, stress: 16, wisdom: 10, parents: -4, log: "替親戚作保，背了一筆不是自己的債。", tone: "bad" }],
      ]),
      c("拒絕，但提供其他幫忙", "桌上安靜了很久。你幫他看了貸款合約，圈出三個有問題的條款。他後來謝謝你，雖然是一年後。", { wisdom: 6, parents: -3, stress: 4 }),
    ],
  },
  {
    id: "m_lottery", cat: "spend", w: 1, title: "統一發票", term: null,
    text: "你從包包底部翻出一疊皺巴巴的發票，邊對邊想，如果中了一千萬要做什麼。",
    choices: [
      c("一張一張對", [
        [0.02, "等等。你把號碼又看了三遍，再看三遍。二十萬。你坐在地板上笑了很久。", { cash: 200000, mood: 18, log: "統一發票中了二十萬。", tone: "good" }],
        [0.4, "中了兩張兩百元。你去便利商店換了一支冰淇淋。", { cash: 400, mood: 4 }],
        [0.58, "一張都沒中。至少包包變輕了。", { mood: 1 }],
      ]),
      c("全部設定成載具，自動對獎", "你再也不用對發票了，偶爾會收到一封讓人開心的信。", { wisdom: 2, cash: 200 }),
    ],
  },
  {
    id: "m_refund_tax", cat: "money", w: 8, age: [23, 28], when: (s) => (s.q + 2) % 4 === 1, title: "第一次自己報稅", term: "tax",
    text: "五月，系統寄來通知。你點進報稅網頁，看到一堆名詞：免稅額、標準扣除額、薪資特別扣除額、房屋租金支出。",
    choices: [
      c("一項一項弄懂", "你花了一個下午，發現單身上班族年薪大約 46 萬以內不用繳所得稅。原來稅不是照全部收入算的。", { wisdom: 8, stress: 2 }),
      c("按下一步、下一步、送出", "系統都幫你帶好了，大多數時候這樣也沒問題。", { wisdom: 1 }),
      c("請小芸教你", "她傳來一張手繪的圖，三個箭頭就講完了。你請她喝了咖啡。", { wisdom: 6, yun: 5 }, { cost: 180 }),
    ],
  },
  {
    id: "m_dividend", cat: "money", w: 2.6, age: [25, 38], when: (s) => investing(s), title: "「月月配，像領薪水」", term: "dividend",
    text: "高股息 ETF 的廣告鋪天蓋地，親戚在群組裡貼出入帳通知。小芸卻說：「配給你的，本來就是你的錢。」",
    choices: [
      c("把一部分換成高股息", "每個月有錢進來的感覺很好。你也知道，淨值會跟著配息往下調。", { mood: 4, wisdom: 3, run: (s) => { const from = s.inv.tw.value > s.inv.global.value ? "tw" : "global"; const v = s.inv[from].value * 0.4; if (v > 1000) buyAsset(s, "div", sellAsset(s, from, v)); } }),
      c("維持原本的市值型 ETF", "你現在不需要現金流，讓它自己滾就好。", { wisdom: 6, yun: 3, term: "compound" }),
    ],
  },
  {
    id: "m_compound", cat: "money", w: 3.4, age: [24, 34], who: "yun", title: "小芸的試算表", term: "compound",
    text: "她把筆電轉過來。一條線是每月存 {10000} 放定存，一條線是放進年報酬 6% 的投資。前十年兩條線幾乎黏在一起，二十年後，中間能停一台公車。",
    choices: [
      c("把每月投資金額提高 {2000}", "你按下修改。未來的你現在還不會說謝謝，但有一天會。", { wisdom: 6, yun: 4, run: (s) => { s.budget.invest += Math.round((2000 * s.eco.cpi) / 100) * 100; } }),
      c("問她 6% 是保證的嗎", "「當然不是。」她很快地說，「有幾年會虧三成。所以那條線是平均，不是承諾。」你更相信她了。", { wisdom: 8, yun: 6, term: "volatility" }),
      c("覺得二十年太遠了", "她把筆電闔上：「那先吃飯。」", { mood: 2, yun: 1 }),
    ],
  },
  {
    id: "m_leverage_due", cat: "money", w: 8, when: (s) => has(s, "leveraged") && since(s, "leveraged") > 3, title: "借錢投資的第一年", term: "leverage",
    text: (s) => `信貸每個月準時扣款，個股部位現在值 ${money(s.inv.stock.value)}。你發現自己每天早上第一件事是看盤，而不是刷牙。`,
    choices: [
      c("賣掉個股，把信貸還清", "你按下賣出，再按下清償。那天晚上，你睡得像一塊石頭。", { stress: -15, mood: 7, wisdom: 8, unflag: "leveraged", run: (s) => { const loan = s.loans.find((l) => l.name === "投資用信貸"); sellAsset(s, "stock", s.inv.stock.value); if (loan) { const v = Math.min(loan.left, s.cash); s.cash -= v; loan.left -= v; if (loan.left < 1) s.loans = s.loans.filter((l) => l !== loan); } } }),
      c("再撐一下", "你告訴自己快回本了。這句話你上一季也說過。", { stress: 9, mood: -4 }),
    ],
  },
  {
    id: "m_fire_talk", cat: "money", w: 3, age: [27, 38], who: "yun", when: (s) => s.friends.yun > 30, title: "財務自由的數字", term: "fire",
    text: "小芸說她的目標是年開銷的二十五倍。「存到那個數字，工作就變成選擇，不是必要。」她三年沒有買新衣服，便當裡永遠是雞胸肉。",
    choices: [
      c("算算自己的數字", "數字大得讓你笑出來。但你把它拆成每個月，忽然就沒有那麼遠了。", { wisdom: 8, yun: 6 }),
      c("問她會不會太累", "她想了很久：「有時候會。上個月我媽生日，我因為省錢沒有回去。」你們都沒說話，然後你幫她點了一份甜點。", { yun: 12, mood: 3, wisdom: 2, flag: "yunSoft" }, { cost: 300 }),
      c("告訴她你想邊走邊花", "「也對。」她笑了，「又沒有人規定路上不能買冰。」", { mood: 5, yun: 3 }),
    ],
  },
  {
    id: "m_yun_result", cat: "friend", w: 5, age: [35, 40], who: "yun", when: (s) => s.friends.yun > 35, title: "小芸到了那個數字", term: "fire",
    text: "她傳來一張截圖，只有一行數字，和一句「我到了」。你們約在高中後門的冰店，她點了最貴的那一種。",
    choices: [
      c("問她接下來要做什麼", "「我也不知道。」她挖了一大口冰，「我花了十六年存錢，忘記想這題了。」你們討論到店打烊。", { yun: 15, mood: 10, wisdom: 4 }),
      c("恭喜她，也說說自己的十六年", "你沒有那個數字，但你有一長串故事。她聽得很認真，說：「我們可能都到了。」", { yun: 15, mood: 13 }),
    ],
  },
  {
    id: "m_luxury", cat: "spend", w: 1.4, age: [27, 38], when: (s) => s.stat.stress > 45, title: "犒賞自己", term: "waitrule",
    text: "加班結束的晚上，你在百貨公司的燈光下停住。那個包、那只錶，標價是你一個月的薪水。「你值得。」廣告這麼說。",
    choices: [
      c("買", "你小心翼翼地拿著紙袋走路回家。第一個月，你每天都換位置擺它。第三個月，它在衣櫃裡。", { mood: 9 }, { cost: 58000 }),
      c("用十分之一的預算，去做一次按摩", "師傅說你的肩膀像石頭。一小時後，你幾乎是飄著回家的。", { mood: 7, stress: -9, health: 1 }, { cost: 2400 }),
      c("你值得，但不用現在證明", "你在樓下買了一塊蛋糕，坐在階梯上慢慢吃完。", { mood: 4, wisdom: 3 }, { cost: 180 }),
    ],
  },
  {
    id: "m_vehicle", cat: "spend", w: 4, age: [22, 28], when: (s) => s.vehicle === "transit" && s.home.city !== "taipei", title: "等公車的第二十五分鐘", term: "tco",
    text: "動態看板寫著「即將進站」，已經寫了十分鐘。下雨了。機車行就在對面，一台國產車 {85000}。",
    choices: [
      c("買機車", "你騎上去，城市忽然變小了。記得保險、保養、油錢，也都是它的價格。", { mood: 7, run: (s) => { s.vehicle = "scooter"; } }, { cost: 85000 }),
      c("買一台二手的", "里程兩萬三，煞車換過，發動時有點喘。它陪你跑了很多年。", { mood: 5, wisdom: 2, run: (s) => { s.vehicle = "scooter"; } }, { cost: 38000 }),
      c("繼續等公車，辦月票", "公車終於來了。你找到靠窗的位子，把書看完了一章。", { wisdom: 2, skill: 1 }),
    ],
  },
  {
    id: "m_car", cat: "spend", w: 2.4, age: [27, 38], when: (s) => s.vehicle !== "car" && s.job?.salary > 55000, title: "該不該買車", term: "tco",
    text: "朋友開車來接你，冷氣很涼，音樂很好聽。你查了價格：車價之外，每年還有稅金、保險、保養、停車，加起來平均每月將近 {9000}。",
    choices: [
      c("付頭款，其他分五年貸款", "你在停車場裡坐了二十分鐘，捨不得下車。", { mood: 10, network: 1, run: (s) => { s.vehicle = "car"; }, loan: { amount: 500000, name: "車貸", type: "car", rate: 0.045, spent: true } }, { cost: 250000 }),
      c("買一台車況好的中古車", "它有前任車主貼的貼紙，你一直沒有撕掉。", { mood: 7, wisdom: 3, run: (s) => { s.vehicle = "car"; } }, { cost: 320000 }),
      c("需要時再租", "你算了算，一年租十五次，還不到養車的四分之一。", { wisdom: 6 }),
    ],
  },
  {
    id: "m_sell_car", cat: "spend", w: 1.6, when: (s) => s.vehicle === "car", once: false, cool: 20, title: "車子又進廠了", term: "tco",
    text: "技師從車底滑出來，表情像醫生。變速箱要換，{45000}。",
    choices: [
      c("修", "它又活了過來。你拍拍方向盤，說我們再走幾年。", { mood: 1 }, { cost: 45000 }),
      c("賣掉，回頭搭車騎車", "過戶的那天，你把後照鏡上的平安符拿下來，放進口袋。", { cash: 130000, mood: -3, wisdom: 3, run: (s) => { s.vehicle = "scooter"; } }),
    ],
  },
  {
    id: "m_accident", cat: "health", w: (s) => (s.vehicle === "scooter" ? 2.4 : 0.7), age: [22, 38], title: "雨天的路口", term: "insurance",
    text: "一台右轉的車沒有打方向燈。你記得的最後一個畫面，是自己的安全帽滾到人行道上。",
    choices: (s) => [
      c("報警、拍照、保留現場，之後走調解", [
        [0.7, s.insurance.acc
          ? "鎖骨骨折。對方負七成責任，意外險也理賠了醫療費。你在家看完了整套漫畫。"
          : "鎖骨骨折。對方賠了七成，剩下的手術自費和一個月薪水，都從你的存款裡扣。",
        { health: -13, stress: 8, cash: s.insurance.acc ? 15000 : -58000, wisdom: 4, perf: -4 }],
        [0.3, s.insurance.acc
          ? "調解花了半年。還好意外險先付了錢，你不用急著答應對方的條件。"
          : "對方沒有保險，也沒有錢。調解委員嘆了口氣，你也嘆了口氣。",
        { health: -13, stress: 12, cash: s.insurance.acc ? 5000 : -115000, wisdom: 5, perf: -4 }],
      ]),
      c("覺得沒事，先離開再說", "當天晚上你痛到睡不著。沒有報案紀錄，什麼都申請不了。", { health: -16, stress: 9, mood: -8, cash: s.insurance.acc ? -20000 : -70000, wisdom: 5 }),
    ],
  },
  {
    id: "m_subs", cat: "spend", w: 1.6, age: [23, 36], title: "信用卡帳單上的小字", term: "budget",
    text: "影音、音樂、雲端、健身房、語言學習、一個你忘記是什麼的 App。每一個都只要一點點，加起來每月 {2380}。",
    choices: [
      c("一個一個取消", "健身房要你親自到場才能取消。你走進去，順便運動了最後一次。", { wisdom: 5, cash: 6000 }),
      c("留兩個最常用的", "你發現自己真正捨不得的只有音樂。", { wisdom: 4, cash: 4000, mood: 2 }),
      c("下個月再整理", "你去年也是這麼說的。", { cash: -2400 }),
    ],
  },
  {
    id: "m_creditcard", cat: "money", w: 3.4, age: [22, 25], title: "第一張信用卡", term: "revolving",
    text: "行員說首刷送行李箱，額度十萬。「最低只要繳一千喔。」你接過卡片，它比想像中輕。",
    choices: [
      c("辦，設定每月自動全額扣繳", "這張卡從此只是付款工具，不是借錢工具。你還拿到了現金回饋。", { wisdom: 6, cash: 1200 }),
      c("辦，先拿行李箱再說", [
        [0.5, "行李箱很好用。帳單你偶爾忘記繳，每次都多付一筆違約金。", { cash: -1800, wisdom: 2 }],
        [0.5, "三個月後，你發現自己在付上上個月的晚餐。", { mood: 3, run: (s) => { s.card += 18000; } }],
      ]),
      c("先用簽帳卡就好", "有多少花多少。你的錢包很平靜。", { wisdom: 3 }),
    ],
  },
  {
    id: "m_side_idea", cat: "money", w: 3, age: [23, 34], when: (s) => s.time.side === 0 && s.job?.career !== "civil", title: "週末的另一份收入", term: "sidejob",
    text: "朋友問你週末能不能幫忙接個小案子。錢不多，但算一算，一年也有好幾萬。",
    choices: [
      c("試試看", "第一筆副業收入入帳時，你截了圖。金額不大，但那是你自己的名字換來的。", { cash: 7000, side: 1, stress: 3, network: 3, run: (s) => { const used = Object.values(s.time).reduce((a, b) => a + b, 0); if (used < 7) s.time.side++; else for (const k of ["rest", "work", "learn", "social"]) if (s.time[k] > 0) { s.time[k]--; s.time.side++; break; } } }),
      c("把週末留給自己", "你在床上翻了個身，陽光照在腳上。", { stress: -4, mood: 4 }),
    ],
  },
  {
    id: "m_medical_none", cat: "money", w: 1.4, age: [25, 38], when: (s) => !s.insurance.med, title: "同事住院了", term: "medical",
    text: "平常最健康的同事突然開刀，達文西手術自費將近二十萬。他說還好學生時代媽媽幫他保了醫療險。",
    choices: [
      c("趁健康時補上醫療險", "業務員說你現在體況好，保費最便宜。每月 {650}，換一個不用賣掉投資來治病的未來。", { wisdom: 6, run: (s) => { s.insurance.med = true; } }),
      c("把同樣的錢存成醫療基金", "這也是一種方法，前提是壞事來得夠晚。", { wisdom: 3 }, { cost: 8000 }),
    ],
  },
  {
    id: "m_goldbar", cat: "money", w: 1, age: [25, 38], title: "金價又創新高", term: "fomo",
    text: "銀樓前面排了一條人龍。媽媽打來問：「你阿嬤留給你的那條金項鍊，要不要賣？」",
    choices: [
      c("賣掉，換成投資", "店員把它放上磅秤，數字跳了出來。你想起阿嬤的手。", { cash: 68000, mood: -4 }),
      c("留著", "你把它放回小布袋裡。有些東西的價值，不寫在今天的牌價上。", { mood: 6, parents: 4 }),
    ],
  },
  {
    id: "m_wedding_red", cat: "spend", w: 1.8, once: false, cool: 8, age: [26, 36], title: "這個月第三張喜帖", term: "budget",
    text: "粉紅色的信封，燙金的字。你算了算，{2600}、{3200}，還有一個不太熟但是坐隔壁的。",
    choices: [
      c("全部到場", "你吃了三次一樣的佛跳牆，學會了三支舞，還接到一次捧花。", { mood: 5, network: 7 }, { cost: 9000 }),
      c("去最要好的那一場，其他的包個心意", "你在台下哭得比新人的爸媽還慘。", { mood: 7, network: 3 }, { cost: 5200 }),
      c("都不去", "你傳了訊息說恭喜。那個週末特別安靜。", { network: -3, mood: -1 }),
    ],
  },
  {
    id: "m_donate", cat: "money", w: 1.2, age: [24, 40], when: (s) => months(s) > 3, title: "街口的募款箱", term: null,
    text: "有人站在街口替偏鄉的孩子募營養午餐，已經站了一整個下午。你想起自己念書時，也領過一份獎學金。",
    choices: [
      c("設定每月小額定期捐款", "每個月五百元。一年後你收到一張照片，一群孩子對著鏡頭比 YA。", { mood: 9, wisdom: 1, flag: "donor" }, { cost: 6000 }),
      c("把零錢都投進去", "硬幣掉下去的聲音很清脆。對方說謝謝，你也說謝謝。", { mood: 4 }, { cost: 300 }),
      c("今天先不了", "你點點頭走過去。這也沒有關係。", {}),
    ],
  },
  {
    id: "m_windfall", cat: "money", w: 0.6, age: [28, 38], title: "一筆意外的錢", term: "windfall",
    text: "遠房的叔公過世，律師說他把一小塊地留給了幾個晚輩。賣掉之後，你分到 {420000}。你只在五歲時見過他一次。",
    choices: [
      c("先放定存，想三個月再決定", "三個月後，你冷靜地把它分成三份。沒有一份花在衝動上。", { wisdom: 6, mood: 6, run: (s) => { s.deposit += Math.round(420000 * s.eco.cpi); } }),
      c("一部分帶爸媽去旅行，其他投資", "爸爸在溫泉旅館穿著浴衣，跟每一個人點頭。你偷偷拍了很多照片。", { parents: 13, mood: 11, phealth: 2, cash: 60000, run: (s) => { s.cash += Math.round(300000 * s.eco.cpi); buyAsset(s, "global", 300000 * s.eco.cpi); } }),
      c("終於可以買那個一直想要的東西了", "你一次把願望清單清空。奇怪的是，清單很快又滿了。", { cash: 150000, mood: 12 }),
    ],
  },
  {
    id: "m_money_fight", cat: "love", w: 2.6, when: (s) => coupled(s) && s.partner.stage !== "dating", title: "第一次為了錢吵架", term: "couplemoney",
    text: "{p}看到你的帳單，挑了眉毛。你看到{p}的包裹，也挑了眉毛。兩個人同時說：「你這個多少錢？」",
    choices: [
      c("開一個共同帳戶，各自保留零用錢", "共同帳戶付房租和水電，剩下的互不過問。你們發現，不用報備的感覺真好。", { love: 10, wisdom: 5, stress: -3 }),
      c("所有錢都放在一起管", [
        [0.5, "你們每個月底一起看數字，像在玩一個雙人合作的遊戲。", { love: 11, wisdom: 4 }],
        [0.5, "第三個月，你們為了一個杯子吵了兩個小時。後來改成各管各的。", { love: -8, stress: 7, wisdom: 3 }],
      ]),
      c("先不談，免得傷感情", "那個包裹後來再也沒有人提起，但也沒有人忘記。", { love: -7, stress: 4 }),
    ],
  },
  {
    id: "m_first_million", cat: "money", w: 30, when: (s) => liquid(s) + investValue(s) >= 1000000, title: "第一個一百萬", term: "compound",
    text: "你在捷運上打開 App，數字變成七位數。你看了看左右，沒有人知道，列車照常進站。",
    choices: [
      c("安靜地享受這一刻", "你想起第一份薪水那天的餘額。車窗上的倒影在笑。", { mood: 13, wisdom: 3, log: "存到第一個一百萬。", tone: "good" }),
      c("打電話告訴最想告訴的人", "對方比你還激動。你把手機拿遠一點，笑到旁邊的人都轉過頭來。", { mood: 15, parents: 4, love: 5, log: "存到第一個一百萬。", tone: "good" }),
    ],
  },
  {
    id: "m_parent_scam", cat: "scam", w: 2.4, age: [25, 40], title: "媽媽說她要去匯款", term: "scam",
    text: "「有個檢察官打來，說我的帳戶涉及洗錢，要我把錢移到安全帳戶。」她壓低聲音，「他說不能告訴別人。」",
    choices: [
      c("請她先不要掛電話，你馬上撥 165", [
        [0.85, "你一邊跑一邊講。趕到銀行時，行員已經把她請到旁邊坐著，警察正在倒水給她。錢一毛都沒少。", { parents: 12, stress: 6, wisdom: 5, mood: 4 }],
        [0.15, "晚了二十分鐘。四十萬。你抱著她，她一直說對不起。", { parents: 8, stress: 14, mood: -13, cash: -100000, wisdom: 6, log: "媽媽遇到假檢警詐騙。", tone: "bad" }],
      ]),
      c("跟她約好一句家人暗號", "你在電話裡說：「檢察官不會用電話辦案。」掛上後，你們選了一句只有你們知道的話：阿嬤的菜脯蛋。", { parents: 11, wisdom: 6 }),
    ],
  },
  {
    id: "m_ipo", cat: "money", w: 1.6, once: false, cool: 14, age: [24, 38], when: working, title: "股票抽籤", term: "ipo",
    text: "新股申購，承銷價和市價差了一大截。抽中就像撿到錢，中籤率 0.9%，手續費 20 元。",
    choices: [
      c("抽", [
        [0.05, "你中了。你以為是詐騙簡訊，確認了四次。", { cash: 38000, mood: 14 }],
        [0.95, "沒中。二十元買一個禮拜的期待，也還可以。", { cash: -20, mood: 1 }],
      ]),
      c("懶得抽", "你把時間拿來睡午覺。期望值也許差不多。", { stress: -1 }),
    ],
  },
  {
    id: "m_ex_boss_deal", cat: "scam", w: 1.4, age: [28, 38], title: "合購的民宿", term: "duediligence",
    text: "以前的主管約你合資民宿，一股 {500000}，「每年固定配息 12%，還可以免費住」。簡報做得很美，照片裡有海。",
    choices: [
      c("投資一股", [
        [0.25, "生意居然不錯。你每年夏天去住兩晚，看著海想，運氣真好。", { mood: 8, cash: 90000, queue: { m_bnb_payback: 10 } }],
        [0.75, "第二年颱風把路沖斷，第三年他換了電話。你手上只剩一張印得很漂亮的股權證書。", { mood: -14, stress: 9, wisdom: 9 }],
      ], null, { cost: 500000 }),
      c("要求看財報和土地權狀", "他說「我們這種交情還要看那個？」你說，就是因為有交情才要看。他沒有再約你。", { wisdom: 8, network: -2 }),
      c("自己出錢去住兩晚就好", "海是真的很漂亮。你慶幸自己只是客人。", { mood: 7, stress: -6 }, { cost: 7000 }),
    ],
  },
  {
    id: "m_bnb_payback", manual: true, cat: "money", title: "民宿賣掉了", term: null,
    text: "主管打來，說有人出好價錢買下整棟。你那一股，連本帶利拿回來了。",
    choices: [c("去海邊住最後一晚", "你們坐在陽台上，誰都沒提起當初那份簡報裡寫的 12%。", { cash: 640000, mood: 9 })],
  },
  {
    id: "m_checkup", cat: "money", w: (s) => (age(s) % 3 === 0 ? 2.2 : 0.8), once: false, cool: 11, age: [25, 40], title: "財務健檢日", term: "networth",
    text: "下雨的星期天下午。你泡了一杯熱的，決定把所有帳戶、貸款和投資都攤開來看一次。",
    choices: [
      c("列出淨值：擁有的減掉欠的", "一張紙，兩欄，一個數字。不管它是正是負，現在你知道自己站在哪裡。", { wisdom: 6, stress: -3 }),
      c("檢查有沒有不需要的支出", "你找到一筆扣了兩年的會費，打電話取消時對方還想挽留你。", { wisdom: 3, cash: 3600 }),
      c("只看一眼就去午睡", "雨聲很好聽。", { stress: -5, mood: 3 }),
    ],
  },
  {
    id: "m_single_tax", cat: "spend", w: 1, age: [28, 38], when: single, title: "一人份的生活", term: null,
    text: "超市的青菜都是兩人份。火鍋店的店員問你幾位，你比了一根手指頭，他帶你到一張靠窗的小桌子。",
    choices: [
      c("好好點一份自己愛吃的", "你把最喜歡的蛤蜊全部放進去，沒有人跟你搶。", { mood: 9, stress: -4 }, { cost: 650 }),
      c("找朋友一起分攤一箱水果", "群組裡馬上有四個人舉手。週六早上，你家門口變成了小市集。", { mood: 6, network: 4 }, { cost: 400 }),
    ],
  },
];
