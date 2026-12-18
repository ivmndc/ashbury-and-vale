const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;

// Investor portal: the business is fictional, so explain instead of leaving the site.
const demo = document.getElementById('demo');
for (const link of document.querySelectorAll('[data-portal]')) {
  link.addEventListener('click', e => { e.preventDefault(); demo.showModal(); });
}

// Hero slideshow: a new photo every 6 seconds, with a pause button.
const hero = document.querySelector('.hero');
if (hero) {
  const slides = [...hero.querySelectorAll('.slides img')];
  const nav = hero.querySelector('.slide-nav');
  const dots = [...nav.querySelectorAll('.dot')];
  const toggle = nav.querySelector('.toggle');
  let current = 0, timer;
  const show = n => {
    current = (n + slides.length) % slides.length;
    slides.forEach((s, i) => s.classList.toggle('on', i === current));
    dots.forEach((d, i) => i === current ? d.setAttribute('aria-current', 'true') : d.removeAttribute('aria-current'));
  };
  const play = on => {
    clearInterval(timer);
    if (on) timer = setInterval(() => { if (!document.hidden) show(current + 1); }, 6000);
    nav.classList.toggle('paused', !on);
    toggle.setAttribute('aria-label', on ? 'Pause slideshow' : 'Play slideshow');
  };
  dots.forEach((d, i) => d.addEventListener('click', () => { show(i); play(false); }));
  toggle.addEventListener('click', () => play(nav.classList.contains('paused')));
  nav.hidden = false;
  show(0);
  play(!calm);
}

// Property carousel: the list is repeated on both sides, and the scroll position
// quietly jumps back by one full list, so it never ends.
const track = document.querySelector('.track');
if (track) {
  const cards = [...track.children];
  const copy = () => cards.map(c => {
    const k = c.cloneNode(true);
    k.tabIndex = -1;
    k.setAttribute('aria-hidden', 'true');
    return k;
  });
  track.prepend(...copy());
  track.append(...copy());
  const one = () => cards[1].offsetLeft - cards[0].offsetLeft;
  const full = () => one() * cards.length;
  const jump = x => track.scrollTo({ left: x, behavior: 'instant' });
  const wrap = () => {
    if (track.scrollLeft < full() * .5) jump(track.scrollLeft + full());
    else if (track.scrollLeft >= full() * 1.5) jump(track.scrollLeft - full());
  };
  jump(full());
  let goal = null;   // where the arrows are heading, so quick clicks add up
  track.addEventListener('scrollend', () => {
    if (goal !== null && Math.abs(track.scrollLeft - goal) > 2) return;
    goal = null;
    wrap();
  });
  for (const e of ['pointerdown', 'wheel']) track.addEventListener(e, () => { goal = null; }, { passive: true });
  addEventListener('resize', () => jump(full()));
  for (const b of document.querySelectorAll('[data-move]')) {
    b.addEventListener('click', () => {
      if (goal === null) { wrap(); goal = track.scrollLeft; }
      const end = track.scrollWidth - track.clientWidth;
      goal = Math.max(0, Math.min(end, goal + one() * b.dataset.move));
      track.scrollTo({ left: goal, behavior: calm ? 'instant' : 'smooth' });
    });
  }
  document.querySelector('.arrows').hidden = false;
}

// City pages: show the property named in the address (columbus.html#linden), or the first one.
const properties = [...document.querySelectorAll('.property')];
if (properties.length) {
  const links = [...document.querySelectorAll('.cards .card')];
  const open = () => {
    const id = location.hash.slice(1);
    const pick = properties.find(p => p.id === id) || properties[0];
    properties.forEach(p => { p.hidden = p !== pick; });
    links.forEach(l => l.hash === '#' + pick.id ? l.setAttribute('aria-current', 'true') : l.removeAttribute('aria-current'));
    if (id === pick.id) pick.scrollIntoView();
  };
  addEventListener('hashchange', open);
  open();

  for (const p of properties) {
    const main = p.querySelector('.main img');
    const thumbs = [...p.querySelectorAll('.thumbs a')];
    thumbs.forEach(t => t.addEventListener('click', e => {
      e.preventDefault();
      main.src = t.getAttribute('href');
      main.alt = t.querySelector('img').alt;
      thumbs.forEach(x => x === t ? x.setAttribute('aria-current', 'true') : x.removeAttribute('aria-current'));
    }));
  }
}

// Scroll animation: children of .reveal that start below the fold come in one after another.
if (!calm) {
  const seen = new IntersectionObserver(entries => {
    entries.filter(e => e.isIntersecting).forEach((e, i) => {
      e.target.style.setProperty('--delay', `${Math.min(i, 4) * .15}s`);
      e.target.classList.remove('wait');
      seen.unobserve(e.target);
    });
  }, { threshold: .15 });
  for (const el of document.querySelectorAll('.reveal > *')) {
    if (el.getBoundingClientRect().top > innerHeight * .9) { el.classList.add('wait'); seen.observe(el); }
  }
}

// Inquiry form: the browser checks the fields; nothing is sent in this concept.
const form = document.getElementById('inquiry');
if (form) {
  form.addEventListener('submit', e => {
    e.preventDefault();
    const sent = document.getElementById('sent');
    document.getElementById('sent-name').textContent = form.elements.name.value.trim();
    form.hidden = true;
    sent.hidden = false;
    sent.focus();
  });
}
