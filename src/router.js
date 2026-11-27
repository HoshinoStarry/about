import { createRouter, createWebHistory } from 'vue-router';

import IntroPage from '@/pages/IntroPage.vue';
import AboutPage from '@/pages/AboutPage.vue';
import DevicesPage from '@/pages/DevicesPage.vue';
import FriendlinkPage from '@/pages/FriendlinkPage.vue';
import GuestbookPage from '@/pages/GuestbookPage.vue';
import NotFoundPage from '@/pages/NotFoundPage.vue';

const routes = [
  {
    path: '/',
    name: 'intro',
    component: IntroPage,
    meta: { label: '简介', icon: 'person' },
  },
  {
    path: '/about',
    name: 'about',
    component: AboutPage,
    meta: { label: '关于', icon: 'info', hidden: true },
  },
  {
    path: '/devices',
    name: 'devices',
    component: DevicesPage,
    meta: { label: '设备', icon: 'devices' },
  },
  {
    path: '/friendlink',
    name: 'friendlink',
    component: FriendlinkPage,
    meta: { label: '朋友', icon: 'group' },
  },
  {
    path: '/guestbook',
    name: 'guestbook',
    component: GuestbookPage,
    meta: { label: '留言', icon: 'chat_bubble', requiresOversea: true },
  },
  {
    path: '/:pathMatch(.*)*',
    name: 'not-found',
    component: NotFoundPage,
    meta: { label: '404', hidden: true },
  },
];

export const navRoutes = routes
  .filter((route) => !route.meta?.hidden)
  .map((route) => ({
    name: route.name,
    path: route.path,
    label: route.meta.label,
    icon: route.meta.icon,
    requiresOversea: Boolean(route.meta.requiresOversea),
  }));

export const router = createRouter({
  history: createWebHistory(),
  routes,
  scrollBehavior() {
    return { top: 0 };
  },
});
