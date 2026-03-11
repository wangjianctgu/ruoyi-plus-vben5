<script setup lang="ts">
import type { TaskManagement } from '#/api/beehive/taskManagement/model';

import { onMounted, ref } from 'vue';
import { useRoute } from 'vue-router';

import { Page, useVbenModal } from '@vben/common-ui';

import { message, Modal } from 'ant-design-vue';

import { useVbenVxeGrid } from '#/adapter/vxe-table';
import {
  changeTaskStatus,
  deleteTaskInstances,
  getTaskInstances,
  getTaskTemplatesForCombo,
} from '#/api/beehive/taskManagement';
import { getSsIdFromPath } from '#/utils/ssid';
import DeployTaskModal from '#/views/beehive/taskTemplate/deploy-task-modal.vue';

import { columns, querySchema } from './data';

const ssId = getSsIdFromPath();
const route = useRoute();
const taskTemplates = ref<TaskManagement.TaskTemplateCombo[]>([]);

const [DeployModal, deployModalApi] = useVbenModal({
  connectedComponent: DeployTaskModal,
});

const gridOptions = {
  checkboxConfig: {
    highlight: true,
    reserve: true,
  },
  columns,
  keepSource: true,
  pagerConfig: {},
  sortConfig: {
    defaultSort: { field: 'dataDate', order: 'desc' as const },
  },
  proxyConfig: {
    ajax: {
      query: async (
        { page, sort }: { page: any; sort: any },
        formValues: any = {},
      ) => {
        const params: TaskManagement.QueryParams = {
          pageNum: page.currentPage,
          pageSize: page.pageSize,
          ssId,
          orderByColumn: 'dataDate',
          isAsc: 'desc',
          ...formValues,
        };
        if (sort.field && sort.order) {
          params.orderByColumn = sort.field;
          params.isAsc = sort.order;
        }
        const response = await getTaskInstances(params);
        if (response.rows) {
          response.rows = response.rows.map((item: any) => {
            if (!item.taskTemplateName && item.taskTemplateId) {
              const template = taskTemplates.value.find(
                (t) => String(t.taskTemplateId) === String(item.taskTemplateId),
              );
              if (template) {
                item.taskTemplateName = template.taskTemplateName;
              }
            }
            return item;
          });
        }
        return response;
      },
    },
  },
  toolbarConfig: {
    custom: true,
    refresh: true,
    zoom: true,
  },
};

const [Grid, gridApi] = useVbenVxeGrid({
  gridOptions,
  formOptions: {
    schema: querySchema(),
  },
});

onMounted(async () => {
  // 获取任务模板列表用于下拉框
  const data = await getTaskTemplatesForCombo(ssId);
  taskTemplates.value = data;

  // 更新搜索表单中的模板选项并添加联动查询
  const options = data.map((item) => ({
    label: item.taskTemplateName,
    value: item.taskTemplateId,
  }));

  gridApi.formApi.updateSchema([
    {
      fieldName: 'taskTemplateId',
      componentProps: (prev: any) => ({
        ...prev,
        options,
        onChange: () => gridApi.reload(gridApi.formApi.form.values),
      }),
    },
    {
      fieldName: 'dataDate',
      componentProps: (prev: any) => ({
        ...prev,
        onChange: () => gridApi.reload(gridApi.formApi.form.values),
      }),
    },
    {
      fieldName: 'taskStatus',
      componentProps: (prev: any) => ({
        ...prev,
        onChange: () => gridApi.reload(gridApi.formApi.form.values),
      }),
    },
  ]);

  // 处理URL参数
  const taskTemplateId = route.query.taskTemplateId as string;
  if (taskTemplateId) {
    const template = data.find(
      (t) => String(t.taskTemplateId) === taskTemplateId,
    );
    if (template) {
      gridApi.formApi.setFieldValue('taskTemplateId', taskTemplateId);
      // 清理URL参数
      const { query: _query, ...rest } = route;
      window.history.replaceState(null, '', rest.path);
      // 触发初始查询
      gridApi.reload();
    }
  }
});

/** 下发新任务 */
function handleDeploy() {
  const formValues = gridApi.formApi.form.values;
  const templateId = formValues.taskTemplateId;

  if (!templateId) {
    message.warning('请先在搜索栏选择需要下发的任务模板');
    return;
  }

  const template = taskTemplates.value.find(
    (t) => String(t.taskTemplateId) === String(templateId),
  );

  // 默认日期为上月月底
  const today = new Date();
  today.setDate(0);
  const dataDate = `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, '0')}-${String(today.getDate()).padStart(2, '0')}`;

  deployModalApi.setData({
    taskTemplateId: template?.taskTemplateId || templateId,
    taskTemplateName: template?.taskTemplateName || '',
    dataDate: formValues.dataDate || dataDate,
  });
  deployModalApi.open();
}

/** 批量删除 */
async function handleDelete() {
  const rows = gridApi.grid.getCheckboxRecords();
  if (rows.length === 0) {
    message.warning('请选择要删除的任务');
    return;
  }

  if (rows.some((row) => row.taskStatus === 'ETL')) {
    message.error('选中的任务中包含正在ETL检查的任务，不能删除');
    return;
  }

  Modal.confirm({
    title: '确认删除',
    content: `是否确认删除${rows.length}个任务？`,
    onOk: async () => {
      const params = rows.map((row) => ({
        ssId,
        taskTemplateId: row.taskTemplateId,
        dataDate: row.dataDate,
      }));
      await deleteTaskInstances(params);
      message.success('删除成功');
      gridApi.reload();
    },
  });
}

/** 单行删除 */
function handleRowDelete(row: TaskManagement.TaskInstanceRecord) {
  if (row.taskStatus === 'ETL') {
    message.error('正在ETL检查的任务不能删除');
    return;
  }

  Modal.confirm({
    title: '确认删除',
    content: `是否确认删除任务 "${row.taskTemplateName}" 的实例？`,
    onOk: async () => {
      const params = [
        {
          ssId,
          taskTemplateId: row.taskTemplateId!,
          dataDate: row.dataDate!,
        },
      ];
      await deleteTaskInstances(params);
      message.success('删除成功');
      gridApi.reload();
    },
  });
}

/** 更改状态 */
function handleChangeStatus(
  row: TaskManagement.TaskInstanceRecord,
  targetStatus: string,
  actionName: string,
) {
  Modal.confirm({
    title: '确认操作',
    content: `是否确认执行 "${actionName}" 操作？`,
    onOk: async () => {
      await changeTaskStatus({
        ssId,
        taskTemplateId: row.taskTemplateId!,
        dataDate: row.dataDate!,
        taskStatus: targetStatus,
      });
      message.success(`${actionName}成功`);
      gridApi.reload();
    },
  });
}

const reload = () => {
  gridApi.reload();
};
</script>

<template>
  <Page auto-content-height>
    <Grid>
      <template #toolbar-tools>
        <div class="flex gap-2">
          <a-button type="primary" @click="handleDeploy">下发新任务</a-button>
          <a-button danger @click="handleDelete">删除任务</a-button>
        </div>
      </template>

      <template #action="{ row }">
        <div class="flex flex-wrap gap-2">
          <a-button
            v-if="row.taskStatus === 'READIED'"
            type="primary"
            size="small"
            @click="handleChangeStatus(row, 'INPUT', '填报')"
          >
            填报
          </a-button>
          <a-button
            v-if="row.taskStatus === 'FINISH'"
            size="small"
            @click="handleChangeStatus(row, 'INPUT', '重新填报')"
          >
            重新填报
          </a-button>
          <a-button
            v-if="row.taskStatus === 'ETL' || row.taskStatus === 'INIT'"
            size="small"
            @click="handleChangeStatus(row, 'CANCEL', '取消')"
          >
            取消
          </a-button>
          <a-button
            v-if="row.taskStatus === 'CANCELED'"
            size="small"
            @click="handleChangeStatus(row, 'READY', '重新下发')"
          >
            重新下发
          </a-button>
          <a-button
            v-if="row.taskStatus === 'INPUT'"
            size="small"
            @click="handleChangeStatus(row, 'LOCK', '锁定')"
          >
            锁定
          </a-button>
          <a-button
            v-if="row.taskStatus === 'LOCK'"
            size="small"
            @click="handleChangeStatus(row, 'FINISH', '完成')"
          >
            完成
          </a-button>
          <a-button
            v-if="row.taskStatus !== 'ETL'"
            danger
            size="small"
            @click="handleRowDelete(row)"
          >
            删除
          </a-button>
        </div>
      </template>
    </Grid>

    <DeployModal @reload="reload" />
  </Page>
</template>

<style scoped>
:deep(.ant-btn-link) {
  padding: 0 4px;
}
</style>
