import SportIcon from "./SportIcon";
import ArrowIcon from "../ArrowIcon";
import {
  formatWeekRange,
  formatWeekdayShort,
  formatShortDate,
  formatDuration,
  formatSleepDuration,
  formatDistanceMiles,
  formatElevationFeet,
  getTodayKey,
  getWeekStartKey,
} from "../../services/healthApi";

function formatCompactSteps(steps) {
  if (!steps) return "0";
  if (steps >= 1000) return `${(steps / 1000).toFixed(1)}k`;
  return String(steps);
}

function formatCompactSleepHours(seconds) {
  if (!seconds) return "—";
  return `${(seconds / 3600).toFixed(1)}h`;
}

export default function WeeklyStats({
  weekStartKey,
  weekDates,
  dailiesByDate,
  weekActivities,
  selectedDate,
  canGoPrevWeek,
  onPrevWeek,
  onNextWeek,
  onJumpCurrentWeek,
  onSelectDate,
}) {
  const todayKey = getTodayKey();
  const currentWeekStart = getWeekStartKey(todayKey);
  const isCurrentWeek = weekStartKey === currentWeekStart;

  const daysData = weekDates.map((dateKey) => ({
    dateKey,
    label: formatWeekdayShort(dateKey),
    shortDate: formatShortDate(dateKey),
    isFuture: dateKey > todayKey,
    daily: dailiesByDate[dateKey] || null,
  }));

  const recordedDays = daysData.filter((d) => d.daily && !d.isFuture);
  const totalActiveSeconds = recordedDays.reduce(
    (sum, d) => sum + (d.daily.active_time_seconds || 0),
    0
  );
  const totalSteps = recordedDays.reduce(
    (sum, d) => sum + (d.daily.steps || 0),
    0
  );
  const avgSteps =
    recordedDays.length > 0 ? Math.round(totalSteps / recordedDays.length) : null;

  const sleepScoreDays = recordedDays.filter((d) => d.daily.sleep_score != null);
  const sleepDurationDays = recordedDays.filter(
    (d) => d.daily.sleep_seconds != null && d.daily.sleep_seconds > 0
  );
  const avgSleepScore =
    sleepScoreDays.length > 0
      ? Math.round(
          sleepScoreDays.reduce((sum, d) => sum + d.daily.sleep_score, 0) /
            sleepScoreDays.length
        )
      : null;
  const avgSleepSeconds =
    sleepDurationDays.length > 0
      ? Math.round(
          sleepDurationDays.reduce(
            (sum, d) => sum + (d.daily.sleep_seconds || 0),
            0
          ) / sleepDurationDays.length
        )
      : null;

  const stepGoal = recordedDays[0]?.daily?.step_goal || 10000;
  const maxSteps = Math.max(
    stepGoal * 1.25,
    ...daysData.map((d) => d.daily?.steps || 0)
  );
  const goalLineBottomPct = Math.min(95, Math.round((stepGoal / maxSteps) * 100));

  return (
    <section
      className="health-section health-section--weekly"
      aria-labelledby="weekly-heading"
    >
      <div className="health-section-header">
        <div className="health-section-title-group">
          <p className="health-section-eyebrow">WEEKLY STATS</p>
          <div className="health-section-title-row">
            <h2 id="weekly-heading">
              {isCurrentWeek ? "This week" : formatWeekRange(weekStartKey)}
            </h2>
            {isCurrentWeek && (
              <span className="health-date-sublabel">
                {formatWeekRange(weekStartKey)}
              </span>
            )}
          </div>
        </div>

        <div className="health-nav-controls">
          <div className="health-pager" role="group" aria-label="Change week">
            <button
              type="button"
              className="health-pager-btn"
              onClick={onPrevWeek}
              disabled={!canGoPrevWeek}
              aria-label="Previous week"
              title="Previous week"
            >
              <ArrowIcon direction="left" size={14} />
            </button>
            <span className="health-pager-label">Week</span>
            <button
              type="button"
              className="health-pager-btn"
              onClick={onNextWeek}
              disabled={isCurrentWeek}
              aria-label="Next week"
              title="Next week"
            >
              <ArrowIcon direction="right" size={14} />
            </button>
          </div>

          {!isCurrentWeek && (
            <button
              type="button"
              className="health-today-btn"
              onClick={onJumpCurrentWeek}
            >
              This week
            </button>
          )}
        </div>
      </div>

      {/* Weekly summary strip */}
      <dl className="health-weekly-summary">
        <div>
          <dt>Weekly active time</dt>
          <dd>{recordedDays.length > 0 ? formatDuration(totalActiveSeconds) : "—"}</dd>
        </div>
        <div>
          <dt>Avg daily steps</dt>
          <dd>{avgSteps != null ? avgSteps.toLocaleString() : "—"}</dd>
        </div>
        <div>
          <dt>Avg sleep</dt>
          <dd>
            {avgSleepScore != null ? (
              <>
                {avgSleepScore}
                {avgSleepSeconds ? (
                  <span className="health-metric-unit">
                    {" "}
                    · {formatSleepDuration(avgSleepSeconds)}
                  </span>
                ) : null}
              </>
            ) : avgSleepSeconds ? (
              formatSleepDuration(avgSleepSeconds)
            ) : (
              "—"
            )}
          </dd>
        </div>
        <div>
          <dt>Activities</dt>
          <dd>{weekActivities.length}</dd>
        </div>
      </dl>

      {/* Graphs: Daily Steps & Weekly Sleep */}
      <div className="health-charts-grid">
        {/* Daily Steps Bar Chart */}
        <div className="health-chart-card">
          <div className="health-chart-header">
            <div>
              <h3>Daily steps</h3>
              <p>Click a bar to inspect that day above</p>
            </div>
            <span className="health-chart-legend">
              Goal: {(stepGoal / 1000).toFixed(0)}k
            </span>
          </div>

          <div className="health-bar-chart">
            <div
              className="health-goal-line"
              style={{ bottom: `${goalLineBottomPct}%` }}
              aria-hidden="true"
            />
            {daysData.map((day) => {
              const steps = day.daily?.steps || 0;
              const heightPct =
                day.daily && !day.isFuture
                  ? Math.max(6, Math.round((steps / maxSteps) * 100))
                  : 0;
              const isSelected = day.dateKey === selectedDate;
              const hitGoal = steps >= stepGoal;

              return (
                <button
                  key={day.dateKey}
                  type="button"
                  className={`health-bar-col ${isSelected ? "is-selected" : ""} ${
                    day.isFuture ? "is-future" : ""
                  }`}
                  disabled={day.isFuture}
                  onClick={() => onSelectDate(day.dateKey)}
                  title={`${day.shortDate}: ${
                    day.daily ? `${steps.toLocaleString()} steps` : "No data"
                  }`}
                >
                  <span className="health-bar-value">
                    {day.daily && !day.isFuture
                      ? formatCompactSteps(steps)
                      : ""}
                  </span>
                  <span className="health-bar-track">
                    <span
                      className={`health-bar-fill ${
                        hitGoal ? "is-goal-hit" : ""
                      }`}
                      style={{ height: `${heightPct}%` }}
                    />
                  </span>
                  <span className="health-bar-label">{day.label}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Weekly Sleep Bar Chart */}
        <div className="health-chart-card">
          <div className="health-chart-header">
            <div>
              <h3>Sleep score & duration</h3>
              <p>Garmin nightly score (0–100)</p>
            </div>
            <span className="health-chart-legend">Target: 80+</span>
          </div>

          <div className="health-bar-chart">
            <div
              className="health-goal-line"
              style={{ bottom: "80%" }}
              aria-hidden="true"
            />
            {daysData.map((day) => {
              const score = day.daily?.sleep_score ?? null;
              const sleepSecs = day.daily?.sleep_seconds ?? null;
              const hasScore = score != null;
              const hasDuration = sleepSecs != null && sleepSecs > 0;
              const heightPct = day.isFuture
                ? 0
                : hasScore
                  ? Math.max(8, score)
                  : hasDuration
                    ? Math.min(100, Math.max(8, Math.round((sleepSecs / (9 * 3600)) * 100)))
                    : 0;
              const isSelected = day.dateKey === selectedDate;
              const isStrong = hasScore
                ? score >= 80
                : hasDuration && sleepSecs >= 7.5 * 3600;

              return (
                <button
                  key={day.dateKey}
                  type="button"
                  className={`health-bar-col ${isSelected ? "is-selected" : ""} ${
                    day.isFuture ? "is-future" : ""
                  }`}
                  disabled={day.isFuture}
                  onClick={() => onSelectDate(day.dateKey)}
                  title={`${day.shortDate}: ${
                    hasScore
                      ? `Score ${score}${
                          hasDuration ? ` (${formatSleepDuration(sleepSecs)})` : ""
                        }`
                      : hasDuration
                        ? formatSleepDuration(sleepSecs)
                        : "No sleep data"
                  }`}
                >
                  <span className="health-bar-value">
                    {!day.isFuture
                      ? hasScore
                        ? score
                        : hasDuration
                          ? formatCompactSleepHours(sleepSecs)
                          : ""
                      : ""}
                  </span>
                  <span className="health-bar-track">
                    <span
                      className={`health-bar-fill health-bar-fill--sleep ${
                        isStrong ? "is-goal-hit" : ""
                      }`}
                      style={{ height: `${heightPct}%` }}
                    />
                  </span>
                  <span className="health-bar-label">
                    {day.label}
                    {hasScore && hasDuration && !day.isFuture && (
                      <span className="health-bar-sublabel">
                        {formatCompactSleepHours(sleepSecs)}
                      </span>
                    )}
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Activities for the Week */}
      <div className="health-subblock">
        <div className="health-subblock-header">
          <h3>Activities this week</h3>
          <span>
            {weekActivities.length === 0
              ? "None logged"
              : `${weekActivities.length} ${
                  weekActivities.length === 1 ? "session" : "sessions"
                }`}
          </span>
        </div>

        {weekActivities.length === 0 ? (
          <p className="health-empty-row">
            No Garmin activities recorded during {formatWeekRange(weekStartKey)}.
          </p>
        ) : (
          <ul className="health-activity-list">
            {weekActivities.map((activity) => {
              const distance = formatDistanceMiles(activity.distance_meters);
              const elevation = formatElevationFeet(
                activity.elevation_gain_meters
              );
              const isSelectedDay = activity.activity_date === selectedDate;

              return (
                <li
                  key={activity.id}
                  className={`health-activity-row ${
                    isSelectedDay ? "is-highlighted" : ""
                  }`}
                >
                  <div className="health-activity-main">
                    <SportIcon sportType={activity.sport_type} />
                    <div className="health-activity-info">
                      <span className="health-activity-name">
                        {activity.name}
                      </span>
                      <span className="health-activity-meta">
                        <button
                          type="button"
                          className="health-activity-date-link"
                          onClick={() => onSelectDate(activity.activity_date)}
                        >
                          {formatShortDate(activity.activity_date)}
                        </button>
                        {[
                          distance,
                          elevation ? `${elevation} elev` : null,
                          activity.avg_heart_rate
                            ? `${activity.avg_heart_rate} bpm`
                            : null,
                        ]
                          .filter(Boolean)
                          .map((part) => ` · ${part}`)
                          .join("")}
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
