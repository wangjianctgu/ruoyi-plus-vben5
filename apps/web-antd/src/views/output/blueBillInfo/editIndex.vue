<script setup lang="ts">
import { useVbenVxeGrid } from '#/adapter/vxe-table';
import type { VbenFormProps } from '@vben/common-ui';
import type { VxeGridProps } from '#/adapter/vxe-table';
import { Modal, Space, message } from 'ant-design-vue';
import { Page, useVbenModal } from '@vben/common-ui';
import type { BlueBillInfo } from '#/api/output/blueBillInfo/model';
import {
  listEditBillInfo,
  commitBillInfo,
  undoBillInfo,
  exportEditBillInfo,
} from '#/api/output/blueBillInfo';

import { buildBlueBillQuerySchema, buildBlueBillColumns, buildBlueBillQueryParams } from './data';
import blueBillInfoViewModal from './blueBillInfo-view-modal.vue';
import blueBillInfoSampleModal from './blueBillInfo-sample-modal.vue';
import blueBillInfoEditModal from './blueBillInfo-edit-modal.vue';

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
        return await listEditBillInfo({
          pageNum: page.currentPage,
          pageSize: page.pageSize,
          ...params,
        });
      },
    },
  },
  rowConfig: { keyField: 'billId' },
  id: 'output-blue-bill-info-edit-index',
};

const [BasicTable, tableApi] = useVbenVxeGrid({ formOptions, gridOptions });

// ========== 弹窗组件 ==========
const [BlueBillInfoViewModal, viewModalApi] = useVbenModal({
  connectedComponent: blueBillInfoViewModal,
});

const [BlueBillInfoSampleModal, sampleModalApi] = useVbenModal({
  connectedComponent: blueBillInfoSampleModal,
});

const [BlueBillInfoEditModal, editModalApi] = useVbenModal({
  connectedComponent: blueBillInfoEditModal,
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

function handleEdit(record?: BlueBillInfo) {
  const rows = record ? [record] : tableApi.grid.getCheckboxRecords();
  if (rows.length === 0) {
    message.warning('请选择要修改的记录');
    return;
  }
  if (rows.length > 1) {
    message.warning('只能选择一条记录进行修改');
    return;
  }
  editModalApi.setData({ id: rows[0].billId });
  editModalApi.open();
}

function handleCommit(record?: BlueBillInfo) {
  const rows = record ? [record] : tableApi.grid.getCheckboxRecords();
  const billIds = rows.map((row: BlueBillInfo) => row.billId);
  if (billIds.length === 0) {
    message.warning('请选择要提交的记录');
    return;
  }

  Modal.confirm({
    title: '提示',
    content: `是否确认提交选中的${billIds.length}条记录？`,
    onOk: async () => {
      try {
        await commitBillInfo(billIds.join(','));
        message.success('提交成功');
        await tableApi.reload();
      } catch (error) {
        console.error('提交失败:', error);
        message.error('提交失败');
      }
    },
  });
}

function handleUndo(record?: BlueBillInfo) {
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
        await undoBillInfo(billIds.join(','));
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
  exportEditBillInfo(buildBlueBillQueryParams(formValues));
}
</script>

<template>
  <Page :auto-content-height="true" content-class="flex gap-[8px] w-full">
    <BasicTable class="flex-1 overflow-hidden" table-title="蓝票编辑列表">
      <template #toolbar-tools>
        <Space>
          <a-button type="primary" v-access:code="['output:blueBillInfo:editCommit']" @click="handleCommit()">
            批量提交
          </a-button>
          <a-button v-access:code="['output:blueBillInfo:editEdit']" @click="handleEdit()">
            修改
          </a-button>
          <a-button danger v-access:code="['output:blueBillInfo:editUndo']" @click="handleUndo()">
            批量撤销
          </a-button>
          <a-button v-access:code="['output:blueBillInfo:editExport']" @click="handleExport">
            导出
          </a-button>
        </Space>
      </template>
      <template #action="{ row }">
        <Space>
          <GhostButton v-access:code="['output:blueBillInfo:editCommit']" @click="handleCommit(row)">
            提交
          </GhostButton>
          <GhostButton v-access:code="['output:blueBillInfo:editEdit']" @click="handleEdit(row)">
            修改
          </GhostButton>
          <GhostButton danger v-access:code="['output:blueBillInfo:editUndo']" @click="handleUndo(row)">
            撤销
          </GhostButton>
          <GhostButton v-access:code="['output:blueBillInfo:editView']" @click="handleView(row)">
            查看
          </GhostButton>
          <GhostButton v-access:code="['output:blueBillInfo:editSample']" @click="handleSample(row)">
            票样
          </GhostButton>
        </Space>
      </template>
    </BasicTable>

    <!-- 查看详情弹窗 -->
    <BlueBillInfoViewModal @reload="tableApi.reload" />

    <!-- 编辑弹窗 -->
    <BlueBillInfoEditModal @reload="tableApi.reload" />

    <!-- 发票票样弹窗 -->
    <BlueBillInfoSampleModal />
  </Page>
</template>
