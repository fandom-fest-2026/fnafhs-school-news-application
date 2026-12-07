import { createRouter, createWebHashHistory } from 'vue-router'
import { session } from '../identity-and-access/application/session'
const router = createRouter({
  history: createWebHashHistory(),
  scrollBehavior: () => ({ top: 0 }),
  routes: [
    { path: '/', redirect: '/colegio' },
    {
      path: '/colegio',
      component: () => import('./views/SchoolPage.vue'),
      meta: { title: 'Colegio' },
    },
    {
      path: '/periodico',
      component: () => import('../editorial/interfaces/FeedPage.vue'),
      meta: { title: 'Periódico escolar' },
    },
    {
      path: '/publicaciones/:id',
      component: () => import('../editorial/interfaces/ArticlePage.vue'),
      meta: { title: 'Publicación' },
    },
    {
      path: '/colabora',
      component: () => import('../editorial/interfaces/ContributePage.vue'),
      meta: { title: 'Colabora', auth: true },
    },
    {
      path: '/mis-publicaciones',
      component: () => import('../editorial/interfaces/ManageArticlesPage.vue'),
      meta: { title: 'Mis publicaciones', auth: true },
    },
    {
      path: '/revision',
      component: () => import('../editorial/interfaces/ManageArticlesPage.vue'),
      meta: { title: 'Revisión editorial', auth: true, reviewer: true },
    },
    {
      path: '/equipos',
      component: () => import('../community/interfaces/HousesPage.vue'),
      meta: { title: 'Equipos HS' },
    },
    {
      path: '/equipos/:slug',
      component: () => import('../community/interfaces/HousesPage.vue'),
      meta: { title: 'Tu casa en el campus' },
    },
    {
      path: '/perfil',
      component: () => import('../community/interfaces/ProfilePage.vue'),
      meta: { title: 'Mi credencial', auth: true },
    },
    {
      path: '/bandas',
      component: () => import('../bands/interfaces/BandsPage.vue'),
      meta: { title: 'Bandas escolares' },
    },
    {
      path: '/bandas/:id',
      component: () => import('../bands/interfaces/BandPage.vue'),
      meta: { title: 'Banda escolar' },
    },
    {
      path: '/departamentos',
      component: () => import('../departments/interfaces/DepartmentsPage.vue'),
      meta: { title: 'Departamentos' },
    },
    {
      path: '/departamentos/:slug',
      component: () => import('../departments/interfaces/DepartmentsPage.vue'),
      meta: { title: 'Clubes del colegio' },
    },
    {
      path: '/kiosko',
      component: () => import('../kiosk/interfaces/KioskPage.vue'),
      meta: { title: 'Kiosko' },
    },
    {
      path: '/kiosko/:slug',
      component: () => import('../kiosk/interfaces/KioskPage.vue'),
      meta: { title: 'Catálogo de la tienda' },
    },
    {
      path: '/navidad',
      component: () => import('../seasonal-events/interfaces/ChristmasPage.vue'),
      meta: { title: 'Especial Navidad' },
    },
    {
      path: '/acerca',
      component: () => import('./views/AboutPage.vue'),
      meta: { title: 'Acerca de FNAFHS' },
    },
    {
      path: '/entrar',
      component: () => import('../identity-and-access/interfaces/LoginPage.vue'),
      meta: { title: 'Iniciar sesión' },
    },
    {
      path: '/:pathMatch(.*)*',
      component: () => import('./views/NotFoundPage.vue'),
      meta: { title: 'Página no encontrada' },
    },
  ],
})
router.beforeEach((to) => {
  if (to.meta.auth && !session.actor) return { path: '/entrar', query: { next: to.fullPath } }
  if (to.meta.reviewer && !session.actor?.canReview) return '/periodico'
})
router.afterEach((to) => {
  document.title = `${String(to.meta.title || 'Colegio')} · FNAFHS School News`
})
export default router
