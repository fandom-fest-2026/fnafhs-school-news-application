<script setup lang="ts">
import { useRoute } from 'vue-router'
import { useShops, useShopCatalog } from '../application/useKiosk'
import LoadState from '../../shared/interfaces/LoadState.vue'
const route = useRoute(),
  shops = useShops(),
  catalog = useShopCatalog(() => String(route.params.slug || ''))
</script>
<template>
  <section class="page kiosk-page">
    <template v-if="!route.params.slug">
      <span class="eyebrow">Un paseo por las tiendas del campus</span>
      <h1>El <em>Kiosko.</em></h1>
      <p class="lead">
        Un lugar para descubrir las tienditas de nuestra comunidad y explorar sus catálogos.
      </p>
      <LoadState :loading="shops.loading.value" :error="shops.error.value" @retry="shops.reload">
        <div v-if="shops.data.value.length" class="kiosk-grid">
          <RouterLink
            v-for="shop in shops.data.value"
            :key="shop.slug"
            :to="'/kiosko/' + shop.slug"
            class="paper kiosk-shop"
          >
            <div class="kiosk-storefront" aria-hidden="true">
              <span class="kiosk-awning"></span><span class="kiosk-window">✦</span
              ><span class="kiosk-door"></span>
            </div>
            <span class="card-kicker">{{
              shop.isPlaceholder ? 'Espacio provisional' : 'Tienda de la comunidad'
            }}</span>
            <h2>{{ shop.name }}</h2>
            <p>{{ shop.description }}</p>
            <span class="text-link">Ver catálogo ↗</span>
          </RouterLink>
        </div>
        <article v-else class="paper empty">
          <h2>Las tienditas están en camino</h2>
          <p>Pronto encontrarás aquí los espacios de la comunidad.</p>
        </article>
      </LoadState>
    </template>
    <template v-else>
      <RouterLink class="text-link" to="/kiosko">← Todas las tiendas</RouterLink>
      <LoadState
        :loading="catalog.loading.value"
        :error="catalog.error.value"
        @retry="catalog.reload"
      >
        <template v-if="catalog.data.value">
          <div class="kiosk-catalog-heading">
            <span class="eyebrow">Kiosko · Catálogo</span>
            <h1>{{ catalog.data.value.shop.name }}</h1>
            <p class="lead">{{ catalog.data.value.shop.description }}</p>
          </div>
          <article v-if="!catalog.data.value.items.length" class="paper empty kiosk-empty">
            <span class="empty-icon" aria-hidden="true">✦</span>
            <h2>Este catálogo aún está vacío</h2>
            <p>
              La tienda está preparando su espacio. Vuelve más adelante para descubrir sus
              novedades.
            </p>
            <RouterLink class="button yellow" to="/kiosko"
              >Seguir explorando las tiendas ↗</RouterLink
            >
          </article>
          <div v-else class="kiosk-grid">
            <article v-for="item in catalog.data.value.items" :key="item.slug" class="paper prose">
              <h2>{{ item.name }}</h2>
              <p>{{ item.description }}</p>
            </article>
          </div>
        </template>
      </LoadState>
    </template>
  </section>
</template>
<style scoped>
.kiosk-grid {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 26px;
  margin-top: 34px;
}
.kiosk-shop {
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  min-height: 265px;
  padding: 26px;
  border-radius: 16px;
  background: var(--surface-news);
  transition: transform 0.15s;
}
.kiosk-shop:hover {
  transform: translateY(-4px);
}
.kiosk-shop:nth-child(3n + 2) {
  box-shadow: 6px 6px 0 var(--pink);
}
.kiosk-shop:nth-child(3n) {
  box-shadow: 6px 6px 0 var(--yellow);
}
.kiosk-shop h2 {
  font-size: 26px;
  margin: 10px 0;
}
.kiosk-shop p {
  flex: 1;
  font-size: 14px;
}
.kiosk-shop .text-link {
  font-size: 13px;
}
.kiosk-storefront {
  position: relative;
  width: 88px;
  height: 76px;
  margin: 8px 0 24px;
  border: 3px solid #fff;
  border-radius: 5px;
  background: var(--navy);
}
.kiosk-awning {
  position: absolute;
  top: -11px;
  left: -9px;
  right: -9px;
  height: 25px;
  border: 2px solid #fff;
  border-radius: 5px 5px 9px 9px;
  background: repeating-linear-gradient(90deg, var(--pink) 0 17px, var(--yellow) 17px 34px);
}
.kiosk-window {
  position: absolute;
  top: 27px;
  left: 9px;
  width: 32px;
  height: 28px;
  border: 2px solid var(--cyan);
  color: var(--yellow);
  display: grid;
  place-items: center;
}
.kiosk-door {
  position: absolute;
  right: 9px;
  bottom: 0;
  height: 42px;
  width: 22px;
  border: 2px solid #fff;
  background: #ffffff18;
}
.kiosk-catalog-heading {
  margin-top: 35px;
}
.kiosk-empty {
  background: var(--surface-news);
}
@media (max-width: 900px) {
  .kiosk-grid {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
}
@media (max-width: 600px) {
  .kiosk-grid {
    grid-template-columns: 1fr;
  }
  .kiosk-shop {
    min-height: 250px;
  }
}
</style>
