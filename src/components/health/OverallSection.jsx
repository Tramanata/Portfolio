import { useEffect, useMemo, useState } from "react";
import DailySummary from "./DailySummary";
import WeeklyStats from "./WeeklyStats";
import {
  fetchHealthHistory,
  getTodayKey,
  getWeekStartKey,
  getWeekDates,
  shiftDateKey,
} from "../../services/healthApi";
import "../../styles/Health.css";

export default function OverallSection() {
  const todayKey = getTodayKey();
  const [selectedDate, setSelectedDate] = useState(todayKey);
  const [weekStartKey, setWeekStartKey] = useState(() =>
    getWeekStartKey(todayKey)
  );
  const [data, setData] = useState(null);
  const [error, setError] = useState(null);

  useEffect(() => {
    let active = true;
    fetchHealthHistory(365)
      .then((result) => {
        if (active) setData(result);
      })
      .catch((err) => {
        if (active) setError(err.message || "Unable to load health data.");
      });
    return () => {
      active = false;
    };
  }, []);

  const dailiesByDate = useMemo(() => {
    const map = {};
    if (data?.dailies) {
      for (const row of data.dailies) {
        map[row.calendar_date] = row;
      }
    }
    return map;
  }, [data]);

  const activitiesByDate = useMemo(() => {
    const map = {};
    if (data?.activities) {
      for (const act of data.activities) {
        if (!map[act.activity_date]) map[act.activity_date] = [];
        map[act.activity_date].push(act);
      }
    }
    return map;
  }, [data]);

  const minDate = useMemo(() => {
    if (!data?.dailies?.length) return null;
    return data.dailies.reduce(
      (min, row) => (row.calendar_date < min ? row.calendar_date : min),
      data.dailies[0].calendar_date
    );
  }, [data]);

  const weekDates = useMemo(() => getWeekDates(weekStartKey), [weekStartKey]);

  const weekActivities = useMemo(() => {
    const weekSet = new Set(weekDates);
    return (data?.activities || []).filter((act) =>
      weekSet.has(act.activity_date)
    );
  }, [data, weekDates]);

  const handleSelectDate = (dateKey) => {
    if (dateKey > todayKey) return;
    setSelectedDate(dateKey);
    setWeekStartKey(getWeekStartKey(dateKey));
  };

  const handlePrevDay = () => {
    const prev = shiftDateKey(selectedDate, -1);
    if (minDate && prev < minDate) return;
    handleSelectDate(prev);
  };

  const handleNextDay = () => {
    const next = shiftDateKey(selectedDate, 1);
    if (next > todayKey) return;
    handleSelectDate(next);
  };

  const handleJumpToday = () => {
    setSelectedDate(todayKey);
    setWeekStartKey(getWeekStartKey(todayKey));
  };

  const minWeekStart = minDate ? getWeekStartKey(minDate) : null;
  const canGoPrevWeek = !minWeekStart || weekStartKey > minWeekStart;

  const handlePrevWeek = () => {
    if (!canGoPrevWeek) return;
    setWeekStartKey((prev) => shiftDateKey(prev, -7));
  };

  const handleNextWeek = () => {
    const next = shiftDateKey(weekStartKey, 7);
    if (next > getWeekStartKey(todayKey)) return;
    setWeekStartKey(next);
  };

  const handleJumpCurrentWeek = () => {
    setWeekStartKey(getWeekStartKey(todayKey));
  };

  if (error) {
    return (
      <div className="health-placeholder">
        <h2>Couldn&apos;t load health stats</h2>
        <p>{error}</p>
      </div>
    );
  }

  if (!data) {
    return (
      <div className="health-placeholder">
        <p>Loading Garmin health stats…</p>
      </div>
    );
  }

  return (
    <div className="health-dashboard">
      <DailySummary
        selectedDate={selectedDate}
        minDate={minDate}
        daily={dailiesByDate[selectedDate] || null}
        activities={activitiesByDate[selectedDate] || []}
        source={data.source}
        lastSyncedAt={data.lastSyncedAt}
        onPrevDay={handlePrevDay}
        onNextDay={handleNextDay}
        onSelectDate={handleSelectDate}
        onJumpToday={handleJumpToday}
      />

      <WeeklyStats
        weekStartKey={weekStartKey}
        weekDates={weekDates}
        dailiesByDate={dailiesByDate}
        weekActivities={weekActivities}
        selectedDate={selectedDate}
        canGoPrevWeek={canGoPrevWeek}
        onPrevWeek={handlePrevWeek}
        onNextWeek={handleNextWeek}
        onJumpCurrentWeek={handleJumpCurrentWeek}
        onSelectDate={handleSelectDate}
      />
    </div>
  );
}
