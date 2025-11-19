<script setup lang="ts">
import type { VbenFormProps } from '@vben/common-ui';

import type { VxeGridProps } from '#/adapter/vxe-table';
import type { TransRule } from '#/api/output/transRule/model';

import { Page, useVbenModal } from '@vben/common-ui';

import { Modal, Space, Input, message } from 'ant-design-vue';

import { useVbenVxeGrid, vxeCheckboxChecked } from '#/adapter/vxe-table';
import {
  transRuleCheckList,
  transRuleCheckAgree,
  transRuleCheckRefuse,
  transRuleCheckExport,
} from '#/api/output/transRule';
import { commonDownloadExcel } from '#/utils/file/download';

import transRuleModal from './transRule-modal.vue';
import { columns, querySchema } from './data';

const formOptions: VbenFormProps = {
  commonConfig: {
    labelWidth: 100,
    componentProps: {
      allowClear: true,
    },
  },
  schema: querySchema(),
  wrapperClass: 'grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4',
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
        return await transRuleCheckList({
          pageNum: page.currentPage,
          pageSize: page.pageSize,
          ...formValues,
        });
      },
    },
  },
  rowConfig: {
    keyField: 'transRuleId',
  },
  id: 'output-transRule-check',
};

const [BasicTable, tableApi] = useVbenVxeGrid({
  formOptions,
  gridOptions,
});
const [TransRuleModal, modalApi] = useVbenModal({
  connectedComponent: transRuleModal,
});

const checkReasonRef = ref('');

function handleView(record: TransRule) {
  modalApi.setData({ id: record.transRuleId, updataType: 'check' });
  modalApi.open();
}

// function handleCheckAgree() {
//   const rows = tableApi.grid.getCheckboxRecords();
//   if (rows.length === 0) {
//     Modal.warning({
//       title: '提示',
//       content: '请先选择要审核通过的记录',
//     });
//     return;
//   }

//   const ids = rows.map((row: TransRule) => row.transRuleId).filter((id): id is string | number => id !== undefined);
//   Modal.confirm({
//     title: '提示',
//     content: `确认审核通过选中的${ids.length}条记录吗？`,
//     onOk: async () => {
//       await transRuleCheckAgree(ids);
//       await tableApi.query();
//     },
//   });
// }

// function handleCheckRefuse() {
//   const rows = tableApi.grid.getCheckboxRecords();
//   if (rows.length === 0) {
//     Modal.warning({
//       title: '提示',
//       content: '请先选择要审核拒绝的记录',
//     });
//     return;
//   }

//   Modal.confirm({
//     title: '审核拒绝',
//     content: h('div', [
//       h('p', '请输入拒绝原因：'),
//       h(Input, {
//         v: checkReasonRef,
//         placeholder: '请输入拒绝原因',
//         modelValue: checkReasonRef.value,
//         'onUpdate:modelValue': (val: string) => {
//           checkReasonRef.value = val;
//         },
//       }),
//     ]),
//     onOk: async () => {
//       if (!checkReasonRef.value.trim()) {
//         Modal.warning({
//           title: '提示',
//           content: '拒绝原因不能为空',
//         });
//         return;
//       }

//       const ids = rows.map((row: TransRule) => row.transRuleId).filter((id): id is string | number => id !== undefined);
//       await transRuleCheckRefuse({
//         transRuleIds: ids,
//         checkReason: checkReasonRef.value,
//       });
//       checkReasonRef.value = '';
//       await tableApi.query();
//     },
//   });
// }

function handleDownloadExcel() {
  commonDownloadExcel(
    transRuleCheckExport,
    '待审核交易规则',
    tableApi.formApi.form.values,
    {},
  );
}

/** 审核通过按钮操作 */
async function handleCheckAgree(record: TransRule) {
  const transRuleId = record.transRuleId;

  // 显示确认对话框
  try {
    Modal.confirm({
      title: '审核通过',
      content: `是否确认审核通过交易规则ID为"${transRuleId}"的数据项？`,
      okText: '确定',
      cancelText: '取消',
      onOk: async () => {
        try {
          await transRuleCheckAgree([transRuleId]);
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
  const ids = rows.map((row: TransRule) => row.transRuleId);

  // 显示确认对话框
  try {
    Modal.confirm({
      title: '审核通过',
      content: `是否确认审核通过交易规则ID为"${ids}"的数据项？`,
      okText: '确定',
      cancelText: '取消',
      onOk: async () => {
        try {
          await transRuleCheckAgree(ids);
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
async function handleCheckRefuse(record: TransRule) {
  const transRuleId = record.transRuleId;
  const inputValue = ref('');

  // 显示输入拒绝原因的弹窗
  Modal.confirm({
    title: '审核拒绝',
    content: () =>
      h('div', [
        `是否确认审核拒绝交易规则ID为"${transRuleId}"的数据项？`,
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
        await transRuleCheckRefuse({
          transRuleIds: [transRuleId],
          checkReason,
        });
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
  const ids = rows.map((row: TransRule) => row.transRuleId);
  const inputValue = ref('');

  // 显示输入拒绝原因的弹窗
  Modal.confirm({
    title: '审核拒绝',
    content: () =>
      h('div', [
        `是否确认审核拒绝交易规则ID为"${ids}"的数据项？`,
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
        await transRuleCheckRefuse({ transRuleIds: ids, checkReason });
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
    <BasicTable table-title="待审核交易规则列表">
      <template #toolbar-tools>
        <Space>
          <a-button
            class="btn-success"
            v-access:code="['output:transRule:checkAgree']"
            @click="handleMultiCheckAgree"
          >
            {{ $t('pages.common.agree') }}
          </a-button>
          <a-button
            danger
            v-access:code="['output:transRule:checkRefuse']"
            @click="handleMultiCheckRefuse"
          >
            {{ $t('pages.common.refuse') }}
          </a-button>
          <a-button
            v-access:code="['output:transRule:checkExport']"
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
            v-access:code="['output:transRule:checkAgree']"
            @click.stop="handleCheckAgree(row)"
          >
            {{ $t('pages.common.agree') }}
          </ghost-button>
          <ghost-button
            danger
            v-access:code="['output:transRule:checkRefuse']"
            @click.stop="handleCheckRefuse(row)"
          >
            {{ $t('pages.common.refuse') }}
          </ghost-button>
        </Space>
      </template>
    </BasicTable>
    <TransRuleModal @reload="tableApi.query()" />
  </Page>
</template>

<script lang="ts">
import { ref, h } from 'vue';
</script>
