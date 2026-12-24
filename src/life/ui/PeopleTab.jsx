import { Card, Rows } from "./parts";
import Portrait from "./Person";
import { Quest } from "./WorkTab";
import { FRIENDS, PARTNERS } from "../data/people";
import { ACTIONS, planAction } from "../engine/actions";
import { kidAge } from "../engine/finance";
import { ageAt } from "../engine/time";

const STAGE = { dating: "交往中", cohabit: "同居", engaged: "訂婚", married: "已婚" };
const word = (v) => (v >= 80 ? "非常親" : v >= 60 ? "很好" : v >= 40 ? "普通" : v >= 20 ? "疏遠" : "快斷了");

export default function PeopleTab({ s, act }) {
  const p = s.partner;
  const next = p && { dating: "date", cohabit: "propose", married: "child" }[p.stage];
  return (
    <>
      <Card title="感情" aside={p ? STAGE[p.stage] : "單身"}>
        {p ? (
          <>
            <Person who={p.id} name={p.name} note={`${PARTNERS[p.id].job}・${PARTNERS[p.id].style}`} bond={p.bond} line={PARTNERS[p.id].line} />
            {next && <Quest name={ACTIONS[next].name} note="這一季找時間好好聊" blocked={ACTIONS[next].check(s)} on={s.action?.type === next} onPick={() => act((d) => planAction(d, next))} />}
          </>
        ) : <p className="muted">把時間分給「朋友人脈」和「家人伴侶」，比較容易遇見人。一個人也可以過得很好。</p>}
        {s.exes.length > 0 && <Rows items={s.exes.map((x) => [x.name, `${ageAt(x.until)} 歲時分開`])} />}
      </Card>
      {(s.kids.length > 0 || s.pet) && (
        <Card title="家裡的成員">
          <Rows items={[...s.kids.map((k) => [k.name, `${kidAge(s, k)} 歲`]), s.pet && [s.pet.name, "貓，家裡真正的主人"]]} />
        </Card>
      )}
      <Card title={s.parents.gone ? "媽媽" : "爸媽"}>
        <Person who="mom" name={s.parents.gone ? "媽媽" : "爸爸和媽媽"} bond={s.parents.bond} note={s.care ? "爸爸需要照顧" : `身體${s.parents.health > 70 ? "很硬朗" : s.parents.health > 50 ? "還不錯" : "需要多留意"}`} />
      </Card>
      <Card title="朋友">
        {Object.entries(FRIENDS).filter(([k]) => s.friends[k] > 0).map(([k, f]) => <Person key={k} who={k} name={f.name} note={f.note} bond={s.friends[k]} />)}
      </Card>
    </>
  );
}

function Person({ who, name, note, bond, line }) {
  return (
    <div className="person">
      <Portrait who={who} size={56} face={bond > 55 ? "happy" : bond > 28 ? "calm" : "sad"} />
      <div><b>{name}</b><small>{note}</small>{line && <small>{line}</small>}<div className="bond"><i><i style={{ width: `${bond}%` }} /></i><span>{word(bond)}</span></div></div>
    </div>
  );
}
