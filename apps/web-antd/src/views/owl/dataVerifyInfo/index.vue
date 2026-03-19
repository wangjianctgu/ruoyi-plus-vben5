<script setup lang="ts">
import type { DataVerifyInfo } from '#/api/owl/dataVerifyInfo';

import { ref } from 'vue';

import { Page } from '@vben/common-ui';
import { getVxePopupContainer } from '@vben/utils';

import { Modal, Space } from 'ant-design-vue';

import { useVbenVxeGrid, vxeCheckboxChecked } from '#/adapter/vxe-table';
import {
  delDataVerifyInfo,
  exportDataVerifyInfo,
  listDataVerifyInfo,
} from '#/api/owl/dataVerifyInfo';
import { batchVerify } from '#/api/owl/dataVerify';
import { commonDownloadExcel } from '#/utils/file/download';

import { columns, querySchema } from './data';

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
          return await listDataVerifyInfo({
            pageNum: page.currentPage,
            pageSize: page.pageSize,
            ...formValues,
          });
        },
      },
    },
    rowConfig: {
      keyField: 'pkValue',
    },
    id: 'owl-dataVerifyInfo-index',
  },
});

async function handleMultiDelete() {
  const rows = tableApi.grid.getCheckboxRecords();
  const ids = rows
    .map((row: DataVerifyInfo) => row.pkValue)
    .filter((id): id is string => id !== undefined);

  Modal.confirm({
    title: '提示',
    okType: 'danger',
    content: `确认删除选中的${ids.length}条记录吗？`,
    onOk: async () => {
      await delDataVerifyInfo(ids);
      await tableApi.query();
    },
  });
}

function handleDownloadExcel() {
  commonDownloadExcel(
    exportDataVerifyInfo,
    '数据校验信息',
    tableApi.formApi.form.values,
  );
}

function handleUserVerifyTest() {
  Modal.confirm({
    title: '提示',
    content: '确定要对系统用户表(sys_user)进行数据校验吗？',
    onOk: async () => {
      await batchVerify('sys_user');
      await tableApi.query();
    },
  });
}
</script>

<template>
  <Page auto-content-height>
    <BasicTable table-title="数据校验信息列表">
      <template #toolbar-tools>
        <Space>
          <a-button
            :disabled="!vxeCheckboxChecked(tableApi)"
            danger
            @click="handleMultiDelete"
          >
            删除
          </a-button>
          <a-button @click="handleDownloadExcel">导出</a-button>
          <a-button @click="handleUserVerifyTest">用户表测试</a-button>
        </Space>
      </template>
    </BasicTable>
  </Page>
</template>