<script setup lang="ts">
import { ref, h } from 'vue';

import { useVbenVxeGrid } from '#/adapter/vxe-table';
import type { VbenFormProps } from '@vben/common-ui';
import type { VxeGridProps } from '#/adapter/vxe-table';
import { getVxePopupContainer } from '@vben/utils';
import { Modal, Space, message, Input } from 'ant-design-vue';
import { Page, useVbenDrawer } from '@vben/common-ui';
import type { TransInfo } from '#/api/output/transInfo/model';
import {
  transInfoApplyList,
  transInfoApplySingle,
  transInfoApplyMerge,
  transInfoApplySplit,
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
        return await transInfoApplyList({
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
  id: 'output-trans-info-apply',
};

const [BasicTable, tableApi] = useVbenVxeGrid({
  formOptions,
  gridOptions,
});
const [TransInfoViewDrawer, drawerApi] = useVbenDrawer({
  connectedComponent: transInfoViewDrawer,
});

// 单笔开票申请
async function handleApplySingle(row: TransInfo) {
  await transInfoApplySingle(row.jylsh);
  message.success('单笔开票申请成功');
  await tableApi.query();
}

// 合并开票申请
async function handleApplyMerge() {
  const rows = tableApi.grid.getCheckboxRecords();
  if (rows.length < 2) {
    message.warning('请至少选择2条记录进行合并开票');
    return;
  }
  const jylshs = rows.map((row: TransInfo) => row.jylsh);
  
  let mergeJylsh = '';
  Modal.confirm({
    title: '合并开票',
    content: () => h('div', [
      h('div', { style: { marginBottom: '16px' } }, '请输入合并后的流水号'),
      h(Input, {
        value: mergeJylsh,
        'onUpdate:value': (value: string) => { mergeJylsh = value; },
        placeholder: '请输入合并后的流水号',
      }),
    ]),
    onOk: async () => {
      if (!mergeJylsh) {
        message.warning('请输入合并后的流水号');
        return Promise.reject();
      }
      await transInfoApplyMerge({ jylshs, mergeJylsh });
      message.success('合并开票申请成功');
      await tableApi.query();
    },
  });
}

// 拆分开票申请
async function handleApplySplit(row: TransInfo) {
  let splitJylshInput = '';
  Modal.confirm({
    title: '拆分开票',
    content: () => h('div', [
      h('div', { style: { marginBottom: '16px' } }, '请输入拆分后的流水号,多个用逗号分隔'),
      h(Input, {
        value: splitJylshInput,
        'onUpdate:value': (value: string) => { splitJylshInput = value; },
        placeholder: '请输入拆分后的流水号,多个用逗号分隔',
      }),
    ]),
    onOk: async () => {
      if (!splitJylshInput) {
        message.warning('请输入拆分后的流水号');
        return Promise.reject();
      }
      const splitJylshs = splitJylshInput.split(',').map(s => s.trim()).filter(s => s);
      if (splitJylshs.length === 0) {
        message.warning('请输入有效的拆分流水号');
        return Promise.reject();
      }
      await transInfoApplySplit({ jylsh: row.jylsh, splitJylshs });
      message.success('拆分开票申请成功');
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
  commonDownloadExcel(transInfoExport, '开票申请', tableApi.formApi.form.values);
}
</script>

<template>
  <Page :auto-content-height="true" content-class="flex gap-[8px] w-full">
    <BasicTable class="flex-1 overflow-hidden" table-title="开票申请列表">
      <template #toolbar-tools>
        <Space>
          <a-button
            type="warning"
            v-access:code="['output:transInfo:applyExport']"
            @click="handleDownloadExcel"
          >
            导出
          </a-button>
          <a-button
            success
            round
            type="primary"
            v-access:code="['output:transInfo:applyMerge']"
            @click="handleApplyMerge"
          >
            合并开票申请
          </a-button>
          <a-button
            danger
            round
            type="primary"
            v-access:code="['output:transInfo:applySplit']"
            @click="handleApplySplit"
          >
            拆分开票申请
          </a-button>
        </Space>
      </template>
      <template #action="{ row }">
        <Space>
          <a-button
            type="link"
            size="small"
            v-access:code="['output:transInfo:applySingle']"
            @click="handleApplySingle(row)"
          >
            单笔
          </a-button>
          <a-button
            type="link"
            size="small"
            v-access:code="['output:transInfo:applySplit']"
            @click="handleApplySplit(row)"
          >
            拆分
          </a-button>
          <a-button
            type="link"
            size="small"
            v-access:code="['output:transInfo:applyView']"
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