import { Card, Rows, Segments, Stepper } from "./parts";
import Icon from "./Icon";
import { LIVING, TIME } from "../engine/params";
import { budgetOf, essentials, liquid } from "../engine/finance";
import { timeUsed } from "../engine/state";
import { capOf, kidTime } from "../engine/turn";
import { actionLabel, setTime } from "../engine/actions";
import { useLife } from "./useLife";
import { money, scaled, signed } from "../engine/util";

export default function LifeTab({ s, act }) {
  const setTab = useLife((x) => x.setTab);
  const cap = capOf(s);
  const used = timeUsed(s);
  const b = budgetOf(s);
  const months = liquid(s) / Math.max(1, essentials(s));
  const why = [kidTime(s) > 0 && "照顧小孩", s.care?.time > 0 && "照顧長輩", s.shop && "顧店", s.flags.studying && "念書"].filter(Boolean);
  const tip = advice(s, b, months, cap - used);
  return (
    <>
      {s.q === 0 && (
        <Card title="怎麼玩">
          <p>一回合是一季，三個月。先分配時間和錢，再按「過完這一季」，看看發生了什麼事。</p>
          <p className="muted">上面的分頁可以投資、換工作、搬家、買房和經營關係。先不調整也沒關係，邊玩邊學就好。</p>
        </Card>
      )}
      {s.action && <p className="banner"><Icon name="check" size={18} />這一季的計畫：{actionLabel(s.action)}</p>}
      {tip && <button type="button" className="tip" onClick={() => tip.tab && setTab(tip.tab)}><Icon name="wisdom" size={18} /><span>{tip.text}</span></button>}
      <Card title="時間分配" aside={cap - used > 0 ? `還有 ${cap - used} 點沒用` : "已排滿"}>
        {why.length > 0 && <p className="muted">{why.join("、")}用掉了一部分時間，現在共有 {cap} 點。</p>}
        {Object.entries(TIME).map(([k, t]) => (
          <Stepper key={k} label={t.name} note={t.note} value={s.time[k]} canAdd={used < cap} onChange={(v) => act((d) => setTime(d, k, v))} />
        ))}
      </Card>
      <Card title="生活水準">
        <h4>伙食</h4>
        <Segments label="伙食" value={s.budget.food} onChange={(v) => act((d) => { d.budget.food = v; })} options={LIVING.food.map((f, value) => ({ value, name: f.name, note: f.note }))} />
        <h4>娛樂</h4>
        <Segments label="娛樂" value={s.budget.fun} onChange={(v) => act((d) => { d.budget.fun = v; })} options={LIVING.fun.map((f, value) => ({ value, name: f.name, note: f.note }))} />
        <h4>給家裡的錢（每月）</h4>
        <Segments label="孝親費" value={s.budget.family} onChange={(v) => act((d) => { d.budget.family = v; })} options={LIVING.family.map((f, value) => ({ value, name: f ? money(scaled(s, f)) : "不給" }))} />
      </Card>
      <Card title="每月收支" aside={<b className={b.left < 0 ? "bad" : "good"}>{signed(b.left)}</b>}>
        <Rows items={[...b.income.map((x) => [x.name, x.value, "good"]), ...b.out.map((x) => [x.name, -x.value])]} />
      </Card>
    </>
  );
}

function advice(s, b, months, free) {
  if (s.card > 0) return { text: `信用卡有 ${money(s.card)} 沒還清，利率 15%，建議最優先處理。`, tab: "money" };
  if (!s.job && !s.shop && !s.flags.studying && !s.flags.whv) return { text: "目前沒有收入，到「職涯」投履歷吧。", tab: "work" };
  if (b.left < 0) return { text: "每個月都在透支。看看下面的支出，哪一項可以調整？" };
  if (free > 0) return { text: `還有 ${free} 點時間沒有安排。` };
  if (s.stat.stress > 70) return { text: "壓力很高了，多留一點時間休息或運動。" };
  if (s.stat.health < 40) return { text: "健康正在下滑，運動和伙食都會有幫助。" };
  if (months < 3) return { text: `存款大約能撐 ${months.toFixed(1)} 個月。先存到三個月的緊急預備金。` };
  if (s.budget.invest === 0) return { text: "緊急預備金夠了，可以考慮設定每月自動投資。", tab: "money" };
  if (!s.insurance.med) return { text: "還沒有醫療險。年輕、健康時投保最便宜。", tab: "money" };
  return null;
}
