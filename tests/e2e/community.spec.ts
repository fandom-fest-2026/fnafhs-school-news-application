import { test, expect, type Page } from '@playwright/test'
import houses from '../fixtures/houses.json' with { type: 'json' }
import families from '../fixtures/roles.json' with { type: 'json' }
import departments from '../fixtures/departments.json' with { type: 'json' }
import christmas from '../fixtures/christmas.json' with { type: 'json' }

const user = '33333333-3333-4333-8333-333333333333'
const profile = {
  id: user,
  displayName: 'Estudiante FNAFHS',
  bio: 'Música, historias y amigos del campus.',
  houseKeys: ['puppet'],
  favoriteCharacterKey: 'puppet',
  avatarUrl: null,
}
const kioskShops = Array.from({ length: 4 }, (_, index) => ({
  slug: 'tienda-0' + (index + 1),
  name: 'Tienda 0' + (index + 1),
  description: 'Un espacio provisional para la comunidad.',
  isPlaceholder: true,
}))
async function mocks(page: Page) {
  await page.route('**/fonts.googleapis.com/**', (route) => route.abort())
  await page.route('**/fonts.gstatic.com/**', (route) => route.abort())
  await page.route('**/res.cloudinary.com/**', (route) => route.abort())
  const calls: { method: string; path: string; body?: Record<string, unknown> }[] = []
  const article = {
    id: '11111111-1111-4111-8111-111111111111',
    authorId: user,
    title: 'Una nueva voz en el campus',
    content: 'Las historias nos unen como comunidad.',
    subtitle: 'La vida escolar empieza contigo.',
    category: 'noticia',
    dayOfWeek: 'lunes',
    editionDate: '2026-12-06',
    status: 'published',
  }
  await page.route('**/api/v1/**', async (route) => {
    const req = route.request(),
      url = new URL(req.url()),
      pathname = url.pathname.replace('/api/v1', ''),
      method = req.method()
    const body = req.postDataJSON() as Record<string, unknown> | undefined
    calls.push({ method, path: pathname, body })
    let result: unknown = {}
    if (pathname === '/auth/login' || pathname === '/auth/refresh')
      result = {
        accessToken: 'test-only-access',
        refreshToken: 'test-only-refresh',
        expiresIn: 3600,
        tokenType: 'bearer',
      }
    else if (pathname === '/auth/me')
      result = {
        userId: user,
        email: 'test@example.com',
        canReview: true,
        canManageCommunity: true,
      }
    else if (pathname === '/auth/logout') return route.fulfill({ status: 204 })
    else if (pathname === '/community/houses') result = houses
    else if (pathname === '/community/me')
      result = {
        profile: method === 'PUT' ? { ...profile, ...body } : profile,
        version: method === 'PUT' ? 2 : 1,
      }
    else if (pathname === '/departments') result = departments
    else if (pathname.endsWith('/membership')) return route.fulfill({ status: 204 })
    else if (pathname.endsWith('/requests')) result = []
    else if (pathname === '/bands/catalog')
      result = { families, genres: ['Pop', 'Rock', 'Rap / Hip-hop', 'Metal'] }
    else if (pathname === '/bands' && method === 'POST')
      return route.fulfill({ status: 409, json: { title: 'Ya perteneces a una banda.' } })
    else if (pathname === '/bands') result = { items: [], offset: 0, limit: 20 }
    else if (pathname === '/kiosk/shops') result = kioskShops
    else if (pathname.startsWith('/kiosk/shops/')) {
      const shop = kioskShops.find((item) => item.slug === pathname.split('/').at(-1))
      if (!shop) return route.fulfill({ status: 404, json: { title: 'No se encontró la tienda.' } })
      result = { shop, items: [] }
    } else if (pathname === '/specials/christmas/status')
      result = {
        slug: 'navidad-2026',
        isLocked: true,
        message: 'Estamos preparando el especial de Navidad. Vuelve más adelante.',
      }
    else if (pathname === '/specials/christmas')
      return route.fulfill({
        status: 423,
        json: { title: 'El especial de Navidad está bloqueado.' },
      })
    else if (pathname === '/articles' && method === 'POST')
      result = { ...article, ...body, status: 'pending' }
    else if (pathname.startsWith('/articles/111')) result = article
    else if (pathname.startsWith('/articles'))
      result = { items: [article], total: 1, offset: 0, limit: 12 }
    return route.fulfill({ json: result })
  })
  return calls
}
async function login(page: Page, next = '/perfil') {
  await page.goto('/#/entrar?next=' + encodeURIComponent(next))
  await page.getByLabel('Correo electrónico').fill('test@example.com')
  await page.getByLabel('Contraseña', { exact: true }).fill('test-only-password')
  await page.getByRole('button', { name: 'Entrar al colegio' }).click()
  await expect(page).toHaveURL(new RegExp(next.replaceAll('/', '\\/')))
}

test('school, newspaper filters and direct hash links work on desktop', async ({ page }) => {
  const errors: Error[] = []
  page.on('pageerror', (error) => errors.push(error))
  const calls = await mocks(page)
  await page.goto('/#/colegio')
  await expect(page.getByRole('heading', { level: 1 })).toContainText('Mucho más')
  await page.screenshot({ path: 'test-results/school-desktop.png', fullPage: true })
  await page.goto('/#/periodico?categoria=noticia')
  await expect(page.getByRole('heading', { name: 'Una nueva voz en el campus' })).toBeVisible()
  await page.getByRole('button', { name: 'Cartas', exact: true }).click()
  await expect.poll(() => calls.some((c) => c.path === '/articles')).toBeTruthy()
  await expect(page).toHaveURL(/categoria=carta/)
  await page.reload()
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Cartas')
  expect(errors).toEqual([])
})
test('exploring houses never writes membership or profile', async ({ page }) => {
  const calls = await mocks(page)
  await login(page, '/equipos')
  await page.getByRole('link', { name: /Grupo de Mai y Puppet/ }).click()
  await expect(page.getByRole('heading', { level: 1 })).toContainText('Mai y Puppet')
  await page.getByRole('link', { name: 'Todas las casas' }).click()
  await page.getByRole('link', { name: /Los Toys/ }).click()
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Los Toys')
  expect(
    calls.filter((c) => ['PUT', 'POST', 'DELETE'].includes(c.method) && c.path !== '/auth/login'),
  ).toEqual([])
})
test('band form survives backdrop clicks, category selection and API errors', async ({ page }) => {
  await mocks(page)
  await login(page, '/bandas')
  await page.getByRole('button', { name: 'Crear mi banda', exact: false }).first().click()
  const dialog = page.getByRole('dialog')
  await dialog.getByLabel('Nombre de la banda').fill('La banda del campus')
  await page.mouse.click(3, 3)
  await expect(dialog).toBeVisible()
  await expect(dialog.getByLabel('Nombre de la banda')).toHaveValue('La banda del campus')
  await dialog.getByLabel('Género musical').selectOption('Rock')
  const specialty = dialog.getByLabel('Instrumento o especialidad')
  await expect(specialty).toBeDisabled()
  await dialog.getByLabel('Familia de tu rol').selectOption('cuerdas')
  await specialty.selectOption('bajista')
  await dialog.getByRole('button', { name: 'Crear banda', exact: false }).click()
  await expect(dialog.getByRole('alert')).toContainText('Ya perteneces')
  await expect(dialog.getByLabel('Nombre de la banda')).toHaveValue('La banda del campus')
  page.once('dialog', (modal) => modal.dismiss())
  await dialog.getByRole('button', { name: 'Cerrar formulario' }).click()
  await expect(dialog).toBeVisible()
})
test('authenticated publication sends only permitted fields and displays the result', async ({
  page,
}) => {
  const calls = await mocks(page)
  await page.goto('/#/colabora')
  await expect(page).toHaveURL(/entrar/)
  await login(page, '/colabora')
  await page.getByLabel('Titular', { exact: true }).fill('Una historia del campus')
  await page
    .getByLabel('Tu historia', { exact: false })
    .fill('Este es un relato de nuestra comunidad escolar.')
  await page.getByRole('button', { name: 'Enviar a revisión' }).click()
  await expect(page.getByRole('heading', { name: 'Tu historia ya está en revisión' })).toBeVisible()
  const submission = calls.find((c) => c.path === '/articles' && c.method === 'POST')?.body
  expect(submission).not.toHaveProperty('authorId')
  expect(submission).not.toHaveProperty('status')
})
test('credential flips, downloads a PNG and stays alone on mobile', async ({ page }) => {
  await mocks(page)
  await page.setViewportSize({ width: 390, height: 844 })
  await login(page)
  const card = page.getByRole('button', { name: 'Dar la vuelta a mi credencial' })
  await expect(card).toBeVisible()
  await expect(page.getByLabel('Nombre visible')).toBeHidden()
  await card.click()
  await expect(card).toContainText('Mi personaje favorito: Puppet')
  const downloadPromise = page.waitForEvent('download')
  await page.getByRole('button', { name: 'Guardar credencial PNG' }).click()
  const download = await downloadPromise
  expect(download.suggestedFilename()).toBe('credencial-fnafhs-reverso.png')
  await page.evaluate(() => {
    ;(document.activeElement as HTMLElement)?.blur()
    window.scrollTo(0, 0)
  })
  await page.screenshot({ path: 'test-results/credential-mobile.png', fullPage: true })
  await page.getByRole('button', { name: 'Editar mi perfil' }).click()
  await expect(page.getByLabel('Nombre visible')).toBeVisible()
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(
    true,
  )
})
test('mobile menu and locked Christmas stay within the viewport', async ({ page }) => {
  await mocks(page)
  await page.setViewportSize({ width: 360, height: 800 })
  await page.goto('/#/colegio')
  await page.screenshot({ path: 'test-results/school-mobile.png', fullPage: true })
  await page.getByRole('button', { name: 'Abrir menú' }).click()
  await page
    .getByRole('navigation')
    .getByRole('link', { name: 'Departamentos', exact: true })
    .click()
  await expect(page.getByRole('heading', { level: 1 })).toContainText('talento')
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(
    true,
  )
  await page.goto('/#/navidad')
  await expect(page.getByRole('heading', { name: /Una sorpresa/ })).toBeVisible()
  await expect(page.locator('.christmas-locked img, .christmas-locked video')).toHaveCount(0)
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(
    true,
  )
})

test('Sections follows hover, keyboard and navigation instead of remaining open', async ({
  page,
}) => {
  await mocks(page)
  await page.goto('/#/colegio')
  const trigger = page.getByRole('button', { name: 'Secciones', exact: true })
  await expect(trigger).toHaveAttribute('aria-expanded', 'false')
  await trigger.hover()
  await expect(page.locator('#sections-links')).toBeVisible()
  await page.getByRole('heading', { level: 1 }).hover()
  await expect(page.locator('#sections-links')).toHaveCount(0)
  await trigger.focus()
  await trigger.press('ArrowDown')
  await expect(
    page.locator('#sections-links').getByRole('link', { name: 'Periódico escolar', exact: true }),
  ).toBeFocused()
  await page.keyboard.press('Escape')
  await expect(trigger).toBeFocused()
  await expect(page.locator('#sections-links')).toHaveCount(0)
  await trigger.hover()
  await page.locator('#sections-links').getByRole('link', { name: 'Noticias', exact: true }).click()
  await expect(page).toHaveURL(/categoria=noticia/)
  await expect(page.locator('#sections-links')).toHaveCount(0)
})

test('Sections can be opened by tapping on mobile and closes after choosing a section', async ({
  page,
}) => {
  await mocks(page)
  await page.setViewportSize({ width: 390, height: 844 })
  await page.goto('/#/colegio')
  await page.getByRole('button', { name: 'Abrir menú' }).click()
  await page.getByRole('button', { name: 'Secciones', exact: true }).click()
  await page.locator('#sections-links').getByRole('link', { name: 'Rumores', exact: true }).click()
  await expect(page).toHaveURL(/categoria=rumor/)
  await expect(page.getByRole('button', { name: 'Abrir menú' })).toHaveAttribute(
    'aria-expanded',
    'false',
  )
})

test('Kiosko uses three columns, grows into another row and opens empty catalogs', async ({
  page,
}) => {
  await mocks(page)
  await page.setViewportSize({ width: 1440, height: 1000 })
  await page.goto('/#/kiosko')
  const cards = page.locator('.kiosk-grid > .kiosk-shop')
  await expect(cards).toHaveCount(4)
  const boxes = await cards.evaluateAll((elements) =>
    elements.map((element) => {
      const r = element.getBoundingClientRect()
      return { x: r.x, y: r.y, width: r.width, height: r.height }
    }),
  )
  expect(boxes[0]!.y).toBe(boxes[1]!.y)
  expect(boxes[1]!.y).toBe(boxes[2]!.y)
  expect(boxes[3]!.y).toBeGreaterThan(boxes[0]!.y)
  expect(boxes[0]!.width).toBeGreaterThan(boxes[0]!.height)
  await page.screenshot({ path: 'test-results/kiosk-desktop.png', fullPage: true })
  await cards.first().click()
  await expect(page).toHaveURL(/kiosko\/tienda-01/)
  await expect(page.getByRole('heading', { name: 'Este catálogo aún está vacío' })).toBeVisible()
  await page.getByRole('link', { name: 'Todas las tiendas' }).click()
  await page.setViewportSize({ width: 390, height: 844 })
  await expect(cards.first()).toBeVisible()
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(
    true,
  )
})

test('Christmas does not fetch or render media while locked, including when availability fails', async ({
  page,
}) => {
  const calls = await mocks(page)
  await page.goto('/#/navidad')
  await expect(page.getByRole('heading', { name: /Una sorpresa/ })).toBeVisible()
  await expect(page.locator('main img, main video')).toHaveCount(0)
  expect(calls.filter((call) => call.path === '/specials/christmas')).toHaveLength(0)
  await page.screenshot({ path: 'test-results/christmas-locked.png', fullPage: true })
  await page.route('**/specials/christmas/status', (route) =>
    route.fulfill({ status: 500, json: { title: 'Error de prueba' } }),
  )
  await page.reload()
  await expect(page.getByRole('button', { name: 'Volver a comprobar' })).toBeVisible()
  await expect(page.locator('main img, main video')).toHaveCount(0)
  expect(calls.filter((call) => call.path === '/specials/christmas')).toHaveLength(0)
})

test('local frontend consumes real API catalogs without Supabase', async ({ page }) => {
  test.skip(!process.env.LIVE_API, 'Enable LIVE_API=1 with the isolated API running locally.')
  const errors: Error[] = []
  page.on('pageerror', (error) => errors.push(error))
  await page.goto('/#/equipos')
  await expect(page.getByRole('link', { name: /Los clásicos/ })).toBeVisible()
  await page.getByRole('link', { name: /Grupo de Mai y Puppet/ }).click()
  await expect(page.getByRole('heading', { name: 'Puppet', exact: true })).toBeVisible()
  await page.goto('/#/departamentos')
  await expect(page.getByRole('heading', { name: 'Club de Ciencias' })).toBeVisible()
  await page.goto('/#/periodico')
  await expect(page.getByRole('heading', { name: 'Aún no hay historias por aquí' })).toBeVisible()
  expect(errors).toEqual([])
})
