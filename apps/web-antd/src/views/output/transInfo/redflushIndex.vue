<script setup lang="ts">
import { ref } from 'vue';

import { useVbenVxeGrid } from '#/adapter/vxe-table';
import type { VbenFormProps } from '@vben/common-ui';
import type { VxeGridProps } from '#/adapter/vxe-table';
import { Space } from 'ant-design-vue';
import { Page, useVbenDrawer } from '@vben/common-ui';
import type { TransInfo } from '#/api/output/transInfo/model';
import {
  transInfoRedflushList,
  transInfoExport,
} from '#/api/output/transInfo';

import { commonDownloadExcel } from '#/utils/file/download';
import { columns, querySchema } from './data';
import transInfoViewDrawer from './transInfo-view-drawer.vue';

const formOptions: VbenFormProps = {
  commonConfig: {
    labelWidth: 100,
    componentProps: {
      allowClear: true,
    },
  },
  schema: querySchema().filter((item) =>
    ['jylsh', 'qqrqRange', 'jyrqRange', 'xsfmc', 'xsfnsrsbh', 'fkzh', 'gmfmc', 'gmfnsrsbh', 'khlx', 'spbm', 'xmmc', 'hsbz', 'kplx', 'fpzl', 'issueType', 'isReverse', 'dataSource'].includes(item.fieldName as string)
  ),
  wrapperClass: 'grid-cols-1 md:grid-cols-2 lg:grid-cols-4',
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
    trigger: 'cell',
  },
  columns,
  height: 'auto',
  keepSource: true,
  pagerConfig: {},
  proxyConfig: {
    ajax: {
      query: async ({ page }, formValues = {}) => {
        const params = { ...formValues };
        if (params.qqrqRange && Array.isArray(params.qqrqRange)) {
          params.qqrqBegin = params.qqrqRange[0];
          params.qqrqEnd = params.qqrqRange[1];
          delete params.qqrqRange;
        }
        if (params.jyrqRange && Array.isArray(params.jyrqRange)) {
          params.jyrqBegin = params.jyrqRange[0];
          params.jyrqEnd = params.jyrqRange[1];
          delete params.jyrqRange;
        }
        return await transInfoRedflushList({
          pageNum: page.currentPage,
          pageSize: page.pageSize,
          ...params,
        });
      },
    },
  },
  rowConfig: {
    keyField: 'jylsh',
  },
  id: 'output-trans-info-redflush',
};

const [BasicTable, tableApi] = useVbenVxeGrid({
  formOptions,
  gridOptions,
});
const [TransInfoViewDrawer, drawerApi] = useVbenDrawer({
  connectedComponent: transInfoViewDrawer,
});

// 查看详情
function handleView(record: TransInfo) {
  drawerApi.setData({ id: record.jylsh });
  drawerApi.open();
}

// 导出
function handleDownloadExcel() {
  commonDownloadExcel(transInfoExport, '红冲列表', tableApi.formApi.form.values);
}
</script>

<template>
  <Page :auto-content-height="true" content-class="flex gap-[8px] w-full">
    <BasicTable class="flex-1 overflow-hidden" table-title="红冲列表">
      <template #toolbar-tools>
        <Space>
          <a-button
            type="warning"
            v-access:code="['output:transInfo:redflushExport']"
            @click="handleDownloadExcel"
          >
            导出
          </a-button>
        </Space>
      </template>
      <template #action="{ row }">
        <Space>
          <a-button
            type="link"
            size="small"
            v-access:code="['output:transInfo:redflushView']"
            @click="handleView(row)"
          >
            查看
          </a-button>
        </Space>
      </template>
    </BasicTable>
    <TransInfoViewDrawer ref="transInfoViewDrawer" @reload="tableApi.reload" />
  </Page>
</template>