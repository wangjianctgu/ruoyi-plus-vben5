<script setup lang="ts">
import type { VxeGridProps } from '#/adapter/vxe-table';
import type { TaskLogger } from '#/api/owl/taskLogger/model';

import { computed, ref } from 'vue';

import { getVxePopupContainer } from '@vben/utils';

import { Button, message, Modal, Popconfirm, Space, Switch } from 'ant-design-vue';

import { useVbenVxeGrid, vxeCheckboxChecked } from '#/adapter/vxe-table';
import { delTaskLogger } from '#/api/owl/taskLogger';

interface Props {
  queryParams: Record<string, any>;
  autoRefresh: boolean;
  getTaskLoggerList: () => Promise<any>;
}

const props = defineProps<Props>();
const emit = defineEmits<{
  'update:queryParams': [value: Record<string, any>];
  'update:autoRefresh': [value: boolean];
  'refreshChange': [value: boolean];
}>();

const queryParams = computed({
  get: () => props.queryParams,
  set: (value) => emit('update:queryParams', value),
});

const autoRefresh = computed({
  get: () => props.autoRefresh,
  set: (value) => emit('update:autoRefresh', value),
});

const formOptions = {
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
};

const gridOptions: VxeGridProps = {
  checkboxConfig: {
    highlight: true,
    reserve: true,
  },
  columns: [
    { type: 'checkbox', width: 60 },
    {
      title: '任务编号',
      field: 'taskId',
      width: 180,
      showOverflow: 'tooltip',
    },
    {
      title: '数据日期',
      field: 'dataDate',
      width: 150,
      showOverflow: 'tooltip',
    },
    {
      title: '运行状态',
      field: 'runStatus',
      width: 120,
      showOverflow: 'tooltip',
    },
    {
      title: '运行时间',
      field: 'beginTime',
      width: 180,
      showOverflow: 'tooltip',
    },
    {
      title: '结束时间',
      field: 'endTime',
      width: 180,
      showOverflow: 'tooltip',
    },
    {
      title: '错误信息',
      field: 'errorMsg',
      width: 220,
      showOverflow: 'tooltip',
    },
    {
      title: '错误详情',
      field: 'errorStackInfo',
      width: 120,
      showOverflow: 'tooltip',
      slots: { default: 'errorStackInfo' },
    },
  ],
  height: 500,
  keepSource: true,
  pagerConfig: {},
  proxyConfig: {
    ajax: {
      query: async ({ page }) => {
        queryParams.value.pageNum = page.currentPage;
        queryParams.value.pageSize = page.pageSize;
        const result = await props.getTaskLoggerList();
        return {
          rows: result.rows || [],
          total: result.total || 0,
        };
      },
    },
  },
  rowConfig: {
    keyField: 'jobId',
    isCurrent: true,
  },
  id: 'owl-taskRun-task-logger-list',
};

const [BasicTable, tableApi] = useVbenVxeGrid({
  formOptions,
  gridOptions,
});

// 暴露 tableApi 给父组件
defineExpose({
  tableApi,
});

function handleSearch() {
  queryParams.value.pageNum = 1;
  tableApi.query();
}

function handleReset() {
  tableApi.formApi.resetForm();
  handleSearch();
}

async function handleDelete(row: TaskLogger) {
  await delTaskLogger([row.jobId!]);
  message.success('删除成功');
  await tableApi.query();
}

function handleMultiDelete() {
  const rows = tableApi.grid.getCheckboxRecords();
  const ids = rows
    .map((row: TaskLogger) => row.jobId)
    .filter((id): id is string => id !== undefined);

  Modal.confirm({
    title: '提示',
    okType: 'danger',
    content: `确认删除选中的${ids.length}条记录吗？`,
    onOk: async () => {
      await delTaskLogger(ids);
      message.success('删除成功');
      await tableApi.query();
    },
  });
}

function handleErrorMsg(errorInfo: string) {
  Modal.info({
    title: '错误信息',
    content: errorInfo,
    width: '50%',
  });
}

function onAutoRefreshChange(value: boolean) {
  emit('refreshChange', value);
}
</script>

<template>
  <div id="task-run-task-logger-list">
    <BasicTable table-title="任务执行日志">
      <template #toolbar-tools>
        <Space>
          <Button
            :disabled="!vxeCheckboxChecked(tableApi)"
            danger
            @click="handleMultiDelete"
          >
            删除
          </Button>
          <Switch
            v-model:checked="autoRefresh"
            checked-children="自动刷新"
            un-checked-children="关闭刷新"
            @change="onAutoRefreshChange"
          />
        </Space>
      </template>
      <template #errorStackInfo="{ row }">
        <Button
          v-if="row.errorStackInfo"
          type="link"
          size="small"
          @click="handleErrorMsg(row.errorStackInfo)"
        >
          错误详情
        </Button>
      </template>
    </BasicTable>
  </div>
</template>

<style lang="scss">
#task-run-task-logger-list {
  .vxe-body--row {
    &.row--current {
      // 选中行bold
      @apply font-semibold;
    }
  }
}
</style>