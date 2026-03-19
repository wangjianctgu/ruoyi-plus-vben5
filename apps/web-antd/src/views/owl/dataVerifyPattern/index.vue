<script setup lang="ts">
import type { DataVerifyPattern } from '#/api/owl/dataVerifyPattern';

import { ref } from 'vue';

import { Page, useVbenModal } from '@vben/common-ui';
import { getVxePopupContainer } from '@vben/utils';

import { Modal, Popconfirm, Space } from 'ant-design-vue';

import { useVbenVxeGrid, vxeCheckboxChecked } from '#/adapter/vxe-table';
import {
  delDataVerifyPattern,
  exportDataVerifyPattern,
  listDataVerifyPattern,
} from '#/api/owl/dataVerifyPattern';
import { commonDownloadExcel } from '#/utils/file/download';

import { columns, querySchema } from './data';
import dataVerifyPatternModal from './dataVerifyPattern-modal.vue';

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
          return await listDataVerifyPattern({
            pageNum: page.currentPage,
            pageSize: page.pageSize,
            ...formValues,
          });
        },
      },
    },
    rowConfig: {
      keyField: 'verifyPatternId',
    },
    id: 'owl-dataVerifyPattern-index',
  },
});

const [DataVerifyPatternModal, modalApi] = useVbenModal({
  connectedComponent: dataVerifyPatternModal,
});

function handleAdd() {
  modalApi.setData({});
  modalApi.open();
}

function handleEdit(record: DataVerifyPattern) {
  modalApi.setData({ id: record.verifyPatternId });
  modalApi.open();
}

async function handleDelete(row: DataVerifyPattern) {
  await delDataVerifyPattern([row.verifyPatternId!]);
  await tableApi.query();
}

function handleMultiDelete() {
  const rows = tableApi.grid.getCheckboxRecords();
  const ids = rows
    .map((row: DataVerifyPattern) => row.verifyPatternId)
    .filter((id): id is string => id !== undefined);

  Modal.confirm({
    title: '提示',
    okType: 'danger',
    content: `确认删除选中的${ids.length}条记录吗？`,
    onOk: async () => {
      await delDataVerifyPattern(ids);
      await tableApi.query();
    },
  });
}

function handleDownloadExcel() {
  commonDownloadExcel(
    exportDataVerifyPattern,
    '数据校验正则管理',
    tableApi.formApi.form.values,
  );
}
</script>

<template>
  <Page auto-content-height>
    <BasicTable table-title="数据校验正则管理列表">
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
    <DataVerifyPatternModal @reload="tableApi.query()" />
  </Page>
</template>