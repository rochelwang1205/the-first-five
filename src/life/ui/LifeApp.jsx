import "./life.css";
import { useLife } from "./useLife";
import { Create, Title } from "./Start";
import Play from "./Play";
import Ending from "./Ending";
import BoardGame from "../board/BoardGame";
import BoardNew from "../board/BoardNew";
import { useBoard } from "../board/useBoard";

/** 獨立的遊戲畫面。exit 是放在標題頁的離開連結，由外層決定。 */
export default function LifeApp({ exit }) {
  const { run, view, go } = useLife();
  const game = useBoard((x) => x.game);
  let screen = <Title exit={exit} />;
  if (view === "create") screen = <Create />;
  if (view === "play" && run) screen = run.phase === "end" ? <Ending s={run} /> : <Play />;
  if (view === "board-new") screen = <BoardNew onStart={() => go("board")} onBack={() => go("title")} />;
  if (view === "board" && game) screen = <BoardGame onExit={(to) => go(typeof to === "string" ? to : "title")} />;
  return <div className="life" lang="zh-Hant-TW">{screen}</div>;
}
