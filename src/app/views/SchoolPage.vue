<script setup lang="ts">
import { asset } from '../../shared/infrastructure/http'
const spaces = [
  {
    path: '/periodico',
    icon: '✉',
    name: 'Periódico escolar',
    text: 'Historias, noticias y rumores. Todas las voces del campus, en un lugar.',
    tag: 'La voz del campus',
  },
  {
    path: '/equipos',
    icon: '✦',
    name: 'Encuentra tu casa',
    text: 'Conoce a Los clásicos, Los Toys, Mai y Puppet y las demás casas.',
    tag: 'Equipos HS',
  },
  {
    path: '/departamentos',
    icon: '⚗',
    name: 'Explora tus talentos',
    text: 'Ciencia, literatura, deportes y arte. Siempre hay un club para ti.',
    tag: 'Vida escolar',
  },
  {
    path: '/bandas',
    icon: '♫',
    name: 'Sube al escenario',
    text: 'Forma una banda, encuentra tu instrumento y comparte tu música.',
    tag: 'Bandas escolares',
  },
]
</script>
<template>
  <section class="school-hero">
    <div class="hero-copy">
      <span class="eyebrow">BIENVENIDO A FNAFHS HIGH SCHOOL</span>
      <h1>Mucho más<br />que un colegio:<br /><em>una comunidad.</em></h1>
      <p>
        Aquí las historias se comparten, las amistades crecen y cada voz encuentra su escenario.
      </p>
      <div class="actions">
        <RouterLink class="button yellow" to="/periodico">Explorar el periódico ↗</RouterLink
        ><RouterLink class="button quiet" to="/equipos">Conoce las casas</RouterLink>
      </div>
      <div class="hero-note"><span>★</span> Tú también tienes una historia que contar.</div>
    </div>
    <div class="hero-art" aria-hidden="true">
      <div class="hero-orbit"></div>
      <span class="hero-star star-one">✦</span><span class="hero-star star-two">✦</span
      ><img :src="asset('personajes/Freedy.png')" alt="" class="hero-freddy" /><img
        :src="asset('personajes/meg.png')"
        alt=""
        class="hero-meg"
      /><span class="hero-sticker">TU VOZ<br />IMPORTA ♫</span>
    </div>
  </section>
  <div class="ticker" aria-hidden="true">
    ★ UN COLEGIO, MUCHAS VOCES <span>♫</span> HISTORIAS QUE NOS UNEN <span>✦</span> TU COMUNIDAD
    FNAFHS <span>♫</span> UN COLEGIO, MUCHAS VOCES
  </div>
  <section class="page campus-hub">
    <div class="section-heading">
      <div>
        <span class="eyebrow">Hay un lugar para cada talento</span>
        <h2>Encuentra tu <em>lugar</em></h2>
      </div>
      <RouterLink class="text-link" to="/acerca">Conoce el colegio ↗</RouterLink>
    </div>
    <div class="grid four">
      <RouterLink
        v-for="space in spaces"
        :key="space.path"
        :to="space.path"
        class="paper space-card"
        ><span class="space-icon">{{ space.icon }}</span
        ><span class="card-kicker">{{ space.tag }}</span>
        <h3>{{ space.name }}</h3>
        <p>{{ space.text }}</p>
        <span class="text-link">Entrar ↗</span></RouterLink
      >
    </div>
  </section>
  <section class="contribute-banner">
    <span>✎</span>
    <div>
      <span class="eyebrow">EL PERIÓDICO TAMBIÉN ES TUYO</span>
      <h2>¿Qué está pasando en el campus?</h2>
      <p>Comparte una noticia, una entrevista o esa historia que merece ser contada.</p>
    </div>
    <RouterLink class="button yellow" to="/colabora">Enviar una publicación ↗</RouterLink>
  </section>
</template>
