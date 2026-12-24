import { useEffect, useRef } from "react";
import Icon from "./Icon";
import Scene from "./Scene";
import { useLife } from "./useLife";
import { EventSheet, ReportSheet } from "./Sheets";
import { Meter } from "./parts";
import LifeTab from "./LifeTab";
import MoneyTab from "./MoneyTab";
import WorkTab from "./WorkTab";
import HomeTab from "./HomeTab";
import PeopleTab from "./PeopleTab";
import BookTab from "./BookTab";
import { beginQuarter } from "../engine/turn";
import { liquid, netWorth } from "../engine/finance";
import { jobTitle } from "../engine/career";
import { REGIMES } from "../engine/economy";
import { ageAt, labelAt } from "../engine/time";
import { money } from "../engine/util";
import { QUARTERS } from "../engine/params";

const TABS = [["life", "生活", LifeTab], ["money", "財務", MoneyTab], ["work", "職涯", WorkTab], ["home", "住處", HomeTab], ["people", "關係", PeopleTab], ["book", "圖鑑", BookTab]];

export default function Play() {
  const { run: s, tab, setTab, act, go } = useLife();
  const panel = useRef(null);
  const Tab = TABS.find(([k]) => k === tab)[2];
  const st = s.stat;
  const busy = s.phase !== "plan";

  // 換分頁或換季時回到最上面
  useEffect(() => { panel.current?.scrollTo?.(0, 0); }, [tab, s.q]);

  return (
    <div className="play">
      <div className="stage" inert={busy}>
        <header className="top">
          <button type="button" className="icon" aria-label="回到標題" onClick={() => go("title")}><Icon name="back" /></button>
          <div className="who"><b>{ageAt(s.q)} 歲</b><span>{labelAt(s.q)}・景氣{REGIMES[s.eco.regime].name}</span></div>
          <div className="worth"><span>淨值</span><b className={netWorth(s) < 0 ? "bad" : ""}>{money(netWorth(s))}</b></div>
        </header>
        <div className="years" role="progressbar" aria-label="人生進度" aria-valuemin={0} aria-valuemax={QUARTERS} aria-valuenow={s.q}><i style={{ width: `${(s.q / QUARTERS) * 100}%` }} /></div>
        <div className="scene-box">
          <Scene s={s} />
        </div>
        <p className="plate"><b>{s.name}</b><span>{jobTitle(s)}</span><span>現金 {money(liquid(s))}</span></p>
        <div className="meters">
          <Meter name="心情" icon="mood" value={st.mood} /><Meter name="健康" icon="health" value={st.health} /><Meter name="壓力" icon="stress" value={st.stress} bad />
          <Meter name="專業" icon="skill" value={st.skill} plain /><Meter name="人脈" icon="network" value={st.network} plain /><Meter name="財商" icon="wisdom" value={st.wisdom} plain />
        </div>
      </div>
      <div className="desk" inert={busy}>
        <nav className="tabs" aria-label="遊戲分頁">{TABS.map(([k, name]) => <button key={k} type="button" aria-current={tab === k ? "page" : undefined} onClick={() => setTab(k)}><Icon name={k} /><span>{name}</span></button>)}</nav>
        <main className="panel" ref={panel}><Tab s={s} act={act} /></main>
        <div className="dock"><button type="button" className="primary" onClick={() => act(beginQuarter)}>過完這一季<Icon name="next" /></button></div>
      </div>
      {(s.phase === "event" || s.phase === "outcome") && <EventSheet s={s} />}
      {s.phase === "report" && <ReportSheet s={s} />}
    </div>
  );
}
