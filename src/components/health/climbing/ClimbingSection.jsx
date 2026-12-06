import { useEffect, useMemo, useState } from "react";
import SportIcon from "../SportIcon";
import ProfileLink from "../ProfileLink";
import ArrowIcon from "../../ArrowIcon";
import {
  fetchSportActivities,
  formatShortDate,
  formatDuration,
  formatElevationFeet,
} from "../../../services/healthApi";

const INITIAL_VISIBLE = 6;

export default function ClimbingSection() {
  const [sessions, setSessions] = useState(null);
  const [error, setError] = useState(null);
  const [visibleCount, setVisibleCount] = useState(INITIAL_VISIBLE);

  useEffect(() => {
    let active = true;
    fetchSportActivities("climbing", { limit: 60 })
      .then((res) => {
        if (active) {
          setSessions(res.activities);
        }
      })
      .catch((err) => {
        if (active) {
          setError(err.message || "Unable to load climbing sessions.");
        }
      });
    return () => {
      active = false;
    };
  }, []);

  const stats = useMemo(() => {
    if (!sessions || sessions.length === 0) return null;

    const totalSeconds = sessions.reduce(
      (sum, s) => sum + (Number(s.duration_seconds) || 0),
      0
    );
    const avgSeconds = Math.round(totalSeconds / sessions.length);

    const hrSessions = sessions.filter((s) => s.avg_heart_rate != null);
    const avgHr =
      hrSessions.length > 0
        ? Math.round(
            hrSessions.reduce((sum, s) => sum + Number(s.avg_heart_rate), 0) /
              hrSessions.length
          )
        : null;

    return {
      count: sessions.length,
      totalTime: formatDuration(totalSeconds),
      avgTime: formatDuration(avgSeconds),
      avgHr,
    };
  }, [sessions]);

  return (
    <section>
      <div className="health-tab-heading-row">
        <h2>Recent climbing sessions</h2>
        <ProfileLink
          brand="kaya"
          label="Kaya"
          href="https://app.kayaclimb.com/share/profile?id=120081&childId=null&suid=120081"
        />
      </div>

      {error ? (
        <p className="health-empty-row">{error}</p>
      ) : !sessions ? (
        <p className="health-empty-row">Loading climbing sessions from Garmin…</p>
      ) : sessions.length === 0 ? (
        <p className="health-empty-row">
          No climbing sessions synced from Garmin yet.
        </p>
      ) : (
        <div className="health-runs">
          {stats && (
            <div className="health-runs-summary-wrap">
              <div className="health-runs-summary-header">
                <span className="health-section-eyebrow">CLIMBING LOG</span>
              </div>

              <dl className="health-weekly-summary">
                <div>
                  <dt>Sessions</dt>
                  <dd>{stats.count}</dd>
                </div>
                <div>
                  <dt>Total time</dt>
                  <dd>{stats.totalTime}</dd>
                </div>
                <div>
                  <dt>Avg session</dt>
                  <dd>{stats.avgTime}</dd>
                </div>
                <div>
                  <dt>Avg heart rate</dt>
                  <dd>
                    {stats.avgHr != null ? (
                      <>
                        {stats.avgHr}
                        <span className="health-metric-unit"> bpm</span>
                      </>
                    ) : (
                      "—"
                    )}
                  </dd>
                </div>
              </dl>
            </div>
          )}

          <ul className="health-activity-list">
            {sessions.slice(0, visibleCount).map((session) => {
              const elevation = formatElevationFeet(
                session.elevation_gain_meters
              );

              return (
                <li key={session.id} className="health-activity-row">
                  <div className="health-activity-main">
                    <SportIcon sportType={session.sport_type} />
                    <div className="health-activity-info">
                      <span className="health-activity-name">
                        {session.name}
                      </span>
                      <span className="health-activity-meta">
                        {[
                          formatShortDate(session.activity_date),
                          elevation ? `${elevation} climbed` : null,
                          session.avg_heart_rate
                            ? `${session.avg_heart_rate} bpm avg`
                            : null,
                        ]
                          .filter(Boolean)
                          .join(" · ")}
                      </span>
                    </div>
                  </div>

                  <span className="health-activity-duration">
                    {formatDuration(session.duration_seconds)}
                  </span>
                </li>
              );
            })}
          </ul>

          {sessions.length > INITIAL_VISIBLE && (
            <button
              type="button"
              className="race-expand"
              onClick={() =>
                setVisibleCount((count) =>
                  count < sessions.length
                    ? Math.min(count + 10, sessions.length)
                    : INITIAL_VISIBLE
                )
              }
            >
              {visibleCount < sessions.length ? (
                <>
                  Show more sessions ({sessions.length - visibleCount} remaining){" "}
                  <ArrowIcon direction="down" size={13} />
                </>
              ) : (
                <>
                  Show fewer sessions <ArrowIcon direction="up" size={13} />
                </>
              )}
            </button>
          )}
        </div>
      )}
    </section>
  );
}
