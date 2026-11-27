import { localDate } from './store.mjs';

const databaseName = 'temple-photos-v1';
const storeName = 'captures';
const imageTypes = new Set(['image/jpeg', 'image/png', 'image/webp', 'image/avif']);
const maxBytes = 20 * 1024 * 1024;
const dateFormat = new Intl.DateTimeFormat('es-MX', { dateStyle: 'medium' });

function openDatabase() {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open(databaseName, 1);
    request.onupgradeneeded = () => {
      request.result.createObjectStore(storeName, { keyPath: 'id', autoIncrement: true });
    };
    request.onerror = () => reject(request.error);
    request.onsuccess = () => resolve(request.result);
  });
}

async function readCaptures(mutate) {
  const database = await openDatabase();
  try {
    return await new Promise((resolve, reject) => {
      const transaction = database.transaction(storeName, mutate ? 'readwrite' : 'readonly');
      const store = transaction.objectStore(storeName);
      if (mutate) mutate(store);
      const request = store.getAll();
      transaction.onabort = () => reject(transaction.error);
      transaction.oncomplete = () => {
        resolve(request.result.sort((a, b) => b.date.localeCompare(a.date) || b.id - a.id));
      };
    });
  } finally {
    database.close();
  }
}

function createElement(tag, text, className) {
  const element = document.createElement(tag);
  if (text) element.textContent = text;
  if (className) element.className = className;
  return element;
}

function formatDate(date) {
  return dateFormat.format(new Date(date + 'T12:00:00'));
}

export function mountPhotos(container) {
  const section = createElement('section', '', 'sheet');
  section.setAttribute('aria-labelledby', 'photos-title');
  section.innerHTML = `
    <h2 id="photos-title">Fotos de progreso</h2>
    <p>Las fotos se guardan en este dispositivo. Borrar los datos de Temple elimina estas copias.</p>
    <form aria-labelledby="photos-add-title" method="post" autocomplete="off">
      <fieldset>
        <legend id="photos-add-title">Añadir foto</legend>
        <div class="grid">
          <label class="field" for="photos-date">Fecha de la foto
            <input type="date" id="photos-date" min="1900-01-01" required>
          </label>
          <label class="field" for="photos-file">Imagen
            <input type="file" id="photos-file" accept="image/jpeg,image/png,image/webp,image/avif" aria-describedby="photos-formats" required>
            <small id="photos-formats">JPG, PNG, WebP o AVIF. Máximo 20 MB.</small>
          </label>
        </div>
        <div class="actions"><button type="submit" class="primary" disabled>Guardar foto</button></div>
      </fieldset>
    </form>
    <p role="status"></p>
    <p data-photos-empty hidden>Por ahora no hay fotos guardadas.</p>
    <fieldset data-photos-compare hidden>
      <legend>Comparar fotos</legend>
      <p data-photos-hint hidden>Agrega otra foto para comparar ambos registros.</p>
      <div data-photos-selects class="grid">
        <label class="field" for="photos-first">Primera foto<select id="photos-first"></select></label>
        <label class="field" for="photos-second">Segunda foto<select id="photos-second"></select></label>
      </div>
      <div class="grid" data-photos-preview></div>
    </fieldset>
    <details data-photos-manage hidden>
      <summary>Gestionar fotos</summary>
      <div data-photos-list></div>
    </details>
    <dialog aria-labelledby="photos-delete-title">
      <h3 id="photos-delete-title">Eliminar foto</h3>
      <p data-photos-delete-message></p>
      <div class="actions">
        <button type="button" class="secondary" data-photos-cancel>Cancelar</button>
        <button type="button" class="primary" data-photos-delete>Eliminar foto</button>
      </div>
    </dialog>`;
  const form = section.querySelector('form');
  const dateInput = section.querySelector('#photos-date');
  const fileInput = section.querySelector('#photos-file');
  const save = form.querySelector('button');
  const status = section.querySelector('[role=status]');
  const first = section.querySelector('#photos-first');
  const second = section.querySelector('#photos-second');
  const preview = section.querySelector('[data-photos-preview]');
  const manage = section.querySelector('[data-photos-manage]');
  const list = section.querySelector('[data-photos-list]');
  const dialog = section.querySelector('dialog');
  const cancel = section.querySelector('[data-photos-cancel]');
  const remove = section.querySelector('[data-photos-delete]');
  let captures = [];
  let selectedForRemoval;
  let busy = false;
  const previewUrls = new Set();

  dateInput.max = localDate();
  dateInput.value = dateInput.max;

  function releaseUrl(url) {
    if (previewUrls.delete(url)) URL.revokeObjectURL(url);
  }

  function renderPreview() {
    for (const url of previewUrls) releaseUrl(url);
    preview.replaceChildren();
    const ids = [first.value, second.value].filter(Boolean);
    if (ids.length === 2 && ids[0] === ids[1]) {
      preview.append(createElement('p', 'Selecciona dos fotos diferentes para compararlas.'));
      return;
    }
    for (const id of ids) {
      const capture = captures.find(item => String(item.id) === id);
      if (!capture) continue;
      const caption = formatDate(capture.date);
      const figure = createElement('figure');
      const image = createElement('img');
      const url = URL.createObjectURL(capture.image);
      previewUrls.add(url);
      image.alt = 'Foto de progreso del ' + caption;
      image.addEventListener('load', () => releaseUrl(url), { once: true });
      image.addEventListener('error', () => {
        releaseUrl(url);
        image.replaceWith(createElement('p', 'No se pudo abrir esta imagen.'));
      }, { once: true });
      figure.append(image, createElement('figcaption', caption));
      preview.append(figure);
      image.src = url;
    }
  }

  function renderCaptures() {
    section.querySelector('[data-photos-empty]').hidden = captures.length > 0;
    section.querySelector('[data-photos-compare]').hidden = captures.length === 0;
    section.querySelector('[data-photos-hint]').hidden = captures.length > 1;
    section.querySelector('[data-photos-selects]').hidden = captures.length < 2;
    manage.hidden = captures.length === 0;
    const previousFirst = first.value;
    const previousSecond = second.value;
    first.replaceChildren();
    second.replaceChildren();
    list.replaceChildren();
    for (const capture of captures) {
      const caption = formatDate(capture.date);
      const label = `${caption} · foto ${capture.id}`;
      first.add(new Option(label, capture.id));
      second.add(new Option(label, capture.id));
      const row = createElement('div', '', 'session-row');
      const button = createElement('button', 'Eliminar', 'secondary');
      button.type = 'button';
      button.setAttribute('aria-label', 'Eliminar foto del ' + label);
      button.addEventListener('click', () => {
        if (busy) return;
        selectedForRemoval = capture;
        section.querySelector('[data-photos-delete-message]').textContent =
          '¿Eliminar la foto del ' + caption + '?';
        dialog.showModal();
        cancel.focus();
      });
      row.append(createElement('span', label), button);
      list.append(row);
    }
    const ids = captures.map(capture => String(capture.id));
    first.value = ids.includes(previousFirst) ? previousFirst : ids.at(-1) ?? '';
    second.value = ids.length > 1
      ? (ids.includes(previousSecond) && previousSecond !== first.value
          ? previousSecond : ids.find(id => id !== first.value))
      : '';
    renderPreview();
  }

  async function updateCaptures(mutate, successMessage) {
    busy = true;
    save.disabled = true;
    try {
      captures = await readCaptures(mutate);
      if (section.isConnected) renderCaptures();
      status.textContent = successMessage;
      return true;
    } catch (error) {
      status.textContent = error?.name === 'QuotaExceededError'
        ? 'El almacenamiento está lleno. Libera espacio o elimina alguna foto.'
        : 'No se pudo acceder al almacenamiento de fotos. Inténtalo de nuevo.';
      return false;
    } finally {
      busy = false;
      save.disabled = false;
    }
  }

  first.addEventListener('change', renderPreview);
  second.addEventListener('change', renderPreview);
  cancel.addEventListener('click', () => dialog.close());
  remove.addEventListener('click', async () => {
    if (!selectedForRemoval || busy) return;
    const { id } = selectedForRemoval;
    dialog.close();
    if (await updateCaptures(store => store.delete(id), 'Foto eliminada.')) {
      (captures.length ? manage.querySelector('summary') : fileInput).focus();
    }
  });
  fileInput.addEventListener('change', () => fileInput.setCustomValidity(''));
  form.addEventListener('submit', async event => {
    event.preventDefault();
    if (busy) return;
    const image = fileInput.files[0];
    const date = dateInput.value;
    if (!image || !imageTypes.has(image.type) || image.size === 0 || image.size > maxBytes) {
      fileInput.setCustomValidity('Elige una imagen JPG, PNG, WebP o AVIF de hasta 20 MB.');
      fileInput.reportValidity();
      return;
    }
    busy = true;
    save.disabled = true;
    try {
      const bitmap = await createImageBitmap(image);
      bitmap.close();
    } catch {
      fileInput.setCustomValidity('No se pudo leer la imagen. Prueba con otro archivo.');
      fileInput.reportValidity();
      busy = false;
      save.disabled = false;
      return;
    }
    if (await updateCaptures(store => store.add({ date, image }), 'Foto guardada.')) {
      fileInput.value = '';
    }
  });
  container.append(section);
  updateCaptures(null, '');
}
