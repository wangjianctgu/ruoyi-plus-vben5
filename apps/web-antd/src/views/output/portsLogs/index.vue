<script setup lang="ts">
import { useVbenVxeGrid } from '#/adapter/vxe-table';
import type { VbenFormProps } from '@vben/common-ui';
import type { VxeGridProps } from '#/adapter/vxe-table';
import { Page, useVbenDrawer } from '@vben/common-ui';
import { Space } from 'ant-design-vue';

import type { PortsLogs } from '#/api/output/portsLogs/model';
import { portsLogsExport, portsLogsList } from '#/api/output/portsLogs';
import { commonDownloadExcel } from '#/utils/file/download';

import { columns, querySchema } from './data';
import PortsLogsDrawerComp from './portsLogs-drawer.vue';

const formOptions: VbenFormProps = {
  commonConfig: {
    labelWidth: 120,
    componentProps: { allowClear: true },
  },
  schema: querySchema(),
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
  checkboxConfig: { highlight: true, reserve: true },
  columns,
  height: 'auto',
  keepSource: true,
  pagerConfig: {},
  proxyConfig: {
    ajax: {
      query: async ({ page }, formValues = {}) =>
        await portsLogsList({
          pageNum: page.currentPage,
          pageSize: page.pageSize,
          ...formValues,
        }),
    },
  },
  rowConfig: { keyField: 'plId' },
  id: 'output-portsLogs-index',
};

const [BasicTable, tableApi] = useVbenVxeGrid({ formOptions, gridOptions });
const [PortsLogsDrawer, drawerApi] = useVbenDrawer({
  connectedComponent: PortsLogsDrawerComp,
});

function handleView(record: PortsLogs) {
  drawerApi.setData({ id: record.plId });
  drawerApi.open();
}

function handleDownloadExcel() {
  commonDownloadExcel(portsLogsExport, 'ports-logs', tableApi.formApi.form.values);
}
</script>

<template>
  <Page :auto-content-height="true">
    <BasicTable :table-title="'\u63a5\u53e3\u65e5\u5fd7'">
      <template #toolbar-tools>
        <Space>
          <a-button
            v-access:code="['output:portsLogs:export']"
            @click="handleDownloadExcel"
          >
            {{ $t('pages.common.export') }}
          </a-button>
        </Space>
      </template>
      <template #action="{ row }">
        <Space>
          <ghost-button
            v-access:code="['output:portsLogs:view']"
            @click.stop="handleView(row)"
          >
            {{ $t('pages.common.view') }}
          </ghost-button>
        </Space>
      </template>
    </BasicTable>
    <PortsLogsDrawer @reload="tableApi.query()" />
  </Page>
</template>
