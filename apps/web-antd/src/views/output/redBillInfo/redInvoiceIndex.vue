<script setup lang="ts">
import { useVbenVxeGrid } from '#/adapter/vxe-table';
import type { VbenFormProps } from '@vben/common-ui';
import type { VxeGridProps } from '#/adapter/vxe-table';
import { Modal, Space, message } from 'ant-design-vue';
import { Page, useVbenModal } from '@vben/common-ui';
import type { RedBillInfo } from '#/api/output/redBillInfo/model';
import {
  listRedInvoiceBillInfo,
  redInvoiceAgreeBillInfo,
  redInvoiceRefuseBillInfo,
  exportRedInvoiceBillInfo,
} from '#/api/output/redBillInfo';

import { buildRedBillQuerySchema, buildRedBillColumns, buildRedBillQueryParams } from './data';
import redBillInfoViewModal from './redBillInfo-view-modal.vue';
import redBillInfoSampleModal from './redBillInfo-sample-modal.vue';

// ========== 表格配置 ==========
const formOptions: VbenFormProps = {
  commonConfig: {
    labelWidth: 110,
    componentProps: { allowClear: true },
  },
  schema: buildRedBillQuerySchema(),
  wrapperClass: 'grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4',
  handleReset: async () => {
    const { formApi, reload } = tableApi;
    await formApi.resetForm();
    const formValues = formApi.form.values;
    formApi.setLatestSubmissionValues(formValues);
    await reload(formValues);
  },
};

const gridOptions: VxeGridProps = {
  checkboxConfig: { highlight: true, reserve: true, trigger: 'cell' },
  columns: buildRedBillColumns({ actionWidth: 200 }),
  height: 'auto',
  keepSource: true,
  pagerConfig: {},
  proxyConfig: {
    ajax: {
      query: async ({ page }, formValues = {}) => {
        const params = buildRedBillQueryParams(formValues);
        return await listRedInvoiceBillInfo({
          pageNum: page.currentPage,
          pageSize: page.pageSize,
          ...params,
        });
      },
    },
  },
  rowConfig: { keyField: 'billId' },
  id: 'output-red-bill-info-invoice-index',
};

const [BasicTable, tableApi] = useVbenVxeGrid({ formOptions, gridOptions });

// ========== 弹窗组件 ==========
const [RedBillInfoViewModal, viewModalApi] = useVbenModal({
  connectedComponent: redBillInfoViewModal,
});

const [RedBillInfoSampleModal, sampleModalApi] = useVbenModal({
  connectedComponent: redBillInfoSampleModal,
});

// ========== 操作方法 ==========
function handleView(record: RedBillInfo) {
  viewModalApi.setData({ id: record.billId });
  viewModalApi.open();
}

function handleSample(record: RedBillInfo) {
  sampleModalApi.setData({ billId: record.billId });
  sampleModalApi.open();
}

function handleInvoiceAgree(record?: RedBillInfo) {
  const rows = record ? [record] : tableApi.grid.getCheckboxRecords();
  const billIds = rows.map((row: RedBillInfo) => row.billId);
  if (billIds.length === 0) {
    message.warning('请选择要开票的记录');
    return;
  }
  Modal.confirm({
    title: '提示',
    content: `是否确认开票选中的${billIds.length}条记录？`,
    onOk: async () => {
      try {
        await redInvoiceAgreeBillInfo(billIds.join(','));
        message.success('开票成功');
        await tableApi.reload();
      } catch (error) {
        console.error('开票失败:', error);
        message.error('开票失败');
      }
    },
  });
}

function handleInvoiceRefuse(record?: RedBillInfo) {
  const rows = record ? [record] : tableApi.grid.getCheckboxRecords();
  const billIds = rows.map((row: RedBillInfo) => row.billId);
  if (billIds.length === 0) {
    message.warning('请选择要撤回的记录');
    return;
  }
  Modal.confirm({
    title: '提示',
    content: `是否确认撤回选中的${billIds.length}条记录？`,
    onOk: async () => {
      try {
        await redInvoiceRefuseBillInfo({ billIds: billIds.join(',') });
        message.success('撤回成功');
        await tableApi.reload();
      } catch (error) {
        console.error('撤回失败:', error);
        message.error('撤回失败');
      }
    },
  });
}

function handleExport() {
  const formValues = tableApi.formApi.form.values;
  exportRedInvoiceBillInfo(buildRedBillQueryParams(formValues));
}
</script>

<template>
  <Page :auto-content-height="true" content-class="flex gap-[8px] w-full">
    <BasicTable class="flex-1 overflow-hidden" table-title="红冲开票列表">
      <template #toolbar-tools>
        <Space>
          <a-button v-access:code="['output:redBillInfo:redInvoiceExport']" @click="handleExport">
            导出
          </a-button>
          <a-button type="primary" v-access:code="['output:redBillInfo:redInvoiceAgree']" @click="handleInvoiceAgree()">
            批量开票
          </a-button>
          <a-button danger v-access:code="['output:redBillInfo:redInvoiceRefuse']" @click="handleInvoiceRefuse()">
            批量撤回
          </a-button>
        </Space>
      </template>
      <template #action="{ row }">
        <Space>
          <a-button type="link" v-access:code="['output:redBillInfo:redInvoiceAgree']" @click="handleInvoiceAgree(row)">
            开票
          </a-button>
          <a-button type="link" danger v-access:code="['output:redBillInfo:redInvoiceRefuse']" @click="handleInvoiceRefuse(row)">
            撤回
          </a-button>
          <a-button type="link" v-access:code="['output:redBillInfo:redInvoiceView']" @click="handleView(row)">
            查看
          </a-button>
          <a-button type="link" v-access:code="['output:redBillInfo:redInvoiceSample']" @click="handleSample(row)">
            票样
          </a-button>
        </Space>
      </template>
    </BasicTable>

    <!-- 查看详情弹窗 -->
    <RedBillInfoViewModal @reload="tableApi.reload" />

    <!-- 发票票样弹窗 -->
    <RedBillInfoSampleModal />
  </Page>
</template>
