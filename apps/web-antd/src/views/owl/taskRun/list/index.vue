<script setup lang="ts">
import type { VbenFormProps } from '@vben/common-ui';

import type { VxeGridProps } from '#/adapter/vxe-table';
import type { OwlTimedTask } from '#/api/owl/owlTimedTask/model';
import type { TaskLogger } from '#/api/owl/taskLogger/model';

import { computed, onUnmounted, ref } from 'vue';

import { Button, Card, DatePicker, Form, FormItem, message, Modal, RangePicker, Select } from 'ant-design-vue';

import { useVbenVxeGrid } from '#/adapter/vxe-table';
import { owlTimedTaskList } from '#/api/owl/owlTimedTask';
import { taskRun } from '#/api/owl/task';
import { listTaskLogger } from '#/api/owl/taskLogger';

import TaskList from './components/TaskList.vue';
import TaskLoggerList from './components/TaskLoggerList.vue';

const freqOptions = [
  { label: '日', value: 'D' },
  { label: '月', value: 'M' },
  { label: '季', value: 'Q' },
  { label: '年', value: 'Y' },
];

const runTask = ref({
  freq: 'D',
  dataDate: [getCurrentDate(), getCurrentDate()],
});

const selectedTaskId = ref<string>('');
const taskLoggerListRef = ref<InstanceType<typeof TaskLoggerList>>();
const autoRefresh = ref(true);
const autoQueryInterval = ref<ReturnType<typeof setInterval> | null>(null);

const taskLoggerQueryParams = ref<Record<string, any>>({
  pageNum: 1,
  pageSize: 10,
  taskRunType: 1,
  runStatus: undefined,
  beginTime: undefined,
  endTime: undefined,
  taskId: undefined,
});

function handleTaskSelectionChange(taskId: string) {
  selectedTaskId.value = taskId;
  taskLoggerQueryParams.value.taskId = taskId;
  // 调用 TaskLoggerList 的 query 方法刷新表格
  if (taskLoggerListRef.value) {
    taskLoggerListRef.value.tableApi.query();
  }
}

function getCurrentDate() {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, '0');
  const day = String(now.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

function handleRun() {
  if (!selectedTaskId.value) {
    message.error('请选择需要执行的任务');
    return;
  }

  const data = {
    workId: selectedTaskId.value,
    freq: runTask.value.freq,
    startDataDate: runTask.value.dataDate[0],
    endDataDate: runTask.value.dataDate[1],
  };

  taskRun(data).then(() => {
    message.success('开始执行');
    taskLoggerQueryParams.value.taskId = data.workId;
    startAutoQuery(data);
    autoRefresh.value = true;
  });
}

async function getTaskLoggerList() {
  return await listTaskLogger(taskLoggerQueryParams.value);
}

function startAutoQuery(data?: any) {
  stopAutoQuery();
  autoQueryInterval.value = setInterval(() => {
    autoGetTaskLoggerList(data);
  }, 1000);
}

function stopAutoQuery() {
  if (autoQueryInterval.value) {
    clearInterval(autoQueryInterval.value);
    autoQueryInterval.value = null;
  }
}

async function autoGetTaskLoggerList(data?: any) {
  const response = await listTaskLogger(taskLoggerQueryParams.value);

  if (data && data.workId && data.endDataDate) {
    const nonRunningTasks = response.rows.filter(
      (task: TaskLogger) =>
        task.taskId === data.workId &&
        task.dataDate === data.endDataDate &&
        task.runStatus !== 'running',
    );

    if (nonRunningTasks.length > 0) {
      // 在关闭自动刷新之前，先调用一次搜索
      stopAutoQuery();
      await getTaskLoggerList();
      // 刷新右侧表格显示最终数据
      if (taskLoggerListRef.value) {
        taskLoggerListRef.value.tableApi.query();
      }
      message.success('任务已结束');
      autoRefresh.value = false;
    }
  }
}

function autoRefreshChange(value: boolean) {
  if (value) {
    startAutoQuery();
  } else {
    stopAutoQuery();
  }
}

onUnmounted(() => {
  stopAutoQuery();
});
</script>

<template>
  <div class="task-run-container">
    <Card title="任务补跑" :bordered="false" class="mb-4">
      <Form layout="inline">
        <FormItem label="频度">
          <Select
            v-model:value="runTask.freq"
            placeholder="请选择频度"
            :options="freqOptions"
            style="width: 120px"
          />
        </FormItem>
        <FormItem label="数据日期">
          <RangePicker
            v-model:value="runTask.dataDate"
            format="YYYY-MM-DD"
            value-format="YYYY-MM-DD"
          />
        </FormItem>
        <FormItem>
          <Button type="primary" @click="handleRun">
            <template #icon>
              <span class="anticon">
                <svg viewBox="64 64 896 896" focusable="false" width="1em" height="1em" fill="currentColor" aria-hidden="true"><path d="M512 64C264.6 64 64 264.6 64 512s200.6 448 448 448 448-200.6 448-448S759.4 64 512 64zm0 820c-205.4 0-372-166.6-372-372s166.6-372 372-372 372 166.6 372 372-166.6 372-372 372zm-76.4-567.2c-4.4-6.1-11.4-9.6-18.9-9.6h-4.8c-13.3 0-24 10.7-24 24v256c0 13.3 10.7 24 24 24h4.8c7.5 0 14.5-3.5 18.9-9.6l153.6-212.8c6.6-9.2 6.6-21.6 0-30.8L435.6 316.8z"></path></svg>
              </span>
            </template>
            运行
          </Button>
        </FormItem>
      </Form>
    </Card>

    <div class="flex flex-col lg:flex-row gap-4">
      <div class="flex-1 overflow-hidden">
        <Card title="任务列表（单选）" :bordered="false">
          <TaskList @selection-change="handleTaskSelectionChange" />
        </Card>
      </div>

      <div class="flex-1 overflow-hidden">
        <Card title="任务执行日志" :bordered="false">
          <TaskLoggerList
            ref="taskLoggerListRef"
            v-model:query-params="taskLoggerQueryParams"
            v-model:auto-refresh="autoRefresh"
            @refresh-change="autoRefreshChange"
            :get-task-logger-list="getTaskLoggerList"
          />
        </Card>
      </div>
    </div>
  </div>
</template>

<style lang="scss" scoped>
.task-run-container {
  height: 100%;
  display: flex;
  flex-direction: column;
}
</style>