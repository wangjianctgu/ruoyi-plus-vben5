<script setup lang="ts">
import { ref } from 'vue';

import { useVbenVxeGrid } from '#/adapter/vxe-table';
import type { VbenFormProps } from '@vben/common-ui';
import type { VxeGridProps } from '#/adapter/vxe-table';
import { Space, message } from 'ant-design-vue';
import { Page, useVbenDrawer } from '@vben/common-ui';
import type { TransInfo } from '#/api/output/transInfo/model';
import {
  transInfoCompleteList,
  transInfoCompleteUpdate,
  transInfoExport,
  transInfoBulkEdit,
} from '#/api/output/transInfo';

import { commonDownloadExcel } from '#/utils/file/download';
import { columns, querySchema } from './data';
import transInfoViewDrawer from './transInfo-view-drawer.vue';
import transInfoEditDrawer from './transInfo-edit-drawer.vue';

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
        return await transInfoCompleteList({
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
  id: 'output-trans-info-complete',
};

const [BasicTable, tableApi] = useVbenVxeGrid({
  formOptions,
  gridOptions,
});
const [TransInfoViewDrawer, viewDrawerApi] = useVbenDrawer({
  connectedComponent: transInfoViewDrawer,
});
const [TransInfoEditDrawer, editDrawerApi] = useVbenDrawer({
  connectedComponent: transInfoEditDrawer,
});

// 修改
function handleEdit(record: TransInfo) {
  editDrawerApi.setData({ id: record.jylsh });
  editDrawerApi.open();
}

// 查看详情
function handleView(record: TransInfo) {
  viewDrawerApi.setData({ id: record.jylsh });
  viewDrawerApi.open();
}

// 导出
function handleDownloadExcel() {
  commonDownloadExcel(transInfoExport, '完成列表', tableApi.formApi.form.values);
}

// 批量修改客户信息
function handleBulkEdit() {
  const rows = tableApi.grid.getCheckboxRecords();
  if (rows.length === 0) {
    message.warning('请先选择要修改的记录');
    return;
  }
  editDrawerApi.setData({ ids: rows.map((r: TransInfo) => r.jylsh), bulkMode: true });
  editDrawerApi.open();
}
</script>

<template>
  <Page :auto-content-height="true" content-class="flex gap-[8px] w-full">
    <BasicTable class="flex-1 overflow-hidden" table-title="完成列表">
      <template #toolbar-tools>
        <Space>
          <a-button
            type="warning"
            v-access:code="['output:transInfo:completeExport']"
            @click="handleDownloadExcel"
          >
            导出
          </a-button>
          <a-button
            success
            type="primary"
            v-access:code="['output:transInfo:edit']"
            @click="handleBulkEdit"
          >
            批量修改客户信息
          </a-button>
        </Space>
      </template>
      <template #action="{ row }">
        <Space>
          <a-button
            type="link"
            size="small"
            v-access:code="['output:transInfo:checkEdit']"
            @click="handleEdit(row)"
          >
            修改
          </a-button>
          <a-button
            type="link"
            size="small"
            v-access:code="['output:transInfo:completeView']"
            @click="handleView(row)"
          >
            查看
          </a-button>
        </Space>
      </template>
    </BasicTable>
    <TransInfoViewDrawer ref="transInfoViewDrawer" @reload="tableApi.reload" />
    <TransInfoEditDrawer ref="transInfoEditDrawer" @reload="tableApi.reload" />
  </Page>
</template>