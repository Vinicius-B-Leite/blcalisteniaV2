// Compara o protótipo com o código do app. Uso, na raiz do projeto:
//   node design-system/check.mjs                 mostra as diferenças
//   node design-system/check.mjs --aceitar       marca o código atual de todos como revisado
//   node design-system/check.mjs --aceitar Button Home    só esses
// Sem dependências. Sai com código 1 quando há diferença.
import { createHash } from 'node:crypto'
import { existsSync, readFileSync, readdirSync, statSync, writeFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'

const DS = dirname(fileURLToPath(import.meta.url))
const ROOT = join(DS, '..')
const UI = 'src/ui'
const LOCK = join(DS, 'sync.lock.json')

const read = path => readFileSync(join(ROOT, path), 'utf8').replace(/\r\n/g, '\n')
const ds = name => readFileSync(join(DS, name), 'utf8').replace(/\r\n/g, '\n')
const dirs = path => readdirSync(join(ROOT, path)).filter(n => !n.startsWith('__') && statSync(join(ROOT, path, n)).isDirectory())
const kebab = s => s.replace(/[A-Z]/g, l => '-' + l.toLowerCase())
const global = name => { const window = {}; new Function('window', ds(name))(window); return window }

const diffs = []
const diff = (area, message) => diffs.push({ area, message })

const { ICONS } = global('icons.js')
const { COMPONENTS } = global('components.js')
const { SCREENS } = global('screens.js')

// ---------- cores ----------
const COLORS = {
  'surface-background': 'surface.background', 'surface-container': 'surface.container', 'surface-container2': 'surface.container2',
  'surface-brand': 'surface.brand', 'surface-brand-10': 'surface.brand-opacity-10', 'surface-brand-20': 'surface.brand-opacity-20',
  'text-default': 'content.text-default', 'text-variant': 'content.text-variant', 'text-brand': 'content.text-brand',
  'text-error': 'content.text-error', 'always-white': 'content.always-white',
  'border-default': 'border.default', 'border-dim': 'border.default-dim',
  'brand-background': 'action.brand-background', 'disabled-background': 'action.disabled-background',
  error: 'accent.error', success: 'accent.success', caution: 'accent.caution',
}

const primitives = Object.fromEntries([...read(`${UI}/theme/tokens/colors/primitives.ts`).matchAll(/(\w+):\s*"(#[0-9a-fA-F]+)"/g)].map(m => [m[1], m[2].toLowerCase()]))

function theme(mode) {
  const out = {}
  for (const [, section, body] of read(`${UI}/theme/tokens/colors/${mode}.ts`).matchAll(/^\t(\w+): \{([\s\S]*?)^\t\}/gm))
    for (const [, key, primitive] of body.matchAll(/"?([\w-]+)"?:\s*primitives\.(\w+)/g)) out[`${section}.${key}`] = primitives[primitive]
  return out
}

const tokensCss = ds('tokens.css').replace(/\/\*[\s\S]*?\*\//g, '')
function cssVars(selector) {
  const start = tokensCss.indexOf(selector)
  const body = start < 0 ? '' : tokensCss.slice(tokensCss.indexOf('{', start) + 1, tokensCss.indexOf('}', start))
  return Object.fromEntries([...body.matchAll(/--([\w-]+):\s*([^;]+);/g)].map(m => [m[1], m[2].trim().toLowerCase()]))
}
const rootVars = cssVars(':root')

for (const [mode, label, vars] of [['dark', 'escuro', rootVars], ['light', 'claro', { ...rootVars, ...cssVars('[data-theme="light"]') }]]) {
  const app = theme(mode)
  for (const [name, path] of Object.entries(COLORS)) {
    if (!app[path]) diff('Cores', `${path} não foi encontrado no tema ${label} do app`)
    else if (vars[name] !== app[path]) diff('Cores', `--${name} (${label}): app ${app[path]}, protótipo ${vars[name] ?? 'não existe'}`)
  }
}

// ---------- raios e espaçamentos ----------
const numbers = body => [...body.matchAll(/(\w+):\s*(\d+)/g)].map(m => [m[1], Number(m[2])])
function scale(prefix, area, app) {
  for (const [key, value] of Object.entries(app))
    if (rootVars[`${prefix}-${key}`] !== `${value}px`) diff(area, `--${prefix}-${key}: app ${value}px, protótipo ${rootVars[`${prefix}-${key}`] ?? 'não existe'}`)
  for (const name of Object.keys(rootVars))
    if (name.startsWith(prefix + '-') && !(name.slice(prefix.length + 1) in app)) diff(area, `--${name} existe no protótipo, mas não no app`)
}
const radius = Object.fromEntries(numbers(read(`${UI}/theme/tokens/sizes.ts`).split('radius')[1] ?? ''))
scale('radius', 'Raios', radius)

const spacing = Object.fromEntries([...read(`${UI}/theme/tokens/spacings.ts`).matchAll(/^\t(\w+): \{([\s\S]*?)^\t\}/gm)].map(m => [m[1], numbers(m[2])]))
scale('space', 'Espaçamentos', Object.fromEntries(Object.values(spacing).flat()))
const catalogSpacing = COMPONENTS.find(c => c.id === 'espacamentos')?.groups ?? {}
for (const group of new Set([...Object.keys(spacing), ...Object.keys(catalogSpacing)])) {
  const app = (spacing[group] ?? []).map(([, v]) => v).join(', ')
  const proto = (catalogSpacing[group] ?? []).join(', ')
  if (app !== proto) diff('Espaçamentos', `spacings.${group}: app [${app}], catálogo [${proto}]`)
}

// ---------- tipografia ----------
const variantsTs = read(`${UI}/components/core/Text/TextVariants.ts`)
for (const [, name, body] of variantsTs.matchAll(/^\t\t"?([\w-]+)"?: \{\s*\.\.\.defaultVariant,([\s\S]*?)^\t\t\},?/gm)) {
  const pick = regex => body.match(regex)?.[1]
  const app = [
    pick(/resolveFontWeight\("(\d+)"\)/) ?? '400',
    pick(/font\.size\[(\d+)\]/),
    pick(/font\.lineHeight\[(\d+)\]/),
    Number(pick(/font\.letterSpacing\["?(-?[\d.]+)"?\]/) ?? 0),
  ]
  const rule = tokensCss.match(new RegExp(`\\.${name}\\s*\\{([^}]*)\\}`))?.[1]
  if (!rule) { diff('Tipografia', `variante "${name}" não existe em tokens.css`); continue }
  const [, weight, size, line] = rule.match(/font:\s*(\d+)\s+(\d+)px\/(\d+)px/) ?? []
  const proto = [weight, size, line, Number(rule.match(/letter-spacing:\s*(-?[\d.]+)px/)?.[1] ?? 0)]
  if (app.join() !== proto.join()) diff('Tipografia', `${name} (peso, tamanho, linha, espaçamento): app ${app.join(' / ')}, protótipo ${proto.join(' / ')}`)
}

// ---------- ícones ----------
function geometry(source) {
  const clean = source.replace(/<defs[\s\S]*?<\/defs>/gi, '')
  const viewBox = clean.match(/viewBox="([^"]+)"/)?.[1] ?? ''
  const shapes = [...clean.matchAll(/<(path|circle|rect|line|ellipse|polyline|polygon)\b([\s\S]*?)\/?>/gi)].map(([, tag, attrs]) => {
    const found = [...attrs.matchAll(/(?:^|\s)(d|cx|cy|r|x|y|width|height|rx|ry|points|strokeWidth|stroke-width)=(?:"([^"]*)"|\{\s*"?([^}"]*?)"?\s*\})/g)]
      .map(([, key, quoted, braced]) => {
        const value = quoted ?? braced
        const name = key === 'stroke-width' ? 'strokeWidth' : key
        return `${name}=${name === 'd' || name === 'points' ? value.replace(/[\s,]+/g, '') : Number(value)}`
      })
    return `${tag.toLowerCase()} ${found.sort().join(' ')}`
  })
  return [viewBox, ...shapes].join('|')
}
const iconDir = `${UI}/components/core/Icon`
const iconMap = read(`${iconDir}/Icon.tsx`).match(/IconMap\s*=\s*\{([\s\S]*?)\}/)?.[1] ?? ''
const appIcons = [...iconMap.matchAll(/(\w+):\s*(Icon\w+)/g)]
if (!appIcons.length) diff('Ícones', 'não consegui ler o IconMap em Icon.tsx')
for (const [, name, component] of appIcons) {
  const key = kebab(name)
  if (!ICONS[key]) diff('Ícones', `"${name}" existe no app e falta em icons.js`)
  else if (geometry(read(`${iconDir}/components/${component}.tsx`)) !== geometry(ICONS[key])) diff('Ícones', `"${name}" tem desenho diferente do app`)
}
for (const key of Object.keys(ICONS))
  if (!appIcons.some(([, name]) => kebab(name) === key)) diff('Ícones', `"${key}" existe no protótipo, mas não no IconMap do app`)

// ---------- componentes ----------
const components = ['core', 'molecules'].flatMap(group => dirs(`${UI}/components/${group}`).map(name => ({ name, path: `${UI}/components/${group}/${name}` })))
const mentions = (entry, word) => new RegExp(`(^|[^\\w-])${word}([^\\w-]|$)`).test(JSON.stringify(entry))

for (const { name, path } of components) {
  const entry = COMPONENTS.find(c => c.name === name)
  if (!entry) { diff('Componentes', `${name} existe no app e falta em components.js`); continue }
  for (const file of readdirSync(join(ROOT, path)).filter(f => /(Variants|IconTypes)\.ts$/.test(f))) {
    const keys = read(`${path}/${file}`).match(/(?:VariantsKeys|variantsKey)\s*=\s*\{([\s\S]*?)\}/)?.[1] ?? ''
    for (const [, key] of keys.matchAll(/:\s*"([\w-]+)"/g))
      if (!mentions(entry, key)) diff('Componentes', `${name}: a variante "${key}" não está no catálogo`)
  }
  const index = existsSync(join(ROOT, path, 'index.ts')) ? read(`${path}/index.ts`) : ''
  const parts = index.match(new RegExp(`export const ${name} = \\{([\\s\\S]*?)\\}`))?.[1] ?? ''
  for (const [, part] of parts.matchAll(/^\s*(\w+):/gm))
    if (!mentions(entry, part)) diff('Componentes', `${name}: a parte "${part}" não está no catálogo`)
  for (const sub of dirs(path).filter(d => d !== 'components'))
    if (!COMPONENTS.some(c => c.name === sub)) diff('Componentes', `${name}/${sub} existe no app e falta em components.js`)
}
for (const entry of COMPONENTS)
  if (!existsSync(join(ROOT, entry.path))) diff('Componentes', `${entry.name}: o caminho ${entry.path} não existe mais no app`)

// ---------- telas ----------
const screens = SCREENS.filter(s => s[3] !== 'modelo')
const pending = []
for (const [file, title, , status, path] of screens) {
  if (!existsSync(join(DS, 'screens', file + '.html'))) diff('Telas', `screens/${file}.html não existe`)
  if (status === 'implementada' && !(path && existsSync(join(ROOT, path)))) diff('Telas', `${title} está como implementada, mas ${path ?? 'não tem caminho no app'}${path ? ' não existe' : ''}`)
  if (status === 'rascunho' || status === 'aprovada') pending.push(`${title}: ${status}`)
}
for (const name of dirs(`${UI}/screens`))
  if (!screens.some(s => s[4] === `${UI}/screens/${name}`)) diff('Telas', `${name} existe no app e não está em screens.js`)

// ---------- código alterado desde a última revisão ----------
function files(path) {
  if (statSync(join(ROOT, path)).isFile()) return [path]
  return readdirSync(join(ROOT, path)).sort()
    .filter(n => !n.startsWith('__') && !n.startsWith('.') && !/\.(test|spec)\./.test(n))
    .flatMap(n => files(`${path}/${n}`))
}
const hash = path => files(path).reduce((h, f) => h.update(f.slice(path.length)).update(read(f)), createHash('sha256')).digest('hex').slice(0, 16)

const current = {}
for (const { name, path } of components) current[name] = hash(path)
for (const [, title, , status, path] of screens)
  if (status === 'implementada' && path && existsSync(join(ROOT, path))) current[title] = hash(path)

const lock = existsSync(LOCK) ? JSON.parse(readFileSync(LOCK, 'utf8')) : {}
const args = process.argv.slice(2)
if (args[0] === '--aceitar') {
  const names = args.slice(1).length ? args.slice(1) : Object.keys(current)
  for (const name of names) {
    if (!current[name]) { console.error(`Não conheço "${name}".`); process.exit(2) }
    lock[name] = current[name]
  }
  for (const name of Object.keys(lock)) if (!current[name]) delete lock[name]
  writeFileSync(LOCK, JSON.stringify(Object.fromEntries(Object.entries(lock).sort()), null, 2) + '\n')
  console.log(`Marcado como revisado: ${names.length} item(ns).`)
}
for (const [name, value] of Object.entries(current))
  if (lock[name] !== value) diff('Código alterado', `${name} mudou no app desde a última revisão`)

// ---------- resultado ----------
if (pending.length) console.log(`Telas ainda não implementadas:\n${pending.map(p => '  - ' + p).join('\n')}\n`)
if (!diffs.length) console.log('Protótipo e app sem diferenças.')
else {
  console.log(`${diffs.length} diferença(s):`)
  for (const area of new Set(diffs.map(d => d.area))) {
    console.log(`\n${area}`)
    for (const d of diffs.filter(x => x.area === area)) console.log('  - ' + d.message)
  }
  process.exitCode = 1
}
