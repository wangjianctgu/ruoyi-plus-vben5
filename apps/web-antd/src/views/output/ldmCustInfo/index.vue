<script setup lang="ts">
import { ref } from 'vue';

import { useVbenVxeGrid } from '#/adapter/vxe-table';
import type { VbenFormProps } from '@vben/common-ui';
import type { VxeGridProps } from '#/adapter/vxe-table';
import { getVxePopupContainer } from '@vben/utils';
import { Modal, Popconfirm, Space, message } from 'ant-design-vue';
import { Page, useVbenDrawer } from '@vben/common-ui';
import type { LdmCustInfo } from '#/api/output/ldmCustInfo/model';
import {
  ldmCustInfoList,
  ldmCustInfoRemove,
  ldmCustInfoDetail,
  ldmCustInfoExport,
} from '#/api/output/ldmCustInfo';

import { commonDownloadExcel } from '#/utils/file/download';
import { columns, querySchema } from './data';
import ldmCustInfoDrawer from './ldmCustInfo-drawer.vue';

const formOptions: VbenFormProps = {
  commonConfig: {
    labelWidth: 100,
    componentProps: {
      allowClear: true,
    },
  },
  schema: querySchema(),
  wrapperClass: 'grid-cols-1 md:grid-cols-2 lg:grid-cols-4',
  handleReset: async () => {
    const { formApi, reload } = tableApi;
    await formApi.resetForm();
    const formValues = formApi.form.values;
    formApi.setLatestSubmissionValues(formValues);
    await reload(formValues);
  },
};

const gridOptions: VxeGridProps = {
  checkboxConfig: {
    highlight: true,
    reserve: true,
    trigger: 'cell',
  },
  columns,
  height: 'auto',
  keepSource: true,
  pagerConfig: {},
  proxyConfig: {
    ajax: {
      query: async ({ page }, formValues = {}) => {
        return await ldmCustInfoList({
          pageNum: page.currentPage,
          pageSize: page.pageSize,
          ...formValues,
        });
      },
    },
  },
  rowConfig: {
    keyField: 'custId',
  },
  id: 'output-ldm-cust-info-index',
};

const [BasicTable, tableApi] = useVbenVxeGrid({
  formOptions,
  gridOptions,
});
const [LdmCustInfoDrawer, drawerApi] = useVbenDrawer({
  connectedComponent: ldmCustInfoDrawer,
});

function handleEdit(record: LdmCustInfo) {
  drawerApi.setData({ id: record.custId });
  drawerApi.open();
}

function handleAdd() {
  drawerApi.setData({});
  drawerApi.open();
}

function handleMultiDelete() {
  const rows = tableApi.grid.getCheckboxRecords();
  const ids = rows.map((row: LdmCustInfo) => row.custId!);
  const custNos = rows.map((row: LdmCustInfo) => row.custNo);
  Modal.confirm({
    title: '提示',
    okType: 'danger',
    content: `确认删除选中的${ids.length}条记录吗？`,
    onOk: async () => {
      await ldmCustInfoRemove(ids);
      await tableApi.query();
    },
  });
}

async function handleDelete(row: LdmCustInfo) {
  await ldmCustInfoRemove([row.custId!]);
  await tableApi.query();
}

function handleDownloadExcel() {
  commonDownloadExcel(ldmCustInfoExport, '银行客户信息', tableApi.formApi.form.values);
}

function handleReload() {
  tableApi.query();
}
</script>

<template>
  <Page :auto-content-height="true" content-class="flex gap-[8px] w-full">
    <BasicTable class="flex-1 overflow-hidden" table-title="银行客户信息列表">
      <template #toolbar-tools>
        <Space>
          <a-button
            v-access:code="['output:ldmCustInfo:export']"
            @click="handleDownloadExcel"
          >
            {{ $t('pages.common.export') }}
          </a-button>
          <a-button
            danger
            type="primary"
            v-access:code="['output:ldmCustInfo:remove']"
            @click="handleMultiDelete"
          >
            {{ $t('pages.common.delete') }}
          </a-button>
          <a-button
            type="primary"
            v-access:code="['output:ldmCustInfo:add']"
            @click="handleAdd"
          >
            {{ $t('pages.common.add') }}
          </a-button>
        </Space>
      </template>
      <template #action="{ row }">
        <Space>
          <GhostButton
            v-access:code="['output:ldmCustInfo:edit']"
            @click="handleEdit(row)"
          >
            {{ $t('pages.common.edit') }}
          </GhostButton>
          <Popconfirm
            :get-popup-container="getVxePopupContainer"
            title="确认删除吗？"
            @confirm="handleDelete(row)"
          >
            <GhostButton
              danger
              v-access:code="['output:ldmCustInfo:remove']"
            >
              {{ $t('pages.common.delete') }}
            </GhostButton>
          </Popconfirm>
        </Space>
      </template>
    </BasicTable>
    <LdmCustInfoDrawer @reload="handleReload" />
  </Page>
</template>