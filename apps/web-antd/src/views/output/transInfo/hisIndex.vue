<script setup lang="ts">
import { ref } from 'vue';

import { useVbenVxeGrid } from '#/adapter/vxe-table';
import type { VbenFormProps } from '@vben/common-ui';
import type { VxeGridProps } from '#/adapter/vxe-table';
import { Space, message } from 'ant-design-vue';
import { Page, useVbenDrawer } from '@vben/common-ui';
import type { TransInfo } from '#/api/output/transInfo/model';
import {
  transInfoHisList,
  transInfoHisRemove,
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
    ['jylsh', 'qqrqRange', 'jyrqRange', 'xsfmc', 'xsfnsrsbh', 'fkzh', 'gmfmc', 'gmfnsrsbh', 'khlx', 'spbm', 'xmmc', 'hsbz', 'kplx', 'fpzl', 'issueType', 'isReverse', 'verifyStatus', 'datastatus', 'dataSource', 'billId'].includes(item.fieldName as string)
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
        return await transInfoHisList({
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
  id: 'output-trans-info-his',
};

const [BasicTable, tableApi] = useVbenVxeGrid({
  formOptions,
  gridOptions,
});
const [TransInfoViewDrawer, drawerApi] = useVbenDrawer({
  connectedComponent: transInfoViewDrawer,
});

// 移至主表开票
async function handleRemove(record: TransInfo) {
  await transInfoHisRemove([record.jylsh]);
  message.success('移至主表开票成功');
  await tableApi.query();
}

// 批量移至主表开票
async function handleBatchRemove() {
  const rows = tableApi.grid.getCheckboxRecords();
  if (rows.length === 0) {
    message.warning('请先选择要移至主表开票的记录');
    return;
  }
  const jylshs = rows.map((row: TransInfo) => row.jylsh);
  await transInfoHisRemove(jylshs);
  message.success('批量移至主表开票成功');
  await tableApi.query();
}

// 查看详情
function handleView(record: TransInfo) {
  drawerApi.setData({ id: record.jylsh });
  drawerApi.open();
}

// 导出
function handleDownloadExcel() {
  commonDownloadExcel(transInfoExport, '历史记录', tableApi.formApi.form.values);
}
</script>

<template>
  <Page :auto-content-height="true" content-class="flex gap-[8px] w-full">
    <BasicTable class="flex-1 overflow-hidden" table-title="历史记录">
      <template #toolbar-tools>
        <Space>
          <a-button
            type="warning"
            v-access:code="['output:transInfo:hisExport']"
            @click="handleDownloadExcel"
          >
            导出
          </a-button>
          <a-button
            type="primary"
            v-access:code="['output:transInfo:hisRemove']"
            @click="handleBatchRemove"
          >
            移至主表开票
          </a-button>
        </Space>
      </template>
      <template #action="{ row }">
        <Space>
          <a-button
            type="link"
            size="small"
            v-access:code="['output:transInfo:hisRemove']"
            @click="handleRemove(row)"
          >
            移至主表开票
          </a-button>
          <a-button
            type="link"
            size="small"
            v-access:code="['output:transInfo:hisView']"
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