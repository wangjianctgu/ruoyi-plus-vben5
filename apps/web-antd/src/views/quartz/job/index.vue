<script setup lang="ts">
import type { VbenFormProps } from '@vben/common-ui';

import type { VxeGridProps } from '#/adapter/vxe-table';
import type { Job } from '#/api/quartz/job/model';

import { Page, useVbenDrawer, useVbenModal } from '@vben/common-ui';
import { $t } from '@vben/locales';
import { getVxePopupContainer } from '@vben/utils';

import {
  Dropdown,
  Menu,
  MenuItem,
  Modal,
  Popconfirm,
  Space,
} from 'ant-design-vue';

import { useVbenVxeGrid, vxeCheckboxChecked } from '#/adapter/vxe-table';
import {
  changeJobStatus,
  delJob,
  jobExport,
  jobList,
  runJob,
} from '#/api/quartz/job';
import { TableSwitch } from '#/components/table';
import { commonDownloadExcel } from '#/utils/file/download';

import { columns, querySchema } from '../job/data';
import jobModal from '../job/job-modal.vue';
import jobInfoModal from '../job/job-info-modal.vue';
import jobLogModal from '../job/job-log-modal.vue';

const formOptions: VbenFormProps = {
  schema: querySchema(),
  commonConfig: {
    labelWidth: 100,
    componentProps: {
      allowClear: true,
    },
  },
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
  checkboxConfig: {
    highlight: true,
    reserve: true,
    trigger: 'default',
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
  headerCellConfig: {
    height: 44,
  },
  cellConfig: {
    height: 48,
  },
  rowConfig: {
    keyField: 'jobId',
  },
  id: 'quartz-job-index',
};

const [BasicTable, tableApi] = useVbenVxeGrid({
  formOptions,
  gridOptions,
});

const [JobModal, jobModalApi] = useVbenModal({
  connectedComponent: jobModal,
});

function handleAdd() {
  jobModalApi.setData({});
  jobModalApi.open();
}

function handleEdit(row: Job) {
  jobModalApi.setData({ id: row.jobId });
  jobModalApi.open();
}

async function handleDelete(row: Job) {
  if (row.jobId) {
    await delJob([row.jobId]);
    await tableApi.query();
  }
}

function handleMultiDelete() {
  const rows = tableApi.grid.getCheckboxRecords();
  const ids = rows.map((row: Job) => row.jobId);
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
  commonDownloadExcel(jobExport, '定时任务', tableApi.formApi.form.values);
}

async function handleRun(row: Job) {
  await runJob(row.jobId, row.jobGroup);
}

const [JobInfoModal, jobInfoModalApi] = useVbenModal({
  connectedComponent: jobInfoModal,
});

function handleView(row: Job) {
  jobInfoModalApi.setData({ jobId: row.jobId });
  jobInfoModalApi.open();
}

const [JobLogModal, jobLogModalApi] = useVbenModal({
  connectedComponent: jobLogModal,
});

function handleJobLog(row?: Job) {
  jobLogModalApi.setData({ jobId: row?.jobId });
  jobLogModalApi.open();
}
</script>

<template>
  <Page :auto-content-height="true">
    <BasicTable class="overflow-hidden" table-title="定时任务列表">
      <template #toolbar-tools>
        <Space>
          <a-button
            v-access:code="['quartz:job:query']"
            @click="() => handleJobLog({} as Job)"
          >
            日志
          </a-button>
          <a-button
            v-access:code="['quartz:job:export']"
            @click="handleDownloadExcel"
          >
            {{ $t('pages.common.export') }}
          </a-button>
          <a-button
            :disabled="!vxeCheckboxChecked(tableApi)"
            danger
            type="primary"
            v-access:code="['quartz:job:remove']"
            @click="handleMultiDelete"
          >
            {{ $t('pages.common.delete') }}
          </a-button>
          <!-- <a-button
            :disabled="!vxeCheckboxChecked(tableApi)"
            v-access:code="['quartz:job:edit']"
            @click="handleEdit"
          >
            {{ $t('pages.common.edit') }}
          </a-button> -->
          <a-button
            type="primary"
            v-access:code="['quartz:job:add']"
            @click="handleAdd"
          >
            {{ $t('pages.common.add') }}
          </a-button>
        </Space>
      </template>
      <template #status="{ row }">
        <TableSwitch
          v-model:value="row.status"
          :api="() => changeJobStatus(row.jobId!, row.status)"
          @reload="tableApi.query()"
        />
      </template>
      <template #action="{ row }">
        <Space>
          <ghost-button
            v-access:code="['quartz:job:edit']"
            @click.stop="handleEdit(row)"
          >
            {{ $t('pages.common.edit') }}
          </ghost-button>
          <Popconfirm
            :get-popup-container="getVxePopupContainer"
            placement="left"
            title="确认删除？"
            @confirm="handleDelete(row)"
          >
            <ghost-button
              danger
              v-access:code="['quartz:job:remove']"
              @click.stop=""
            >
              {{ $t('pages.common.delete') }}
            </ghost-button>
          </Popconfirm>
          <Dropdown>
            <template #overlay>
              <Menu>
                <MenuItem
                  v-access:code="['quartz:job:changeStatus']"
                  @click="handleRun(row)"
                >
                  执行一次
                </MenuItem>
                <MenuItem
                  v-access:code="['quartz:job:query']"
                  @click="handleView(row)"
                >
                  任务详情
                </MenuItem>
                <MenuItem
                  v-access:code="['quartz:job:query']"
                  @click="handleJobLog(row)"
                >
                  调度日志
                </MenuItem>
              </Menu>
            </template>
            <a-button size="small" type="link">
              {{ $t('pages.common.more') }}
            </a-button>
          </Dropdown>
        </Space>
      </template>
    </BasicTable>
    <JobModal @success="() => tableApi.reload()" />
    <JobInfoModal />
    <JobLogModal />
  </Page>
</template>
