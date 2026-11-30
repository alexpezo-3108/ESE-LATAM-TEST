/* Entrada del blog: arma la página desde BLOG_POSTS según ?p=slug (corre antes de motion.js) */
(() => {
  const POSTS = window.BLOG_POSTS || [];
  if (!POSTS.length || !document.querySelector('.s-post')) return;
  const slug = new URLSearchParams(location.search).get('p');
  const key = (p) => (p.date || '9999-99') + '-' + String(999 - (p.order || 0)).padStart(3, '0');
  const sorted = [...POSTS].sort((a, b) => key(b).localeCompare(key(a)));
  const post = POSTS.find((p) => p.slug === slug) || sorted[0];
  const $ = (s) => document.querySelector(s);
  const esc = (s) => String(s ?? '').replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const inline = (s) => esc(s).replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>').replace(/(^|[^*])\*([^*\s][^*]*?)\*(?!\*)/g, '$1<em>$2</em>')
    .replace(/(https?:\/\/[^\s<)]+[^\s<).,:;])/g, '<a href="$1" target="_blank" rel="noopener">$1</a>');
  const ytId = (u) => { const m = String(u).match(/(?:youtu\.be\/|v=|shorts\/|embed\/)([\w-]{11})/); return m ? m[1] : ''; };
  // Reproductor estándar de YouTube (embed directo, sin portada ni botón propios)
  const video = (u, n) => { const id = ytId(u); return id ? `<figure class="post-video">
            <div class="post-video__frame">
              <iframe src="https://www.youtube-nocookie.com/embed/${id}?rel=0" title="Video${n ? ' ' + n : ''} de YouTube" loading="lazy" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share" referrerpolicy="strict-origin-when-cross-origin" allowfullscreen></iframe>
            </div>
          </figure>` : ''; };

  // Contenido: «##» subtítulo, «-» lista, «**» negrita, [Video de YouTube: link]
  let vids = 0; const used = new Set();
  const blocks = []; let list = null, para = [];
  const flushP = () => { if (para.length) { blocks.push('<p>' + inline(para.join(' ')) + '</p>'); para = []; } };
  const flushL = () => { if (list) { blocks.push('<ul>' + list.map((li) => '<li>' + inline(li) + '</li>').join('') + '</ul>'); list = null; } };
  (post.content || '').split('\n').forEach((raw) => {
    const l = raw.trim();
    const v = l.match(/^\[Video de YouTube:\s*(.+?)\]$/i);
    if (!l) { flushP(); flushL(); return; }
    if (v) { flushP(); flushL(); used.add(ytId(v[1])); blocks.push(video(v[1], ++vids)); return; }
    if (/^##\s+/.test(l)) { flushP(); flushL(); blocks.push('<h2>' + inline(l.replace(/^##\s+/, '')) + '</h2>'); return; }
    if (/^-\s+/.test(l)) { flushP(); (list ||= []).push(l.replace(/^-\s+/, '')); return; }
    flushL(); para.push(l);
  });
  flushP(); flushL();
  // Videos de la columna que no aparecen en el texto: al final
  (post.videos || []).filter((u) => ytId(u) && !used.has(ytId(u))).forEach((u) => blocks.push(video(u, ++vids)));
  const firstP = blocks.findIndex((b) => b.startsWith('<p>'));
  if (firstP > -1) blocks[firstP] = blocks[firstP].replace('<p>', '<p class="post-body__intro">');

  document.title = post.title + ' | Blog ESE Latam';
  const crumb = document.querySelector('.post-hero .breadcrumb [aria-current="page"]'); if (crumb) crumb.textContent = post.title;
  const cat = $('.post-hero__cat'); if (cat) { cat.textContent = post.cat; cat.href = 'blog.html'; }
  const h1 = $('.post-hero__title'); if (h1) h1.textContent = post.title;
  const lead = $('.post-hero__lead'); if (lead) { const t = post.lead || post.desc || ''; lead.textContent = t; lead.hidden = !t; }
  const meta = $('.post-meta');
  if (meta) meta.innerHTML = [
    post.place && `<li class="post-meta__item"><span class="post-meta__icon" aria-hidden="true"><i class="ph ph-map-pin"></i></span>${esc(post.place)}</li>`,
    post.dateLabel && `<li class="post-meta__item"><span class="post-meta__icon" aria-hidden="true"><i class="ph ph-calendar-blank"></i></span><time datetime="${post.date}">${esc(post.dateLabel)}</time></li>`,
  ].filter(Boolean).join('');
  const cap = $('.post-hero__figure .post-caption'); if (cap) cap.remove();
  const media = $('.post-hero__media');
  if (media && post.cover) media.innerHTML = `<img src="${post.cover.src}" srcset="${post.cover.srcset}" sizes="(min-width: 90em) 90rem, 100vw" alt="${esc(post.title)}" fetchpriority="high" decoding="async">`;

  // Franja de métricas (solo si hay)
  const body = $('.post-body');
  if (post.metrics && post.metrics.length) {
    const strip = document.createElement('ul');
    strip.className = 'chal-stats post-stats'; strip.setAttribute('role', 'list');
    strip.style.setProperty('--n', post.metrics.length);
    strip.innerHTML = post.metrics.map(([v, l]) => `<li class="chal-stat"><span class="chal-stat__value">${esc(v)}</span><span class="chal-stat__label">${esc(l)}</span></li>`).join('');
    body.parentElement.insertBefore(strip, body);
  }
  const foot = body.querySelector('.post-foot');
  if (post.gallery && post.gallery.length) {
    const G = post.gallery, MAX = 9, total = G.length;
    const item = (g, i) => `<a class="post-gallery__item" role="listitem" href="${g.src}" target="_blank" rel="noopener"${i >= MAX ? ' hidden' : ''} aria-label="Ver imagen ${i + 1} de ${total} en tamaño completo"><img src="${g.src}" srcset="${g.srcset}" sizes="(min-width: 48em) 23rem, 50vw" alt="" loading="lazy" decoding="async"></a>`;
    blocks.push(`<div class="post-gallery-wrap"><div class="post-gallery" role="list" aria-label="Galería de imágenes" id="post-gallery" style="--ratio: ${post.galleryRatio || '3/2'}">${G.map(item).join('')}</div>${total > MAX ? `<button class="btn btn--secondary btn--sm post-gallery__more" type="button" aria-controls="post-gallery" data-gallery-more>Ver todas las fotos (${total})</button>` : ''}</div>`);
  }
  body.innerHTML = blocks.join('\n');
  body.querySelector('[data-gallery-more]')?.addEventListener('click', (e) => {
    const g = body.querySelector('#post-gallery');
    const hidden = [...g.querySelectorAll('.post-gallery__item[hidden]')];
    hidden.forEach((el) => { el.hidden = false; });
    e.currentTarget.remove();
    hidden[0]?.focus();
  });
  if (foot) {
    body.append(foot);
    const tags = foot.querySelector('.post-tags');
    if (tags) tags.innerHTML = (post.tags || []).map((t) => `<li><a class="post-tags__item" href="blog.html">${esc(t)}</a></li>`).join('');
  }

  // Relacionadas: misma categoría primero, luego las más recientes
  const track = document.querySelector('[data-cases-track]');
  if (track) {
    const rel = [...sorted.filter((p) => p !== post && p.cat === post.cat), ...sorted.filter((p) => p !== post && p.cat !== post.cat)].slice(0, 4);
    track.innerHTML = rel.map((p, i) => `<li class="case" data-reveal="mask" data-reveal-delay="${(i * 0.08).toFixed(2)}">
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
          </li>`).join('');
  }
})();
