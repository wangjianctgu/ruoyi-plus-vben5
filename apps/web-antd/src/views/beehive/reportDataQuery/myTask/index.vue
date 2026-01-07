<script setup lang="ts">
import type { VbenFormProps } from '@vben/common-ui';

import type { VxeGridProps } from '#/adapter/vxe-table';
import type { TaskManagement } from '#/api/beehive/taskManagement/model';

import { Page } from '@vben/common-ui';

import { useVbenVxeGrid } from '#/adapter/vxe-table';
import { getTaskInstances } from '#/api/beehive/taskManagement';
import { getDictOptions } from '#/utils/dict';
import { renderDict } from '#/utils/render';
import { getSsIdFromPath } from '#/utils/ssid';

const ssId = getSsIdFromPath();

const formOptions: VbenFormProps = {
  // 搜索表单配置
  schema: [
    {
      component: 'Input',
      fieldName: 'taskTemplateId',
      label: '任务模板ID',
    },
    {
      component: 'DatePicker',
      fieldName: 'dataDate',
      label: '数据时间',
      componentProps: {
        valueFormat: 'YYYY-MM-DD',
      },
    },
    {
      component: 'Select',
      fieldName: 'taskStatus',
      label: '任务状态',
      componentProps: {
        options: getDictOptions('beehive_task_status'),
        placeholder: '请选择任务状态',
      },
    },
  ],
  wrapperClass: 'grid-cols-1 md:grid-cols-3',
};

const gridOptions: VxeGridProps<TaskManagement.TaskInstanceRecord> = {
  columns: [
    { type: 'seq', title: '序号', width: 60, align: 'center' },
    { title: '任务模板ID', field: 'taskTemplateId', width: 130 },
    { title: '任务模板名称', field: 'taskTemplateName', minWidth: 180 },
    { title: '数据时间', field: 'dataDate', width: 120 },
    {
      title: '任务状态',
      field: 'taskStatus',
      width: 120,
      slots: { default: 'taskStatus' },
    },
    { title: '任务下发时间', field: 'startTime', width: 180 },
  ],
  keepSource: true,
  pagerConfig: {},
  proxyConfig: {
    ajax: {
      query: async ({ page }, params) => {
        const res = await getTaskInstances({
          ...params,
          ssId,
          pageNum: page.currentPage,
          pageSize: page.pageSize,
        });
        return {
          rows: res.rows || [],
          total: res.total || 0,
        };
      },
    },
  },
};

const [BasicTable] = useVbenVxeGrid({
  formOptions,
  gridOptions,
});
</script>

<template>
  <Page auto-content-height>
    <BasicTable>
      <template #taskStatus="{ row }">
        <component
          :is="renderDict(row.taskStatus ?? '', 'beehive_task_status')"
        />
      </template>
    </BasicTable>
  </Page>
</template>
