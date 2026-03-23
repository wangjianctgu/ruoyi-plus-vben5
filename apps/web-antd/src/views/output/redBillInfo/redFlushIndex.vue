<script setup lang="ts">
import { useVbenVxeGrid } from '#/adapter/vxe-table';
import type { VbenFormProps } from '@vben/common-ui';
import type { VxeGridProps } from '#/adapter/vxe-table';
import { Modal, Space, message } from 'ant-design-vue';
import { Page, useVbenModal } from '@vben/common-ui';
import type { RedBillInfo } from '#/api/output/redBillInfo/model';
import {
  listRedFlushBillInfo,
  redFlushAgreeBillInfo,
  redFlushRefuseBillInfo,
  exportRedFlushBillInfo,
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
        return await listRedFlushBillInfo({
          pageNum: page.currentPage,
          pageSize: page.pageSize,
          ...params,
        });
      },
    },
  },
  rowConfig: { keyField: 'billId' },
  id: 'output-red-bill-info-flush-index',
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

function handleFlushAgree(record?: RedBillInfo) {
  const rows = record ? [record] : tableApi.grid.getCheckboxRecords();
  const billIds = rows.map((row: RedBillInfo) => row.billId);
  if (billIds.length === 0) {
    message.warning('请选择要红冲的记录');
    return;
  }
  Modal.confirm({
    title: '提示',
    content: `是否确认红冲选中的${billIds.length}条记录？`,
    onOk: async () => {
      try {
        await redFlushAgreeBillInfo(billIds.join(','));
        message.success('红冲成功');
        await tableApi.reload();
      } catch (error) {
        console.error('红冲失败:', error);
        message.error('红冲失败');
      }
    },
  });
}

function handleFlushRefuse(record?: RedBillInfo) {
  const rows = record ? [record] : tableApi.grid.getCheckboxRecords();
  const billIds = rows.map((row: RedBillInfo) => row.billId);
  if (billIds.length === 0) {
    message.warning('请选择要撤销的记录');
    return;
  }
  Modal.confirm({
    title: '提示',
    content: `是否确认撤销选中的${billIds.length}条记录？`,
    onOk: async () => {
      try {
        await redFlushRefuseBillInfo(billIds.join(','));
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
  exportRedFlushBillInfo(buildRedBillQueryParams(formValues));
}
</script>

<template>
  <Page :auto-content-height="true" content-class="flex gap-[8px] w-full">
    <BasicTable class="flex-1 overflow-hidden" table-title="红票红冲列表">
      <template #toolbar-tools>
        <Space>
          <a-button v-access:code="['output:redBillInfo:redFlushExport']" @click="handleExport">
            导出
          </a-button>
          <a-button type="primary" v-access:code="['output:redBillInfo:redFlushAgree']" @click="handleFlushAgree()">
            批量红冲
          </a-button>
          <a-button danger v-access:code="['output:redBillInfo:redFlushRefuse']" @click="handleFlushRefuse()">
            批量撤销
          </a-button>
        </Space>
      </template>
      <template #action="{ row }">
        <Space>
          <a-button type="link" v-access:code="['output:redBillInfo:redFlushAgree']" @click="handleFlushAgree(row)">
            红冲
          </a-button>
          <a-button type="link" danger v-access:code="['output:redBillInfo:redFlushRefuse']" @click="handleFlushRefuse(row)">
            撤销
          </a-button>
          <a-button type="link" v-access:code="['output:redBillInfo:redFlushView']" @click="handleView(row)">
            查看
          </a-button>
          <a-button type="link" v-access:code="['output:redBillInfo:redFlushSample']" @click="handleSample(row)">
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
