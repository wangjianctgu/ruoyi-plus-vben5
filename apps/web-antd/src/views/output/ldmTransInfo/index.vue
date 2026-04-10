<script setup lang="ts">
import { ref } from 'vue';

import { useVbenVxeGrid } from '#/adapter/vxe-table';
import type { VbenFormProps } from '@vben/common-ui';
import type { VxeGridProps } from '#/adapter/vxe-table';
import { getVxePopupContainer } from '@vben/utils';
import { Modal, Popconfirm, Space, message } from 'ant-design-vue';
import { Page, useVbenDrawer } from '@vben/common-ui';
import type { LdmTransInfo } from '#/api/output/ldmTransInfo/model';
import {
  ldmTransInfoList,
  ldmTransInfoRemove,
  ldmTransInfoDetail,
  ldmTransInfoExport,
} from '#/api/output/ldmTransInfo';

import { commonDownloadExcel } from '#/utils/file/download';
import { columns, querySchema } from './data';
import ldmTransInfoDrawer from './ldmTransInfo-drawer.vue';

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
        return await ldmTransInfoList({
          pageNum: page.currentPage,
          pageSize: page.pageSize,
          ...formValues,
        });
      },
    },
  },
  rowConfig: {
    keyField: 'transId',
  },
  id: 'output-ldm-trans-info-index',
};

const [BasicTable, tableApi] = useVbenVxeGrid({
  formOptions,
  gridOptions,
});
const [LdmTransInfoDrawer, drawerApi] = useVbenDrawer({
  connectedComponent: ldmTransInfoDrawer,
});

function handleEdit(record: LdmTransInfo) {
  drawerApi.setData({ id: record.transId });
  drawerApi.open();
}

function handleAdd() {
  drawerApi.setData({});
  drawerApi.open();
}

function handleMultiDelete() {
  const rows = tableApi.grid.getCheckboxRecords();
  const ids = rows.map((row: LdmTransInfo) => row.transId!);
  const jylshs = rows.map((row: LdmTransInfo) => row.jylsh);
  Modal.confirm({
    title: '提示',
    okType: 'danger',
    content: `确认删除选中的${ids.length}条记录吗？`,
    onOk: async () => {
      await ldmTransInfoRemove(ids);
      await tableApi.query();
    },
  });
}

async function handleDelete(row: LdmTransInfo) {
  await ldmTransInfoRemove([row.transId!]);
  await tableApi.query();
}

function handleDownloadExcel() {
  commonDownloadExcel(ldmTransInfoExport, '银行交易流水信息', tableApi.formApi.form.values);
}

function handleReload() {
  tableApi.query();
}
</script>

<template>
  <Page :auto-content-height="true" content-class="flex gap-[8px] w-full">
    <BasicTable class="flex-1 overflow-hidden" table-title="银行交易流水信息列表">
      <template #toolbar-tools>
        <Space>
          <a-button
            v-access:code="['output:ldmTransInfo:export']"
            @click="handleDownloadExcel"
          >
            {{ $t('pages.common.export') }}
          </a-button>
          <a-button
            danger
            type="primary"
            v-access:code="['output:ldmTransInfo:remove']"
            @click="handleMultiDelete"
          >
            {{ $t('pages.common.delete') }}
          </a-button>
          <a-button
            type="primary"
            v-access:code="['output:ldmTransInfo:add']"
            @click="handleAdd"
          >
            {{ $t('pages.common.add') }}
          </a-button>
        </Space>
      </template>
      <template #action="{ row }">
        <Space>
          <GhostButton
            v-access:code="['output:ldmTransInfo:edit']"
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
              v-access:code="['output:ldmTransInfo:remove']"
            >
              {{ $t('pages.common.delete') }}
            </GhostButton>
          </Popconfirm>
        </Space>
      </template>
    </BasicTable>
    <LdmTransInfoDrawer @reload="handleReload" />
  </Page>
</template>