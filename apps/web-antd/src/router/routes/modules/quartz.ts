import type { RouteRecordRaw } from 'vue-router';

const routes: RouteRecordRaw[] = [
  {
    meta: {
      icon: 'lucide:clock',
      title: '定时任务',
    },
    name: 'Quartz',
    path: '/quartz',
    children: [
      {
        name: 'QuartzJob',
        path: '/quartz/job',
        component: () => import('#/views/quartz/job/index.vue'),
        meta: {
          icon: 'lucide:calendar-clock',
          title: '任务管理',
        },
      },
      {
        name: 'QuartzJobLog',
        path: '/quartz/job-log',
        component: () => import('#/views/quartz/log/index.vue'),
        meta: {
          hideInMenu: true,
          icon: 'lucide:file-text',
          title: '调度日志',
        },
      },
    ],
  },
];

export default routes;
