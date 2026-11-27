import { exercises } from './program.mjs';

export const dayNames = ['Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes', 'Sábado', 'Domingo'];
export const levels = ['Principiante absoluto', 'Principiante en adaptación', 'Intermedio', 'Avanzado', 'Experto'];
export const equipment = {
  machines: 'Máquinas', cable: 'Poleas', dumbbells: 'Mancuernas',
  barbell: 'Barra', bands: 'Bandas', bodyweight: 'Peso corporal',
};
const goals = { muscle: 'Ganar masa muscular', strength: 'Ganar fuerza', fitness: 'Mejorar condición', habit: 'Crear el hábito' };
export const demo = {
  heightCm: 180, weightKg: 80, experience: 1, goal: 'muscle', secondary: 'cardio',
  days: [0, 3], minutes: 35, equipment: ['machines', 'cable', 'dumbbells'], avoid: [],
};

export function readProfile(form) {
  const data = new FormData(form);
  const days = data.getAll('days').map(Number).filter(day => Number.isInteger(day) && day >= 0 && day <= 6);
  if (!days.length) return null;
  return {
    age: form.elements.age.valueAsNumber || null,
    heightCm: form.elements.height.valueAsNumber || null,
    weightKg: form.elements.weight.valueAsNumber || null,
    experience: Number(data.get('experience')),
    goal: data.get('goal'),
    secondary: data.get('secondary'),
    days,
    minutes: Number(data.get('minutes')),
    equipment: data.getAll('equipment').filter(item => Object.hasOwn(equipment, item)),
    avoid: data.getAll('avoid').filter(item => Object.hasOwn(exercises, item)),
    gym: data.get('gym').trim(),
    notes: data.get('notes').trim(),
  };
}

export function renderProfile(container, profile, onSave) {
  const selected = profile || { experience: 1, days: [], equipment: [], avoid: [], goal: 'muscle', minutes: 35 };
  container.innerHTML = `<header class="page-head"><p class="eyebrow">Tu punto de partida</p><h1>Mi perfil</h1>
    <p>Temple usa tu disponibilidad, nivel y equipo para armar tu semana.</p></header>
    <section class="sheet"><form id="profile-form">
      <div class="grid">
        <label class="field">Nivel<select name="experience">${levels.map((level, index) => `<option value="${index + 1}">${level}</option>`).join('')}</select></label>
        <label class="field">Objetivo principal<select name="goal">${Object.entries(goals).map(([id, label]) => `<option value="${id}">${label}</option>`).join('')}</select></label>
        <label class="field">Objetivo secundario<select name="secondary"><option value="">Sin objetivo secundario</option><option value="cardio">Mejorar mi condición cardiovascular</option></select></label>
        <label class="field">Minutos por sesión<input type="number" inputmode="numeric" name="minutes" min="15" max="120" required></label>
        <label class="field">Edad (opcional)<input name="age" type="number" inputmode="numeric" min="18" max="100"></label>
        <label class="field">Estatura (cm, opcional)<input name="height" type="number" inputmode="decimal" min="100" max="250" step="0.1"></label>
        <label class="field">Peso (kg, opcional)<input name="weight" type="number" inputmode="decimal" min="25" max="400" step="0.1"></label>
        <label class="field">Gimnasio (opcional)<input name="gym" maxlength="100"></label>
      </div>
      <fieldset><legend>Días disponibles</legend><div class="choices">${dayNames.map((day, index) => `<label><input type="checkbox" name="days" value="${index}"> ${day}</label>`).join('')}</div></fieldset>
      <fieldset><legend>Equipamiento disponible</legend><div class="choices">${Object.entries(equipment).map(([id, label]) => `<label><input type="checkbox" name="equipment" value="${id}"> ${label}</label>`).join('')}</div></fieldset>
      <details><summary>Preferencias y ejercicios a evitar</summary>
        <fieldset><legend>Excluir del programa</legend><div class="choices">${Object.entries(exercises).map(([id, exercise]) => `<label><input type="checkbox" name="avoid" value="${id}"> ${exercise.name}</label>`).join('')}</div></fieldset>
        <label class="field">Notas personales (opcional)<textarea name="notes" rows="3" maxlength="500"></textarea></label></details>
      <p class="muted">Tus datos se guardan en este dispositivo.</p>
      <p id="profile-error" role="alert"></p>
      <div class="actions"><button type="submit" class="primary">Guardar perfil y planificar</button>
        <button type="button" class="secondary" id="use-demo">Cargar perfil de prueba</button></div>
    </form></section>`;
  const form = container.querySelector('#profile-form');
  const error = form.querySelector('#profile-error');
  function fill(value) {
    for (const [name, item] of Object.entries({
      experience: value.experience, goal: value.goal, secondary: value.secondary,
      minutes: value.minutes, age: value.age, height: value.heightCm, weight: value.weightKg,
      gym: value.gym, notes: value.notes,
    })) form.elements[name].value = item ?? '';
    for (const name of ['days', 'equipment', 'avoid']) {
      form.querySelectorAll(`input[name="${name}"]`).forEach(input => {
        input.checked = (value[name] || []).map(String).includes(input.value);
      });
    }
  }
  fill(selected);
  form.querySelector('#use-demo').addEventListener('click', () => {
    fill(demo);
    error.textContent = 'Perfil de prueba cargado. Puedes editarlo antes de guardarlo.';
  });
  form.addEventListener('submit', event => {
    event.preventDefault();
    const value = readProfile(form);
    if (!value) {
      error.textContent = 'Selecciona al menos un día disponible.';
      form.querySelector('[name="days"]').focus();
      return;
    }
    error.textContent = onSave(value) || '';
  });
}
