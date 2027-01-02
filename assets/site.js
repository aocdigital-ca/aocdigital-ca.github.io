// AOC Digital - shared behaviour for every page
(function () {
  const $ = id => document.getElementById(id);
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches;

  // Mobile menu
  const nav = $('site-nav'), menu = $('menu');
  if (menu && nav) {
    menu.onclick = () => menu.setAttribute('aria-expanded', nav.classList.toggle('open'));
    nav.addEventListener('click', e => { if (e.target.closest('a')) { nav.classList.remove('open'); menu.setAttribute('aria-expanded', 'false'); } });
  }

  // Footer year
  if ($('year')) $('year').textContent = new Date().getFullYear();

  // Dialog helper
  const modal = $('modal'), detail = $('detail');
  window.pop = function (title, content) { detail.innerHTML = '<h2>' + title + '</h2>' + content; modal.showModal(); };
  if (modal) modal.addEventListener('close', () => { const v = modal.querySelector('video'); if (v) v.pause(); });

  // Site search (links to pages)
  const esc = s => s.replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  if ($('searchbtn')) $('searchbtn').onclick = () => {
    pop('Search', '<input type=search placeholder="Search services, industries and pages" aria-label="Search the site" id=query><div id=results role=region aria-live=polite></div>');
    const q = $('query'), r = $('results');
    const filter = v => {
      v = v.trim().toLowerCase();
      const hits = SEARCH.filter(x => (x.t + ' ' + x.d).toLowerCase().includes(v));
      r.innerHTML = hits.map(x => '<a href="' + x.u + '">' + esc(x.t) + '<span>' + esc(x.d) + '</span></a>').join('') || '<p>No results</p>';
    };
    filter(''); q.oninput = () => filter(q.value); q.focus();
  };

  // Forms (Formspree) with double-submit lock
  document.querySelectorAll('form[data-ok]').forEach(f => {
    const st = f.querySelector('[role=status]');
    f.onsubmit = async e => {
      e.preventDefault();
      const btn = f.querySelector('[type=submit]'); if (btn.disabled) return;
      btn.disabled = true; st.textContent = 'Sending…';
      try {
        const r = await fetch(f.action, { method: 'POST', body: new FormData(f), headers: { Accept: 'application/json' } });
        if (r.ok) { f.reset(); st.textContent = f.dataset.ok; } else st.textContent = 'Sorry, the form could not be sent. Please try again.';
      } catch { st.textContent = 'Sorry, the form could not be sent. Please check your connection and try again.'; }
      finally { btn.disabled = false; }
    };
  });

  // Contact page: "Book a demo" links pass ?demo=<solution name>
  const demo = new URLSearchParams(location.search).get('demo');
  if (demo && $('cf')) {
    const name = demo.slice(0, 80);
    $('formh').textContent = 'Book a demo of ' + name;
    $('cf-msg').value = 'I would like a demo of ' + name + '.';
    $('cf-subj').value = 'Demo request: ' + name;
  }

  // Muted videos marked data-autoplay play while visible (never for reduced-motion users)
  if (!still && 'IntersectionObserver' in window) {
    document.querySelectorAll('video[data-autoplay]').forEach(v => {
      let touched = false;
      v.addEventListener('pause', () => { if (v.dataset.seen === '1' && !document.hidden) touched = true; });
      new IntersectionObserver(es => es.forEach(e => {
        if (e.isIntersecting && !touched) { v.dataset.seen = '1'; v.play().catch(() => {}); }
        else if (!e.isIntersecting) { v.dataset.seen = '0'; v.pause(); }
      }), { threshold: .5 }).observe(v);
    });
  }
})();
