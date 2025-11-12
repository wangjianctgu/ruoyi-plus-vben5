<script setup lang="ts">
import { ref } from 'vue';

import { useVbenVxeGrid } from '#/adapter/vxe-table';
import type { VbenFormProps } from '@vben/common-ui';
import type { VxeGridProps } from '#/adapter/vxe-table';
import { getVxePopupContainer } from '@vben/utils';
import { Modal, Popconfirm, Space, message } from 'ant-design-vue';
import { Page, useVbenDrawer } from '@vben/common-ui';
import type { CustInfo } from '#/api/output/custInfo/model';
import {
  custInfoCheckList,
  custInfoCheckExport,
} from '#/api/output/custInfo';

import { commonDownloadExcel } from '#/utils/file/download';
import { columns, querySchema } from './data';
import custInfoDrawer from './custInfo-drawer.vue';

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
    // 高亮
    highlight: true,
    // 翻页时保留选中状态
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
        return await custInfoCheckList({
          pageNum: page.currentPage,
          pageSize: page.pageSize,
          ...formValues,
        });
      },
    },
  },
  rowConfig: {
    keyField: 'fkzh',
  },
  id: 'output-cust-info-index',
};

const [BasicTable, tableApi] = useVbenVxeGrid({
  formOptions,
  gridOptions,
});
const [CustInfoDrawer, drawerApi] = useVbenDrawer({
  connectedComponent: custInfoDrawer,
});

// 添加这些方法的实现
function handleEdit(record: CustInfo) {
  // 编辑逻辑
  drawerApi.setData({ id: record.fkzh, type: 'edit' });
  drawerApi.open();
}


function handleDownloadExcel() {
  // 导出逻辑
  commonDownloadExcel(custInfoCheckExport, '客户信息', tableApi.formApi.form.values);
}
</script>

<template>
  <Page :auto-content-height="true" content-class="flex gap-[8px] w-full">
    <BasicTable class="flex-1 overflow-hidden" table-title="客户信息列表">
      <template #toolbar-tools>
        <Space>
          <a-button class="btn-success" v-access:code="['output:custInfo:checkAgree']" @click="handleDownloadExcel">
            {{ $t('output.custInfo.batchCheckAgree') }}
          </a-button>
          <a-button danger v-access:code="['output:custInfo:checkRefuse']" @click="handleDownloadExcel">
            {{ $t('output.custInfo.batchCheckRefuse') }}
          </a-button>
          <a-button v-access:code="['output:custInfo:checkExport']" @click="handleDownloadExcel">
            {{ $t('pages.common.export') }}
          </a-button>
        </Space>
      </template>
      <template #action="{ row }">
        <Space>
          <GhostButton class="btn-success" v-access:code="['output:custInfo:checkAgree']" @click="handleEdit(row)">
            {{ $t('output.custInfo.agree') }}
          </GhostButton>
          <GhostButton danger v-access:code="['output:custInfo:checkRefuse']" @click="handleEdit(row)">
            {{ $t('output.custInfo.refuse') }}
          </GhostButton>
        </Space>
      </template>
    </BasicTable>
    <CustInfoDrawer ref="custInfoDrawer" @reload="tableApi.reload" />
  </Page>
</template>
