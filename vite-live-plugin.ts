import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import type { Connect, Plugin } from 'vite'

const rootDir = fileURLToPath(new URL('.', import.meta.url))
const previewDir = path.join(rootDir, 'preview')

const PREVIEW_TYPES: Record<string, string> = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.mjs': 'text/javascript; charset=utf-8',
  '.json': 'application/json',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.webp': 'image/webp',
  '.gif': 'image/gif',
  '.woff': 'font/woff',
  '.woff2': 'font/woff2',
}

/** Short doors. The HTML stays in preview/ so its own images and CSS still resolve. */
const SHORT_PAGES: { slug: string; file: string; base: string }[] = [
  { slug: '/kc/mood', file: 'illumine/emilys_mood_routine_refined-v4.html', base: '/preview/illumine/' },
  { slug: '/mi/plant', file: 'qad-manufacturing.html', base: '/preview/' },
  { slug: '/mi/red', file: 'mip-ds/red-black.html', base: '/preview/mip-ds/' },
  { slug: '/mi/blue', file: 'mip-ds/blue.html', base: '/preview/mip-ds/' },
  { slug: '/mi/gold', file: 'mip-ds/blue-yellow.html', base: '/preview/mip-ds/' },
  { slug: '/mi/orange', file: 'mip-ds/orange-blue.html', base: '/preview/mip-ds/' },
  { slug: '/mi/answers', file: 'qad/copilot-response-types.html', base: '/preview/qad/' },
]

const ROBOTS = '<meta name="robots" content="noindex, nofollow, noarchive">'

function withRobots(html: string) {
  if (/name=["']robots["']/i.test(html)) return html
  if (/<head[^>]*>/i.test(html)) {
    return html.replace(/<head[^>]*>/i, (open) => `${open}\n${ROBOTS}`)
  }
  return `<head>${ROBOTS}</head>\n${html}`
}

const CASE_BACK_CSS = '<link rel="stylesheet" href="/preview/qad/artifact-nav.css" />'
const CASE_BACK =
  '<a class="case-back" href="/mi" aria-label="Back to case" title="Back to case" data-tip="Back to case"><svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true"><path d="M10 3.2 5.2 8 10 12.8" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" /></svg></a>'

function withCaseBack(html: string) {
  let next = html
  if (!next.includes('artifact-nav.css') && /<head[^>]*>/i.test(next)) {
    next = next.replace(/<head[^>]*>/i, (open) => `${open}\n${CASE_BACK_CSS}`)
  }
  if (!next.includes('class="case-back"') && /<body[^>]*>/i.test(next)) {
    next = next.replace(/<body[^>]*>/i, (open) => `${open}\n${CASE_BACK}`)
  }
  return next
}

function withBase(html: string, base: string) {
  const marked = withRobots(html)
  if (/<base[\s>]/i.test(marked)) return marked
  if (/<head[^>]*>/i.test(marked)) {
    return marked.replace(/<head[^>]*>/i, (open) => `${open}\n<base href="${base}">`)
  }
  return `<head><base href="${base}"></head>\n${marked}`
}

function sepIndex(html: string) {
  return withRobots(html).replace(/src="\/preview\/qad\/sepv4\/assets\//g, 'src="/mi/sep/assets/')
}

function sepJs(js: string) {
  return js.replaceAll('basename:`/preview/qad/sepv4`', 'basename:`/mi/sep`')
}

function readShortPage(slug: string) {
  const page = SHORT_PAGES.find((item) => item.slug === slug)
  if (!page) return null
  const file = path.join(previewDir, page.file)
  if (!fs.existsSync(file)) return null
  const html = withBase(fs.readFileSync(file, 'utf8'), page.base)
  if (slug === '/mi/plant') return html
  return withCaseBack(html)
}

function publishLive(outDir: string) {
  fs.cpSync(previewDir, path.join(outDir, 'preview'), { recursive: true })
  for (const page of SHORT_PAGES) {
    const html = readShortPage(page.slug)
    if (!html) continue
    const dest = path.join(outDir, page.slug.slice(1), 'index.html')
    fs.mkdirSync(path.dirname(dest), { recursive: true })
    fs.writeFileSync(dest, html)
  }

  const sepSrc = path.join(previewDir, 'qad/sepv4')
  const indexFile = path.join(sepSrc, 'index.html')
  if (!fs.existsSync(indexFile)) return
  const sepOut = path.join(outDir, 'mi/sep')
  fs.mkdirSync(path.join(sepOut, 'assets'), { recursive: true })
  fs.writeFileSync(path.join(sepOut, 'index.html'), sepIndex(fs.readFileSync(indexFile, 'utf8')))
  for (const name of fs.readdirSync(path.join(sepSrc, 'assets'))) {
    if (!name.endsWith('.js')) continue
    const js = sepJs(fs.readFileSync(path.join(sepSrc, 'assets', name), 'utf8'))
    fs.writeFileSync(path.join(sepOut, 'assets', name), js)
  }
}

function liveMiddleware(): Connect.NextHandleFunction {
  return (req, res, next) => {
    res.setHeader('X-Robots-Tag', 'noindex, nofollow, noarchive')
    const url = req.url?.split('?')[0] ?? ''
    let pathname = decodeURIComponent(url)
    if (pathname.length > 1 && pathname.endsWith('/')) pathname = pathname.slice(0, -1)

    const short = readShortPage(pathname)
    if (short) {
      res.setHeader('Content-Type', 'text/html; charset=utf-8')
      res.end(short)
      return
    }

    if (pathname === '/mi/sep' || pathname.startsWith('/mi/sep/')) {
      const rel = pathname === '/mi/sep' ? '' : pathname.slice('/mi/sep/'.length)
      if (rel.startsWith('assets/') && rel.endsWith('.js')) {
        const file = path.join(previewDir, 'qad/sepv4', rel)
        if (file.startsWith(path.join(previewDir, 'qad/sepv4')) && fs.existsSync(file) && fs.statSync(file).isFile()) {
          res.setHeader('Content-Type', 'text/javascript; charset=utf-8')
          res.end(sepJs(fs.readFileSync(file, 'utf8')))
          return
        }
      }
      const indexFile = path.join(previewDir, 'qad/sepv4/index.html')
      if (!fs.existsSync(indexFile)) return next()
      res.setHeader('Content-Type', 'text/html; charset=utf-8')
      res.end(sepIndex(fs.readFileSync(indexFile, 'utf8')))
      return
    }

    if (!pathname.startsWith('/preview/')) return next()
    let rel = pathname.slice('/preview/'.length)
    if (!rel || rel.includes('..')) return next()
    let file = path.join(previewDir, rel)
    if (!file.startsWith(previewDir)) return next()
    if (fs.existsSync(file) && fs.statSync(file).isDirectory()) {
      file = path.join(file, 'index.html')
    }
    if ((!fs.existsSync(file) || fs.statSync(file).isDirectory()) && path.extname(rel) === '') {
      const spaRoot = rel.startsWith('qad/sepv4/')
        ? 'qad/sepv4/index.html'
        : rel.startsWith('qad/app/')
          ? 'qad/app/index.html'
          : ''
      if (spaRoot) file = path.join(previewDir, spaRoot)
    }
    if (!fs.existsSync(file) || fs.statSync(file).isDirectory()) return next()
    res.setHeader('Content-Type', PREVIEW_TYPES[path.extname(file).toLowerCase()] || 'application/octet-stream')
    fs.createReadStream(file).pipe(res)
  }
}

/** Serves preview HTML in dev, and copies it into the publish so the live site has the same demos. */
export function livePreviewPlugin(): Plugin {
  return {
    name: 'live-preview',
    configureServer(server) {
      server.middlewares.use(liveMiddleware())
    },
    configurePreviewServer(server) {
      server.middlewares.use(liveMiddleware())
    },
    writeBundle(options) {
      const outDir = options.dir ?? path.join(rootDir, 'dist')
      publishLive(outDir)
    },
  }
}
