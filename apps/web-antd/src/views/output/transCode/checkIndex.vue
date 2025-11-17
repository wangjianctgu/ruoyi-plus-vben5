<script setup lang="ts">
import { ref, h } from 'vue';

import { useVbenVxeGrid } from '#/adapter/vxe-table';
import type { VbenFormProps } from '@vben/common-ui';
import type { VxeGridProps } from '#/adapter/vxe-table';
import { getVxePopupContainer } from '@vben/utils';
import { Modal, Popconfirm, Space, message } from 'ant-design-vue';
import { Page, useVbenModal } from '@vben/common-ui';
import type { TransCode } from '#/api/output/transCode/model';
import {
  transCodeCheckList,
  transCodeCheckExport,
  transCodeCheckAgree,
  transCodeCheckRefuse,
} from '#/api/output/transCode';

import { commonDownloadExcel } from '#/utils/file/download';
import { columns, querySchema } from './data';
import transCodeModal from './transCode-modal.vue';

const formOptions: VbenFormProps = {
  commonConfig: {
    labelWidth: 100,
    componentProps: {
      allowClear: true,
    },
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
        return await transCodeCheckList({
          pageNum: page.currentPage,
          pageSize: page.pageSize,
          ...formValues,
        });
      },
    },
  },
  rowConfig: {
    keyField: 'transCode',
  },
  id: 'output-transCode-check-index',
};

const [BasicTable, tableApi] = useVbenVxeGrid({
  formOptions,
  gridOptions,
});
const [TransCodeModal, modalApi] = useVbenModal({
  connectedComponent: transCodeModal,
});

function handleEdit(record: TransCode) {
  modalApi.setData({ id: record.transCode, updataType: 'check' });
  modalApi.open();
}

function handleDownloadExcel() {
  commonDownloadExcel(
    transCodeCheckExport,
    '交易编码',
    tableApi.formApi.form.values,
    {},
  );
}

/** 审核通过按钮操作 */
async function handleCheckAgree(record: TransCode) {
  const transCode = record.transCode;

  // 显示确认对话框
  try {
    Modal.confirm({
      title: '审核通过',
      content: `是否确认审核通过交易编码为"${transCode}"的数据项？`,
      okText: '确定',
      cancelText: '取消',
      onOk: async () => {
        try {
          await transCodeCheckAgree([transCode]);
          message.success('审核通过');
          tableApi.reload();
        } catch (error) {
          console.error(error);
        }
      },
    });
  } catch (error) {
    console.error(error);
  }
}

/** 审核批量通过按钮操作 */
async function handleMultiCheckAgree() {
  const rows = tableApi.grid.getCheckboxRecords();
  const ids = rows.map((row: TransCode) => row.transCode);

  // 显示确认对话框
  try {
    Modal.confirm({
      title: '审核通过',
      content: `是否确认审核通过交易编码为"${ids}"的数据项？`,
      okText: '确定',
      cancelText: '取消',
      onOk: async () => {
        try {
          await transCodeCheckAgree(ids);
          message.success('审核通过');
          tableApi.reload();
        } catch (error) {
          console.error(error);
        }
      },
    });
  } catch (error) {
    console.error(error);
  }
}

/** 审核拒绝按钮操作 */
async function handleCheckRefuse(record: TransCode) {
  const transCode = record.transCode;
  const inputValue = ref('');

  // 显示输入拒绝原因的弹窗
  Modal.confirm({
    title: '审核拒绝',
    content: () =>
      h('div', [
        `是否确认审核拒绝交易编码为"${transCode}"的数据项？`,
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
        await transCodeCheckRefuse({ transCodes: [transCode], checkReason });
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
  const ids = rows.map((row: TransCode) => row.transCode);
  const inputValue = ref('');

  // 显示输入拒绝原因的弹窗
  Modal.confirm({
    title: '审核拒绝',
    content: () =>
      h('div', [
        `是否确认审核拒绝交易编码为"${ids}"的数据项？`,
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
        await transCodeCheckRefuse({ transCodes: ids, checkReason });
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
  <Page :auto-content-height="true">
    <BasicTable table-title="交易编码审核列表">
      <template #toolbar-tools>
        <Space>
          <a-button
            class="btn-success"
            v-access:code="['output:transCode:checkAgree']"
            @click="handleMultiCheckAgree"
          >
            {{ $t('pages.common.agree') }}
          </a-button>
          <a-button
            danger
            v-access:code="['output:transCode:checkRefuse']"
            @click="handleMultiCheckRefuse"
          >
            {{ $t('pages.common.refuse') }}
          </a-button>
          <a-button
            v-access:code="['output:transCode:checkExport']"
            @click="handleDownloadExcel"
          >
            {{ $t('pages.common.export') }}
          </a-button>
        </Space>
      </template>
      <template #action="{ row }">
        <Space>
          <ghost-button
            class="btn-success"
            v-access:code="['output:transCode:checkAgree']"
            @click.stop="handleCheckAgree(row)"
          >
            {{ $t('pages.common.agree') }}
          </ghost-button>
          <ghost-button
            danger
            v-access:code="['output:transCode:checkRefuse']"
            @click.stop="handleCheckRefuse(row)"
          >
            {{ $t('pages.common.refuse') }}
          </ghost-button>
        </Space>
      </template>
    </BasicTable>
    <TransCodeModal @reload="tableApi.query()" />
  </Page>
</template>
