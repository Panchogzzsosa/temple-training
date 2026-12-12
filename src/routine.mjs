import { exercises } from './program.mjs';
import { offsetDate } from './store.mjs';

// Variants share technique and video with their base exercise but keep their own
// load history, so a light activation set never drives the working-weight advice.
function variant(id, base, label) {
  exercises[id] = { ...exercises[base], name: `${exercises[base].name} (${label})`, base };
}
variant('lateral-raise-activation', 'lateral-raise', 'activación');
variant('lateral-raise-circuit', 'lateral-raise', 'circuito');

const range = (min, max) => (min === max ? `${min}` : `${min}–${max}`);
function entry(id, sets, min, max, { rest = 75, scheme, notes = '', side = '' } = {}) {
  const unit = exercises[id].unit === 'seconds' ? ' s' : '';
  return { id, sets, min, max, rest, rir: null, notes,
    scheme: scheme || `${sets} × ${range(min, max)}${unit}${side ? ` ${side}` : ''}` };
}

const abs = [
  entry('russian-twist', 3, 20, 20, { rest: 15, notes: 'Circuito de abdomen: haz los siete ejercicios seguidos y descansa al terminar la vuelta.' }),
  entry('bicycle-crunch', 3, 20, 20, { rest: 15 }),
  entry('side-plank-crunch', 3, 10, 10, { rest: 15, side: 'por lado' }),
  entry('side-plank', 3, 20, 30, { rest: 15, side: 'por lado' }),
  entry('air-bicycle', 3, 20, 20, { rest: 15 }),
  entry('alternate-leg-raise', 3, 20, 20, { rest: 15 }),
  entry('leg-raise', 3, 12, 12, { rest: 60 }),
];

const upperWarmup = ['Camina o pedalea suave unos minutos.', 'Mueve hombros y escápulas en círculos amplios.', 'El primer ejercicio es de activación: empieza con poco peso y sube poco a poco.'];
const lowerWarmup = ['Camina o pedalea suave unos minutos.', 'Mueve cadera, rodillas y tobillos en un rango cómodo.', 'El primer ejercicio es de activación: empieza con poco peso y sube poco a poco.'];
const cooldown = ['Camina lento hasta que la respiración vuelva a la normalidad.', 'Estira suave los músculos trabajados de 15 a 20 segundos, sin rebotes.'];

export const templates = {
  'chest-shoulders': {
    title: 'Pecho y hombro', kind: 'upper', warmup: upperWarmup, cooldown,
    exercises: [
      entry('cable-crossover', 4, 15, 15, { rest: 45, notes: 'Activación: empieza con poco peso y ve subiendo de poco.' }),
      entry('cable-fly-high-low', 4, 8, 15, { scheme: '1 × 15 · 1 × 12 · 2 × 8–10', notes: 'Sube el peso cada serie. Mantén buena técnica.' }),
      entry('decline-press', 4, 10, 12, { rest: 90, scheme: '4 × 12 con descenso de peso', notes: 'Haz 10 reps con 30 kg por lado, baja a 20 kg y haz 10, baja a 10 kg y haz 10. Termina con lagartijas al fallo.' }),
      entry('push-up', 4, 5, 40, { scheme: '4 × al fallo', notes: 'Justo después del press inferior, sin descanso.' }),
      entry('front-raise', 4, 15, 15, { rest: 10, notes: 'Circuito de pie con las mismas mancuernas: frontales, laterales y posteriores seguidos.' }),
      entry('lateral-raise', 4, 15, 15, { rest: 10 }),
      entry('rear-delt-raise', 4, 15, 15),
      entry('seated-lateral-raise', 4, 15, 15, { rest: 15, notes: 'Biserie con deltoides posterior. Empieza con un peso estable y súbelo cada vuelta. En la última serie haz drop sets bajando el peso.' }),
      entry('seated-rear-delt', 4, 15, 15),
      ...abs,
    ],
  },
  legs: {
    title: 'Pierna completa', kind: 'lower', warmup: lowerWarmup, cooldown,
    exercises: [
      entry('leg-extension', 3, 15, 15, { rest: 45, notes: 'Activación: empieza con poco peso y ve subiendo de poco.' }),
      entry('goblet-squat', 6, 12, 20, { rest: 15, scheme: '1 × 20 · 1 × 15 · 4 × 12', notes: 'Pon un disco de 45 lb debajo de los talones y sostén la mancuerna a la altura del pecho. Biserie con aductores.' }),
      entry('hip-adduction', 6, 12, 20, { scheme: '1 × 20 · 1 × 15 · 4 × 12' }),
      entry('lying-leg-curl', 4, 15, 15, { rest: 90, notes: 'Todo sin parar: 5 reps bajando lento y subiendo rápido, 5 bajando rápido y subiendo lento, 5 seguidas. Baja el peso y haz 15 seguidas.' }),
      entry('leg-press', 4, 15, 15, { rest: 15, notes: 'Sube el peso cada vuelta. Biserie con extensión a una pierna.' }),
      entry('single-leg-extension', 4, 12, 12, { side: 'por pierna', notes: 'Usa un peso con el que saques 12 reps con cada pierna.' }),
      entry('bulgarian-split-squat', 4, 10, 10, { rest: 15, side: 'por pierna', notes: 'Sin peso. Combinado con desplantes y pantorrilla.' }),
      entry('smith-lunge', 4, 10, 10, { rest: 15, side: 'por pierna', notes: 'Poco peso.' }),
      entry('leg-press-calf', 4, 15, 15),
      ...abs,
    ],
  },
  'back-biceps': {
    title: 'Espalda y bíceps', kind: 'upper', warmup: upperWarmup, cooldown,
    exercises: [
      entry('straight-arm-pulldown', 2, 50, 50, { rest: 45, notes: 'Activación: empieza con poco peso y ve subiendo de poco.' }),
      entry('pull-up', 2, 10, 10, { rest: 60 }),
      entry('barbell-row', 4, 12, 12, { rest: 15, notes: 'Agarre abierto, tradicional. Biserie con jalón supino.' }),
      entry('supinated-pulldown', 4, 12, 12, { notes: 'Palmas viendo hacia ti y codos hacia el frente.' }),
      entry('machine-row', 3, 15, 15, { rest: 15, scheme: '2 × 15 + 1 drop set', notes: 'Biserie con jalón tradicional.' }),
      entry('lat-pulldown', 3, 15, 15, { scheme: '2 × 15 + 1 drop set', notes: 'Drop set: con el peso con el que terminas, llega al fallo, baja peso, fallo, baja peso, fallo y terminas.' }),
      entry('hammer-row', 4, 12, 15, { rest: 90, notes: 'Tres agarres seguidos: cerrado, medio y abierto. Descansa y repite con un peso estable.' }),
      entry('dumbbell-curl', 4, 15, 15, { rest: 15, notes: 'Biserie con martillos en cuerda. Sube el peso en cada vuelta.' }),
      entry('rope-hammer-curl', 4, 15, 15),
      entry('hammer-curl', 2, 30, 30, { notes: 'Las 30 reps seguidas.' }),
      ...abs,
    ],
  },
  'shoulders-traps': {
    title: 'Hombro y trapecio', kind: 'upper', warmup: upperWarmup, cooldown,
    exercises: [
      entry('lateral-raise-activation', 4, 15, 15, { rest: 45, notes: 'Activación: empieza con poco peso y ve subiendo de poco.' }),
      entry('front-raise', 4, 15, 15, { rest: 10, notes: 'Circuito de pie: frontales y laterales con las mismas mancuernas, posteriores en polea, seguidos.' }),
      entry('lateral-raise-circuit', 4, 15, 15, { rest: 10 }),
      entry('cable-rear-fly', 4, 15, 15),
      entry('machine-shoulder-press', 5, 12, 20, { rest: 90, scheme: '1 × 20 · 1 × 15 · 2 × 12 · 1 drop set', notes: 'En máquina o con mancuernas. Drop set: con el peso con el que terminas, llega al fallo, baja peso, fallo, baja peso, fallo y terminas.' }),
      entry('lateral-raise', 4, 10, 20, { rest: 15, scheme: '4 vueltas: 10 · 10 · 20', notes: '10 reps pesado pero controlado, 10 con menos peso, y 20 con menos peso: 10 completas y 10 parciales (de abajo a la mitad). Biserie con trapecio.' }),
      entry('dumbbell-shrug', 4, 12, 15),
      entry('cable-front-raise', 4, 10, 10, { side: 'por brazo', notes: 'En polea, dale la espalda a la polea. Con mancuerna, alterna brazos.' }),
      ...abs,
    ],
  },
  'chest-triceps': {
    title: 'Pecho y tríceps', kind: 'upper', warmup: upperWarmup, cooldown,
    exercises: [
      entry('cable-crossover', 4, 15, 15, { rest: 45, notes: 'Activación: empieza con poco peso y ve subiendo de poco.' }),
      entry('bench-press', 6, 8, 15, { rest: 120, scheme: '2 × 15 · 2 × 12 · 2 × 8–10', notes: 'Con barra o mancuernas. Sube el peso cada serie y mantén buena técnica.' }),
      entry('dumbbell-fly', 5, 12, 15, { rest: 15, scheme: '2 × 15 · 3 × 12', notes: 'Biserie con press superior. Cristos con peso liviano.' }),
      entry('incline-dumbbell-press', 5, 12, 15, { scheme: '2 × 15 · 3 × 12', notes: 'Press con peso pesado.' }),
      entry('decline-press', 4, 15, 15, { rest: 90, notes: 'Sube el asiento hasta arriba o 1–2 menos. Saca el pecho al final y contrae fuerte.' }),
      entry('triceps-rope-pushdown', 4, 15, 15, { rest: 10, notes: 'Triserie: tríceps con cuerda, rompecráneos y fondos. Si hay mucha gente, sepáralo en dos.' }),
      entry('skull-crusher', 4, 15, 15, { rest: 10 }),
      entry('machine-dip', 4, 15, 15, { notes: 'Agarre cerrado.' }),
      ...abs,
    ],
  },
};

// Monday-first weekly cycle. Null is the free Thursday.
export const cycle = ['chest-shoulders', 'legs', 'back-biceps', null, 'shoulders-traps', 'chest-triceps', 'legs'];
export const routineIds = new Set(Object.values(templates).flatMap(item => item.exercises.map(({ id }) => id)));

const days = (from, to) => Math.round((new Date(to + 'T12:00:00') - new Date(from + 'T12:00:00')) / 86_400_000);

// The cycle is anchored to the Monday in start; from is the first active date.
// Each skipped date pushes the rest of the cycle one day later, across weeks.
export function slotFor(routine, date) {
  if (!routine || date < (routine.from || routine.start) || routine.skips.includes(date)) return null;
  const shift = routine.skips.filter(skip => skip < date).length;
  return cycle[(((days(routine.start, date) - shift) % 7) + 7) % 7];
}

export function routineWeek(routine, week) {
  return cycle.flatMap((_, day) => {
    const slot = slotFor(routine, offsetDate(week, day));
    return slot ? [{ id: `${slot}-${day}`, day, minutes: null, ...structuredClone(templates[slot]) }] : [];
  });
}

// A day can be skipped when it holds a session, has not started yet and nothing
// later has been logged, so a shift never rewrites a session already recorded.
export function canSkip(routine, date, today, loggedDates) {
  return Boolean(slotFor(routine, date)) && date <= today && !loggedDates.some(logged => logged >= date);
}

export function skip(routine, date) {
  return { ...routine, skips: [...routine.skips, date].sort() };
}

export function canUndo(routine, loggedDates) {
  const last = routine?.skips.at(-1);
  return Boolean(last) && !loggedDates.some(logged => logged >= last);
}

export function undo(routine) {
  return { ...routine, skips: routine.skips.slice(0, -1) };
}

// Preview of the next sessions after a skip, for the confirmation dialog.
export function preview(routine, from, count = 4) {
  const items = [];
  for (let date = from; items.length < count; date = offsetDate(date, 1)) {
    const slot = slotFor(routine, date);
    items.push({ date, title: slot ? templates[slot].title : 'Descanso' });
  }
  return items;
}
