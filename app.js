// Backend API base URL — update when backend is deployed
const API = 'http://localhost:8080';

const app = document.getElementById('app');

function escapeHtml(str) {
  if (!str) return '';
  const div = document.createElement('div');
  div.textContent = str;
  return div.innerHTML;
}

function getItemIdFromPath() {
  const parts = window.location.pathname.split('/');
  const scanIndex = parts.indexOf('scan');
  if (scanIndex !== -1 && parts[scanIndex + 1]) {
    return parts[scanIndex + 1];
  }
  return null;
}

function renderHome() {
  app.innerHTML = `
    <div class="card home-card">
      <h2>ReClaim Lite</h2>
      <p class="tagline">Scan a QR code on a lost item to help return it to its owner.</p>
    </div>
  `;
}

function renderNotFound() {
  app.innerHTML = `
    <div class="card not-found">
      <h2>Item not found</h2>
      <p class="desc">This QR code doesn't match any registered item.</p>
    </div>
  `;
}

function renderItem(item) {
  app.innerHTML = `
    <div class="card">
      <span class="category">${escapeHtml(item.category) || 'uncategorized'}</span>
      <h2>${escapeHtml(item.name)}</h2>
      <p class="desc">${escapeHtml(item.description)}</p>
    </div>
    <div class="card" id="report-section">
      <h3>Found this item?</h3>
      <p class="desc">Let the owner know where you found it.</p>
      <form id="report-form">
        <div class="field">
          <label for="finder-name">Your name (optional)</label>
          <input type="text" id="finder-name" placeholder="e.g. Max" />
        </div>
        <div class="field">
          <label for="message">Message</label>
          <textarea id="message" required placeholder="e.g. Found at Zurich HB, platform 7"></textarea>
        </div>
        <div id="error"></div>
        <button type="submit">Send report</button>
      </form>
    </div>
  `;

  document.getElementById('report-form').addEventListener('submit', async (e) => {
    e.preventDefault();
    const finderName = document.getElementById('finder-name').value;
    const message = document.getElementById('message').value;

    if (!message.trim()) return;

    try {
      const res = await fetch(API + '/api/items/' + item.id + '/reports', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ finderName, message }),
      });

      if (!res.ok) throw new Error();

      document.getElementById('report-section').outerHTML = `
        <div class="card success-card">
          <h3>Thank you!</h3>
          <p>The owner has been notified.</p>
        </div>
      `;
    } catch {
      document.getElementById('error').innerHTML =
        '<p class="error-text">Failed to send report. Please try again.</p>';
    }
  });
}

async function init() {
  const itemId = getItemIdFromPath();

  if (!itemId) {
    renderHome();
    return;
  }

  try {
    const res = await fetch(API + '/api/items/' + itemId);
    if (!res.ok) throw new Error();
    const item = await res.json();
    renderItem(item);
  } catch {
    renderNotFound();
  }
}

init();
