import map from '../views/mapExploration.vue'
import boss from '../views/bossPage.vue'
import home from '../views/homePage.vue'
import index from '../views/indexPage.vue'
import first from '../views/firstPage.vue'
import second from '../views/secondPage.vue'
import third from '../views/thirdPage.vue'
import explore from '../views/explorePage.vue'
import cultivateJuQing from '../views/cultivateJuQingPage.vue'
import cultivate from '../views/cultivatePage.vue'
import endlesstower from '../views/endlessPage.vue'
import game from '../views/game/game.vue'
import { createRouter, createWebHashHistory } from 'vue-router'

const routes = [
  {
    path: '/',
    name: 'index',
    meta: {
      keepAlive: false
    },
    component: index
  },
  {
    path: '/first',
    name: 'first',
    meta: {
      keepAlive: false
    },
    component: first
  },
  {
    path: '/second',
    name: 'second',
    meta: {
      keepAlive: false
    },
    component: second
  },
  {
    path: '/third',
    name: 'third',
    meta: {
      keepAlive: false
    },
    component: third
  },
  {
    path: '/home',
    name: 'home',
    meta: {
      keepAlive: false
    },
    component: home
  },
  {
    path: '/cultivateJuQing',
    name: 'cultivateJuQing',
    meta: {
      keepAlive: false
    },
    component: cultivateJuQing
  },
  {
    path: '/cultivate',
    name: 'cultivate',
    meta: {
      keepAlive: false
    },
    component: cultivate
  },
  {
    path: '/map',
    name: 'map',
    meta: {
      keepAlive: false
    },
    component: map
  },
  {
    path: '/explore',
    name: 'explore',
    meta: {
      keepAlive: false
    },
    component: explore
  },
  {
    path: '/boss',
    name: 'boss',
    meta: {
      keepAlive: false
    },
    component: boss
  },
  {
    path: '/endlesstower',
    name: 'endlesstower',
    meta: {
      keepAlive: false
    },
    component: endlesstower
  },
  {
    path: '/game',
    name: 'game',
    meta: {
      keepAlive: false
    },
    component: game
  }
]
const router = createRouter({
  history: createWebHashHistory(),
  routes
})

export default router
