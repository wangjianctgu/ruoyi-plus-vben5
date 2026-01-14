<script setup lang="ts">
import { nextTick, onUnmounted, ref } from 'vue';

import { useVbenModal } from '@vben/common-ui';

import { ReloadOutlined } from '@ant-design/icons-vue';
import { Button, Empty, TabPane, Tabs } from 'ant-design-vue';

import { getLogData } from '#/api/beehive/reportDesign';

interface LogInfo {
  threadId: string;
  type: string;
  name: string;
  displayName?: string;
  timestamp: string;
  key?: string;
}

const [Modal, modalApi] = useVbenModal({
  onOpenChange(isOpen) {
    if (isOpen) {
      const data = modalApi.getData<{ threadId?: string; type?: string }>();
      if (data?.threadId) {
        currentThreadId.value = data.threadId;
      }
      loadAvailableLogs();
      // 默认开启自动刷新
      startAutoRefresh();
    } else {
      stopAutoRefresh();
    }
  },
});

const loading = ref(false);
const logHtml = ref('');
const logTime = ref<null | string>(null);
const currentThreadId = ref('');
const availableLogs = ref<LogInfo[]>([]);
const currentLogKey = ref('');

// 自动刷新相关
const autoRefreshing = ref(true); // 默认开启
const refreshInterval = ref<null | ReturnType<typeof setInterval>>(null);
const countdownTimer = ref<null | ReturnType<typeof setInterval>>(null);
const countdown = ref(5);
const logContentRef = ref<HTMLElement | null>(null);

// 日志类型配置
const logTypes = [
  { key: 'formula_desc_thread_id', type: 'formula_desc', name: '公式描述生成' },
  { key: 'formula_import_thread_id', type: 'formula_import', name: '公式导入' },
  {
    key: 'history_import_thread_id',
    type: 'history_import',
    name: '历史口径导入',
  },
  { key: 'publish_thread_id', type: 'publish', name: '报表发布' },
  { key: 'upgrade_thread_id', type: 'upgrade', name: '制度升级' },
];

// 加载可用的日志列表
function loadAvailableLogs() {
  const logs: LogInfo[] = [];

  logTypes.forEach((logType) => {
    const logData = localStorage.getItem(logType.key);
    if (logData) {
      try {
        const logInfo = JSON.parse(logData);
        logs.push({
          ...logInfo,
          displayName: logType.name,
          key: logType.key,
        });
      } catch {
        // 兼容旧格式
        logs.push({
          threadId: logData,
          type: logType.type,
          name: logType.name,
          displayName: logType.name,
          key: logType.key,
          timestamp: new Date().toISOString(),
        });
      }
    }
  });

  // 按时间戳排序，最新的在前
  logs.sort(
    (a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime(),
  );

  availableLogs.value = logs;

  if (logs.length > 0) {
    // 如果已有threadId，找到对应的tab
    if (currentThreadId.value) {
      const matchLog = logs.find(
        (log) => log.threadId === currentThreadId.value,
      );
      if (matchLog) {
        currentLogKey.value = matchLog.key || logs[0].key || '';
      } else {
        currentLogKey.value = logs[0].key || '';
        currentThreadId.value = logs[0].threadId;
      }
    } else {
      currentLogKey.value = logs[0].key || '';
      currentThreadId.value = logs[0].threadId;
    }
    // 清空并立即获取日志
    clearLogContent();
    fetchLog();
  }
}

// 清空日志内容
function clearLogContent() {
  logHtml.value = '';
  logTime.value = null;
}

// 获取日志内容
async function fetchLog() {
  if (!currentThreadId.value) {
    logHtml.value = '<span style="color: #999;">没有可用的日志</span>';
    return;
  }

  loading.value = true;
  try {
    const response = await getLogData({
      threadId: currentThreadId.value,
      start: 0,
    });

    // 正确解析返回的数据结构
    if (response) {
      // 检查response的结构
      const data = response.data || response;

      // 更新日志时间
      if (data.logTime) {
        logTime.value = data.logTime;
      }

      // 全量替换HTML内容（API每次返回的是全量日志）
      if (data.html) {
        logHtml.value = data.html;

        // 滚动到底部
        nextTick(() => {
          if (logContentRef.value) {
            logContentRef.value.scrollTop = logContentRef.value.scrollHeight;
          }
        });
      }
    }
  } catch {
    logHtml.value = '<span style="color: red;">加载日志失败</span>';
  } finally {
    loading.value = false;
  }
}

// 切换日志标签
function handleTabChange(key: string) {
  currentLogKey.value = key;
  const log = availableLogs.value.find((l) => l.key === key);
  if (log) {
    currentThreadId.value = log.threadId;
    clearLogContent();
    fetchLog();
  }
}

// 开始自动刷新
function startAutoRefresh() {
  stopAutoRefresh();
  autoRefreshing.value = true;
  countdown.value = 5;

  // 启动倒计时
  countdownTimer.value = setInterval(() => {
    countdown.value--;
    if (countdown.value <= 0) {
      countdown.value = 5;
    }
  }, 1000);

  // 启动自动刷新
  refreshInterval.value = setInterval(() => {
    fetchLog();
  }, 5000);
}

// 停止自动刷新
function stopAutoRefresh() {
  autoRefreshing.value = false;
  if (refreshInterval.value) {
    clearInterval(refreshInterval.value);
    refreshInterval.value = null;
  }
  if (countdownTimer.value) {
    clearInterval(countdownTimer.value);
    countdownTimer.value = null;
  }
}

// 手动刷新
function handleRefresh() {
  fetchLog();
}

// 格式化时间显示
function formatLogTime(timestamp: string) {
  const date = new Date(timestamp);
  const now = new Date();

  if (date.toDateString() === now.toDateString()) {
    return date.toLocaleTimeString('zh-CN', {
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
    });
  }

  const yesterday = new Date(now);
  yesterday.setDate(yesterday.getDate() - 1);
  if (date.toDateString() === yesterday.toDateString()) {
    return `昨天 ${date.toLocaleTimeString('zh-CN', {
      hour: '2-digit',
      minute: '2-digit',
    })}`;
  }

  return date.toLocaleString('zh-CN', {
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
  });
}

onUnmounted(() => {
  stopAutoRefresh();
});
</script>

<template>
  <Modal title="日志查看" class="w-[900px]">
    <div class="log-dialog-content">
      <!-- 工具栏 -->
      <div class="log-toolbar">
        <div class="toolbar-left">
          <a-button-group>
            <a-button
              v-if="autoRefreshing"
              type="default"
              danger
              size="small"
              @click="stopAutoRefresh"
            >
              停止刷新
            </a-button>
            <a-button
              v-else
              type="primary"
              size="small"
              @click="startAutoRefresh"
            >
              <template #icon><ReloadOutlined /></template>
              自动刷新
            </a-button>
            <a-button size="small" @click="handleRefresh" :loading="loading">
              手动刷新
            </a-button>
          </a-button-group>
          <span v-if="autoRefreshing" class="refresh-status">
            <span class="refresh-dot"></span>
            <span class="refresh-text">{{ countdown }}秒后刷新</span>
          </span>
        </div>
      </div>

      <!-- 日志标签页 -->
      <template v-if="availableLogs.length > 0">
        <Tabs
          v-model:active-key="currentLogKey"
          type="card"
          size="small"
          @change="handleTabChange"
        >
          <TabPane v-for="log in availableLogs" :key="log.key">
            <template #tab>
              <span>
                {{ log.displayName }}
                <span class="ml-1 text-xs text-gray-400">
                  ({{ formatLogTime(log.timestamp) }})
                </span>
              </span>
            </template>
          </TabPane>
        </Tabs>

        <!-- 日志内容 -->
        <div
          ref="logContentRef"
          class="log-content"
          v-html="
            logHtml || '<span style=\'color: #999;\'>等待日志数据...</span>'
          "
        ></div>
      </template>

      <Empty v-else description="没有找到任何操作记录" />
    </div>

    <template #footer>
      <Button type="primary" @click="modalApi.close()">关闭</Button>
    </template>
  </Modal>
</template>

<style scoped>
@keyframes pulse {
  0% {
    box-shadow: 0 0 0 0 rgb(22 119 255 / 40%);
  }

  70% {
    box-shadow: 0 0 0 5px rgb(22 119 255 / 0%);
  }

  100% {
    box-shadow: 0 0 0 0 rgb(22 119 255 / 0%);
  }
}

@keyframes blink {
  0%,
  100% {
    opacity: 1;
  }

  50% {
    opacity: 0.3;
  }
}

.log-dialog-content {
  padding: 16px;
}

.log-toolbar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 12px;
}

.toolbar-left {
  display: flex;
  gap: 12px;
  align-items: center;
}

.refresh-status {
  display: flex;
  gap: 6px;
  align-items: center;
  padding: 4px 10px;
  background-color: rgb(22 119 255 / 10%);
  border: 1px solid rgb(22 119 255 / 30%);
  border-radius: 4px;
  animation: pulse 1.5s infinite;
}

.refresh-dot {
  width: 8px;
  height: 8px;
  background-color: #52c41a;
  border-radius: 50%;
  animation: blink 1s infinite;
}

.refresh-text {
  font-size: 12px;
  font-weight: 500;
  color: #1677ff;
}

.log-content {
  height: 480px;
  padding: 16px;
  overflow-y: auto;
  font-family: Consolas, Monaco, 'Courier New', monospace;
  font-size: 13px;
  line-height: 1.6;
  color: #333;
  background-color: #f8f9fa;
  border: 1px solid #dcdfe6;
  border-radius: 8px;
  transition: all 0.3s ease;
}

/* 暗黑模式适配 - 使用 :global 确保能够匹配 html.dark 或 [data-theme='dark'] */
:global(.dark) .log-content {
  color: #e0e0e0;
  background-color: #141414;
  border-color: #303030;
}

.log-content :deep(span[style*='color:blue']) {
  font-weight: 500;
  color: #1890ff !important;
}

:global(.dark) .log-content :deep(span[style*='color:blue']) {
  color: #3a96ff !important;
}

.log-content :deep(span[style*='color:red']) {
  font-weight: 500;
  color: #ff4d4f !important;
}

.log-content :deep(span[style*='color:green']) {
  font-weight: 500;
  color: #52c41a !important;
}

.log-content :deep(br) {
  display: block;
  margin: 4px 0;
}
</style>
