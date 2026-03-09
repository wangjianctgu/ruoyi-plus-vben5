<script setup lang="ts">
import type { Job } from '#/api/owl/job/model';

import { onActivated, ref, watch } from 'vue';
import { useRouter, useRoute } from 'vue-router';

import { Page, useVbenModal } from '@vben/common-ui';
import { getVxePopupContainer } from '@vben/utils';
import { useRefreshStore } from '@vben/stores';

import {
  Dropdown,
  Menu,
  MenuItem,
  Modal,
  Popconfirm,
  Space,
  Switch,
} from 'ant-design-vue';

import { useVbenVxeGrid, vxeCheckboxChecked } from '#/adapter/vxe-table';
import { delJob, exportJob, jobList, updateAutoRegFlag } from '#/api/owl/job';
import { commonDownloadExcel } from '#/utils/file/download';

import { columns, querySchema } from './data';
import launchModal from './launch-modal.vue';

const router = useRouter();
const route = useRoute();
const loading = ref(false);
const refreshStore = useRefreshStore();

const [BasicTable, tableApi] = useVbenVxeGrid({
  formOptions: {
    commonConfig: {
      componentProps: {
        allowClear: true,
      },
      labelWidth: 110,
    },
    schema: querySchema(),
    wrapperClass: 'grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4',
  },
  gridOptions: {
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
          return await jobList({
            pageNum: page.currentPage,
            pageSize: page.pageSize,
            ...formValues,
          });
        },
      },
    },
    rowConfig: {
      keyField: 'jobId',
    },
    id: 'owl-job-index',
  },
});

const [LaunchModal, launchModalApi] = useVbenModal({
  connectedComponent: launchModal,
});

function handleAdd() {
  router.push({ path: '/owl/job/edit' });
}

function showDateDialog(row?: Job) {
  let workIds: string[] = [];
  if (row && row.jobId) {
    workIds = [row.jobId];
  } else {
    const rows = tableApi.grid.getCheckboxRecords();
    workIds = rows
      .map((r: Job) => r.jobId)
      .filter((id): id is string => id !== undefined);
  }

  if (workIds.length === 0) {
    Modal.warning({
      title: '提示',
      content: '请选择要启动的流程',
    });
    return;
  }

  launchModalApi.setData({ workIds });
  launchModalApi.open();
}

function handleEdit(row: Job) {
  if (!row.jobId) {
    Modal.error({
      title: '错误',
      content: '流程ID不能为空',
    });
    return;
  }
  router.push({ path: `/owl/job/edit/${row.jobId}` });
}

async function handleDelete(row: Job) {
  await delJob([row.jobId!]);
  await tableApi.query();
}

function handleMultiDelete() {
  const rows = tableApi.grid.getCheckboxRecords();
  const ids = rows
    .map((row: Job) => row.jobId)
    .filter((id): id is string => id !== undefined);

  Modal.confirm({
    title: '提示',
    okType: 'danger',
    content: `确认删除选中的${ids.length}条记录吗？`,
    onOk: async () => {
      await delJob(ids);
      await tableApi.query();
    },
  });
}

function handleDownloadExcel() {
  commonDownloadExcel(exportJob, '定时流程管理', tableApi.formApi.form.values);
}

async function handleAutoRegFlagChange(row: Job, checked: boolean) {
  try {
    loading.value = true;
    await updateAutoRegFlag({
      jobId: row.jobId,
      jobName: row.jobName,
      runFreq: row.runFreq,
      autoRegFlag: checked ? '0' : '1',
    });
    await tableApi.query();
  } finally {
    loading.value = false;
  }
}

function handleJobLog(row: Job) {
  Modal.info({
    title: '提示',
    content: '调度日志功能待实现',
  });
}

// 页面激活时检查是否需要刷新（用于 keep-alive）
onActivated(() => {
  if (refreshStore.shouldRefresh('/owl/job')) {
    tableApi.query();
    refreshStore.clearRefresh();
  }
});

// 路由变化时检查是否需要刷新（用于非 keep-alive）
watch(
  () => route.path,
  (newPath) => {
    if (newPath === '/owl/job' && refreshStore.shouldRefresh('/owl/job')) {
      tableApi.query();
      refreshStore.clearRefresh();
    }
  },
);
</script>

<template>
  <Page auto-content-height>
    <BasicTable table-title="定时流程管理列表">
      <template #toolbar-tools>
        <Space>
          <a-button type="primary" @click="handleAdd">新增</a-button>
          <a-button
            :disabled="!vxeCheckboxChecked(tableApi)"
            @click="() => showDateDialog()"
          >
            启动
          </a-button>
          <a-button
            :disabled="!vxeCheckboxChecked(tableApi)"
            danger
            @click="handleMultiDelete"
          >
            删除
          </a-button>
          <a-button @click="handleDownloadExcel">导出</a-button>
        </Space>
      </template>
      <template #autoRegFlag="{ row }">
        <Switch
          :checked="row.autoRegFlag === '0'"
          :loading="loading"
          checked-children="已启动"
          un-checked-children="未启动"
          @change="(checked) => handleAutoRegFlagChange(row, checked)"
        />
      </template>
      <template #action="{ row }">
        <Space>
          <ghost-button @click="showDateDialog(row)">启动</ghost-button>
          <ghost-button @click="handleEdit(row)">修改</ghost-button>
          <Popconfirm
            :get-popup-container="getVxePopupContainer"
            placement="left"
            title="确认删除？"
            @confirm="handleDelete(row)"
          >
            <ghost-button danger @click.stop="">删除</ghost-button>
          </Popconfirm>
          <Dropdown>
            <ghost-button>更多</ghost-button>
            <template #overlay>
              <Menu>
                <MenuItem @click="handleJobLog(row)">调度日志</MenuItem>
              </Menu>
            </template>
          </Dropdown>
        </Space>
      </template>
    </BasicTable>
    <LaunchModal @reload="tableApi.query()" />
  </Page>
</template>
