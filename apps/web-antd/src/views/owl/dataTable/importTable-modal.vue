<script setup lang="ts">
import type { VbenFormProps } from '@vben/common-ui';

import type { VxeGridProps } from '#/adapter/vxe-table';

import { useVbenModal } from '@vben/common-ui';

import { message } from 'ant-design-vue';

import { useVbenVxeGrid } from '#/adapter/vxe-table';
import {
  getDataSourceNames,
  importTable,
  listAllDbTable,
} from '#/api/owl/dataTable';

const emit = defineEmits<{ reload: [] }>();

const formOptions: VbenFormProps = {
  schema: [
    {
      label: '数据源',
      fieldName: 'dataName',
      component: 'Select',
      defaultValue: 'master',
    },
    {
      label: '表名称',
      fieldName: 'tableName',
      component: 'Input',
    },
    {
      label: '表描述',
      fieldName: 'tableComment',
      component: 'Input',
    },
  ],
  commonConfig: {
    labelWidth: 60,
  },
  showCollapseButton: false,
  wrapperClass: 'grid-cols-1 md:grid-cols-2 lg:grid-cols-3',
};

const gridOptions: VxeGridProps = {
  checkboxConfig: {
    highlight: true,
    reserve: true,
    trigger: 'row',
  },
  columns: [
    {
      type: 'checkbox',
      width: 60,
    },
    {
      title: '表名称',
      field: 'tableName',
      align: 'left',
      minWidth: 150,
      showOverflow: 'tooltip',
    },
    {
      title: '表描述',
      field: 'tableComment',
      align: 'left',
      minWidth: 150,
      showOverflow: 'tooltip',
    },
    {
      title: '创建时间',
      field: 'createTime',
      width: 160,
    },
    {
      title: '更新时间',
      field: 'updateTime',
      width: 160,
    },
  ],
  keepSource: true,
  height: 400,
  pagerConfig: {},
  proxyConfig: {
    ajax: {
      query: async ({ page }, formValues = {}) => {
        return await listAllDbTable({
          pageNum: page.currentPage,
          pageSize: page.pageSize,
          ...formValues,
        });
      },
    },
  },
  rowConfig: {
    keyField: 'tableName',
    isHover: true,
  },
  toolbarConfig: {
    enabled: false,
  },
};

const [BasicTable, tableApi] = useVbenVxeGrid({ formOptions, gridOptions });

const [BasicModal, modalApi] = useVbenModal({
  class: 'w-[800px]',
  onOpenChange: async (isOpen) => {
    if (!isOpen) {
      tableApi.grid?.clearCheckboxRow();
      return null;
    }
    const ret = await getDataSourceNames();
    const dataSourceOptions = ret.map((item) => ({ label: item, value: item }));
    tableApi.formApi.updateSchema([
      {
        fieldName: 'dataName',
        componentProps: {
          options: dataSourceOptions,
        },
      },
    ]);
  },
  onConfirm: handleImport,
});

async function handleImport() {
  try {
    const records = tableApi.grid.getCheckboxRecords();
    const tables = records.map((item: any) => item.tableName);
    if (tables.length === 0) {
      message.error('请选择要导入的表');
      return;
    }
    modalApi.modalLoading(true);
    const { dataName } = await tableApi.formApi.getValues();
    await importTable(tables.join(','), dataName);
    message.success('导入成功');
    emit('reload');
    modalApi.close();
  } catch (error) {
    console.error(error);
  } finally {
    modalApi.modalLoading(false);
  }
}
</script>

<template>
  <BasicModal title="导入表" :confirm-text="'确定'">
    <BasicTable />
  </BasicModal>
</template>