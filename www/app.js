import { getAllNotes, saveNote, deleteNote } from './db.js';

const networkBadge = document.getElementById('network-badge');
const toggleOfflineBtn = document.getElementById('toggle-offline-btn');
const offlineBanner = document.getElementById('offline-banner');
const themeToggleBtn = document.getElementById('theme-toggle-btn');
const totalCountEl = document.getElementById('total-count');
const syncedCountEl = document.getElementById('synced-count');
const pendingCountEl = document.getElementById('pending-count');
const pendingPill = pendingCountEl.closest('.pending-pill');
const syncBtn = document.getElementById('sync-btn');
const noteForm = document.getElementById('note-form');
const noteInput = document.getElementById('note-input');
const noteCategory = document.getElementById('note-category');
const notesList = document.getElementById('notes-list');
const filterTabs = document.querySelectorAll('.filter-tab');
const runtimeModeEl = document.getElementById('runtime-mode');
const swStatusEl = document.getElementById('sw-status');
const toastContainer = document.getElementById('toast-container');

let simulatedOffline = false;
let currentFilter = 'all';
let notes = [];

function showToast(message, type = 'info') {
  const toast = document.createElement('div');
  toast.className = `toast ${type}`;
  toast.textContent = message;
  toastContainer.appendChild(toast);

  setTimeout(() => {
    toast.remove();
  }, 2600);
}

function initTheme() {
  const saved = localStorage.getItem('pocketnotes-theme');
  const isLight = saved === 'light';
  document.body.classList.toggle('light-theme', isLight);
  themeToggleBtn.textContent = isLight ? '🌙' : '☀️';
}

function isEffectivelyOnline() {
  return navigator.onLine && !simulatedOffline;
}

function detectRuntimeMode() {
  const isNative = Boolean(window.Capacitor && window.Capacitor.isNativePlatform && window.Capacitor.isNativePlatform());
  runtimeModeEl.textContent = isNative
    ? 'Mode : Natif Android (Capacitor)'
    : 'Mode : Web / PWA (IndexedDB)';
}

function updateNetworkUI() {
  const online = isEffectivelyOnline();
  networkBadge.className = `network-badge ${online ? 'online' : 'offline'}`;
  networkBadge.innerHTML = `<span class="pulse-dot"></span> ${online ? 'En ligne' : 'Hors ligne'}`;

  offlineBanner.classList.toggle('hidden', online);

  toggleOfflineBtn.classList.toggle('active', simulatedOffline);
  toggleOfflineBtn.textContent = simulatedOffline ? 'Repasser En ligne' : 'Simuler Hors-ligne';

  const pendingCount = notes.filter((n) => !n.synced).length;
  syncBtn.disabled = !online || pendingCount === 0;
}

function formatTime(timestamp) {
  return new Date(timestamp).toLocaleTimeString('fr-FR', {
    hour: '2-digit',
    minute: '2-digit'
  });
}

function getFilteredNotes() {
  if (currentFilter === 'pending') return notes.filter((n) => !n.synced);
  if (currentFilter === 'completed') return notes.filter((n) => n.completed);
  return notes;
}

function renderNotes() {
  const pendingCount = notes.filter((n) => !n.synced).length;
  const syncedCount = notes.length - pendingCount;

  totalCountEl.textContent = String(notes.length);
  syncedCountEl.textContent = String(syncedCount);
  pendingCountEl.textContent = String(pendingCount);
  pendingPill.classList.toggle('has-pending', pendingCount > 0);

  const visibleNotes = getFilteredNotes();

  if (visibleNotes.length === 0) {
    notesList.innerHTML = `
      <li class="empty-state">
        ${notes.length === 0
          ? 'Aucune note pour le moment.<br />Ajoutez une note en ligne ou hors ligne pour tester la persistance !'
          : 'Aucune note ne correspond à ce filtre.'}
      </li>
    `;
    updateNetworkUI();
    return;
  }

  notesList.innerHTML = '';
  for (const note of visibleNotes) {
    const li = document.createElement('li');
    li.className = `note-card ${note.completed ? 'completed' : ''}`;

    const main = document.createElement('div');
    main.className = 'note-main';

    const checkbox = document.createElement('input');
    checkbox.type = 'checkbox';
    checkbox.className = 'note-checkbox';
    checkbox.checked = note.completed;
    checkbox.addEventListener('change', () => toggleNote(note.id));

    const content = document.createElement('div');
    content.className = 'note-content';

    const textEl = document.createElement('span');
    textEl.className = 'note-text';
    textEl.textContent = note.text;

    const meta = document.createElement('div');
    meta.className = 'note-meta';

    const tag = document.createElement('span');
    tag.className = 'tag';
    tag.textContent = note.category;

    const syncBadge = document.createElement('span');
    syncBadge.className = `sync-badge ${note.synced ? 'synced' : 'pending'}`;
    syncBadge.textContent = note.synced ? '✅ Synchronisé' : '⏳ En attente de sync';

    const time = document.createElement('span');
    time.className = 'time-label';
    time.textContent = formatTime(note.createdAt);

    meta.append(tag, syncBadge, time);
    content.append(textEl, meta);
    main.append(checkbox, content);

    const delBtn = document.createElement('button');
    delBtn.type = 'button';
    delBtn.className = 'btn-delete';
    delBtn.title = 'Supprimer';
    delBtn.textContent = '✕';
    delBtn.addEventListener('click', () => removeNote(note.id));

    li.append(main, delBtn);
    notesList.appendChild(li);
  }

  updateNetworkUI();
}

async function loadNotes() {
  notes = await getAllNotes();
  renderNotes();
}

async function addNote(text, category) {
  const online = isEffectivelyOnline();
  const newNote = {
    id: crypto.randomUUID ? crypto.randomUUID() : String(Date.now()),
    text: text.trim(),
    category,
    completed: false,
    synced: online,
    createdAt: Date.now()
  };

  await saveNote(newNote);
  navigator.vibrate?.(25);
  await loadNotes();

  showToast(
    online
      ? 'Note ajoutée et synchronisée.'
      : 'Hors ligne : note sauvegardée dans IndexedDB (en attente).',
    online ? 'success' : 'warning'
  );
}

async function toggleNote(id) {
  const target = notes.find((n) => n.id === id);
  if (!target) return;

  target.completed = !target.completed;
  target.synced = isEffectivelyOnline();
  await saveNote(target);
  await loadNotes();
}

async function removeNote(id) {
  await deleteNote(id);
  await loadNotes();
  showToast('Note supprimée.');
}

async function syncPendingNotes() {
  if (!isEffectivelyOnline()) return;

  const pending = notes.filter((n) => !n.synced);
  if (pending.length === 0) return;

  syncBtn.textContent = '⏳ Sync...';
  syncBtn.disabled = true;

  await new Promise((resolve) => setTimeout(resolve, 600));

  for (const note of pending) {
    note.synced = true;
    await saveNote(note);
  }

  syncBtn.textContent = '🔄 Synchroniser';
  await loadNotes();
  showToast(`Synchronisation réussie (${pending.length} note${pending.length > 1 ? 's' : ''}).`, 'success');
}

async function registerServiceWorker() {
  if (!('serviceWorker' in navigator)) {
    swStatusEl.textContent = 'Service Worker : Non supporté';
    return;
  }

  try {
    await navigator.serviceWorker.register('./sw.js');
    swStatusEl.textContent = 'Service Worker : Actif (Offline prêt)';
  } catch {
    swStatusEl.textContent = 'Service Worker : Inactif';
  }
}

noteForm.addEventListener('submit', async (e) => {
  e.preventDefault();
  const value = noteInput.value.trim();
  if (!value) return;

  await addNote(value, noteCategory.value);
  noteInput.value = '';
  noteInput.focus();
});

themeToggleBtn.addEventListener('click', () => {
  const isLight = document.body.classList.toggle('light-theme');
  localStorage.setItem('pocketnotes-theme', isLight ? 'light' : 'dark');
  themeToggleBtn.textContent = isLight ? '🌙' : '☀️';
});

filterTabs.forEach((tab) => {
  tab.addEventListener('click', () => {
    filterTabs.forEach((t) => t.classList.remove('active'));
    tab.classList.add('active');
    currentFilter = tab.dataset.filter;
    renderNotes();
  });
});

toggleOfflineBtn.addEventListener('click', () => {
  simulatedOffline = !simulatedOffline;
  updateNetworkUI();
  if (isEffectivelyOnline()) {
    syncPendingNotes();
  } else {
    showToast('Mode hors ligne simulé activé.', 'warning');
  }
});

syncBtn.addEventListener('click', syncPendingNotes);

window.addEventListener('online', () => {
  updateNetworkUI();
  syncPendingNotes();
});

window.addEventListener('offline', () => {
  updateNetworkUI();
  showToast('Connexion perdue — passage en mode hors ligne.', 'warning');
});

// Initialisation
initTheme();
detectRuntimeMode();
registerServiceWorker();
loadNotes();
