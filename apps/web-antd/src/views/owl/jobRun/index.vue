<script setup lang="ts">
import type { VxeGridProps } from '#/adapter/vxe-table';
import type { JobOnlyRun } from '#/api/owl/job/model';
import type { JobLogger } from '#/api/owl/owlJobLogger/model';

import { onBeforeUnmount, ref } from 'vue';

import { Page } from '@vben/common-ui';

import {
  DatePicker,
  message,
  Modal,
  Select,
  Space,
  Switch,
} from 'ant-design-vue';
import dayjs from 'dayjs';

import { useVbenVxeGrid } from '#/adapter/vxe-table';
import { jobOnlyRun } from '#/api/owl/jobOnlyRun';
import { jobRun } from '#/api/owl/jobRun';
import { listJobLogger } from '#/api/owl/owlJobLogger';

import { columns as jobColumns } from './job-data';
import { columns as loggerColumns } from './logger-data';

const RangePicker = DatePicker.RangePicker;

// 频度选项
const freqList = [
  { key: 'D', value: '日' },
  { key: 'M', value: '月' },
  { key: 'Q', value: '季' },
  { key: 'Y', value: '年' },
];

// 流程补跑参数
const runJob = ref({
  freq: 'D',
  dataDate: [dayjs().format('YYYY-MM-DD'), dayjs().format('YYYY-MM-DD')],
});

// 自动刷新
const autoRefresh = ref(true);
let autoQueryInterval: null | ReturnType<typeof setInterval> = null;

// 显示搜索条件
const showSearch = ref(true);

// 流程列表相关
const loading = ref(false);
const jobList = ref<JobOnlyRun[]>([]);
const total = ref(0);
const selectedJobId = ref<string>('');
const selectedRowKeys = ref<string[]>([]);

// 流程查询参数
const queryParams = ref({
  pageNum: 1,
  pageSize: 10,
  jobId: undefined,
  jobName: undefined,
});

// 日志查询参数
const jobLoggerQueryParams = ref({
  pageNum: 1,
  pageSize: 10,
  taskRunType: 1,
  runStatus: undefined,
  beginTime: undefined,
  jobId: undefined,
});

// 错误详情弹窗
const errorModalVisible = ref(false);
const errorInfo = ref('');

// 存储选中的 jobId（用于防止重复点击）
const lastJobId = ref('');

// Job 表格配置
const jobGridOptions: VxeGridProps = {
  checkboxConfig: {
    highlight: true,
    reserve: true,
    trigger: 'row',
  },
  columns: jobColumns,
  height: 500,
  keepSource: true,
  pagerConfig: {},
  proxyConfig: {
    ajax: {
      query: async ({ page }, formValues = {}) => {
        return await jobOnlyRun({
          pageNum: page.currentPage,
          pageSize: page.pageSize,
          ...queryParams.value,
          ...formValues,
        });
      },
    },
  },
  rowConfig: {
    keyField: 'jobId',
    isCurrent: true,
  },
  id: 'owl-jobRun-job-index',
};

// Logger 表格配置
const loggerGridOptions: VxeGridProps = {
  checkboxConfig: {
    highlight: true,
    reserve: true,
  },
  columns: loggerColumns,
  height: 500,
  keepSource: true,
  pagerConfig: {},
  proxyConfig: {
    ajax: {
      query: async ({ page }, formValues = {}) => {
        const params: any = {
          pageNum: page.currentPage,
          pageSize: page.pageSize,
          taskRunType: '1',
          ...jobLoggerQueryParams.value,
          ...formValues,
        };
        if (selectedJobId.value) {
          params.jobId = selectedJobId.value;
        }
        return await listJobLogger(params);
      },
    },
  },
  rowConfig: {
    keyField: 'logicId',
    isCurrent: true,
  },
  id: 'owl-jobRun-logger-index',
};

const [JobTable, jobTableApi] = useVbenVxeGrid({
  formOptions: {
    commonConfig: {
      labelWidth: 80,
      componentProps: {
        allowClear: true,
      },
    },
    schema: [
      {
        component: 'Input',
        fieldName: 'jobId',
        label: '流程编号',
      },
      {
        component: 'Input',
        fieldName: 'jobName',
        label: '流程名称',
      },
    ],
    wrapperClass: 'grid-cols-1 md:grid-cols-2 lg:grid-cols-3',
  },
  gridOptions: jobGridOptions,
  gridEvents: {
    cellClick: ({ row }) => {
      handleJobRowClick(row);
    },
  },
});

const [LoggerTable, loggerTableApi] = useVbenVxeGrid({
  formOptions: {
    commonConfig: {
      labelWidth: 110,
      componentProps: {
        allowClear: true,
      },
    },
    schema: [
      {
        component: 'DatePicker',
        fieldName: 'beginTime',
        label: '运行时间',
        componentProps: {
          showTime: true,
          format: 'YYYY-MM-DD HH:mm:ss',
          valueFormat: 'YYYY-MM-DD HH:mm:ss',
        },
      },
    ],
    wrapperClass: 'grid-cols-1 md:grid-cols-2 lg:grid-cols-3',
  },
  gridOptions: loggerGridOptions,
});

// 处理 Job 表格行点击事件
function handleJobRowClick(row: JobOnlyRun) {
  if (lastJobId.value === row.jobId) {
    return;
  }
  selectedJobId.value = row.jobId || '';
  lastJobId.value = row.jobId;
  selectedRowKeys.value = [row.jobId!];
  loggerTableApi.query();
}

// 自动刷新控制
function autoRefreshChange(checked: boolean) {
  autoRefresh.value = checked;
  if (checked) {
    startAutoQuery();
  } else {
    stopAutoQuery();
  }
}

function startAutoQuery(data?: any) {
  stopAutoQuery();
  autoQueryInterval = setInterval(() => {
    autoGetJobLoggerList(data);
  }, 1000);
}

async function autoGetJobLoggerList(data?: any) {
  await loggerTableApi.query();

  // 判断是否存在任务状态不为running的记录，如果有则停止自动刷新
  if (data && data.workId && data.endDataDate) {
    const response = await listJobLogger({
      pageNum: 1,
      pageSize: 100,
      jobId: data.workId,
      taskRunType: '1',
    });
    const nonRunningTasks = response.rows.filter(
      (task: JobLogger) =>
        (task.jobId === data.workId &&
          task.taskId === data.taskId &&
          task.dataDate === data.endDataDate &&
          task.runStatus === 'success') ||
        task.runStatus === 'fail',
    );

    if (nonRunningTasks.length > 0) {
      stopAutoQuery();
      await loggerTableApi.query();
      autoRefresh.value = false;
      message.success('任务已结束');
    }
  }
}

function stopAutoQuery() {
  if (autoQueryInterval) {
    clearInterval(autoQueryInterval);
    autoQueryInterval = null;
  }
}

// 补跑操作
function handleRun() {
  if (!selectedJobId.value) {
    message.error('请选择需要补跑的流程');
    return;
  }

  const data = {
    workId: selectedJobId.value,
    freq: runJob.value.freq,
    startDataDate: runJob.value.dataDate[0],
    endDataDate: runJob.value.dataDate[1],
  };

  jobRun(data).then(() => {
    message.success('开始补跑');
    startAutoQuery(data);
    autoRefresh.value = true;
  });
}

// 显示错误详情弹窗
function handleErrorMsg(error: string) {
  errorInfo.value = error;
  errorModalVisible.value = true;
}

onBeforeUnmount(() => {
  stopAutoQuery();
});
</script>

<template>
  <Page auto-content-height>
    <!-- 上方搜索和运行区域 -->
    <div class="mb-4 rounded bg-white p-4">
      <div class="mb-4">
        <Space>
          <span>频度：</span>
          <Select
            v-model:value="runJob.freq"
            placeholder="请选择频度"
            style="width: 120px"
          >
            <Select.Option
              v-for="item in freqList"
              :key="item.key"
              :value="item.key"
            >
              {{ item.value }}
            </Select.Option>
          </Select>
          <span class="ml-4">数据日期：</span>
          <RangePicker
            v-model:value="runJob.dataDate"
            format="YYYY-MM-DD"
            value-format="YYYY-MM-DD"
          />
          <a-button type="primary" @click="handleRun">补跑</a-button>
        </Space>
      </div>
    </div>

    <!-- 下方两个表格 -->
    <div class="flex flex-col gap-4 lg:flex-row">
      <JobTable id="owl-jobRun-job-index" class="flex-1 overflow-hidden" />
      <LoggerTable id="owl-jobRun-logger-index" class="flex-1 overflow-hidden">
        <template #toolbar-tools>
          <Space>
            <Switch
              v-model:checked="autoRefresh"
              checked-children="自动刷新"
              un-checked-children="关闭刷新"
              @change="autoRefreshChange"
            />
          </Space>
        </template>
        <template #errorStackInfo="{ row }">
          <a-button
            v-if="row.errorStackInfo"
            type="link"
            size="small"
            @click="handleErrorMsg(row.errorStackInfo)"
          >
            错误详情
          </a-button>
        </template>
      </LoggerTable>
    </div>

    <!-- 错误详情弹窗 -->
    <Modal
      v-model:open="errorModalVisible"
      title="错误信息"
      width="50%"
      :footer="null"
    >
      <p>{{ errorInfo }}</p>
    </Modal>
  </Page>
</template>

<style scoped lang="scss">
div#owl-jobRun-job-index {
  .vxe-body--row {
    &.row--current {
      // 选中行bold
      @apply font-semibold;
    }
  }
}

div#owl-jobRun-logger-index {
  .vxe-body--row {
    &.row--current {
      // 选中行bold
      @apply font-semibold;
    }
  }
}
</style>
