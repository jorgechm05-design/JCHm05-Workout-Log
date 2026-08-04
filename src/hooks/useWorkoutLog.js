import { useCallback, useMemo } from 'react';
import { useLocalStorage } from './useLocalStorage';
import { defaultData, MEASUREMENT_FIELDS } from '../data/defaultData';
import { addDays, dayOfWeek, lastNDays, todayKey } from '../utils/date';

const STORAGE_KEY = 'workout-log-data';

function emptyDayRecord() {
  return {
    typeOverride: null,
    mobilityBlock: 'A',
    checks: {},
    weights: {},
  };
}

export function useWorkoutLog() {
  const [data, setData] = useLocalStorage(STORAGE_KEY, defaultData);
  const today = todayKey();

  const getDayRecord = useCallback(
    (key) => data.daily[key] || emptyDayRecord(),
    [data.daily],
  );

  const getEffectiveType = useCallback(
    (key) => {
      const record = data.daily[key];
      if (record && record.typeOverride) return record.typeOverride;
      return data.weekSchedule[dayOfWeek(key)];
    },
    [data.daily, data.weekSchedule],
  );

  const getCategoriesForDay = useCallback(
    (key) => {
      const type = getEffectiveType(key);
      if (type === 'rest') return { type, categories: [] };
      const block = getDayRecord(key).mobilityBlock === 'B' ? 'mobilityB' : 'mobilityA';
      return { type, categories: [block, type, 'cooldown'], mobilityBlock: block };
    },
    [getEffectiveType, getDayRecord],
  );

  const getDayStats = useCallback(
    (key) => {
      const { type, categories } = getCategoriesForDay(key);
      if (type === 'rest') {
        return { type, total: 0, checked: 0, pct: 100, completed: true };
      }
      const record = getDayRecord(key);
      let total = 0;
      let checked = 0;
      categories.forEach((cat) => {
        const list = data.exercises[cat] || [];
        total += list.length;
        const checksForCat = record.checks[cat] || {};
        list.forEach((ex) => {
          if (checksForCat[ex.id]) checked += 1;
        });
      });
      const pct = total === 0 ? 0 : Math.round((checked / total) * 100);
      return { type, total, checked, pct, completed: total > 0 && checked === total };
    },
    [getCategoriesForDay, getDayRecord, data.exercises],
  );

  // --- Mutations -----------------------------------------------------

  const updateDayRecord = useCallback(
    (key, updater) => {
      setData((prev) => {
        const current = prev.daily[key] || emptyDayRecord();
        const next = updater(current);
        return { ...prev, daily: { ...prev.daily, [key]: next } };
      });
    },
    [setData],
  );

  const setTypeOverride = useCallback(
    (key, type) => {
      updateDayRecord(key, (rec) => ({
        ...rec,
        typeOverride: type,
      }));
    },
    [updateDayRecord],
  );

  const setMobilityBlock = useCallback(
    (key, block) => {
      updateDayRecord(key, (rec) => ({ ...rec, mobilityBlock: block }));
    },
    [updateDayRecord],
  );

  const toggleCheck = useCallback(
    (key, category, exerciseId) => {
      updateDayRecord(key, (rec) => {
        const catChecks = { ...(rec.checks[category] || {}) };
        catChecks[exerciseId] = !catChecks[exerciseId];
        return { ...rec, checks: { ...rec.checks, [category]: catChecks } };
      });
    },
    [updateDayRecord],
  );

  const setWeight = useCallback(
    (key, category, exerciseId, value) => {
      updateDayRecord(key, (rec) => {
        const catWeights = { ...(rec.weights[category] || {}) };
        catWeights[exerciseId] = value;
        return { ...rec, weights: { ...rec.weights, [category]: catWeights } };
      });
    },
    [updateDayRecord],
  );

  const setScheduleDay = useCallback(
    (dayIndex, type) => {
      setData((prev) => {
        const next = [...prev.weekSchedule];
        next[dayIndex] = type;
        return { ...prev, weekSchedule: next };
      });
    },
    [setData],
  );

  const addExercise = useCallback(
    (category, name, subtitle) => {
      setData((prev) => {
        const list = prev.exercises[category] || [];
        const id = `ex_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 7)}`;
        return {
          ...prev,
          exercises: {
            ...prev.exercises,
            [category]: [...list, { id, name, subtitle }],
          },
        };
      });
    },
    [setData],
  );

  const removeExercise = useCallback(
    (category, exerciseId) => {
      setData((prev) => ({
        ...prev,
        exercises: {
          ...prev.exercises,
          [category]: (prev.exercises[category] || []).filter((e) => e.id !== exerciseId),
        },
      }));
    },
    [setData],
  );

  const setMeasurementCurrent = useCallback(
    (fieldId, value) => {
      setData((prev) => ({
        ...prev,
        measurements: {
          ...prev.measurements,
          current: { ...prev.measurements.current, [fieldId]: value },
        },
      }));
    },
    [setData],
  );

  const addMeasurementField = useCallback(
    (label) => {
      setData((prev) => {
        const id = `field_${Date.now().toString(36)}`;
        return {
          ...prev,
          measurements: {
            ...prev.measurements,
            fields: [...prev.measurements.fields, { id, label, builtin: false }],
          },
        };
      });
    },
    [setData],
  );

  const removeMeasurementField = useCallback(
    (fieldId) => {
      setData((prev) => {
        const { [fieldId]: _removed, ...restCurrent } = prev.measurements.current;
        return {
          ...prev,
          measurements: {
            ...prev.measurements,
            fields: prev.measurements.fields.filter((f) => f.id !== fieldId),
            current: restCurrent,
          },
        };
      });
    },
    [setData],
  );

  const saveMeasurementsToday = useCallback(() => {
    setData((prev) => {
      const values = { ...prev.measurements.current };
      const hasAny = Object.values(values).some((v) => v !== undefined && v !== '');
      if (!hasAny) return prev;
      const history = prev.measurements.history.filter((h) => h.date !== today);
      history.push({ date: today, values });
      history.sort((a, b) => (a.date < b.date ? 1 : -1));
      return { ...prev, measurements: { ...prev.measurements, history } };
    });
  }, [setData, today]);

  // --- Derived progress data ------------------------------------------

  const streak = useMemo(() => {
    let count = 0;
    let cursor = today;
    // A session still in progress today shouldn't zero out a streak earned on
    // prior days, so skip today itself if it isn't complete yet.
    if (!getDayStats(cursor).completed) {
      cursor = addDays(cursor, -1);
    }
    while (count <= 3650) {
      const stats = getDayStats(cursor);
      if (!stats.completed) break;
      count += 1;
      cursor = addDays(cursor, -1);
    }
    return count;
  }, [getDayStats, today]);

  const last14 = useMemo(() => lastNDays(14, today), [today]);
  const last7 = useMemo(() => lastNDays(7, today), [today]);

  const avg14 = useMemo(() => {
    // Rest days carry no exercises to complete, so they're excluded here —
    // otherwise a week with no logged workouts still averages above 0%.
    const workoutDays = last14.map((key) => getDayStats(key)).filter((s) => s.type !== 'rest');
    if (workoutDays.length === 0) return 0;
    const sum = workoutDays.reduce((acc, s) => acc + s.pct, 0);
    return Math.round(sum / workoutDays.length);
  }, [last14, getDayStats]);

  const totalLogged = useMemo(() => {
    return Object.keys(data.daily).filter((key) => {
      const stats = getDayStats(key);
      return stats.type !== 'rest' && stats.completed;
    }).length;
  }, [data.daily, getDayStats]);

  const chart14 = useMemo(
    () => last14.map((key) => ({ key, ...getDayStats(key) })),
    [last14, getDayStats],
  );

  const header7 = useMemo(
    () => last7.map((key) => ({ key, ...getDayStats(key) })),
    [last7, getDayStats],
  );

  const allMeasurementFields = data.measurements.fields.length
    ? data.measurements.fields
    : MEASUREMENT_FIELDS;

  const sparklineFor = useCallback(
    (fieldId) => {
      const history = [...data.measurements.history]
        .filter((h) => h.values[fieldId] !== undefined && h.values[fieldId] !== '')
        .sort((a, b) => (a.date < b.date ? -1 : 1));
      return history.map((h) => ({ date: h.date, value: Number(h.values[fieldId]) }));
    },
    [data.measurements.history],
  );

  return {
    data,
    today,
    getDayRecord,
    getEffectiveType,
    getCategoriesForDay,
    getDayStats,
    setTypeOverride,
    setMobilityBlock,
    toggleCheck,
    setWeight,
    setScheduleDay,
    addExercise,
    removeExercise,
    setMeasurementCurrent,
    addMeasurementField,
    removeMeasurementField,
    saveMeasurementsToday,
    streak,
    avg14,
    totalLogged,
    chart14,
    header7,
    allMeasurementFields,
    sparklineFor,
  };
}
