import { createProgram } from './program.mjs';
import { increaseCandidate, localDate, offsetDate, sessionKey } from './store.mjs';

// The first plan starts on eligible days left in the current calendar week.
export function initialWeek(profile, week, today) {
  return createProgram({ ...profile, days: profile.days.filter(day => offsetDate(week, day) >= today) });
}

export function weekResults(week, plan, sessions, asOf) {
  const dates = new Set();
  const painful = new Set();
  const logs = [];
  let completed = 0;
  let expected = 0;
  let closed = true;
  for (const item of plan) {
    const date = offsetDate(week, item.day);
    const log = sessions[sessionKey(week, item)];
    const trained = log && Object.values(log.sets).some(sets => sets.length);
    if (date >= asOf && !log?.completedAt) closed = false;
    if (date < asOf || log?.completedAt) expected++;
    if (!trained) continue;
    logs.push(log);
    Object.entries(log.sets).forEach(([id, sets]) => {
      if (sets.some(set => set.pain === true)) painful.add(id);
    });
    if (log.programComplete) completed++;
    const firstSet = Object.values(log.sets).flat().map(set => set.at).filter(Boolean).sort()[0];
    const actual = new Date(firstSet || log.startedAt || log.completedAt);
    if (!Number.isNaN(actual.getTime())) dates.add(localDate(actual));
  }
  const accountDays = [...dates].map(date => (new Date(date + 'T12:00:00').getDay() + 6) % 7);
  return { expected, completed, attended: dates.size, accountDays, painful: [...painful], closed,
    quality: logs.length > 0 && logs.every(log => log.recovered === true &&
      Object.values(log.sets).flat().every(set => set.technique === true)),
    difficulty: logs.some(log => log.recovered === false || Object.values(log.sets).flat().some(set =>
      set.pain === true || set.technique === false || (Number.isInteger(set.rir) && set.rir < 1))),
  };
}

export function weeklyProposal(profile, target, weeks, sessions, asOf, answers) {
  const last = offsetDate(target, -7);
  const older = offsetDate(last, -7);
  const previous = weeks[last] || [];
  const olderPlan = weeks[older] || [];
  const result = weekResults(last, previous, sessions, asOf);
  const prior = weekResults(older, olderPlan, sessions, asOf);
  const safeProfile = { ...profile, avoid: [...(profile.avoid || []), ...result.painful] };
  const base = createProgram(safeProfile);
  if (answers?.pain && !result.painful.length) {
    return { plan: [], result, reason: 'Excluye en Perfil el movimiento que causó dolor antes de confirmar un plan.' };
  }
  const fatigued = result.difficulty || answers?.recovered === false || answers?.technique === false;
  const settled = result.closed && result.expected > 0 && !(profile.firstWeek === last && profile.createdOn > last);
  let limit = base.length;
  let reason = 'Este plan usa tus días disponibles. La propuesta se ajustará cuando haya resultados de la semana anterior.';
  if (settled) {
    const managed = result.attended >= result.expected;
    const canRestore = result.completed === result.expected && result.quality &&
      prior.closed && prior.expected > 0 && prior.completed === prior.expected && prior.quality;
    limit = managed ? Math.min(base.length, previous.length + Number(canRestore)) :
      Math.max(1, Math.min(base.length, result.attended));
    reason = managed ? 'El plan mantiene una frecuencia acorde con tus sesiones registradas.' :
      `Entrenaste ${result.attended} de ${result.expected} días previstos. La propuesta ajusta la frecuencia a tu asistencia.`;
    if (limit > previous.length) reason = 'Completaste dos semanas con buena técnica y recuperación. La propuesta recupera un día dentro de tu disponibilidad.';
    if (!result.attended) reason = 'Como la semana anterior quedó sin entrenamientos registrados, la propuesta empieza con una sesión para retomar.';
  }
  if (result.painful.length) reason += ' La propuesta omite los ejercicios en los que registraste dolor.';
  const plan = createProgram(safeProfile, { limit, preferred: result.accountDays });
  if (!fatigued) return { plan, result, reason };
  return {
    plan: plan.map(session => ({ ...session, exercises: session.exercises.map(item => ({
      ...item, sets: Math.max(1, item.sets - 1), rir: item.rir === null ? null : Math.max(4, item.rir),
    })) })),
    result,
    reason: reason + ' La propuesta baja la exigencia y deja más repeticiones en reserva para facilitar la recuperación.',
  };
}

export function weightAdvice(history, prescription, increment) {
  const recent = history[0];
  const last = history.flatMap(log => [...log.sets].reverse()).find(set => Number.isFinite(set.kg));
  if (!last) return null;
  if (recent.sets.some(set => set.pain === true)) {
    return { kind: 'pain', lastKg: last.kg };
  }
  const eligibleKg = increaseCandidate(history, prescription);
  const hasSafeStep = Number.isFinite(increment) && increment > 0 && increment <= eligibleKg * 0.1 &&
    eligibleKg + increment <= 999;
  if (eligibleKg !== null && hasSafeStep) {
    return { kind: 'increase', kg: Math.round((eligibleKg + increment) * 100) / 100, lastKg: eligibleKg };
  }
  if (recent.recovered === false || last.technique === false || last.reps < prescription.min ||
      (Number.isInteger(last.rir) && last.rir === 0)) {
    const lighter = history.flatMap(log => log.sets).find(set =>
      set.kg > 0 && set.kg < last.kg && set.technique === true &&
      set.reps >= prescription.min && set.rir >= 2);
    return lighter ? { kind: 'reduce', kg: lighter.kg, lastKg: last.kg } :
      { kind: 'caution', lastKg: last.kg };
  }
  const kind = eligibleKg === null ? 'hold' : increment > 0 ? 'large-step' : 'ready';
  return { kind, kg: last.kg, lastKg: last.kg };
}
