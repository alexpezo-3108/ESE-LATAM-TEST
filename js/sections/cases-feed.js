/* Componente «Casos reales»: llena [data-cases-feed] con las entradas del blog (misma card que el blog).
   Prioriza «Casos de éxito», luego las más recientes. En WP: query de las últimas N entradas. */
(() => {
  const POSTS = window.BLOG_POSTS || [];
  const roots = document.querySelectorAll('[data-cases-feed]');
  if (!POSTS.length || !roots.length) return;
  const esc = (s) => String(s ?? '').replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const key = (p) => (p.date || '9999-99') + '-' + String(999 - (p.order || 0)).padStart(3, '0');
  const sorted = [...POSTS].sort((a, b) => key(b).localeCompare(key(a)));
  const card = (p, i) => `<li class="case" data-reveal="mask" data-reveal-delay="${(i * 0.08).toFixed(2)}">
            <a class="case__link" href="${p.href}">
              <div class="case__media" aria-hidden="true">${p.img ? `<img src="${p.img}" alt="" loading="lazy" decoding="async">` : '<div class="placeholder"></div>'}</div>
              <div class="case__tags"><span class="case__tag${p.cat === 'Casos de éxito' ? ' case__tag--accent' : ''}">${esc(p.cat)}</span></div>
              <div class="case__bottom">
                ${p.stats ? `<div class="case__stats">${p.stats.map(([n, l]) => `<div><span class="case__stat-n">${esc(n)}</span><span class="case__stat-l">${esc(l)}</span></div>`).join('')}</div>` : ''}
                <div class="case__foot">
                  <div class="case__copy">
                    <h3 class="case__title case__title--clamp" title="${esc(p.title)}">${esc(p.shortTitle || p.title)}</h3>
                    <div class="case__more"><p class="case__desc">${esc(p.desc)}</p></div>
                  </div>
                  <span class="case__arrow" aria-hidden="true"><i class="ph-bold ph-arrow-up-right"></i></span>
                </div>
              </div>
            </a>
          </li>`;
  roots.forEach((root) => {
    const track = root.querySelector('[data-cases-track]');
    if (!track) return;
    const n = +root.dataset.casesFeed || 4;
    const pick = [...sorted.filter((p) => p.cat === 'Casos de éxito'), ...sorted.filter((p) => p.cat !== 'Casos de éxito')].slice(0, n);
    track.innerHTML = pick.map(card).join('');
    root.querySelectorAll('a.btn').forEach((b) => { if (/Ver todos los casos/i.test(b.textContent)) b.href = 'blog.html'; });
  });
})();
