<script setup lang="ts">
import type { VxeGridProps } from '#/adapter/vxe-table';
import type { JobOnlyRun } from '#/api/owl/job/model';
import type { JobLogger } from '#/api/owl/owlJobLogger/model';

import { onBeforeUnmount, ref } from 'vue';

import { Page } from '@vben/common-ui';

import {
  Button,
  Card,
  DatePicker,
  Form,
  FormItem,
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
          style: {
            width: '380px',
          },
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
    <Card title="流程补跑" :bordered="false" class="mb-4">
      <Form layout="inline">
        <FormItem label="频度">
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
        </FormItem>
        <FormItem label="数据日期">
          <RangePicker
            v-model:value="runJob.dataDate"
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

    <!-- 下方两个表格 -->
    <div class="flex flex-col gap-4 lg:flex-row">
      <div class="flex-1 overflow-hidden">
        <Card title="流程列表（单选）" :bordered="false">
          <JobTable id="owl-jobRun-job-index" class="overflow-hidden" />
        </Card>
      </div>
      <div class="flex-1 overflow-hidden">
        <Card title="任务执行日志" :bordered="false">
          <LoggerTable id="owl-jobRun-logger-index" class="overflow-hidden">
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
        </Card>
      </div>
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
