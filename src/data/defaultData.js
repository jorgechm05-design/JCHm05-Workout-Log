// Session types available for scheduling / override.
export const SESSION_TYPES = ['strength', 'run', 'bike', 'swim', 'rest'];

export const SESSION_LABELS = {
  strength: 'Strength',
  run: 'Run',
  bike: 'Bike',
  swim: 'Swim',
  rest: 'Rest',
};

export const SESSION_ABBR = {
  strength: 'STR',
  run: 'RUN',
  bike: 'BIK',
  swim: 'SWM',
  rest: 'RST',
};

// Day-of-week index matches Date#getDay(): 0 = Sunday ... 6 = Saturday.
export const DEFAULT_WEEK_SCHEDULE = [
  'rest', // Sun
  'strength', // Mon
  'run', // Tue
  'strength', // Wed
  'bike', // Thu
  'strength', // Fri
  'swim', // Sat
];

let idCounter = 0;
function makeId() {
  idCounter += 1;
  return `ex_${Date.now().toString(36)}_${idCounter}`;
}

function exercise(name, subtitle) {
  return { id: makeId(), name, subtitle };
}

export const EXERCISE_CATEGORIES = [
  'strength',
  'run',
  'bike',
  'swim',
  'mobilityA',
  'mobilityB',
  'cooldown',
];

export const CATEGORY_LABELS = {
  strength: 'Strength',
  run: 'Run',
  bike: 'Bike',
  swim: 'Swim',
  mobilityA: 'Mobility Block A',
  mobilityB: 'Mobility Block B',
  cooldown: 'Cool-down',
};

export function defaultExercises() {
  return {
    strength: [
      exercise('Barbell Back Squat', '4 x 6'),
      exercise('Bench Press', '4 x 8'),
      exercise('Barbell Row', '3 x 10'),
      exercise('Overhead Press', '3 x 8'),
    ],
    run: [exercise('Tempo Run', '30 min'), exercise('Strides', '6 x 20s')],
    bike: [exercise('Steady State Ride', '45 min')],
    swim: [exercise('Freestyle Intervals', '1500m')],
    mobilityA: [
      exercise('Hip 90/90', '2 x 60s'),
      exercise('World’s Greatest Stretch', '2 x 5'),
      exercise('Band Pull-Apart', '2 x 15'),
    ],
    mobilityB: [
      exercise('Ankle Rocks', '2 x 10'),
      exercise('Thoracic Rotation', '2 x 8'),
      exercise('Cat-Cow', '2 x 10'),
    ],
    cooldown: [
      exercise('Foam Roll Quads', '60s'),
      exercise('Static Hamstring Stretch', '60s'),
    ],
  };
}

export const MEASUREMENT_FIELDS = [
  { id: 'weight', label: 'Weight', builtin: true },
  { id: 'bodyFat', label: 'Body Fat %', builtin: true },
  { id: 'bicep', label: 'Bicep', builtin: true },
  { id: 'shoulder', label: 'Shoulder', builtin: true },
  { id: 'waist', label: 'Waist', builtin: true },
  { id: 'chest', label: 'Chest', builtin: true },
];

export function defaultData() {
  return {
    weekSchedule: [...DEFAULT_WEEK_SCHEDULE],
    exercises: defaultExercises(),
    daily: {},
    measurements: {
      fields: MEASUREMENT_FIELDS.map((f) => ({ ...f })),
      current: {},
      history: [],
    },
  };
}
