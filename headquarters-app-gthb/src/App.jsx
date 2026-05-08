import { useState } from "react";
import Home from "./components/Home";
import Dashboard from "./components/Dashboard";
import Journal from "./components/features/Journal";
import AcademicNotes from "./components/features/AcademicNotes";
import Tasks from "./components/features/Tasks";
import BudgetTracker from "./components/features/BudgetTracker";
import "./index.css";

const VIEWS = {
  home: Home,
  dashboard: Dashboard,
  journal: Journal,
  academicNotes: AcademicNotes,
  tasks: Tasks,
  budgetTracker: BudgetTracker,
};

export default function App() {
  const [currentView, setCurrentView] = useState("home");
  const [animating, setAnimating] = useState(false);
  const [slideDirection, setSlideDirection] = useState("forward");

  const navigate = (to, direction = "forward") => {
    if (animating || to === currentView) return;
    setSlideDirection(direction);
    setAnimating(true);
    setTimeout(() => {
      setCurrentView(to);
      setAnimating(false);
    }, 350);
  };

  const goTo = (view) => navigate(view, "forward");
  const goBack = (view) => navigate(view, "back");

  const CurrentComponent = VIEWS[currentView];

  return (
    <div className="app-root">
      <div className="static-background" />
      <div className={`view-container`} key={currentView}>
        <CurrentComponent goTo={goTo} goBack={goBack} />
      </div>
    </div>
  );
}
