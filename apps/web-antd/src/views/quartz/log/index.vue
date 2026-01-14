<script setup lang="ts">
import type { VbenFormProps } from '@vben/common-ui';

import type { VxeGridProps } from '#/adapter/vxe-table';
import type { JobLog } from '#/api/quartz/jobLog/model';

import { onMounted } from 'vue';

import { Page, useVbenModal } from '@vben/common-ui';
import { $t } from '@vben/locales';

import { message, Modal, Space } from 'ant-design-vue';

import { useVbenVxeGrid, vxeCheckboxChecked } from '#/adapter/vxe-table';
import { getJob } from '#/api/quartz/job';
import {
  cleanJobLog,
  delJobLog,
  jobLogExport,
  jobLogList,
} from '#/api/quartz/jobLog';
import { commonDownloadExcel } from '#/utils/file/download';

import { columns, querySchema } from '../log/data';
import jobLogDetailModal from '../log/job-log-detail-modal.vue';

const props = defineProps<{
  jobId?: number;
}>();

const formOptions: VbenFormProps = {
  schema: querySchema(),
  commonConfig: {
    labelWidth: 80,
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
  fieldMappingTime: [
    [
      'createTime',
      ['params[beginTime]', 'params[endTime]'],
      ['YYYY-MM-DD 00:00:00', 'YYYY-MM-DD 23:59:59'],
    ],
  ],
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
        return await jobLogList({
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
    keyField: 'jobLogId',
  },
  id: 'quartz-job-log-index',
};

const [BasicTable, tableApi] = useVbenVxeGrid({
  formOptions,
  gridOptions,
});

const [JobLogDetailModal, jobLogDetailModalApi] = useVbenModal({
  connectedComponent: jobLogDetailModal,
});

function handleView(row: JobLog) {
  jobLogDetailModalApi.setData({ jobLogId: row.jobLogId });
  jobLogDetailModalApi.open();
}

function handleMultiDelete() {
  const rows = tableApi.grid.getCheckboxRecords();
  const ids = rows.map((row: JobLog) => row.jobLogId);
  Modal.confirm({
    title: '提示',
    okType: 'danger',
    content: `确认删除选中的${ids.length}条记录吗？`,
    onOk: async () => {
      await delJobLog(ids);
      await tableApi.query();
    },
  });
}

function handleClean() {
  Modal.confirm({
    title: '提示',
    okType: 'danger',
    content: '确认清空所有调度日志数据项吗？',
    onOk: async () => {
      await cleanJobLog();
      message.success('清空成功');
      await tableApi.query();
    },
  });
}

function handleDownloadExcel() {
  commonDownloadExcel(jobLogExport, '调度日志', tableApi.formApi.form.values, {
    fieldMappingTime: formOptions.fieldMappingTime,
  });
}

async function init() {
  if (props.jobId && props.jobId !== 0) {
    const job = await getJob(props.jobId);
    tableApi.formApi.form.setValues({
      jobName: job.jobName,
      jobGroup: job.jobGroup,
    });
    await tableApi.query();
  }
}

onMounted(() => {
  init();
});
</script>

<template>
  <Page :auto-content-height="true">
    <BasicTable class="overflow-hidden" table-title="调度日志列表">
      <template #toolbar-tools>
        <Space>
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
          <a-button
            danger
            v-access:code="['quartz:job:remove']"
            @click="handleClean"
          >
            清空
          </a-button>
        </Space>
      </template>
      <template #action="{ row }">
        <ghost-button
          v-access:code="['quartz:job:query']"
          @click.stop="handleView(row)"
        >
          详情
        </ghost-button>
      </template>
    </BasicTable>
    <JobLogDetailModal />
  </Page>
</template>
