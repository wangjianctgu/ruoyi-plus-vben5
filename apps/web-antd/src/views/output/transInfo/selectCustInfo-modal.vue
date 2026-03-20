<script setup lang="ts">
import { ref } from 'vue';
import type { VbenFormProps } from '@vben/common-ui';
import type { VxeGridProps } from '#/adapter/vxe-table';
import { useVbenVxeGrid } from '#/adapter/vxe-table';
import { Page, useVbenModal } from '@vben/common-ui';

import { custInfoCompleteList } from '#/api/output/custInfo';
import { custInfoQuerySchema, custInfoColumns } from './data';

// 定义存储选中行数据的变量
const selectedRow = ref<any>(null);

const emit = defineEmits<{ reload: any }>();

const formOptions: VbenFormProps = {
  commonConfig: {
    labelWidth: 80,
    componentProps: {
      allowClear: true,
    },
  },
  schema: custInfoQuerySchema(),
  wrapperClass: 'grid-cols-1 md:grid-cols-2 lg:grid-cols-3',
  handleReset: async () => {
    const { formApi, reload } = tableApi;
    await formApi.resetForm();
    const formValues = formApi.form.values;
    formApi.setLatestSubmissionValues(formValues);
    await reload(formValues);
  },
};

const gridOptions: VxeGridProps = {
  radioConfig: {
    highlight: true,
    trigger: 'cell',
  },
  columns: custInfoColumns,
  height: 'auto',
  keepSource: true,
  pagerConfig: {},
  proxyConfig: {
    ajax: {
      query: async ({ page }, formValues = {}) => {
        return await custInfoCompleteList({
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
  id: 'output-custInfo-select',
};

const [BasicTable, tableApi] = useVbenVxeGrid({
  formOptions,
  gridOptions,
  gridEvents: {
    radioChange: ({ row }) => {
      selectedRow.value = row;
    },
    cellClick: ({ row }) => {
      // 点击行时选中该行
      tableApi.grid.setRadioRow(row);
      selectedRow.value = row;
    },
  },
});

const [BasicModal, modalApi] = useVbenModal({
  fullscreenButton: false,
  onClosed: handleClosed,
  onConfirm: handleConfirm,
  onOpenChange: async (isOpen) => {
    if (!isOpen) {
      return null;
    }
    modalApi.modalLoading(true);
    modalApi.modalLoading(false);
  },
});

async function handleConfirm() {
  try {
    modalApi.lock(true);
    // 将选中的行数据传递给父组件
    if (selectedRow.value) {
      emit('reload', selectedRow.value);
    }
    modalApi.close();
  } catch (error) {
    console.error(error);
  } finally {
    modalApi.lock(false);
  }
}

async function handleClosed() {
  selectedRow.value = null;
}
</script>

<template>
  <BasicModal class="w-[1200px]" title="选择购方客户">
    <Page>
      <BasicTable
        class="h-[500px] flex-1 overflow-hidden"
        table-title="客户信息列表"
      >
      </BasicTable>
    </Page>
  </BasicModal>
</template>
