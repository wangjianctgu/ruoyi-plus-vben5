<script setup lang="ts">
import type { VbenFormProps } from '@vben/common-ui';

import type { VxeGridProps } from '#/adapter/vxe-table';

import { onMounted, ref } from 'vue';
import { useRoute } from 'vue-router';

import { Page } from '@vben/common-ui';

import { message, Modal } from 'ant-design-vue';

import { useVbenVxeGrid } from '#/adapter/vxe-table';
import { delLogger, exportLogger, listLogger } from '#/api/owl/logger';
import {
  delJobLogger,
  exportJobLogger,
  listJobLogger,
} from '#/api/owl/owlJobLogger';
import { commonDownloadExcel } from '#/utils/file/download';

import { columns as jobLoggerColumns, querySchema } from './data';
import { columns as loggerColumns } from './logger-data';

const errorDialogVisible = ref(false);
const errorDetailContent = ref('');
const route = useRoute();

// 存储选中的 jobId 和 dataDate
const selectedJobId = ref('');
const selectedDataDate = ref('');

const lastJobId = ref('');
const lastDataDate = ref('');

const formOptions: VbenFormProps = {
  commonConfig: {
    labelWidth: 80,
    componentProps: {
      allowClear: true,
    },
  },
  schema: querySchema(),
  wrapperClass: 'grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4',
};

// Logger 表格配置
const loggerGridOptions: VxeGridProps = {
  checkboxConfig: {
    highlight: true,
    reserve: true,
  },
  columns: loggerColumns,
  height: 'auto',
  keepSource: true,
  pagerConfig: {},
  proxyConfig: {
    ajax: {
      query: async ({ page }, formValues = {}) => {
        return await listLogger({
          pageNum: page.currentPage,
          pageSize: page.pageSize,
          ...formValues,
        });
      },
    },
  },
  rowConfig: {
    keyField: 'logicId',
    isCurrent: true,
  },
  id: 'owl-logger-index',
};

// JobLogger 表格配置
const jobLoggerGridOptions: VxeGridProps = {
  checkboxConfig: {
    highlight: true,
    reserve: true,
  },
  columns: jobLoggerColumns,
  height: 'auto',
  keepSource: true,
  pagerConfig: {},
  proxyConfig: {
    ajax: {
      query: async ({ page }, formValues = {}) => {
        const params: any = {
          pageNum: page.currentPage,
          pageSize: page.pageSize,
          taskRunType: '2,3',
          ...formValues,
        };
        if (selectedJobId.value) {
          params.jobId = selectedJobId.value;
        }
        if (selectedDataDate.value) {
          params.dataDate = selectedDataDate.value;
        }
        return await listJobLogger(params);
      },
    },
  },
  rowConfig: {
    keyField: 'logicId',
  },
  id: 'owl-job-logger-index',
};

const [LoggerTable, loggerTableApi] = useVbenVxeGrid({
  formOptions,
  gridOptions: loggerGridOptions,
  gridEvents: {
    cellClick: ({ row }) => {
      handleLoggerRowClick(row);
    },
  },
});

const [JobLoggerTable, jobLoggerTableApi] = useVbenVxeGrid({
  formOptions,
  gridOptions: jobLoggerGridOptions,
});

onMounted(async () => {
  const routeJobId = route.query.jobId;
  const jobId =
    typeof routeJobId === 'string'
      ? routeJobId
      : Array.isArray(routeJobId)
        ? routeJobId[0]
        : '';

  if (!jobId) {
    return;
  }

  selectedJobId.value = jobId;
  await loggerTableApi.formApi.setFieldValue('jobId', jobId);
  await jobLoggerTableApi.formApi.setFieldValue('jobId', jobId);
  await loggerTableApi.query();
  await jobLoggerTableApi.query();
});

// 处理 Logger 表格行点击事件
function handleLoggerRowClick(row: any) {
  // 点击 Logger 表格行时，根据 jobId 和 dataDate 过滤 JobLogger 表格
  if (!row) return;
  if (lastJobId.value === row.jobId && lastDataDate.value === row.dataDate) {
    return;
  }
  selectedJobId.value = row.jobId || '';
  selectedDataDate.value = row.dataDate || '';
  lastJobId.value = row.jobId;
  lastDataDate.value = row.dataDate;
  jobLoggerTableApi.query();
}

// 显示错误详情弹窗
function handleErrorMsg(errorInfo: string) {
  errorDetailContent.value = errorInfo || '暂无错误信息';
  errorDialogVisible.value = true;
}

// 复制错误详情
function copyErrorDetail() {
  if (errorDetailContent.value) {
    navigator.clipboard
      .writeText(errorDetailContent.value)
      .then(() => {
        message.success('错误详情已复制到剪贴板');
      })
      .catch(() => {
        const textarea = document.createElement('textarea');
        textarea.value = errorDetailContent.value;
        document.body.append(textarea);
        textarea.select();
        document.execCommand('copy');
        textarea.remove();
        message.success('错误详情已复制到剪贴板');
      });
  }
}

// Logger 删除
async function handleLoggerDelete() {
  const rows = loggerTableApi.grid.getCheckboxRecords();
  const ids = rows.map((row: any) => row.logicId);
  if (ids.length === 0) {
    return;
  }
  Modal.confirm({
    title: '提示',
    okType: 'danger',
    content: `确认删除选中的${ids.length}条流程日志记录吗？`,
    onOk: async () => {
      await delLogger(ids);
      await loggerTableApi.query();
    },
  });
}

// Logger 导出
function handleLoggerExport() {
  commonDownloadExcel(
    exportLogger,
    '流程日志',
    loggerTableApi.formApi.form.values,
  );
}

// JobLogger 删除
async function handleJobLoggerDelete() {
  const rows = jobLoggerTableApi.grid.getCheckboxRecords();
  const ids = rows.map((row: any) => row.logicId);
  if (ids.length === 0) {
    return;
  }
  Modal.confirm({
    title: '提示',
    okType: 'danger',
    content: `确认删除选中的${ids.length}条流程任务日志记录吗？`,
    onOk: async () => {
      await delJobLogger(ids);
      await jobLoggerTableApi.query();
    },
  });
}

// JobLogger 导出
function handleJobLoggerExport() {
  commonDownloadExcel(
    exportJobLogger,
    '流程任务日志',
    jobLoggerTableApi.formApi.form.values,
  );
}
</script>

<template>
  <Page
    :auto-content-height="true"
    content-class="flex flex-col lg:flex-row gap-4"
  >
    <!-- 左侧流程日志表格 -->
    <LoggerTable id="owl-logger-index" class="flex-1 overflow-hidden">
      <template #toolbar-tools>
        <Space>
          <a-button danger @click="handleLoggerDelete">删除</a-button>
          <a-button @click="handleLoggerExport">导出</a-button>
        </Space>
      </template>
      <template #action="{ row }">
        <Popconfirm
          title="确定删除吗？"
          @confirm="
            delLogger([row.logicId]);
            loggerTableApi.query();
          "
        >
          <a-button danger type="link" @click.stop="">删除</a-button>
        </Popconfirm>
      </template>
    </LoggerTable>

    <!-- 右侧流程任务日志表格 -->
    <JobLoggerTable class="flex-1 overflow-hidden">
      <template #toolbar-tools>
        <Space>
          <a-button danger @click="handleJobLoggerDelete">删除</a-button>
          <a-button @click="handleJobLoggerExport">导出</a-button>
        </Space>
      </template>
      <template #errorMsg="{ row }">
        <a-button
          v-if="row.errorMsg"
          type="link"
          @click.stop="handleErrorMsg(row.errorMsg)"
        >
          错误详情
        </a-button>
      </template>
      <template #errorStackInfo="{ row }">
        <a-button
          v-if="row.errorStackInfo"
          type="link"
          @click.stop="handleErrorMsg(row.errorStackInfo)"
        >
          错误详情
        </a-button>
      </template>
      <template #action="{ row }">
        <Popconfirm
          title="确定删除吗？"
          @confirm="
            delJobLogger([row.taskId]);
            jobLoggerTableApi.query();
          "
        >
          <a-button danger type="link" @click.stop="">删除</a-button>
        </Popconfirm>
      </template>
    </JobLoggerTable>

    <!-- 错误详情弹出框 -->
    <Modal
      v-model:open="errorDialogVisible"
      title="错误详情"
      width="70%"
      :footer="null"
    >
      <div class="error-detail-container">
        <a-textarea
          v-model:value="errorDetailContent"
          :rows="20"
          readonly
          placeholder="暂无错误信息"
          class="error-detail-textarea"
        />
      </div>
      <div class="modal-footer">
        <Space>
          <a-button type="primary" @click="copyErrorDetail">复制</a-button>
          <a-button @click="errorDialogVisible = false">关闭</a-button>
        </Space>
      </div>
    </Modal>
  </Page>
</template>

<style scoped>
.error-detail-container {
  max-height: 500px;
  overflow-y: auto;
}

.error-detail-textarea {
  font-family: 'Courier New', monospace;
  font-size: 12px;
  line-height: 1.4;
}

.modal-footer {
  margin-top: 16px;
  text-align: right;
}
</style>

<style lang="scss">
div#owl-logger-index {
  .vxe-body--row {
    &.row--current {
      // 选中行bold
      @apply font-semibold;
    }
  }
}
</style>
