<script setup lang="ts">
import type { VbenFormProps } from '@vben/common-ui';

import type { VxeGridProps } from '#/adapter/vxe-table';
import type { BatchInfo } from '#/api/beehive/batchInfo/model';

import { onMounted, ref } from 'vue';
import { useRoute } from 'vue-router';

import { Page, useVbenModal } from '@vben/common-ui';

import {
  CheckCircleFilled,
  LoadingOutlined,
  MonitorOutlined,
  PauseCircleFilled,
  StopOutlined,
} from '@ant-design/icons-vue';
import { Alert, message, Modal, Tooltip } from 'ant-design-vue';

import { useVbenVxeGrid } from '#/adapter/vxe-table';
import {
  getBatchDetailsData,
  listBatchInfo,
  stopBatch,
} from '#/api/beehive/batchInfo';
import { getSsIdFromPath } from '#/utils/ssid';

import { columns, querySchema } from './data';
import BatchErrorModal from './modals/batch-error-modal.vue';
import MonitorModal from './modals/monitor-modal.vue';

const ssId = getSsIdFromPath();
const route = useRoute();
const showTip = ref(true);

const [ErrorModal, errorModalApi] = useVbenModal({
  connectedComponent: BatchErrorModal,
});

const [MonitorModalInstance, monitorModalApi] = useVbenModal({
  connectedComponent: MonitorModal,
});

const formOptions: VbenFormProps = {
  schema: querySchema(),
  commonConfig: {
    labelWidth: 80,
    componentProps: {
      allowClear: true,
    },
  },
  wrapperClass: 'grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4',
};

const gridOptions: VxeGridProps = {
  columns,
  // 必须指定 id 否则某些功能可能异常
  id: 'beehive-batch-info',
  height: 'auto',
  rowConfig: {
    keyField: 'batchId',
    className: ({ row }) => (row.runFlag === '0' ? 'row-running' : ''),
  },
  proxyConfig: {
    ajax: {
      query: async ({ page }, formValues = {}) => {
        const params: BatchInfo.QueryParams = {
          start: (page.currentPage - 1) * page.pageSize,
          limit: page.pageSize,
          ssId,
          ...formValues,
        };
        const response = await listBatchInfo(params);
        return {
          rows: response.batchInfos || [],
          total: response.total || 0,
        };
      },
    },
  },
  pagerConfig: {
    pageSize: 100,
    pageSizes: [100, 200, 500, 1000],
  },
};

const [Grid, gridApi] = useVbenVxeGrid({
  formOptions,
  gridOptions,
});

onMounted(async () => {
  const taskTemplateQuery = route.query.taskTemplateId;
  const dataDateQuery = route.query.dataDate;
  const taskTemplateId = Array.isArray(taskTemplateQuery)
    ? taskTemplateQuery[0]
    : taskTemplateQuery;
  const dataDate = Array.isArray(dataDateQuery)
    ? dataDateQuery[0]
    : dataDateQuery;
  const initialFormValues: { dataDate?: string; taskTemplateId?: string } = {};

  if (taskTemplateId) {
    initialFormValues.taskTemplateId = taskTemplateId;
  }

  if (dataDate) {
    initialFormValues.dataDate = dataDate;
  }

  if (Object.keys(initialFormValues).length === 0) {
    return;
  }

  await gridApi.formApi.setValues(initialFormValues);
  const formValues = await gridApi.formApi.getValues();
  await gridApi.reload(formValues);
});

/**
 * 点击出错操作数查看详情
 */
function handleErrorOperatesClick(row: BatchInfo.BatchRecord) {
  // 从 HTML 字符串中提取数字，适配可能不规范的标签格式 (如 >1</p>)
  const match = row.errorOperates.match(/>(\d+)/);
  const errorCount = match ? Number.parseInt(match[1]!, 10) : 0;

  if (errorCount > 0) {
    errorModalApi.setData({ batchId: row.batchId });
    errorModalApi.open();
  } else {
    message.info('没有出错的操作');
  }
}

/**
 * 监控
 */
async function handleMonitor(row: BatchInfo.BatchRecord) {
  if (row.runFlag !== '0' && row.runFlag !== '3') {
    message.warning('只能监控正在运行的批处理');
    return;
  }

  monitorModalApi.setData({ loading: true, rawData: [] });
  monitorModalApi.open();

  try {
    const data = await getBatchDetailsData(row.batchId);
    monitorModalApi.setData({ loading: false, rawData: data });
  } catch {
    message.error('获取监控详情失败');
    monitorModalApi.close();
  }
}

/**
 * 停止
 */
async function handleStop(row: BatchInfo.BatchRecord) {
  if (row.runFlag !== '0') return;

  Modal.confirm({
    title: '停止确认',
    content: `确认停止批处理任务 "${row.batchId}" 吗？`,
    onOk: async () => {
      await stopBatch(row.batchId);
      message.success('已发送停止指令');
      gridApi.reload();
    },
  });
}

/**
 * 获取状态图标
 */
function getStatusIcon(runFlag: string) {
  switch (runFlag) {
    case '0': {
      return LoadingOutlined;
    }
    case '1': {
      return CheckCircleFilled;
    }
    case '2': {
      return StopOutlined;
    }
    case '3': {
      return PauseCircleFilled;
    }
    default: {
      return null;
    }
  }
}

/**
 * 获取状态颜色
 */
function getStatusColor(runFlag: string) {
  switch (runFlag) {
    case '0': {
      return '#ff4d4f';
    } // 正在执行
    case '1': {
      return '#52c41a';
    } // 完成
    case '2': {
      return '#1890ff';
    } // 已停止
    case '3': {
      return '#faad14';
    } // 正在停止
    default: {
      return '';
    }
  }
}
</script>

<template>
  <Page auto-content-height>
    <Grid>
      <template #header>
        <Alert
          v-if="showTip"
          type="info"
          closable
          class="mb-4"
          @close="showTip = false"
        >
          <template #message>
            <span>
              总操作数会排除
              <span class="font-bold text-red-500">不在填报状态</span>
              的报表
            </span>
          </template>
        </Alert>
        <div class="mb-4 flex justify-end gap-4 text-sm text-gray-500">
          <span class="flex items-center gap-1">
            <CheckCircleFilled class="text-green-500" /> 批处理完成
          </span>
          <span class="flex items-center gap-1">
            <LoadingOutlined class="text-red-500" /> 正在执行
          </span>
          <span class="flex items-center gap-1">
            <PauseCircleFilled class="text-orange-500" /> 正在停止
          </span>
          <span class="flex items-center gap-1">
            <StopOutlined class="text-blue-500" /> 已经停止
          </span>
        </div>
      </template>

      <template #errorOperates="{ row }">
        <!-- eslint-disable-next-line vue/no-v-html -->
        <div
          class="flex min-h-[40px] cursor-pointer items-center justify-center"
          @click="handleErrorOperatesClick(row)"
          v-html="row.errorOperates"
        ></div>
      </template>

      <template #monitor="{ row }">
        <Tooltip title="详情监控">
          <a-button type="link" @click="handleMonitor(row)">
            <template #icon><MonitorOutlined /></template>
          </a-button>
        </Tooltip>
      </template>

      <template #status="{ row }">
        <component
          :is="getStatusIcon(row.runFlag)"
          v-if="getStatusIcon(row.runFlag)"
          :style="{
            color: getStatusColor(row.runFlag),
            fontSize: '18px',
            cursor: row.runFlag === '0' ? 'pointer' : 'default',
          }"
          @click="handleStop(row)"
        />
      </template>
    </Grid>

    <ErrorModal />
    <MonitorModalInstance />
  </Page>
</template>

<style scoped>
:deep(.row-running) {
  background-color: #fff7e6 !important;
}

:deep(.vxe-body--row.row-running:hover) {
  background-color: #ffe7ba !important;
}
</style>
