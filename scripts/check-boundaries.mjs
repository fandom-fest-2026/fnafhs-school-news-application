import fs from 'node:fs'
import path from 'node:path'
import ts from 'typescript'
import { fileURLToPath } from 'node:url'

export function violations(filename, content) {
  if (filename.replaceAll('\\', '/') === 'src/main.ts') return []
  const source = filename.endsWith('.vue')
    ? content.match(/<script[^>]*>([\s\S]*?)<\/script>/)?.[1] || ''
    : content
  const ast = ts.createSourceFile(filename, source, ts.ScriptTarget.Latest, true)
  const [context, layer] = filename
    .replaceAll('\\', '/')
    .replace(/^src\//, '')
    .split('/')
  const errors = []
  function check(node) {
    const literal = ts.isImportDeclaration(node)
      ? node.moduleSpecifier
      : ts.isCallExpression(node) && node.expression.kind === ts.SyntaxKind.ImportKeyword
        ? node.arguments[0]
        : null
    if (literal && ts.isStringLiteral(literal)) {
      const target = literal.text
      if (layer === 'domain' && !target.startsWith('.'))
        errors.push(`${filename}: domain depends on ${target}`)
      if (target.startsWith('.')) {
        const resolved = path.posix.normalize(
          path.posix.join(path.posix.dirname(filename.replaceAll('\\', '/')), target),
        )
        const [otherContext, otherLayer] = resolved.replace(/^src\//, '').split('/')
        if (context === 'shared' && otherContext !== 'shared')
          errors.push(`${filename}: Shared depends on ${otherContext}`)
        if (
          layer === 'domain' &&
          (otherLayer !== 'domain' || (otherContext !== context && otherContext !== 'shared'))
        )
          errors.push(`${filename}: domain depends on ${resolved}`)
        if (
          context !== 'app' &&
          context !== otherContext &&
          otherContext !== 'shared' &&
          !(
            otherContext === 'identity-and-access' &&
            target.endsWith('/application/session') &&
            layer === 'interfaces'
          )
        )
          errors.push(`${filename}: context depends on ${resolved}`)
      }
    }
    ts.forEachChild(node, check)
  }
  check(ast)
  return errors
}
if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const errors = []
  function walk(dir) {
    for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
      const name = path.join(dir, entry.name)
      if (entry.isDirectory()) walk(name)
      else if (/\.(ts|vue)$/.test(name))
        errors.push(...violations(name, fs.readFileSync(name, 'utf8')))
    }
  }
  walk('src')
  if (errors.length) {
    console.error(errors.join('\n'))
    process.exitCode = 1
  } else console.log('Boundaries verified: contexts, domain and one Shared root.')
}
