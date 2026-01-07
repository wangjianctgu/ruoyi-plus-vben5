<script setup lang="ts">
import type { VbenFormProps } from '@vben/common-ui';

import type { VxeGridProps } from '#/adapter/vxe-table';
import type { ReportSet } from '#/api/beehive/reportSet/model';

import { Page, useVbenDrawer } from '@vben/common-ui';
import { getVxePopupContainer } from '@vben/utils';

import { Modal, Popconfirm, Space } from 'ant-design-vue';

import { useVbenVxeGrid, vxeCheckboxChecked } from '#/adapter/vxe-table';
import {
  delReportSet,
  exportReportSet,
  listReportSet,
} from '#/api/beehive/reportSet';
import { commonDownloadExcel } from '#/utils/file/download';

import { columns, querySchema } from './data';
import reportSetDrawer from './report-set-drawer.vue';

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
        return await listReportSet({
          pageNum: page.currentPage,
          pageSize: page.pageSize,
          ...formValues,
        });
      },
    },
  },
  rowConfig: {
    keyField: 'brsId',
  },
  id: 'beehive-report-set-index',
};

const [BasicTable, tableApi] = useVbenVxeGrid({
  formOptions,
  gridOptions,
});

const [ReportSetDrawer, drawerApi] = useVbenDrawer({
  connectedComponent: reportSetDrawer,
});

function handleAdd() {
  drawerApi.setData({ update: false });
  drawerApi.open();
}

function handleEdit(row: ReportSet.ReportSetRecord) {
  drawerApi.setData({ id: row.brsId, update: true });
  drawerApi.open();
}

async function handleDelete(row: ReportSet.ReportSetRecord) {
  await delReportSet(row.brsId!);
  await tableApi.query();
}

function handleMultiDelete() {
  const rows = tableApi.grid.getCheckboxRecords();
  const ids = rows.map((row: ReportSet.ReportSetRecord) => row.brsId);
  Modal.confirm({
    title: '提示',
    okType: 'danger',
    content: `确认删除选中的${ids.length}条记录吗？`,
    onOk: async () => {
      await delReportSet(ids as number[]);
      await tableApi.query();
    },
  });
}

function handleExport() {
  commonDownloadExcel(
    exportReportSet,
    '报文集定义',
    tableApi.formApi.form.values,
  );
}
</script>

<template>
  <Page :auto-content-height="true">
    <BasicTable table-title="报文集定义列表">
      <template #toolbar-tools>
        <Space>
          <a-button
            v-access:code="['beehive:reportSet:export']"
            @click="handleExport"
          >
            导出
          </a-button>
          <a-button
            :disabled="!vxeCheckboxChecked(tableApi)"
            danger
            type="primary"
            v-access:code="['beehive:reportSet:remove']"
            @click="handleMultiDelete"
          >
            删除
          </a-button>
          <a-button
            type="primary"
            v-access:code="['beehive:reportSet:add']"
            @click="handleAdd"
          >
            新增
          </a-button>
        </Space>
      </template>
      <template #action="{ row }">
        <Space>
          <ghost-button
            v-access:code="['beehive:reportSet:edit']"
            @click.stop="handleEdit(row)"
          >
            修改
          </ghost-button>
          <Popconfirm
            :get-popup-container="getVxePopupContainer"
            placement="left"
            title="确认删除？"
            @confirm="handleDelete(row)"
          >
            <ghost-button
              danger
              v-access:code="['beehive:reportSet:remove']"
              @click.stop=""
            >
              删除
            </ghost-button>
          </Popconfirm>
        </Space>
      </template>
    </BasicTable>
    <ReportSetDrawer @reload="tableApi.query()" />
  </Page>
</template>
