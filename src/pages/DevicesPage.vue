<script setup>
import MyDevicesHistory from '@/components/contents/MyDevicesHistory.vue';
</script>

<template>
  <section class="page-panel">
    <header class="page-header">
      <p class="eyebrow">Devices</p>
      <h2 class="title">用过的设备</h2>
    </header>
    <MyDevicesHistory />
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
</style>
