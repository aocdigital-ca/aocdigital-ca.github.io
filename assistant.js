// "Ask AOC": a rule-based site assistant. No AI, no server, nothing is sent anywhere.
// Answers come only from facts already published on this site, so it cannot promise
// prices, dates or results we have not stated.
(() => {
  const CSS = `
  .aoc-fab{position:fixed;right:20px;bottom:20px;z-index:60;display:flex;align-items:center;gap:8px;border:0;border-radius:999px;
    background:#0d3b2e;color:#fff;font:600 15px/1 Manrope,system-ui,sans-serif;padding:14px 18px;cursor:pointer;box-shadow:0 10px 30px rgba(13,59,46,.35)}
  .aoc-fab:hover,.aoc-fab:focus-visible{background:#145a46;outline:3px solid #5fe0b0;outline-offset:2px}
  .aoc-panel{position:fixed;right:20px;bottom:84px;z-index:61;width:min(380px,calc(100vw - 24px));height:min(560px,calc(100vh - 120px));
    background:#fffdf8;color:#14261f;border:1px solid #d9e5df;border-radius:18px;box-shadow:0 24px 60px rgba(0,0,0,.25);
    display:none;flex-direction:column;overflow:hidden;font:15px/1.5 Manrope,system-ui,sans-serif}
  .aoc-panel.open{display:flex}
  .aoc-head{background:#0d3b2e;color:#fff;padding:14px 16px;display:flex;align-items:center;gap:10px}
  .aoc-head b{display:block;font-size:15px}.aoc-head small{opacity:.8;font-size:12px}
  .aoc-x{margin-left:auto;background:none;border:0;color:#fff;font-size:22px;line-height:1;cursor:pointer;width:34px;height:34px;border-radius:8px}
  .aoc-x:hover,.aoc-x:focus-visible{background:rgba(255,255,255,.15);outline:none}
  .aoc-log{flex:1;overflow-y:auto;padding:14px;display:flex;flex-direction:column;gap:10px}
  .aoc-msg{max-width:88%;padding:10px 12px;border-radius:14px;white-space:pre-line}
  .aoc-bot{background:#eef5f1;align-self:flex-start;border-bottom-left-radius:4px}
  .aoc-me{background:#0d3b2e;color:#fff;align-self:flex-end;border-bottom-right-radius:4px}
  .aoc-msg a{color:#0b7a5a;font-weight:600}
  .aoc-chips{display:flex;flex-wrap:wrap;gap:6px;padding:0 14px 10px}
  .aoc-chip{border:1px solid #cfe0d8;background:#fff;color:#0d3b2e;border-radius:999px;padding:6px 11px;font:600 13px Manrope,system-ui,sans-serif;cursor:pointer}
  .aoc-chip:hover,.aoc-chip:focus-visible{border-color:#0b7a5a;outline:none;background:#f2faf6}
  .aoc-form{display:flex;gap:8px;padding:10px 12px;border-top:1px solid #e3ece8;background:#fff}
  .aoc-form input{flex:1;min-width:0;border:1px solid #cfe0d8;border-radius:10px;padding:10px 12px;font:15px Manrope,system-ui,sans-serif;color:#14261f}
  .aoc-form input:focus{outline:2px solid #5fe0b0;border-color:#0b7a5a}
  .aoc-form button{border:0;background:#0d3b2e;color:#fff;border-radius:10px;padding:0 14px;font:600 14px Manrope,system-ui,sans-serif;cursor:pointer}
  .aoc-note{font-size:11.5px;color:#5d7a6d;padding:0 14px 10px}
  .aoc-go{display:inline-flex;align-items:center;gap:6px;margin-top:8px;border:0;background:#0d3b2e;color:#fff;border-radius:999px;padding:7px 12px;font:600 13px Manrope,system-ui,sans-serif;cursor:pointer}
  .aoc-go:hover,.aoc-go:focus-visible{background:#145a46;outline:2px solid #5fe0b0;outline-offset:1px}
  .aoc-hl{animation:aocpulse 2.4s ease-out 1;border-radius:14px}
  @keyframes aocpulse{0%{box-shadow:0 0 0 0 rgba(95,224,176,.0)}15%{box-shadow:0 0 0 6px rgba(95,224,176,.9)}100%{box-shadow:0 0 0 18px rgba(95,224,176,0)}}
  @media (prefers-reduced-motion: reduce){.aoc-hl{animation:none;outline:3px solid #5fe0b0;outline-offset:4px}}
  @media(max-width:520px){.aoc-panel{right:12px;left:12px;width:auto;bottom:76px;height:min(70vh,560px)}.aoc-fab{right:14px;bottom:14px}}
  @media print{.aoc-fab,.aoc-panel{display:none!important}}`;

  // Each answer uses only what the site already says.
  const A = {
    demohow: { a: 'Switch Maple Bean Coffee between Buggy and Fixed. Compare the same 12 checks, accessibility findings and trace evidence for both versions.', link: ['qa-demo.html', 'See how the demo works'], chips: ['Do I need Playwright?', 'Can you scan my app?'] },
    needpw: { a: 'Not to read the report: it is a single page you open in a browser. QA Discovery uses Playwright with TypeScript to open your pages, and the tests it writes are Playwright tests, so your team needs Playwright only to run those tests. We set that up for you.', link: ['qa-demo.html#tests', 'See the demo tests'], chips: ['Can you scan my app?', 'Which tools?'] },
    samples: { a: 'We show three sample projects: fictional apps we had built with problems hidden in them, then scanned and tested. They are not client work, but the scans and test runs are real, including the bugs the tests caught and the issues our tools missed.', link: ['samples/index.html', 'See the sample projects'], chips: ['Can you scan my app?', 'Talk to a person'] },
    scanmine: { a: 'Yes. Send us the address of a staging or test environment. We scan it read-only and send you the report and the draft tests, then we write the expected results with your team. Please don\'t send a production address for the first scan.', link: ['#contact', 'Ask for a scan'], chips: ['Is my data safe?', 'Pricing'] },
    hello: { a: 'Hi! I can answer common questions about AOC Digital Commerce and take you to the right part of the site. What would you like to know?', chips: ['What do you do?', 'Pricing', 'Is my data safe?', 'Show me around'] },
    tour: { a: 'Here is what is on this site. Pick a place and I\'ll take you there.', tour: true },
    services: { a: 'We help startups set up the QA process that fits their stage and budget. We compare the options (developer-owned testing, part-time QA, a QA hire), then set up the framework, the first tests for your most important flows and the CI pipeline, and hand it over so your team can run it.', link: ['#how', 'See how we work'], chips: ['Pricing', 'Which tools?', 'Talk to a person'] },
    pricing: { a: 'We agree on a fixed price for the setup after a short intro call and a review of your product, so you know the cost before any work starts. We don\'t publish fixed prices yet.', link: ['#contact', 'Ask for a quote'], chips: ['How long does it take?', 'Find my QA plan'] },
    timeline: { a: 'It depends on your application and how much is already in place. After the intro call and review, we give you a timeline together with the fixed price.', link: ['#contact', 'Start with an intro call'], chips: ['Pricing', 'What do you do?'] },
    data: { a: 'Our tools run on your machines or in your own CI. Nothing is uploaded to us, and they use no AI. Scans are read-only and we recommend running them on staging. Reports are files you own; you share them only if you want our help.', link: ['privacy.html', 'Read the privacy policy'], chips: ['Do you need our code?', 'Which tools?'] },
    ai: { a: 'Our tools are rule-based and run without AI services. They don\'t send your code or data to any AI service. This assistant is rule-based too: it only uses answers written for this site.', chips: ['Is my data safe?', 'Which tools?'] },
    code: { a: 'For the setup, yes: we add the tests and the pipeline to your repository, with the access you choose to give. Our scanning tools run on your machines, and nothing is uploaded to us.', chips: ['Is my data safe?', 'Who maintains the tests?'] },
    tools: { a: 'Mostly Playwright for UI tests, Postman, Pytest or REST Assured for APIs, and the CI service you already use. We favour free and open-source tools so you don\'t take on new licence costs. Our own tools include QA Discovery and testid-scan (open source, on npm).', link: ['#tools', 'See our tools'], chips: ['QA Discovery demo', 'Who maintains the tests?'] },
    discovery: { a: 'QA Discovery scans your staging app read-only on your own machine. It maps pages, forms and actions, flags critical actions such as payments or deletions for coverage review, checks how reliably tests can find each element, runs automated accessibility checks and writes a starter Playwright project.', link: ['qa-demo.html', 'See the live demo'], chips: ['How does the demo work?', 'Is my data safe?'] },
    maintain: { a: 'Your team does. We keep the setup small, write a short guide and walk your developers or tester through it, so the tests stay useful after we leave.', chips: ['What do you do?', 'Pricing'] },
    a11y: { a: 'Our scans run automated WCAG 2.1 A/AA checks on every page they visit. Automated checks catch part of the problems, so a manual accessibility review is still needed.', link: ['qa-discovery-demo.html', 'See an example report'], chips: ['Which tools?', 'Talk to a person'] },
    plan: { a: 'The Plan Finder asks five quick questions about your team, budget and releases, and ranks the usual ways a startup handles testing, with cost and upkeep side by side.', link: ['#finder', 'Open the Plan Finder'], chips: ['Pricing', 'Talk to a person'] },
    where: { a: 'We are based in Toronto, Ontario.', link: ['#contact', 'Get in touch'], chips: ['What do you do?', 'Talk to a person'] },
    human: { a: 'Happy to connect you. I\'ve copied your questions into the contact form below. Add your name and email and send it; it goes straight to the team.', link: ['#contact', 'Go to the contact form'], human: true },
    stack: { a: 'Our tests and tools are built mainly for web applications. testid-scan reads Angular, React and Vue code, and the Plan Finder covers web apps, public APIs and web plus mobile setups. For your exact stack, the team can tell you what fits after a short look.', link: ['#contact', 'Ask the team'], chips: ['Talk to a person', 'Which tools?'] },
    thanks: { a: 'You\'re welcome! Anything else?', chips: ['Talk to a person', 'Find my QA plan'] },
    fallback: { a: 'I\'m a simple assistant and I don\'t have an answer for that. A person on the team can help: I can copy your question into the contact form.', chips: ['Talk to a person', 'What do you do?', 'Pricing'] }
  };

  // Places the assistant can take visitors to.
  const PLACES = {
    top: ['#top', 'Top of the page'],
    office: ['#office', 'The QA office'],
    finder: ['#finder', 'Plan Finder'],
    how: ['#how', 'How we work'],
    tools: ['#tools', 'Our tools'],
    faq: ['#faq', 'Questions'],
    about: ['#about', 'About us'],
    contact: ['#contact', 'Contact form'],
    insights: ['insights.html', 'Insights'],
    privacy: ['privacy.html', 'Privacy policy'],
    demo: ['qa-demo.html', 'How the demo works'],
    samples: ['#samples', 'Sample projects'],
    report: ['qa-discovery-demo.html', 'QA Discovery demo report'],
    shop: ['demo-shop/index.html', 'Maple Bean Coffee demo shop']
  };
  const PLACE_WORDS = [
    ['finder', /\b(plan ?finder|finder|quiz|plan)\b/], ['office', /\b(office|desks?|virtual office)\b/],
    ['how', /\b(how (we|you) work|process|steps)\b/], ['tools', /\b(tools?|testid|products?)\b/],
    ['faq', /\b(faq|questions)\b/], ['about', /\b(about|who are you|team|company)\b/],
    ['contact', /\b(contact|form|email|message)\b/], ['insights', /\b(insights?|blog|articles?|posts?)\b/],
    ['privacy', /\b(privacy|policy)\b/], ['samples', /\b(samples?|portfolio|projects)\b/], ['shop', /\b(coffee|shop|maple)\b/], ['report', /\b(report|discovery)\b/], ['demo', /\b(demo|how it works)\b/], ['top', /\b(top|home|start|beginning)\b/]
  ];
  const NAV_VERB = /\b(go to|goto|take me|bring me|show me|navigate|open|jump to|scroll to|where is|where's|link to)\b/;
  function placeOf(text) {
    const t = text.toLowerCase();
    if (!NAV_VERB.test(t)) return null;
    for (const [k, re] of PLACE_WORDS) if (re.test(t)) return k;
    return null;
  }

  // Keyword rules, checked in order. Each rule lists word stems; the best-scoring intent wins.
  const RULES = [
    ['samples', /\b(clients?|customers?|references?|portfolio|case stud(y|ies)|examples?|past work|previous work|projects you|who have you worked|samples?)\b/],
    ['needpw', /\b(need|install|installed|require|required|have to)\b.*\bplaywright\b|\bplaywright\b.*\b(need|needed|install|required)\b/],
    ['scanmine', /\b(scan|test|check|try|run)\b.*\b(my|our)\b.*\b(site|app|apps|website|application|product|platform)\b/],
    ['demohow', /\b(how (does|did|do|was|is|were)|how it works|explain|made|work)\b.*\b(demo|report|scan|scanned|coffee|shop|maple)\b|\b(coffee|maple bean|demo shop)\b|\bwithout (a |an )?(url|address|link)\b/],
    ['tour', /\b(show me around|tour|menu|sections|what is on (this|the) (site|page)|navigation|navigate)\b/],
    ['human', /\b(human|person|someone|talk|call|meet|contact|email|reach|quote|sales|book)\b/],
    ['pricing', /\b(price|pricing|cost|costs|fee|fees|budget|rate|charge|expensive|cheap|how much)\b/],
    ['timeline', /\b(how long|time|timeline|weeks?|days?|months?|deadline|fast|quick|when)\b/],
    ['data', /\b(data|privacy|private|secure|security|safe|leave|upload|gdpr|pipeda|confidential)\b/],
    ['ai', /\b(ai|chatgpt|gpt|llm|machine learning|artificial)\b/],
    ['code', /\b(code|repo|repository|access|github|gitlab)\b/],
    ['discovery', /\b(discovery|scan|scanner|report|demo)\b/],
    ['tools', /\b(tools?|playwright|cypress|selenium|postman|pytest|rest assured|ci|pipeline|framework|stack|testid)\b/],
    ['maintain', /\b(maintain|maintains|maintenance|upkeep|who (keeps|updates|fixes|owns)|after (the )?(setup|handover|hand-over))\b/],
    ['a11y', /\b(accessib\w*|wcag|aoda|a11y|screen reader|disabilit\w*)\b/],
    ['plan', /\b(plan|finder|which option|recommend|suit|fit)\b/],
    ['where', /\b(where|location|located|toronto|canada|ontario|office)\b/],
    ['stack', /\b(vue|react|angular|nuxt|next\.?js|svelte|ios|android|mobile|flutter|swift|kotlin|java|\.net|dotnet|php|ruby|python|django|wordpress|shopify|salesforce|sap)\b/],
    ['services', /\b(what do you|services?|do you do|offer|help|qa|testing|test|automation|startup)\b/],
    ['thanks', /\b(thanks|thank you|thx|great|perfect|cool)\b/],
    ['hello', /\b(hi|hello|hey|good (morning|afternoon|evening)|merhaba)\b/]
  ];
  const topics = [
    ['Nathan','Where should we start?', 'Start with the customer journey that would cost the most if it broke. Confirm the expected result with your team, then review existing tests before adding new ones.', 'qa-discovery-demo.html#overview','Business overview'],
    ['Sophia','How do we check a refund?', 'Check both choices. Declining a refund should leave the order unchanged. Confirming should show the new status. Agree on those outcomes before automation.', 'qa-demo.html#tests','Completed tests'],
    ['Ethan','What can a scan miss?', 'A link crawl can miss signed-in screens, menus and dialogs. Compare the page inventory with the routes your customers use.', 'qa-demo.html#discovery','Discovery walkthrough'],
    ['Olivia','What needs manual testing?', 'Try the menu with only a keyboard. Check whether every Add control is reachable and works with Enter or Space. Verify field labels with a screen reader.', 'demo-shop/menu.html','Demo menu'],
    ['James','How do I test mobile checkout?', 'On a phone, check the keyboard for each field and retry after a lost connection. Watch for duplicate orders. This is a checklist, not a device test result.', 'demo-shop/checkout.html','Demo checkout'],
    ['Daniel','How do we stabilize tests?', 'Use unique accessible names where possible. When repeated controls are hard to distinguish, use a stable test ID and verify the business outcome.', 'qa-demo.html#testid','Locator findings']
  ];
  const CHIP_INTENT = {
    'What do you do?': 'services', 'Pricing': 'pricing', 'Is my data safe?': 'data', 'Find my QA plan': 'plan',
    'Which tools?': 'tools', 'Talk to a person': 'human', 'How long does it take?': 'timeline',
    'Do you need our code?': 'code', 'Who maintains the tests?': 'maintain', 'QA Discovery demo': 'discovery', 'Do I need Playwright?': 'needpw', 'Can you scan my app?': 'scanmine', 'How does the demo work?': 'demohow', 'Show me around': 'tour'
  };

  function intentOf(text) {
    const t = ' ' + text.toLowerCase().replace(/[^\p{L}\p{N}\s?]/gu, ' ') + ' ';
    for (const [name, re] of RULES) if (re.test(t)) return name;
    return 'fallback';
  }

  const style = document.createElement('style');
  style.textContent = CSS;
  document.head.append(style);

  const fab = document.createElement('button');
  fab.className = 'aoc-fab'; fab.type = 'button';
  fab.setAttribute('aria-haspopup', 'dialog'); fab.setAttribute('aria-expanded', 'false'); fab.setAttribute('aria-controls', 'aoc-panel');
  fab.innerHTML = '<svg width="20" height="20" viewBox="0 0 24 24" aria-hidden="true"><path d="M4 5h16v11H8l-4 4z" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/></svg><span>Ask AOC</span>';

  const panel = document.createElement('div');
  panel.className = 'aoc-panel'; panel.id = 'aoc-panel';
  panel.setAttribute('role', 'dialog'); panel.setAttribute('aria-label', 'Ask AOC assistant');
  panel.innerHTML = `
    <div class="aoc-head"><div><b>Ask AOC</b><small>Automated answers · no AI · nothing is sent</small></div>
      <button class="aoc-x" type="button" aria-label="Close assistant">×</button></div>
    <div class="aoc-log" role="log" aria-live="polite"></div>
    <div class="aoc-chips"></div>
    <div class="aoc-note">Answers come from this website. For anything else, a person replies through the contact form.</div>
    <form class="aoc-form"><input type="text" maxlength="300" placeholder="Type your question" aria-label="Your question" autocomplete="off"><button type="submit">Send</button></form>`;
  document.body.append(panel, fab);

  const log = panel.querySelector('.aoc-log');
  const chips = panel.querySelector('.aoc-chips');
  const input = panel.querySelector('input');
  const asked = [];

  function add(text, who, link) {
    const d = document.createElement('div');
    d.className = 'aoc-msg ' + (who === 'me' ? 'aoc-me' : 'aoc-bot');
    d.textContent = text;
    if (link) {
      d.append(document.createElement('br'));
      const b = document.createElement('button');
      b.type = 'button'; b.className = 'aoc-go';
      b.textContent = (link[0].startsWith('#') ? 'Show me: ' : 'Open: ') + link[1] + ' →';
      b.addEventListener('click', () => go(link[0]));
      d.append(b);
    }
    log.append(d);
    log.scrollTop = log.scrollHeight;
    return d;
  }
  // Scroll to a section of this page and highlight it, or open another page.
  function go(target) {
    if (!target.startsWith('#')) { location.href = target; return; }
    const el = document.querySelector(target);
    if (!el) return;
    const small = matchMedia('(max-width: 900px)').matches;
    if (small) close(false);
    const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
    el.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' });
    const box = el.querySelector('.wrap') || el;
    box.classList.remove('aoc-hl'); void box.offsetWidth; box.classList.add('aoc-hl');
    setTimeout(() => box.classList.remove('aoc-hl'), 2600);
    if (history.replaceState) history.replaceState(null, '', target);
    if (target === '#contact') setTimeout(() => { const f = document.getElementById('cf-name'); if (f) f.focus({ preventScroll: true }); }, reduce ? 0 : 600);
  }
  function setChips(list) {
    chips.replaceChildren(...(list || []).map(c => {
      const b = document.createElement('button');
      b.type = 'button'; b.className = 'aoc-chip'; b.textContent = c;
      b.addEventListener('click', () => ask(c, CHIP_INTENT[c]));
      return b;
    }));
  }
  function prefillContact() {
    const msg = document.getElementById('cf-msg');
    if (!msg) return;
    const qs = asked.filter(q => !CHIP_INTENT[q]);
    if (qs.length && !msg.value.trim()) msg.value = 'Questions from the site assistant:\n- ' + qs.join('\n- ') + '\n\n';
  }
  function reply(intent) {
    const r = A[intent];
    if (r.human) prefillContact();
    add(r.a, 'bot', r.link);
    if (r.tour) {
      const wrap = document.createElement('div');
      wrap.className = 'aoc-msg aoc-bot';
      for (const k of ['office', 'finder', 'how', 'tools', 'faq', 'about', 'contact', 'insights', 'demo']) {
        const b = document.createElement('button');
        b.type = 'button'; b.className = 'aoc-go'; b.style.marginRight = '6px';
        b.textContent = PLACES[k][1];
        b.addEventListener('click', () => go(PLACES[k][0]));
        wrap.append(b);
      }
      log.append(wrap); log.scrollTop = log.scrollHeight;
    }
    setChips(r.chips || []);
  }
  // Navigation request: answer first, then take the visitor there.
  function navigate(key) {
    const [target, name] = PLACES[key];
    add((target.startsWith('#') ? 'Taking you to ' : 'Opening ') + name + '.', 'bot', [target, name]);
    setChips(['Show me around', 'Talk to a person']);
    setTimeout(() => go(target), 700);
  }
  function ask(text, forced) {
    text = String(text).trim().slice(0, 300);
    if (!text) return;
    add(text, 'me');
    asked.push(text);
    const place = forced ? null : placeOf(text);
    setTimeout(() => place ? navigate(place) : reply(forced || intentOf(text)), 250);
  }
  function open() {
    panel.classList.add('open'); fab.setAttribute('aria-expanded', 'true');
    if (!log.childElementCount) reply('hello');
    setTimeout(() => input.focus(), 50);
  }
  function close(focusButton = true) {
    panel.classList.remove('open'); fab.setAttribute('aria-expanded', 'false');
    panel.querySelector('.aoc-head b').textContent='Ask AOC';
    if (focusButton) (returnTo||fab).focus();
    returnTo=null;
  }
  fab.addEventListener('click', () => panel.classList.contains('open') ? close() : open());
  panel.querySelector('.aoc-x').addEventListener('click', close);
  panel.querySelector('form').addEventListener('submit', e => { e.preventDefault(); ask(input.value); input.value = ''; });
  document.addEventListener('keydown', e => { if (e.key === 'Escape' && panel.classList.contains('open')) close(); });

  topics.forEach(([name,q,a,url,title],i)=>{
    CHIP_INTENT[q]='desk'+i;
    A['desk'+i]={a,link:[url,title],chips:['How does the demo work?','Talk to a person']};
  });
  let returnTo;
  document.addEventListener('aoc-desk',e=>{
    const t=topics[e.detail]; if(!t)return;
    returnTo=document.activeElement;
    panel.querySelector('.aoc-head b').textContent='Ask AOC · '+t[0];
    add(t[0]+' · Virtual desk. Choose a question below. Links use the Maple Bean Coffee example.','bot');
    setChips([t[1],'How does the demo work?','Talk to a person']);open();
  });
  // Exposed for automated tests only.
  window.__aocAssistant = { intentOf, placeOf };
})();
