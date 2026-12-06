import { useEffect, useMemo, useState } from "react";
import SportIcon from "../SportIcon";
import ProfileLink from "../ProfileLink";
import ArrowIcon from "../../ArrowIcon";
import {
  fetchSportActivities,
  formatShortDate,
  formatDuration,
  formatDistanceMiles,
  formatElevationFeet,
} from "../../../services/healthApi";

const INITIAL_VISIBLE = 6;

export default function HikingSection() {
  const [hikes, setHikes] = useState(null);
  const [error, setError] = useState(null);
  const [visibleCount, setVisibleCount] = useState(INITIAL_VISIBLE);

  useEffect(() => {
    let active = true;
    fetchSportActivities("hiking", { limit: 60 })
      .then((res) => {
        if (active) {
          setHikes(res.activities);
        }
      })
      .catch((err) => {
        if (active) setError(err.message || "Unable to load hiking activities.");
      });
    return () => {
      active = false;
    };
  }, []);

  const stats = useMemo(() => {
    if (!hikes || hikes.length === 0) return null;

    const totalMeters = hikes.reduce(
      (sum, h) => sum + (Number(h.distance_meters) || 0),
      0
    );
    const totalElevMeters = hikes.reduce(
      (sum, h) => sum + (Number(h.elevation_gain_meters) || 0),
      0
    );
    const longestMeters = hikes.reduce(
      (max, h) => Math.max(max, Number(h.distance_meters) || 0),
      0
    );

    return {
      count: hikes.length,
      miles: totalMeters / 1609.344,
      elevation: formatElevationFeet(totalElevMeters),
      longest: formatDistanceMiles(longestMeters),
    };
  }, [hikes]);

  return (
    <section>
      <div className="health-tab-heading-row">
        <h2>Recent hikes</h2>
        <ProfileLink
          brand="alltrails"
          label="AllTrails"
          href="https://www.alltrails.com/members/tyler-ramanata"
        />
      </div>

      {error ? (
        <p className="health-empty-row">{error}</p>
      ) : !hikes ? (
        <p className="health-empty-row">Loading hikes from Garmin…</p>
      ) : hikes.length === 0 ? (
        <p className="health-empty-row">
          No hiking activities synced from Garmin yet.
        </p>
      ) : (
        <div className="health-runs">
          {stats && (
            <div className="health-runs-summary-wrap">
              <div className="health-runs-summary-header">
                <span className="health-section-eyebrow">TRAIL LOG</span>
              </div>

              <dl className="health-weekly-summary">
                <div>
                  <dt>Hikes logged</dt>
                  <dd>{stats.count}</dd>
                </div>
                <div>
                  <dt>Total distance</dt>
                  <dd>
                    {stats.miles > 0 ? (
                      <>
                        {stats.miles.toFixed(1)}
                        <span className="health-metric-unit"> mi</span>
                      </>
                    ) : (
                      "—"
                    )}
                  </dd>
                </div>
                <div>
                  <dt>Elevation gain</dt>
                  <dd>{stats.elevation || "—"}</dd>
                </div>
                <div>
                  <dt>Longest hike</dt>
                  <dd>{stats.longest || "—"}</dd>
                </div>
              </dl>
            </div>
          )}

          <ul className="health-activity-list">
            {hikes.slice(0, visibleCount).map((hike) => {
              const distance = formatDistanceMiles(hike.distance_meters);
              const elevation = formatElevationFeet(hike.elevation_gain_meters);

              return (
                <li key={hike.id} className="health-activity-row">
                  <div className="health-activity-main">
                    <SportIcon sportType={hike.sport_type} />
                    <div className="health-activity-info">
                      <span className="health-activity-name">{hike.name}</span>
                      <span className="health-activity-meta">
                        {[
                          formatShortDate(hike.activity_date),
                          elevation ? `${elevation} elev` : null,
                          hike.avg_heart_rate ? `${hike.avg_heart_rate} bpm` : null,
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
                      {formatDuration(hike.duration_seconds)}
                    </span>
                  </div>
                </li>
              );
            })}
          </ul>

          {hikes.length > INITIAL_VISIBLE && (
            <button
              type="button"
              className="race-expand"
              onClick={() =>
                setVisibleCount((count) =>
                  count < hikes.length
                    ? Math.min(count + 10, hikes.length)
                    : INITIAL_VISIBLE
                )
              }
            >
              {visibleCount < hikes.length ? (
                <>
                  Show more hikes ({hikes.length - visibleCount} remaining){" "}
                  <ArrowIcon direction="down" size={13} />
                </>
              ) : (
                <>
                  Show fewer hikes <ArrowIcon direction="up" size={13} />
                </>
              )}
            </button>
          )}
        </div>
      )}
    </section>
  );
}
