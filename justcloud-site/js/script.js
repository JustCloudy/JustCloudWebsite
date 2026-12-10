/* ==========================================================================
   JUSTCLOUD — script.js
   Hero wordmark sizing + contact form (validation, sending, success screen).

   MAKE THE FORM SEND EMAIL — pick ONE:

   A) Web3Forms (recommended: free, 250 messages/month, no account)
      1. Go to https://web3forms.com, enter the inbox that should receive
         the briefs, and they email you an access key.
      2. Paste it below as WEB3FORMS_KEY. Done.

   B) Formspree (free, 50 messages/month, has a dashboard)
      1. Create a form at https://formspree.io and copy its endpoint.
      2. Paste it below as FORMSPREE_ENDPOINT.

   With neither set, "Send it" opens the visitor's own mail app with the
   brief filled in, so no message is ever lost.
   ========================================================================== */

const WEB3FORMS_KEY = '2e558b24-3609-43e1-ad00-d18e345e24c2';        // e.g. 'a1b2c3d4-e5f6-...'
const FORMSPREE_ENDPOINT = '';   // e.g. 'https://formspree.io/f/abcdwxyz'
const FALLBACK_EMAIL = 'hribar.hal@gmail.com';
const MIN_MESSAGE = 20;

/* ---------- Hero wordmark: fill the screen edge to edge ---------- */
(() => {
  const word = document.querySelector('.wordmark');
  if (!word) return;
  const fit = () => {
    const box = word.parentElement.parentElement; /* .hero__brand */
    const cs = getComputedStyle(box);
    const target = box.clientWidth - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight);
    word.style.fontSize = '100px';
    const width = word.getBoundingClientRect().width;
    if (width > 0) word.style.fontSize = `${(100 * target) / width}px`;
  };
  let raf = 0;
  const queue = () => { cancelAnimationFrame(raf); raf = requestAnimationFrame(fit); };
  (document.fonts ? document.fonts.ready : Promise.resolve()).then(fit);
  window.addEventListener('resize', queue);
})();

(() => {
  const form = document.getElementById('brief');
  if (!form) return;

  const success = document.getElementById('success');
  const status = document.getElementById('form-status');
  const sendBtn = form.querySelector('.btn-send');
  const needGroup = document.getElementById('need-group');
  const fields = {
    name: form.elements.name,
    email: form.elements.email,
    message: form.elements.message,
  };
  const counter = document.getElementById('message-help');
  const defaultStatus = status.textContent;
  const provider = WEB3FORMS_KEY.trim()
    ? { url: 'https://api.web3forms.com/submit', key: WEB3FORMS_KEY.trim() }
    : FORMSPREE_ENDPOINT.trim() ? { url: FORMSPREE_ENDPOINT.trim() } : null;

  /* Preselect "What do you need?" from contact.html?need=exclusive|custom|collab */
  const preset = { exclusive: 'Exclusive beat', custom: 'Custom production', collab: 'Collab' }[
    new URLSearchParams(location.search).get('need')
  ];
  if (preset) {
    const radio = form.querySelector(`input[name="need"][value="${preset}"]`);
    if (radio) radio.checked = true;
  }

  /* ---------- errors ---------- */
  const setError = (key, msg) => {
    const el = document.getElementById(`${key}-error`);
    if (el) el.textContent = msg || '';
    if (key === 'need') needGroup.setAttribute('aria-invalid', msg ? 'true' : 'false');
    else fields[key].setAttribute('aria-invalid', msg ? 'true' : 'false');
  };

  const validate = () => {
    const errors = {};
    if (!form.querySelector('input[name="need"]:checked')) errors.need = 'Pick what you need.';
    if (!fields.name.value.trim()) errors.name = 'Tell us who you are.';
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(fields.email.value.trim())) errors.email = 'That email doesn’t look right.';
    if (fields.message.value.trim().length < MIN_MESSAGE) errors.message = 'Give it at least a couple of sentences.';
    ['need', 'name', 'email', 'message'].forEach((k) => setError(k, errors[k]));
    return errors;
  };

  /* clear an error as soon as the visitor fixes that field */
  Object.entries(fields).forEach(([key, input]) => {
    input.addEventListener('input', () => setError(key, ''));
  });
  needGroup.addEventListener('change', () => setError('need', ''));

  /* message counter */
  const updateCounter = () => {
    const len = fields.message.value.trim().length;
    counter.textContent = len < MIN_MESSAGE ? `${len} / ${MIN_MESSAGE} min` : `${len} characters`;
  };
  fields.message.addEventListener('input', updateCounter);
  updateCounter();

  /* ---------- states ---------- */
  const setStatus = (text, isError = false) => {
    status.textContent = text;
    status.classList.toggle('is-error', isError);
  };

  const showSuccess = () => {
    document.getElementById('success-name').textContent = fields.name.value.trim();
    document.getElementById('success-email').textContent = fields.email.value.trim();
    form.hidden = true;
    success.hidden = false;
    success.focus();
  };

  document.getElementById('send-another').addEventListener('click', () => {
    form.reset();
    ['need', 'name', 'email', 'message'].forEach((k) => setError(k, ''));
    updateCounter();
    setStatus(defaultStatus);
    success.hidden = true;
    form.hidden = false;
    fields.name.focus();
  });

  /* Fallback while Formspree isn't set up: open the mail app with the brief */
  const openMailApp = () => {
    const data = new FormData(form);
    const body = [
      `Need: ${data.get('need')}`,
      `Name: ${data.get('name')}`,
      `Email: ${data.get('email')}`,
      data.get('artist') ? `Artist / project: ${data.get('artist')}` : '',
      data.get('links') ? `Links: ${data.get('links')}` : '',
      '',
      data.get('message'),
    ].filter((line, i) => line !== '' || i === 5).join('\n');
    const subject = `Brief: ${data.get('need')} — ${data.get('name')}`;
    window.location.href = `mailto:${FALLBACK_EMAIL}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
  };

  /* ---------- submit ---------- */
  form.addEventListener('submit', async (event) => {
    event.preventDefault();
    const errors = validate();
    const firstBad = Object.keys(errors)[0];
    if (firstBad) {
      const target = firstBad === 'need' ? needGroup.querySelector('input') : fields[firstBad];
      target.focus();
      setStatus('Check the highlighted fields.', true);
      return;
    }

    /* bots fill the hidden field; humans never see it */
    if (form.elements._gotcha && form.elements._gotcha.value) { showSuccess(); return; }

    if (!provider) {
      openMailApp();
      setStatus('Your mail app should open with the brief filled in.');
      return;
    }

    const data = new FormData(form);
    data.delete('_gotcha');
    const subject = `New brief: ${data.get('need')} from ${data.get('name')}`;
    if (provider.key) {
      data.append('access_key', provider.key);
      data.append('subject', subject);
      data.append('from_name', 'JustCloud website');
      data.append('replyto', data.get('email'));
    } else {
      data.set('_subject', subject);
      data.append('_replyto', data.get('email'));
    }

    sendBtn.disabled = true;
    sendBtn.textContent = 'Sending…';
    setStatus('Sending…');
    try {
      const res = await fetch(provider.url, { method: 'POST', body: data, headers: { Accept: 'application/json' } });
      const json = await res.json().catch(() => ({}));
      if (!res.ok || json.success === false) throw new Error(json.message || `HTTP ${res.status}`);
      showSuccess();
    } catch (err) {
      setStatus(`Couldn’t send that. Try again, or email ${FALLBACK_EMAIL} directly.`, true);
    } finally {
      sendBtn.disabled = false;
      sendBtn.textContent = 'Send it';
    }
  });
})();
