<script setup lang="ts">
import type { VbenFormProps } from '@vben/common-ui';

import type { VxeGridProps } from '#/adapter/vxe-table';

import { Page, useVbenDrawer } from '@vben/common-ui';

import { useVbenVxeGrid } from '#/adapter/vxe-table';
import { apiLogList } from '#/api/input/apiLog';

import ApiLogDetailDrawer from './api-log-detail-drawer.vue';
import { columns, querySchema } from './data';

const formOptions: VbenFormProps = {
  commonConfig: {
    labelWidth: 110,
    componentProps: {
      allowClear: true,
    },
  },
  schema: querySchema(),
  wrapperClass: 'grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4',
};

const gridOptions: VxeGridProps = {
  columns,
  height: 'auto',
  keepSource: true,
  pagerConfig: {},
  proxyConfig: {
    ajax: {
      query: async ({ page }, formValues = {}) => {
        return await apiLogList({
          pageNum: page.currentPage,
          pageSize: page.pageSize,
          ...formValues,
        });
      },
    },
  },
  rowConfig: {
    keyField: 'id',
  },
  id: 'input-api-log',
};

const [BasicTable] = useVbenVxeGrid({
  formOptions,
  gridOptions,
});

const [DetailDrawer, detailDrawerApi] = useVbenDrawer({
  connectedComponent: ApiLogDetailDrawer,
});

function handleViewDetail(row: any) {
  detailDrawerApi.setData({ id: row.id });
  detailDrawerApi.open();
}
</script>

<template>
  <Page auto-content-height>
    <BasicTable table-title="税局调用日志">
      <template #action="{ row }">
        <a-button
          type="link"
          size="small"
          v-access:code="['input:apiLog:query']"
          @click="handleViewDetail(row)"
        >
          详情
        </a-button>
      </template>
    </BasicTable>
    <DetailDrawer />
  </Page>
</template>
