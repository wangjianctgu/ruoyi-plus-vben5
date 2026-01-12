/* eslint-disable @typescript-eslint/no-explicit-any */
/* prettier-ignore */
/* @ts-nocheck */

export { }

declare module 'vue' {
  export interface GlobalComponents {
    AButton: (typeof import('ant-design-vue/es/button'))['default'];
    GhostButton: (typeof import('#/components/global/button'))['GhostButton'];
  }
}
