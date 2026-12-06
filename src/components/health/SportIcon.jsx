const SPORT_META = {
  running: { label: "Running", tone: "running" },
  hiking: { label: "Hiking", tone: "hiking" },
  climbing: { label: "Climbing", tone: "climbing" },
  strength: { label: "Strength", tone: "strength" },
  cycling: { label: "Cycling", tone: "cycling" },
  walking: { label: "Walking", tone: "walking" },
  pickleball: { label: "Pickleball", tone: "racket" },
  tennis: { label: "Tennis", tone: "racket" },
  swimming: { label: "Swimming", tone: "water" },
  yoga: { label: "Yoga", tone: "recovery" },
  golf: { label: "Golf", tone: "hiking" },
  cardio: { label: "Cardio", tone: "running" },
  activity: { label: "Activity", tone: "default" },
};

export function resolveSportKey(rawType) {
  const key = (rawType || "").toLowerCase();
  if (key.includes("run") || key.includes("jog") || key.includes("track")) return "running";
  if (key.includes("hik") || key.includes("mountaineer")) return "hiking";
  if (key.includes("climb") || key.includes("boulder")) return "climbing";
  if (key.includes("strength") || key.includes("weight") || key.includes("gym") || key.includes("hiit")) {
    return "strength";
  }
  if (key.includes("cycl") || key.includes("bik") || key.includes("ride") || key.includes("gravel")) {
    return "cycling";
  }
  if (key.includes("walk") || key.includes("ruck")) return "walking";
  if (key.includes("pickleball") || key.includes("padel") || key.includes("ping_pong") || key.includes("table_tennis")) {
    return "pickleball";
  }
  if (key.includes("tennis") || key.includes("racquet") || key.includes("racket") || key.includes("badminton") || key.includes("squash")) {
    return "tennis";
  }
  if (key.includes("swim") || key.includes("pool") || key.includes("open_water")) return "swimming";
  if (key.includes("yoga") || key.includes("pilates") || key.includes("breath") || key.includes("stretch")) {
    return "yoga";
  }
  if (key.includes("golf")) return "golf";
  if (key.includes("cardio") || key.includes("elliptical") || key.includes("stair") || key.includes("row")) {
    return "cardio";
  }
  return "activity";
}

function renderSvgPath(sportKey) {
  switch (sportKey) {
    case "running":
      return (
        <>
          <circle cx="15.5" cy="4.5" r="1.75" fill="currentColor" stroke="none" />
          <path d="M9.5 8.5l2.5-1.5 2.5 2 2.5-.5" />
          <path d="M12 7l-1.5 5 3.5 2.5-1 5" />
          <path d="M10.5 12l-3.5 3.5-2 .5" />
        </>
      );
    case "hiking":
      return (
        <>
          <path d="M3 19l5.5-9.5 3.5 5.5 2.5-3.5L21 19H3z" />
          <path d="M8.5 9.5l1.5 2 1.8-1.2" />
        </>
      );
    case "climbing":
      return (
        <>
          <path d="M5 20L10.5 6.5 14 11l3.5-5L20 20" />
          <circle cx="14" cy="4.5" r="1.35" fill="currentColor" stroke="none" />
          <path d="M9.5 14.5l3-1.5 2.5 2.5" />
        </>
      );
    case "strength":
      return (
        <>
          <path d="M6.5 8.5v7" />
          <path d="M17.5 8.5v7" />
          <path d="M4 10v4" />
          <path d="M20 10v4" />
          <path d="M6.5 12h11" />
        </>
      );
    case "cycling":
      return (
        <>
          <circle cx="6.5" cy="16.5" r="3.25" />
          <circle cx="17.5" cy="16.5" r="3.25" />
          <path d="M6.5 16.5l4-7h4.5l2.5 7" />
          <path d="M10.5 9.5l2 7h5" />
          <path d="M9 7h3" />
        </>
      );
    case "walking":
      return (
        <>
          <circle cx="13" cy="4.5" r="1.75" fill="currentColor" stroke="none" />
          <path d="M12.5 8l-1 5 3 3.5.5 3.5" />
          <path d="M11.5 13l-2.5 3.5-1 3.5" />
          <path d="M9 11l3.5-3 3 2.5" />
        </>
      );
    case "pickleball":
      return (
        <>
          <rect x="6" y="3.5" width="9" height="10.5" rx="3.5" />
          <path d="M10.5 14v6" />
          <circle cx="18.2" cy="8.2" r="2.2" />
        </>
      );
    case "tennis":
      return (
        <>
          <ellipse cx="10.5" cy="9" rx="4.5" ry="5.5" transform="rotate(-35 10.5 9)" />
          <path d="M14.2 13.5L19 19" />
          <circle cx="18" cy="6" r="1.8" />
        </>
      );
    case "swimming":
      return (
        <>
          <circle cx="16.5" cy="7" r="1.6" fill="currentColor" stroke="none" />
          <path d="M6 12l4-2.5 3.5 2 2.5-1.5" />
          <path d="M3 16.5c1.5 1 3 1 4.5 0s3-1 4.5 0 3 1 4.5 0 3-1 4.5 0" />
          <path d="M3 20c1.5 1 3 1 4.5 0s3-1 4.5 0 3 1 4.5 0 3-1 4.5 0" />
        </>
      );
    case "yoga":
      return (
        <>
          <circle cx="12" cy="5.5" r="1.7" fill="currentColor" stroke="none" />
          <path d="M12 8.5v5.5" />
          <path d="M7.5 11.5L12 10l4.5 1.5" />
          <path d="M6.5 18.5c2-2.5 3.8-4.5 5.5-4.5s3.5 2 5.5 4.5" />
          <path d="M6.5 18.5h11" />
        </>
      );
    case "golf":
      return (
        <>
          <path d="M10 18.5V4.5l7 3.2-7 3.2" />
          <ellipse cx="11.5" cy="19" rx="6" ry="1.8" />
        </>
      );
    case "cardio":
      return (
        <path d="M3 12h4l2.2-5.5 3.6 11L15.5 10l1.8 2H21" />
      );
    default:
      return (
        <path d="M13 3L5.5 13.5H12L11 21l7.5-10.5H12L13 3z" />
      );
  }
}

export default function SportIcon({ sportType }) {
  const sportKey = resolveSportKey(sportType);
  const meta = SPORT_META[sportKey] || SPORT_META.activity;
  const label =
    sportKey === "activity" && sportType
      ? sportType.replace(/_/g, " ")
      : meta.label;

  return (
    <span
      className={`health-sport-icon health-sport-icon--${meta.tone}`}
      title={label}
      aria-label={label}
      role="img"
    >
      <svg
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.85"
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
      >
        {renderSvgPath(sportKey)}
      </svg>
    </span>
  );
}
