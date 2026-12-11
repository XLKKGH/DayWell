export const activities = [
  ['teeth', 'Brush my teeth'],
  ['dressing', 'Get dressed'],
  ['meal', 'Prepare a meal'],
  ['walking', 'Walk for 5 minutes'],
];

export const activityChoices = [
  ['independent', 'On my own'],
  ['assisted', 'With help'],
  ['not-today', 'Not today'],
  ['not-applicable', 'Not applicable'],
];

export const goal = {
  name: 'Walk in the park with my daughter',
  stages: [
    'Walk indoors for 5 minutes',
    'Walk outside for 10 minutes',
    'Walk in the park for 20 minutes',
  ],
};

const storageKey = 'daywell.journal.v1';
const emptyJournal = () => ({ days: {}, goal: { stage: 0, paused: false }, showDemo: true });

export function readJournal() {
  const raw = localStorage.getItem(storageKey);
  return raw ? JSON.parse(raw) : emptyJournal();
}

export function updateJournal(update) {
  const next = update(readJournal());
  localStorage.setItem(storageKey, JSON.stringify(next));
  return next;
}

export function dateKey(date = new Date()) {
  return [
    date.getFullYear(),
    String(date.getMonth() + 1).padStart(2, '0'),
    String(date.getDate()).padStart(2, '0'),
  ].join('-');
}

export function formatDate(key, options = { month: 'short', day: 'numeric' }) {
  return new Date(key + 'T12:00:00').toLocaleDateString('en-US', options);
}

export function summarizeActivity(record) {
  if (record?.rest) return { kind: 'rest', label: 'Rest day' };
  const values = Object.values(record?.activities ?? {});
  const eligible = values.filter(value => value !== 'not-applicable');
  if (!eligible.length) {
    return values.length
      ? { kind: 'not-applicable', label: 'Not applicable' }
      : { kind: 'missing', label: 'Not recorded' };
  }
  const independent = eligible.filter(value => value === 'independent').length;
  return {
    kind: 'activity',
    label: independent + ' of ' + eligible.length + ' reported activities done independently',
    independent,
    reported: eligible.length,
  };
}

function demoRecord(index) {
  const counts = [1, 2, 2, 1, 2, 3, 2, 3, 2, 3, 3, 3, 4, 3];
  if (index === 6) return { rest: true };
  return {
    activities: Object.fromEntries(activities.map(([id], position) => [
      id,
      position < counts[index] ? 'independent' : position === 3 ? 'not-today' : 'assisted',
    ])),
    checkIn: { pain: [6, 5, 6, 5, 6, 5, 0, 6, 5, 5, 4, 6, 5, 4][index] },
  };
}

export function recentHistory(journal, today) {
  const date = new Date(today + 'T12:00:00');
  date.setDate(date.getDate() - 14);
  return Array.from({ length: 15 }, (_, index) => {
    const key = dateKey(date);
    date.setDate(date.getDate() + 1);
    const saved = journal.days[key];
    const demo = journal.showDemo && !saved && index < 14;
    const record = demo ? demoRecord(index) : saved;
    return { key, demo, record, ...summarizeActivity(record) };
  });
}
