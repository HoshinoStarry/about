<script setup>
import { RouterLink } from 'vue-router';
</script>

<template>
  <section class="page-panel">
    <header class="page-header">
      <p class="eyebrow">404</p>
      <h2 class="title">页面走丢了</h2>
    </header>
    <p class="not-found-desc">这里没有你要找的内容，可能已经挪地方了，或者地址敲错了。</p>
    <div>
      <RouterLink to="/" class="back-home-link">返回首页</RouterLink>
    </div>
  </section>
</template>

<style scoped>
.page-panel {
  display: grid;
  gap: 1rem;
}

.page-header {
  display: grid;
  gap: 0.25rem;
}

.eyebrow {
  color: var(--muted);
  font-size: 0.75rem;
  letter-spacing: 0.18em;
  text-transform: uppercase;
}

.title {
  color: var(--navy);
  font-size: 1.35rem;
  font-weight: 700;
  line-height: 1.3;
}

.not-found-desc {
  color: var(--muted);
  font-size: 0.95rem;
  line-height: 1.8;
}

.back-home-link {
  display: inline-flex;
  align-items: center;
  padding: 0.4rem 0.9rem;
  border: 1px solid var(--line);
  border-radius: 0.5rem;
  color: var(--navy);
  background: var(--panel-weak);
  font-size: 0.9rem;
  text-decoration: none;
  transition: color 160ms ease, border-color 160ms ease, background-color 160ms ease;
}

.back-home-link:hover,
.back-home-link:focus-visible {
  border-color: var(--blue-strong);
  color: var(--blue-strong);
  background: var(--panel);
}
</style>
