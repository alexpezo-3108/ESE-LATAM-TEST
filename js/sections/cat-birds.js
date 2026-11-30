/* Aves al fondo del hero de Productos (mismo Lottie «Bird Flock» del Home).
   Cruzan de izquierda a derecha detrás del skyline (capa dentro de .s-cat__bg, antes de la ciudad).
   Pequeñas y lejanas; una bandada cada ~8–12 s, a veces con una más chica detrás. Pausa fuera de pantalla. */
(() => {
  const go = () => {
    const bg = document.querySelector('.s-cat__bg');
    const sec = bg && bg.closest('.s-cat');
    if (!bg || !window.lottie || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const rnd = (a, b) => a + Math.random() * (b - a);
    const layer = document.createElement('span'); layer.className = 's-cat__birds'; layer.setAttribute('aria-hidden', 'true');
    bg.insertBefore(layer, bg.querySelector('.s-cat__city'));
    const mk = (file) => { const el = document.createElement('div'); el.className = 's-cat__flock'; layer.appendChild(el);
      const a = lottie.loadAnimation({ container: el, renderer: 'svg', loop: true, autoplay: false, path: 'assets/lottie/' + file + '.json', rendererSettings: { preserveAspectRatio: 'xMidYMid meet' } });
      return { el, a, pass: null }; };
    const F = [mk('bird-flock'), mk('bird-pair')];
    let visible = false, timer = 0;
    const cross = (f, y, scale, dur) => {
      const W = layer.clientWidth, s = f.el.offsetWidth;
      f.a.setSpeed(rnd(0.6, 0.75)); f.a.goToAndPlay(Math.floor(rnd(0, 150)), true);
      f.pass = f.el.animate([
        { transform: `translate3d(${-s}px, ${y}px, 0) scale(${scale})`, opacity: 0 },
        { opacity: 0.7, offset: 0.06 },
        { opacity: 0.7, offset: 0.94 },
        { transform: `translate3d(${W + s * 0.3}px, ${y - rnd(0, 10)}px, 0) scale(${scale})`, opacity: 0 },
      ], { duration: dur, easing: 'linear', fill: 'both' });
      f.pass.onfinish = () => { f.a.pause(); f.pass = null; };
    };
    const fly = () => {
      if (!visible) return;
      const H = layer.clientHeight, dur = rnd(16000, 20000);
      if (!F[0].pass) cross(F[0], H * rnd(0.12, 0.42), rnd(0.8, 1), dur);
      if (!F[1].pass && Math.random() < 0.6) setTimeout(() => visible && !F[1].pass && cross(F[1], H * rnd(0.3, 0.55), rnd(0.6, 0.8), dur * rnd(0.85, 1.1)), rnd(1200, 3200));
      timer = setTimeout(fly, rnd(8000, 12000));
    };
    new IntersectionObserver(([en]) => {
      visible = en.isIntersecting;
      F.forEach((f) => { if (f.pass) { visible ? (f.pass.play(), f.a.play()) : (f.pass.pause(), f.a.pause()); } });
      clearTimeout(timer); if (visible) timer = setTimeout(fly, 1500);
    }).observe(sec);
  };
  if (window.lottie) go(); else addEventListener('load', go, { once: true });
})();
