(function () {
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // topo ganha fundo ao rolar; botão fixo aparece no celular depois da abertura
  var top = document.getElementById('top');
  var cta = document.querySelector('.sticky-cta');
  var form = document.getElementById('inscricao');
  function onScroll() {
    var y = window.scrollY;
    top.classList.toggle('solid', y > 40);
    var nearForm = form && form.getBoundingClientRect().top < window.innerHeight * 0.6;
    cta.classList.toggle('show', y > window.innerHeight * 0.7 && !nearForm);
  }
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  // vídeo de fundo: respeita quem prefere menos movimento
  var hv = document.querySelector('.hero-video');
  if (reduce && hv) { hv.removeAttribute('autoplay'); hv.pause(); }

  // revelar ao rolar
  var items = document.querySelectorAll('.reveal');
  if ('IntersectionObserver' in window && !reduce) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); }
      });
    }, { threshold: 0.15 });
    items.forEach(function (el, i) { el.style.transitionDelay = (i % 3) * 90 + 'ms'; io.observe(el); });
  } else {
    items.forEach(function (el) { el.classList.add('in'); });
  }

  // números contam até o valor
  var counters = document.querySelectorAll('[data-count]');
  function runCount(el) {
    var to = parseInt(el.getAttribute('data-count'), 10);
    if (reduce) { el.textContent = to; return; }
    var start = null;
    function step(ts) {
      if (!start) start = ts;
      var p = Math.min((ts - start) / 1100, 1);
      el.textContent = Math.round(to * (1 - Math.pow(1 - p, 3)));
      if (p < 1) requestAnimationFrame(step);
    }
    requestAnimationFrame(step);
  }
  if ('IntersectionObserver' in window) {
    var co = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (e.isIntersecting) { runCount(e.target); co.unobserve(e.target); }
      });
    }, { threshold: 0.6 });
    counters.forEach(function (c) { if (!reduce) c.textContent = '0'; co.observe(c); });
  } else {
    counters.forEach(runCount);
  }

  // reels: carrega o vídeo só quando aparece; toca em foco ou ao tocar
  var frames = document.querySelectorAll('.reel-frame');
  function load(v) {
    if (!v.getAttribute('src') && v.getAttribute('data-src')) { v.src = v.getAttribute('data-src'); }
  }
  function playFrame(f) {
    var v = f.querySelector('video'); load(v);
    var p = v.play(); if (p && p.catch) p.catch(function () {});
    f.classList.add('on');
  }
  function stopFrame(f) { f.querySelector('video').pause(); f.classList.remove('on'); }
  frames.forEach(function (f) {
    var v = f.querySelector('video');
    f.addEventListener('mouseenter', function () { playFrame(f); });
    f.addEventListener('mouseleave', function () { stopFrame(f); });
    f.addEventListener('click', function () { f.classList.contains('on') ? stopFrame(f) : playFrame(f); });
  });
  if ('IntersectionObserver' in window && window.matchMedia('(hover: none)').matches && !reduce) {
    var vo = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) { e.isIntersecting ? playFrame(e.target) : stopFrame(e.target); });
    }, { threshold: 0.7 });
    frames.forEach(function (f) { vo.observe(f); });
  }

  // formulário do Tally: só carrega quando chega perto
  var ifr = document.querySelector('iframe[data-tally-src]');
  if (ifr) {
    var load1 = function () { ifr.src = ifr.getAttribute('data-tally-src'); };
    if ('IntersectionObserver' in window) {
      var fo = new IntersectionObserver(function (en) {
        if (en[0].isIntersecting) {
          fo.disconnect();
          var s = document.createElement('script');
          s.src = 'https://tally.so/widgets/embed.js'; s.async = true;
          s.onload = function () { if (window.Tally && Tally.loadEmbeds) { Tally.loadEmbeds(); } else { load1(); } };
          s.onerror = load1;
          document.body.appendChild(s);
        }
      }, { rootMargin: '400px' });
      fo.observe(ifr);
    } else { load1(); }
  }
})();
