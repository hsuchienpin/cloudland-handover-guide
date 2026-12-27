(() => {
  const nav = document.querySelector('nav');
  const links = Array.from(nav.querySelectorAll('a'));
  const sections = links.map(link => document.querySelector(link.hash));
  let frame;
  function markPosition() {
    frame = 0;
    const threshold = nav.offsetHeight + 36;
    let current = -1;
    sections.forEach((item, index) => {
      if (item.getBoundingClientRect().top <= threshold) current = index;
    });
    links.forEach((link, index) => {
      if (current === index) link.setAttribute('aria-current', 'location');
      else link.removeAttribute('aria-current');
    });
  }
  function scheduleMark() {
    if (!frame) frame = requestAnimationFrame(markPosition);
  }
  addEventListener('scroll', scheduleMark, {passive:true});
  addEventListener('resize', scheduleMark);
  markPosition();

  // Direct links to the original PNGs work without JavaScript or dialog support.
  const modal = document.getElementById('viewer');
  if (typeof modal.showModal !== 'function') return;
  const canvas = modal.querySelector('.canvas');
  const title = document.getElementById('view-title');
  const less = document.getElementById('less');
  const more = document.getElementById('more');
  const fit = document.getElementById('fit');
  let photo, width, limit;
  function zoom(nextWidth, reset = false) {
    if (!modal.open) return;
    const viewport = canvas.clientWidth;
    const old = photo.getBoundingClientRect();
    const centerX = (canvas.scrollLeft + viewport / 2) / old.width;
    const centerY = (canvas.scrollTop + canvas.clientHeight / 2) / old.height;
    limit = Math.max(viewport * 2, Number(photo.getAttribute('width')));
    width = Math.round(Math.min(limit, Math.max(viewport, nextWidth)));
    photo.style.width = width + 'px';
    photo.style.height = 'auto';
    modal.querySelector('.pan-hint').hidden = width <= viewport;
    const size = photo.getBoundingClientRect();
    canvas.scrollLeft = reset ? 0 : centerX * size.width - viewport / 2;
    canvas.scrollTop = reset ? 0 : centerY * size.height - canvas.clientHeight / 2;
    less.disabled = width <= viewport;
    more.disabled = width >= limit;
  }
  for (const link of document.querySelectorAll('a.picture')) {
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'picture';
    button.setAttribute('aria-label', link.getAttribute('aria-label'));
    button.setAttribute('aria-haspopup', 'dialog');
    button.append(link.querySelector('img'));
    link.replaceWith(button);
    button.addEventListener('click', () => {
      const original = button.querySelector('img');
      title.textContent = button.nextElementSibling.firstElementChild.textContent;
      photo = original.cloneNode();
      photo.loading = 'eager';
      photo.removeAttribute('fetchpriority');
      canvas.replaceChildren(photo);
      modal.showModal();
      const native = Number(photo.getAttribute('width')) / 2;
      zoom(Math.max(canvas.clientWidth, Math.min(canvas.clientWidth * 2.1, native)), true);
    });
  }
  less.addEventListener('click', () => zoom(width / 1.5));
  more.addEventListener('click', () => zoom(width * 1.5));
  fit.addEventListener('click', () => zoom(canvas.clientWidth, true));
  addEventListener('resize', () => { if (modal.open) zoom(canvas.clientWidth, true); });
  modal.addEventListener('close', () => canvas.replaceChildren());
})();
