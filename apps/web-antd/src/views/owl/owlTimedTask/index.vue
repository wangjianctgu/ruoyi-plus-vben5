<script setup lang="ts">
import type { VbenFormProps } from '@vben/common-ui';
import type { VxeGridProps } from '#/adapter/vxe-table';

import { reactive, ref } from 'vue';
import { message, Modal } from 'ant-design-vue';
import dayjs from 'dayjs';

import { Page, useVbenDrawer } from '@vben/common-ui';

import { useVbenVxeGrid } from '#/adapter/vxe-table';
import { GhostButton } from '#/components/global';
import {
  owlTimedTaskList,
  delOwlTimedTask,
  addOwlTimedTask,
  updateOwlTimedTask,
  updateAutoRegFlag,
  manualLaunchCheck,
} from '#/api/owl/owlTimedTask';
import { listAllTask } from '#/api/owl/task';
import { listAllCalendar } from '#/api/system/workCalendar';

import { columns, querySchema } from './data';
import timedTaskModal from './timed-task-modal.vue';

const buttonLoading = ref(false);
const selectedRowKeys = ref<string[]>([]);

const formOptions: VbenFormProps = {
  commonConfig: {
    labelWidth: 100,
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
  },
  id: 'owl-timed-task-index',
};

const [BasicTable, tableApi] = useVbenVxeGrid({
  formOptions,
  gridOptions,
});

const [TimedTaskModal, modalApi] = useVbenDrawer({
  connectedComponent: timedTaskModal,
});
  connectedComponent: timedTaskModal,
});

function handleAdd() {
  modalApi.setData({});
  modalApi.open();
}

function handleEdit(record: any) {
  modalApi.setData({ id: record.taskId });
  modalApi.open();
}

async function handleDelete(row: any) {
  Modal.confirm({
    title: '提示',
    content: `是否确认删除定时任务管理编号为"${row.taskId}"的数据项？`,
    okText: '确定',
    cancelText: '取消',
    onOk: async () => {
      await delOwlTimedTask([row.taskId]);
      await tableApi.query();
    },
  });
}

function handleMultiDelete() {
  const rows = tableApi.grid.getCheckboxRecords();
  const ids = rows.map((row: any) => row.taskId);
  if (ids.length === 0) {
    return;
  }
  Modal.confirm({
    title: '提示',
    okType: 'danger',
    content: `确认删除选中的${ids.length}条记录吗？`,
    onOk: async () => {
      await delOwlTimedTask(ids);
      await tableApi.query();
    },
  });
}

async function handleAutoRegFlagChange(row: any) {
  try {
    await updateAutoRegFlag({
      taskId: row.taskId,
      taskName: row.taskName,
      runFreq: row.runFreq,
      autoRegFlag: row.autoRegFlag,
    });
    message.success('启动自动运行成功');
    await tableApi.query();
  } catch (error) {
    console.error('启动自动运行失败', error);
  }
}

const manualJob = reactive<{ dataDate?: dayjs.Dayjs; workIds?: string[] }>({});
const launchModalVisible = ref(false);

function handleLaunchRow(row: any) {
  manualJob.workIds = [row.taskId];
  launchModalVisible.value = true;
}

function handleLaunchBatch() {
  const rows = tableApi.grid.getCheckboxRecords();
  const ids = rows.map((row: any) => row.taskId);
  if (ids.length === 0) {
    message.warning('请选择要启动的任务');
    return;
  }
  manualJob.workIds = ids;
  launchModalVisible.value = true;
}

async function manualSubmit() {
  try {
    await manualLaunchCheck({
      ...manualJob,
      dataDate: manualJob.dataDate ? manualJob.dataDate.format('YYYY-MM-DD') : undefined,
    });
    message.success('启动成功');
    launchModalVisible.value = false;
    manualJob.dataDate = undefined;
    manualJob.workIds = undefined;
  } catch (error) {
    console.error('启动失败', error);
  }
}

function manualCancel() {
  launchModalVisible.value = false;
  manualJob.dataDate = undefined;
  manualJob.workIds = undefined;
}
</script>

<template>
  <Page auto-content-height>
    <BasicTable table-title="定时任务管理列表">
      <template #toolbar-tools>
        <Space>
          <a-button type="primary" @click="handleAdd">新增</a-button>
          <a-button type="primary" @click="handleLaunchBatch">批量启动</a-button>
          <a-button danger @click="handleMultiDelete">批量删除</a-button>
        </Space>
      </template>
      <template #autoRegFlag="{ row }">
        <a-switch
          v-model:checked="row.autoRegFlag"
          :checkedValue="'1'"
          :unCheckedValue="'0'"
          @change="handleAutoRegFlagChange(row)"
        />
      </template>
      <template #action="{ row }">
        <Space>
          <GhostButton @click.stop="handleLaunchRow(row)">启动</GhostButton>
          <GhostButton @click.stop="handleEdit(row)">修改</GhostButton>
          <Popconfirm title="确定删除吗？" @confirm="handleDelete(row)">
            <GhostButton danger @click.stop="">删除</GhostButton>
          </Popconfirm>
        </Space>
      </template>
    </BasicTable>

    <!-- 启动日期选择弹窗 -->
    <a-modal v-model:open="launchModalVisible" title="选择日期" width="400px" @ok="manualSubmit" @cancel="manualCancel">
      <FormItem>
        <FormItem style="text-align: center">
          <a-date-picker v-model:value="manualJob.dataDate" placeholder="选择日期" style="width: 100%" />
        </FormItem>
      </FormItem>
    </a-modal>
  </Page>
</template>
