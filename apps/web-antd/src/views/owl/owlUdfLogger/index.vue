<script setup lang="ts">
import type { VbenFormProps } from '@vben/common-ui';

import type { VxeGridProps } from '#/adapter/vxe-table';

import { ref } from 'vue';

import { Page } from '@vben/common-ui';

import {
  Button,
  message,
  Modal,
  Popconfirm,
  Space,
} from 'ant-design-vue';

import { useVbenVxeGrid } from '#/adapter/vxe-table';
import {
  delOwlUdfLogger,
  exportOwlUdfLogger,
  listOwlUdfLogger,
} from '#/api/owl/owlUdfLogger';
import { commonDownloadExcel } from '#/utils/file/download';

import { columns, querySchema } from './data';

const formOptions: VbenFormProps = {
  commonConfig: {
    labelWidth: 80,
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
        return await listOwlUdfLogger({
          pageNum: page.currentPage,
          pageSize: page.pageSize,
          ...formValues,
        });
      },
    },
  },
  rowConfig: {
    keyField: 'taskId',
  },
  id: 'owl-udf-logger-index',
};

const [BasicTable, tableApi] = useVbenVxeGrid({
  formOptions,
  gridOptions,
});

// 显示错误详情
function handleErrorMsg(errorInfo: string) {
  Modal.info({
    title: '错误详情',
    width: 700,
    content: errorInfo || '暂无错误信息',
  });
}

async function handleDelete(row: any) {
  Modal.confirm({
    title: '提示',
    content: `是否确认删除ETL过程日志编号为"${row.taskId}"的数据项？`,
    okText: '确定',
    cancelText: '取消',
    onOk: async () => {
      await delOwlUdfLogger([row.taskId]);
      await tableApi.query();
    },
  });
}

function handleMultiDelete() {
  const rows = tableApi.grid.getCheckboxRecords();
  const ids = rows.map((row: any) => row.taskId);
  if (ids.length === 0) {
    message.warning('请至少选择一条数据');
    return;
  }
  Modal.confirm({
    title: '提示',
    okType: 'danger',
    content: `确认删除选中的${ids.length}条记录吗？`,
    onOk: async () => {
      await delOwlUdfLogger(ids);
      await tableApi.query();
    },
  });
}

// 导出按钮操作
function handleExport() {
  commonDownloadExcel(
    exportOwlUdfLogger,
    'ETL过程日志',
    tableApi.formApi.form.values,
  );
}
</script>

<template>
  <Page auto-content-height>
    <BasicTable table-title="ETL过程日志列表">
      <template #toolbar-tools>
        <Space>
          <Button danger @click="handleMultiDelete">批量删除</Button>
          <Button @click="handleExport">导出</Button>
        </Space>
      </template>
      <template #errorMsg="{ row }">
        <Button
          v-if="row.errorMsg"
          type="link"
          @click.stop="handleErrorMsg(row.errorMsg)"
        >
          错误详情
        </Button>
      </template>
      <template #action="{ row }">
        <Space>
          <Popconfirm title="确定删除吗？" @confirm="handleDelete(row)">
            <Button danger type="link" @click.stop="">删除</Button>
          </Popconfirm>
        </Space>
      </template>
    </BasicTable>
  </Page>
</template>