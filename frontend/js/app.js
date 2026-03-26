import { api }                    from './api.js';
import { renderBoard }             from './render.js';
import { initModal, openModal, closeModal } from './modal.js';

let notes = [];

async function loadNotes() {
  notes = await api.getAll();
  renderBoard(notes, handlePin, handleOpen);
}

async function handlePin(id) {
  await api.togglePin(id);
  await loadNotes();
}

async function handleOpen(id) {
  const note = notes.find(n => n.id === id);
  if (!note) return;

  openModal({
    note,
    onSave: async (data) => {
      await api.update(id, data);
      closeModal();
      await loadNotes();
    },
    onDelete: async () => {
      await api.delete(id);
      closeModal();
      await loadNotes();
    },
  });
}

function handleNew() {
  openModal({
    note: null,
    onSave: async (data) => {
      await api.create(data);
      closeModal();
      await loadNotes();
    },
    onDelete: null,
  });
}

document.addEventListener('DOMContentLoaded', () => {
  initModal();
  document.getElementById('btn-new').addEventListener('click', handleNew);
  loadNotes();
});
