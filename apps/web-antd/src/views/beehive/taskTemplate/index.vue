<script setup lang="ts">
import type { VbenFormProps } from '@vben/common-ui';

import type { VxeGridProps } from '#/adapter/vxe-table';
import type { TaskTemplate } from '#/api/beehive/taskTemplate/model';

import { useRouter } from 'vue-router';

import { Page, useVbenDrawer, useVbenModal } from '@vben/common-ui';
import { getVxePopupContainer } from '@vben/utils';

import {
  CloudUploadOutlined,
  ContainerOutlined,
  DeleteOutlined,
  DownloadOutlined,
  EditOutlined,
  OrderedListOutlined,
  PlusOutlined,
  UsergroupAddOutlined,
} from '@ant-design/icons-vue';
import { Modal, Popconfirm, Space } from 'ant-design-vue';

import { useVbenVxeGrid, vxeCheckboxChecked } from '#/adapter/vxe-table';
import {
  delTaskTemplate,
  exportTaskTemplate,
  listTaskTemplate,
} from '#/api/beehive/taskTemplate';
import { commonDownloadExcel } from '#/utils/file/download';
import { getSsIdFromPath } from '#/utils/ssid';

import { columns, querySchema } from './data';
import deployTaskModal from './deploy-task-modal.vue';
import reportOrderModal from './report-order-modal.vue';
import roleSettingModal from './role-setting-modal.vue';
import taskTemplateDrawer from './task-template-drawer.vue';

const router = useRouter();

const formOptions: VbenFormProps = {
  schema: querySchema(),
  commonConfig: {
    labelWidth: 100,
    componentProps: {
      allowClear: true,
    },
  },
  wrapperClass: 'grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4',
};

const gridOptions: VxeGridProps = {
  checkboxConfig: {
    highlight: true,
    reserve: true,
    trigger: 'default',
  },
  columns,
  height: 'auto',
  keepSource: true,
  pagerConfig: {},
  proxyConfig: {
    ajax: {
      query: async ({ page }, formValues = {}) => {
        return await listTaskTemplate({
          pageNum: page.currentPage,
          pageSize: page.pageSize,
          ssId: getSsIdFromPath(),
          ...formValues,
        });
      },
    },
  },
  rowConfig: {
    keyField: 'taskTemplateId',
  },
  id: 'beehive-taskTemplate-index',
};

const [BasicTable, tableApi] = useVbenVxeGrid({
  formOptions,
  gridOptions,
});

const [TaskTemplateDrawer, drawerApi] = useVbenDrawer({
  connectedComponent: taskTemplateDrawer,
});

const [DeployModal, deployModalApi] = useVbenModal({
  connectedComponent: deployTaskModal,
});

const [ReportOrderModal, reportOrderModalApi] = useVbenModal({
  connectedComponent: reportOrderModal,
});

const [RoleSettingModal, roleSettingModalApi] = useVbenModal({
  connectedComponent: roleSettingModal,
});

function handleAdd() {
  drawerApi.setData({ update: false });
  drawerApi.open();
}

function handleEdit(row: TaskTemplate) {
  drawerApi.setData({
    ssId: row.ssId,
    taskTemplateId: row.taskTemplateId,
    update: true,
  });
  drawerApi.open();
}

async function handleDelete(row: TaskTemplate) {
  await delTaskTemplate(row.ssId, row.taskTemplateId);
  await tableApi.query();
}

function handleMultiDelete() {
  const rows = tableApi.grid.getCheckboxRecords();
  Modal.confirm({
    title: '提示',
    okType: 'danger',
    content: `确认删除选中的${rows.length}条记录吗？`,
    onOk: async () => {
      for (const row of rows) {
        await delTaskTemplate(row.ssId, row.taskTemplateId);
      }
      await tableApi.query();
    },
  });
}

function handleExport() {
  commonDownloadExcel(
    exportTaskTemplate,
    '任务模板',
    tableApi.formApi.form.values,
  );
}

function handleDeploy(row: TaskTemplate) {
  deployModalApi.setData(row);
  deployModalApi.open();
}

function handleReportOrder(row: TaskTemplate) {
  reportOrderModalApi.setData(row);
  reportOrderModalApi.open();
}

function handleRoleSetting(row: TaskTemplate) {
  roleSettingModalApi.setData(row);
  roleSettingModalApi.open();
}

function handleTaskManagement(row: TaskTemplate) {
  router.push({
    path: 'taskManagement',
    query: {
      taskTemplateId: row.taskTemplateId,
    },
  });
}
</script>

<template>
  <Page :auto-content-height="true">
    <BasicTable table-title="任务模板列表">
      <template #toolbar-tools>
        <Space>
          <a-button
            v-access:code="['beehive:taskTemplate:export']"
            @click="handleExport"
          >
            <template #icon>
              <DownloadOutlined />
            </template>
            导出
          </a-button>
          <a-button
            :disabled="!vxeCheckboxChecked(tableApi)"
            danger
            type="primary"
            v-access:code="['beehive:taskTemplate:remove']"
            @click="handleMultiDelete"
          >
            <template #icon>
              <DeleteOutlined />
            </template>
            删除
          </a-button>
          <a-button
            type="primary"
            v-access:code="['beehive:taskTemplate:add']"
            @click="handleAdd"
          >
            <template #icon>
              <PlusOutlined />
            </template>
            新增
          </a-button>
        </Space>
      </template>
      <template #action="{ row }">
        <Space>
          <a-button
            size="small"
            type="primary"
            v-access:code="['beehive:taskTemplate:edit']"
            @click.stop="handleDeploy(row)"
          >
            <template #icon>
              <CloudUploadOutlined />
            </template>
            任务下发
          </a-button>
          <a-button
            size="small"
            type="primary"
            v-access:code="['beehive:taskTemplate:edit']"
            @click.stop="handleTaskManagement(row)"
          >
            <template #icon>
              <ContainerOutlined />
            </template>
            任务管理
          </a-button>
          <a-button
            size="small"
            type="primary"
            v-access:code="['beehive:taskTemplate:edit']"
            @click.stop="handleEdit(row)"
          >
            <template #icon>
              <EditOutlined />
            </template>
            编辑
          </a-button>
          <a-button
            size="small"
            type="primary"
            v-access:code="['beehive:taskTemplate:edit']"
            @click.stop="handleReportOrder(row)"
          >
            <template #icon>
              <OrderedListOutlined />
            </template>
            报表顺序
          </a-button>
          <a-button
            size="small"
            type="primary"
            v-access:code="['beehive:taskTemplate:edit']"
            @click.stop="handleRoleSetting(row)"
          >
            <template #icon>
              <UsergroupAddOutlined />
            </template>
            角色设置
          </a-button>
          <Popconfirm
            :get-popup-container="getVxePopupContainer"
            placement="left"
            title="确认删除？"
            @confirm="handleDelete(row)"
          >
            <a-button
              danger
              size="small"
              v-access:code="['beehive:taskTemplate:remove']"
              @click.stop=""
            >
              <template #icon>
                <DeleteOutlined />
              </template>
              删除
            </a-button>
          </Popconfirm>
        </Space>
      </template>
    </BasicTable>
    <TaskTemplateDrawer @reload="tableApi.query()" />
    <DeployModal />
    <ReportOrderModal />
    <RoleSettingModal />
  </Page>
</template>
