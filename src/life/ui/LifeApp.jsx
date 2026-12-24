import "./life.css";
import { useLife } from "./useLife";
import { Create, Title } from "./Start";
import Play from "./Play";
import Ending from "./Ending";

/** 獨立的遊戲畫面。exit 是放在標題頁的離開連結，由外層決定。 */
export default function LifeApp({ exit }) {
  const { run, view } = useLife();
  let screen = <Title exit={exit} />;
  if (view === "create") screen = <Create />;
  if (view === "play" && run) screen = run.phase === "end" ? <Ending s={run} /> : <Play />;
  return <div className="life" lang="zh-Hant-TW">{screen}</div>;
}
