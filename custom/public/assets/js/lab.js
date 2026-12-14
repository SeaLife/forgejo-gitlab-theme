// Forge Lab: sidebar toggle (desktop: collapse, remembered; mobile: overlay), remembered section state,
// "/" focuses the search. The saved section state is applied by an inline script in base/head_navbar.tmpl
// before the first paint – here we only record changes.
(() => {
  const root = document.documentElement;
  const mobile = window.matchMedia('(max-width: 1023.98px)');
  const store = (k, v) => { try { localStorage.setItem(k, v); } catch { /* private mode */ } };

  // transitions only after the first paint, so nothing animates while a page loads
  requestAnimationFrame(() => requestAnimationFrame(() => root.classList.add('gl-ready')));

  for (const btn of document.querySelectorAll('[data-gl-sidebar-toggle]')) {
    btn.addEventListener('click', () => {
      if (mobile.matches) {
        root.classList.toggle('gl-sidebar-open');
        return;
      }
      const collapsed = root.classList.toggle('gl-sidebar-collapsed');
      store('gl-sidebar-collapsed', collapsed ? '1' : '0');
    });
  }
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') root.classList.remove('gl-sidebar-open');
  });
  mobile.addEventListener('change', () => root.classList.remove('gl-sidebar-open'));

  for (const sec of document.querySelectorAll('#gl-sidebar details.gl-section[data-section]')) {
    sec.addEventListener('toggle', () => store(`gl-section:${sec.dataset.section}`, sec.open ? '1' : '0'));
  }
  // Like GitLab: following a link inside a section keeps that section open on the next page; following
  // the same link from "Pinned" does not. The inline script at the end of head_navbar.tmpl reads this.
  document.querySelector('#gl-sidebar')?.addEventListener('click', (e) => {
    const link = e.target.closest('details.gl-section[data-section] a.gl-nav-item');
    if (!link || e.ctrlKey || e.metaKey || e.shiftKey || e.button !== 0) return;
    try { sessionStorage.setItem('gl-nav-from', link.closest('details').dataset.section); } catch {}
  });

  document.addEventListener('keydown', (e) => {
    if (e.key !== '/' || e.ctrlKey || e.metaKey || e.altKey) return;
    if (e.target.closest('input, textarea, select, [contenteditable="true"], .CodeMirror, .monaco-editor')) return;
    const input = document.querySelector('#gl-topbar .gl-tb-search input');
    if (!input) return;
    e.preventDefault();
    input.focus();
  });
})();
