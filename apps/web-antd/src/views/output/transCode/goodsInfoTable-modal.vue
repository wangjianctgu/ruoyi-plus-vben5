<script setup lang="ts">
import { computed, ref } from 'vue';
import type { VbenFormProps } from '@vben/common-ui';
import type { VxeGridProps } from '#/adapter/vxe-table';
import { useVbenVxeGrid } from '#/adapter/vxe-table';
import { Page, useVbenModal } from '@vben/common-ui';
import { $t } from '@vben/locales';

import {
  columns as goodsInfoColumns,
  querySchemaModel,
} from '../goodsInfo/data';
import { goodList } from '#/api/output/goodsInfo';

// 创建一个新的querySchema，排除操作相关的字段
// const querySchema = (): VbenFormSchema[] => {
//   const originalSchema = goodsInfoQuerySchema();
//   // 过滤掉可能与操作相关的字段
//   return originalSchema.filter(field =>
//     !['action'].includes(field.fieldName)
//   );
// };

// 创建新的列配置，排除操作列
const columns = computed(() => {
  if (!goodsInfoColumns) return [];
  // 将第一列的类型从checkbox改为radio实现单选功能
  const cols = [
    ...goodsInfoColumns.filter((column) => column.field !== 'action'),
  ];
  if (cols.length > 0 && cols[0] && cols[0].type === 'checkbox') {
    cols[0] = { ...cols[0], type: 'radio' };
  }
  return cols;
});

// 定义存储选中行数据的变量
const selectedRow = ref<any>(null);

const emit = defineEmits<{ reload: any }>();

const isUpdate = ref(false);

const formOptions: VbenFormProps = {
  commonConfig: {
    labelWidth: 80,
    componentProps: {
      allowClear: true,
    },
  },
  schema: querySchemaModel(),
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
        return await goodList({
          pageNum: page.currentPage,
          pageSize: page.pageSize,
          ...formValues,
        });
      },
    },
  },
  rowConfig: {
    keyField: 'spbm',
  },
  id: 'output-goods-info-index',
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
    console.log('reload', selectedRow.value);

    if (selectedRow.value) {
      emit('reload', selectedRow.value);
    } else {
      // emit('reload');
    }
    modalApi.close();
  } catch (error) {
    console.error(error);
  } finally {
    modalApi.lock(false);
  }
}

async function handleClosed() {}
</script>

<template>
  <BasicModal class="w-[1200px]">
    <Page>
      <BasicTable
        class="h-[750px] flex-1 overflow-hidden"
        table-title="商品列表"
      >
      </BasicTable>
    </Page>
  </BasicModal>
</template>
