<script setup lang="ts">
import { ref, h } from 'vue';

import { useVbenVxeGrid } from '#/adapter/vxe-table';
import type { VbenFormProps } from '@vben/common-ui';
import type { VxeGridProps } from '#/adapter/vxe-table';
import { Modal, Space, message, Input } from 'ant-design-vue';
import { Page, useVbenDrawer } from '@vben/common-ui';
import type { TransInfo } from '#/api/output/transInfo/model';
import {
  transInfoCheckList,
  transInfoCheckAgree,
  transInfoCheckRefuse,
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
        return await transInfoCheckList({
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
  id: 'output-trans-info-check',
};

const [BasicTable, tableApi] = useVbenVxeGrid({
  formOptions,
  gridOptions,
});
const [TransInfoViewDrawer, drawerApi] = useVbenDrawer({
  connectedComponent: transInfoViewDrawer,
});

// 审核通过
async function handleCheckAgree(record: TransInfo) {
  await transInfoCheckAgree([record.jylsh]);
  message.success('审核通过成功');
  await tableApi.query();
}

// 批量审核通过
async function handleBatchCheckAgree() {
  const rows = tableApi.grid.getCheckboxRecords();
  if (rows.length === 0) {
    message.warning('请先选择要审核通过的记录');
    return;
  }
  const jylshs = rows.map((row: TransInfo) => row.jylsh);
  await transInfoCheckAgree(jylshs);
  message.success('批量审核通过成功');
  await tableApi.query();
}

// 审核拒绝
async function handleCheckRefuse(record: TransInfo) {
  let checkReason = '';
  Modal.confirm({
    title: '审核拒绝',
    content: () => h('div', [
      h('div', { style: { marginBottom: '16px' } }, '请输入拒绝原因'),
      h(Input, {
        value: checkReason,
        'onUpdate:value': (value: string) => { checkReason = value; },
        placeholder: '请输入拒绝原因',
      }),
    ]),
    onOk: async () => {
      if (!checkReason) {
        message.warning('请输入拒绝原因');
        return Promise.reject();
      }
      await transInfoCheckRefuse({ jylshs: [record.jylsh], checkReason });
      message.success('审核拒绝成功');
      await tableApi.query();
    },
  });
}

// 批量审核拒绝
async function handleBatchCheckRefuse() {
  const rows = tableApi.grid.getCheckboxRecords();
  if (rows.length === 0) {
    message.warning('请先选择要审核拒绝的记录');
    return;
  }
  let checkReason = '';
  Modal.confirm({
    title: '批量审核拒绝',
    content: () => h('div', [
      h('div', { style: { marginBottom: '16px' } }, '请输入拒绝原因'),
      h(Input, {
        value: checkReason,
        'onUpdate:value': (value: string) => { checkReason = value; },
        placeholder: '请输入拒绝原因',
      }),
    ]),
    onOk: async () => {
      if (!checkReason) {
        message.warning('请输入拒绝原因');
        return Promise.reject();
      }
      const jylshs = rows.map((row: TransInfo) => row.jylsh);
      await transInfoCheckRefuse({ jylshs, checkReason });
      message.success('批量审核拒绝成功');
      await tableApi.query();
    },
  });
}

// 查看详情
function handleView(record: TransInfo) {
  drawerApi.setData({ id: record.jylsh });
  drawerApi.open();
}

// 导出
function handleDownloadExcel() {
  commonDownloadExcel(transInfoExport, '审核列表', tableApi.formApi.form.values);
}
</script>

<template>
  <Page :auto-content-height="true" content-class="flex gap-[8px] w-full">
    <BasicTable class="flex-1 overflow-hidden" table-title="审核列表">
      <template #toolbar-tools>
        <Space>
          <a-button
            type="warning"
            v-access:code="['output:transInfo:checkExport']"
            @click="handleDownloadExcel"
          >
            导出
          </a-button>
          <a-button
            success
            type="primary"
            v-access:code="['output:transInfo:checkAgree']"
            @click="handleBatchCheckAgree"
          >
            批量审核通过
          </a-button>
          <a-button
            danger
            type="primary"
            v-access:code="['output:transInfo:checkRefuse']"
            @click="handleBatchCheckRefuse"
          >
            批量审核拒绝
          </a-button>
        </Space>
      </template>
      <template #action="{ row }">
        <Space>
          <a-button
            type="link"
            size="small"
            success
            v-access:code="['output:transInfo:checkAgree']"
            @click="handleCheckAgree(row)"
          >
            通过
          </a-button>
          <a-button
            type="link"
            size="small"
            danger
            v-access:code="['output:transInfo:checkRefuse']"
            @click="handleCheckRefuse(row)"
          >
            拒绝
          </a-button>
          <a-button
            type="link"
            size="small"
            v-access:code="['output:transInfo:checkView']"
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