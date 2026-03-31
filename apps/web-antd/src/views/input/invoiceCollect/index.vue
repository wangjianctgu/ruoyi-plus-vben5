<script setup lang="ts">
import type { VbenFormProps } from '@vben/common-ui';

import type { VxeGridProps } from '#/adapter/vxe-table';
import type { CollectTaskVo } from '#/api/input/collectTask/model';

import { Page, useVbenDrawer, useVbenModal } from '@vben/common-ui';
import { getVxePopupContainer } from '@vben/utils';

import { Modal, Popconfirm, Space } from 'ant-design-vue';

import { useVbenVxeGrid } from '#/adapter/vxe-table';
import {
  collectTaskCancel,
  collectTaskList,
  collectTaskRetry,
} from '#/api/input/collectTask';

import CollectTaskDetailDrawer from './collect-task-detail-drawer.vue';
import CreateCollectTaskModal from './create-collect-task-modal.vue';
import { columns, querySchema } from './data';

const formOptions: VbenFormProps = {
  commonConfig: {
    labelWidth: 100,
    componentProps: {
      allowClear: true,
    },
  },
  schema: querySchema(),
  wrapperClass: 'grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4',
};

const gridOptions: VxeGridProps = {
  columns,
  height: 'auto',
  keepSource: true,
  pagerConfig: {},
  proxyConfig: {
    ajax: {
      query: async ({ page }, formValues = {}) => {
        return await collectTaskList({
          pageNum: page.currentPage,
          pageSize: page.pageSize,
          ...formValues,
        });
      },
    },
  },
  rowConfig: {
    keyField: 'taskNo',
  },
  id: 'input-collect-task-index',
};

const [BasicTable, tableApi] = useVbenVxeGrid({
  formOptions,
  gridOptions,
});

const [DetailDrawerInstance, detailDrawerApi] = useVbenDrawer({
  connectedComponent: CollectTaskDetailDrawer,
});

const [CreateModalInstance, createModalApi] = useVbenModal({
  connectedComponent: CreateCollectTaskModal,
});

function handleCreate() {
  createModalApi.open();
}

function handleDetail(row: CollectTaskVo) {
  detailDrawerApi.setData({ taskNo: row.taskNo });
  detailDrawerApi.open();
}

function handleRetry(row: CollectTaskVo) {
  Modal.confirm({
    title: '确认重试',
    content: `确认重试任务 ${row.taskNo} 吗？`,
    onOk: async () => {
      await collectTaskRetry(row.taskNo);
      await tableApi.query();
    },
  });
}

async function handleCancel(row: CollectTaskVo) {
  await collectTaskCancel(row.taskNo);
  await tableApi.query();
}
</script>

<template>
  <Page auto-content-height>
    <BasicTable table-title="发票归集任务">
      <template #toolbar-tools>
        <Space>
          <a-button
            type="primary"
            v-access:code="['input:collect:task:create']"
            @click="handleCreate"
          >
            创建归集任务
          </a-button>
        </Space>
      </template>
      <template #action="{ row }">
        <Space>
          <GhostButton
            v-access:code="['input:collect:task:query']"
            @click="handleDetail(row)"
          >
            详情
          </GhostButton>
          <GhostButton
            v-access:code="['input:collect:task:retry']"
            @click="handleRetry(row)"
          >
            重试
          </GhostButton>
          <Popconfirm
            :get-popup-container="getVxePopupContainer"
            placement="left"
            title="确认取消该任务？"
            @confirm="handleCancel(row)"
          >
            <GhostButton
              danger
              v-access:code="['input:collect:task:cancel']"
              @click.stop=""
            >
              取消
            </GhostButton>
          </Popconfirm>
        </Space>
      </template>
    </BasicTable>
    <DetailDrawerInstance />
    <CreateModalInstance @reload="tableApi.query()" />
  </Page>
</template>
