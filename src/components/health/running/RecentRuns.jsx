import { useEffect, useMemo, useState } from "react";
import SportIcon from "../SportIcon";
import ArrowIcon from "../../ArrowIcon";
import {
  fetchSportActivities,
  formatShortDate,
  formatDuration,
  formatDistanceMiles,
  formatElevationFeet,
  formatPacePerMile,
  getTodayKey,
  shiftDateKey,
} from "../../../services/healthApi";

const INITIAL_VISIBLE = 6;

export default function RecentRuns() {
  const [runs, setRuns] = useState(null);
  const [error, setError] = useState(null);
  const [visibleCount, setVisibleCount] = useState(INITIAL_VISIBLE);

  useEffect(() => {
    let active = true;
    fetchSportActivities("running", { limit: 60 })
      .then((res) => {
        if (active) {
          setRuns(res.activities);
        }
      })
      .catch((err) => {
        if (active) setError(err.message || "Unable to load recent runs.");
      });
    return () => {
      active = false;
    };
  }, []);

  const last30Stats = useMemo(() => {
    if (!runs) return null;
    const cutoff = shiftDateKey(getTodayKey(), -29);
    const recent = runs.filter((r) => r.activity_date >= cutoff);

    const totalMeters = recent.reduce(
      (sum, r) => sum + (Number(r.distance_meters) || 0),
      0
    );
    const totalSeconds = recent.reduce(
      (sum, r) => sum + (Number(r.duration_seconds) || 0),
      0
    );
    const totalElevMeters = recent.reduce(
      (sum, r) => sum + (Number(r.elevation_gain_meters) || 0),
      0
    );

    return {
      count: recent.length,
      miles: totalMeters / 1609.344,
      avgPace: formatPacePerMile(totalSeconds, totalMeters),
      elevation: formatElevationFeet(totalElevMeters),
    };
  }, [runs]);

  if (error) {
    return <p className="health-empty-row">{error}</p>;
  }

  if (!runs) {
    return <p className="health-empty-row">Loading recent runs from Garmin…</p>;
  }

  if (runs.length === 0) {
    return (
      <p className="health-empty-row">
        No running activities synced from Garmin yet.
      </p>
    );
  }

  const visibleRuns = runs.slice(0, visibleCount);
  const hasMore = visibleCount < runs.length;

  return (
    <div className="health-runs">
      {last30Stats && (
        <div className="health-runs-summary-wrap">
          <div className="health-runs-summary-header">
            <span className="health-section-eyebrow">LAST 30 DAYS</span>
          </div>

          <dl className="health-weekly-summary">
            <div>
              <dt>Distance</dt>
              <dd>
                {last30Stats.miles > 0 ? (
                  <>
                    {last30Stats.miles.toFixed(1)}
                    <span className="health-metric-unit"> mi</span>
                  </>
                ) : (
                  "—"
                )}
              </dd>
            </div>
            <div>
              <dt>Runs</dt>
              <dd>{last30Stats.count}</dd>
            </div>
            <div>
              <dt>Avg pace</dt>
              <dd>{last30Stats.avgPace || "—"}</dd>
            </div>
            <div>
              <dt>Elevation gain</dt>
              <dd>{last30Stats.elevation || "—"}</dd>
            </div>
          </dl>
        </div>
      )}

      <ul className="health-activity-list">
        {visibleRuns.map((run) => {
          const distance = formatDistanceMiles(run.distance_meters);
          const pace = formatPacePerMile(
            run.duration_seconds,
            run.distance_meters
          );
          const elevation = formatElevationFeet(run.elevation_gain_meters);

          return (
            <li key={run.id} className="health-activity-row">
              <div className="health-activity-main">
                <SportIcon sportType={run.sport_type} />
                <div className="health-activity-info">
                  <span className="health-activity-name">{run.name}</span>
                  <span className="health-activity-meta">
                    {[
                      formatShortDate(run.activity_date),
                      distance,
                      pace,
                      elevation ? `${elevation} elev` : null,
                      run.avg_heart_rate ? `${run.avg_heart_rate} bpm` : null,
                    ]
                      .filter(Boolean)
                      .join(" · ")}
                  </span>
                </div>
              </div>

              <div className="health-run-right">
                {distance && (
                  <span className="health-activity-duration">{distance}</span>
                )}
                <span className="health-run-time">
                  {formatDuration(run.duration_seconds)}
                </span>
              </div>
            </li>
          );
        })}
      </ul>

      {runs.length > INITIAL_VISIBLE && (
        <button
          type="button"
          className="race-expand"
          onClick={() =>
            setVisibleCount((count) =>
              hasMore ? Math.min(count + 10, runs.length) : INITIAL_VISIBLE
            )
          }
        >
          {hasMore ? (
            <>
              Show more runs ({runs.length - visibleCount} remaining){" "}
              <ArrowIcon direction="down" size={13} />
            </>
          ) : (
            <>
              Show fewer runs <ArrowIcon direction="up" size={13} />
            </>
          )}
        </button>
      )}
    </div>
  );
}
