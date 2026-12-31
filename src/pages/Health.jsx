import { useState } from "react";
import { Menu } from "../components/Menu";
import RunningSection from "../components/health/running/RunningSection";
import HikingSection from "../components/health/hiking/HikingSection";
import ClimbingSection from "../components/health/climbing/ClimbingSection";
import OverallSection from "../components/health/OverallSection";
import RunningGoalTracker from "../components/health/RunningGoalTracker";
import HealthAvatar from "../components/health/HealthAvatar";
import "../styles/Health.css";

const activities = ["Overall", "Running", "Hiking", "Climbing"];

const activityTitles = {
  Overall: "Health",
  Running: "Running",
  Hiking: "Hiking",
  Climbing: "Climbing",
};

export default function Health() {
  const [menuOpened, setMenuOpened] = useState(false);
  const [activeActivity, setActiveActivity] = useState("Overall");

  return (
    <div className="page">
      <Menu
        menuOpened={menuOpened}
        setMenuOpened={setMenuOpened}
      />

      <main className="health">
        <header className="health-header">
          <div className="health-header-copy">
            <p className="health-eyebrow">LIFE OUTSIDE WORK</p>
            <h1 className="health-title">{activityTitles[activeActivity]}</h1>
          </div>
          <HealthAvatar activity={activeActivity} />
        </header>

        <div
          className="health-tabs"
          role="group"
          aria-label="Choose an activity"
        >
          {activities.map((activity) => (
            <button
              key={activity}
              type="button"
              aria-pressed={activeActivity === activity}
              aria-controls="activity-content"
              onClick={() => setActiveActivity(activity)}
            >
              {activity}
            </button>
          ))}
        </div>

        <section
          id="activity-content"
          className="health-activity"
          aria-label={activeActivity}
        >
          {(activeActivity === "Overall" || activeActivity === "Running") && (
            <RunningGoalTracker />
          )}
          {activeActivity === "Overall" && <OverallSection />}
          {activeActivity === "Running" && <RunningSection />}
          {activeActivity === "Hiking" && <HikingSection />}
          {activeActivity === "Climbing" && <ClimbingSection />}
        </section>
      </main>
    </div>
  );
}