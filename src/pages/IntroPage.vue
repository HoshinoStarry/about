<script setup>
import { computed, ref, watch } from 'vue';
import GitHubActivity from '@/components/GitHubActivity.vue';
import homeMarkdown from '@/content/home.md?raw';

const props = defineProps({
  showGithubStats: {
    type: Boolean,
    default: false,
  },
  theme: {
    type: String,
    default: 'light',
  },
});

function parseHomeMarkdown(source) {
  const blocks = source.split(/^###\s+/m).slice(1);
  const sections = [];

  for (const block of blocks) {
    const newlineIndex = block.indexOf('\n');
    const title = (newlineIndex === -1 ? block : block.slice(0, newlineIndex)).trim();
    const lines = (newlineIndex === -1 ? '' : block.slice(newlineIndex + 1))
      .split('\n')
      .map((line) => line.trim())
      .filter(Boolean);

    const gridItems = [];
    const listItems = [];

    for (const line of lines) {
      if (line.startsWith('|')) {
        if (/^\|[\s|:-]+\|$/.test(line)) continue;
        const cells = line
          .split('|')
          .map((cell) => cell.trim())
          .filter(Boolean);
        gridItems.push(...cells);
      } else if (line.startsWith('- ')) {
        listItems.push(line.slice(2).trim());
      }
    }

    sections.push({ title, gridItems, listItems });
  }

  return sections;
}

const introSections = parseHomeMarkdown(homeMarkdown);

const githubUsername = ref('HoshinoStarry');
const githubThemeQuery = computed(() => {
  if (props.theme === 'dark') {
    return 'theme=transparent&title_color=81b8ff&text_color=dbe8ff&icon_color=81b8ff&border_color=253b5d';
  }
  return 'theme=transparent&title_color=223866&text_color=151f3f&icon_color=5f9eea&border_color=d9e8f8';
});

const githubStatsUrl = computed(() => (
  `https://github-readme-stats-one-bice.vercel.app/api?username=${encodeURIComponent(githubUsername.value)}&show_icons=true&locale=cn&${githubThemeQuery.value}`
));
const githubTopLangsUrl = computed(() => (
  `https://github-readme-stats-one-bice.vercel.app/api/top-langs/?username=${encodeURIComponent(githubUsername.value)}&layout=compact&langs_count=8&role=OWNER,ORGANIZATION_MEMBER&show_icons=true&locale=cn&${githubThemeQuery.value}`
));

const appleMusicUrl = computed(() => {
  const embedTheme = props.theme === 'dark' ? 'dark' : 'light';
  return `https://embed.music.apple.com/cn/playlist/2025-fav-collection/pl.rp-M9C5y3y2px?l=zh-Hans-CN&theme=${embedTheme}`;
});

const isMusicLoading = ref(true);

watch(appleMusicUrl, () => {
  isMusicLoading.value = true;
});
</script>

<template>
  <section class="page-panel">
    <header class="page-header">
      <p class="eyebrow">Intro</p>
      <h2 class="title">简单认识一下</h2>
    </header>
    <div class="intro-sections">
      <section v-for="section in introSections" :key="section.title" class="intro-section">
        <h3 class="intro-section-title">{{ section.title }}</h3>
        <ul v-if="section.gridItems.length" class="intro-grid">
          <li v-for="item in section.gridItems" :key="item" class="intro-grid-item">{{ item }}</li>
        </ul>
        <ul v-if="section.listItems.length" class="intro-list">
          <li v-for="item in section.listItems" :key="item">{{ item }}</li>
        </ul>
      </section>
    </div>
    <div class="embedded-music">
      <h3 class="embedded-title">常听的</h3>
      <div class="music-embed-shell">
        <div v-if="isMusicLoading" class="music-skeleton" aria-hidden="true">
          <div class="music-skeleton-head">
            <span class="music-skeleton-cover"></span>
            <div class="music-skeleton-meta">
              <span class="music-skeleton-line music-skeleton-line-lg"></span>
              <span class="music-skeleton-line music-skeleton-line-sm"></span>
            </div>
          </div>
          <div class="music-skeleton-tracks">
            <span class="music-skeleton-track"></span>
            <span class="music-skeleton-track"></span>
            <span class="music-skeleton-track"></span>
            <span class="music-skeleton-track"></span>
          </div>
          <p class="music-skeleton-label">正在加载 Apple Music 歌单…</p>
        </div>
        <iframe
          :src="appleMusicUrl"
          title="常听的"
          loading="lazy"
          :class="{ 'is-loaded': !isMusicLoading }"
          allow="autoplay *; encrypted-media *; fullscreen *; picture-in-picture *"
          sandbox="allow-forms allow-popups allow-same-origin allow-scripts allow-presentation"
          @load="isMusicLoading = false"
        ></iframe>
      </div>
    </div>
    <div v-if="props.showGithubStats" class="embedded-github-stats">
      <h3 class="embedded-title">GitHub 统计</h3>
      <div class="github-stats">
        <img
          :src="githubStatsUrl"
          alt="GitHub Stats"
          class="stats-image"
        />
        <img
          :src="githubTopLangsUrl"
          alt="Top Langs"
          class="langs-image"
        />
      </div>
      <GitHubActivity />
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

.intro-sections {
  display: grid;
  gap: 1.5rem;
  margin-top: 0.25rem;
}

.intro-section + .intro-section {
  padding-top: 1.35rem;
  border-top: 1px solid var(--line);
}

.intro-section-title,
.embedded-title {
  position: relative;
  display: flex;
  align-items: center;
  gap: 0.5rem;
  margin-bottom: 0.8rem;
  color: var(--navy);
  font-size: 1.05rem;
  font-weight: 700;
  line-height: 1.4;
}

.intro-section-title::before,
.embedded-title::before {
  content: '';
  flex: none;
  width: 3px;
  height: 0.95em;
  border-radius: 999px;
  background: var(--blue-strong);
}

.intro-grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 1px;
  margin: 0 0 1rem;
  padding: 0;
  list-style: none;
  border: 1px solid var(--line);
  border-radius: 0.5rem;
  overflow: hidden;
  background: var(--line);
}

.intro-grid-item {
  padding: 0.7rem 0.9rem;
  background: var(--panel);
  color: var(--navy);
  font-size: 0.93rem;
  font-weight: 600;
  text-align: center;
  line-height: 1.4;
}

.intro-list {
  display: grid;
  gap: 0.55rem;
  margin: 0;
  padding: 0;
  list-style: none;
  color: color-mix(in srgb, var(--ink) 80%, transparent);
  font-size: 0.95rem;
  line-height: 1.8;
}

.intro-list li {
  position: relative;
  padding-left: 1.05rem;
}

.intro-list li::before {
  content: '';
  position: absolute;
  top: 0.72em;
  left: 0.15rem;
  width: 0.32rem;
  height: 0.32rem;
  border-radius: 50%;
  background: color-mix(in srgb, var(--blue-strong) 65%, var(--muted));
}

.embedded-music {
  margin-top: 1rem;
  padding-top: 1.35rem;
  border-top: 1px solid var(--line);
}

.music-embed-shell {
  position: relative;
  height: 450px;
  border: 1px solid var(--line);
  border-radius: 0.75rem;
  overflow: hidden;
  background: var(--panel-weak);
}

.music-embed-shell iframe {
  position: relative;
  z-index: 1;
  display: block;
  width: 100%;
  height: 100%;
  border: 0;
  opacity: 0;
  transition: opacity 220ms ease;
}

.music-embed-shell iframe.is-loaded {
  opacity: 1;
}

.music-skeleton {
  position: absolute;
  inset: 0;
  display: flex;
  flex-direction: column;
  gap: 1rem;
  padding: 1.25rem;
  color: var(--muted);
}

.music-skeleton-head {
  display: flex;
  align-items: center;
  gap: 1rem;
}

.music-skeleton-cover {
  flex: none;
  width: 5.5rem;
  height: 5.5rem;
  border-radius: 0.65rem;
  background: var(--panel-blue);
  animation: music-pulse 1.5s ease-in-out infinite;
}

.music-skeleton-meta {
  display: grid;
  flex: 1;
  gap: 0.55rem;
}

.music-skeleton-line,
.music-skeleton-track {
  display: block;
  border-radius: 0.4rem;
  background: var(--panel-blue);
  animation: music-pulse 1.5s ease-in-out infinite;
}

.music-skeleton-line-lg {
  width: 58%;
  height: 1.1rem;
}

.music-skeleton-line-sm {
  width: 34%;
  height: 0.85rem;
}

.music-skeleton-tracks {
  display: grid;
  gap: 0.75rem;
  margin-top: 0.5rem;
}

.music-skeleton-track {
  height: 2.35rem;
}

.music-skeleton-label {
  margin-top: auto;
  font-size: 0.85rem;
  text-align: center;
}

@keyframes music-pulse {
  0%, 100% {
    opacity: 0.55;
  }
  50% {
    opacity: 1;
  }
}

@media (prefers-reduced-motion: reduce) {
  .music-embed-shell iframe {
    transition: none;
  }

  .music-skeleton-cover,
  .music-skeleton-line,
  .music-skeleton-track {
    animation: none;
  }
}

.embedded-github-stats {
  margin-top: 1rem;
  padding-top: 1.35rem;
  border-top: 1px solid var(--line);
}

.github-stats {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  align-items: start;
  gap: 1rem;
}

.stats-image,
.langs-image {
  display: block;
  width: 100%;
  height: auto;
  border-radius: 0.5rem;
}

@media (max-width: 720px) {
  .github-stats {
    grid-template-columns: 1fr;
  }
}
</style>
