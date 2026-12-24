import { createHashRouter } from "react-router-dom";
import AppLayout from "../components/Layout/AppLayout";
import ReminderPage from "../features/Reminder";
import HomePage from "../features/page/HomePage";
import FaqPage from "../features/page/FaqPage";
import AboutPage from "../features/page/AboutPage";
import ScenarioPage from "../features/scenarios/ScenarioPage";
import SummaryPage from "../features/results/SummaryPage";
import NotFound from "../features/NotFound";
import { scenarios } from "../data/scenarios";

export const routes = [
  {
    path: "/",
    element: <AppLayout />,
    errorElement: <NotFound />,     // 友善錯誤頁（可選）
    children: [
      { index: true, element: <ReminderPage />, handle: { fullBleed: true } }, // 🚨 預設進 Reminder
      { path: "home", element: <HomePage />, handle: { fullBleed: true } },      
      { path: "faq", element: <FaqPage /> },        // FAQ 頁面
      { path: "about", element: <AboutPage /> },    // About 頁面
      // key 讓每一題都是新的元件，不會殘留上一題的選擇
      ...scenarios.map(({ id }) => ({
        path: `scenario/${id}`,
        element: <ScenarioPage key={id} id={id} />,
      })),
      { path: "summary", element: <SummaryPage /> },
      { path: "*", element: <NotFound />, handle: { fullBleed: true } },          
    ],
  },
  // 人生模擬是全螢幕的獨立遊戲，不套用網站外框；打開時才下載
  { path: "/life", lazy: () => import("../life/LifePage"), errorElement: <NotFound /> },
];

export const router = createHashRouter(routes);
