<script setup lang="ts">
import type { OwlTimedTask } from '#/api/owl/owlTimedTask/model';

import { ref } from 'vue';

import { Page, useVbenModal } from '@vben/common-ui';
import { getVxePopupContainer } from '@vben/utils';

import { Modal, Popconfirm, Space, Switch } from 'ant-design-vue';

import { useVbenVxeGrid, vxeCheckboxChecked } from '#/adapter/vxe-table';
import {
  delOwlTimedTask,
  exportOwlTimedTask,
  owlTimedTaskList,
  updateAutoRegFlag,
} from '#/api/owl/owlTimedTask';
import { commonDownloadExcel } from '#/utils/file/download';

import { columns, querySchema } from './data';
import launchModal from './launch-modal.vue';
import owlTimedTaskModal from './owlTimedTask-modal.vue';

const loading = ref(false);
const [BasicTable, tableApi] = useVbenVxeGrid({
  formOptions: {
    commonConfig: {
      componentProps: {
        allowClear: true,
      },
      labelWidth: 110,
    },
    schema: querySchema(),
    wrapperClass: 'grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4',
  },
  gridOptions: {
    checkboxConfig: {
      highlight: true,
      reserve: true,
    },
    columns,
    height: 'auto',
    keepSource: true,
    pagerConfig: {},
    proxyConfig: {
      ajax: {
        query: async ({ page }, formValues = {}) => {
          return await owlTimedTaskList({
            pageNum: page.currentPage,
            pageSize: page.pageSize,
            ...formValues,
          });
        },
      },
    },
    rowConfig: {
      keyField: 'taskId',
    },
    id: 'owl-owlTimedTask-index',
  },
});

const [OwlTimedTaskModal, modalApi] = useVbenModal({
  connectedComponent: owlTimedTaskModal,
});

const [LaunchModal, launchModalApi] = useVbenModal({
  connectedComponent: launchModal,
});

function handleAdd() {
  modalApi.setData({});
  modalApi.open();
}

function showDateDialog(row?: OwlTimedTask) {
  let workIds: string[] = [];
  if (row && row.taskId) {
    workIds = [row.taskId];
  } else {
    const rows = tableApi.grid.getCheckboxRecords();
    workIds = rows
      .map((r: OwlTimedTask) => r.taskId)
      .filter((id): id is string => id !== undefined);
  }

  if (workIds.length === 0) {
    Modal.warning({
      title: '提示',
      content: '请选择要启动的任务',
    });
    return;
  }

  launchModalApi.setData({ workIds });
  launchModalApi.open();
}

async function handleEdit(record: OwlTimedTask) {
  modalApi.setData({ id: record.taskId });
  modalApi.open();
}

async function handleDelete(row: OwlTimedTask) {
  await delOwlTimedTask([row.taskId!]);
  await tableApi.query();
}

function handleMultiDelete() {
  const rows = tableApi.grid.getCheckboxRecords();
  const ids = rows
    .map((row: OwlTimedTask) => row.taskId)
    .filter((id): id is string => id !== undefined);

  Modal.confirm({
    title: '提示',
    okType: 'danger',
    content: `确认删除选中的${ids.length}条记录吗？`,
    onOk: async () => {
      await delOwlTimedTask(ids);
      await tableApi.query();
    },
  });
}

function handleDownloadExcel() {
  commonDownloadExcel(
    exportOwlTimedTask,
    '定时任务管理',
    tableApi.formApi.form.values,
  );
}

async function handleAutoRegFlagChange(row: OwlTimedTask, checked: boolean) {
  try {
    loading.value = true;
    await updateAutoRegFlag({
      taskId: row.taskId,
      taskName: row.taskName,
      runFreq: row.runFreq,
      autoRegFlag: checked ? '1' : '0',
    });
    await tableApi.query();
  } finally {
    loading.value = false;
  }
}
</script>

<template>
  <Page auto-content-height>
    <BasicTable table-title="定时任务管理列表">
      <template #toolbar-tools>
        <Space>
          <a-button type="primary" @click="handleAdd">新增</a-button>
          <a-button
            :disabled="!vxeCheckboxChecked(tableApi)"
            @click="() => showDateDialog()"
          >
            启动
          </a-button>
          <a-button
            :disabled="!vxeCheckboxChecked(tableApi)"
            danger
            @click="handleMultiDelete"
          >
            删除
          </a-button>
          <a-button @click="handleDownloadExcel">导出</a-button>
        </Space>
      </template>
      <template #autoRegFlag="{ row }">
        <Switch
          :checked="row.autoRegFlag === '1'"
          :loading="loading"
          checked-children="已启动"
          un-checked-children="未启动"
          @change="(checked) => handleAutoRegFlagChange(row, checked)"
        />
      </template>
      <template #action="{ row }">
        <Space>
          <ghost-button @click="showDateDialog(row)">启动</ghost-button>
          <ghost-button @click="handleEdit(row)">修改</ghost-button>
          <Popconfirm
            :get-popup-container="getVxePopupContainer"
            placement="left"
            title="确认删除？"
            @confirm="handleDelete(row)"
          >
            <ghost-button danger @click.stop="">删除</ghost-button>
          </Popconfirm>
        </Space>
      </template>
    </BasicTable>
    <OwlTimedTaskModal @reload="tableApi.query()" />
    <LaunchModal @reload="tableApi.query()" />
  </Page>
</template>
