const ageRange = { min: 19, max: 78 };
const heightRange = { min: 100, max: 250 };
const weightRange = { min: 25, max: 400 };
const activityLevels = {
  sedentary: { multiplier: 1.4, label: 'Mayormente sentado, con poca actividad' },
  light: { multiplier: 1.6, label: 'Mayormente sentado, con algo de caminata o ejercicio' },
  active: { multiplier: 1.8, label: 'Me muevo regularmente en mi jornada o entreno con frecuencia' },
  veryActive: { multiplier: 2, label: 'Trabajo físico o entrenamiento frecuente de alta exigencia' },
};
const sexOffsets = { female: -161, male: 5 };
const formatter = new Intl.NumberFormat('es-MX', { maximumFractionDigits: 0 });

function inRange(value, { min, max }) {
  return Number.isFinite(value) && value >= min && value <= max;
}

export function estimateNutrition(input) {
  const { age, heightCm, weightKg, sex, activity, surplus = false } = input ?? {};
  if (!Number.isInteger(age) || !inRange(age, ageRange) ||
      !inRange(heightCm, heightRange) || !inRange(weightKg, weightRange) ||
      !Object.hasOwn(sexOffsets, sex) || !Object.hasOwn(activityLevels, activity)) return null;

  const restingKcal = 10 * weightKg + 6.25 * heightCm - 5 * age + sexOffsets[sex];
  const maintenanceKcal = restingKcal * activityLevels[activity].multiplier;
  const surplusKcal = surplus === true ? maintenanceKcal * 0.05 : 0;
  const totalKcal = maintenanceKcal + surplusKcal;
  return {
    restingKcal,
    maintenanceKcal,
    surplusKcal,
    totalKcal,
    proteinG: totalKcal * 0.2 / 4,
    carbohydrateG: totalKcal * 0.5 / 4,
    fatG: totalKcal * 0.3 / 9,
  };
}

export function mountNutrition(container, profile) {
  const section = document.createElement('section');
  section.className = 'sheet';
  section.innerHTML = `<details>
    <summary>Calcular una referencia de calorías y macronutrientes</summary>
    <p class="muted" id="nutrition-scope">Estimación educativa para adultos sanos de 19 a 78 años. Embarazo, lactancia y condiciones de salud requieren una evaluación individual. Los datos del cálculo se descartan al salir de esta pantalla.</p>
    <form method="post" autocomplete="off" aria-describedby="nutrition-scope">
      <div class="grid">
        <label class="field">Edad (años)<input name="age" type="number" inputmode="numeric" min="${ageRange.min}" max="${ageRange.max}" required></label>
        <label class="field">Estatura (cm)<input name="height" type="number" inputmode="decimal" min="${heightRange.min}" max="${heightRange.max}" step="any" required></label>
        <label class="field">Peso (kg)<input name="weight" type="number" inputmode="decimal" min="${weightRange.min}" max="${weightRange.max}" step="any" required></label>
        <label class="field">Sexo utilizado por la fórmula<select name="sex" required>
          <option value="">Selecciona una opción</option><option value="female">Femenino</option><option value="male">Masculino</option>
        </select></label>
        <label class="field">Actividad habitual<select name="activity" required>
          <option value="">Selecciona una opción</option>
          ${Object.entries(activityLevels).map(([id, { label }]) => `<option value="${id}">${label}</option>`).join('')}
        </select></label>
      </div>
      ${profile?.goal === 'muscle' ? `<fieldset>
        <legend>Escenario para ganar masa muscular</legend>
        <div class="choices"><label><input type="checkbox" name="surplus"> Mostrar un ejemplo con 5 % más calorías</label></div>
        <p class="muted">El superávit es un escenario para comparar. Observa el promedio de peso y tu desempeño durante varias semanas para entender cómo respondes.</p>
      </fieldset>` : ''}
      <div class="actions"><button type="submit" class="primary">Calcular estimación</button></div>
      <div data-nutrition-result role="status"></div>
    </form>
    <p class="muted">El gasto diario se aproxima multiplicando el gasto en reposo por un factor de actividad. El reparto de macros es un ejemplo para visualizar las calorías calculadas.</p>
    <ul>
      <li><a href="https://pubmed.ncbi.nlm.nih.gov/2305711/" target="_blank" rel="noopener noreferrer">Ecuación de Mifflin–St Jeor</a></li>
      <li><a href="https://www.niddk.nih.gov/bwp" target="_blank" rel="noopener noreferrer">Niveles de actividad del NIDDK</a></li>
      <li><a href="https://www.canada.ca/en/health-canada/services/food-nutrition/healthy-eating/dietary-reference-intakes/tables/reference-values-macronutrients.html" target="_blank" rel="noopener noreferrer">Rangos de macronutrientes de Health Canada</a></li>
      ${profile?.goal === 'muscle' ? '<li><a href="https://pubmed.ncbi.nlm.nih.gov/37914977/" target="_blank" rel="noopener noreferrer">Ensayo sobre superávit y entrenamiento de fuerza</a></li>' : ''}
    </ul>
  </details>`;

  const form = section.querySelector('form');
  const result = form.querySelector('[data-nutrition-result]');
  form.elements.age.value = inRange(profile?.age, ageRange) ? profile.age : '';
  form.elements.height.value = inRange(profile?.heightCm, heightRange) ? profile.heightCm : '';
  form.elements.weight.value = inRange(profile?.weightKg, weightRange) ? profile.weightKg : '';
  form.addEventListener('input', () => {
    result.replaceChildren();
  });
  form.addEventListener('submit', event => {
    event.preventDefault();
    const estimate = estimateNutrition({
      age: form.elements.age.valueAsNumber,
      heightCm: form.elements.height.valueAsNumber,
      weightKg: form.elements.weight.valueAsNumber,
      sex: form.elements.sex.value,
      activity: form.elements.activity.value,
      surplus: form.elements.surplus?.checked,
    });
    if (!estimate) {
      result.textContent = 'Revisa los valores para completar el cálculo.';
      return;
    }

    result.innerHTML = `<dl>
      <dt>Gasto en reposo</dt><dd>${formatter.format(estimate.restingKcal)} kcal/día</dd>
      <dt>Mantenimiento estimado</dt><dd>${formatter.format(estimate.maintenanceKcal)} kcal/día</dd>
      ${estimate.surplusKcal > 0 ? `<dt>Ejemplo con 5 % de superávit</dt><dd>${formatter.format(estimate.totalKcal)} kcal/día</dd>` : ''}
      <dt>Proteína · 20 %</dt><dd>${formatter.format(estimate.proteinG)} g/día</dd>
      <dt>Carbohidratos · 50 %</dt><dd>${formatter.format(estimate.carbohydrateG)} g/día</dd>
      <dt>Grasas · 30 %</dt><dd>${formatter.format(estimate.fatG)} g/día</dd>
    </dl>`;
  });
  container.append(section);
}
