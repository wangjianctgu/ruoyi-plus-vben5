<script setup lang="ts">
import { h } from 'vue';

import { useVbenVxeGrid } from '#/adapter/vxe-table';
import type { VbenFormProps } from '@vben/common-ui';
import type { VxeGridProps } from '#/adapter/vxe-table';
import { Modal, Space, message, Input } from 'ant-design-vue';
import { Page, useVbenModal } from '@vben/common-ui';
import type { BlueBillInfo } from '#/api/output/blueBillInfo/model';
import {
  listCheckBillInfo,
  checkAgreeBillInfo,
  checkRefuseBillInfo,
  exportCheckBillInfo,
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
  columns: buildBlueBillColumns({ actionWidth: 200 }),
  height: 'auto',
  keepSource: true,
  pagerConfig: {},
  proxyConfig: {
    ajax: {
      query: async ({ page }, formValues = {}) => {
        const params = buildBlueBillQueryParams(formValues);
        return await listCheckBillInfo({
          pageNum: page.currentPage,
          pageSize: page.pageSize,
          ...params,
        });
      },
    },
  },
  rowConfig: { keyField: 'billId' },
  id: 'output-blue-bill-info-check-index',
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

function handleCheckAgree(record?: BlueBillInfo) {
  const rows = record ? [record] : tableApi.grid.getCheckboxRecords();
  const billIds = rows.map((row: BlueBillInfo) => row.billId);
  if (billIds.length === 0) {
    message.warning('请选择要审核的记录');
    return;
  }
  Modal.confirm({
    title: '提示',
    content: `是否确认审核通过选中的${billIds.length}条记录？`,
    onOk: async () => {
      try {
        await checkAgreeBillInfo(billIds.join(','));
        message.success('审核通过成功');
        await tableApi.reload();
      } catch (error) {
        console.error('审核通过失败:', error);
        message.error('审核通过失败');
      }
    },
  });
}

function handleCheckRefuse(record?: BlueBillInfo) {
  const rows = record ? [record] : tableApi.grid.getCheckboxRecords();
  const billIds = rows.map((row: BlueBillInfo) => row.billId);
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
        await checkRefuseBillInfo({ billIds: billIds.join(','), checkReason: reason });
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
  exportCheckBillInfo(buildBlueBillQueryParams(formValues));
}
</script>

<template>
  <Page :auto-content-height="true" content-class="flex gap-[8px] w-full">
    <BasicTable class="flex-1 overflow-hidden" table-title="蓝票审核列表">
      <template #toolbar-tools>
        <Space>
          <a-button v-access:code="['output:blueBillInfo:checkExport']" @click="handleExport">
            导出
          </a-button>
          <a-button type="primary" v-access:code="['output:blueBillInfo:checkAgree']" @click="handleCheckAgree()">
            批量审核通过
          </a-button>
          <a-button danger v-access:code="['output:blueBillInfo:checkRefuse']" @click="handleCheckRefuse()">
            批量审核拒绝
          </a-button>
        </Space>
      </template>
      <template #action="{ row }">
        <Space>
          <a-button type="link" v-access:code="['output:blueBillInfo:checkAgree']" @click="handleCheckAgree(row)">
            通过
          </a-button>
          <a-button type="link" danger v-access:code="['output:blueBillInfo:checkRefuse']" @click="handleCheckRefuse(row)">
            拒绝
          </a-button>
          <a-button type="link" v-access:code="['output:blueBillInfo:checkView']" @click="handleView(row)">
            查看
          </a-button>
          <a-button type="link" v-access:code="['output:blueBillInfo:checkSample']" @click="handleSample(row)">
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
