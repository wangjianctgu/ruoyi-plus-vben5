import type { RouteRecordStringComponent } from '@vben/types';

import { $t } from '@vben/locales';

/**
 * 该文件放非后台返回的路由 比如个人中心 等需要跳转显示的页面
 * 也可以直接在菜单管理配置
 */
const localRoutes: RouteRecordStringComponent[] = [
  {
    component: '/_core/profile/index',
    meta: {
      icon: 'mingcute:profile-line',
      title: $t('ui.widgets.profile'),
      hideInMenu: true,
      requireHomeRedirect: true,
    },
    name: 'Profile',
    path: '/profile',
  },
  {
    component: '/owl/job/editJob',
    meta: {
      hideInMenu: true,
      title: '编辑流程',
      requireHomeRedirect: true,
    },
    name: 'OwlJobEdit',
    path: '/owl/job/edit/:jobId?',
  },
  {
    component: '/owl/task/editTask',
    meta: {
      hideInMenu: true,
      title: '编辑任务',
      requireHomeRedirect: true,
    },
    name: 'OwlTaskEdit',
    path: '/owl/task/edit/:taskId?',
  },
  {
    component: '/system/datasource/select',
    meta: {
      hideInMenu: true,
      title: '数据库查询',
      requireHomeRedirect: true,
    },
    name: 'DatasourceSelect',
    path: '/system/datasource/select/:logicId?',
  },
  {
    component: '/beehive/dataFill/advancedCompare/index',
    meta: {
      hideInMenu: true,
      title: '高级对比',
      requireHomeRedirect: true,
    },
    name: 'BeehiveDataFillAdvancedCompare',
    path: '/beehive/dataFill/advancedCompare',
  },
];

/**
 * 这里放本地路由
 */
export const localMenuList: RouteRecordStringComponent[] = [
  {
    component: 'BasicLayout',
    meta: {
      order: -1,
      title: 'page.dashboard.title',
      // 不使用基础布局（仅在顶级生效）
      noBasicLayout: true,
    },
    name: 'Dashboard',
    path: '/',
    redirect: '/analytics',
    children: [
      {
        name: 'Analytics',
        path: '/analytics',
        component: '/dashboard/analytics/index',
        meta: {
          affixTab: true,
          title: 'page.dashboard.analytics',
        },
      },
      {
        name: 'Workspace',
        path: '/workspace',
        component: '/dashboard/workspace/index',
        meta: {
          title: 'page.dashboard.workspace',
        },
      },
    ],
  },

  ...localRoutes,
];
