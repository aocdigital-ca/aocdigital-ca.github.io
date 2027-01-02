// AOC Digital - home page: hero day/night, pause control, demo video tabs, featured solution slider
(function () {
  const $ = id => document.getElementById(id);
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const paused = () => document.documentElement.classList.contains('paused');

  // Featured solution slider
  const sprite = (x, y) => '<i aria-hidden="true" style="background-position:-' + ((x - 24) / 16.72) + 'rem -' + ((y - 23) / 16.72) + 'rem"></i>';
  const stories = [
    ['A Modern Patient Portal', 'Booking, results and secure messaging designed with patients and care teams.', 'digital-services-websites.html', ['Accessible', 'Keyboard and screen reader ready'], ['Secure', 'Privacy by design'], ['Reliable', 'Tested before launch']],
    ['Private AI Assistant', 'Ask questions about your own policies and documents, with the source shown for every answer.', 'private-ai-assistant.html', ['Private', 'Your server or private cloud'], ['Sourced', 'Answers cite documents'], ['Controlled', 'Remove documents anytime']],
    ['Meeting & Field Assistant', 'Turn meetings and site visits into summaries, action items and reports.', 'meeting-field-assistant.html', ['Record', 'Meetings and visits'], ['Summarize', 'Action items and reports'], ['Offline', 'No internet needed']]
  ];
  window.slide = function (n) {
    const panel = $('cases'); panel.classList.remove('case'); void panel.offsetWidth; panel.classList.add('case');
    const [t, s, href, ...m] = stories[n];
    $('copy').innerHTML = '<small>FEATURED SOLUTION · DEMO</small><h2>' + t + '</h2><p>' + s + '</p><a class="pill outline" href="' + href + '">Learn more</a>';
    $('stats').innerHTML = m.map(([v, l], j) => '<div>' + sprite([1260, 1403, 1552][j], 748) + '<b>' + v + '</b>' + l + '</div>').join('');
    $('dots').innerHTML = stories.map((r, j) => '<button aria-label="' + r[0] + '" class="' + (n === j ? 'active' : '') + '" onclick="slide(' + j + ')">●</button>').join('');
    $('copy').animate([{ opacity: 0 }, { opacity: 1 }], 350);
  };
  slide(0);

  // Demo video tabs
  const vids = [
    { src: 'media/private-ai-assistant-light-web.mp4', poster: 'media/private-ai-assistant-light-poster.jpg', title: 'Private AI Assistant in 40 seconds', len: '40 seconds',
      p: 'Ask questions about your own policies and procedures, and get answers with the exact source, on a server you control.',
      ul: ['Documents are indexed in your environment', 'Every answer shows its source page', 'Remove a document and it leaves search too'],
      cta: 'Book a demo', href: 'contact.html?demo=Private+AI+Assistant',
      ol: ['Documents such as a privacy policy, a records retention procedure and a referral guide are shown.', 'They are uploaded to a customer-controlled private server and indexed. A public AI cloud is shown as not used.', 'A user asks: What is our policy for sharing patient records with another clinic?', 'The assistant answers and shows its source: Privacy Policy, section 4.2, page 7. The PDF opens with the paragraph highlighted.', 'A document is removed, and its search index is deleted with it.', 'The Toronto skyline changes from day to night. Private AI Assistant by AOC Digital. Book a demo at aocdigital.ca.'] },
    { src: 'media/meeting-field-assistant-web.mp4', poster: 'media/meeting-field-assistant-poster.jpg', title: 'Meeting & Field Assistant in 40 seconds', len: '40 seconds',
      p: 'Record, transcribe and summarize meetings and site visits on your own laptop, with no internet connection needed.',
      ul: ['Live transcript during the meeting', 'Summary and action items with owners', 'Field notes become a structured report'],
      cta: 'Book a demo', href: 'contact.html?demo=Meeting+%26+Field+Assistant',
      ol: ['A weekly operations meeting is recorded on a laptop marked offline. A live transcript appears line by line with speaker labels.', 'The assistant creates a summary and three action items, each with an owner and a due day.', 'Rough site visit notes and three photos are turned into a field report with observations, issues found and next steps.', 'The audio, transcript and report are shown as stored on the device. A third-party transcription service is shown as not used.', 'The Toronto skyline changes from day to night. Meeting and Field Assistant by AOC Digital. Book a demo at aocdigital.ca.'] },
    { src: 'media/document-accessibility-web.mp4', poster: 'media/document-accessibility-poster.jpg', title: 'Accessible documents in 30 seconds', len: '30 seconds',
      p: 'Hear how a PDF sounds to a screen reader before and after we fix it.',
      ul: ['Headings and a correct reading order', 'Tagged tables and image text alternatives', 'Checked before delivery'],
      cta: 'Request a free review', href: 'free-review.html',
      ol: ['A community program guide PDF is shown next to a screen reader preview. The screen reader reads it in a confusing order and calls the images only graphic.', 'Four issues are listed: missing headings, missing image text alternatives, incorrect reading order and untagged table headers.', 'Heading, figure, paragraph and table tags and a numbered reading order are added to the page. Each issue turns green until none remain.', 'The screen reader now reads the headings, the image description and the table correctly.', 'The Toronto skyline changes from day to night. Accessible documents for every reader. Request a review at aocdigital.ca.'] }
  ];
  const hv = $('homevid');
  let hvSeen = false;
  function fillVideo(i) {
    const v = vids[i];
    $('demo-h').textContent = v.title; $('demo-p').textContent = v.p;
    $('demo-ul').innerHTML = v.ul.map(x => '<li>' + x + '</li>').join('');
    const c = $('demo-cta'); c.textContent = v.cta; c.onclick = () => { location.href = v.href; };
    $('demo-note').textContent = 'Simulated product demonstration, ' + v.len + '. Silent video; all information is shown as on-screen text.';
    $('demo-ol').innerHTML = v.ol.map(x => '<li>' + x + '</li>').join('');
    hv.poster = v.poster; hv.src = v.src; hv.setAttribute('aria-label', v.title.replace(/ in \d+ seconds/, '') + ' product demonstration');
    document.querySelectorAll('.vtab').forEach((b, j) => b.setAttribute('aria-pressed', j === i));
  }
  window.pickVideo = function (i) { fillVideo(i); if (hvSeen && !still && !paused()) hv.play().catch(() => {}); };
  fillVideo(0);

  // Hero day/night crossfade and the Pause animation control
  const hero = document.querySelector('.hero'), motion = $('motion');
  let timer = null;
  const play = () => { timer = setInterval(() => hero.classList.toggle('night'), 8500); };
  if (!still) play();
  motion.onclick = () => {
    const p = document.documentElement.classList.toggle('paused');
    motion.innerHTML = p ? '<span aria-hidden=true>▶ </span>Play animation' : '<span aria-hidden=true>❚❚ </span>Pause animation';
    if (p) { clearInterval(timer); timer = null; hv.pause(); } else { if (!still) play(); if (hvSeen) hv.play().catch(() => {}); }
  };

  // Home demo video plays muted while visible, never for reduced-motion users
  if (!still && 'IntersectionObserver' in window) {
    new IntersectionObserver(es => es.forEach(e => {
      hvSeen = e.isIntersecting;
      if (e.isIntersecting && !paused()) hv.play().catch(() => {}); else if (!e.isIntersecting) hv.pause();
    }), { threshold: .5 }).observe(hv);
  }
})();
