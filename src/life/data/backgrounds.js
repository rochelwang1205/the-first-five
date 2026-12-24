export const BACKGROUNDS = {
  loan: { name: "學貸青年", note: "家裡供得起生活，學費靠自己借。畢業時背著 30 萬元學貸。", cash: 40000, loan: true, support: 1, family: 0, parents: { bond: 65, health: 74, need: 0.3 } },
  steady: { name: "小康家庭", note: "爸媽都有工作，沒有學貸。家裡希望你穩定一點。", cash: 90000, loan: false, support: 2, family: 0, parents: { bond: 62, health: 78, need: 0.15 } },
  carry: { name: "扛起家計", note: "爸爸身體不好，弟弟還在念高中。每個月要拿錢回家，也有學貸。", cash: 20000, loan: true, support: 0, family: 2, parents: { bond: 74, health: 64, need: 0.7 } },
  rich: { name: "家境寬裕", note: "爸媽開公司，起步輕鬆，但他們對你的人生很有意見。", cash: 400000, loan: false, support: 3, family: 0, parents: { bond: 52, health: 76, need: 0.05 } },
};

export const TRAITS = {
  careful: { name: "謹慎", note: "起始財商較高，衝動消費的誘惑比較少", stat: { wisdom: 12 } },
  brave: { name: "敢衝", note: "跳槽與談判成功率較高，壓力也累積較快", stat: { network: 5, skill: 3 } },
  warm: { name: "重感情", note: "關係比較不容易變淡，也比較難拒絕別人", stat: { mood: 6, network: 6 } },
  curious: { name: "好奇心強", note: "學習效果較好，容易三分鐘熱度", stat: { skill: 7 } },
  tough: { name: "很能扛", note: "健康與抗壓性較好，常常忘記休息", stat: { health: 10 } },
};
