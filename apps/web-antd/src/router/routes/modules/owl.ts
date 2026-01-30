import type { RouteRecordRaw } from 'vue-router';

const routes: RouteRecordRaw[] = [
  {
    meta: {
      icon: 'lucide:workflow',
      title: 'OWL任务',
    },
    name: 'Owl',
    path: '/owl',
    children: [
      {
        name: 'OwlTask',
        path: '/owl/task',
        component: () => import('#/views/owl/task/index.vue'),
        meta: {
          icon: 'lucide:list-todo',
          title: '任务配置',
        },
      },
      {
        name: 'OwlTaskEdit',
        path: '/owl/task/edit/:taskId?',
        component: () => import('#/views/owl/task/editTask.vue'),
        meta: {
          hideInMenu: true,
          title: '编辑任务',
        },
      },
      {
        name: 'OwlTimedTask',
        path: '/owl/timed-task',
        component: () => import('#/views/owl/owlTimedTask/index.vue'),
        meta: {
          icon: 'lucide:clock',
          title: '定时任务',
        },
      },
      {
        name: 'OwlTaskLogger',
        path: '/owl/task-logger',
        component: () => import('#/views/owl/owlTaskLogger/index.vue'),
        meta: {
          icon: 'lucide:file-text',
          title: '任务日志',
        },
      },
      {
        name: 'OwlSqlList',
        path: '/owl/sql-list',
        component: () => import('#/views/owl/sqlList/index.vue'),
        meta: {
          icon: 'lucide:database',
          title: 'SQL列表管理',
        },
      },
    ],
  },
];

export default routes;
