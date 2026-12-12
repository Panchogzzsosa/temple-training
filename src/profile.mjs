export const dayNames = ['Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes', 'Sábado', 'Domingo'];
export const equipment = {
  machines: 'Máquinas', cable: 'Poleas', dumbbells: 'Mancuernas',
  barbell: 'Barra', bands: 'Bandas', bodyweight: 'Peso corporal',
};
const goals = { muscle: 'Ganar masa muscular', strength: 'Ganar fuerza', fitness: 'Mejorar condición', habit: 'Crear el hábito' };
export const demo = { heightCm: 180, weightKg: 80, goal: 'muscle', secondary: 'cardio' };

export function readProfile(form) {
  const data = new FormData(form);
  return {
    age: form.elements.age.valueAsNumber || null,
    heightCm: form.elements.height.valueAsNumber || null,
    weightKg: form.elements.weight.valueAsNumber || null,
    goal: data.get('goal'),
    secondary: data.get('secondary'),
    gym: data.get('gym').trim(),
    notes: data.get('notes').trim(),
  };
}

export function renderProfile(container, profile, onSave) {
  const selected = profile || { goal: 'muscle' };
  container.innerHTML = `<header class="page-head"><p class="eyebrow">Tu punto de partida</p><h1>Mi perfil</h1>
    <p>Tu rutina es fija. Estos datos se usan para alimentación y seguimiento.</p></header>
    <section class="sheet"><form id="profile-form">
      <div class="grid">
        <label class="field">Objetivo principal<select name="goal">${Object.entries(goals).map(([id, label]) => `<option value="${id}">${label}</option>`).join('')}</select></label>
        <label class="field">Objetivo secundario<select name="secondary"><option value="">Sin objetivo secundario</option><option value="cardio">Mejorar mi condición cardiovascular</option></select></label>
        <label class="field">Edad (opcional)<input name="age" type="number" inputmode="numeric" min="18" max="100"></label>
        <label class="field">Estatura (cm, opcional)<input name="height" type="number" inputmode="decimal" min="100" max="250" step="0.1"></label>
        <label class="field">Peso (kg, opcional)<input name="weight" type="number" inputmode="decimal" min="25" max="400" step="0.1"></label>
        <label class="field">Gimnasio (opcional)<input name="gym" maxlength="100"></label>
      </div>
      <label class="field">Notas personales (opcional)<textarea name="notes" rows="3" maxlength="500"></textarea></label>
      <p class="muted">Tus datos se guardan en este dispositivo.</p>
      <p id="profile-error" role="alert"></p>
      <div class="actions"><button type="submit" class="primary">Guardar perfil</button>
        <button type="button" class="secondary" id="use-demo">Cargar perfil de prueba</button></div>
    </form></section>`;
  const form = container.querySelector('#profile-form');
  const error = form.querySelector('#profile-error');
  function fill(value) {
    for (const [name, item] of Object.entries({
      goal: value.goal, secondary: value.secondary, age: value.age, height: value.heightCm, weight: value.weightKg,
      gym: value.gym, notes: value.notes,
    })) form.elements[name].value = item ?? '';
  }
  fill(selected);
  form.querySelector('#use-demo').addEventListener('click', () => {
    fill(demo);
    error.textContent = 'Perfil de prueba cargado. Puedes editarlo antes de guardarlo.';
  });
  form.addEventListener('submit', event => {
    event.preventDefault();
    const value = readProfile(form);
    error.textContent = onSave(value) || '';
  });
}
