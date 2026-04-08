<script setup lang="ts">
import type { VbenFormProps } from '@vben/common-ui';

import type { VxeGridProps } from '#/adapter/vxe-table';
import type { InputBillInfo } from '#/api/input/billInfo/model';

import { Page } from '@vben/common-ui';

import { Modal, Space, Upload, Select } from 'ant-design-vue';
import { h, ref } from 'vue';

import { useVbenVxeGrid, vxeCheckboxChecked } from '#/adapter/vxe-table';
import {
  applyDeduction,
  applyNoDeduction,
  cancelDeduction,
  cancelNoDeduction,
  checkInvoiceList,
  exportCheckInvoice,
  importCheckInvoice,
} from '#/api/input/checkInvoice';

import { buildQueryParams, columns, querySchema } from './data';

const noDeductionType = ref<string>('');

const noDeductionTypeOptions = [
  { label: '用于非应税项目', value: '1' },
  { label: '用于免税项目', value: '2' },
  { label: '用于集体福利或者个人消费', value: '3' },
  { label: '遭受非正常损失', value: '4' },
  { label: '其他', value: '5' },
];

defineOptions({
  name: 'CheckInvoice',
});

const formOptions: VbenFormProps = {
  commonConfig: {
    componentProps: {
      allowClear: true,
    },
    labelWidth: 100,
  },
  schema: querySchema(),
  wrapperClass: 'grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4',
};

const gridOptions: VxeGridProps = {
  checkboxConfig: {
    highlight: true,
    reserve: true,
  },
  columns,
  height: 'auto',
  keepSource: true,
  pagerConfig: {},
  proxyConfig: {
    ajax: {
      query: async ({ page }, formValues = {}) => {
        return await checkInvoiceList({
          pageNum: page.currentPage,
          pageSize: page.pageSize,
          ...buildQueryParams(formValues),
        });
      },
    },
  },
  rowConfig: {
    keyField: 'id',
  },
  id: 'input-check-invoice-index',
};

const [BasicTable, tableApi] = useVbenVxeGrid({
  formOptions,
  gridOptions,
});

// 导入
const handleImport = () => {
  Modal.confirm({
    title: '导入数据',
    content: h('div', [
      h('p', '请选择要导入的Excel文件'),
      h(
        Upload,
        {
          accept: '.xlsx,.xls',
          beforeUpload: async (file) => {
            try {
              await importCheckInvoice(file);
              tableApi.query();
            } catch (error) {
              console.error('导入失败:', error);
            }
            return false;
          },
        },
        () =>
          h(
            'button',
            { type: 'primary', style: { marginTop: '10px' } },
            '选择文件',
          ),
      ),
    ]),
    okText: '取消',
    cancelButtonProps: { style: { display: 'none' } },
  });
};

// 导出
const handleExport = () => {
  const rows = tableApi.grid.getCheckboxRecords();
  if (rows.length === 0) {
    return;
  }
  const ids = rows.map((row: InputBillInfo) => row.id);
  exportCheckInvoice({
    ids: ids.join(','),
  });
};

// 申请抵扣
const handleApplyDeduction = () => {
  const rows = tableApi.grid.getCheckboxRecords();
  if (rows.length === 0) {
    return;
  }
  const ids = rows.map((row: InputBillInfo) => row.id);
  Modal.confirm({
    title: '确认申请抵扣',
    content: `确定要申请抵扣选中的 ${ids.length} 张发票吗？`,
    onOk: async () => {
      try {
        await applyDeduction(ids);
        tableApi.query();
      } catch (error) {
        console.error('申请抵扣失败:', error);
      }
    },
  });
};

// 申请不抵扣
const handleApplyNoDeduction = () => {
  const rows = tableApi.grid.getCheckboxRecords();
  if (rows.length === 0) {
    return;
  }
  const ids = rows.map((row: InputBillInfo) => row.id);

  // 重置选择
  noDeductionType.value = '';

  Modal.confirm({
    title: '确认申请不抵扣',
    width: 500,
    content: () => {
      return h('div', { style: { padding: '20px 0' } }, [
        h('div', { style: { marginBottom: '16px' } }, `确定要申请不抵扣选中的 ${ids.length} 张发票吗？`),
        h('div', { style: { marginBottom: '10px' } }, '不抵扣类型：'),
        h(Select, {
          value: noDeductionType.value,
          placeholder: '请选择不抵扣类型',
          'onUpdate:value': (value: string) => {
            noDeductionType.value = value;
          },
          style: { width: '100%' },
          options: noDeductionTypeOptions,
        }),
      ]);
    },
    okText: '确定',
    cancelText: '取消',
    onOk: async () => {
      if (!noDeductionType.value) {
        Modal.error({
          title: '提示',
          content: '请选择不抵扣类型',
        });
        return Promise.reject();
      }
      try {
        await applyNoDeduction(ids);
        tableApi.query();
      } catch (error) {
        console.error('申请不抵扣失败:', error);
        return Promise.reject();
      }
    },
  });
};

// 撤销抵扣
const handleCancelDeduction = () => {
  const rows = tableApi.grid.getCheckboxRecords();
  if (rows.length === 0) {
    return;
  }
  const ids = rows.map((row: InputBillInfo) => row.id);
  Modal.confirm({
    title: '确认撤销抵扣',
    content: `确定要撤销抵扣选中的 ${ids.length} 张发票吗？`,
    onOk: async () => {
      try {
        await cancelDeduction(ids);
        tableApi.query();
      } catch (error) {
        console.error('撤销抵扣失败:', error);
      }
    },
  });
};

// 撤销不抵扣
const handleCancelNoDeduction = () => {
  const rows = tableApi.grid.getCheckboxRecords();
  if (rows.length === 0) {
    return;
  }
  const ids = rows.map((row: InputBillInfo) => row.id);
  Modal.confirm({
    title: '确认撤销不抵扣',
    content: `确定要撤销不抵扣选中的 ${ids.length} 张发票吗？`,
    onOk: async () => {
      try {
        await cancelNoDeduction(ids);
        tableApi.query();
      } catch (error) {
        console.error('撤销不抵扣失败:', error);
      }
    },
  });
};
</script>

<template>
  <Page auto-content-height>
    <BasicTable table-title="发票勾选">
      <template #toolbar-tools>
        <Space>
          <a-button
            :disabled="!vxeCheckboxChecked(tableApi)"
            class="text-green-600"
            @click="handleCancelNoDeduction"
          >
            撤销不抵扣
          </a-button>
          <a-button
            :disabled="!vxeCheckboxChecked(tableApi)"
            class="text-green-600"
            @click="handleCancelDeduction"
          >
            撤销抵扣
          </a-button>
          <a-button
            :disabled="!vxeCheckboxChecked(tableApi)"
            class="text-blue-600"
            @click="handleApplyDeduction"
          >
            申请抵扣
          </a-button>
          <a-button
            :disabled="!vxeCheckboxChecked(tableApi)"
            class="text-blue-600"
            @click="handleApplyNoDeduction"
          >
            申请不抵扣
          </a-button>
          <a-button class="text-green-600" @click="handleImport"> 导入 </a-button>
          <a-button
            :disabled="!vxeCheckboxChecked(tableApi)"
            class="text-green-600"
            @click="handleExport"
          >
            导出
          </a-button>
        </Space>
      </template>
    </BasicTable>
  </Page>
</template>