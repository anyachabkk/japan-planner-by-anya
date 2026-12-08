(() => {
  const nav = document.querySelector('.day-nav, nav.quick');
  if (!nav) return;
  const tools = nav.closest('.trip-tools, .sticky-tools, .tools');
  const search = tools?.querySelector('input');
  const items = [...nav.querySelectorAll('a[href^="#day-"]')]
    .map(link => ({ link, section: document.getElementById(link.hash.slice(1)) }))
    .filter(item => item.section);
  let current = null;
  let pending = false;

  function update() {
    pending = false;
    const visible = items.filter(({ section }) => !section.hidden && section.getClientRects().length);
    const top = tools ? (parseFloat(getComputedStyle(tools).top) || 0) : 0;
    const anchorOffset = Math.max(0, ...visible.map(({ section }) =>
      parseFloat(getComputedStyle(section).scrollMarginTop) || 0));
    const readingLine = Math.max(top + (tools?.getBoundingClientRect().height || 0) + 24, anchorOffset + 2);
    let active = visible[0] || null;
    for (const item of visible) {
      if (item.section.getBoundingClientRect().top <= readingLine) active = item;
      else break;
    }
    // A short final day may never reach the top of the viewport.
    if (visible.length && window.scrollY > 0 &&
        window.scrollY + window.innerHeight >= document.documentElement.scrollHeight - 2) {
      active = visible[visible.length - 1];
    }
    if (active === current) return;
    current = active;
    items.forEach(({ link }) => {
      if (link === active?.link) link.setAttribute('aria-current', 'true');
      else link.removeAttribute('aria-current');
    });
    if (!active) return;
    const bounds = nav.getBoundingClientRect();
    const linkBounds = active.link.getBoundingClientRect();
    if (linkBounds.left < bounds.left || linkBounds.right > bounds.right) {
      nav.scrollTo({
        left: nav.scrollLeft + linkBounds.left - bounds.left - (bounds.width - linkBounds.width) / 2,
        behavior: 'instant'
      });
    }
  }
  function schedule() {
    if (!pending) {
      pending = true;
      requestAnimationFrame(update);
    }
  }
  nav.addEventListener('click', event => {
    if (!event.target.closest('a[href^="#day-"]')) return;
    if (search?.value) {
      search.value = '';
      search.dispatchEvent(new Event('input', { bubbles: true }));
    }
    schedule();
  });
  search?.addEventListener('input', schedule);
  window.addEventListener('scroll', schedule, { passive: true });
  window.addEventListener('resize', schedule);
  window.addEventListener('hashchange', schedule);
  window.addEventListener('pageshow', schedule);
  if ('ResizeObserver' in window) {
    const observer = new ResizeObserver(schedule);
    if (tools) observer.observe(tools);
    items.forEach(({ section }) => observer.observe(section));
  }
  schedule();
})();
