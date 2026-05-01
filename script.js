/* ══════════════════════════════════════════════════════════
   SMART SALON — script.js
   Updated: multi-service selection, AI fab morph, no style-picker
══════════════════════════════════════════════════════════ */

/* ─────────────────────────────────────────
   1. NAVBAR SCROLL
───────────────────────────────────────── */
const nav = document.getElementById('navbar');

window.addEventListener('scroll', () => {
  nav.classList.toggle('scrolled', window.scrollY > 60);
}, { passive: true });


/* ─────────────────────────────────────────
   2. INTERSECTION OBSERVER — fade-up
───────────────────────────────────────── */
const obs = new IntersectionObserver(
  (entries) => entries.forEach(e => { if (e.isIntersecting) e.target.classList.add('vis'); }),
  { threshold: 0.1 }
);
document.querySelectorAll('.fu').forEach(el => obs.observe(el));


/* ─────────────────────────────────────────
   3. DEFAULT DATE in modal (tomorrow)
───────────────────────────────────────── */
const tm = new Date();
tm.setDate(tm.getDate() + 1);
const dateInput = document.getElementById('m-date');
if (dateInput) dateInput.value = tm.toISOString().split('T')[0];


/* ─────────────────────────────────────────
   4. AI ASSISTANT FAB — scroll morph
   • Collapses to circle while scrolling
   • Expands back to pill when scroll stops
───────────────────────────────────────── */
const aiFab = document.getElementById('ai-fab');
let scrollEndTimer = null;

window.addEventListener('scroll', () => {
  if (!aiFab) return;

  // Collapse immediately on scroll start
  aiFab.classList.add('collapsed');

  // Clear previous timer; restart on every scroll event
  clearTimeout(scrollEndTimer);

  // Expand again ~600 ms after scrolling stops
  scrollEndTimer = setTimeout(() => {
    aiFab.classList.remove('collapsed');
  }, 600);
}, { passive: true });


/* ─────────────────────────────────────────
   5. SERVICE SELECTION — multi-select
   • Toggle add/remove per card
   • Prevent duplicate
   • Show summary bar with chips
   • Remove style-picker entirely
───────────────────────────────────────── */
const servicePrices = {
  'Haircut':       299,
  'Beard Grooming':249,
  'Styling':       349,
  'Shaving':       199,
};

// State: array of { name, price } objects
let selectedServices = [];

/**
 * Toggle a service card on/off.
 * @param {HTMLElement} card  - The clicked .svc-card element
 * @param {string}      name  - Service name
 * @param {string}      price - Price string e.g. "₹299"
 */
function toggleService(card, name, price) {
  const idx = selectedServices.findIndex(s => s.name === name);

  if (idx === -1) {
    // Add service
    selectedServices.push({ name, price });
    card.classList.add('selected');
    updateSvcButton(card, true);
  } else {
    // Remove service
    selectedServices.splice(idx, 1);
    card.classList.remove('selected');
    updateSvcButton(card, false);
  }

  renderSummaryBar();
  syncConfirmation();
}

/** Update the button text inside a service card. */
function updateSvcButton(card, isSelected) {
  const btn = card.querySelector('.svc-btn');
  if (!btn) return;
  btn.textContent = isSelected ? 'Remove' : 'Add Service';
}

/** Re-render the sticky summary bar above the grid. */
function renderSummaryBar() {
  const bar    = document.getElementById('svc-summary');
  const chips  = document.getElementById('svc-chips');
  if (!bar || !chips) return;

  if (selectedServices.length === 0) {
    bar.style.display = 'none';
    chips.innerHTML   = '';
    return;
  }

  bar.style.display = '';
  chips.innerHTML = selectedServices.map(s => `
    <span class="svc-chip">
      ${s.name}
      <button class="svc-chip-remove" onclick="removeServiceByName('${s.name}')" title="Remove">✕</button>
    </span>
  `).join('');
}

/** Remove a service by name (called from chip × button). */
function removeServiceByName(name) {
  const idx = selectedServices.findIndex(s => s.name === name);
  if (idx === -1) return;

  selectedServices.splice(idx, 1);

  // Deselect matching card
  document.querySelectorAll('.svc-card').forEach(card => {
    const btn = card.querySelector('.svc-btn');
    if (card.querySelector('.svc-name')?.textContent.trim() === name) {
      card.classList.remove('selected');
      if (btn) btn.textContent = 'Add Service';
    }
  });

  renderSummaryBar();
  syncConfirmation();
}

/** Scroll to barbers section (proceed button). */
function proceedToBarbers() {
  const barbersSection = document.getElementById('barbers');
  if (barbersSection) barbersSection.scrollIntoView({ behavior: 'smooth' });
}


/* ─────────────────────────────────────────
   6. BARBER SELECTION
───────────────────────────────────────── */
let currentBarber = '';

/**
 * @param {HTMLElement} card
 * @param {string}      name
 */
function selectBarber(card, name) {
  document.querySelectorAll('.barber-card').forEach(c => c.classList.remove('selected'));
  card.classList.add('selected');
  currentBarber = name;

  syncConfirmation();

  // Scroll to confirmation after short delay
  setTimeout(() => {
    const conf = document.getElementById('confirmation');
    if (conf) conf.scrollIntoView({ behavior: 'smooth' });
  }, 380);
}


/* ─────────────────────────────────────────
   7. SYNC CONFIRMATION CARD
   Builds service string + total from state
───────────────────────────────────────── */
function syncConfirmation() {
  const svcEl   = document.getElementById('cr-service');
  const barberEl = document.getElementById('cr-barber');
  const totalEl  = document.getElementById('cr-total');

  if (svcEl) {
    svcEl.textContent = selectedServices.length > 0
      ? selectedServices.map(s => s.name).join(' + ')
      : '—';
  }

  if (barberEl) {
    barberEl.textContent = currentBarber || '—';
  }

  if (totalEl) {
    if (selectedServices.length > 0) {
      const sum = selectedServices.reduce((acc, s) => acc + servicePrices[s.name], 0);
      totalEl.textContent = '₹' + sum;
    } else {
      totalEl.textContent = '—';
    }
  }

  // Reset success state if visible
  const success = document.getElementById('conf-success');
  const confMain = document.getElementById('conf-main');
  if (success && confMain) {
    success.classList.remove('show');
    confMain.style.display = '';
  }
}


/* ─────────────────────────────────────────
   8. CONFIRM APPOINTMENT
───────────────────────────────────────── */
function doConfirm() {
  const confMain = document.getElementById('conf-main');
  const success  = document.getElementById('conf-success');
  if (!confMain || !success) return;
  confMain.style.display = 'none';
  success.classList.add('show');
}


/* ─────────────────────────────────────────
   9. BOOKING MODAL
───────────────────────────────────────── */
function openModal() {
  const bg = document.getElementById('modal-bg');
  if (bg) bg.classList.add('show');
}

function closeModal() {
  const bg = document.getElementById('modal-bg');
  if (bg) bg.classList.remove('show');
}

function outsideClose(e) {
  if (e.target === document.getElementById('modal-bg')) closeModal();
}

function submitModal() {
  const svcRaw  = document.getElementById('m-service')?.value || '';
  const barber  = document.getElementById('m-barber')?.value  || '';
  const time    = document.getElementById('m-time')?.value    || '';
  const dateVal = document.getElementById('m-date')?.value    || '';

  // Parse service name
  const svcName = svcRaw.split('—')[0].trim();

  // Parse price
  const priceMatch = svcRaw.match(/₹(\d+)/);
  const price = priceMatch ? '₹' + priceMatch[1] : '—';

  // Format date
  let dateStr = '—';
  if (dateVal) {
    const d = new Date(dateVal + 'T00:00:00');
    dateStr = d.toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' });
  }

  // Update confirmation card
  const set = (id, val) => { const el = document.getElementById(id); if (el) el.textContent = val; };
  set('cr-service', svcName);
  set('cr-barber',  barber);
  set('cr-date',    dateStr);
  set('cr-time',    time);
  set('cr-total',   price);

  // Reset success state
  const confMain = document.getElementById('conf-main');
  const success  = document.getElementById('conf-success');
  if (confMain) confMain.style.display = '';
  if (success)  success.classList.remove('show');

  closeModal();
  const conf = document.getElementById('confirmation');
  if (conf) conf.scrollIntoView({ behavior: 'smooth' });
}


/* ─────────────────────────────────────────
   10. CHAT — floating AI assistant
───────────────────────────────────────── */
let chatOpen = false;

function toggleChat() {
  chatOpen = !chatOpen;
  const popup  = document.getElementById('chat-popup');
  const fabIcon = document.getElementById('fab-icon');

  if (!popup || !fabIcon) return;

  popup.classList.toggle('open', chatOpen);
  fabIcon.className = chatOpen ? 'fa fa-times' : 'fa fa-comment-dots';
}

function sendMsg() {
  const inp = document.getElementById('chat-input');
  if (!inp) return;

  const text = inp.value.trim();
  if (!text) return;
  inp.value = '';

  appendMsg('user', text);
  showTyping();
}

function showTyping() {
  const body     = document.getElementById('chat-body');
  const typingId = 'typing-' + Date.now();
  const tdiv     = document.createElement('div');

  tdiv.className = 'msg bot';
  tdiv.id        = typingId;
  tdiv.innerHTML = `
    <div class="bot-ico"><i class="fa fa-robot"></i></div>
    <div class="bubble">
      <div class="typing">
        <div class="t-dot"></div>
        <div class="t-dot"></div>
        <div class="t-dot"></div>
      </div>
    </div>`;

  body.appendChild(tdiv);
  body.scrollTop = body.scrollHeight;

  // Simulate response delay
  setTimeout(() => {
    const el = document.getElementById(typingId);
    if (el) el.remove();

    const lastUser = body.querySelector('.msg.user:last-of-type .bubble')?.innerHTML || '';
    const reply    = buildReply(lastUser.toLowerCase());

    appendMsg('bot', reply.text);

    if (reply.action === 'book') {
      applyBookingFromChat(reply.data);
      setTimeout(() => {
        toggleChat();
        const conf = document.getElementById('confirmation');
        if (conf) conf.scrollIntoView({ behavior: 'smooth' });
      }, 1100);
    }
  }, 1500);
}

/** Append a chat bubble. */
function appendMsg(role, html) {
  const body = document.getElementById('chat-body');
  if (!body) return;

  const d = document.createElement('div');
  d.className = `msg ${role}`;
  d.innerHTML = role === 'bot'
    ? `<div class="bot-ico"><i class="fa fa-robot"></i></div><div class="bubble">${html}</div>`
    : `<div class="bubble">${html}</div>`;

  body.appendChild(d);
  body.scrollTop = body.scrollHeight;
}

/** Simple NLP reply builder. */
function buildReply(t) {
  const BARBERS = { atul: 'Atul Sharma', rahul: 'Rahul Verma', karan: 'Karan Mehta', dev: 'Dev Patel' };
  const SERVICES = { haircut: 'Haircut', beard: 'Beard Grooming', shave: 'Shaving', shaving: 'Shaving', styling: 'Styling', style: 'Styling' };

  const isBooking = ['book', 'haircut', 'beard', 'shave', 'styling', 'style', 'appointment'].some(k => t.includes(k));

  if (isBooking) {
    // Detect barber
    const barber = Object.entries(BARBERS).find(([k]) => t.includes(k))?.[1] || 'Atul Sharma';

    // Detect service
    const svc = Object.entries(SERVICES).find(([k]) => t.includes(k))?.[1] || 'Haircut';

    // Detect time (e.g. "4pm", "3:00 pm", "11am")
    const timeRaw = t.match(/(\d{1,2})(?::(\d{2}))?\s*(am|pm)/i);
    let time = '4:00 PM';
    if (timeRaw) {
      const h   = timeRaw[1];
      const min = timeRaw[2] || '00';
      const meridiem = timeRaw[3].toUpperCase();
      time = `${h}:${min} ${meridiem}`;
    }

    return {
      text: `✅ Got it! I've set up a <strong>${svc}</strong> with <strong>${barber}</strong> at <strong>${time}</strong>.<br>Taking you to confirmation…`,
      action: 'book',
      data: { svc, barber, time }
    };
  }

  if (/price|cost|how much|rate/.test(t)) {
    return { text: '💰 Haircut ₹299 · Beard Grooming ₹249 · Styling ₹349 · Shaving ₹199.<br>Which would you like?' };
  }

  if (/available|slot|timing|when/.test(t)) {
    return { text: '📅 Open slots today: <strong>2 PM, 4 PM, 6 PM, 7 PM</strong>. Which works for you?' };
  }

  if (/hi|hello|hey/.test(t)) {
    return { text: 'Hello! 👋 How can I help you today?<br>Try: <em>"Book 4pm haircut with Atul"</em>' };
  }

  return { text: 'I can help you book an appointment.<br>Try: <em>"Book 3pm beard with Rahul"</em> or ask about prices.' };
}

/** Apply booking from AI chat into the confirmation card. */
function applyBookingFromChat({ svc, barber, time }) {
  const set = (id, val) => { const el = document.getElementById(id); if (el) el.textContent = val; };

  set('cr-service', svc);
  set('cr-barber',  barber);
  set('cr-time',    time);
  set('cr-total',   svc ? '₹' + (servicePrices[svc] || 299) : '—');

  // Reset date row if it shows a placeholder
  const dateEl = document.getElementById('cr-date');
  if (dateEl && dateEl.textContent === '—') {
    const tomorrow = new Date();
    tomorrow.setDate(tomorrow.getDate() + 1);
    dateEl.textContent = tomorrow.toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' });
  }

  // Reset success state
  const confMain = document.getElementById('conf-main');
  const success  = document.getElementById('conf-success');
  if (confMain) confMain.style.display = '';
  if (success)  success.classList.remove('show');
}
