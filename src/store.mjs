export const storageKey = 'temple.training.v1';

export function emptyState() {
  return { version: 1, profile: null, weeks: {}, sessions: {} };
}

export function loadState(storage = localStorage) {
  const raw = storage.getItem(storageKey);
  if (!raw) return emptyState();
  const value = JSON.parse(raw);
  if (value?.version !== 1 || !value.sessions || !value.weeks) {
    throw new Error('Formato de datos no reconocido.');
  }
  return value;
}

export function saveState(state, storage = localStorage) {
  storage.setItem(storageKey, JSON.stringify(state));
}

export function localDate(date = new Date()) {
  const pad = value => String(value).padStart(2, '0');
  return [date.getFullYear(), pad(date.getMonth() + 1), pad(date.getDate())].join('-');
}

export function offsetDate(key, amount) {
  const date = new Date(key + 'T12:00:00');
  date.setDate(date.getDate() + amount);
  return localDate(date);
}

export function monday(date = new Date()) {
  return offsetDate(localDate(date), -((date.getDay() + 6) % 7));
}

export function sessionKey(week, session) {
  return week + '/' + session.id;
}

export function readSet(fields, timed, loaded) {
  const requiredNumber = (name, min, max, required = true) => {
    const raw = fields.get(name);
    if (typeof raw !== 'string' || !raw.trim()) return required ? NaN : null;
    const value = Number(raw);
    return Number.isFinite(value) && value >= min && value <= max ? value : NaN;
  };
  const amount = requiredNumber('amount', 1, timed ? 600 : 250);
  const kg = loaded ? requiredNumber('kg', 0, 999, false) : null;
  const rir = timed ? null : requiredNumber('rir', 0, 10, false);
  if (!Number.isInteger(amount) || Number.isNaN(kg) || (rir !== null && !Number.isInteger(rir))) return null;
  return { kg, reps: timed ? null : amount, seconds: timed ? amount : null, rir,
    technique: fields.get('technique') === 'yes' && fields.get('pain') !== 'yes',
    pain: fields.get('pain') === 'yes' };
}

export function volume(sets) {
  return sets.reduce((sum, set) => Number.isFinite(set.kg) && Number.isInteger(set.reps)
    ? sum + set.kg * set.reps : sum, 0);
}

export function increaseCandidate(exposures, prescription) {
  if (exposures.length < 2) return null;
  const [current, previous] = exposures;
  const kg = current.sets[0]?.kg;
  if (!(kg > 0) || (current.date && current.date === previous.date)) return null;
  const eligible = [current, previous].every(exposure => {
    return exposure.recovered === true && exposure.planned === prescription.sets &&
      exposure.sets.length >= prescription.sets && exposure.sets.every(set =>
        set.kg === kg && set.reps >= prescription.max && set.rir >= Math.max(2, prescription.rir || 0) &&
        set.technique && set.pain !== true);
  });
  return eligible ? kg : null;
}

export function adherence(weeks, sessions, through, from = '') {
  const planned = Object.entries(weeks).flatMap(([week, plan]) =>
    plan.map(session => ({ key: sessionKey(week, session), date: offsetDate(week, session.day) }))
  ).filter(item => item.date >= from && item.date <= through).sort((a, b) => a.date.localeCompare(b.date));
  let completed = 0;
  let streak = 0;
  let best = 0;
  for (const item of planned) {
    const session = sessions[item.key];
    if (session?.completedAt && session.programComplete !== false) {
      completed++;
      streak++;
      best = Math.max(streak, best);
    } else if (item.date < through) {
      streak = 0;
    }
  }
  return { planned: planned.length, completed, streak, best };
}
