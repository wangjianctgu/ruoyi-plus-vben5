<script setup lang="ts">
import type { DataVerify } from '#/api/owl/dataVerify';

import { ref } from 'vue';

import { Page, useVbenModal } from '@vben/common-ui';
import { getVxePopupContainer } from '@vben/utils';

import { Modal, Popconfirm, Space } from 'ant-design-vue';

import { useVbenVxeGrid, vxeCheckboxChecked } from '#/adapter/vxe-table';
import {
  delDataVerify,
  exportDataVerify,
  listDataVerify,
} from '#/api/owl/dataVerify';
import { commonDownloadExcel } from '#/utils/file/download';

import { columns, querySchema } from './data';
import dataVerifyModal from './dataVerify-modal.vue';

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
          return await listDataVerify({
            pageNum: page.currentPage,
            pageSize: page.pageSize,
            ...formValues,
          });
        },
      },
    },
    rowConfig: {
      keyField: 'verifyId',
    },
    id: 'owl-dataVerify-index',
  },
});

const [DataVerifyModal, modalApi] = useVbenModal({
  connectedComponent: dataVerifyModal,
});

function handleAdd() {
  modalApi.setData({});
  modalApi.open();
}

function handleEdit(record: DataVerify) {
  modalApi.setData({ id: record.verifyId });
  modalApi.open();
}

async function handleDelete(row: DataVerify) {
  await delDataVerify([row.verifyId!]);
  await tableApi.query();
}

function handleMultiDelete() {
  const rows = tableApi.grid.getCheckboxRecords();
  const ids = rows
    .map((row: DataVerify) => row.verifyId)
    .filter((id): id is string => id !== undefined);

  Modal.confirm({
    title: '提示',
    okType: 'danger',
    content: `确认删除选中的${ids.length}条记录吗？`,
    onOk: async () => {
      await delDataVerify(ids);
      await tableApi.query();
    },
  });
}

function handleDownloadExcel() {
  commonDownloadExcel(
    exportDataVerify,
    '数据校验管理',
    tableApi.formApi.form.values,
  );
}
</script>

<template>
  <Page auto-content-height>
    <BasicTable table-title="数据校验管理列表">
      <template #toolbar-tools>
        <Space>
          <a-button type="primary" @click="handleAdd">新增</a-button>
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
      <template #tableInfo="{ row }">
        <div>{{ row.tableName }}</div>
        <div style="color: #999; font-size: 12px;">{{ row.className }}</div>
      </template>
      <template #fieldInfo="{ row }">
        <div>{{ row.fieldName }}</div>
        <div style="color: #999; font-size: 12px;">{{ row.javaField }}</div>
      </template>
      <template #typeInfo="{ row }">
        <div>{{ row.fieldType }}</div>
        <div style="color: #999; font-size: 12px;">{{ row.javaType }}</div>
      </template>
      <template #action="{ row }">
        <Space>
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
    <DataVerifyModal @reload="tableApi.query()" />
  </Page>
</template>