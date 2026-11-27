import { localDate, offsetDate } from './store.mjs';

const storageKey = 'temple.wellness.v1';
const number = new Intl.NumberFormat('es-MX', { maximumFractionDigits: 2 });
const dateLabel = new Intl.DateTimeFormat('es-MX', { dateStyle: 'medium' });
const cardioTypes = ['Caminata', 'Caminata inclinada', 'Bicicleta estática', 'Elíptica', 'Carrera', 'Remo', 'Intervalos', 'Otro'];

const fieldsByType = {
  meal: [
    { key: 'food', label: 'Alimento o comida', type: 'text', required: true, max: 100 },
    { key: 'portion', label: 'Porción', type: 'text', max: 60 },
    { key: 'calories', label: 'Energía (kcal)', min: 0, max: 10000, step: 1, required: true },
    { key: 'protein', label: 'Proteína (g)', min: 0, max: 1000, step: 0.1 },
    { key: 'carbs', label: 'Carbohidratos (g)', min: 0, max: 2000, step: 0.1 },
    { key: 'fat', label: 'Grasa (g)', min: 0, max: 1000, step: 0.1 },
  ],
  water: [{ key: 'ml', label: 'Cantidad (ml)', min: 1, max: 10000, step: 1, required: true }],
  body: [
    { key: 'weight', label: 'Peso (kg)', min: 1, max: 700, step: 0.1 },
    { key: 'chest', label: 'Pecho (cm)', min: 1, max: 500, step: 0.1 },
    { key: 'waist', label: 'Cintura (cm)', min: 1, max: 500, step: 0.1 },
    { key: 'hips', label: 'Cadera (cm)', min: 1, max: 500, step: 0.1 },
    { key: 'arm', label: 'Brazo (cm)', min: 1, max: 300, step: 0.1 },
    { key: 'thigh', label: 'Pierna (cm)', min: 1, max: 300, step: 0.1 },
  ],
  cardio: [
    { key: 'activity', label: 'Actividad', options: cardioTypes, required: true },
    { key: 'minutes', label: 'Duración (min)', min: 1, max: 1440, step: 1, required: true },
    { key: 'distance', label: 'Distancia (km)', min: 0, max: 1000, step: 0.01 },
    { key: 'pace', label: 'Velocidad media (km/h)', min: 0, max: 150, step: 0.1 },
    { key: 'incline', label: 'Inclinación (%)', min: -30, max: 40, step: 0.1 },
    { key: 'heartRate', label: 'Frecuencia cardíaca (lpm)', min: 20, max: 260, step: 1 },
    { key: 'calories', label: 'Energía estimada (kcal)', min: 0, max: 20000, step: 1 },
    { key: 'effort', label: 'Esfuerzo percibido (1–10)', min: 1, max: 10, step: 1 },
  ],
};

const sections = {
  nutrition: {
    label: 'Alimentación',
    summaryTitle: 'Totales del día',
    forms: [
      ['meal', 'Registrar comida', 'Usa los valores de la porción consumida.'],
      ['water', 'Registrar agua'],
    ],
  },
  body: {
    label: 'Peso y medidas',
    summaryTitle: 'Evolución de peso',
    forms: [['body', 'Registrar una medición', 'Ingresa al menos un peso o una medida.']],
  },
  cardio: {
    label: 'Cardio',
    summaryTitle: 'Últimos siete días',
    forms: [['cardio', 'Registrar cardio']],
  },
};

function parseDate(value) {
  if (typeof value !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return null;
  const date = new Date(`${value}T12:00:00`);
  return Number.isFinite(date.getTime()) && localDate(date) === value ? date : null;
}

export function isWellnessDate(value, today = localDate()) {
  return Boolean(parseDate(value) && value >= '1900-01-01' && value <= today);
}

function readFields(type, source) {
  const values = {};
  for (const field of fieldsByType[type]) {
    const value = source(field.key);
    if (value === '' || value === null || value === undefined) {
      if (field.required) return null;
      continue;
    }
    if (field.options) {
      if (!field.options.includes(value)) return null;
      values[field.key] = value;
    } else if (field.type === 'text') {
      if (typeof value !== 'string' || value.length > field.max) return null;
      const trimmed = value.trim();
      if (!trimmed && field.required) return null;
      if (trimmed) values[field.key] = trimmed;
    } else {
      const numeric = typeof value === 'number' ? value : typeof value === 'string' && value.trim() ? Number(value) : NaN;
      const steps = (numeric - field.min) / field.step;
      if (!Number.isFinite(numeric) || numeric < field.min || numeric > field.max || Math.abs(steps - Math.round(steps)) > 1e-7) return null;
      values[field.key] = numeric;
    }
  }
  return Object.keys(values).length ? values : null;
}

export function wellnessValues(type, source) {
  return Object.hasOwn(fieldsByType, type) ? readFields(type, key => source[key]) : null;
}

function readRecords(storage) {
  const saved = storage.getItem(storageKey);
  if (saved === null) return [];
  const records = JSON.parse(saved);
  if (!Array.isArray(records)) throw new TypeError('Formato de registro inválido');
  return records.map(record => {
    const values = record && typeof record.values === 'object' && record.values && wellnessValues(record.type, record.values);
    if (!values || !isWellnessDate(record.date, '9999-12-31') || typeof record.id !== 'string' || !record.id) {
      throw new TypeError('Registro incompleto');
    }
    return { type: record.type, date: record.date, id: record.id, values };
  });
}

export function wellnessSummary(records, date) {
  const entries = records.filter(record => record.date <= date);
  const startOfWeek = offsetDate(date, -6);
  const sevenDays = entries.filter(record => record.date >= startOfWeek);
  const meals = entries.filter(record => record.date === date && record.type === 'meal');
  const water = entries.filter(record => record.date === date && record.type === 'water');
  const cardio = sevenDays.filter(record => record.type === 'cardio');
  const weightsByDate = new Map();
  for (const record of entries) {
    if (record.type === 'body' && record.values.weight !== undefined) weightsByDate.set(record.date, record.values.weight);
  }
  const weights = [...weightsByDate].sort(([a], [b]) => b.localeCompare(a));
  const average = (start, end) => {
    const measurements = weights.filter(([day]) => day >= start && day <= end);
    return measurements.length ? measurements.reduce((sum, [, kg]) => sum + kg, 0) / measurements.length : undefined;
  };
  const latest = weights[0]?.[1];
  const first = weights.at(-1)?.[1];
  const weekly = average(startOfWeek, date);
  const previous = average(offsetDate(date, -13), offsetDate(date, -7));
  return {
    nutrition: [
      ['Energía', total(meals, 'calories'), 'kcal'],
      ['Proteína', total(meals, 'protein'), 'g'],
      ['Carbohidratos', total(meals, 'carbs'), 'g'],
      ['Grasa', total(meals, 'fat'), 'g'],
      ['Agua', total(water, 'ml'), 'ml'],
    ],
    body: [
      ['Último peso al día seleccionado', latest, 'kg'],
      ['Peso inicial', first, 'kg'],
      ['Promedio de 7 días', weekly, 'kg'],
      ['Promedio de 30 días', average(offsetDate(date, -29), date), 'kg'],
      ['Cambio frente a los 7 días anteriores', weekly !== undefined && previous !== undefined ? weekly - previous : undefined, 'kg'],
    ],
    cardio: [
      ['Sesiones', cardio.length],
      ['Duración', total(cardio, 'minutes'), 'min'],
      ['Distancia registrada', total(cardio, 'distance'), 'km'],
    ],
  };
}

function total(records, key) {
  const values = records.map(record => record.values[key]).filter(value => value !== undefined);
  return values.length ? values.reduce((sum, value) => sum + value, 0) : undefined;
}

function fieldMarkup(type, field) {
  const { key, label, required, options, max, min, step } = field;
  const id = `wellness-${type}-${key}`;
  const attrs = `id="${id}" name="${key}"${required ? ' required' : ''}`;
  let control;
  if (options) {
    control = `<select ${attrs}><option value="">Selecciona una actividad</option>${options.map(option => `<option>${option}</option>`).join('')}</select>`;
  } else if (field.type === 'text') {
    control = `<input ${attrs} type="text" maxlength="${max}">`;
  } else {
    control = `<input ${attrs} type="number" min="${min}" max="${max}" step="${step}" inputmode="${step === 1 ? 'numeric' : 'decimal'}">`;
  }
  return `<label class="field" for="${id}">${label}${required ? ' (obligatorio)' : ''}${control}</label>`;
}

function formMarkup([type, title, description]) {
  return `<form class="sheet" method="post" autocomplete="off" data-wellness-form="${type}" aria-labelledby="wellness-title-${type}">
    <h2 id="wellness-title-${type}">${title}</h2>
    ${description ? `<p class="muted">${description}</p>` : ''}
    <div class="grid">${fieldsByType[type].map(field => fieldMarkup(type, field)).join('')}</div>
    <button class="primary" type="submit">Guardar ${{ meal: 'comida', water: 'agua', body: 'medición', cardio: 'cardio' }[type]}</button>
  </form>`;
}

function createText(parent, tag, value) {
  const element = parent.ownerDocument.createElement(tag);
  element.textContent = value;
  parent.append(element);
  return element;
}

function recordTitle(record) {
  if (record.type === 'meal') return record.values.food;
  if (record.type === 'water') return 'Agua';
  if (record.type === 'cardio') return record.values.activity;
  return 'Medición corporal';
}

function recordDetails(record) {
  return fieldsByType[record.type]
    .filter(({ key }) => !['activity', 'food'].includes(key) && record.values[key] !== undefined)
    .map(({ key, label }) => `${label} ${typeof record.values[key] === 'number' ? number.format(record.values[key]) : record.values[key]}`)
    .join(' · ');
}

export function renderWellness(container) {
  const document = container.ownerDocument;
  const root = document.createElement('section');
  root.className = 'wellness';
  root.innerHTML = `
    <header class="page-head"><p class="eyebrow">Registro personal</p><h1>Bienestar</h1><p class="muted">Tu alimentación, tus medidas y tu cardio se guardan en este dispositivo.</p></header>
    <fieldset class="sheet" aria-label="Elegir registro">
      <legend>Registros</legend>
      ${Object.entries(sections).map(([key, { label }]) => `<button type="button" class="secondary" data-wellness-section="${key}" aria-pressed="false">${label}</button>`).join(' ')}
      <label class="field" for="wellness-date">Fecha de registro<input id="wellness-date" type="date" min="1900-01-01" required></label>
    </fieldset>
    <p data-wellness-status role="status" tabindex="-1"></p>
    <button type="button" class="secondary" data-wellness-undo hidden>Deshacer eliminación</button>
    <div data-wellness-panel></div>`;
  container.replaceChildren(root);

  const dateInput = root.querySelector('#wellness-date');
  const panel = root.querySelector('[data-wellness-panel]');
  const status = root.querySelector('[data-wellness-status]');
  const undoButton = root.querySelector('[data-wellness-undo]');
  let date = localDate();
  let section = 'nutrition';
  let removed;
  dateInput.value = date;
  dateInput.max = date;

  function showRecords(records) {
    const summary = panel.querySelector('[data-wellness-summary]');
    const history = panel.querySelector('[data-wellness-history]');
    summary.replaceChildren();
    for (const [label, value, unit] of wellnessSummary(records, date)[section]) {
      const metric = createText(summary, 'div', '');
      createText(metric, 'dt', label);
      createText(metric, 'dd', value === undefined ? '—' : `${number.format(value)}${unit ? ` ${unit}` : ''}`);
    }
    history.replaceChildren();
    const types = sections[section].forms.map(([type]) => type);
    const selected = records.filter(record => types.includes(record.type) && (section === 'nutrition' ? record.date === date : record.date <= date));
    if (!selected.length) createText(history, 'li', 'Todavía no hay registros para este periodo.');
    for (const record of selected.reverse().sort((a, b) => b.date.localeCompare(a.date))) {
      const row = createText(history, 'li', '');
      createText(row, 'strong', recordTitle(record));
      const detail = createText(row, 'p', `${dateLabel.format(parseDate(record.date))} · ${recordDetails(record)}`);
      detail.className = 'muted';
      const button = createText(row, 'button', 'Eliminar');
      button.type = 'button';
      button.className = 'secondary';
      button.dataset.wellnessDelete = record.id;
      button.setAttribute('aria-label', `Eliminar ${recordTitle(record)} del ${dateLabel.format(parseDate(record.date))}`);
    }
  }

  function renderPanel() {
    const active = sections[section];
    for (const button of root.querySelectorAll('[data-wellness-section]')) {
      button.setAttribute('aria-pressed', String(button.dataset.wellnessSection === section));
    }
    panel.innerHTML = `<section class="sheet" aria-label="${active.summaryTitle}">
      <h2>${active.summaryTitle}</h2>
      <dl class="grid" data-wellness-summary></dl>
      ${section === 'nutrition' ? '<p class="muted">Incluye los valores que registraste para esta fecha.</p>' : ''}
    </section>
    ${active.forms.map(formMarkup).join('')}
    <section class="sheet"><h2>${section === 'nutrition' ? 'Registros del día' : 'Historial'}</h2><ul data-wellness-history></ul></section>`;
    try {
      showRecords(readRecords(window.localStorage));
    } catch {
      status.textContent = 'No pudimos leer tus registros. Revisa el almacenamiento del dispositivo.';
    }
  }

  function save(change, message) {
    try {
      const storage = window.localStorage;
      const records = change(readRecords(storage));
      storage.setItem(storageKey, JSON.stringify(records));
      showRecords(records);
      status.textContent = message;
      undoButton.hidden = !removed;
      return true;
    } catch {
      status.textContent = 'No pudimos guardar el cambio. Conserva esta pantalla e inténtalo de nuevo.';
      return false;
    }
  }

  dateInput.addEventListener('change', () => {
    dateInput.max = localDate();
    if (!dateInput.reportValidity()) return;
    if (!isWellnessDate(dateInput.value)) return;
    date = dateInput.value;
    status.textContent = '';
    try {
      showRecords(readRecords(window.localStorage));
    } catch {
      status.textContent = 'No pudimos leer tus registros. Revisa el almacenamiento del dispositivo.';
    }
  });
  root.addEventListener('click', event => {
    const sectionButton = event.target.closest('button[data-wellness-section]');
    if (sectionButton && section !== sectionButton.dataset.wellnessSection) {
      section = sectionButton.dataset.wellnessSection;
      status.textContent = '';
      renderPanel();
    }
    const deleteButton = event.target.closest('button[data-wellness-delete]');
    if (deleteButton) {
      const oldRemoval = removed;
      const id = deleteButton.dataset.wellnessDelete;
      const saved = save(records => {
        const index = records.findIndex(record => record.id === id);
        if (index < 0) throw new Error('Registro ausente');
        removed = { index, record: records[index] };
        return records.filter(record => record.id !== id);
      }, 'Registro eliminado.');
      if (saved) undoButton.focus();
      else removed = oldRemoval;
    }
    if (event.target === undoButton && removed) {
      const removal = removed;
      removed = undefined;
      const saved = save(records => {
        records.splice(removal.index, 0, removal.record);
        return records;
      }, 'Registro restaurado.');
      if (saved) status.focus();
      else removed = removal;
    }
  });
  root.addEventListener('submit', event => {
    const form = event.target;
    const type = form.dataset.wellnessForm;
    if (!type) return;
    event.preventDefault();
    dateInput.max = localDate();
    if (!dateInput.reportValidity() || !isWellnessDate(dateInput.value)) return;
    const values = wellnessValues(type, Object.fromEntries(new FormData(form)));
    if (!values) {
      const food = form.elements.namedItem('food');
      if (food && !food.value.trim()) {
        food.setCustomValidity('Escribe el nombre de la comida.');
        food.reportValidity();
      } else {
        status.textContent = type === 'body' ? 'Agrega al menos un peso o una medida.' : 'Revisa los datos de este registro.';
        form.querySelector('input')?.focus();
      }
      return;
    }
    date = dateInput.value;
    const id = crypto.randomUUID?.() ?? Array.from(crypto.getRandomValues(new Uint32Array(4)), part => part.toString(16).padStart(8, '0')).join('');
    if (save(records => [...records, { type, date, id, values }], 'Registro guardado.')) form.reset();
  });
  root.addEventListener('input', event => {
    if (event.target.name === 'food') event.target.setCustomValidity('');
  });
  renderPanel();
}
