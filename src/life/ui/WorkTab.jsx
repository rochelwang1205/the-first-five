import { Card, Fold, Rows } from "./parts";
import Icon from "./Icon";
import { CAREERS } from "../data/careers";
import { ACTIONS, planAction } from "../engine/actions";
import { applyOdds, entryLevel, jobTitle, payAt } from "../engine/career";
import { monthlySalary } from "../engine/finance";
import { REGIMES } from "../engine/economy";
import { labelAt } from "../engine/time";
import { pct } from "../engine/util";

const QUESTS = { exam: "約一年準備期，考上後進入公務員職涯。", master: "兩年。全職念會少兩年薪水，在職專班學費較高。", train: "取得水電、程式、設計或金融的轉行資格。", shop: "咖啡店約需 60 萬元，工作室約 25 萬元。會佔用時間，收入起伏大。", whv: "到澳洲或日本一年。30 歲以前限定。", quit: "主動離職沒有資遣費，也不能領失業給付。" };

export default function WorkTab({ s, act }) {
  const c = s.job && CAREERS[s.job.career];
  const next = c?.levels[s.job.level + 1];
  const plan = (type, arg) => act((d) => planAction(d, type, arg));
  const on = (type, arg) => s.action?.type === type && s.action.arg === arg;
  return (
    <>
      <Card title={jobTitle(s)} aside={c?.name}>
        {s.job ? (
          <>
            <Rows items={[["月薪", s.job.salary], c.variable && ["含業績獎金約", monthlySalary(s)], ["年終與獎金", `約 ${c.bonus} 個月，看景氣和表現`], ["考績", `${Math.round(s.job.perf)} 分`]]} />
            <ol className="ladder">{c.levels.map((l, i) => <li key={l.title} className={i < s.job.level ? "done" : i === s.job.level ? "now" : ""}>{l.title}</li>)}</ol>
            {next ? (
              <ul className="needs">
                <Need ok={s.stat.skill >= next.skill} text={`專業 ${next.skill}（現在 ${Math.round(s.stat.skill)}）`} />
                <Need ok={s.q - s.job.levelSince >= next.quarters} text={`在這個職級滿 ${next.quarters} 季（現在 ${s.q - s.job.levelSince}）`} />
                <Need ok={s.job.perf >= 52} text="考績 52 分以上" />
              </ul>
            ) : <p className="muted">你已經站在這條路的最高處。</p>}
          </>
        ) : s.shop ? (
          <Rows items={[["每月盈餘", s.shop.profit, s.shop.profit < 0 ? "bad" : "good"], ["經營品質", `${Math.round(s.shop.quality)}／100`], ["開業", `${s.q - s.shop.since} 季`], ["累計", s.shop.earned]]} />
        ) : <p className="muted">{s.flags.whv ? "人在國外，明年回來。" : s.flags.studying ? "在學校裡，每天和論文說早安。" : s.benefit ? `失業給付還有 ${s.benefit.quarters} 季。` : "目前沒有工作。"}</p>}
      </Card>
      <Card title="投履歷" aside={`職缺${REGIMES[s.eco.regime].hire >= 1 ? "充足" : REGIMES[s.eco.regime].hire > 0.6 ? "普通" : "稀少"}`}>
        <p className="muted">每一季可以選一件大事來做，按下「過完這一季」後就會有結果。</p>
      </Card>
      {Object.entries(CAREERS).map(([k, x]) => {
        const blocked = ACTIONS.search.check(s, k);
        const level = entryLevel(s, k);
        const mine = s.job?.career === k;
        return (
          <Fold key={k} title={<><Icon name={x.icon} size={20} /> {x.name}{mine && "（跳槽）"}</>} aside={on("search", k) ? "已選擇" : blocked ? <Icon name="lock" size={16} /> : pct(applyOdds(s, k), 0)}>
            <p className="muted">{x.note}</p>
            <Rows items={[["可以應徵", x.levels[Math.max(level, mine ? s.job.level : 0)].title], ["行情", payAt(s, k, Math.max(level, mine ? s.job.level : 0))], ["壓力", `${x.stress}／10`]]} />
            {blocked ? <p className="muted">{blocked}</p> : <button type="button" className={on("search", k) ? "primary small" : "ghost small"} onClick={() => plan("search", k)}>{on("search", k) ? "取消" : "這一季投履歷"}</button>}
          </Fold>
        );
      })}
      <h3 className="group">人生計畫</h3>
      {Object.entries(QUESTS).map(([k, note]) => <Quest key={k} name={ACTIONS[k].name} note={note} blocked={ACTIONS[k].check(s)} on={on(k)} onPick={() => plan(k)} />)}
      <Card title="經歷"><ol className="log">{[...s.jobs].reverse().map((j, i) => <li key={i}><span>{labelAt(j.from)}</span>{CAREERS[j.career].levels[j.level].title}</li>)}</ol></Card>
    </>
  );
}
const Need = ({ ok, text }) => <li className={ok ? "ok" : ""}><Icon name={ok ? "check" : "lock"} size={16} />{text}</li>;

export function Quest({ name, note, blocked, on, onPick }) {
  return (
    <div className="quest">
      <div><b>{name}</b><small>{blocked || note}</small></div>
      <button type="button" className={on ? "primary small" : "ghost small"} disabled={Boolean(blocked)} aria-pressed={on} onClick={onPick}>{on ? "取消" : "選擇"}</button>
    </div>
  );
}
