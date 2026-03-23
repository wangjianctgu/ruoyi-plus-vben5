<script setup lang="ts">
import { useVbenVxeGrid } from '#/adapter/vxe-table';
import type { VbenFormProps } from '@vben/common-ui';
import type { VxeGridProps } from '#/adapter/vxe-table';
import { Modal, Space, message } from 'ant-design-vue';
import { Page, useVbenModal } from '@vben/common-ui';
import type { BlueBillInfo } from '#/api/output/blueBillInfo/model';
import {
  listInvoiceBillInfo,
  invoiceAgreeBillInfo,
  invoiceRefuseBillInfo,
  exportInvoiceBillInfo,
} from '#/api/output/blueBillInfo';

import { buildBlueBillQuerySchema, buildBlueBillColumns, buildBlueBillQueryParams } from './data';
import blueBillInfoViewModal from './blueBillInfo-view-modal.vue';
import blueBillInfoSampleModal from './blueBillInfo-sample-modal.vue';

// ========== 表格配置 ==========
const formOptions: VbenFormProps = {
  commonConfig: {
    labelWidth: 110,
    componentProps: { allowClear: true },
  },
  schema: buildBlueBillQuerySchema(),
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
  columns: buildBlueBillColumns({ actionWidth: 180 }),
  height: 'auto',
  keepSource: true,
  pagerConfig: {},
  proxyConfig: {
    ajax: {
      query: async ({ page }, formValues = {}) => {
        const params = buildBlueBillQueryParams(formValues);
        return await listInvoiceBillInfo({
          pageNum: page.currentPage,
          pageSize: page.pageSize,
          ...params,
        });
      },
    },
  },
  rowConfig: { keyField: 'billId' },
  id: 'output-blue-bill-info-invoice-index',
};

const [BasicTable, tableApi] = useVbenVxeGrid({ formOptions, gridOptions });

// ========== 弹窗组件 ==========
const [BlueBillInfoViewModal, viewModalApi] = useVbenModal({
  connectedComponent: blueBillInfoViewModal,
});

const [BlueBillInfoSampleModal, sampleModalApi] = useVbenModal({
  connectedComponent: blueBillInfoSampleModal,
});

// ========== 操作方法 ==========
function handleView(record: BlueBillInfo) {
  viewModalApi.setData({ id: record.billId });
  viewModalApi.open();
}

function handleSample(record: BlueBillInfo) {
  sampleModalApi.setData({ billId: record.billId });
  sampleModalApi.open();
}

function handleInvoiceAgree(record?: BlueBillInfo) {
  const rows = record ? [record] : tableApi.grid.getCheckboxRecords();
  const billIds = rows.map((row: BlueBillInfo) => row.billId);
  if (billIds.length === 0) {
    message.warning('请选择要开票的记录');
    return;
  }

  Modal.confirm({
    title: '提示',
    content: `是否确认开票选中的${billIds.length}条记录？`,
    onOk: async () => {
      try {
        await invoiceAgreeBillInfo(billIds.join(','));
        message.success('开票成功');
        await tableApi.reload();
      } catch (error) {
        console.error('开票失败:', error);
        message.error('开票失败');
      }
    },
  });
}

function handleInvoiceRefuse(record?: BlueBillInfo) {
  const rows = record ? [record] : tableApi.grid.getCheckboxRecords();
  const billIds = rows.map((row: BlueBillInfo) => row.billId);
  if (billIds.length === 0) {
    message.warning('请选择要撤销的记录');
    return;
  }

  Modal.confirm({
    title: '提示',
    content: `是否确认撤销选中的${billIds.length}条记录？`,
    onOk: async () => {
      try {
        await invoiceRefuseBillInfo(billIds.join(','));
        message.success('撤销成功');
        await tableApi.reload();
      } catch (error) {
        console.error('撤销失败:', error);
        message.error('撤销失败');
      }
    },
  });
}

function handleExport() {
  const formValues = tableApi.formApi.form.values;
  exportInvoiceBillInfo(buildBlueBillQueryParams(formValues));
}
</script>

<template>
  <Page :auto-content-height="true" content-class="flex gap-[8px] w-full">
    <BasicTable class="flex-1 overflow-hidden" table-title="蓝票开票列表">
      <template #toolbar-tools>
        <Space>
          <a-button v-access:code="['output:blueBillInfo:invoiceExport']" @click="handleExport">
            导出
          </a-button>
          <a-button type="primary" v-access:code="['output:blueBillInfo:invoiceAgree']" @click="handleInvoiceAgree()">
            蓝票开票
          </a-button>
          <a-button danger v-access:code="['output:blueBillInfo:invoiceRefuse']" @click="handleInvoiceRefuse()">
            批量撤销
          </a-button>
        </Space>
      </template>
      <template #action="{ row }">
        <Space>
          <a-button type="link" v-access:code="['output:blueBillInfo:invoiceAgree']" @click="handleInvoiceAgree(row)">
            开票
          </a-button>
          <a-button type="link" danger v-access:code="['output:blueBillInfo:invoiceRefuse']" @click="handleInvoiceRefuse(row)">
            撤销
          </a-button>
          <a-button type="link" v-access:code="['output:blueBillInfo:invoiceView']" @click="handleView(row)">
            查看
          </a-button>
          <a-button type="link" v-access:code="['output:blueBillInfo:invoiceSample']" @click="handleSample(row)">
            票样
          </a-button>
        </Space>
      </template>
    </BasicTable>

    <!-- 查看详情弹窗 -->
    <BlueBillInfoViewModal @reload="tableApi.reload" />

    <!-- 发票票样弹窗 -->
    <BlueBillInfoSampleModal />
  </Page>
</template>
