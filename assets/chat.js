// AOC Digital - "Let's Talk" chat panel on every page.
// Rule-based assistant with fixed, approved answers (no AI model, nothing sent to third parties
// except the final message, which goes to our Formspree inbox when the visitor presses Send).
(function () {
  const FORM_URL = typeof FORM !== 'undefined' ? FORM : 'https://formspree.io/f/xbgywrvy';
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const onContact = /contact\.html$/.test(location.pathname);
  const KEY = 'aoc-chat-v1';

  const MENU = ['Book a demo', 'AI engineering project', 'Website or digital service', 'Free accessibility review', 'Ask a question'];
  const SECTORS = ['Healthcare', 'Public sector', 'Private company', 'Startup', 'Other'];
  const FAQ = [
    [/price|pricing|cost|quote|budget|how much|fee/, 'It depends on scope. We usually start with a small, fixed-scope pilot so you can see results before a larger commitment. Share a few details and we will send you an estimate.'],
    [/ai engineer|engineering|llm|model|rag|agent|automat|chatgpt|gpt|machine learning|\bml\b|\bai\b/, 'Our AI engineers design and build AI features around your own data: search and question answering, assistants connected to your systems and automation of repetitive steps. We test accuracy, safety and cost before launch, and can run open models on your own infrastructure.'],
    [/private|data|server|cloud|secur|privacy|where.*run|host/, 'The Private AI Assistant runs on your own server or a private cloud you control. Documents are indexed there and are not sent to public AI services, and every answer shows its source.'],
    [/offline|internet|meeting|transcri|field|site visit|record/, 'The Meeting & Field Assistant runs locally on a laptop or office machine. It transcribes, summarizes and drafts reports with no internet connection, so recordings stay on the device.'],
    [/startup|mvp|first version|early.stage|founder/, 'Yes, we work with startups. We can help build the first version of your product, add AI features and set up testing so releases stay reliable as you grow.'],
    [/accessib|aoda|wcag|pdf|screen reader|disabilit/, 'We design for WCAG 2.1 AA and AODA, and we fix PDFs and documents so screen reader users can read them. We also offer a free review of your home page and one key page.'],
    [/how long|timeline|time frame|timeframe|weeks|months|deadline|when can/, 'Timelines depend on scope. We agree on one after a short conversation, and we always start with a small first step such as a pilot or a single journey.'],
    [/toronto|canada|ontario|located|location|where are you|office/, 'We are based in Toronto, Ontario, and work with teams across Ontario and Canada.'],
    [/health|clinic|hospital|patient/, 'We help healthcare teams with patient portals, digital intake and private AI assistants that answer staff questions from internal policies, with data kept in their own environment.'],
    [/government|public sector|municipal|ministry|city/, 'We help public sector teams move paper and email processes to accessible online forms, track applications and test services before launch.']
  ];

  let st = { open: false, msgs: [], mode: 'menu', lead: {}, quick: MENU };
  try { const s = JSON.parse(sessionStorage.getItem(KEY)); if (s && s.msgs) st = s; } catch (e) {}
  const save = () => { try { sessionStorage.setItem(KEY, JSON.stringify(st)); } catch (e) {} };

  // ---------- markup ----------
  const launch = document.createElement('button');
  launch.id = 'chat-launch'; launch.type = 'button';
  launch.setAttribute('aria-controls', 'chat-panel'); launch.setAttribute('aria-expanded', 'false');
  launch.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 5h16v11H9l-5 4z"/></svg><span>Chat with us</span>';
  const panel = document.createElement('div');
  panel.id = 'chat-panel'; panel.setAttribute('role', 'dialog'); panel.setAttribute('aria-labelledby', 'chat-title'); panel.hidden = true;
  panel.innerHTML =
    '<div class=chat-head><span class=chat-av aria-hidden=true>AOC</span><div><strong id=chat-title>Let’s talk</strong><small><span class=dot aria-hidden=true></span>Assistant online · our team replies by email</small></div>' +
    '<button type=button class=chat-x aria-label="Close chat">×</button></div>' +
    '<div class=chat-log id=chat-log role=log aria-live=polite aria-relevant=additions></div>' +
    '<div class=chat-quick id=chat-quick></div>' +
    '<form class=chat-form id=chat-form autocomplete=off><label for=chat-in class=sr>Type your message</label>' +
    '<input id=chat-in maxlength=1500 placeholder="Type your message…"><button type=submit aria-label="Send message"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 12l18-8-7 18-3-7z"/></svg></button></form>' +
    '<p class=chat-foot>Automated assistant with fixed answers. Messages you send reach our team by email. <a href="privacy.html">Privacy</a></p>';
  document.body.append(panel, launch);
  const log = panel.querySelector('#chat-log'), quick = panel.querySelector('#chat-quick'), form = panel.querySelector('#chat-form'), input = panel.querySelector('#chat-in');

  const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  function draw(m) {
    const d = document.createElement('div');
    d.className = 'msg ' + m.who;
    d.innerHTML = (m.who === 'bot' ? '<span class=sr>AOC Digital: </span>' : '<span class=sr>You: </span>') + esc(m.text) +
      (m.link ? ' <a href="' + m.link[1] + '">' + esc(m.link[0]) + '</a>' : '');
    log.appendChild(d); log.scrollTop = log.scrollHeight;
  }
  function showQuick(list) {
    st.quick = list || []; save();
    quick.innerHTML = st.quick.map(q => '<button type=button>' + esc(q) + '</button>').join('');
    quick.querySelectorAll('button').forEach(b => b.onclick = () => handle(b.textContent, true));
  }
  let queue = Promise.resolve();
  function bot(text, list, link) {
    queue = queue.then(() => new Promise(res => {
      quick.innerHTML = '';
      const typing = document.createElement('div'); typing.className = 'msg bot typing'; typing.setAttribute('aria-hidden', 'true'); typing.innerHTML = '<i></i><i></i><i></i>';
      log.appendChild(typing); log.scrollTop = log.scrollHeight;
      setTimeout(() => { typing.remove(); const m = { who: 'bot', text, link }; st.msgs.push(m); draw(m); if (list !== undefined) showQuick(list); save(); res(); }, still ? 0 : 450);
    }));
  }
  function me(text) { const m = { who: 'me', text }; st.msgs.push(m); draw(m); save(); }

  // ---------- conversation ----------
  function start() {
    st.msgs = []; st.mode = 'menu'; st.lead = {}; log.innerHTML = '';
    bot('Hi! I’m the AOC Digital assistant. We build digital services, AI solutions and private AI assistants for healthcare, public sector, private companies and startups.');
    bot('How can we help today?', MENU);
  }
  function lead(topic, msg) {
    st.lead = { topic, message: msg || '' }; st.mode = 'name';
    bot('Great, let’s get you connected with our team. What is your name?', []);
  }
  function answer(text) {
    const t = text.toLowerCase();
    if (/^(hi|hello|hey|good (morning|afternoon|evening))\b/.test(t)) return bot('Hello! What would you like to know? You can also pick an option below.', MENU);
    if (/human|person|someone|talk to|call|email|contact|reach|meeting with/.test(t) && !/meeting assistant/.test(t)) return lead('General inquiry', text);
    const hit = FAQ.find(([re]) => re.test(t));
    if (hit) { bot(hit[1]); return bot('Would you like to send your question to our team?', ['Send to our team', 'Ask another question', 'Main menu']); }
    st.lastQ = text;
    bot('I don’t have a ready answer for that, but our team can help.', ['Send to our team', 'Main menu']);
  }
  function handle(text, fromButton) {
    text = text.trim(); if (!text) return;
    me(text);
    const L = st.lead;
    if (fromButton && text === 'Main menu') { st.mode = 'menu'; return bot('Sure. How can we help?', MENU); }
    if (fromButton && text === 'Start over') return start();
    if (fromButton && text === 'Ask another question') { st.mode = 'ask'; return bot('Go ahead, type your question.', ['Main menu']); }
    if (fromButton && text === 'Send to our team') return lead('Question from chat', st.lastQ || '');
    switch (st.mode) {
      case 'menu':
        if (!fromButton) { st.lastQ = text; return answer(text); }
        if (text === 'Book a demo') { st.mode = 'demo'; return bot('Which solution would you like to see?', ['Private AI Assistant', 'Meeting & Field Assistant', 'Website Assistant', 'Main menu']); }
        if (text === 'AI engineering project') { bot('Our AI engineers design, build and test AI features around your data, from document search to assistants connected to your systems.'); return lead('AI engineering project'); }
        if (text === 'Website or digital service') { bot('We build accessible websites, secure intake forms and modernize services step by step.'); return lead('Website or digital service'); }
        if (text === 'Free accessibility review') return bot('We review your home page and one key page and email you a short summary. The request form asks for your website address:', ['Main menu'], ['Open the review form', 'free-review.html']);
        if (text === 'Ask a question') { st.mode = 'ask'; return bot('Sure, type your question below.', ['Main menu']); }
        if (text === 'Send to our team') return lead('Question from chat', st.lastQ || '');
        if (text === 'Ask another question') { st.mode = 'ask'; return bot('Go ahead, type your question.', ['Main menu']); }
        return answer(text);
      case 'ask':
        st.mode = 'menu'; st.lastQ = text; return answer(text);
      case 'demo':
        return lead('Demo: ' + text);
      case 'name':
        L.name = text.slice(0, 100); st.mode = 'email';
        return bot('Nice to meet you, ' + L.name + '. What email should we reply to?', []);
      case 'email':
        if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(text)) return bot('That doesn’t look like an email address. Could you check it?', []);
        L.email = text; st.mode = 'sector';
        return bot('Thanks. Which best describes your organization?', SECTORS);
      case 'sector':
        L.sector = text.slice(0, 60);
        if (L.message) { st.mode = 'confirm'; return summary(); }
        st.mode = 'msg';
        return bot('Tell us a little about your project or question.', []);
      case 'msg':
        L.message = text; st.mode = 'confirm'; return summary();
      case 'confirm':
        if (text === 'Send') return send();
        if (text === 'Edit details') return lead(L.topic, L.message);
        if (!fromButton) { L.message = (L.message ? L.message + '\n' : '') + text; return summary(); }
        return summary();
      case 'done':
        st.mode = 'menu'; return answer(text);
    }
  }
  function summary() {
    const L = st.lead;
    bot('Here is what we will send: ' + L.topic + ' · ' + L.name + ' · ' + L.email + ' · ' + L.sector + ' · “' + L.message.slice(0, 160) + (L.message.length > 160 ? '…' : '') + '”', ['Send', 'Edit details', 'Main menu']);
  }
  async function send() {
    const L = st.lead;
    bot('Sending…', []);
    await queue;
    const fd = new FormData();
    fd.append('name', L.name); fd.append('email', L.email); fd.append('sector', L.sector); fd.append('topic', L.topic);
    fd.append('message', L.message); fd.append('page', location.pathname); fd.append('_subject', 'Website chat: ' + L.topic);
    try {
      const r = await fetch(FORM_URL, { method: 'POST', body: fd, headers: { Accept: 'application/json' } });
      if (!r.ok) throw new Error('status ' + r.status);
      st.mode = 'done';
      bot('Thank you, ' + L.name + '! Your message is with our team. We will reply to ' + L.email + ' within two business days.', ['Ask another question', 'Start over']);
    } catch (e) {
      st.mode = 'confirm';
      bot('Sorry, the message could not be sent. Please try again, or use the contact form:', ['Send', 'Main menu'], ['Contact form', 'contact.html']);
    }
  }

  // ---------- open / close ----------
  function open(topic) {
    panel.hidden = false; launch.setAttribute('aria-expanded', 'true'); launch.classList.add('on'); st.open = true; save();
    log.innerHTML = '';
    if (topic) { st.msgs.forEach(draw); me('I would like a demo of ' + topic + '.'); lead('Demo: ' + topic); }
    else if (!st.msgs.length) start(); else { st.msgs.forEach(draw); showQuick(st.quick); }
    setTimeout(() => input.focus(), 50);
  }
  function close() { panel.hidden = true; launch.setAttribute('aria-expanded', 'false'); launch.classList.remove('on'); st.open = false; save(); launch.focus(); }
  launch.onclick = () => panel.hidden ? open() : close();
  panel.querySelector('.chat-x').onclick = close;
  panel.addEventListener('keydown', e => { if (e.key === 'Escape') close(); });
  form.onsubmit = e => { e.preventDefault(); const v = input.value; input.value = ''; handle(v, false); };

  // "Let's Talk" and "Book a demo" links open the chat (the contact page keeps its form)
  document.addEventListener('click', e => {
    const a = e.target.closest('a[href^="contact.html"]');
    if (!a || onContact || e.ctrlKey || e.metaKey || e.shiftKey || e.button) return;
    e.preventDefault();
    const d = new URL(a.href).searchParams.get('demo');
    open(d ? d.slice(0, 80) : null);
  });
  if (st.open && !onContact) open();
})();
