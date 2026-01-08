<script setup lang="ts">
import type { VbenFormProps } from '@vben/common-ui';

import type { VxeGridProps } from '#/adapter/vxe-table';
import type { ReportSetDetail } from '#/api/beehive/reportSetDetail/model';

import { Page } from '@vben/common-ui';
import { getVxePopupContainer } from '@vben/utils';

import { Modal, Popconfirm, Space } from 'ant-design-vue';

import { useVbenVxeGrid, vxeCheckboxChecked } from '#/adapter/vxe-table';
import {
  delReportSetDetail,
  exportReportSetDetail,
  listReportSetDetail,
} from '#/api/beehive/reportSetDetail';
import { commonDownloadExcel } from '#/utils/file/download';

import { columns, querySchema } from './data';

const formOptions: VbenFormProps = {
  commonConfig: {
    labelWidth: 100,
    componentProps: {
      allowClear: true,
    },
  },
  schema: querySchema(),
  wrapperClass: 'grid-cols-1 md:grid-cols-2 lg:grid-cols-4',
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
        return await listReportSetDetail({
          pageNum: page.currentPage,
          pageSize: page.pageSize,
          ...formValues,
        });
      },
    },
  },
  rowConfig: {
    keyField: 'brsdId',
  },
  id: 'beehive-report-set-detail-index',
};

const [BasicTable, tableApi] = useVbenVxeGrid({
  formOptions,
  gridOptions,
});

async function handleDelete(row: ReportSetDetail.DetailRecord) {
  await delReportSetDetail(String(row.brsdId));
  await tableApi.query();
}

function handleMultiDelete() {
  const rows = tableApi.grid.getCheckboxRecords();
  const ids = rows.map((row: ReportSetDetail.DetailRecord) =>
    String(row.brsdId),
  );
  const names = rows.map((row: ReportSetDetail.DetailRecord) => row.reportName);
  Modal.confirm({
    title: '提示',
    okType: 'danger',
    content: `确认删除报表名称为"${names.join(', ')}"的数据项？`,
    onOk: async () => {
      await delReportSetDetail(ids);
      await tableApi.query();
    },
  });
}

function handleDownloadExcel() {
  commonDownloadExcel(
    exportReportSetDetail,
    '报文集明细',
    tableApi.formApi.form.values,
  );
}
</script>

<template>
  <Page auto-content-height>
    <BasicTable table-title="报文集明细">
      <template #toolbar-tools>
        <Space>
          <a-button
            v-access:code="['beehive:reportSetDetail:export']"
            @click="handleDownloadExcel"
          >
            导出
          </a-button>
          <a-button
            :disabled="!vxeCheckboxChecked(tableApi)"
            danger
            type="primary"
            v-access:code="['beehive:reportSetDetail:remove']"
            @click="handleMultiDelete"
          >
            删除
          </a-button>
        </Space>
      </template>
      <template #action="{ row }">
        <Popconfirm
          :get-popup-container="getVxePopupContainer"
          placement="left"
          title="确认删除？"
          @confirm="handleDelete(row)"
        >
          <GhostButton
            danger
            v-access:code="['beehive:reportSetDetail:remove']"
            @click.stop=""
          >
            删除
          </GhostButton>
        </Popconfirm>
      </template>
    </BasicTable>
  </Page>
</template>
