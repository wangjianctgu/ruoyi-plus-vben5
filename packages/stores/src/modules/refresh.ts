import { acceptHMRUpdate, defineStore } from 'pinia';

interface RefreshState {
  /**
   * 刷新标记
   */
  refreshFlag: boolean;
  /**
   * 刷新的页面路径
   */
  refreshPath: string | null;
}

/**
 * @zh_CN 页面刷新状态管理
 */
export const useRefreshStore = defineStore('core-refresh', {
  actions: {
    /**
     * 设置刷新标记
     * @param path 需要刷新的页面路径
     */
    setRefresh(path: string) {
      this.refreshFlag = true;
      this.refreshPath = path;
    },
    /**
     * 清除刷新标记
     */
    clearRefresh() {
      this.refreshFlag = false;
      this.refreshPath = null;
    },
    /**
     * 检查是否需要刷新
     * @param path 页面路径
     */
    shouldRefresh(path: string): boolean {
      return this.refreshFlag && this.refreshPath === path;
    },
  },
  state: (): RefreshState => ({
    refreshFlag: false,
    refreshPath: null,
  }),
});

// 解决热更新问题
const hot = import.meta.hot;
if (hot) {
  hot.accept(acceptHMRUpdate(useRefreshStore, hot));
}