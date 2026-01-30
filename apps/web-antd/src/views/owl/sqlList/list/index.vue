<script setup lang="ts">
import type { VbenFormProps } from '@vben/common-ui';

import type { VxeGridProps } from '#/adapter/vxe-table';
import type { SqlList } from '#/api/owl/sqlList/model';

import { onUnmounted, ref } from 'vue';

import { getVxePopupContainer } from '@vben/utils';

import { Modal, Popconfirm, Space } from 'ant-design-vue';

import { useVbenVxeGrid, vxeCheckboxChecked } from '#/adapter/vxe-table';
import {
  delSqlList,
  exportSqlList,
  sqlListList,
} from '#/api/owl/sqlList';
import { commonDownloadExcel } from '#/utils/file/download';

import { emitter } from '../mitt';
import { columns, querySchema } from './data';

const formOptions: VbenFormProps = {
  commonConfig: {
    labelWidth: 110,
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
        return await sqlListList({
          pageNum: page.currentPage,
          pageSize: page.pageSize,
          ...formValues,
        });
      },
    },
  },
  rowConfig: {
    keyField: 'listId',
    isCurrent: true,
  },
  id: 'owl-sqlList-list-index',
  rowClassName: 'hover:cursor-pointer',
};

const lastListId = ref('');

const [BasicTable, tableApi] = useVbenVxeGrid({
  formOptions,
  gridOptions,
  gridEvents: {
    cellClick: (e) => {
      const { row } = e;
      if (lastListId.value === row.listId) {
        return;
      }
      emitter.emit('rowClick', row.listId);
      lastListId.value = row.listId;
    },
  },
});

function handleAdd() {
  Modal.confirm({
    title: '提示',
    content: '请使用后端管理界面进行新增操作',
  });
}

async function handleDelete(row: SqlList) {
  await delSqlList([row.listId!]);
  await tableApi.query();
}

function handleMultiDelete() {
  const rows = tableApi.grid.getCheckboxRecords();
  const ids = rows
    .map((row: SqlList) => row.listId)
    .filter((id): id is string => id !== undefined);

  Modal.confirm({
    title: '提示',
    okType: 'danger',
    content: `确认删除选中的${ids.length}条记录吗？`,
    onOk: async () => {
      await delSqlList(ids);
      await tableApi.query();
    },
  });
}

function handleDownloadExcel() {
  commonDownloadExcel(exportSqlList, 'SQL列管理', tableApi.formApi.form.values);
}

onUnmounted(() => emitter.off('rowClick'));
</script>

<template>
  <div id="sql-list">
    <BasicTable table-title="SQL列表管理">
      <template #toolbar-tools>
        <Space>
          <a-button type="primary" @click="handleAdd">新增</a-button>
          <a-button
            :disabled="!vxeCheckboxChecked(tableApi)"
            danger
            @click="handleMultiDelete"
          >
            删除
          </a-button>
          <a-button @click="handleDownloadExcel">导出</a-button>
        </Space>
      </template>
      <template #action="{ row }">
        <Space>
          <ghost-button @click="handleAdd">修改</ghost-button>
          <Popconfirm
            :get-popup-container="
              (node) => getVxePopupContainer(node, 'sql-list')
            "
            placement="left"
            title="确认删除？"
            @confirm="handleDelete(row)"
          >
            <ghost-button danger @click.stop="">删除</ghost-button>
          </Popconfirm>
        </Space>
      </template>
    </BasicTable>
  </div>
</template>

<style lang="scss">
div#sql-list {
  .vxe-body--row {
    &.row--current {
      @apply font-semibold;
    }
  }
}
</style>