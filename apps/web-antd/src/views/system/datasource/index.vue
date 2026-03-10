<script setup lang="ts">
import type { VbenFormProps } from '@vben/common-ui';

import type { VxeGridProps } from '#/adapter/vxe-table';
import type { Datasource } from '#/api/system/datasource/model';

import { Page, useVbenDrawer } from '@vben/common-ui';
import { getVxePopupContainer } from '@vben/utils';

import { Modal, Popconfirm, Space } from 'ant-design-vue';

import { useRouter } from 'vue-router';

import { useVbenVxeGrid, vxeCheckboxChecked } from '#/adapter/vxe-table';
import {
  datasourceList,
  datasourceRemove,
} from '#/api/system/datasource';

import datasourceDrawer from './datasource-drawer.vue';
import { columns, querySchema } from './data';

const router = useRouter();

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
        return await datasourceList({
          pageNum: page.currentPage,
          pageSize: page.pageSize,
          ...formValues,
        });
      },
    },
  },
  rowConfig: {
    isHover: true,
    keyField: 'logicId',
  },
  id: 'system-datasource-index',
  showOverflow: false,
};

const [BasicTable, tableApi] = useVbenVxeGrid({
  formOptions,
  gridOptions,
});

const [DatasourceDrawer, drawerApi] = useVbenDrawer({
  connectedComponent: datasourceDrawer,
});

function handleAdd() {
  drawerApi.setData({});
  drawerApi.open();
}

async function handleEdit(record: Datasource) {
  drawerApi.setData({ id: record.logicId });
  drawerApi.open();
}

async function handleDelete(row: Datasource) {
  await datasourceRemove([row.logicId!]);
  await tableApi.query();
}

function handleMultiDelete() {
  const rows = tableApi.grid.getCheckboxRecords();
  const ids = rows.map((row: Datasource) => row.logicId);
  Modal.confirm({
    title: '提示',
    okType: 'danger',
    content: `确认删除选中的${ids.length}条记录吗？`,
    onOk: async () => {
      await datasourceRemove(ids as number[]);
      await tableApi.query();
    },
  });
}

function handleSelect(row: Datasource) {
  if (!row.logicId) {
    Modal.error({
      title: '错误',
      content: '数据源ID不能为空',
    });
    return;
  }
  router.push({
    path: `/system/datasource/select/${row.logicId}`,
    query: {
      dsName: row.dsName,
    },
  });
}
</script>

<template>
  <Page :auto-content-height="true">
    <BasicTable table-title="数据源列表">
      <template #toolbar-tools>
        <Space>
          <a-button
            danger
            :disabled="!vxeCheckboxChecked(tableApi)"
            type="primary"
            @click="handleMultiDelete"
          >
            批量删除
          </a-button>
          <a-button type="primary" @click="handleAdd">新增</a-button>
        </Space>
      </template>
      <template #action="{ row }">
        <Space>
          <GhostButton @click="handleEdit(row)">
            修改
          </GhostButton>
          <Popconfirm
            :get-popup-container="getVxePopupContainer"
            placement="left"
            title="确认删除？"
            @confirm="handleDelete(row)"
          >
            <GhostButton danger @click.stop="">
              删除
            </GhostButton>
          </Popconfirm>
          <GhostButton @click="handleSelect(row)">
            数据库查询
          </GhostButton>
        </Space>
      </template>
    </BasicTable>
    <DatasourceDrawer @reload="tableApi.query()" />
  </Page>
</template>
