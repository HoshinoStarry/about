<script setup>
import { onBeforeUnmount, ref } from 'vue';
import UiIcon from '@/components/icons/UiIcon.vue';

const friendLinks = [];

const siteInfoText = [
  'title: "HoshinoStarry",',
  'imgurl: "https://avatars.githubusercontent.com/u/29855441?v=4",',
  'desc: "whoami",',
  'siteurl: "https://about.hoshino.host/"',
].join('\n');

const copied = ref(false);
let resetCopyTimer;

const copySiteInfo = async () => {
  let didCopy = false;

  if (navigator.clipboard?.writeText) {
    try {
      await navigator.clipboard.writeText(siteInfoText);
      didCopy = true;
    } catch {
      didCopy = false;
    }
  }

  if (!didCopy) {
    const textarea = document.createElement('textarea');
    textarea.value = siteInfoText;
    textarea.setAttribute('readonly', '');
    textarea.style.position = 'fixed';
    textarea.style.opacity = '0';
    document.body.appendChild(textarea);
    textarea.select();
    try {
      didCopy = document.execCommand('copy');
    } catch {
      didCopy = false;
    } finally {
      document.body.removeChild(textarea);
    }
  }

  if (!didCopy) return;

  copied.value = true;
  clearTimeout(resetCopyTimer);
  resetCopyTimer = setTimeout(() => {
    copied.value = false;
  }, 2000);
};

onBeforeUnmount(() => {
  clearTimeout(resetCopyTimer);
});
</script>

<template>
  <section class="page-panel">
    <p class="eyebrow">Friends</p>
    <h2 class="title">朋友们</h2>
    <ul v-if="friendLinks.length" class="friend-list">
      <li v-for="friend in friendLinks" :key="friend.url" class="friend-item">
        <a
          class="friend-card"
          :href="friend.url"
          target="_blank"
          rel="noopener noreferrer"
          :aria-label="`访问 ${friend.name} 的网站`"
        >
          <img class="friend-avatar" :src="friend.avatar" :alt="`${friend.name} 的头像`" loading="lazy" />
          <span class="friend-info">
            <strong class="friend-name">{{ friend.name }}</strong>
            <span class="friend-description">{{ friend.description }}</span>
          </span>
          <UiIcon name="open_in_new" class="friend-open-icon" />
        </a>
      </li>
    </ul>
    <p v-else class="friend-empty">暂未添加友链，欢迎交换。</p>
    <section class="site-info">
      <div class="site-info-header">
        <h3 class="site-info-title">本站信息</h3>
        <button type="button" class="copy-button" @click="copySiteInfo">
          {{ copied ? '已复制' : '复制' }}
        </button>
      </div>
      <pre class="site-info-code"><code>{{ siteInfoText }}</code></pre>
    </section>
  </section>
</template>

<style scoped>
.page-panel {
  display: grid;
  gap: 1rem;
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
}

.friend-list {
  display: grid;
  gap: 1rem;
  margin: 0;
  padding: 0;
  list-style: none;
}

.friend-empty {
  padding: 1.25rem 1rem;
  border: 1px dashed var(--line);
  border-radius: 0.5rem;
  color: var(--muted);
  background: var(--panel-weak);
  font-size: 0.92rem;
  text-align: center;
}

.friend-card {
  display: flex;
  align-items: center;
  gap: 1rem;
  min-height: 5.5rem;
  padding: 1rem;
  border: 1px solid var(--line);
  color: inherit;
  background: var(--panel-weak);
  text-decoration: none;
  transition: background-color 160ms ease, border-color 160ms ease;
}

.friend-card:hover {
  border-color: var(--blue-strong);
  background: var(--panel);
}

.friend-card:focus-visible {
  outline: 2px solid var(--blue-strong);
  outline-offset: 2px;
}

.friend-avatar {
  width: 3.5rem;
  height: 3.5rem;
  flex: none;
  border: 1px solid var(--line);
  border-radius: 50%;
  object-fit: cover;
}

.friend-info {
  display: grid;
  flex: 1;
  min-width: 0;
  gap: 0.3rem;
}

.friend-name {
  color: var(--navy);
  font-size: 1rem;
  font-weight: 800;
}

.friend-description {
  color: var(--muted);
  line-height: 1.6;
}

.friend-open-icon {
  flex: none;
  align-self: center;
  color: var(--muted);
  font-size: 1.1rem;
}

.site-info {
  margin-top: 1rem;
  padding-top: 1.25rem;
  border-top: 1px solid var(--line);
}

.site-info-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 0.75rem;
  margin-bottom: 0.75rem;
}

.site-info-title {
  color: var(--navy);
  font-size: 1rem;
  font-weight: 700;
}

.copy-button {
  padding: 0.25rem 0.65rem;
  border: 1px solid var(--line);
  border-radius: 0.4rem;
  color: var(--muted);
  background: var(--panel-weak);
  font-size: 0.82rem;
  cursor: pointer;
  transition: color 160ms ease, background-color 160ms ease, border-color 160ms ease;
}

.copy-button:hover {
  border-color: var(--blue-strong);
  color: var(--blue-strong);
  background: var(--panel);
}

.copy-button:focus-visible {
  outline: 2px solid var(--blue-strong);
  outline-offset: 2px;
}

.site-info-code {
  overflow-x: auto;
  margin: 0;
  padding: 0.9rem 1rem;
  border: 1px solid var(--line);
  border-radius: 0.5rem;
  color: var(--ink);
  background: var(--panel);
  font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace;
  font-size: 0.88rem;
  line-height: 1.75;
}
</style>
