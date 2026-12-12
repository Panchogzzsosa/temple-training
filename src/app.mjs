import { exercises } from './program.mjs';
import { renderProfile, dayNames, equipment } from './profile.mjs';
import { renderWellness } from './wellness.mjs';
import { mountPhotos } from './photos.mjs';
import { mountNutrition } from './nutrition.mjs';
import { emptyState, loadState, saveState, localDate, monday, offsetDate, sessionKey, readSet,
  volume, adherence } from './store.mjs';
import { weightAdvice } from './training.mjs';
import { routineWeek, routineIds, canSkip, skip, canUndo, undo, preview, slotFor, templates } from './routine.mjs';

const main = document.querySelector('main');
const modal = document.querySelector('dialog');
const status = document.querySelector('#status');
const number = new Intl.NumberFormat('es-MX', { maximumFractionDigits: 2 }).format;
const dateLabel = new Intl.DateTimeFormat('es-MX', { day: 'numeric', month: 'short' });
const monthLabel = new Intl.DateTimeFormat('es-MX', { month: 'long', year: 'numeric' });
const weekLabel = week => dateLabel.format(new Date(week + 'T12:00:00'));
const icons = {
  bolt: '<path d="m14 2-9 12h6l-1 8 9-12h-6l1-8z"/>',
  calendar: '<rect x="4" y="6" width="16" height="15" rx="2"/><path d="M8 3v5m8-5v5M4 11h16"/>',
  chart: '<path d="M4 20h16M6 16v-4m6 4V8m6 8V4"/>',
  heart: '<path d="M20.8 8.6c0 4.1-8.8 9.4-8.8 9.4S3.2 12.7 3.2 8.6a4.3 4.3 0 0 1 8.8-.4 4.3 4.3 0 0 1 8.8.4Z"/>',
  user: '<circle cx="12" cy="8" r="3.5"/><path d="M5 21v-2a7 7 0 0 1 14 0v2"/>',
  play: '<path d="m9 5 11 7-11 7V5z"/>',
  weights: '<path d="m7 7 10 10M4 8l4-4m8 16 4-4M3 5l2-2m14 18 2-2"/>',
};
const icon = name => `<svg class="ui-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${icons[name]}</svg>`;
document.querySelectorAll('[data-nav-icon]').forEach(node => node.insertAdjacentHTML('afterbegin', icon(node.dataset.navIcon)));
let state;
let loadError = false;
try { state = loadState(); } catch { state = emptyState(); loadError = true; }
let selectedWeek = monday();
let selectedMonth = localDate().slice(0, 7);
let activeKey = null;
let selectedExercise = 0;
let editIndex = null;
let libraryQuery = '';
let timerEnd = 0;
let restStartedAt = 0;
let feedbackTimeout;
let currentPage;
let displayedDate = localDate();

function tell(message) {
  clearTimeout(feedbackTimeout);
  status.textContent = message;
  status.hidden = false;
  feedbackTimeout = setTimeout(() => { status.hidden = true; }, 4500);
}

function commit(change) {
  if (loadError) {
    tell('Temple no pudo abrir tus datos locales. La escritura se desactivó para protegerlos.');
    return false;
  }
  const next = structuredClone(state);
  change(next);
  try {
    if (JSON.stringify(loadState()) !== JSON.stringify(state)) {
      tell('Tus datos cambiaron en otra vista. Vuelve a abrir Temple antes de guardar.');
      return false;
    }
    saveState(next);
    state = next;
    return true;
  } catch {
    tell('El dispositivo no pudo guardar el cambio. Libera espacio e inténtalo de nuevo.');
    return false;
  }
}

function calendarAdherence() {
  const today = localDate();
  const weeks = { ...state.weeks };
  for (let week = state.routine.start; week <= monday(); week = offsetDate(week, 7)) weeks[week] = planFor(week);
  return adherence(weeks, state.sessions, today, state.profile?.createdOn);
}

// Weeks before the fixed routine keep the plan that was saved at the time.
function planFor(week) {
  if (state.routine && week >= state.routine.start) return routineWeek(state.routine, week);
  return state.weeks[week] || [];
}

function loggedDates() {
  return Object.entries(state.sessions).map(([key, log]) => offsetDate(key.slice(0, 10), log.plan.day));
}

function getUpcoming() {
  const today = localDate();
  for (let week = monday(); week <= offsetDate(monday(), 14); week = offsetDate(week, 7)) {
    const session = planFor(week).find(item => offsetDate(week, item.day) >= today &&
      !state.sessions[sessionKey(week, item)]?.completedAt);
    if (session) return { session, week };
  }
  return {};
}

function pageHeader(kicker, title, copy = '') {
  return `<header class="page-head"><p class="eyebrow">${kicker}</p><h1>${title}</h1>${copy ? `<p>${copy}</p>` : ''}</header>`;
}

function weekStrip(week, plan) {
  return `<div class="week-strip" aria-label="Calendario semanal">${dayNames.map((name, day) => {
    const item = plan.find(session => session.day === day);
    const date = offsetDate(week, day);
    const log = item && state.sessions[sessionKey(week, item)];
    const { label, tone, mark } = dayStatus(date, item, log);
    return `<div class="day-cell ${tone}" role="img" aria-label="${name} ${Number(date.slice(-2))}, ${label}" ${date === localDate() ? 'aria-current="date"' : ''}><span>${name.slice(0, 3)}</span><strong>${Number(date.slice(-2))}</strong><small aria-hidden="true">${mark}</small></div>`;
  }).join('')}</div>`;
}

function dayStatus(date, item, log) {
  if (state.routine?.skips.includes(date)) return { label: 'No fuiste, la rutina se recorrió', tone: 'is-rest', mark: '↷' };
  if (log?.programComplete) return { label: 'Sesión completa', tone: 'is-done', mark: '✓' };
  if (log) return { label: log.completedAt ? 'Sesión parcial' : 'En curso', tone: 'is-partial', mark: '◐' };
  if (item && date < localDate() && date >= (state.profile?.createdOn || state.routine?.start || '')) return { label: 'Sesión pendiente', tone: 'is-missed', mark: '×' };
  if (item && date >= localDate()) return { label: 'Sesión prevista', tone: 'is-planned', mark: '•' };
  return { label: item ? 'Sin registro' : 'Sin sesión', tone: 'is-rest', mark: '–' };
}

function ring(label, completed, total) {
  const percent = total ? Math.round(completed * 100 / total) : 0;
  return `<div class="completion-ring" data-ring="${percent}"><progress class="visually-hidden" max="100" value="${percent}" aria-label="${label}" aria-valuetext="${completed} de ${total}"></progress>
    <strong aria-hidden="true">${total ? percent + '%' : '—'}</strong></div>`;
}

function styleRings() {
  main.querySelectorAll('[data-ring]').forEach(node => node.style.setProperty('--value', node.dataset.ring + '%'));
}

function sessionList(week, plan) {
  return `<div class="session-list">${plan.map(session => {
    const log = state.sessions[sessionKey(week, session)];
    return `<article class="session-row"><div><span class="eyebrow">${dayNames[session.day]} · ${weekLabel(offsetDate(week, session.day))}</span><h3>${session.title}</h3><p>${session.exercises.length} ejercicios${session.minutes ? ` · ${session.minutes} min` : ''}</p></div>
      <div class="actions">${!log && canSkip(state.routine, offsetDate(week, session.day), localDate(), loggedDates()) ? `<button type="button" class="secondary" data-action="skip" data-id="${offsetDate(week, session.day)}">No fui · recorrer</button>` : ''}
      <button type="button" class="secondary" data-action="open" data-id="${session.id}" data-week="${week}">${log?.completedAt ? 'Ver sesión' : log ? 'Continuar' : 'Abrir sesión'} <span aria-hidden="true">↗</span></button></div></article>`;
  }).join('')}</div>`;
}

const dateName = value => `${dayNames[(new Date(value + 'T12:00:00').getDay() + 6) % 7]} ${weekLabel(value)}`;

function skipDay(date) {
  if (!canSkip(state.routine, date, localDate(), loggedDates())) return;
  const title = templates[slotFor(state.routine, date)].title;
  const moved = preview(skip(state.routine, date), offsetDate(date, 1));
  modal.innerHTML = `<div class="line"><h2 id="detail-title">¿No fuiste el ${dateName(date).toLowerCase()}?</h2><form method="dialog"><button class="secondary small" aria-label="Cerrar">✕</button></form></div>
    <p>${title} pasa al día siguiente y el resto de la rutina se recorre un día, también hacia la próxima semana.</p>
    <ul>${moved.map(item => `<li>${dateName(item.date)} · ${item.title}</li>`).join('')}</ul>
    <div class="actions"><button class="primary" type="button" id="confirm-skip">Recorrer rutina</button><form method="dialog"><button class="secondary">Cancelar</button></form></div>`;
  modal.showModal();
  modal.querySelector('#confirm-skip').addEventListener('click', () => {
    if (!canSkip(state.routine, date, localDate(), loggedDates())) return;
    if (!commit(next => { next.routine = skip(next.routine, date); })) return;
    modal.close();
    render();
    tell(`Rutina recorrida. ${title} queda para el ${dateName(offsetDate(date, 1)).toLowerCase()}.`);
  });
}

function undoSkip() {
  if (!canUndo(state.routine, loggedDates())) return;
  if (!commit(next => { next.routine = undo(next.routine); })) return;
  render();
  tell('Se deshizo el último recorrido.');
}

function renderHome() {
  const draft = Object.entries(state.sessions).filter(([, item]) => !item.completedAt).sort((a, b) => b[1].startedAt.localeCompare(a[1].startedAt))[0];
  const { session, week } = getUpcoming();
  const current = monday();
  const plan = planFor(current);
  const completed = plan.filter(item => state.sessions[sessionKey(current, item)]?.programComplete).length;
  const stats = calendarAdherence();
  const today = localDate();
  const todaySession = session && offsetDate(week, session.day) === today;
  const missed = plan.find(item => offsetDate(current, item.day) < today && canSkip(state.routine, offsetDate(current, item.day), today, loggedDates()));
  const skippable = todaySession && canSkip(state.routine, today, today, loggedDates());
  const dayText = new Intl.DateTimeFormat('es-MX', { weekday: 'long', day: 'numeric', month: 'long' }).format(new Date(today + 'T12:00:00'));
  main.innerHTML = `<header class="page-head home-head"><div><p class="eyebrow">${dayText}</p><h1>Hoy</h1></div>
    <a href="#progreso" class="streak-chip" aria-label="${stats.streak} sesiones en racha, ver progreso">${icon('bolt')} <strong>${stats.streak}</strong> Racha</a></header>
    <div class="dashboard">
      <section class="sheet dashboard-week"><div class="line"><h2>Tu semana</h2><a class="quiet-link" href="#plan">Ver plan <span aria-hidden="true">↗</span></a></div>
        ${weekStrip(current, plan)}</section>
      <section class="hero">
        <div class="hero-content"><p class="eyebrow">${draft ? 'En curso' : todaySession ? 'Entrenamiento de hoy' : 'Próxima sesión'}</p>
        <h2>${draft ? draft[1].plan.title : session ? session.title : 'Día libre'}</h2>
        <p>${draft ? 'Continúa donde te quedaste.' : session ? `${dayNames[session.day]}, ${weekLabel(offsetDate(week, session.day))} · ${session.exercises.length} ejercicios` : ''}</p></div>
        ${ring('Avance del plan semanal', completed, plan.length)}
        <div class="actions">${draft ? `<button class="primary" data-action="resume" data-id="${draft[0]}">Continuar sesión <span aria-hidden="true">→</span></button>` :
        session ? `<button class="primary" data-action="open" data-id="${session.id}" data-week="${week}">Ver entrenamiento <span aria-hidden="true">→</span></button>` : ''}
        ${!draft && skippable ? `<button class="secondary" type="button" data-action="skip" data-id="${today}">No fui hoy · recorrer</button>` : ''}</div>
      </section>
      <aside class="sheet side"><h2>Resumen semanal</h2>
        <dl class="stat-pair"><div><dt>Sesiones completas</dt><dd>${completed}<small> / ${plan.length}</small></dd></div><div><dt>Mejor racha</dt><dd>${stats.best}<small> sesiones</small></dd></div></dl>
        ${missed ? `<p>No registraste ${missed.title.toLowerCase()} del ${dayNames[missed.day].toLowerCase()}. Puedes recorrer la rutina para no perderla.</p>
          <button class="secondary" type="button" data-action="skip" data-id="${offsetDate(current, missed.day)}">Recorrer desde el ${dayNames[missed.day].toLowerCase()}</button>` : ''}
        <button class="secondary" type="button" data-action="next-plan">Ver próxima semana</button>
        <a class="quiet-link" href="#progreso">Ver progreso <span aria-hidden="true">↗</span></a></aside>
    </div>`;
  styleRings();
}

function renderPlan() {
  const plan = planFor(selectedWeek);
  const undoable = canUndo(state.routine, loggedDates());
  main.innerHTML = pageHeader('Calendario', 'Mi plan', 'Tu rutina fija con jueves libre. Si un día no vas, recorre la rutina y nada se pierde.') +
    `<section class="sheet"><div class="line"><h2>Semana del ${weekLabel(selectedWeek)}</h2><div class="actions">
      <button class="secondary small" data-action="week" data-id="-7" aria-label="Semana anterior">←</button>
      <button class="secondary small" data-action="week" data-id="7" aria-label="Semana siguiente">→</button></div></div>
      ${weekStrip(selectedWeek, plan)}${plan.length ? sessionList(selectedWeek, plan) : '<p class="muted">No hay sesiones guardadas para esta semana.</p>'}
      ${undoable ? `<p class="muted">Último recorrido: ${dateName(state.routine.skips.at(-1)).toLowerCase()}. <button type="button" class="secondary small" data-action="undo-skip">Deshacer</button></p>` : ''}</section>
    <section class="sheet"><div class="line"><h2>Biblioteca de ejercicios</h2></div>
      <search><label class="field" for="library-search">Buscar por ejercicio, músculo o equipo</label><input id="library-search" type="search" autocomplete="off"></search>
      <div id="library-results" class="library"></div></section>`;
  const search = main.querySelector('#library-search');
  search.value = libraryQuery;
  search.addEventListener('input', () => { libraryQuery = search.value; renderLibrary(); });
  renderLibrary();
}

function renderLibrary() {
  const normalize = value => value.normalize('NFD').replace(/\p{Diacritic}/gu, '').toLowerCase();
  const query = normalize(libraryQuery.trim());
  const matches = Object.entries(exercises).filter(([id, item]) => routineIds.has(id) && !item.base &&
    normalize([item.name, item.group, equipment[item.equipment]].join(' ')).includes(query));
  main.querySelector('#library-results').innerHTML = matches.map(([id, item]) =>
    `<button type="button" class="library-item" data-action="detail" data-id="${id}"><span class="library-icon">${icon(item.video ? 'play' : 'weights')}</span><span><strong>${item.name}</strong><small>${item.group} · ${equipment[item.equipment]}</small></span><span aria-hidden="true">›</span></button>`).join('') ||
    '<p class="muted">No encontramos ejercicios con esa búsqueda.</p>';
}

const setSummary = set => set.seconds !== null ? `${set.seconds} s` :
  `${set.kg !== null ? `${number(set.kg)} kg × ` : ''}${set.reps} reps`;

function renderProgress() {
  const sessions = Object.values(state.sessions).filter(item => item.completedAt).sort((a, b) => b.completedAt.localeCompare(a.completedAt));
  const stats = calendarAdherence();
  const sets = sessions.flatMap(item => Object.values(item.sets).flat());
  main.innerHTML = pageHeader('Entrenamiento', 'Progreso') +
    `<dl class="metrics"><div><dt>Sesiones completas</dt><dd>${sessions.filter(item => item.programComplete).length}</dd></div>
      <div><dt>Volumen (kg × reps)</dt><dd>${number(volume(sets))}</dd></div>
      <div><dt>Mejor racha</dt><dd>${stats.best}</dd></div>
      <div><dt>Cumplimiento hasta hoy</dt><dd>${stats.planned ? `${Math.round(stats.completed / stats.planned * 100)}%` : '—'}</dd></div></dl>
      <div class="progress-panels">${renderVolumeChart(sessions)}${renderMonth()}</div>
      <section class="sheet"><h2>Historial</h2>${sessions.length ? sessions.map(item =>
        `<details><summary>${weekLabel(localDate(new Date(item.completedAt)))} · ${item.plan.title}${item.programComplete ? '' : ' · Parcial'}</summary>
        <p>${number(volume(Object.values(item.sets).flat()))} kg × reps</p>
        <ul>${Object.entries(item.sets).map(([id, logged]) => `<li>${exercises[id].name} · ${logged.map(setSummary).join(' / ')}</li>`).join('')}</ul></details>`).join('') :
        '<p class="muted">Finaliza tu primer entrenamiento para ver tus series y cargas aquí.</p>'}</section>
      ${renderTrends(sessions)}
      <section class="sheet"><h2>Asistente de entrenamiento</h2><p>Consulta tu plan y tus propios registros.</p>
        <div class="actions"><button class="secondary" data-action="coach" data-id="today">¿Qué sigue?</button>
        <button class="secondary" data-action="coach" data-id="month">¿Cuánto entrené este mes?</button>
        <button class="secondary" data-action="coach" data-id="adherence">¿Cómo va mi constancia?</button></div>
        <p id="coach-answer" role="status"></p></section>`;
}

function renderVolumeChart(sessions) {
  const days = Array.from({ length: 7 }, (_, index) => offsetDate(localDate(), index - 6));
  const totals = days.map(day => sessions.reduce((sum, session) => localDate(new Date(session.completedAt)) === day
    ? sum + volume(Object.values(session.sets).flat()) : sum, 0));
  const high = Math.max(...totals);
  const dayFormat = new Intl.DateTimeFormat('es-MX', { weekday: 'short' });
  return `<section class="sheet volume-chart"><div class="line"><h2>Volumen reciente</h2><span class="soft-label">Últimos 7 días</span></div>
    <p class="chart-total">${number(totals.reduce((sum, value) => sum + value, 0))} <small>kg × reps</small></p>
    <ol class="chart-bars" aria-label="Volumen por día">${days.map((day, index) => `<li aria-label="${weekLabel(day)}, ${number(totals[index])} kg por repeticiones">
      <div class="bar-track" aria-hidden="true"><span data-bar="${high ? totals[index] / high * 100 : 0}"></span></div>
      <small>${dayFormat.format(new Date(day + 'T12:00:00')).replace('.', '')}</small></li>`).join('')}</ol>
    ${high ? '' : '<p class="muted">Tus series con carga aparecerán aquí al finalizar una sesión.</p>'}</section>`;
}

function renderMonth() {
  const first = selectedMonth + '-01';
  const date = new Date(first + 'T12:00:00');
  const start = (date.getDay() + 6) % 7;
  const last = new Date(date.getFullYear(), date.getMonth() + 1, 0).getDate();
  const days = Array.from({ length: last }, (_, index) => offsetDate(first, index));
  return `<section class="sheet month-card"><div class="line"><div><p class="eyebrow">Constancia</p><h2>${monthLabel.format(date)}</h2></div>
    <div class="actions"><button class="secondary small" data-action="month" data-id="-1" aria-label="Mes anterior">‹</button><button class="secondary small" data-action="month" data-id="1" aria-label="Mes siguiente">›</button></div></div>
    <div class="month-grid">${dayNames.map(name => `<span class="month-weekday">${name.slice(0, 3)}</span>`).join('')}
    ${'<span aria-hidden="true"></span>'.repeat(start)}${days.map((day, index) => {
      const week = monday(new Date(day + 'T12:00:00'));
      const item = planFor(week).find(session => offsetDate(week, session.day) === day);
      const log = item && state.sessions[sessionKey(week, item)];
      const { label, tone, mark } = dayStatus(day, item, log);
      return `<div class="month-day ${tone}" role="img" aria-label="${weekLabel(day)}, ${label}" ${day === localDate() ? 'aria-current="date"' : ''}>
        <strong>${index + 1}</strong><small aria-hidden="true">${mark}</small></div>`;
    }).join('')}</div>
    <ul class="calendar-legend"><li class="is-done">Completa</li><li class="is-partial">Parcial o en curso</li><li class="is-missed">Pendiente</li><li class="is-planned">Prevista</li></ul></section>`;
}

function answerCoach(question) {
  const { session, week } = getUpcoming();
  const thisMonth = localDate().slice(0, 7);
  const logs = Object.values(state.sessions).filter(item => item.completedAt &&
    localDate(new Date(item.completedAt)).startsWith(thisMonth));
  const stats = calendarAdherence();
  const answers = {
    today: session ? `Tu próxima sesión pendiente es ${session.title}, prevista para el ${weekLabel(offsetDate(week, session.day))}.` :
      'No hay sesiones próximas.',
    month: `Este mes finalizaste ${logs.length} sesiones, ${logs.filter(item => item.programComplete).length} de ellas completas. Registraste ${logs.flatMap(item => Object.values(item.sets).flat()).length} series.`,
    adherence: stats.planned ? `Completaste ${stats.completed} de ${stats.planned} sesiones programadas hasta hoy. Tu racha actual es de ${stats.streak} sesiones.` :
      'Aún no hay sesiones programadas hasta hoy.',
  };
  main.querySelector('#coach-answer').textContent = answers[question] || '';
}

function renderTrends(sessions) {
  const rows = Object.entries(exercises).map(([id, item]) => {
    const points = [...sessions].reverse().flatMap(log => {
      const weights = (log.sets[id] || []).map(set => set.kg).filter(Number.isFinite);
      return weights.length ? [{ weight: Math.max(...weights), date: localDate(new Date(log.completedAt)) }] : [];
    });
    if (!points.length) return '';
    const best = Math.max(...points.map(point => point.weight));
    return `<details><summary>${item.name} · Récord ${number(best)} kg</summary><ul class="trend">${points.map(point =>
      `<li><span>${weekLabel(point.date)}</span><meter min="0" max="${best || 1}" value="${point.weight}" aria-label="Carga máxima"></meter><strong>${number(point.weight)} kg</strong></li>`).join('')}</ul></details>`;
  }).join('');
  return rows ? `<section class="sheet"><h2>Carga por ejercicio</h2>${rows}</section>` : '';
}

function openSession(week, id) {
  const session = planFor(week).find(item => item.id === id);
  if (!session) return;
  const key = sessionKey(week, session);
  if (state.sessions[key]) return showSession(key);
  const suggested = session.exercises.flatMap(item => {
    const exercise = exercises[item.id];
    if (exercise.equipment === 'bodyweight' || exercise.unit === 'seconds') return [];
    const advice = weightAdvice(exposures(item.id, key), item, state.loadSteps?.[item.id]);
    if (!advice) return [];
    const summary = advice.kg !== undefined ? `${number(advice.kg)} kg` :
      advice.kind === 'pain' ? 'Revisar alternativa' : 'Probar una carga más ligera';
    return [{ name: exercise.name, summary }];
  });
  main.innerHTML = pageHeader(dayNames[session.day], session.title, 'Prepara los movimientos del día antes de registrar la primera serie.') +
    `<section class="sheet"><h2>Calentamiento</h2><ol>${session.warmup.map(item => `<li>${item}</li>`).join('')}</ol>
      <div class="actions"><button class="primary" data-action="begin" data-week="${week}" data-id="${id}">Iniciar sesión</button><a class="secondary" href="#plan">Volver al plan</a></div></section>
      ${suggested.length ? `<section class="sheet"><h2>Cargas sugeridas</h2><dl class="load-preview">${suggested.map(item =>
        `<div><dt>${item.name}</dt><dd>${item.summary}</dd></div>`).join('')}</dl></section>` : ''}`;
  main.focus();
}

function beginSession(week, id) {
  const plan = planFor(week);
  const session = plan.find(item => item.id === id);
  if (!session) return;
  const key = sessionKey(week, session);
  if (!state.sessions[key] && !commit(next => {
    next.sessions[key] = { plan: session, startedAt: new Date().toISOString(), sets: {}, recovered: null };
  })) return;
  showSession(key);
}

function showSession(key) {
  activeKey = key;
  selectedExercise = 0;
  editIndex = null;
  timerEnd = 0;
  restStartedAt = 0;
  renderWorkout();
  main.focus();
}

function exposures(id, key) {
  return Object.entries(state.sessions)
    .filter(([other, log]) => other !== key && log.completedAt && log.sets[id]?.length)
    .map(([, log]) => log).sort((a, b) => b.completedAt.localeCompare(a.completedAt))
    .map(log => ({ sets: log.sets[id], recovered: log.recovered,
      date: localDate(new Date(log.sets[id][0].at || log.startedAt || log.completedAt)),
      planned: log.plan.exercises.find(item => item.id === id)?.sets }));
}

function loadHint(advice) {
  if (!advice) return '';
  const text = {
    increase: 'Alcanzaste el máximo en dos sesiones con buena técnica y margen. Considera el salto si te sientes recuperado.',
    reduce: 'La carga reciente fue exigente. Esta carga menor ya te permitió completar el rango con buena técnica.',
    ready: 'Cumpliste el rango en dos sesiones. Indica el salto disponible en tu equipo para calcular el siguiente peso.',
    'large-step': 'El salto disponible es grande para esta carga. Conserva el peso mientras encuentras un incremento más pequeño.',
    hold: 'Es tu última carga registrada. Úsala como referencia y conserva margen durante la serie.',
    caution: 'Tu última carga fue exigente. Prueba una carga más ligera que te permita controlar el movimiento.',
    pain: 'Registraste dolor en este ejercicio. Omite el movimiento y revisa las alternativas de tu plan.',
  }[advice.kind];
  return `<div class="load-hint"><p><strong>${advice.kg !== undefined ? `Carga sugerida · ${number(advice.kg)} kg` :
    `Última carga registrada · ${number(advice.lastKg)} kg`}</strong></p><p>${text}</p><div class="actions">
    ${advice.kg !== undefined ? `<button type="button" class="secondary" data-action="use-weight" data-id="${advice.kg}">Usar ${number(advice.kg)} kg</button>` : ''}
    ${['ready', 'large-step', 'increase', 'hold'].includes(advice.kind) ? '<button type="button" class="secondary" data-action="load-step">Configurar salto</button>' : ''}
  </div></div>`;
}

function configureLoadStep() {
  const id = state.sessions[activeKey].plan.exercises[selectedExercise].id;
  modal.innerHTML = `<div class="line"><h2 id="detail-title">Salto de carga</h2><form method="dialog"><button class="secondary small" aria-label="Cerrar">✕</button></form></div>
    <p>Indica cuántos kilos hay entre dos cargas consecutivas del equipo que usas para ${exercises[id].name.toLowerCase()}.</p>
    <form id="load-step-form" aria-labelledby="detail-title"><label class="field">Incremento disponible (kg)
      <input type="number" name="step" inputmode="decimal" min="0.01" max="100" step="0.01" value="${state.loadSteps?.[id] ?? ''}" required></label>
    <button type="submit" class="primary">Guardar salto</button></form>`;
  modal.showModal();
  modal.querySelector('#load-step-form').addEventListener('submit', event => {
    event.preventDefault();
    const increment = event.currentTarget.elements.step.valueAsNumber;
    if (!(increment >= .01 && increment <= 100)) return;
    if (!commit(next => { (next.loadSteps ??= {})[id] = increment; })) return;
    modal.close();
    renderWorkout();
    main.querySelector('.load-hint button')?.focus();
    tell('Salto guardado.');
  });
}

function renderWorkout() {
  const tabScroll = main.querySelector('.exercise-tabs')?.scrollLeft || 0;
  const log = state.sessions[activeKey];
  if (!log) return;
  const item = log.plan.exercises[selectedExercise];
  const exercise = exercises[item.id];
  const sets = log.sets[item.id] || [];
  const latest = sets.at(-1);
  const previous = exposures(item.id, activeKey);
  const edit = sets[editIndex];
  const total = log.plan.exercises.reduce((sum, entry) => sum + entry.sets, 0);
  const logged = log.plan.exercises.reduce((sum, entry) => sum + Math.min(entry.sets, log.sets[entry.id]?.length || 0), 0);
  const timed = exercise.unit === 'seconds';
  const loaded = exercise.equipment !== 'bodyweight' && !timed;
  const advice = loaded ? weightAdvice(previous, item, state.loadSteps?.[item.id]) : null;
  main.innerHTML = pageHeader(log.completedAt ? (log.programComplete ? 'Sesión completa' : 'Sesión parcial') : 'Entrenamiento en curso', log.plan.title) +
    `<div class="workout-grid"><aside class="sheet workout-nav"><h2>Ejercicios</h2><progress max="${total}" value="${logged}" aria-label="Series de la sesión"></progress>
      <p class="muted">${logged} de ${total} series previstas</p>
      <div class="exercise-tabs">${log.plan.exercises.map((entry, index) => `<button type="button" data-action="exercise" data-id="${index}" aria-pressed="${index === selectedExercise}"><span>${exercises[entry.id].name}</span><small>${log.sets[entry.id]?.length || 0}/${entry.sets}</small></button>`).join('')}</div></aside>
    <section class="sheet work-area"><p class="eyebrow">${exercise.group}</p><h2>${exercise.name}</h2>
      <p>${item.scheme || `${item.sets} series · ${item.min}–${item.max} ${timed ? 's' : 'reps'}`} · ${item.rest} s de descanso${item.rir === null || item.rir === undefined ? '' : ` · RIR ${item.rir}`}</p>
      ${item.notes ? `<p class="muted">${item.notes}</p>` : ''}
      <button type="button" class="secondary" data-action="detail" data-id="${item.id}">Ver técnica y video</button>
      ${!log.completedAt && !edit && !sets.length ? loadHint(advice) : ''}
      ${log.completedAt && !edit ? '' : `<div id="rest" class="rest" hidden><span>Descanso <strong role="timer"></strong></span>
        <button class="secondary small" data-action="rest" data-id="-15" aria-label="Restar 15 segundos">−15</button>
        <button class="secondary small" data-action="rest" data-id="15" aria-label="Sumar 15 segundos">+15</button>
        <button class="secondary small" data-action="stop-rest">Omitir</button></div>
        <form id="set-form" aria-labelledby="set-heading"><h3 id="set-heading">${edit ? `Editar serie ${editIndex + 1}` : `Registrar serie ${sets.length + 1}`}</h3>
          <div class="grid set-fields">
            ${loaded ? `<label class="field">Carga (kg)<input name="kg" type="number" inputmode="decimal" min="0" max="999" step="any" value="${edit ? edit.kg ?? '' : latest?.kg ?? ''}"></label>` : ''}
            <label class="field">${timed ? 'Segundos' : 'Reps'}<input name="amount" type="number" inputmode="numeric" min="1" max="${timed ? 600 : 250}" value="${(edit || latest)?.[timed ? 'seconds' : 'reps'] ?? ''}" required></label>
            ${timed ? '' : `<label class="field">RIR<input name="rir" type="number" inputmode="numeric" min="0" max="10" value="${edit?.rir ?? ''}"></label>`}
          </div>
          ${edit && Number.isInteger(edit.rest) ? `<p>Descanso previo registrado: ${edit.rest} s</p>` : ''}
          <label class="check"><input name="technique" type="checkbox" value="yes" ${edit?.technique ? 'checked' : ''}> Mantuve buena técnica y no sentí dolor</label>
          <details ${edit?.notes || edit?.pain ? 'open' : ''}><summary>Notas y molestias</summary>
            <label class="check"><input type="checkbox" name="pain" value="yes" ${edit?.pain ? 'checked' : ''}> Sentí dolor durante esta serie</label>
            <label class="field">Notas (opcional)<textarea name="notes" rows="2" maxlength="500"></textarea></label></details>
          <div class="actions"><button class="primary" type="submit">${edit ? 'Guardar edición' : 'Completar serie'}</button>
            ${edit ? '<button class="secondary" type="button" data-action="cancel-edit">Cancelar</button>' : ''}</div></form>`}
      ${sets.length ? `<table class="set-log"><caption>Series registradas</caption><thead><tr><th scope="col">Serie</th>${loaded ? '<th scope="col">kg</th>' : ''}
        <th scope="col">${timed ? 'Seg.' : 'Reps'}</th>${timed ? '' : '<th scope="col">RIR</th>'}<th scope="col"><span class="visually-hidden">Acciones</span></th></tr></thead>
        <tbody>${sets.map((set, index) => `<tr><th scope="row">${index + 1}</th>${loaded ? `<td>${set.kg === null ? '—' : number(set.kg)}</td>` : ''}<td>${timed ? set.seconds : set.reps}</td>${timed ? '' : `<td>${set.rir ?? '—'}</td>`}
        <td><button class="secondary small" data-action="edit" data-id="${index}" aria-label="Editar serie ${index + 1}">Editar</button></td></tr>`).join('')}</tbody></table>` : ''}
    </section></div>
    <section class="sheet finish">${log.completedAt ? `<h2>Vuelta a la calma</h2><ol>${log.plan.cooldown.map(step => `<li>${step}</li>`).join('')}</ol>
      <p>${Object.values(log.sets).flat().length} series registradas · ${number(volume(Object.values(log.sets).flat()))} kg × reps · ${Math.max(1, Math.round((new Date(log.completedAt) - new Date(log.startedAt)) / 60000))} min transcurridos</p><a class="primary" href="#progreso" data-action="exit">Ver historial</a>` :
      `<form id="finish-form"><h2>Finalizar entrenamiento</h2><label class="check"><input type="checkbox" name="recovered"> Llegué recuperado a esta sesión</label>
      <button class="secondary" type="submit" ${logged ? '' : 'disabled'}>Finalizar sesión</button></form>`}</section>`;
  main.querySelector('.exercise-tabs').scrollLeft = tabScroll;
  if (!log.completedAt || edit) {
    main.querySelector('#set-form textarea').value = edit?.notes || '';
    main.querySelector('#set-form').addEventListener('submit', event => {
      event.preventDefault();
      const fields = new FormData(event.currentTarget);
      const actual = readSet(fields, timed, loaded);
      if (!actual) return tell('Comprueba la carga, las repeticiones y el RIR.');
      const now = Date.now();
      if (!commit(next => {
        const loggedSets = next.sessions[activeKey].sets[item.id] ??= [];
        loggedSets[editIndex ?? loggedSets.length] = { ...actual, notes: fields.get('notes').trim(),
          rest: edit ? edit.rest ?? null : restStartedAt ? Math.round((now - restStartedAt) / 1000) : null,
          at: edit?.at || new Date(now).toISOString() };
      })) return;
      if (!edit) {
        restStartedAt = now;
        timerEnd = now + item.rest * 1000;
      }
      editIndex = null;
      renderWorkout();
      const focus = main.querySelector('#set-heading') || main.querySelector('.work-area h2');
      focus.setAttribute('tabindex', '-1');
      focus.focus({ preventScroll: true });
      tell(edit ? 'Serie actualizada.' : 'Serie guardada. Comienza tu descanso.');
    });
    main.querySelector('#finish-form')?.addEventListener('submit', event => {
      event.preventDefault();
      if (!logged) return;
      const recovered = event.currentTarget.elements.recovered.checked;
      if (!commit(next => Object.assign(next.sessions[activeKey], {
        completedAt: new Date().toISOString(), recovered, programComplete: logged === total,
      }))) return;
      timerEnd = 0;
      renderWorkout();
      main.querySelector('.finish').setAttribute('tabindex', '-1');
      main.querySelector('.finish').focus();
      tell('Sesión guardada.');
    });
  }

  updateTimer();
}

function updateTimer() {
  const section = main.querySelector('#rest');
  if (!section) return;
  const seconds = Math.max(0, Math.ceil((timerEnd - Date.now()) / 1000));
  section.hidden = !timerEnd;
  section.querySelector('strong').textContent = seconds
    ? `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, '0')}` : 'Terminado';
  if (timerEnd && !seconds && !section.dataset.notified) {
    section.dataset.notified = 'true';
    tell('Terminó tu descanso.');
    navigator.vibrate?.(160);
  }
}

function showDetail(id) {
  const item = exercises[id];
  if (!item) return;
  const videoId = typeof item.video === 'string'
    ? /^https:\/\/(?:www\.)?youtube\.com\/watch\?v=([\w-]{11})$/.exec(item.video)?.[1]
    : null;
  const alternatives = Object.entries(exercises).filter(([other, exercise]) => other !== id && routineIds.has(other) &&
    !exercise.base && exercise.movement === item.movement && exercise.unit === item.unit);
  const log = state.sessions[activeKey];
  const planned = log?.plan.exercises[selectedExercise];
  const replaceable = log && !log.completedAt && planned.id !== id && !log.sets[planned.id]?.length &&
    !log.plan.exercises.some(exercise => exercise.id === id) && exercises[planned.id].movement === item.movement &&
    exercises[planned.id].unit === item.unit;
  modal.innerHTML = `<div class="line"><h2 id="detail-title">${item.name}</h2><form method="dialog"><button class="secondary small" aria-label="Cerrar ficha" autofocus>✕</button></form></div>
    <p class="muted">${item.group} · ${equipment[item.equipment]}</p><ol>${item.cues.map(cue => `<li>${cue}</li>`).join('')}</ol>
    ${videoId ? `<section class="exercise-video" aria-label="Video del ejercicio">
      <button class="video-tile" type="button"><span class="video-play">${icon('play')}</span><span><strong>Ver video en español</strong><small>Requiere conexión a internet</small></span></button>
    </section>` :
    '<p class="muted">Aún no hay un video en español verificado para este ejercicio.</p>'}
    ${replaceable ? '<div class="actions"><button type="button" class="primary" id="replace-exercise">Usar en esta sesión</button></div>' : ''}
    ${alternatives.length ? `<h3 class="alternate-heading">Variaciones con el mismo patrón</h3><div class="actions">${alternatives.map(([other, exercise]) =>
      `<button class="secondary" type="button" data-alternative="${other}">${exercise.name}</button>`).join('')}</div>` : ''}`;
  modal.querySelector('.video-tile')?.addEventListener('click', event => {
    if (typeof window.TempleAndroid?.playVideo === 'function') {
      window.TempleAndroid.playVideo(videoId, item.name);
      return;
    }
    if (!navigator.onLine) {
      const button = event.currentTarget;
      button.querySelector('small').textContent = 'Conéctate a internet y vuelve a intentarlo';
      return;
    }
    const iframe = document.createElement('iframe');
    iframe.title = `Video de ${item.name}`;
    iframe.width = 560;
    iframe.height = 315;
    iframe.referrerPolicy = 'strict-origin-when-cross-origin';
    iframe.allow = 'encrypted-media; picture-in-picture; fullscreen';
    iframe.allowFullscreen = true;
    iframe.src = `https://www.youtube-nocookie.com/embed/${videoId}?playsinline=1&hl=es`;
    event.currentTarget.replaceWith(iframe);
    iframe.focus();
  });
  modal.querySelectorAll('[data-alternative]').forEach(button =>
    button.addEventListener('click', () => { showDetail(button.dataset.alternative); modal.querySelector('[autofocus]').focus(); }));
  modal.querySelector('#replace-exercise')?.addEventListener('click', () => {
    if (!commit(next => { next.sessions[activeKey].plan.exercises[selectedExercise] = { ...planned, id }; })) return;
    editIndex = null;
    modal.close();
    renderWorkout();
    main.querySelector('.work-area button')?.focus();
    tell('Ejercicio actualizado para esta sesión.');
  });
  if (!modal.open) modal.showModal();
}

function saveProfile(profile) {
  if (!commit(next => {
    next.profile = { ...next.profile, ...profile, createdOn: next.profile?.createdOn || localDate() };
  })) return 'No se guardó el perfil. Inténtalo de nuevo.';
  tell('Perfil guardado.');
  location.hash = 'hoy';
}

function render() {
  displayedDate = localDate();
  const hash = location.hash.slice(1);
  const page = ['hoy', 'plan', 'progreso', 'bienestar', 'perfil'].includes(hash) ? hash : 'hoy';
  activeKey = null;
  timerEnd = 0;
  restStartedAt = 0;
  document.querySelectorAll('[data-page]').forEach(link => {
    if (link.dataset.page === page) link.setAttribute('aria-current', 'page');
    else link.removeAttribute('aria-current');
  });
  if (page !== currentPage) {
    window.scrollTo(0, 0);
    if (currentPage) main.focus({ preventScroll: true });
  }
  currentPage = page;
  if (page === 'hoy') renderHome();
  if (page === 'plan') renderPlan();
  if (page === 'progreso') {
    renderProgress();
    main.querySelectorAll('[data-bar]').forEach(node => node.style.setProperty('--bar', node.dataset.bar + '%'));
    mountPhotos(main);
  }
  if (page === 'perfil') {
    renderProfile(main, state.profile, saveProfile);
    main.insertAdjacentHTML('beforeend', `<section class="sheet"><h2>Mis datos</h2>
      <p>Descarga una copia de tu perfil, entrenamientos y registros de bienestar. Las fotos se gestionan desde Progreso.</p>
      <button type="button" class="secondary" data-action="export">Exportar mis datos</button></section>`);
  }
  if (page === 'bienestar') {
    renderWellness(main);
    mountNutrition(main, state.profile);
  }
}

main.addEventListener('click', event => {
  const control = event.target.closest('[data-action]');
  if (!control) return;
  const { action, id, week } = control.dataset;
  if (action === 'open') openSession(week, id);
  if (action === 'next-plan') {
    selectedWeek = offsetDate(monday(), 7);
    if (location.hash === '#plan') render();
    else location.hash = 'plan';
  }
  if (action === 'begin') beginSession(week, id);
  if (action === 'resume') showSession(id);
  if (action === 'exit' && location.hash === '#progreso') render();
  if (action === 'detail') showDetail(id);
  if (action === 'skip') skipDay(id);
  if (action === 'undo-skip') undoSkip();
  if (action === 'export') exportData();
  if (action === 'coach') answerCoach(id);
  if (action === 'load-step') configureLoadStep();
  if (action === 'use-weight') {
    const input = main.querySelector('#set-form [name="kg"]');
    if (input) {
      input.value = id;
      main.querySelector('#set-form [name="amount"]').focus();
    }
  }
  if (action === 'month') {
    const date = new Date(selectedMonth + '-01T12:00:00');
    date.setMonth(date.getMonth() + Number(id));
    selectedMonth = localDate(date).slice(0, 7);
    main.querySelector('.month-card').outerHTML = renderMonth();
    main.querySelector(`[data-action="month"][data-id="${id}"]`)?.focus();
  }
  if (action === 'week') {
    selectedWeek = offsetDate(selectedWeek, Number(id));
    renderPlan();
    main.querySelector(`[data-action="week"][data-id="${id}"]`)?.focus();
  }
  if (action === 'exercise' || action === 'edit' || action === 'cancel-edit') {
    if (action === 'exercise') selectedExercise = Number(id);
    editIndex = action === 'edit' ? Number(id) : null;
    renderWorkout();
    const target = action === 'exercise' ? main.querySelector('[aria-pressed="true"]') : main.querySelector('#set-form [name="amount"]');
    target?.focus({ preventScroll: true });
  }
  if (action === 'rest') {
    timerEnd = Math.max(Date.now(), Math.max(timerEnd, Date.now()) + Number(id) * 1000);
    delete main.querySelector('#rest').dataset.notified;
    updateTimer();
  }
  if (action === 'stop-rest') {
    timerEnd = 0;
    updateTimer();
  }
});

function exportData() {
  try {
    const wellness = JSON.parse(localStorage.getItem('temple.wellness.v1') || 'null');
    const json = JSON.stringify({ training: loadState(), wellness }, null, 2);
    if (typeof window.TempleAndroid?.exportJson === 'function') {
      window.TempleAndroid.exportJson(json);
      return;
    }
    const url = URL.createObjectURL(new Blob([json], { type: 'application/json' }));
    const link = document.createElement('a');
    link.href = url;
    link.download = `temple-${localDate()}.json`;
    link.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  } catch {
    tell('Temple no pudo preparar la copia de tus datos.');
  }
}
document.querySelectorAll('[data-page], .brand').forEach(link => link.addEventListener('click', () => {
  if (link.hash === '#plan') selectedWeek = monday();
  if (link.hash === (location.hash || '#hoy')) render();
}));
window.addEventListener('hashchange', () => { if (location.hash !== '#content') render(); });
function refreshCalendar() {
  if (document.hidden || activeKey || modal.open || !['hoy', 'plan'].includes(currentPage) ||
      localDate() === displayedDate) return;
  selectedWeek = monday();
  render();
}
document.addEventListener('visibilitychange', refreshCalendar);
modal.addEventListener('close', () => { if (!modal.open) modal.querySelector('.exercise-video iframe')?.remove(); });
setInterval(refreshCalendar, 30_000);
setInterval(updateTimer, 250);
if (!loadError && !state.routine) commit(next => { next.routine = { start: monday(), from: localDate(), skips: [] }; });
state.routine ??= { start: monday(), from: localDate(), skips: [] };
render();
if (loadError) tell('Temple no pudo abrir tus datos locales.');
if ('serviceWorker' in navigator) navigator.serviceWorker.register('./worker.js').catch(() => {});
