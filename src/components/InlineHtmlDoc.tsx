import { useEffect, useRef, useState } from 'react';

type Props = {
  src: string;
  title: string;
  /** When set, mount only this section (e.g. `[data-id="domain"]`). */
  select?: string;
  /** Hide heading + body copy so only visuals/artifacts remain. */
  hideCopy?: boolean;
  /** Design-system board: open this view after the board script boots. */
  dsView?: 'components' | 'colors' | 'buttons' | 'icons' | 'typography';
};

/**
 * Bake a preview HTML file into the light DOM (design-mode selectable).
 * Styles come from that file. Only font URLs are rewritten for Vite public/.
 * Portfolio class collisions are quarantined in work-project.css — not here.
 */

function docBase(src: string): string {
  const path = src.split('?')[0] ?? src;
  const i = path.lastIndexOf('/');
  return i >= 0 ? path.slice(0, i + 1) : '/';
}

function toAbs(url: string, base: string): string {
  if (!url || url.startsWith('#') || url.startsWith('data:') || url.startsWith('blob:')) return url;
  if (/^(https?:|mailto:|tel:|javascript:)/i.test(url)) return url;
  if (url.startsWith('//')) return `${window.location.protocol}${url}`;
  if (url.startsWith('/')) return url;
  try {
    const abs = new URL(url, `${window.location.origin}${base}`);
    return `${abs.pathname}${abs.search}${abs.hash}`;
  } catch {
    return url;
  }
}

function rewriteAssetUrls(css: string, cssUrlBase: string, rootSel = '.inline-html-root'): string {
  let out = css;
  out = out.replace(/url\(\s*(['"]?)(?:\.\.\/)+public\/fonts\//g, 'url($1/fonts/');
  out = out.replace(/url\(\s*(['"]?)\/?public\/fonts\//g, 'url($1/fonts/');
  out = out.replace(/url\(\s*(['"]?)(?!\/|data:|https?:|blob:)([^'")]+)\1\s*\)/g, (_m, q, rel) => {
    if (String(rel).startsWith('/fonts/')) return `url(${q || ''}${rel}${q || ''})`;
    try {
      const abs = new URL(rel, `${window.location.origin}${cssUrlBase}`);
      return `url(${q || ''}${abs.pathname}${abs.search}${q || ''})`;
    } catch {
      return _m;
    }
  });
  // Point html/body hooks at the bake/partial root so embed/theme scripts still work.
  out = out.replace(/html(\[[^\]]+\])\s+body/g, `${rootSel}$1`);
  out = out.replace(/html(\[[^\]]+\])/g, `${rootSel}$1`);
  out = out.replace(/(^|[,}\s])html(\s*[,{])/g, `$1${rootSel}$2`);
  out = out.replace(/(^|[,}\s])body(\s*[,{])/g, `$1${rootSel}$2`);
  out = out.replace(/:root\b/g, rootSel);
  return out;
}

/** Pull balanced {...} starting at openIdx (must point at '{'). */
function sliceBalanced(css: string, openIdx: number): string | null {
  if (css[openIdx] !== '{') return null;
  let depth = 0;
  for (let i = openIdx; i < css.length; i++) {
    const ch = css[i];
    if (ch === '{') depth++;
    else if (ch === '}') {
      depth--;
      if (depth === 0) return css.slice(openIdx, i + 1);
    }
  }
  return null;
}

/** Keep @font-face / @keyframes whole so dash animations survive scoping. */
function stashAtRules(css: string): { css: string; stash: string[] } {
  const stash: string[] = [];
  let out = '';
  let i = 0;
  const re = /@(?:font-face|keyframes\s+[\w-]+)\s*\{/g;
  let m: RegExpExecArray | null;
  while ((m = re.exec(css))) {
    const openIdx = m.index + m[0].length - 1;
    const body = sliceBalanced(css, openIdx);
    if (!body) continue;
    out += css.slice(i, m.index);
    const iStash = stash.length;
    stash.push(css.slice(m.index, openIdx + body.length));
    out += `/*__SCOPE_STASH_${iStash}__*/`;
    i = openIdx + body.length;
    re.lastIndex = i;
  }
  out += css.slice(i);
  return { css: out, stash };
}

/** Keep embedded preview CSS from overriding the parent case study. */
function scopeCssTo(css: string, scope: string): string {
  const { css: withoutAt, stash } = stashAtRules(css);
  let out = withoutAt;

  const prefixList = (selectors: string) =>
    selectors
      .split(',')
      .map((raw) => {
        const s = raw.trim();
        if (!s) return s;
        if (s.startsWith(scope)) return s;
        if (s === ':root' || s === 'html' || s === 'body') return scope;
        if (s.startsWith(':root') || s.startsWith('html') || s.startsWith('body')) {
          return s.replace(/^(:root|html|body)/, scope);
        }
        return `${scope} ${s}`;
      })
      .join(', ');

  // Walk top-level rules; prefix selectors; leave @media bodies scoped inside.
  let built = '';
  let idx = 0;
  while (idx < out.length) {
    const start = out.slice(idx).search(/\S/);
    if (start < 0) break;
    idx += start;
    if (out.startsWith('/*', idx)) {
      const end = out.indexOf('*/', idx + 2);
      const stop = end < 0 ? out.length : end + 2;
      built += out.slice(idx, stop);
      idx = stop;
      continue;
    }
    if (out.startsWith('@media', idx)) {
      const brace = out.indexOf('{', idx);
      if (brace < 0) break;
      const body = sliceBalanced(out, brace);
      if (!body) break;
      const query = out.slice(idx, brace);
      const inner = body.slice(1, -1).replace(/(^|})\s*([^{}@/][^{]*?)\s*\{/g, (_mm, br, selectors) => {
        return `${br} ${prefixList(String(selectors))} {`;
      });
      built += `${query}{${inner}}`;
      idx = brace + body.length;
      continue;
    }
    if (out[idx] === '@') {
      const brace = out.indexOf('{', idx);
      if (brace < 0) {
        built += out.slice(idx);
        break;
      }
      const body = sliceBalanced(out, brace);
      if (!body) break;
      built += out.slice(idx, brace + body.length);
      idx = brace + body.length;
      continue;
    }
    const brace = out.indexOf('{', idx);
    if (brace < 0) {
      built += out.slice(idx);
      break;
    }
    const body = sliceBalanced(out, brace);
    if (!body) break;
    const selectors = out.slice(idx, brace);
    built += `${prefixList(selectors)} ${body}`;
    idx = brace + body.length;
  }

  return built.replace(/\/\*__SCOPE_STASH_(\d+)__\*\//g, (_m, i) => stash[Number(i)] || '');
}

function rewriteTree(root: ParentNode, base: string) {
  root.querySelectorAll<HTMLElement>('[href], [src], [poster]').forEach((el) => {
    for (const attr of ['href', 'src', 'poster'] as const) {
      const raw = el.getAttribute(attr);
      if (!raw) continue;
      el.setAttribute(attr, toAbs(raw, base));
    }
  });
}

function copyAttrs(from: Element, to: HTMLElement) {
  for (const attr of from.getAttributeNames()) {
    if (attr === 'class') continue;
    to.setAttribute(attr, from.getAttribute(attr) || '');
  }
}

function applyEmbedFromSrc(root: HTMLElement, src: string) {
  const embed = new URL(src, window.location.origin).searchParams.get('embed');
  if (embed) root.dataset.embed = embed;
}

const htmlTextCache = new Map<string, Promise<string>>();
const cssTextCache = new Map<string, Promise<string>>();

async function fetchHtml(src: string): Promise<string> {
  let pending = htmlTextCache.get(src);
  if (!pending) {
    pending = fetch(src).then(async (res) => {
      if (!res.ok) throw new Error(`Failed to load ${src}`);
      return res.text();
    });
    htmlTextCache.set(src, pending);
  }
  return pending;
}

/** Warm the case HTML so the next bake slide does not wait on network. */
export function prefetchInlineHtml(src: string) {
  void fetchHtml(src).catch(() => {
    htmlTextCache.delete(src);
  });
}

async function fetchCss(href: string): Promise<string> {
  let pending = cssTextCache.get(href);
  if (!pending) {
    pending = fetch(href).then(async (res) => {
      if (!res.ok) return '';
      return res.text();
    });
    cssTextCache.set(href, pending);
  }
  return pending;
}

async function appendStyles(
  target: HTMLElement,
  parsed: Document,
  base: string,
  opts?: { rootSel?: string; scope?: string },
) {
  const rootSel = opts?.rootSel ?? '.inline-html-root';
  const scope = opts?.scope;
  for (const style of parsed.querySelectorAll('style')) {
    const el = document.createElement('style');
    let css = rewriteAssetUrls(style.textContent || '', base, rootSel);
    if (scope) css = scopeCssTo(css, scope);
    el.textContent = css;
    target.appendChild(el);
  }
  for (const link of parsed.querySelectorAll<HTMLLinkElement>('link[rel="stylesheet"]')) {
    const href = toAbs(link.getAttribute('href') || '', base);
    if (!href) continue;
    if (/^https?:/i.test(href) && !href.includes(window.location.host)) {
      const keep = document.createElement('link');
      keep.rel = 'stylesheet';
      keep.href = href;
      target.appendChild(keep);
      continue;
    }
    const el = document.createElement('style');
    el.dataset.href = href;
    let css = rewriteAssetUrls(await fetchCss(href), docBase(href), rootSel);
    if (scope) css = scopeCssTo(css, scope);
    el.textContent = css;
    target.appendChild(el);
  }
}

async function mountPartial(host: HTMLElement, src: string, select: string) {
  const html = await fetchHtml(src);
  const parsed = new DOMParser().parseFromString(html, 'text/html');
  const base = docBase(src);

  const shell = document.createElement('div');
  shell.className = 'inline-partial-root';
  copyAttrs(parsed.documentElement, shell);
  applyEmbedFromSrc(shell, src);
  if (!shell.dataset.embed) shell.dataset.embed = 'map';

  // Scope playbook CSS so it cannot override manufacturing .rail / fonts / hero.
  await appendStyles(shell, parsed, base, {
    rootSel: '.inline-partial-root',
    scope: '.inline-partial-root',
  });

  const picked = parsed.querySelector(select);
  if (!picked) throw new Error(`Selector ${select} not found in ${src}`);
  let clone = document.importNode(picked, true) as HTMLElement;
  if (clone.tagName === 'SECTION' || clone.tagName === 'BODY') {
    const div = document.createElement('div');
    for (const attr of clone.getAttributeNames()) {
      div.setAttribute(attr, clone.getAttribute(attr) || '');
    }
    while (clone.firstChild) div.appendChild(clone.firstChild);
    clone = div;
  }
  rewriteTree(clone, base);
  shell.appendChild(clone);
  host.replaceChildren();
  host.appendChild(shell);

  const mapScript = parsed.querySelector<HTMLScriptElement>('script[src*="plant-map"]');
  if (mapScript) {
    const mapSrc = toAbs(mapScript.getAttribute('src') || '', base);
    const bust = mapSrc.includes('?') ? '&' : '?';
    await runExternalScript(`${mapSrc}${bust}v=flow-glue-7`, shell);
    // Layout (side labels / spacing) can settle after first paint — nudge a redraw.
    requestAnimationFrame(() => {
      requestAnimationFrame(() => window.dispatchEvent(new Event('resize')));
    });
    window.setTimeout(() => window.dispatchEvent(new Event('resize')), 200);
  }
  const bayRailScript = parsed.querySelector<HTMLScriptElement>('script[src*="bay-rail"]');
  if (bayRailScript) {
    const baySrc = toAbs(bayRailScript.getAttribute('src') || '', base);
    const bust = baySrc.includes('?') ? '&' : '?';
    await runExternalScript(`${baySrc}${bust}v=bay-rail-32`, shell);
  }
  // Journey / other partials that paint via inline scripts (viewport canvas, etc.).
  if (!mapScript && !bayRailScript) {
    await runInlineScripts(shell);
  }
}

async function expandInlineHosts(root: HTMLElement, pageBase: string) {
  for (const host of root.querySelectorAll<HTMLElement>('[data-inline-src]')) {
    const src = host.getAttribute('data-inline-src');
    if (!src) continue;
    const select = host.getAttribute('data-inline-select') || '[data-one-flow]';
    try {
      await mountPartial(host, toAbs(src, pageBase), select);
    } catch {
      host.textContent = 'Could not load embedded preview.';
    }
  }
}

function makeDocStub(root: HTMLElement) {
  const empty = {
    addEventListener() {},
    removeEventListener() {},
    classList: { add() {}, remove() {}, toggle() {}, contains: () => false },
    style: {} as CSSStyleDeclaration,
    getContext: () => null,
    getBoundingClientRect: () => ({ top: 0, left: 0, width: 0, height: 0, right: 0, bottom: 0, x: 0, y: 0, toJSON() {} }),
    appendChild() { return null; },
    prepend() { return null; },
    append() {},
    querySelector: () => null,
    querySelectorAll: () => [] as unknown as NodeListOf<Element>,
    children: [] as unknown as HTMLCollection,
    textContent: '',
    innerHTML: '',
    clientWidth: 0,
    clientHeight: 0,
    scrollLeft: 0,
    scrollBy() {},
    setPointerCapture() {},
    setAttribute() {},
    getAttribute: () => null,
    removeAttribute() {},
  };
  // Page scripts create nodes via document.createElement* — proxy to the real
  // document so journey / flow / bay-rail paints land in this bake root.
  return {
    documentElement: root,
    body: root,
    getElementById: (id: string) => root.querySelector(`#${CSS.escape(id)}`) || empty,
    querySelector: (sel: string) => root.querySelector(sel),
    querySelectorAll: (sel: string) => root.querySelectorAll(sel),
    createElement: ((tag: string, opts?: ElementCreationOptions) =>
      document.createElement(tag, opts)) as Document['createElement'],
    createElementNS: ((ns: string | null, tag: string) =>
      document.createElementNS(ns, tag)) as Document['createElementNS'],
    createTextNode: (text: string) => document.createTextNode(text),
    createDocumentFragment: () => document.createDocumentFragment(),
    addEventListener: (type: string, listener: EventListenerOrEventListenerObject, options?: boolean | AddEventListenerOptions) =>
      document.addEventListener(type, listener, options),
    removeEventListener: (type: string, listener: EventListenerOrEventListenerObject, options?: boolean | EventListenerOptions) =>
      document.removeEventListener(type, listener, options),
    get hidden() {
      return document.hidden;
    },
  };
}

let dsBoot: Promise<void> = Promise.resolve();

function enqueueDsBoot(task: () => Promise<void>) {
  const run = dsBoot.then(task, task);
  dsBoot = run.then(
    () => undefined,
    () => undefined,
  );
  return run;
}

async function loadRealScript(src: string) {
  if (document.querySelector(`script[src="${src}"]`)) return;
  await new Promise<void>((resolve, reject) => {
    const el = document.createElement('script');
    el.src = src;
    el.onload = () => resolve();
    el.onerror = () => reject(new Error(`Failed to load ${src}`));
    document.head.appendChild(el);
  });
}

async function runScopedScript(code: string, root: HTMLElement, label: string) {
  try {
    // Pass a document stub so page scripts resolve #ids inside this bake only.
    // eslint-disable-next-line no-new-func
    const run = new Function('__INLINE_ROOT__', 'document', 'window', code);
    run(root, makeDocStub(root), window);
  } catch (err) {
    console.warn('[InlineHtmlDoc] script failed', label, err);
  }
}

async function runExternalScript(src: string, root: HTMLElement) {
  const res = await fetch(src);
  if (!res.ok) return;
  const code = await res.text();
  await runScopedScript(code, root, src);
}

async function runInlineScripts(root: HTMLElement) {
  const scripts = [...root.querySelectorAll('script')];
  for (const old of scripts) {
    const src = old.getAttribute('src');
    if (src) {
      old.remove();
      await runExternalScript(src, root);
      continue;
    }
    const code = old.textContent || '';
    old.remove();
    await runScopedScript(code, root, 'inline');
  }
}

async function mountHtml(
  host: HTMLElement,
  src: string,
  opts?: { select?: string; hideCopy?: boolean; dsView?: Props['dsView']; isCancelled?: () => boolean },
) {
  const isCancelled = opts?.isCancelled ?? (() => false);
  const html = await fetchHtml(src);
  if (isCancelled()) return;
  const parsed = new DOMParser().parseFromString(html, 'text/html');
  const base = docBase(src);
  const select = opts?.select;
  const hideCopy = Boolean(opts?.hideCopy);

  host.replaceChildren();
  host.dataset.inlineDoc = src;
  if (select) host.dataset.inlineSelect = select;

  const root = document.createElement('div');
  root.className = 'inline-html-root';
  if (hideCopy) root.classList.add('is-hide-copy');
  if (select) root.classList.add('is-section-bake');
  copyAttrs(parsed.documentElement, root);
  if (parsed.body?.className) {
    root.classList.add(...parsed.body.className.split(/\s+/).filter(Boolean));
  }
  applyEmbedFromSrc(root, src);

  await appendStyles(root, parsed, base);
  if (isCancelled()) return;

  // Ensure manufacturing @font-face files are actually requested.
  void document.fonts.load('600 64px "Bricolage Grotesque"');
  void document.fonts.load('500 20px "DM Sans"');
  void document.fonts.load('560 68px "Rethink Sans"');

  if (select) {
    const picked = parsed.querySelector(select);
    if (!picked) throw new Error(`Selector ${select} not found in ${src}`);
    let clone = document.importNode(picked, true) as HTMLElement;
    if (clone.tagName === 'SECTION') {
      const div = document.createElement('div');
      for (const attr of clone.getAttributeNames()) {
        div.setAttribute(attr, clone.getAttribute(attr) || '');
      }
      while (clone.firstChild) div.appendChild(clone.firstChild);
      clone = div;
    }
    rewriteTree(clone, base);
    // Hide rail copy only — keep artifacts / frames / map / deck on stage.
    if (hideCopy) {
      clone.querySelectorAll('h1, h2, .copy, .lede').forEach((el) => el.remove());
    }
    clone.querySelectorAll('iframe').forEach((frame) => {
      const frameSrc = frame.getAttribute('src') || '';
      if (/youtube|vimeo|nocookie/i.test(frameSrc)) return;
      const wrap = document.createElement('div');
      wrap.className = frame.className || 'map-embed is-host';
      wrap.setAttribute('role', 'region');
      wrap.setAttribute('aria-label', frame.getAttribute('title') || 'Embedded preview');
      wrap.setAttribute('data-inline-src', frameSrc);
      wrap.setAttribute('data-inline-select', '[data-one-flow]');
      frame.replaceWith(wrap);
    });
    // Local HTML artifacts (journey, etc.) → bake in, don’t leave an empty link card.
    clone.querySelectorAll<HTMLAnchorElement>('a.artifact[href]').forEach((anchor) => {
      const href = anchor.getAttribute('href') || '';
      if (!href || /^(https?:|mailto:|tel:|#)/i.test(href)) return;
      if (!/\.html(\?|#|$)/i.test(href)) return;
      const wrap = document.createElement('div');
      wrap.className = 'artifact-embed is-host';
      wrap.setAttribute('role', 'region');
      wrap.setAttribute(
        'aria-label',
        anchor.querySelector('strong')?.textContent || anchor.getAttribute('aria-label') || 'Artifact',
      );
      wrap.setAttribute('data-inline-src', href);
      wrap.setAttribute('data-inline-select', 'body');
      anchor.replaceWith(wrap);
    });
    root.appendChild(clone);
    // replaceChildren right before append — concurrent Strict Mode mounts were stacking two roots.
    if (isCancelled()) return;
    host.replaceChildren();
    host.appendChild(root);
    await expandInlineHosts(root, base);
    if (isCancelled()) return;
    if (root.querySelector('#ds-stage')) {
      await enqueueDsBoot(async () => {
        if (isCancelled()) return;
        await loadRealScript('https://cdn.jsdelivr.net/npm/interactjs@1.10.27/dist/interact.min.js');
        if (isCancelled()) return;
        for (const script of parsed.querySelectorAll('script:not([src])')) {
          const code = script.textContent || '';
          if (!code.includes('function paintColors')) continue;
          await runScopedScript(code, root, 'ds-board');
        }
        if (opts?.dsView) {
          root.querySelector<HTMLButtonElement>(`.ds-view-btn[data-view="${opts.dsView}"]`)?.click();
        }
        if (root.closest('.mfg-v2')) {
          root
            .querySelectorAll(
              '.ds-view-btn[data-view="components"], .ds-view-btn[data-view="buttons"], .ds-view-btn[data-view="icons"]',
            )
            .forEach((el) => el.remove());
          const locked = root.querySelector<HTMLButtonElement>('#ds-locked');
          if (locked && /exit locked/i.test(locked.textContent || '')) locked.click();
          locked?.remove();
          root.querySelector('#ds-surface')?.remove();
        }
      });
    }
    // Deck / flow controls live in the full-page script; wire a minimal deck if present.
    const deck = root.querySelector('#deck');
    if (deck) {
      const articles = [...deck.querySelectorAll(':scope > article')];
      let i = 0;
      const name = root.querySelector('#deckName');
      const show = () => {
        articles.forEach((el, idx) => {
          (el as HTMLElement).hidden = idx !== i;
        });
        if (name) name.textContent = `${String(i + 1).padStart(2, '0')} · ${articles[i]?.getAttribute('aria-label') || ''}`;
      };
      show();
      root.querySelector('#deckPrev')?.addEventListener('click', () => {
        i = (i - 1 + articles.length) % articles.length;
        show();
      });
      root.querySelector('#deckNext')?.addEventListener('click', () => {
        i = (i + 1) % articles.length;
        show();
      });
    }
    // Decisions flow canvas — page script also drives the preview dock; only run the flow slice.
    if (root.querySelector('#flowbox, #flowStage')) {
      for (const script of parsed.querySelectorAll('script:not([src])')) {
        const code = script.textContent || '';
        const start = code.indexOf('const flowStage');
        if (start < 0 || !code.includes('const flowData')) continue;
        // Slice ends before plant-map helpers (apply / paintOrder) that live above this block.
        let slice = code.slice(start);
        const trailer = slice.search(/\n\s*apply\(\);\s*\n\s*paintOrder\(\);/);
        if (trailer >= 0) slice = slice.slice(0, trailer);
        await runScopedScript(slice, root, 'flow-canvas');
      }
    }
    return;
  }

  const body = parsed.body;
  rewriteTree(body, base);
  body.querySelectorAll('iframe').forEach((frame) => {
    const frameSrc = frame.getAttribute('src') || '';
    if (/youtube|vimeo|nocookie/i.test(frameSrc)) return;
    const wrap = document.createElement('div');
    wrap.className = frame.className || 'map-embed is-host';
    wrap.setAttribute('role', 'region');
    wrap.setAttribute('aria-label', frame.getAttribute('title') || 'Embedded preview');
    wrap.setAttribute('data-inline-src', frameSrc);
    wrap.setAttribute('data-inline-select', '[data-one-flow]');
    frame.replaceWith(wrap);
  });

  const frag = document.createDocumentFragment();
  [...body.childNodes].forEach((node) => frag.appendChild(document.importNode(node, true)));
  root.appendChild(frag);
  if (isCancelled()) return;
  host.replaceChildren();
  host.appendChild(root);

  await runInlineScripts(root);
  if (isCancelled()) return;
  await expandInlineHosts(root, base);
}

export function InlineHtmlDoc({ src, title, select, hideCopy, dsView }: Props) {
  const hostRef = useRef<HTMLDivElement>(null);
  const [error, setError] = useState<string | null>(null);
  const [ready, setReady] = useState(false);
  const [skel, setSkel] = useState(true);

  useEffect(() => {
    const host = hostRef.current;
    if (!host) return;
    let cancelled = false;
    setError(null);
    setReady(false);
    setSkel(true);
    mountHtml(host, src, { select, hideCopy, dsView, isCancelled: () => cancelled })
      .then(() => {
        if (cancelled) return;
        setReady(true);
      })
      .catch((err: unknown) => {
        if (cancelled) return;
        setError(err instanceof Error ? err.message : 'Failed to load document');
        setReady(true);
      });
    return () => {
      cancelled = true;
      host.replaceChildren();
    };
  }, [src, select, hideCopy, dsView]);

  useEffect(() => {
    if (!ready) return;
    // Short solid hold — long skel + pulse read as AA flash on every new bake.
    const t = window.setTimeout(() => setSkel(false), 160);
    return () => window.clearTimeout(t);
  }, [ready]);

  return (
    <div
      className={[
        'work-project-doc-host',
        select ? 'is-section-bake' : '',
        hideCopy ? 'is-hide-copy' : '',
        ready ? 'is-ready' : 'is-loading',
      ]
        .filter(Boolean)
        .join(' ')}
      title={title}
      aria-busy={!ready && !error}
    >
      {error ? <p className="work-project-doc-error">{error}</p> : null}
      {skel && !error ? (
        <div className="work-project-doc-skeleton" aria-hidden="true">
          <span className="work-project-doc-skeleton-bar is-title" />
          <span className="work-project-doc-skeleton-bar is-line" />
          <span className="work-project-doc-skeleton-bar is-line is-short" />
          <span className="work-project-doc-skeleton-stage" />
        </div>
      ) : null}
      <div className="work-project-inline-doc" ref={hostRef} />
    </div>
  );
}
