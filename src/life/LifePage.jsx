import { useEffect } from "react";
import { Link } from "react-router-dom";
import LifeApp from "./ui/LifeApp";

/** /life 路由。遊戲內容目前只有中文。 */
export function Component() {
  useEffect(() => {
    const before = document.title;
    document.title = "22 到 40｜理財人生模擬";
    return () => { document.title = before; };
  }, []);
  return <LifeApp exit={<Link to="/home">回到 THE FIRST FIVE</Link>} />;
}
Component.displayName = "LifePage";
