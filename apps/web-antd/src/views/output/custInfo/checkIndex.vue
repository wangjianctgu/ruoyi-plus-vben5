<script setup lang="ts">
import { ref, h } from 'vue';

import { useVbenVxeGrid } from '#/adapter/vxe-table';
import type { VbenFormProps } from '@vben/common-ui';
import type { VxeGridProps } from '#/adapter/vxe-table';
import { getVxePopupContainer } from '@vben/utils';
import { Modal, Popconfirm, Space, message } from 'ant-design-vue';
import { Page, useVbenDrawer } from '@vben/common-ui';
import type { CustInfo } from '#/api/output/custInfo/model';
import {
  custInfoCheckList,
  custInfoCheckExport,
  custInfoCheckAgree,
  custInfoCheckRefuse,
} from '#/api/output/custInfo';

import { commonDownloadExcel } from '#/utils/file/download';
import { columns, querySchema } from './data';
import custInfoDrawer from './custInfo-drawer.vue';

const formOptions: VbenFormProps = {
  commonConfig: {
    labelWidth: 100,
    componentProps: {
      allowClear: true,
    },
  },
  schema: querySchema(),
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
    // 高亮
    highlight: true,
    // 翻页时保留选中状态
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
        return await custInfoCheckList({
          pageNum: page.currentPage,
          pageSize: page.pageSize,
          ...formValues,
        });
      },
    },
  },
  rowConfig: {
    keyField: 'fkzh',
  },
  id: 'output-cust-info-index',
};

const [BasicTable, tableApi] = useVbenVxeGrid({
  formOptions,
  gridOptions,
});
const [CustInfoDrawer, drawerApi] = useVbenDrawer({
  connectedComponent: custInfoDrawer,
});

function handleEdit(record: CustInfo) {
  // 编辑逻辑
  drawerApi.setData({ id: record.fkzh, type: 'edit' });
  drawerApi.open();
}

function handleDownloadExcel() {
  // 导出逻辑
  commonDownloadExcel(
    custInfoCheckExport,
    '客户信息',
    tableApi.formApi.form.values,
  );
}

/** 审核通过按钮操作 */
async function handleCheckAgree(record: CustInfo) {
  const fkzh = record.fkzh;

  // 显示确认对话框
  try {
    Modal.confirm({
      title: '审核通过',
      content: `是否确认审核通过购方付款账号为"${fkzh}"的数据项？`,
      okText: '确定',
      cancelText: '取消',
      onOk: async () => {
        // 这里应该显示一个输入框让用户输入拒绝原因
        // 但为了简化，我们暂时直接调用接口
        try {
          await custInfoCheckAgree([fkzh]);
          message.success('审核通过');
          tableApi.reload();
        } catch (error) {
          console.error(error);
        }
      },
    });
  } catch (error) {
    // 用户取消操作或者请求失败
    console.error(error);
  }
}

/** 审核批量通过按钮操作 */
async function handleMultiCheckAgree() {
  const rows = tableApi.grid.getCheckboxRecords();
  const ids = rows.map((row: CustInfo) => row.fkzh);

  // 显示确认对话框
  try {
    Modal.confirm({
      title: '审核通过',
      content: `是否确认审核通过购方付款账号为"${ids}"的数据项？`,
      okText: '确定',
      cancelText: '取消',
      onOk: async () => {
        try {
          await custInfoCheckAgree(ids);
          message.success('审核通过');
          tableApi.reload();
        } catch (error) {
          console.error(error);
        }
      },
    });
  } catch (error) {
    // 用户取消操作或者请求失败
    console.error(error);
  }
}

/** 审核拒绝按钮操作 */
async function handleCheckRefuse(record: CustInfo) {
  const fkzh = record.fkzh;
  const inputValue = ref('');

  // 显示输入拒绝原因的弹窗
  Modal.confirm({
    title: '审核拒绝',
    content: () =>
      h('div', [
        `是否确认审核拒绝购方付款账号为"${fkzh}"的数据项？`,
        h('div', { style: 'margin-top: 16px;' }, [
          h('div', '请填写拒绝原因：'),
          h(
            'div',
            { style: 'margin-top: 8px;' },
            h('input', {
              type: 'text',
              placeholder: '请输入拒绝原因',
              style:
                'width: 100%; padding: 8px; border: 1px solid #d9d9d9; border-radius: 4px;',
              onInput: (e: Event) => {
                inputValue.value = (e.target as HTMLInputElement).value;
              },
            }),
          ),
        ]),
      ]),
    okText: '确定',
    cancelText: '取消',
    onOk: async () => {
      const checkReason = inputValue.value.trim();
      if (!checkReason) {
        message.warning('请填写拒绝原因');
        return Promise.reject();
      }

      try {
        await custInfoCheckRefuse({ fkzhs: [fkzh], checkReason });
        message.success('审核拒绝成功');
        tableApi.reload();
      } catch (error) {
        console.error(error);
      }
    },
  });
}

/** 审核批量拒绝按钮操作 */
async function handleMultiCheckRefuse() {
  const rows = tableApi.grid.getCheckboxRecords();
  const ids = rows.map((row: CustInfo) => row.fkzh);
  const inputValue = ref('');

  // 显示输入拒绝原因的弹窗
  Modal.confirm({
    title: '审核拒绝',
    content: () =>
      h('div', [
        `是否确认审核拒绝购方付款账号为"${ids}"的数据项？`,
        h('div', { style: 'margin-top: 16px;' }, [
          h('div', '请填写拒绝原因：'),
          h(
            'div',
            { style: 'margin-top: 8px;' },
            h('input', {
              type: 'text',
              placeholder: '请输入拒绝原因',
              style:
                'width: 100%; padding: 8px; border: 1px solid #d9d9d9; border-radius: 4px;',
              onInput: (e: Event) => {
                inputValue.value = (e.target as HTMLInputElement).value;
              },
            }),
          ),
        ]),
      ]),
    okText: '确定',
    cancelText: '取消',
    onOk: async () => {
      const checkReason = inputValue.value.trim();
      if (!checkReason) {
        message.warning('请填写拒绝原因');
        return Promise.reject();
      }

      // 这里应该显示一个输入框让用户输入拒绝原因
      // 但为了简化，我们暂时直接调用接口
      try {
        await custInfoCheckRefuse({ fkzhs: ids, checkReason });
        message.success('审核拒绝成功');
        tableApi.reload();
      } catch (error) {
        console.error(error);
      }
    },
  });
}
</script>

<template>
  <Page :auto-content-height="true" content-class="flex gap-[8px] w-full">
    <BasicTable class="flex-1 overflow-hidden" table-title="客户信息列表">
      <template #toolbar-tools>
        <Space>
          <a-button
            class="btn-success"
            v-access:code="['output:custInfo:checkAgree']"
            @click="handleMultiCheckAgree"
          >
            {{ $t('output.custInfo.batchCheckAgree') }}
          </a-button>
          <a-button
            danger
            v-access:code="['output:custInfo:checkRefuse']"
            @click="handleMultiCheckRefuse"
          >
            {{ $t('output.custInfo.batchCheckRefuse') }}
          </a-button>
          <a-button
            v-access:code="['output:custInfo:checkExport']"
            @click="handleDownloadExcel"
          >
            {{ $t('pages.common.export') }}
          </a-button>
        </Space>
      </template>
      <template #action="{ row }">
        <Space>
          <GhostButton
            class="btn-success"
            v-access:code="['output:custInfo:checkAgree']"
            @click="handleCheckAgree(row)"
          >
            {{ $t('output.custInfo.agree') }}
          </GhostButton>
          <GhostButton
            danger
            v-access:code="['output:custInfo:checkRefuse']"
            @click="handleCheckRefuse(row)"
          >
            {{ $t('output.custInfo.refuse') }}
          </GhostButton>
        </Space>
      </template>
    </BasicTable>
    <CustInfoDrawer ref="custInfoDrawer" @reload="tableApi.reload" />
  </Page>
</template>
