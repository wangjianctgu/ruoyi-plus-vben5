<script setup lang="ts">
import { h } from 'vue';

import { useVbenVxeGrid } from '#/adapter/vxe-table';
import type { VbenFormProps } from '@vben/common-ui';
import type { VxeGridProps } from '#/adapter/vxe-table';
import { Modal, Space, message, Input } from 'ant-design-vue';
import { Page, useVbenModal } from '@vben/common-ui';
import type { RedBillInfo } from '#/api/output/redBillInfo/model';
import {
  listRedCheckBillInfo,
  redCheckAgreeBillInfo,
  redCheckRefuseBillInfo,
  exportRedCheckBillInfo,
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
  columns: buildRedBillColumns({ actionWidth: 200, includeBillDate: false, includeBillNo: false, includePdfStatus: false }),
  height: 'auto',
  keepSource: true,
  pagerConfig: {},
  proxyConfig: {
    ajax: {
      query: async ({ page }, formValues = {}) => {
        const params = buildRedBillQueryParams(formValues);
        return await listRedCheckBillInfo({
          pageNum: page.currentPage,
          pageSize: page.pageSize,
          ...params,
        });
      },
    },
  },
  rowConfig: { keyField: 'billId' },
  id: 'output-red-bill-info-check-index',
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

function handleCheckAgree(record?: RedBillInfo) {
  const rows = record ? [record] : tableApi.grid.getCheckboxRecords();
  const billIds = rows.map((row: RedBillInfo) => row.billId);
  if (billIds.length === 0) {
    message.warning('请选择要审核的记录');
    return;
  }
  Modal.confirm({
    title: '提示',
    content: `是否确认审核通过选中的${billIds.length}条记录？`,
    onOk: async () => {
      try {
        await redCheckAgreeBillInfo(billIds.join(','));
        message.success('审核通过成功');
        await tableApi.reload();
      } catch (error) {
        console.error('审核通过失败:', error);
        message.error('审核通过失败');
      }
    },
  });
}

function handleCheckRefuse(record?: RedBillInfo) {
  const rows = record ? [record] : tableApi.grid.getCheckboxRecords();
  const billIds = rows.map((row: RedBillInfo) => row.billId);
  if (billIds.length === 0) {
    message.warning('请选择要审核的记录');
    return;
  }
  let reason = '';
  Modal.confirm({
    title: '审核拒绝',
    content: () =>
      h('div', [
        h('p', `是否确认审核拒绝选中的${billIds.length}条记录？`),
        h(Input, {
          placeholder: '请填写拒绝原因（3-50个字符）',
          onInput: (e: Event) => { reason = (e.target as HTMLInputElement).value; },
        }),
      ]),
    onOk: async () => {
      if (!reason || reason.length < 3 || reason.length > 50) {
        message.error('拒绝原因长度必须介于3和50之间');
        return Promise.reject();
      }
      try {
        await redCheckRefuseBillInfo({ billIds: billIds.join(','), checkReason: reason });
        message.success('审核拒绝成功');
        await tableApi.reload();
      } catch (error) {
        console.error('审核拒绝失败:', error);
        message.error('审核拒绝失败');
      }
    },
  });
}

function handleExport() {
  const formValues = tableApi.formApi.form.values;
  exportRedCheckBillInfo(buildRedBillQueryParams(formValues));
}
</script>

<template>
  <Page :auto-content-height="true" content-class="flex gap-[8px] w-full">
    <BasicTable class="flex-1 overflow-hidden" table-title="红冲审核列表">
      <template #toolbar-tools>
        <Space>
          <a-button v-access:code="['output:redBillInfo:redCheckExport']" @click="handleExport">
            导出
          </a-button>
          <a-button type="primary" v-access:code="['output:redBillInfo:redCheckAgree']" @click="handleCheckAgree()">
            批量审核通过
          </a-button>
          <a-button danger v-access:code="['output:redBillInfo:redCheckRefuse']" @click="handleCheckRefuse()">
            批量审核拒绝
          </a-button>
        </Space>
      </template>
      <template #action="{ row }">
        <Space>
          <a-button type="link" v-access:code="['output:redBillInfo:redCheckAgree']" @click="handleCheckAgree(row)">
            通过
          </a-button>
          <a-button type="link" danger v-access:code="['output:redBillInfo:redCheckRefuse']" @click="handleCheckRefuse(row)">
            拒绝
          </a-button>
          <a-button type="link" v-access:code="['output:redBillInfo:redCheckView']" @click="handleView(row)">
            查看
          </a-button>
          <a-button type="link" v-access:code="['output:redBillInfo:redCheckSample']" @click="handleSample(row)">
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
