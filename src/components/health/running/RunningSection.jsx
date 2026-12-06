import RaceList from "./RaceList";
import RecentRuns from "./RecentRuns";
import ProfileLink from "../ProfileLink";
import ArrowIcon from "../../ArrowIcon";
import { races, upcomingRaces } from "../../../data/races";

function getDaysUntil(isoDate) {
  if (!isoDate) return null;
  const now = new Date();
  const target = new Date(`${isoDate}T00:00:00`);
  const diffDays = Math.ceil((target - now) / (1000 * 60 * 60 * 24));
  return diffDays >= 0 ? diffDays : null;
}

export default function RunningSection() {
  return (
    <div>
      {upcomingRaces.length > 0 && (
        <section className="health-upcoming-section">
          <div className="health-tab-heading-row">
            <h2>{upcomingRaces.length > 1 ? "Upcoming races" : "Upcoming race"}</h2>
            <ProfileLink
              brand="strava"
              label="Strava"
              href="https://www.strava.com/athletes/tramanata"
            />
          </div>

          <div className="health-upcoming-list">
            {upcomingRaces.map((race) => {
              const daysUntil = getDaysUntil(race.isoDate);
              return (
                <article key={race.id} className="health-upcoming-card">
                  <div className="health-upcoming-body">
                    <div className="health-upcoming-meta">
                      <span>{race.distance}</span>
                      <span aria-hidden="true">·</span>
                      <span>{race.date}</span>
                      {race.location && (
                        <>
                          <span aria-hidden="true">·</span>
                          <span>{race.location}</span>
                        </>
                      )}
                    </div>

                    <h3 className="health-upcoming-name">{race.name}</h3>

                    {race.link && (
                      <a
                        className="health-upcoming-link"
                        href={race.link}
                        target="_blank"
                        rel="noopener noreferrer"
                      >
                        Race details <ArrowIcon direction="up-right" size={12} />
                      </a>
                    )}
                  </div>

                  {daysUntil != null && (
                    <div className="health-upcoming-badge">
                      <span className="health-upcoming-countdown">
                        {daysUntil}d
                      </span>
                      <span className="health-upcoming-label">to race day</span>
                    </div>
                  )}
                </article>
              );
            })}
          </div>
        </section>
      )}

      <section style={{ marginTop: upcomingRaces.length > 0 ? "48px" : 0 }}>
        <div className="health-tab-heading-row">
          <h2>Race history</h2>
          {upcomingRaces.length === 0 && (
            <ProfileLink
              brand="strava"
              label="Strava"
              href="https://www.strava.com/athletes/tramanata"
            />
          )}
        </div>
        <RaceList races={races} />
      </section>

      <section style={{ marginTop: "48px" }}>
        <h2>Recent runs</h2>
        <RecentRuns />
      </section>
    </div>
  );
}
