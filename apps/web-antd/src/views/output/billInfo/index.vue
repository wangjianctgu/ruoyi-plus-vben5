<script setup lang="ts">
import { useVbenVxeGrid } from '#/adapter/vxe-table';
import type { VbenFormProps } from '@vben/common-ui';
import type { VxeGridProps } from '#/adapter/vxe-table';
import { Modal, Space, message } from 'ant-design-vue';
import { Page, useVbenModal } from '@vben/common-ui';
import type { BillInfo } from '#/api/output/billInfo/model';
import {
  listBillInfo,
  removeBillInfo,
  exportBillInfo,
} from '#/api/output/billInfo';

import { buildBillInfoQuerySchema, buildBillInfoColumns, buildBillInfoQueryParams } from './data';
import billInfoViewModal from './billInfo-view-modal.vue';
import billInfoSampleModal from './billInfo-sample-modal.vue';

// ========== 表格配置 ==========
const formOptions: VbenFormProps = {
  commonConfig: {
    labelWidth: 110,
    componentProps: { allowClear: true },
  },
  schema: buildBillInfoQuerySchema(),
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
  columns: buildBillInfoColumns(200),
  height: 'auto',
  keepSource: true,
  pagerConfig: {},
  proxyConfig: {
    ajax: {
      query: async ({ page }, formValues = {}) => {
        const params = buildBillInfoQueryParams(formValues);
        return await listBillInfo({
          pageNum: page.currentPage,
          pageSize: page.pageSize,
          ...params,
        });
      },
    },
  },
  rowConfig: { keyField: 'billId' },
  id: 'output-bill-info-index',
};

const [BasicTable, tableApi] = useVbenVxeGrid({ formOptions, gridOptions });

// ========== 弹窗组件 ==========
const [BillInfoViewModal, viewModalApi] = useVbenModal({
  connectedComponent: billInfoViewModal,
});

const [BillInfoSampleModal, sampleModalApi] = useVbenModal({
  connectedComponent: billInfoSampleModal,
});

// ========== 操作方法 ==========
function handleView(record: BillInfo) {
  viewModalApi.setData({ id: record.billId });
  viewModalApi.open();
}

function handleSample(record: BillInfo) {
  sampleModalApi.setData({ billId: record.billId });
  sampleModalApi.open();
}

function handleDelete(record?: BillInfo) {
  const rows = record ? [record] : tableApi.grid.getCheckboxRecords();
  const billIds = rows.map((row: BillInfo) => row.billId);
  if (billIds.length === 0) {
    message.warning('请选择要删除的记录');
    return;
  }
  Modal.confirm({
    title: '提示',
    content: `是否确认删除选中的${billIds.length}条记录？`,
    onOk: async () => {
      try {
        await removeBillInfo(billIds);
        message.success('删除成功');
        await tableApi.reload();
      } catch (error) {
        console.error('删除失败:', error);
        message.error('删除失败');
      }
    },
  });
}

function handleExport() {
  const formValues = tableApi.formApi.form.values;
  exportBillInfo(buildBillInfoQueryParams(formValues));
}
</script>

<template>
  <Page :auto-content-height="true" content-class="flex gap-[8px] w-full">
    <BasicTable class="flex-1 overflow-hidden" table-title="数电发票信息列表">
      <template #toolbar-tools>
        <Space>
          <a-button v-access:code="['output:billInfo:export']" @click="handleExport">
            导出
          </a-button>
          <a-button danger v-access:code="['output:billInfo:remove']" @click="handleDelete()">
            批量删除
          </a-button>
        </Space>
      </template>
      <template #action="{ row }">
        <Space>
          <a-button type="link" danger v-access:code="['output:billInfo:remove']" @click="handleDelete(row)">
            删除
          </a-button>
          <a-button type="link" v-access:code="['output:billInfo:view']" @click="handleView(row)">
            查看
          </a-button>
          <a-button type="link" v-access:code="['output:billInfo:sample']" @click="handleSample(row)">
            票样
          </a-button>
        </Space>
      </template>
    </BasicTable>

    <!-- 查看详情弹窗 -->
    <BillInfoViewModal @reload="tableApi.reload" />

    <!-- 发票票样弹窗 -->
    <BillInfoSampleModal />
  </Page>
</template>
