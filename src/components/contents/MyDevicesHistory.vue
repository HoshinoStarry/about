<script setup>
import { computed, ref } from 'vue';
import BrandIcon from '@/components/icons/BrandIcon.vue';
import devicesMarkdown from '@/content/devices.md?raw';

function detectBrand(name) {
  if (/^apple\b/i.test(name)) return 'apple';
  if (/\bhonor\b/i.test(name)) return 'honor';
  if (/^huawei\b/i.test(name)) return 'huawei';
  if (/^(xiaomi|redmi)\b/i.test(name)) return 'xiaomi';
  if (/^lenovo\b/i.test(name)) return 'lenovo';
  if (/^hp\b/i.test(name)) return 'hp';
  if (/^microsoft\b/i.test(name)) return 'microsoft';
  if (/^google\b/i.test(name)) return 'google';
  if (/^bose\b/i.test(name)) return 'bose';
  if (/^meta\b/i.test(name)) return 'meta';
  if (/^xtc\b/i.test(name)) return 'xtc';
  return '';
}

function unwrapStrike(text) {
  const trimmed = text.trim();
  if (/^~~[\s\S]*~~$/.test(trimmed)) {
    return { text: trimmed.slice(2, -2).trim(), retired: true };
  }
  return { text: trimmed, retired: false };
}

function parseDeviceLine(rawLine) {
  const { text, retired } = unwrapStrike(rawLine.replace(/^\d+\.\s+/, ''));
  const primary = !retired && /\*\*[^*]+\*\*/.test(text);
  const plain = text.replace(/\*\*([^*]+)\*\*/g, '$1');
  const match = plain.match(/^(.+?)\s*\(([^()]+)\)\s*(.*)$/);

  if (!match) {
    return {
      name: plain,
      spec: '',
      soc: '',
      storage: '',
      badge: '',
      brand: detectBrand(plain),
      retired,
      primary,
    };
  }

  let name = match[1].trim();
  const rawParts = match[2]
    .split('|')
    .map((part) => part.trim())
    .filter(Boolean);
  let badge = '';
  const tail = match[3].trim();

  if (/^\*\d+$/.test(tail)) {
    badge = `×${tail.slice(1)}`;
  } else if (tail === '?') {
    if (rawParts.length > 0) {
      rawParts[rawParts.length - 1] = `${rawParts[rawParts.length - 1]}?`;
    }
  } else if (tail) {
    name = `${name} ${tail}`;
  }

  const spec = rawParts.join(' · ');
  let soc = spec;
  let storage = '';
  if (rawParts.length >= 2) {
    storage = rawParts[rawParts.length - 1];
    soc = rawParts.slice(0, -1).join(' · ');
  }

  return { name, spec, soc, storage, badge, brand: detectBrand(name), retired, primary };
}

function parseSpecLines(lines) {
  const rowMap = new Map();

  for (const rawLine of lines) {
    const cleaned = rawLine.replace(/\\$/, '').trim();
    if (!cleaned) continue;

    const { text, retired } = unwrapStrike(cleaned);
    const colonIndex = text.indexOf(':');
    if (colonIndex === -1) continue;

    const label = text.slice(0, colonIndex).trim();
    const valueText = text.slice(colonIndex + 1).trim();

    if (!rowMap.has(label)) {
      rowMap.set(label, { label, values: [] });
    }
    rowMap.get(label).values.push({ text: valueText, retired });
  }

  return Array.from(rowMap.values(), (row) => ({
    label: row.label,
    values: [...row.values].sort((a, b) => Number(a.retired) - Number(b.retired)),
  }));
}

function parseDevicesMarkdown(source) {
  const blocks = source.split(/^###\s+/m);
  const intro = blocks[0].trim();
  const sections = [];

  for (const block of blocks.slice(1)) {
    const newlineIndex = block.indexOf('\n');
    const title = (newlineIndex === -1 ? block : block.slice(0, newlineIndex)).trim();
    const bodyLines = (newlineIndex === -1 ? '' : block.slice(newlineIndex + 1))
      .split('\n')
      .map((line) => line.trim())
      .filter(Boolean);

    if (!bodyLines.length) continue;

    if (/^\d+\.\s+/.test(bodyLines[0])) {
      const items = bodyLines.map(parseDeviceLine);
      const active = items
        .filter((item) => !item.retired)
        .reverse()
        .sort((a, b) => Number(b.primary) - Number(a.primary));
      const retired = items.filter((item) => item.retired);
      const hasRetiredStorage = retired.some((item) => Boolean(item.storage));
      sections.push({ type: 'devices', title, active, retired, hasRetiredStorage });
    } else {
      sections.push({ type: 'specs', title, rows: parseSpecLines(bodyLines) });
    }
  }

  return { intro, sections };
}

const parsed = parseDevicesMarkdown(devicesMarkdown);
const deviceSections = parsed.sections.filter((section) => section.type === 'devices');

const activeTotal = computed(() =>
  deviceSections.reduce((sum, section) => sum + section.active.length, 0),
);
const retiredTotal = computed(() =>
  deviceSections.reduce((sum, section) => sum + section.retired.length, 0),
);

const openRetiredSections = ref(new Set());

const retiredSectionTitles = deviceSections
  .filter((section) => section.retired.length > 0)
  .map((section) => section.title);

const hasAnyRetired = computed(() => retiredTotal.value > 0);
const allRetiredOpen = computed(() =>
  retiredSectionTitles.length > 0
  && retiredSectionTitles.every((title) => openRetiredSections.value.has(title)),
);

const toggleAllRetired = () => {
  const next = new Set();
  if (!allRetiredOpen.value) {
    for (const title of retiredSectionTitles) {
      next.add(title);
    }
  }
  openRetiredSections.value = next;
};

const toggleSectionRetired = (title) => {
  const next = new Set(openRetiredSections.value);
  if (next.has(title)) {
    next.delete(title);
  } else {
    next.add(title);
  }
  openRetiredSections.value = next;
};
</script>

<template>
  <div class="devices-root">
    <div class="devices-header">
      <p v-if="parsed.intro" class="devices-intro">{{ parsed.intro }}</p>
      <div class="devices-meta">
        <span class="devices-summary">在手 {{ activeTotal }} 台 · 曾用 {{ retiredTotal }} 台</span>
        <button
          v-if="hasAnyRetired"
          type="button"
          class="history-toggle-button"
          @click="toggleAllRetired"
        >
          {{ allRetiredOpen ? '收起历史' : '展开全部历史' }}
        </button>
      </div>
    </div>

    <div class="device-sections">
      <section
        v-for="section in parsed.sections"
        :key="section.title"
        class="device-section"
      >
        <div class="section-head">
          <h3 class="section-title">{{ section.title }}</h3>
          <span v-if="section.type === 'devices'" class="section-count">
            在手 {{ section.active.length }} / 共 {{ section.active.length + section.retired.length }}
          </span>
        </div>

        <dl v-if="section.type === 'specs'" class="spec-list">
          <div v-for="row in section.rows" :key="row.label" class="spec-row">
            <dt class="spec-label">{{ row.label }}</dt>
            <dd class="spec-value">
              <span
                v-for="(item, index) in row.values"
                :key="index"
                :class="{ 'spec-retired': item.retired }"
              >
                {{ item.text }}
              </span>
            </dd>
          </div>
        </dl>

        <template v-else>
          <ul
            v-if="section.active.length"
            class="device-grid"
            :class="{ 'device-grid-single': section.active.length === 1 }"
          >
            <li
              v-for="(item, index) in section.active"
              :key="`${item.name}-${index}`"
              class="device-card"
              :class="[item.brand ? `brand-${item.brand}` : '', { 'device-card-primary': item.primary }]"
            >
              <div v-if="item.brand || item.badge" class="device-card-top">
                <BrandIcon v-if="item.brand" :brand="item.brand" class="device-brand-icon" />
                <span v-if="item.badge" class="device-badge">{{ item.badge }}</span>
              </div>
              <span class="device-name">{{ item.name }}</span>
              <p v-if="item.spec" class="device-spec">{{ item.spec }}</p>
            </li>
          </ul>

          <div v-if="section.retired.length" class="retired-block">
            <button
              type="button"
              class="retired-toggle"
              :aria-expanded="openRetiredSections.has(section.title)"
              @click="toggleSectionRetired(section.title)"
            >
              <span
                class="retired-arrow"
                :class="{ 'retired-arrow-open': openRetiredSections.has(section.title) }"
                aria-hidden="true"
              >▸</span>
              <span>曾用过 {{ section.retired.length }} 台</span>
            </button>

            <ul
              v-if="openRetiredSections.has(section.title)"
              class="retired-list"
              :class="{ 'retired-list-split': section.hasRetiredStorage }"
            >
              <li
                v-for="(item, index) in section.retired"
                :key="`${item.name}-${index}`"
                class="retired-item"
                :class="item.brand ? `brand-${item.brand}` : ''"
              >
                <span class="retired-brand-slot">
                  <BrandIcon v-if="item.brand" :brand="item.brand" size="sm" class="retired-brand-icon" />
                </span>
                <template v-if="section.hasRetiredStorage">
                  <div class="retired-main" :class="{ 'retired-main-full': !item.storage }">
                    <del class="retired-name">
                      {{ item.name }}<template v-if="item.badge"> {{ item.badge }}</template>
                    </del>
                    <span v-if="item.spec" class="retired-spec retired-soc">
                      {{ item.storage ? item.soc : item.spec }}
                    </span>
                  </div>
                  <template v-if="item.storage">
                    <span class="retired-spec retired-spec-sep" aria-hidden="true">·</span>
                    <span class="retired-spec retired-storage">{{ item.storage }}</span>
                  </template>
                </template>
                <div v-else class="retired-content">
                  <del class="retired-name">
                    {{ item.name }}<template v-if="item.badge"> {{ item.badge }}</template>
                  </del>
                  <span v-if="item.spec" class="retired-spec">{{ item.spec }}</span>
                </div>
              </li>
            </ul>
          </div>
        </template>
      </section>
    </div>
  </div>
</template>

<style scoped>
.devices-root {
  display: grid;
  gap: 1.25rem;
}

.devices-header {
  display: grid;
  gap: 0.75rem;
}

.devices-intro {
  color: color-mix(in srgb, var(--ink) 80%, transparent);
  font-size: 0.95rem;
  line-height: 1.75;
}

.devices-meta {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 0.65rem;
}

.devices-summary {
  color: var(--muted);
  font-size: 0.85rem;
}

.history-toggle-button {
  padding: 0.25rem 0.65rem;
  border: 1px solid var(--line);
  border-radius: 0.4rem;
  color: var(--muted);
  background: var(--panel-weak);
  font-size: 0.82rem;
  cursor: pointer;
  transition: color 160ms ease, background-color 160ms ease, border-color 160ms ease;
}

.history-toggle-button:hover {
  border-color: var(--blue-strong);
  color: var(--blue-strong);
  background: var(--panel);
}

.history-toggle-button:focus-visible,
.retired-toggle:focus-visible {
  outline: 2px solid var(--blue-strong);
  outline-offset: 2px;
}

.device-sections {
  display: grid;
  gap: 1.5rem;
}

.device-section {
  display: grid;
  gap: 0.85rem;
}

.device-section + .device-section {
  padding-top: 1.35rem;
  border-top: 1px solid var(--line);
}

.section-head {
  display: flex;
  align-items: baseline;
  justify-content: space-between;
  gap: 0.75rem;
}

.section-title {
  position: relative;
  display: flex;
  align-items: center;
  gap: 0.5rem;
  color: var(--navy);
  font-size: 1.05rem;
  font-weight: 700;
  line-height: 1.4;
}

.section-title::before {
  content: '';
  flex: none;
  width: 3px;
  height: 0.95em;
  border-radius: 999px;
  background: var(--blue-strong);
}

.section-count {
  color: var(--muted);
  font-size: 0.8rem;
  white-space: nowrap;
}

.spec-list {
  margin: 0;
  border: 1px solid var(--line);
  border-radius: 0.5rem;
  overflow: hidden;
  background: var(--panel-weak);
}

.spec-row {
  display: grid;
  grid-template-columns: 4.5rem minmax(0, 1fr);
}

.spec-row + .spec-row {
  border-top: 1px solid var(--line);
}

.spec-label {
  display: flex;
  align-items: center;
  padding: 0.65rem 0.75rem;
  border-right: 1px solid var(--line);
  color: var(--navy);
  background: var(--panel-blue);
  font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace;
  font-size: 0.82rem;
  font-weight: 700;
}

.spec-value {
  display: grid;
  gap: 0.2rem;
  margin: 0;
  padding: 0.65rem 0.85rem;
  color: color-mix(in srgb, var(--ink) 86%, transparent);
  font-size: 0.9rem;
  line-height: 1.5;
  overflow-wrap: anywhere;
}

.spec-retired {
  color: var(--muted);
  font-size: 0.83rem;
  text-decoration: line-through;
}

.device-grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 0.65rem;
  margin: 0;
  padding: 0;
  list-style: none;
}

.device-grid-single {
  grid-template-columns: minmax(0, 1fr);
}

.device-card {
  display: grid;
  align-content: start;
  gap: 0.3rem;
  padding: 0.75rem 0.9rem;
  border: 1px solid var(--line);
  border-radius: 0.5rem;
  background: var(--panel);
  transition: border-color 180ms ease, background-color 180ms ease;
}

.device-card-primary {
  border-color: color-mix(in srgb, var(--brand-accent, #3b82f6) 32%, var(--line));
  background: color-mix(in srgb, var(--brand-accent, #3b82f6) 10%, var(--panel));
}

.device-card-primary .device-brand-icon {
  color: var(--brand-accent, var(--navy));
  opacity: 1;
}

.device-card:hover {
  border-color: color-mix(in srgb, var(--brand-accent, var(--navy)) 48%, var(--line));
  background: color-mix(in srgb, var(--brand-accent, var(--navy)) 8%, var(--panel));
}

.device-card-primary:hover {
  border-color: color-mix(in srgb, var(--brand-accent, #3b82f6) 55%, var(--line));
  background: color-mix(in srgb, var(--brand-accent, #3b82f6) 16%, var(--panel));
}

.device-card-top {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 0.5rem;
  min-height: 1.2rem;
  margin-bottom: 0.1rem;
}

.device-brand-icon {
  color: var(--navy);
  opacity: 0.85;
  transition: color 180ms ease, opacity 180ms ease;
}

.device-card:hover .device-brand-icon {
  color: var(--brand-accent, var(--navy));
  opacity: 1;
}

.device-name {
  color: var(--navy);
  font-size: 0.93rem;
  font-weight: 700;
  line-height: 1.45;
  overflow-wrap: anywhere;
}

.device-badge {
  flex: none;
  padding: 0.05rem 0.4rem;
  border-radius: 0.35rem;
  color: var(--chip-text);
  background: var(--chip-bg);
  font-size: 0.75rem;
  font-weight: 600;
}

.device-spec {
  color: var(--muted);
  font-size: 0.82rem;
  line-height: 1.5;
  overflow-wrap: anywhere;
}

.retired-block {
  display: grid;
  gap: 0.55rem;
}

.retired-toggle {
  justify-self: start;
  display: inline-flex;
  align-items: center;
  gap: 0.35rem;
  padding: 0;
  border: 0;
  color: var(--muted);
  background: transparent;
  font-size: 0.85rem;
  cursor: pointer;
  transition: color 160ms ease;
}

.retired-toggle:hover {
  color: var(--blue-strong);
}

.retired-arrow {
  display: inline-block;
  font-size: 0.75rem;
  transition: transform 160ms ease;
}

.retired-arrow-open {
  transform: rotate(90deg);
}

.retired-list {
  display: grid;
  gap: 0.4rem;
  margin: 0;
  padding: 0.75rem 0.9rem;
  list-style: none;
  border: 1px solid var(--line);
  border-radius: 0.5rem;
  background: var(--panel-weak);
}

.retired-item {
  display: flex;
  align-items: center;
  gap: 0.6rem;
  font-size: 0.85rem;
  line-height: 1.6;
}

.retired-brand-slot {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 3rem;
  flex: none;
}

.retired-content {
  display: flex;
  flex-wrap: wrap;
  align-items: baseline;
  justify-content: space-between;
  gap: 0.15rem 0.75rem;
  min-width: 0;
  flex: 1;
}

.retired-brand-icon {
  color: var(--muted);
  opacity: 0.78;
  transition: color 180ms ease, opacity 180ms ease;
}

.retired-name {
  color: var(--muted);
  transition: color 180ms ease;
}

.retired-item:hover .retired-brand-icon {
  color: var(--brand-accent, var(--navy));
  opacity: 1;
}

.retired-item:hover .retired-name {
  color: var(--navy);
}

.retired-spec {
  margin-left: auto;
  color: color-mix(in srgb, var(--muted) 75%, transparent);
  font-size: 0.8rem;
  text-align: right;
}

.retired-list-split {
  grid-template-columns: auto minmax(0, 1fr) auto auto;
  column-gap: 0;
}

.retired-list-split .retired-item {
  display: grid;
  grid-column: 1 / -1;
  grid-template-columns: subgrid;
  align-items: last baseline;
  gap: 0;
}

.retired-list-split .retired-brand-slot {
  grid-column: 1;
  align-self: center;
  margin-right: 0.6rem;
}

.retired-list-split .retired-main {
  grid-column: 2;
  display: flex;
  flex-wrap: wrap;
  align-items: baseline;
  justify-content: space-between;
  gap: 0.1rem 0.75rem;
  min-width: 0;
}

.retired-list-split .retired-main-full {
  grid-column: 2 / -1;
}

.retired-list-split .retired-soc {
  margin-left: auto;
  text-align: right;
}

.retired-list-split .retired-spec-sep {
  grid-column: 3;
  margin-left: 0;
  padding: 0 0.25rem;
  text-align: center;
  user-select: none;
}

.retired-list-split .retired-storage {
  grid-column: 4;
  margin-left: 0;
  text-align: left;
  white-space: nowrap;
  font-variant-numeric: tabular-nums;
}

.brand-apple { --brand-accent: #0071e3; }
.brand-xiaomi { --brand-accent: #ff6900; }
.brand-huawei { --brand-accent: #cf0a2c; }
.brand-honor { --brand-accent: #007dff; }
.brand-lenovo { --brand-accent: #e2231a; }
.brand-hp { --brand-accent: #0096d6; }
.brand-microsoft { --brand-accent: #00a4ef; }
.brand-google { --brand-accent: #4285f4; }
.brand-bose { --brand-accent: #111111; }
.brand-meta { --brand-accent: #0081fb; }
.brand-xtc { --brand-accent: #ff7800; }

.device-card.brand-google:hover,
.device-card-primary.brand-google,
.retired-item.brand-google:hover {
  --brand-c1: #4285f4;
  --brand-c2: #34a853;
  --brand-c3: #fbbc05;
  --brand-c4: #ea4335;
}

.device-card.brand-microsoft:hover,
.device-card-primary.brand-microsoft,
.retired-item.brand-microsoft:hover {
  --brand-c1: #f25022;
  --brand-c2: #7fba00;
  --brand-c3: #00a4ef;
  --brand-c4: #ffb900;
}

@media (prefers-color-scheme: dark) {
  :global(:root:not([data-theme])) .brand-apple { --brand-accent: #2997ff; }
  :global(:root:not([data-theme])) .brand-xiaomi { --brand-accent: #ff7a1a; }
  :global(:root:not([data-theme])) .brand-huawei { --brand-accent: #ff3b5c; }
  :global(:root:not([data-theme])) .brand-honor { --brand-accent: #4da3ff; }
  :global(:root:not([data-theme])) .brand-lenovo { --brand-accent: #ff473e; }
  :global(:root:not([data-theme])) .brand-hp { --brand-accent: #29b6f6; }
  :global(:root:not([data-theme])) .brand-microsoft { --brand-accent: #38bdf8; }
  :global(:root:not([data-theme])) .brand-google { --brand-accent: #669df6; }
  :global(:root:not([data-theme])) .brand-bose { --brand-accent: #ffffff; }
  :global(:root:not([data-theme])) .brand-meta { --brand-accent: #3b9eff; }
  :global(:root:not([data-theme])) .brand-xtc { --brand-accent: #ff8f26; }
}

:global(:root[data-theme='dark']) .brand-apple { --brand-accent: #2997ff; }
:global(:root[data-theme='dark']) .brand-xiaomi { --brand-accent: #ff7a1a; }
:global(:root[data-theme='dark']) .brand-huawei { --brand-accent: #ff3b5c; }
:global(:root[data-theme='dark']) .brand-honor { --brand-accent: #4da3ff; }
:global(:root[data-theme='dark']) .brand-lenovo { --brand-accent: #ff473e; }
:global(:root[data-theme='dark']) .brand-hp { --brand-accent: #29b6f6; }
:global(:root[data-theme='dark']) .brand-microsoft { --brand-accent: #38bdf8; }
:global(:root[data-theme='dark']) .brand-google { --brand-accent: #669df6; }
:global(:root[data-theme='dark']) .brand-bose { --brand-accent: #ffffff; }
:global(:root[data-theme='dark']) .brand-meta { --brand-accent: #3b9eff; }
:global(:root[data-theme='dark']) .brand-xtc { --brand-accent: #ff8f26; }

@media (max-width: 600px) {
  .device-grid {
    grid-template-columns: 1fr;
  }

  .spec-row {
    grid-template-columns: 3.75rem minmax(0, 1fr);
  }

  .retired-list-split {
    grid-template-columns: auto minmax(0, 1fr) auto auto;
    row-gap: 0.55rem;
  }

  .retired-list-split .retired-item {
    row-gap: 0.1rem;
  }

  .retired-list-split .retired-main {
    display: contents;
  }

  .retired-list-split .retired-brand-slot {
    grid-column: 1;
    grid-row: 1 / span 2;
  }

  .retired-list-split .retired-name {
    grid-column: 2 / -1;
    grid-row: 1;
  }

  .retired-list-split .retired-soc {
    grid-column: 2;
    grid-row: 2;
    margin-left: 0;
  }

  .retired-list-split .retired-main-full .retired-soc {
    grid-column: 2 / -1;
    grid-row: 2;
    margin-left: 0;
  }

  .retired-list-split .retired-spec-sep {
    grid-column: 3;
    grid-row: 2;
  }

  .retired-list-split .retired-storage {
    grid-column: 4;
    grid-row: 2;
  }
}
</style>
