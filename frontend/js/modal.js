import { formatDate } from './render.js';

let _onSave   = null;
let _onDelete = null;
let _pinnedState = false;
let _currentNote = null;   // nota activa en modo lectura
let _mode = 'read';        // 'read' | 'edit'

const overlay      = () => document.getElementById('modal-overlay');
const inputTitle   = () => document.getElementById('modal-title');
const inputContent = () => document.getElementById('modal-content');
const btnPin       = () => document.getElementById('btn-modal-pin');
const btnDelete    = () => document.getElementById('btn-modal-delete');
const btnEdit      = () => document.getElementById('btn-modal-edit');
const btnSave      = () => document.getElementById('btn-modal-save');
const modalHeading = () => document.getElementById('modal-heading');
const readView     = () => document.getElementById('read-view');
const editView     = () => document.getElementById('edit-view');
const readTitle    = () => document.getElementById('read-title');
const readDate     = () => document.getElementById('read-date');
const readContent  = () => document.getElementById('read-content');

export function initModal() {
  overlay().addEventListener('click', (e) => {
    if (e.target === overlay()) closeModal();
  });

  document.getElementById('btn-modal-close').addEventListener('click', closeModal);

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') closeModal();
  });

  btnPin().addEventListener('click', () => {
    _pinnedState = !_pinnedState;
    updatePinButton();
  });

  btnEdit().addEventListener('click', () => {
    enterEditMode();
  });

  btnSave().addEventListener('click', () => {
    const data = {
      title:   inputTitle().value.trim(),
      content: inputContent().value,
      pinned:  _pinnedState,
    };
    _onSave && _onSave(data);
  });

  btnDelete().addEventListener('click', () => {
    if (confirm('¿Eliminar esta nota? Esta acción no se puede deshacer.')) {
      _onDelete && _onDelete();
    }
  });
}

function setMode(mode) {
  _mode = mode;

  if (mode === 'read') {
    readView().style.display = 'block';
    editView().style.display = 'none';
    btnPin().style.display   = 'none';
    btnEdit().style.display  = 'inline-flex';
    btnSave().style.display  = 'none';
    modalHeading().textContent = 'Nota';
  } else {
    readView().style.display = 'none';
    editView().style.display = 'block';
    btnPin().style.display   = 'inline-flex';
    btnEdit().style.display  = 'none';
    btnSave().style.display  = 'inline-flex';
    modalHeading().textContent = _currentNote ? 'Editar nota' : 'Nueva nota';
    setTimeout(() => inputTitle().focus(), 50);
  }
}

function populateReadView(note) {
  readTitle().textContent   = note.title || 'Sin título';
  readTitle().classList.toggle('empty', !note.title);
  readDate().textContent    = 'Creada: ' + formatDate(note.created_at);
  readContent().textContent = note.content || '';
  readContent().style.display = note.content ? 'block' : 'none';
}

function enterEditMode() {
  if (_currentNote) {
    inputTitle().value   = _currentNote.title   || '';
    inputContent().value = _currentNote.content || '';
    _pinnedState = _currentNote.pinned || false;
    updatePinButton();
  }
  setMode('edit');
}

function updatePinButton() {
  const btn = btnPin();
  if (_pinnedState) {
    btn.classList.add('active');
    btn.innerHTML = '📌 Fijada';
  } else {
    btn.classList.remove('active');
    btn.innerHTML = '📌 Fijar';
  }
}

export function openModal({ note = null, onSave, onDelete }) {
  _onSave      = onSave;
  _onDelete    = onDelete;
  _currentNote = note;

  if (note) {
    // Nota existente: abrir en modo lectura
    _pinnedState = note.pinned || false;
    populateReadView(note);
    btnDelete().style.display = 'inline-flex';
    setMode('read');
  } else {
    // Nota nueva: abrir directamente en modo edicion
    inputTitle().value   = '';
    inputContent().value = '';
    _pinnedState = false;
    updatePinButton();
    btnDelete().style.display = 'none';
    setMode('edit');
  }

  overlay().classList.add('open');
}

export function closeModal() {
  overlay().classList.remove('open');
  _onSave      = null;
  _onDelete    = null;
  _currentNote = null;
}
