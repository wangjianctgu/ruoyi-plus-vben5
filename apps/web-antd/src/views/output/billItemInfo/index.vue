<script setup lang="ts">
import { useVbenVxeGrid } from '#/adapter/vxe-table';
import type { VbenFormProps } from '@vben/common-ui';
import type { VxeGridProps } from '#/adapter/vxe-table';
import { Modal, Space, message } from 'ant-design-vue';
import { Page, useVbenModal } from '@vben/common-ui';
import type { BillItemInfo } from '#/api/output/billItemInfo/model';
import {
  listBillItemInfo,
  removeBillItemInfo,
  exportBillItemInfo,
} from '#/api/output/billItemInfo';

import { buildBillItemInfoQuerySchema, buildBillItemInfoColumns } from './data';
import billItemInfoViewModal from './billItemInfo-view-modal.vue';

// ========== 表格配置 ==========
const formOptions: VbenFormProps = {
  commonConfig: {
    labelWidth: 110,
    componentProps: { allowClear: true },
  },
  schema: buildBillItemInfoQuerySchema(),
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
  columns: buildBillItemInfoColumns(160),
  height: 'auto',
  keepSource: true,
  pagerConfig: {},
  proxyConfig: {
    ajax: {
      query: async ({ page }, formValues = {}) => {
        return await listBillItemInfo({
          pageNum: page.currentPage,
          pageSize: page.pageSize,
          ...formValues,
        });
      },
    },
  },
  rowConfig: { keyField: 'billItemId' },
  id: 'output-bill-item-info-index',
};

const [BasicTable, tableApi] = useVbenVxeGrid({ formOptions, gridOptions });

// ========== 弹窗组件 ==========
const [BillItemInfoViewModal, viewModalApi] = useVbenModal({
  connectedComponent: billItemInfoViewModal,
});

// ========== 操作方法 ==========
function handleView(record: BillItemInfo) {
  viewModalApi.setData({ id: record.billItemId });
  viewModalApi.open();
}

function handleDelete(record?: BillItemInfo) {
  const rows = record ? [record] : tableApi.grid.getCheckboxRecords();
  const billItemIds = rows.map((row: BillItemInfo) => row.billItemId);
  if (billItemIds.length === 0) {
    message.warning('请选择要删除的记录');
    return;
  }
  Modal.confirm({
    title: '提示',
    content: `是否确认删除选中的${billItemIds.length}条记录？`,
    onOk: async () => {
      try {
        await removeBillItemInfo(billItemIds);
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
  exportBillItemInfo(formValues);
}
</script>

<template>
  <Page :auto-content-height="true" content-class="flex gap-[8px] w-full">
    <BasicTable class="flex-1 overflow-hidden" table-title="数电发票明细列表">
      <template #toolbar-tools>
        <Space>
          <a-button v-access:code="['output:billItemInfo:export']" @click="handleExport">
            导出
          </a-button>
          <a-button danger v-access:code="['output:billItemInfo:remove']" @click="handleDelete()">
            批量删除
          </a-button>
        </Space>
      </template>
      <template #action="{ row }">
        <Space>
          <a-button type="link" danger v-access:code="['output:billItemInfo:remove']" @click="handleDelete(row)">
            删除
          </a-button>
          <a-button type="link" v-access:code="['output:billItemInfo:view']" @click="handleView(row)">
            查看
          </a-button>
        </Space>
      </template>
    </BasicTable>

    <!-- 查看详情弹窗 -->
    <BillItemInfoViewModal @reload="tableApi.reload" />
  </Page>
</template>
