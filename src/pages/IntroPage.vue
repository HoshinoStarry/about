<script setup>
import { computed, ref } from 'vue';
import GitHubActivity from '@/components/GitHubActivity.vue';

const props = defineProps({
  showGithubStats: {
    type: Boolean,
    default: false,
  },
});

const githubUsername = ref('HoshinoStarry');
const githubStatsUrl = computed(() => `https://github-readme-stats-one-bice.vercel.app/api?username=${encodeURIComponent(githubUsername.value)}&show_icons=true&locale=cn`);
const githubTopLangsUrl = computed(() => `https://github-readme-stats-one-bice.vercel.app/api/top-langs/?username=${encodeURIComponent(githubUsername.value)}&layout=compact&langs_count=8&role=OWNER,ORGANIZATION_MEMBER&show_icons=true&locale=cn`);
</script>

<template>
  <section class="page-panel">
    <header class="page-header">
      <p class="eyebrow">Intro</p>
      <h2 class="title">简单认识一下</h2>
    </header>
    <div class="intro-sections">
      <section class="intro-section">
        <h3 class="intro-section-title">简述</h3>
        <ul class="intro-list">
          <li>常用 ID 是 HoshinoStarry，坐标杭州，靠写全栈代码混口饭吃。</li>
          <li>聊天偏好直接说事、讲逻辑，不太吃客套那套。</li>
          <li>嘴偶尔有点毒，主要针对抽象设计和逻辑问题，不针对人（大概）。</li>
          <li>思维比较跳跃，属于梦到哪说到哪的类型，疑似带点 ASD / ADHD 倾向。</li>
          <li>下班后的时间大多花在折腾外设、搞点二次元小项目和修自己写的 Bug 上。</li>
        </ul>
      </section>

      <section class="intro-section">
        <h3 class="intro-section-title">爱好</h3>
        <ul class="intro-grid">
          <li class="intro-grid-item">BanG Dream!</li>
          <li class="intro-grid-item">Re:ステージ！</li>
          <li class="intro-grid-item">Live2D / 原创角色</li>
          <li class="intro-grid-item">外设 / 硬件折腾</li>
        </ul>
        <ul class="intro-list">
          <li>以前玩 SEGA 音游（舞萌DX、音击、CHUNITHM）和 VRChat，现在电子阳痿，游戏很少打开。</li>
          <li>邦邦人，常看 Roselia、MyGO!!!!! 和 CRYCHIC，也在追《Re:ステージ！》。</li>
          <li>歌单基本是二次元企划和音游曲，常听 Re:ステージ！、Tokyo 7th Sisters 和邦邦乐队曲。</li>
          <li>比起打游戏现在更爱折腾周边生态，偶尔自己搓手台、外设，也会整点原创角色和 Live2D。</li>
        </ul>
      </section>

      <section class="intro-section">
        <h3 class="intro-section-title">技能</h3>
        <ul class="intro-grid">
          <li class="intro-grid-item">C / C++ / C#</li>
          <li class="intro-grid-item">Unity / 逆向</li>
          <li class="intro-grid-item">全栈开发</li>
          <li class="intro-grid-item">PVE / OpenWrt</li>
        </ul>
        <ul class="intro-list">
          <li>语言杂食，C/C++、C#、Python、Go 和前端都能写一点，哪里需要往哪搬。</li>
          <li>业余偶尔折腾点游戏移植、联机服务和底层逆向。</li>
          <li>家里拿 E5 攒了套 PVE + OpenWrt 的 Homelab，不求极致稳定，能跑就行。</li>
          <li>现在写代码重度依赖 AI 工具，也在折腾 Agent 编排，能偷懒绝不手敲。</li>
        </ul>
      </section>
    </div>
    <div class="embedded-music">
      <h3 class="embedded-title">常听的</h3>
      <iframe
        src="https://embed.music.apple.com/cn/playlist/2025-fav-collection/pl.rp-M9C5y3y2px?l=en-GB"
        title="常听的"
        loading="lazy"
        allow="autoplay *; encrypted-media *; fullscreen *; picture-in-picture *"
        sandbox="allow-forms allow-popups allow-same-origin allow-scripts allow-presentation"
      ></iframe>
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

.embedded-music iframe {
  display: block;
  width: 100%;
  height: 450px;
  border: 0;
  border-radius: 0.75rem;
}

.embedded-github-stats {
  margin-top: 1rem;
  padding-top: 1.35rem;
  border-top: 1px solid var(--line);
}

.github-stats {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 1rem;
}

.stats-image,
.langs-image {
  height: 140px;
}

@media (max-width: 720px) {
  .github-stats {
    grid-template-columns: 1fr;
  }
}
</style>
