<script setup lang="ts">
import { computed, ref } from 'vue';
import type { VbenFormProps } from '@vben/common-ui';
import type { VxeGridProps } from '#/adapter/vxe-table';
import { useVbenVxeGrid } from '#/adapter/vxe-table';
import { Page, useVbenModal } from '@vben/common-ui';
import { $t } from '@vben/locales';

import { columns as transCodeColumns, querySchemaModal } from '../transCode/data';
import { transCodeCompleteList } from '#/api/output/transCode';

// 创建新的列配置，排除操作列和不需要的列
const columns = computed(() => {
  if (!transCodeColumns) return [];
  // 过滤出需要的列
  const cols = transCodeColumns.filter((column: any) => {
    return !['action'].includes(column.field);
  });
  // 将第一列的类型从checkbox改为radio实现单选功能
  if (cols.length > 0 && cols[0] && cols[0].type === 'checkbox') {
    cols[0] = { ...cols[0], type: 'radio' };
  }
  return cols;
});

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
  schema: querySchemaModal(),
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
  radioConfig: {
    highlight: true,
    trigger: 'cell',
  },
  columns: columns.value,
  height: 'auto',
  keepSource: true,
  pagerConfig: {},
  proxyConfig: {
    ajax: {
      query: async ({ page }, formValues = {}) => {
        return await transCodeCompleteList({
          pageNum: page.currentPage,
          pageSize: page.pageSize,
          ...formValues,
        });
      },
    },
  },
  rowConfig: {
    keyField: 'transCodeId',
  },
  id: 'output-transCode-select',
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
  <BasicModal class="w-[1200px]" title="选择交易编码">
    <Page>
      <BasicTable
        class="h-[750px] flex-1 overflow-hidden"
        table-title="交易编码列表"
      >
      </BasicTable>
    </Page>
  </BasicModal>
</template>
