import { useEffect, useMemo, useState } from "react";
import { fetchYearlyRunningMiles } from "../../services/healthApi";

const GOAL_YEAR = 2027;
const GOAL_MILES = 1000;

function getYearPaceInfo(year, goalMiles) {
  const isLeapYear =
    (year % 4 === 0 && year % 100 !== 0) || year % 400 === 0;
  const totalDays = isLeapYear ? 366 : 365;

  const now = new Date();
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const startOfYear = new Date(year, 0, 1);
  const endOfYear = new Date(year, 11, 31);

  if (today < startOfYear) {
    return {
      phase: "before",
      daysPassed: 0,
      totalDays,
      expectedMiles: 0,
      expectedPct: 0,
    };
  }

  if (today > endOfYear) {
    return {
      phase: "after",
      daysPassed: totalDays,
      totalDays,
      expectedMiles: goalMiles,
      expectedPct: 100,
    };
  }

  const daysPassed =
    Math.round((today - startOfYear) / (1000 * 60 * 60 * 24)) + 1;
  const expectedMiles = (daysPassed / totalDays) * goalMiles;
  const expectedPct = (daysPassed / totalDays) * 100;

  return {
    phase: "during",
    daysPassed,
    totalDays,
    expectedMiles,
    expectedPct,
  };
}

export default function RunningGoalTracker({
  year = GOAL_YEAR,
  goalMiles = GOAL_MILES,
}) {
  const [result, setResult] = useState(null);
  const [error, setError] = useState(null);

  useEffect(() => {
    let active = true;
    fetchYearlyRunningMiles(year)
      .then((res) => {
        if (active) setResult(res);
      })
      .catch((err) => {
        if (active) {
          setError(err.message || `Unable to load ${year} running miles.`);
        }
      });
    return () => {
      active = false;
    };
  }, [year]);

  const pace = useMemo(
    () => getYearPaceInfo(year, goalMiles),
    [year, goalMiles]
  );

  const miles = result ? result.miles : 0;
  const pct = Math.min(100, (miles / goalMiles) * 100);
  const remaining = Math.max(0, goalMiles - miles);
  const diffFromPace = miles - pace.expectedMiles;
  const goalComplete = miles >= goalMiles;

  let statusTone = "neutral";
  let statusLabel = "";
  let paceSummary = "";

  if (error) {
    statusTone = "neutral";
    statusLabel = "Unavailable";
    paceSummary = error;
  } else if (!result) {
    statusTone = "neutral";
    statusLabel = "Loading…";
    paceSummary = "";
  } else if (goalComplete) {
    statusTone = "on-track";
    statusLabel = "Goal complete";
    paceSummary = `Hit ${goalMiles.toLocaleString()} mi for ${year}`;
  } else if (pace.phase === "before") {
    statusTone = "on-track";
    statusLabel = "On track";
    paceSummary = "";
  } else if (pace.phase === "after") {
    statusTone = "behind";
    statusLabel = "Off track";
    paceSummary = `Finished ${remaining.toFixed(1)} mi short of ${goalMiles.toLocaleString()} mi`;
  } else if (diffFromPace >= 0) {
    statusTone = "on-track";
    statusLabel = "On track";
    const deltaText =
      diffFromPace >= 0.05
        ? `+${diffFromPace.toFixed(1)} mi ahead`
        : "Right on pace";
    paceSummary = `Day ${pace.daysPassed}/${pace.totalDays} target: ${pace.expectedMiles.toFixed(1)} mi · ${deltaText}`;
  } else {
    statusTone = "behind";
    statusLabel = "Off track";
    paceSummary = `Day ${pace.daysPassed}/${pace.totalDays} target: ${pace.expectedMiles.toFixed(1)} mi · ${Math.abs(diffFromPace).toFixed(1)} mi behind`;
  }

  return (
    <section
      className="health-goal-card"
      aria-label={`${year} ${goalMiles}-mile running goal`}
    >
      <div className="health-goal-top">
        <div className="health-goal-heading">
          <p className="health-section-eyebrow">{year} RUNNING GOAL</p>
          <div className="health-goal-value-row">
            <span className="health-goal-current">
              {result ? miles.toFixed(1) : "—"}
            </span>
            <span className="health-goal-target">
              / {goalMiles.toLocaleString()} mi
            </span>
          </div>
        </div>

        <span
          className={`health-goal-status health-goal-status--${statusTone}`}
        >
          {statusLabel}
        </span>
      </div>

      <div
        className="health-goal-bar-wrap"
        role="progressbar"
        aria-label={`${year} running mileage progress`}
        aria-valuemin={0}
        aria-valuemax={goalMiles}
        aria-valuenow={Number(miles.toFixed(1))}
        aria-valuetext={`${miles.toFixed(1)} of ${goalMiles} miles (${pct.toFixed(1)}%)`}
      >
        <div className="health-goal-track">
          <div
            className={`health-goal-fill health-goal-fill--${statusTone}`}
            style={{ width: `${pct}%` }}
          />
        </div>
        {pace.phase === "during" &&
          pace.expectedPct > 0 &&
          pace.expectedPct < 100 && (
            <span
              className="health-goal-pace-marker"
              style={{ left: `${pace.expectedPct}%` }}
              title={`On-track target for day ${pace.daysPassed} of ${pace.totalDays}: ${pace.expectedMiles.toFixed(1)} mi`}
              aria-hidden="true"
            />
          )}
      </div>

      <div className="health-goal-footer">
        <span className="health-goal-meta">
          {result
            ? `${pct.toFixed(1)}% complete · ${remaining.toFixed(1)} mi to go`
            : "Syncing runs from Garmin…"}
        </span>
        {paceSummary && (
          <span className="health-goal-pace">{paceSummary}</span>
        )}
      </div>
    </section>
  );
}
