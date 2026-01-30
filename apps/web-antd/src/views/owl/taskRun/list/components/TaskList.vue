<script setup lang="ts">
import type { VxeGridProps } from '#/adapter/vxe-table';
import type { OwlTimedTask } from '#/api/owl/owlTimedTask/model';

import { ref } from 'vue';

import { useVbenVxeGrid } from '#/adapter/vxe-table';
import { owlTimedTaskList } from '#/api/owl/owlTimedTask';

const emit = defineEmits<{
  selectionChange: [taskId: string];
}>();

const selectedTaskId = ref<string>('');

const formOptions = {
  commonConfig: {
    labelWidth: 110,
    componentProps: {
      allowClear: true,
    },
  },
  schema: [
    {
      component: 'Input',
      fieldName: 'taskId',
      label: '编号/名称',
    },
  ],
  wrapperClass: 'grid-cols-1 md:grid-cols-2 lg:grid-cols-3',
};

const gridOptions: VxeGridProps = {
  checkboxConfig: {
    highlight: true,
    reserve: true,
  },
  columns: [
    { type: 'checkbox', width: 60 },
    {
      title: '任务编号',
      field: 'taskId',
      width: 180,
      showOverflow: 'tooltip',
    },
    {
      title: '任务名称',
      field: 'taskName',
      width: 220,
      showOverflow: 'tooltip',
    },
    {
      title: '任务类型',
      field: 'runFreq',
      width: 150,
      showOverflow: 'tooltip',
    },
  ],
  height: 'auto',
  keepSource: true,
  pagerConfig: {},
  proxyConfig: {
    ajax: {
      query: async ({ page }, formValues = {}) => {
        return await owlTimedTaskList({
          pageNum: page.currentPage,
          pageSize: page.pageSize,
          ...formValues,
        });
      },
    },
  },
  rowConfig: {
    keyField: 'taskId',
    isCurrent: true,
  },
  id: 'owl-taskRun-task-list',
};

const [BasicTable, tableApi] = useVbenVxeGrid({
  formOptions,
  gridOptions,
  gridEvents: {
    checkboxChange: ({ records }) => {
      handleSelectionChange(records);
    },
    cellClick: (e) => {
      const { row } = e;
      if (selectedTaskId.value === row.taskId) {
        return;
      }
      tableApi.grid.clearCheckboxRow();
      tableApi.grid.setCheckboxRow(row, true);
      handleSelectionChange([row]);
    },
  },
});

function handleSelectionChange(records: OwlTimedTask[]) {
  if (records.length > 1) {
    tableApi.grid.clearCheckboxRow();
    tableApi.grid.setCheckboxRow(records[records.length - 1], true);
    selectedTaskId.value = records[records.length - 1].taskId!;
  } else if (records.length === 1) {
    selectedTaskId.value = records[0].taskId!;
  } else {
    selectedTaskId.value = '';
  }
  emit('selectionChange', selectedTaskId.value);
}
</script>

<template>
  <div id="task-run-task-list">
    <BasicTable table-title="任务列表" />
  </div>
</template>

<style lang="scss" scoped></style>