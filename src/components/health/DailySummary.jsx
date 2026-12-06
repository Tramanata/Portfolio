import SportIcon from "./SportIcon";
import ArrowIcon from "../ArrowIcon";
import {
  formatDayHeading,
  formatShortDate,
  formatDuration,
  formatSleepDuration,
  formatDistanceMiles,
  formatElevationFeet,
  formatRelativeSync,
  getTodayKey,
} from "../../services/healthApi";

function getSleepQualityLabel(score) {
  if (score == null) return null;
  if (score >= 85) return "Optimal";
  if (score >= 70) return "Good";
  if (score >= 55) return "Fair";
  return "Restless";
}

export default function DailySummary({
  selectedDate,
  minDate,
  daily,
  activities,
  source,
  lastSyncedAt,
  onPrevDay,
  onNextDay,
  onSelectDate,
  onJumpToday,
}) {
  const todayKey = getTodayKey();
  const isToday = selectedDate === todayKey;
  const isAtMinDate = minDate && selectedDate <= minDate;

  const stepGoal = daily?.step_goal || 10000;
  const steps = daily?.steps ?? null;
  const stepPct =
    steps != null ? Math.min(100, Math.round((steps / stepGoal) * 100)) : 0;

  const sleepQuality = getSleepQualityLabel(daily?.sleep_score);

  return (
    <section className="health-section" aria-labelledby="daily-heading">
      <div className="health-section-header">
        <div className="health-section-title-group">
          <p className="health-section-eyebrow">DAILY SNAPSHOT</p>
          <div className="health-section-title-row">
            <h2 id="daily-heading">{formatDayHeading(selectedDate)}</h2>
            {isToday && (
              <span className="health-date-sublabel">
                {formatShortDate(selectedDate)}
              </span>
            )}
          </div>
        </div>

        <div className="health-nav-controls">
          <span
            className={`health-sync-pill ${
              source === "supabase" ? "is-live" : "is-sample"
            }`}
          >
            <span className="health-sync-dot" aria-hidden="true" />
            {source === "supabase"
              ? formatRelativeSync(lastSyncedAt)
              : "Preview data"}
          </span>

          <div className="health-pager" role="group" aria-label="Change day">
            <button
              type="button"
              className="health-pager-btn"
              onClick={onPrevDay}
              disabled={isAtMinDate}
              aria-label="Previous day"
              title="Previous day"
            >
              <ArrowIcon direction="left" size={14} />
            </button>

            <label className="health-date-picker" title="Pick a date">
              <span className="sr-only">Choose date</span>
              <input
                type="date"
                value={selectedDate}
                min={minDate || undefined}
                max={todayKey}
                onChange={(e) => {
                  if (e.target.value) onSelectDate(e.target.value);
                }}
              />
            </label>

            <button
              type="button"
              className="health-pager-btn"
              onClick={onNextDay}
              disabled={isToday}
              aria-label="Next day"
              title="Next day"
            >
              <ArrowIcon direction="right" size={14} />
            </button>
          </div>

          {!isToday && (
            <button
              type="button"
              className="health-today-btn"
              onClick={onJumpToday}
            >
              Today
            </button>
          )}
        </div>
      </div>

      <dl className="health-metrics health-metrics--four">
        <div className="health-metric-card">
          <dt>Steps</dt>
          <dd>{steps != null ? steps.toLocaleString() : "—"}</dd>
          {steps != null && (
            <div className="health-metric-sub">
              <div
                className="health-progress-track"
                aria-hidden="true"
              >
                <div
                  className="health-progress-fill"
                  style={{ width: `${stepPct}%` }}
                />
              </div>
              <span>
                {Math.round((steps / stepGoal) * 100)}% of{" "}
                {(stepGoal / 1000).toFixed(0)}k goal
              </span>
            </div>
          )}
        </div>

        <div className="health-metric-card">
          <dt>Sleep score</dt>
          <dd>{daily?.sleep_score != null ? daily.sleep_score : "—"}</dd>
          <div className="health-metric-sub">
            <span>
              {daily?.sleep_seconds
                ? `${formatSleepDuration(daily.sleep_seconds)}${
                    sleepQuality ? ` · ${sleepQuality}` : ""
                  }`
                : "No sleep data"}
            </span>
          </div>
        </div>

        <div className="health-metric-card">
          <dt>Resting heart rate</dt>
          <dd>
            {daily?.resting_heart_rate != null ? (
              <>
                {daily.resting_heart_rate}
                <span className="health-metric-unit"> bpm</span>
              </>
            ) : (
              "—"
            )}
          </dd>
          <div className="health-metric-sub">
            <span>Daily resting baseline</span>
          </div>
        </div>

        <div className="health-metric-card">
          <dt>Active time</dt>
          <dd>
            {daily?.active_time_seconds != null
              ? formatDuration(daily.active_time_seconds)
              : "—"}
          </dd>
          <div className="health-metric-sub">
            <span>
              {daily?.calories_active
                ? `${daily.calories_active.toLocaleString()} active kcal`
                : "Total active movement"}
            </span>
          </div>
        </div>
      </dl>

      <div className="health-subblock">
        <div className="health-subblock-header">
          <h3>Activities</h3>
          <span>
            {activities.length === 0
              ? "Rest day"
              : `${activities.length} ${
                  activities.length === 1 ? "session" : "sessions"
                }`}
          </span>
        </div>

        {activities.length === 0 ? (
          <p className="health-empty-row">
            No logged Garmin activities for {formatDayHeading(selectedDate).toLowerCase()}.
          </p>
        ) : (
          <ul className="health-activity-list">
            {activities.map((activity) => {
              const distance = formatDistanceMiles(activity.distance_meters);
              const elevation = formatElevationFeet(
                activity.elevation_gain_meters
              );

              return (
                <li key={activity.id} className="health-activity-row">
                  <div className="health-activity-main">
                    <SportIcon sportType={activity.sport_type} />
                    <div className="health-activity-info">
                      <span className="health-activity-name">
                        {activity.name}
                      </span>
                      <span className="health-activity-meta">
                        {[
                          distance,
                          elevation ? `${elevation} elev` : null,
                          activity.avg_heart_rate
                            ? `${activity.avg_heart_rate} bpm avg`
                            : null,
                        ]
                          .filter(Boolean)
                          .join(" · ") || "Garmin Connect"}
                      </span>
                    </div>
                  </div>
                  <span className="health-activity-duration">
                    {formatDuration(activity.duration_seconds)}
                  </span>
                </li>
              );
            })}
          </ul>
        )}
      </div>
    </section>
  );
}
