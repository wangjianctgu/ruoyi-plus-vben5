<script setup lang="ts">
import type { VbenFormProps } from '@vben/common-ui';

import type { VxeGridProps } from '#/adapter/vxe-table';
import type { ReportUser } from '#/api/beehive/reportUser/model';

import { Page, useVbenDrawer } from '@vben/common-ui';
import { getVxePopupContainer } from '@vben/utils';

import { Modal, Popconfirm, Space } from 'ant-design-vue';

import { useVbenVxeGrid, vxeCheckboxChecked } from '#/adapter/vxe-table';
import {
  delReportUser,
  exportReportUser,
  listReportUser,
} from '#/api/beehive/reportUser';
import { commonDownloadExcel } from '#/utils/file/download';

import { columns, querySchema } from './data';
import ReportUserDrawer from './report-user-drawer.vue';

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
        return await listReportUser({
          pageNum: page.currentPage,
          pageSize: page.pageSize,
          ...formValues,
        });
      },
    },
  },
  rowConfig: {
    keyField: 'bruId',
  },
  id: 'beehive-report-user-index',
};

const [BasicTable, tableApi] = useVbenVxeGrid({
  formOptions,
  gridOptions,
});

const [ReportUserDrawerInstance, drawerApi] = useVbenDrawer({
  connectedComponent: ReportUserDrawer,
});

function handleAdd() {
  drawerApi.setData({});
  drawerApi.open();
}

async function handleEdit(record: ReportUser.UserRecord) {
  drawerApi.setData({ id: record.bruId });
  drawerApi.open();
}

async function handleDelete(row: ReportUser.UserRecord) {
  await delReportUser(String(row.bruId));
  await tableApi.query();
}

function handleMultiDelete() {
  const rows = tableApi.grid.getCheckboxRecords();
  const ids = rows.map((row: ReportUser.UserRecord) => String(row.bruId));
  Modal.confirm({
    title: '提示',
    okType: 'danger',
    content: `确认删除选中的${ids.length}条记录吗？`,
    onOk: async () => {
      await delReportUser(ids);
      await tableApi.query();
    },
  });
}

function handleDownloadExcel() {
  commonDownloadExcel(
    exportReportUser,
    '填报人管理',
    tableApi.formApi.form.values,
  );
}
</script>

<template>
  <Page auto-content-height>
    <BasicTable table-title="填报人管理">
      <template #toolbar-tools>
        <Space>
          <a-button
            v-access:code="['beehive:reportUsers:export']"
            @click="handleDownloadExcel"
          >
            导出
          </a-button>
          <a-button
            :disabled="!vxeCheckboxChecked(tableApi)"
            danger
            type="primary"
            v-access:code="['beehive:reportUsers:remove']"
            @click="handleMultiDelete"
          >
            删除
          </a-button>
          <a-button
            type="primary"
            v-access:code="['beehive:reportUsers:add']"
            @click="handleAdd"
          >
            新增
          </a-button>
        </Space>
      </template>
      <template #action="{ row }">
        <Space>
          <GhostButton
            v-access:code="['beehive:reportUsers:edit']"
            @click="handleEdit(row)"
          >
            修改
          </GhostButton>
          <Popconfirm
            :get-popup-container="getVxePopupContainer"
            placement="left"
            title="确认删除？"
            @confirm="handleDelete(row)"
          >
            <GhostButton
              danger
              v-access:code="['beehive:reportUsers:remove']"
              @click.stop=""
            >
              删除
            </GhostButton>
          </Popconfirm>
        </Space>
      </template>
    </BasicTable>
    <ReportUserDrawerInstance @reload="tableApi.query()" />
  </Page>
</template>
