<script setup lang="ts">
import type { Job } from '#/api/owl/job/model';

import { ref } from 'vue';
import { useRouter } from 'vue-router';

import { Page, useVbenModal } from '@vben/common-ui';

import { Modal, Space } from 'ant-design-vue';

import { useVbenVxeGrid, vxeCheckboxChecked } from '#/adapter/vxe-table';
import { jobOnlyRun } from '#/api/owl/jobOnlyRun';
import { manualLaunchCheck } from '#/api/owl/manualLaunchCheck';

import { columns, querySchema } from './data';
import launchModal from './launch-modal.vue';

const router = useRouter();
const loading = ref(false);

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
          return await jobOnlyRun({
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
    id: 'owl-manual-launch-check-index',
  },
});

const [LaunchModal, launchModalApi] = useVbenModal({
  connectedComponent: launchModal,
});

function showDateDialog(row?: Job) {
  let jobIds: string[] = [];
  if (row && row.jobId) {
    jobIds = [row.jobId];
  } else {
    const rows = tableApi.grid.getCheckboxRecords();
    jobIds = rows
      .map((r: Job) => r.jobId)
      .filter((id): id is string => id !== undefined);
  }

  if (jobIds.length === 0) {
    Modal.warning({
      title: '提示',
      content: '请选择要启动的流程',
    });
    return;
  }

  launchModalApi.setData({ jobIds });
  launchModalApi.open();
}

function handleJobLog(row: Job) {
  const jobId = row.jobId || '0';
  router.push(`/owl/owlJobLogger/index/${jobId}`);
}
</script>

<template>
  <Page auto-content-height>
    <BasicTable table-title="手动启动检查">
      <template #toolbar-tools>
        <Space>
          <a-button
            :disabled="!vxeCheckboxChecked(tableApi)"
            type="primary"
            @click="() => showDateDialog()"
          >
            启动
          </a-button>
        </Space>
      </template>
      <template #action="{ row }">
        <Space>
          <ghost-button @click="showDateDialog(row)">启动</ghost-button>
          <ghost-button @click="handleJobLog(row)">调度日志</ghost-button>
        </Space>
      </template>
    </BasicTable>
    <LaunchModal @reload="tableApi.query()" />
  </Page>
</template>