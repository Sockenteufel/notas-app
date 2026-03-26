export function formatDate(isoString) {
  const d = new Date(isoString);
  return d.toLocaleString('es', {
    year: 'numeric', month: 'short', day: 'numeric',
    hour: '2-digit', minute: '2-digit',
  });
}

export function getPreview(content, maxLines = 7) {
  if (!content) return '';
  return content.split('\n').slice(0, maxLines).join('\n');
}

function createCard(note, onPin, onOpen) {
  const card = document.createElement('div');
  card.className = 'note-card' + (note.pinned ? ' pinned' : '');
  card.dataset.id = note.id;

  // Encabezado: título + botón pin
  const header = document.createElement('div');
  header.className = 'note-card-header';

  const title = document.createElement('div');
  title.className = 'note-title' + (!note.title ? ' empty' : '');
  title.textContent = note.title || 'Sin título';

  const btnPin = document.createElement('button');
  btnPin.className = 'btn-pin' + (note.pinned ? ' active' : '');
  btnPin.title = note.pinned ? 'Desfijar nota' : 'Fijar nota';
  btnPin.textContent = '📌';
  btnPin.addEventListener('click', (e) => {
    e.stopPropagation();
    onPin(note.id);
  });

  header.appendChild(title);
  header.appendChild(btnPin);

  // Fecha
  const date = document.createElement('div');
  date.className = 'note-date';
  date.textContent = formatDate(note.created_at);

  // Vista previa del contenido
  const preview = document.createElement('div');
  preview.className = 'note-preview';
  preview.textContent = getPreview(note.content);

  card.appendChild(header);
  card.appendChild(date);
  if (note.content) card.appendChild(preview);

  card.addEventListener('click', () => onOpen(note.id));

  return card;
}

export function renderBoard(notes, onPin, onOpen) {
  const container = document.getElementById('board');
  container.innerHTML = '';

  if (notes.length === 0) {
    container.innerHTML = `
      <div class="empty-state">
        <div class="empty-icon">📝</div>
        <p>No hay notas todavía. ¡Crea la primera!</p>
      </div>`;
    return;
  }

  const pinned   = notes.filter(n => n.pinned);
  const unpinned = notes.filter(n => !n.pinned);

  if (pinned.length > 0) {
    const label = document.createElement('div');
    label.className = 'section-label';
    label.textContent = 'Fijadas';
    container.appendChild(label);

    const list = document.createElement('div');
    list.className = 'notes-list';
    pinned.forEach(n => list.appendChild(createCard(n, onPin, onOpen)));
    container.appendChild(list);
  }

  if (unpinned.length > 0) {
    if (pinned.length > 0) {
      const label = document.createElement('div');
      label.className = 'section-label';
      label.textContent = 'Otras notas';
      container.appendChild(label);
    }

    const list = document.createElement('div');
    list.className = 'notes-list';
    unpinned.forEach(n => list.appendChild(createCard(n, onPin, onOpen)));
    container.appendChild(list);
  }
}
