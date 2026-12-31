const SUPABASE_URL = import.meta.env.VITE_SUPABASE_URL;
const SUPABASE_KEY =
  import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY ||
  import.meta.env.VITE_SUPABASE_ANON_KEY;

export function isSupabaseConfigured() {
  return Boolean(SUPABASE_URL && SUPABASE_KEY);
}

/**
 * Formats a Date object as local YYYY-MM-DD.
 */
export function toDateKey(date) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

/**
 * Parses a YYYY-MM-DD key into a local midnight Date.
 */
export function fromDateKey(dateKey) {
  const [year, month, day] = dateKey.split("-").map(Number);
  return new Date(year, month - 1, day);
}

export function getTodayKey() {
  return toDateKey(new Date());
}

export function shiftDateKey(dateKey, deltaDays) {
  const date = fromDateKey(dateKey);
  date.setDate(date.getDate() + deltaDays);
  return toDateKey(date);
}

/**
 * Returns the Monday–Sunday week range containing `dateKey`.
 */
export function getWeekStartKey(dateKey) {
  const date = fromDateKey(dateKey);
  const day = date.getDay(); // 0 = Sun, 1 = Mon, ...
  const diffToMonday = day === 0 ? -6 : 1 - day;
  date.setDate(date.getDate() + diffToMonday);
  return toDateKey(date);
}

export function getWeekDates(weekStartKey) {
  return Array.from({ length: 7 }, (_, i) => shiftDateKey(weekStartKey, i));
}

export function formatDayHeading(dateKey) {
  const todayKey = getTodayKey();
  const yesterdayKey = shiftDateKey(todayKey, -1);
  if (dateKey === todayKey) return "Today";
  if (dateKey === yesterdayKey) return "Yesterday";
  return fromDateKey(dateKey).toLocaleDateString("en-US", {
    weekday: "long",
    month: "short",
    day: "numeric",
  });
}

export function formatShortDate(dateKey) {
  return fromDateKey(dateKey).toLocaleDateString("en-US", {
    weekday: "short",
    month: "short",
    day: "numeric",
  });
}

export function formatWeekdayShort(dateKey) {
  return fromDateKey(dateKey).toLocaleDateString("en-US", {
    weekday: "short",
  });
}

export function formatWeekRange(weekStartKey) {
  const start = fromDateKey(weekStartKey);
  const end = fromDateKey(shiftDateKey(weekStartKey, 6));
  const sameMonth = start.getMonth() === end.getMonth();
  const sameYear = start.getFullYear() === end.getFullYear();

  const startLabel = start.toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
  });
  const endLabel = end.toLocaleDateString("en-US", {
    month: sameMonth ? undefined : "short",
    day: "numeric",
    year: sameYear ? "numeric" : undefined,
  });

  if (!sameYear) {
    return `${startLabel}, ${start.getFullYear()} – ${end.toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
      year: "numeric",
    })}`;
  }
  return `${startLabel} – ${endLabel}`;
}

export function formatDuration(seconds) {
  if (!seconds || seconds <= 0) return "0m";
  const totalMinutes = Math.round(seconds / 60);
  const hours = Math.floor(totalMinutes / 60);
  const minutes = totalMinutes % 60;
  if (hours === 0) return `${minutes}m`;
  if (minutes === 0) return `${hours}h`;
  return `${hours}h ${minutes}m`;
}

export function formatSleepDuration(seconds) {
  if (!seconds || seconds <= 0) return "—";
  const hours = Math.floor(seconds / 3600);
  const minutes = Math.round((seconds % 3600) / 60);
  return `${hours}h ${String(minutes).padStart(2, "0")}m`;
}

export function formatDistanceMiles(meters) {
  if (!meters || meters <= 0) return null;
  const miles = meters / 1609.344;
  return `${miles.toFixed(miles >= 10 ? 1 : 2)} mi`;
}

export function formatPacePerMile(durationSeconds, distanceMeters) {
  if (!durationSeconds || !distanceMeters || distanceMeters <= 0) return null;
  const miles = distanceMeters / 1609.344;
  if (miles <= 0) return null;
  const secPerMile = Math.round(durationSeconds / miles);
  const mins = Math.floor(secPerMile / 60);
  const secs = secPerMile % 60;
  return `${mins}:${String(secs).padStart(2, "0")} /mi`;
}

export function formatElevationFeet(meters) {
  if (!meters || meters <= 0) return null;
  return `${Math.round(meters * 3.28084).toLocaleString()} ft`;
}

export function formatRelativeSync(isoString) {
  if (!isoString) return "Not synced yet";
  const diffMs = Date.now() - new Date(isoString).getTime();
  const diffMin = Math.max(0, Math.round(diffMs / 60000));
  if (diffMin < 1) return "Synced just now";
  if (diffMin < 60) return `Synced ${diffMin}m ago`;
  const diffHours = Math.round(diffMin / 60);
  if (diffHours < 24) return `Synced ${diffHours}h ago`;
  const diffDays = Math.round(diffHours / 24);
  return `Synced ${diffDays}d ago`;
}

/**
 * Generates deterministic 4-week sample Garmin data anchored to today
 * so the dashboard can be previewed before Supabase is connected.
 */
function buildSampleHealthData() {
  const todayKey = getTodayKey();
  const totalDays = 28;
  const dailies = [];
  const activities = [];

  const activityTemplates = [
    {
      sport_type: "running",
      name: "Morning Easy Run",
      duration_seconds: 2640,
      distance_meters: 8200,
      elevation_gain_meters: 68,
      avg_heart_rate: 146,
    },
    {
      sport_type: "climbing",
      name: "Bouldering Session",
      duration_seconds: 4500,
      distance_meters: null,
      elevation_gain_meters: null,
      avg_heart_rate: 124,
    },
    {
      sport_type: "running",
      name: "Tempo Intervals",
      duration_seconds: 3120,
      distance_meters: 10100,
      elevation_gain_meters: 94,
      avg_heart_rate: 162,
    },
    {
      sport_type: "strength",
      name: "Lower Body & Core",
      duration_seconds: 2700,
      distance_meters: null,
      elevation_gain_meters: null,
      avg_heart_rate: 118,
    },
    {
      sport_type: "hiking",
      name: "Crowders Mountain Ridge Loop",
      duration_seconds: 7620,
      distance_meters: 11400,
      elevation_gain_meters: 465,
      avg_heart_rate: 134,
    },
    {
      sport_type: "running",
      name: "Sunday Long Run",
      duration_seconds: 5340,
      distance_meters: 16400,
      elevation_gain_meters: 142,
      avg_heart_rate: 151,
    },
  ];

  // Deterministic pseudo-random helper
  const hash = (n) => {
    const x = Math.sin(n * 9301 + 49297) * 233280;
    return x - Math.floor(x);
  };

  const nowIso = new Date().toISOString();

  for (let offset = 0; offset < totalDays; offset++) {
    const dateKey = shiftDateKey(todayKey, -offset);
    const date = fromDateKey(dateKey);
    const dow = date.getDay(); // 0=Sun..6=Sat
    const seed = offset + 1;

    const isRestDay = dow === 4 || (dow === 1 && offset % 14 === 0);
    const isLongDay = dow === 0 || dow === 6;

    const baseSteps = isLongDay ? 13200 : isRestDay ? 6800 : 9800;
    const steps = Math.round(baseSteps + (hash(seed * 3) - 0.45) * 4200);
    const sleepScore = Math.round(72 + hash(seed * 7) * 22);
    const sleepSeconds = Math.round((6.6 + hash(seed * 11) * 1.9) * 3600);
    const restingHeartRate = Math.round(49 + hash(seed * 13) * 6);

    const dayActivities = [];
    if (!isRestDay) {
      let templateIndex = 0;
      if (dow === 0) templateIndex = 5; // Sunday long run
      else if (dow === 6) templateIndex = offset % 2 === 0 ? 4 : 0; // Saturday hike or run
      else if (dow === 2) templateIndex = 1; // Tuesday climb
      else if (dow === 3) templateIndex = 2; // Wednesday tempo
      else if (dow === 5) templateIndex = 3; // Friday strength
      else templateIndex = 0; // Monday easy run

      const tpl = activityTemplates[templateIndex];
      const variance = 0.9 + hash(seed * 19) * 0.22;
      const durationSeconds = Math.round(tpl.duration_seconds * variance);
      const distanceMeters = tpl.distance_meters
        ? Math.round(tpl.distance_meters * variance)
        : null;

      const activity = {
        id: `sample-${dateKey}-1`,
        activity_date: dateKey,
        start_time: `${dateKey}T07:30:00`,
        sport_type: tpl.sport_type,
        name: tpl.name,
        duration_seconds: durationSeconds,
        distance_meters: distanceMeters,
        elevation_gain_meters: tpl.elevation_gain_meters
          ? Math.round(tpl.elevation_gain_meters * variance)
          : null,
        avg_heart_rate: tpl.avg_heart_rate,
      };
      dayActivities.push(activity);
      activities.push(activity);

      // Occasionally add a second evening session (e.g., climbing on a run day)
      if (dow === 3 && offset % 14 < 7) {
        const second = {
          id: `sample-${dateKey}-2`,
          activity_date: dateKey,
          start_time: `${dateKey}T18:15:00`,
          sport_type: "climbing",
          name: "Evening Lead Climbing",
          duration_seconds: 3900,
          distance_meters: null,
          elevation_gain_meters: null,
          avg_heart_rate: 121,
        };
        dayActivities.push(second);
        activities.push(second);
      }
    }

    const activeTimeSeconds =
      dayActivities.reduce((sum, a) => sum + a.duration_seconds, 0) +
      Math.round(1200 + hash(seed * 23) * 1800);

    dailies.push({
      calendar_date: dateKey,
      steps,
      step_goal: 10000,
      sleep_score: sleepScore,
      sleep_seconds: sleepSeconds,
      resting_heart_rate: restingHeartRate,
      active_time_seconds: activeTimeSeconds,
      calories_active: Math.round(activeTimeSeconds * 0.14),
      synced_at: nowIso,
    });
  }

  return {
    dailies,
    activities,
    source: "sample",
    lastSyncedAt: nowIso,
  };
}

/**
 * Fetches daily stats and activities from Supabase if configured,
 * otherwise returns multi-week sample data for local development.
 */
export async function fetchHealthHistory(days = 56) {
  if (!isSupabaseConfigured()) {
    return buildSampleHealthData();
  }

  const startDate = shiftDateKey(getTodayKey(), -(days - 1));
  const headers = {
    apikey: SUPABASE_KEY,
  };
  // Legacy anon JWT keys also use Authorization; new sb_publishable_ keys must only use apikey.
  if (!SUPABASE_KEY.startsWith("sb_")) {
    headers.Authorization = `Bearer ${SUPABASE_KEY}`;
  }

  const dailiesUrl = `${SUPABASE_URL}/rest/v1/public_health_dailies?calendar_date=gte.${startDate}&order=calendar_date.desc`;
  const activitiesUrl = `${SUPABASE_URL}/rest/v1/public_health_activities?activity_date=gte.${startDate}&order=start_time.desc`;

  const [dailiesRes, activitiesRes] = await Promise.all([
    fetch(dailiesUrl, { headers }),
    fetch(activitiesUrl, { headers }),
  ]);

  if (!dailiesRes.ok || !activitiesRes.ok) {
    throw new Error("Failed to load Garmin health stats from Supabase.");
  }

  const [dailies, activities] = await Promise.all([
    dailiesRes.json(),
    activitiesRes.json(),
  ]);

  const lastSyncedAt = dailies.reduce((latest, row) => {
    if (!row.synced_at) return latest;
    if (!latest || new Date(row.synced_at) > new Date(latest)) {
      return row.synced_at;
    }
    return latest;
  }, null);

  return {
    dailies,
    activities,
    source: "supabase",
    lastSyncedAt,
  };
}

/**
 * Fetches activities for a specific sport (e.g. "running", "hiking", "climbing")
 * from Supabase if configured, or filters the sample dataset locally.
 */
export async function fetchSportActivities(sportType, { limit = 60 } = {}) {
  if (!isSupabaseConfigured()) {
    const sample = buildSampleHealthData();
    return {
      activities: sample.activities
        .filter((a) => a.sport_type === sportType)
        .slice(0, limit),
      source: "sample",
    };
  }

  const headers = {
    apikey: SUPABASE_KEY,
  };
  if (!SUPABASE_KEY.startsWith("sb_")) {
    headers.Authorization = `Bearer ${SUPABASE_KEY}`;
  }

  const url = `${SUPABASE_URL}/rest/v1/public_health_activities?sport_type=eq.${encodeURIComponent(
    sportType
  )}&order=start_time.desc&limit=${limit}`;

  const res = await fetch(url, { headers });
  if (!res.ok) {
    throw new Error(`Failed to load ${sportType} activities from Supabase.`);
  }

  const activities = await res.json();
  return {
    activities,
    source: "supabase",
  };
}

/**
 * Fetches total running distance (in miles) for a given calendar year
 * from Supabase if configured, or filters the sample dataset locally.
 */
export async function fetchYearlyRunningMiles(year) {
  const startDate = `${year}-01-01`;
  const endDate = `${year}-12-31`;

  if (!isSupabaseConfigured()) {
    const sample = buildSampleHealthData();
    const yearRuns = sample.activities.filter(
      (a) =>
        a.sport_type === "running" &&
        a.activity_date >= startDate &&
        a.activity_date <= endDate
    );
    const totalMeters = yearRuns.reduce(
      (sum, r) => sum + (Number(r.distance_meters) || 0),
      0
    );
    return {
      miles: totalMeters / 1609.344,
      runCount: yearRuns.length,
      source: "sample",
    };
  }

  const headers = {
    apikey: SUPABASE_KEY,
  };
  if (!SUPABASE_KEY.startsWith("sb_")) {
    headers.Authorization = `Bearer ${SUPABASE_KEY}`;
  }

  const url = `${SUPABASE_URL}/rest/v1/public_health_activities?sport_type=eq.running&activity_date=gte.${startDate}&activity_date=lte.${endDate}&select=distance_meters&limit=1000`;

  const res = await fetch(url, { headers });
  if (!res.ok) {
    throw new Error(`Failed to load ${year} running miles from Supabase.`);
  }

  const rows = await res.json();
  const totalMeters = rows.reduce(
    (sum, r) => sum + (Number(r.distance_meters) || 0),
    0
  );

  return {
    miles: totalMeters / 1609.344,
    runCount: rows.length,
    source: "supabase",
  };
}
