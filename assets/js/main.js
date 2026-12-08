(function () {
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // Topo com fundo ao rolar + WhatsApp depois do hero
  var bar = document.querySelector('.topbar');
  var wa = document.querySelector('.wp-wa');
  var hero = document.querySelector('.hero');
  function onScroll() {
    var y = window.scrollY;
    if (bar) bar.classList.toggle('is-scrolled', y > 24);
    if (wa) wa.classList.toggle('is-visible', !hero || y > hero.offsetHeight * 0.6);
  }
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  // Entrada ao rolar
  var items = document.querySelectorAll('.wp-reveal, .photo-frame');
  if (reduce || !('IntersectionObserver' in window)) {
    items.forEach(function (el) { el.classList.add('is-in'); });
  } else {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (e.isIntersecting) { e.target.classList.add('is-in'); io.unobserve(e.target); }
      });
    }, { threshold: 0.14, rootMargin: '0px 0px -40px 0px' });
    items.forEach(function (el) { io.observe(el); });
  }

  // Contagem dos números
  var counters = document.querySelectorAll('[data-count]');
  function run(el) {
    var end = parseFloat(el.getAttribute('data-count'));
    var pre = el.getAttribute('data-pre') || '';
    var suf = el.getAttribute('data-suf') || '';
    if (reduce) { el.textContent = pre + end + suf; return; }
    var t0 = null, dur = 1200;
    function step(t) {
      if (!t0) t0 = t;
      var p = Math.min((t - t0) / dur, 1);
      var v = Math.round(end * (1 - Math.pow(1 - p, 3)));
      el.textContent = pre + v + suf;
      if (p < 1) requestAnimationFrame(step);
    }
    requestAnimationFrame(step);
  }
  if ('IntersectionObserver' in window) {
    var co = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) { if (e.isIntersecting) { run(e.target); co.unobserve(e.target); } });
    }, { threshold: 0.6 });
    counters.forEach(function (el) { co.observe(el); });
  } else { counters.forEach(run); }

  // Cronômetro da videochamada (assessoria)
  if (!reduce) {
    document.querySelectorAll('[data-timer]').forEach(function (el) {
      var s = 3600;
      setInterval(function () {
        s = s > 0 ? s - 1 : 3600;
        var m = Math.floor(s / 60), r = s % 60;
        el.textContent = (m < 10 ? '0' : '') + m + ':' + (r < 10 ? '0' : '') + r;
      }, 1000);
    });
  }

  // Capítulos em grade: o conteúdo abre num painel logo abaixo da linha clicada
  document.querySelectorAll('.mods').forEach(function (grid) {
    grid.classList.add('js');
    var panel = document.createElement('div');
    panel.className = 'mod-panel';
    var mods = [].slice.call(grid.querySelectorAll('details.mod'));
    mods.forEach(function (d) {
      d.addEventListener('toggle', function () {
        if (d.open) {
          mods.forEach(function (o) { if (o !== d) o.open = false; });
          if (panel.parentNode) panel.parentNode.removeChild(panel);
          var top = d.offsetTop, last = d;
          [].slice.call(grid.children).forEach(function (c) { if (c.offsetTop === top) last = c; });
          panel.innerHTML = '<h4><span>' + d.querySelector('.mod__num').textContent + '</span>' +
            d.querySelector('.mod__title').textContent + '</h4>' + d.querySelector('.mod__body').innerHTML;
          last.insertAdjacentElement('afterend', panel);
        } else if (!mods.some(function (o) { return o.open; }) && panel.parentNode) {
          panel.parentNode.removeChild(panel);
        }
      });
    });
  });

  // Acordeão: um aberto por vez dentro do mesmo grupo
  document.querySelectorAll('[data-acc-group]').forEach(function (group) {
    var all = group.querySelectorAll('details');
    all.forEach(function (d) {
      d.addEventListener('toggle', function () {
        if (d.open) all.forEach(function (o) { if (o !== d) o.open = false; });
      });
    });
  });
})();
