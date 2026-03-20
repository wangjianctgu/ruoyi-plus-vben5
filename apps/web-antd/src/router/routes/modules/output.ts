// import type { RouteRecordRaw } from 'vue-router';

// const routes: RouteRecordRaw = {
//   path: '/output',
//   name: 'Output',
//   component: () => import('#/layouts/default/index.vue'),
//   meta: {
//     icon: 'mdi:output',
//     order: 3,
//     title: '输出管理',
//   },
//   children: [
//     {
//       path: 'blue-bill-info',
//       name: 'BlueBillInfo',
//       component: () => import('#/layouts/tabs/index.vue'),
//       meta: {
//         icon: 'mdi:file-document-outline',
//         title: '数电蓝票管理',
//       },
//       redirect: '/output/blue-bill-info/check',
//       children: [
//         {
//           path: 'check',
//           name: 'BlueBillInfoCheck',
//           component: () => import('#/views/output/blueBillInfo/check/index.vue'),
//           meta: {
//             title: '蓝票审核',
//           },
//         },
//         {
//           path: 'invoice',
//           name: 'BlueBillInfoInvoice',
//           component: () => import('#/views/output/blueBillInfo/invoice/index.vue'),
//           meta: {
//             title: '蓝票开票',
//           },
//         },
//         {
//           path: 'edit',
//           name: 'BlueBillInfoEdit',
//           component: () => import('#/views/output/blueBillInfo/edit/index.vue'),
//           meta: {
//             title: '蓝票编辑',
//           },
//         },
//         {
//           path: 'complete',
//           name: 'BlueBillInfoComplete',
//           component: () => import('#/views/output/blueBillInfo/complete/index.vue'),
//           meta: {
//             title: '蓝票完成',
//           },
//         },
//       ],
//     },
//     {
//       path: 'red-bill-info',
//       name: 'RedBillInfo',
//       component: () => import('#/layouts/tabs/index.vue'),
//       meta: {
//         icon: 'mdi:file-alert-outline',
//         title: '数电红票管理',
//       },
//       redirect: '/output/red-bill-info/apply',
//       children: [
//         {
//           path: 'apply',
//           name: 'RedBillInfoApply',
//           component: () => import('#/views/output/redBillInfo/redApplyIndex.vue'),
//           meta: {
//             title: '红票申请',
//           },
//         },
//         {
//           path: 'check',
//           name: 'RedBillInfoCheck',
//           component: () => import('#/views/output/redBillInfo/redCheckIndex.vue'),
//           meta: {
//             title: '红票审核',
//           },
//         },
//         {
//           path: 'invoice',
//           name: 'RedBillInfoInvoice',
//           component: () => import('#/views/output/redBillInfo/redInvoiceIndex.vue'),
//           meta: {
//             title: '红票开票',
//           },
//         },
//         {
//           path: 'flush',
//           name: 'RedBillInfoFlush',
//           component: () => import('#/views/output/redBillInfo/redFlushIndex.vue'),
//           meta: {
//             title: '红票红冲',
//           },
//         },
//         {
//           path: 'complete',
//           name: 'RedBillInfoComplete',
//           component: () => import('#/views/output/redBillInfo/redCompleteIndex.vue'),
//           meta: {
//             title: '红票完成',
//           },
//         },
//       ],
//     },
//     {
//       path: 'cust-info',
//       name: 'CustInfo',
//       component: () => import('#/views/output/custInfo/index.vue'),
//       meta: {
//         icon: 'mdi:account-group',
//         title: '客户信息',
//       },
//     },
//     {
//       path: 'trans-info',
//       name: 'TransInfo',
//       component: () => import('#/views/output/transInfo/index.vue'),
//       meta: {
//         icon: 'mdi:swap-horizontal',
//         title: '交易信息',
//       },
//     },
//     {
//       path: 'saler',
//       name: 'Saler',
//       component: () => import('#/views/output/saler/index.vue'),
//       meta: {
//         icon: 'mdi:store',
//         title: '销方信息',
//       },
//     },
//   ],
// };

// export default routes;
