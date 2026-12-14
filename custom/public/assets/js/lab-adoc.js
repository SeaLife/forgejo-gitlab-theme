// Forge Lab: client-side AsciiDoc rendering for Forgejo (which shows .adoc only as source text).
//
// Targets:
//   1. file view of *.adoc|*.asciidoc|*.asc  (…/src/<ref>/<path>.adoc, unless ?display=source)
//   2. a README.adoc shown as plain text on the project home or in a directory
//
// The source is fetched from the raw endpoint and converted with Asciidoctor.js (safe mode). Relative
// include:: directives are resolved against the raw URL of the document's directory, so they only read
// files of the same repository and revision; absolute URLs are turned into links (no allow-uri-read).
// The HTML is sanitized with DOMPurify before it is inserted.
// The libraries (≈1.1 MB) are loaded only on pages that contain AsciiDoc.

const ADOC_RE = /\.(adoc|asciidoc|asc)$/i;
const VENDOR = new URL('vendor/', import.meta.url);
const de = (document.documentElement.lang || '').startsWith('de');
const t = (deText, enText) => (de ? deText : enText);

let libs;
function loadLibs() {
  libs ??= Promise.all([
    import(new URL('asciidoctor-4.4.0.mjs', VENDOR).href),
    import(new URL('purify-3.5.1.mjs', VENDOR).href),
  ]).then(([asciidoctor, purify]) => ({convert: asciidoctor.convert, DOMPurify: purify.default}));
  return libs;
}

// highlight.js: common languages in the core bundle, a few extra grammars on demand
const HLJS = new URL('hljs-11.12.0/', VENDOR);
const EXTRA_LANGS = {groovy: 'groovy', gradle: 'gradle', dockerfile: 'dockerfile', docker: 'dockerfile',
  properties: 'properties', nginx: 'nginx', powershell: 'powershell', ps1: 'powershell'};
let hljsPromise;
async function highlight(root) {
  const blocks = [...root.querySelectorAll('pre code[data-lang], pre code[class*="language-"]')];
  if (!blocks.length) return;
  hljsPromise ??= import(new URL('highlight.min.js', HLJS).href).then((m) => {
    m.default.configure({ignoreUnescapedHTML: true});
    return m.default;
  });
  const hljs = await hljsPromise;
  for (const code of blocks) {
    const lang = (code.dataset.lang || code.className.match(/language-([\w+#-]+)/)?.[1] || '').toLowerCase();
    if (!lang) continue;
    if (!hljs.getLanguage(lang) && EXTRA_LANGS[lang]) {
      try {
        const grammar = await import(new URL(`${EXTRA_LANGS[lang]}.min.js`, HLJS).href);
        hljs.registerLanguage(lang, grammar.default);
      } catch { /* unknown grammar: leave the block plain */ }
    }
    if (!hljs.getLanguage(lang)) continue;
    // keep AsciiDoc callout markers (<b class="conum">) – highlight the text, then put the markers back
    const conums = [...code.querySelectorAll('.conum')].map((c) => c.outerHTML);
    code.querySelectorAll('.conum').forEach((c) => c.replaceWith('\u0000'));
    const {value} = hljs.highlight(code.textContent, {language: lang, ignoreIllegals: true});
    let i = 0;
    code.innerHTML = value.replace(/\u0000/g, () => conums[i++] ?? '');
    code.classList.add('hljs');
  }
}

const dirOf = (url) => url.slice(0, url.lastIndexOf('/') + 1);
const isRelative = (ref) => ref && !/^(?:[a-z][a-z0-9+.-]*:|\/\/|\/|#)/i.test(ref);

async function render(rawUrl, srcDirUrl) {
  const [{convert, DOMPurify}, source] = await Promise.all([
    loadLibs(),
    fetch(rawUrl, {credentials: 'same-origin'}).then((r) => {
      if (!r.ok) throw new Error(`HTTP ${r.status}`);
      return r.text();
    }),
  ]);
  const rawDir = new URL(dirOf(rawUrl), location.origin).href;
  const html = await convert(source, {
    safe: 'safe',
    base_dir: rawDir.replace(/\/$/, ''),
    // the '@' suffix lets the document override the value
    attributes: {
      showtitle: '', 'env-forgejo': '', 'outfilesuffix@': '.adoc',
      ...(de ? {'toc-title@': 'Inhaltsverzeichnis', 'figure-caption@': 'Abbildung', 'table-caption@': 'Tabelle',
        'example-caption@': 'Beispiel', 'note-caption@': 'Hinweis', 'tip-caption@': 'Tipp', 'warning-caption@': 'Warnung',
        'important-caption@': 'Wichtig', 'caution-caption@': 'Achtung'} : {}),
    },
  });
  const el = document.createElement('div');
  el.className = 'markup asciidoc gl-adoc';
  el.innerHTML = DOMPurify.sanitize(html, {ADD_ATTR: ['target']});
  // relative links → the repo's src view, relative images → the raw endpoint
  for (const a of el.querySelectorAll('a[href]')) {
    const href = a.getAttribute('href');
    if (isRelative(href)) a.setAttribute('href', new URL(href, new URL(srcDirUrl, location.origin)).href);
  }
  for (const img of el.querySelectorAll('img[src]')) {
    const src = img.getAttribute('src');
    if (isRelative(src)) img.setAttribute('src', new URL(src, rawDir).href);
  }
  await highlight(el);
  return el;
}

function errorBox(err) {
  const el = document.createElement('div');
  el.className = 'ui warning message gl-adoc-error';
  el.textContent = `${t('AsciiDoc konnte nicht gerendert werden', 'Could not render AsciiDoc')}: ${err.message || err}`;
  return el;
}

// Code / Preview switch in the file header, like GitLab (and our markdown header).
function addToggle(header, rendered, original) {
  const group = document.createElement('div');
  group.className = 'gl-btn-group gl-adoc-toggle';
  const mk = (label, active) => {
    const b = document.createElement('button');
    b.type = 'button';
    b.className = `ui small button${active ? ' active' : ''}`;
    b.textContent = label;
    return b;
  };
  const source = mk('Code', false);
  const preview = mk(t('Vorschau', 'Preview'), true);
  preview.addEventListener('click', () => {
    rendered.hidden = false; original.hidden = true;
    preview.classList.add('active'); source.classList.remove('active');
  });
  source.addEventListener('click', () => {
    rendered.hidden = true; original.hidden = false;
    source.classList.add('active'); preview.classList.remove('active');
  });
  group.append(source, preview);
  header.prepend(group);
}

async function renderFileView() {
  if (new URLSearchParams(location.search).has('display')) return;
  if (!/\/src\//.test(location.pathname) || !ADOC_RE.test(decodeURIComponent(location.pathname))) return;
  const view = document.querySelector('.non-diff-file-content .file-view.code-view');
  const box = document.querySelector('.non-diff-file-content');
  // prefer the permalink (raw by commit id): immutable, so the browser cache can never serve an older
  // revision after a push, and include:: targets are read from the very same commit
  const permalink = box?.querySelector('.file-header-right a[href*="/src/commit/"]');
  const rawLink = box?.querySelector('.file-header-right a[href*="/raw/"]');
  if (!view || !(permalink || rawLink)) return;
  const rawUrl = permalink ? permalink.getAttribute('href').replace('/src/commit/', '/raw/commit/') : rawLink.getAttribute('href');
  const srcDir = dirOf(location.pathname);
  view.classList.add('gl-adoc-pending');
  try {
    const el = await render(rawUrl, srcDir);
    view.hidden = true;
    view.after(el);
    addToggle(box.querySelector('.file-header-right'), el, view);
  } catch (err) {
    view.before(errorBox(err));
  } finally {
    view.classList.remove('gl-adoc-pending');
  }
}

async function renderReadme() {
  const readme = document.querySelector('#readme');
  const main = document.querySelector('.gl-repo-main[data-gl-raw-dir]');
  const view = readme?.querySelector('.file-view.plain-text');
  const name = readme?.querySelector('.file-header-left a')?.textContent.trim();
  if (!view || !main || !name || !ADOC_RE.test(name)) return;
  const rawUrl = main.dataset.glRawDir + encodeURIComponent(name);
  try {
    const el = await render(rawUrl, main.dataset.glSrcDir);
    view.hidden = true;
    view.after(el);
  } catch (err) {
    view.before(errorBox(err));
  }
}

renderFileView();
renderReadme();
