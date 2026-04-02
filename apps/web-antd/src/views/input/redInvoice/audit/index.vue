<script setup lang="ts">
import type { VbenFormProps } from '@vben/common-ui';
import type { VxeGridProps } from '#/adapter/vxe-table';

import { message, Modal } from 'ant-design-vue';
import { Page } from '@vben/common-ui';
import { getVxePopupContainer } from '@vben/utils';

import { Space } from 'ant-design-vue';

import { useVbenVxeGrid } from '#/adapter/vxe-table';
import { listAudit, auditExport, redCheckAgree, redCheckRefuse } from '#/api/input/redInvoice/audit';
import { commonDownloadExcel } from '#/utils/file/download';

import { buildQueryParams, columns, querySchema } from './data';

const formOptions: VbenFormProps = {
  commonConfig: {
    labelWidth: 90,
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
  columns: [
    {
      field: 'action',
      fixed: 'right',
      title: '操作',
      width: 160,
      slots: { default: 'action' },
    },
    ...columns,
  ],
  height: 'auto',
  pagerConfig: {},
  proxyConfig: {
    ajax: {
      query: async ({ page }, formValues = {}) => {
        return await listAudit({
          pageNum: page.currentPage,
          pageSize: page.pageSize,
          ...buildQueryParams(formValues),
        });
      },
    },
  },
  rowConfig: {
    keyField: 'uuid',
  },
  id: 'input-red-invoice-audit-index',
};

const [BasicTable, tableApi] = useVbenVxeGrid({
  formOptions,
  gridOptions,
});

function handleDownloadExcel() {
  commonDownloadExcel(
    auditExport,
    '红冲审核',
    buildQueryParams(tableApi.formApi.form.values),
  );
}

// 红冲审核
function handleRedCheckAgree() {
  const selectRecords = tableApi.grid.getCheckboxRecords();
  // 单选校验：未选择或多选提示请选择一条数据
  if (selectRecords.length !== 1) {
    message.warning('请选择一条数据');
    return;
  }
  const uuid = selectRecords[0].uuid;
  Modal.confirm({
    title: '确认审核',
    content: '是否确定审核通过？',
    onOk: async () => {
      // 提示未连接乐企
      message.warning('未连接乐企');
      // 实际调用接口（当前被乐企提示阻止）
      // try {
      //   await redCheckAgree(uuid);
      //   message.success('红冲审核通过');
      //   tableApi.grid.commitProxy('query');
      // } catch (error) {
      //   message.error('审核失败');
      // }
    },
  });
}

// 红冲打回
function handleRedCheckRefuse() {
  const selectRecords = tableApi.grid.getCheckboxRecords();
  if (selectRecords.length === 0) {
    message.warning('请至少选择一条数据');
    return;
  }
  const uuids = selectRecords.map(item => item.uuid);
  Modal.confirm({
    title: '确认打回',
    content: '是否打回？数据将被删除。',
    onOk: async () => {
      try {
        await redCheckRefuse({ uuids, checkReason: '打回' });
        message.success('打回成功！数据已被删除');
        tableApi.grid.commitProxy('query');
      } catch (error) {
        message.error('打回失败');
      }
    },
  });
}

// 表格中的审核按钮
function handleRowRedCheckAgree(row: any) {
  Modal.confirm({
    title: '确认审核',
    content: '是否确定审核通过？',
    onOk: async () => {
      // 提示未连接乐企
      message.warning('未连接乐企');
      // 实际调用接口（当前被乐企提示阻止）
      // try {
      //   await redCheckAgree(row.uuid);
      //   message.success('红冲审核通过');
      //   tableApi.grid.commitProxy('query');
      // } catch (error) {
      //   message.error('审核失败');
      // }
    },
  });
}

// 表格中的打回按钮
function handleRowRedCheckRefuse(row: any) {
  Modal.confirm({
    title: '确认打回',
    content: '是否打回？数据将被删除。',
    onOk: async () => {
      try {
        await redCheckRefuse({ uuids: [row.uuid], checkReason: '打回' });
        message.success('打回成功！数据已被删除');
        tableApi.grid.commitProxy('query');
      } catch (error) {
        message.error('打回失败');
      }
    },
  });
}
</script>

<template>
  <Page auto-content-height>
    <BasicTable table-title="红冲审核">
      <template #toolbar-tools>
        <Space>
          <a-button
            v-access:code="['input:hzqrd:export']"
            @click="handleDownloadExcel"
          >
            导出
          </a-button>
          <a-button
            v-access:code="['input:redInvoice:audit:agree']"
            type="primary"
            @click="handleRedCheckAgree"
          >
            红冲审核
          </a-button>
          <a-button
            v-access:code="['input:redInvoice:audit:refuse']"
            danger
            @click="handleRedCheckRefuse"
          >
            红冲打回
          </a-button>
        </Space>
      </template>
      <template #action="{ row }">
        <Space>
          <a-button
            v-access:code="['input:redInvoice:audit:agree']"
            type="link"
            size="small"
            @click="handleRowRedCheckAgree(row)"
          >
            审核
          </a-button>
          <a-button
            v-access:code="['input:redInvoice:audit:refuse']"
            type="link"
            size="small"
            danger
            @click="handleRowRedCheckRefuse(row)"
          >
            打回
          </a-button>
        </Space>
      </template>
    </BasicTable>
  </Page>
</template>
