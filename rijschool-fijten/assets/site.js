(() => {
  const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];

  /* menu op telefoon en tablet */
  const menu = $('#menu');
  $('#menuknop').addEventListener('click', () => menu.showModal());
  menu.addEventListener('click', e => { if (e.target.closest('a,[data-sluit]')) menu.close(); });

  /* slagingspercentage telt op */
  const tel = blok => {
    const begin = performance.now();
    const stap = nu => {
      const k = Math.min(1, Math.max(0, (nu - begin) / 1500)), e = 1 - Math.pow(1 - k, 3);
      blok.querySelectorAll('.ring').forEach(r => { const b = r.querySelector('b'), p = b.dataset.tel * e; b.textContent = Math.round(p) + '%'; r.style.setProperty('--p', p); });
      if (k < 1) requestAnimationFrame(stap);
    };
    requestAnimationFrame(stap);
  };
  if (!matchMedia('(prefers-reduced-motion: reduce)').matches) {
    const zien = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { zien.unobserve(e.target); tel(e.target); } }), {threshold: .5});
    $$('.slagen').forEach(e => zien.observe(e));
  }

  /* tekst en foto's komen rustig in beeld; wat bij het openen al zichtbaar is blijft staan */
  const op = new IntersectionObserver(es => es.forEach(e => {
    if (!e.isIntersecting) return;
    op.unobserve(e.target);
    e.target.classList.add('komt');
    requestAnimationFrame(() => requestAnimationFrame(() => e.target.classList.remove('wacht')));
  }), {rootMargin: '0px 0px -12% 0px'});
  $$('.op,.beeld,.stappen,.klassen,.pakketten').forEach(e => {
    if (e.getBoundingClientRect().top < innerHeight) return;
    e.classList.add('wacht');
    op.observe(e);
  });

  /* recensies schuiven rustig door; stil bij muis erop, met de knop of bij 'minder beweging' */
  const rec = $('.band-rec'), stop = $('#recstop');
  if (rec && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
    const kopie = rec.firstElementChild.cloneNode(true);
    kopie.setAttribute('aria-hidden', 'true');
    rec.append(kopie);
    rec.classList.add('loopt');
    stop.hidden = false;
    stop.addEventListener('click', () => { stop.textContent = rec.classList.toggle('stil') ? 'Speel af' : 'Pauzeer'; });
  }

  const form = $('#aanmelden');
  if (!form) return;
  const les = $('#les'), status = $('#status'), wens = new URLSearchParams(location.search).get('les');
  if (wens && [...les.options].some(o => o.value === wens)) les.value = wens;

  /* aanvraag klaarzetten in WhatsApp of e-mail */
  const eisen = {naam: v => v ? '' : 'Vul je naam in.', tel: v => v.replace(/\D/g, '').length >= 10 ? '' : 'Vul een telefoonnummer van 10 cijfers in.'};
  const toets = n => { const f = form.elements[n], m = eisen[n](f.value.trim()); f.setAttribute('aria-invalid', !!m); $('#' + f.getAttribute('aria-describedby')).textContent = m; return !m; };
  Object.keys(eisen).forEach(n => form.elements[n].addEventListener('input', () => { if (form.elements[n].getAttribute('aria-invalid') === 'true') toets(n); }));
  form.addEventListener('submit', e => {
    e.preventDefault();
    const mis = Object.keys(eisen).filter(n => !toets(n));
    if (mis.length) { form.elements[mis[0]].focus(); return; }
    const d = Object.fromEntries(new FormData(form)), extra = d.extra.trim();
    const tekst = `Hoi, ik wil me graag aanmelden.\n\nNaam: ${d.naam.trim()}\nTelefoon: ${d.tel.trim()}\nInteresse: ${d.les}${extra ? '\nOpmerking: ' + extra : ''}`;
    const mail = e.submitter && e.submitter.value === 'mail';
    if (mail) location.href = 'mailto:info@rijschoolfijten.nl?subject=' + encodeURIComponent('Aanmelding rijles') + '&body=' + encodeURIComponent(tekst);
    else open('https://wa.me/31620626749?text=' + encodeURIComponent(tekst), '_blank', 'noopener');
    status.classList.add('klaar');
    status.textContent = `Bedankt! Je bericht staat klaar in ${mail ? 'je mail' : 'WhatsApp'}. Druk daar nog op verzenden. Lukt het niet? Bel 06 206 267 49.`;
  });
})();
