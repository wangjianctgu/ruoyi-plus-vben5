<script setup lang="ts">
import type { VbenFormProps } from '@vben/common-ui';

import type { VxeGridProps } from '#/adapter/vxe-table';
import type { Task } from '#/api/owl/task/model';

import { useRouter } from 'vue-router';

import { Page } from '@vben/common-ui';

import { Modal, Popconfirm, Space } from 'ant-design-vue';

import { useVbenVxeGrid, vxeCheckboxChecked } from '#/adapter/vxe-table';
import { taskExport, taskList, taskRemove } from '#/api/owl/task';
import { commonDownloadExcel } from '#/utils/file/download';

import { columns, querySchema } from './data';

const router = useRouter();

const formOptions: VbenFormProps = {
  commonConfig: {
    labelWidth: 80,
    componentProps: {
      allowClear: true,
    },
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
        return await taskList({
          pageNum: page.currentPage,
          pageSize: page.pageSize,
          ...formValues,
        });
      },
    },
  },
  rowConfig: {
    keyField: 'taskId',
  },
  id: 'owl-task-index',
};

const [BasicTable, tableApi] = useVbenVxeGrid({
  formOptions,
  gridOptions,
});

/** 新增按钮操作 */
function handleAdd() {
  router.push({ path: '/owl/task/edit' });
}

/** 修改按钮操作 */
function handleEdit(row: Task) {
  if (!row.taskId) {
    Modal.error({
      title: '错误',
      content: '任务ID不能为空',
    });
    return;
  }
  router.push({ path: `/owl/task/edit/${row.taskId}` });
}

/** 复制按钮操作 */
function handleCopy(row: Task) {
  if (!row.taskId) {
    Modal.error({
      title: '错误',
      content: '任务ID不能为空',
    });
    return;
  }
  router.push({
    path: '/owl/task/edit',
    query: {
      copyData: JSON.stringify({
        taskType: row.taskType,
        checkFlagType: row.checkFlagType,
        ftpServerId: row.ftpServerId,
        localDir: row.localDir,
        fileFlagName: row.fileFlagName,
        dbSourceId: row.dbSourceId,
        dbFlagSql: row.dbFlagSql,
        fileName: row.fileName,
        dbSql: row.dbSql,
        clearDataSql: row.clearDataSql,
        targetTable: row.targetTable,
        configInfo: row.configInfo,
        timeOut: row.timeOut,
        serverName: row.serverName,
        retryTimes: row.retryTimes,
        ssId: row.ssId,
      }),
    },
  });
}

/** 删除按钮操作 */
async function handleDelete(row: Task) {
  if (!row.taskId) {
    Modal.error({
      title: '错误',
      content: '任务ID不能为空',
    });
    return;
  }
  await taskRemove([row.taskId]);
  await tableApi.query();
}

/** 批量删除按钮操作 */
function handleMultiDelete() {
  const rows = tableApi.grid.getCheckboxRecords();
  const ids = rows.map((row: Task) => row.taskId);
  Modal.confirm({
    title: '提示',
    okType: 'danger',
    content: `确认删除选中的${ids.length}条记录吗？`,
    onOk: async () => {
      await taskRemove(ids);
      await tableApi.query();
    },
  });
}

function handleDownloadExcel() {
  commonDownloadExcel(taskExport, '任务数据', tableApi.formApi.form.values);
}
</script>

<template>
  <Page :auto-content-height="true">
    <BasicTable table-title="任务列表">
      <template #toolbar-tools>
        <Space>
          <a-button @click="handleDownloadExcel">导出</a-button>
          <a-button
            :disabled="!vxeCheckboxChecked(tableApi)"
            danger
            type="primary"
            @click="handleMultiDelete"
          >
            删除
          </a-button>
          <a-button type="primary" @click="handleAdd">新增</a-button>
        </Space>
      </template>
      <template #action="{ row }">
        <Space>
          <ghost-button @click.stop="handleEdit(row)">修改</ghost-button>
          <ghost-button @click.stop="handleCopy(row)">复制</ghost-button>
          <Popconfirm
            placement="left"
            title="确认删除？"
            @confirm="handleDelete(row)"
          >
            <ghost-button danger @click.stop="">删除</ghost-button>
          </Popconfirm>
        </Space>
      </template>
    </BasicTable>
  </Page>
</template>
