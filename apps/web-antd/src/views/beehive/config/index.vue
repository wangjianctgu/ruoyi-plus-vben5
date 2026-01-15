<script setup lang="ts">
import type { VbenFormProps } from '@vben/common-ui';

import type { VxeGridProps } from '#/adapter/vxe-table';
import type { ConfigRecord } from '#/api/beehive/config/model';

import { Page, useVbenDrawer } from '@vben/common-ui';
import { getVxePopupContainer } from '@vben/utils';

import {
  DeleteOutlined,
  DownloadOutlined,
  EditOutlined,
  PlusOutlined,
  ReloadOutlined,
} from '@ant-design/icons-vue';
import { Modal, Popconfirm, Space } from 'ant-design-vue';

import { useVbenVxeGrid, vxeCheckboxChecked } from '#/adapter/vxe-table';
import {
  delConfig,
  exportConfig,
  listConfig,
  refreshCache,
} from '#/api/beehive/config';
import { commonDownloadExcel } from '#/utils/file/download';
import { getSsIdFromPath } from '#/utils/ssid';

import configDrawer from './config-drawer.vue';
import { columns, querySchema } from './data';

const formOptions: VbenFormProps = {
  schema: querySchema(),
  commonConfig: {
    labelWidth: 100,
    componentProps: {
      allowClear: true,
    },
  },
  wrapperClass: 'grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4',
};

const gridOptions: VxeGridProps = {
  checkboxConfig: {
    highlight: true,
    reserve: true,
    trigger: 'default',
  },
  columns,
  height: 'auto',
  keepSource: true,
  pagerConfig: {},
  proxyConfig: {
    ajax: {
      query: async ({ page }, formValues = {}) => {
        const { createTimeRange, ...params } = formValues;
        const query: any = {
          pageNum: page.currentPage,
          pageSize: page.pageSize,
          ssId: getSsIdFromPath(),
          ...params,
        };

        if (createTimeRange && Array.isArray(createTimeRange)) {
          query.params = {
            beginTime: createTimeRange[0],
            endTime: createTimeRange[1],
          };
        }

        return await listConfig(query);
      },
    },
  },
  rowConfig: {
    keyField: 'configId',
  },
  id: 'beehive-config-index',
};

const [BasicTable, tableApi] = useVbenVxeGrid({
  formOptions,
  gridOptions,
});

const [ConfigDrawer, drawerApi] = useVbenDrawer({
  connectedComponent: configDrawer,
});

function handleAdd() {
  drawerApi.setData({ update: false });
  drawerApi.open();
}

function handleEdit(row: ConfigRecord) {
  drawerApi.setData({
    configId: row.configId,
    update: true,
  });
  drawerApi.open();
}

async function handleDelete(row: ConfigRecord) {
  await delConfig(row.configId!);
  await tableApi.query();
}

function handleMultiDelete() {
  const rows = tableApi.grid.getCheckboxRecords();
  Modal.confirm({
    title: '提示',
    okType: 'danger',
    content: `确认删除选中的${rows.length}条记录吗？`,
    onOk: async () => {
      for (const row of rows) {
        await delConfig(row.configId!);
      }
      await tableApi.query();
    },
  });
}

async function handleRefreshCache() {
  await refreshCache();
  await tableApi.query();
}

function handleExport() {
  commonDownloadExcel(exportConfig, '参数配置', tableApi.formApi.form.values);
}
</script>

<template>
  <Page :auto-content-height="true">
    <BasicTable table-title="参数配置列表">
      <template #toolbar-tools>
        <Space>
          <a-button
            v-access:code="['beehive:config:export']"
            @click="handleExport"
          >
            <template #icon>
              <DownloadOutlined />
            </template>
            导出
          </a-button>
          <a-button
            type="primary"
            v-access:code="['beehive:config:remove']"
            @click="handleRefreshCache"
          >
            <template #icon>
              <ReloadOutlined />
            </template>
            刷新缓存
          </a-button>
          <a-button
            :disabled="!vxeCheckboxChecked(tableApi)"
            danger
            type="primary"
            v-access:code="['beehive:config:remove']"
            @click="handleMultiDelete"
          >
            <template #icon>
              <DeleteOutlined />
            </template>
            删除
          </a-button>
          <a-button
            type="primary"
            v-access:code="['beehive:config:add']"
            @click="handleAdd"
          >
            <template #icon>
              <PlusOutlined />
            </template>
            新增
          </a-button>
        </Space>
      </template>
      <template #action="{ row }">
        <Space>
          <a-button
            size="small"
            type="primary"
            v-access:code="['beehive:config:edit']"
            @click.stop="handleEdit(row)"
          >
            <template #icon>
              <EditOutlined />
            </template>
            编辑
          </a-button>
          <Popconfirm
            :get-popup-container="getVxePopupContainer"
            placement="left"
            title="确认删除？"
            @confirm="handleDelete(row)"
          >
            <a-button
              danger
              size="small"
              v-access:code="['beehive:config:remove']"
              @click.stop=""
            >
              <template #icon>
                <DeleteOutlined />
              </template>
              删除
            </a-button>
          </Popconfirm>
        </Space>
      </template>
    </BasicTable>
    <ConfigDrawer @reload="tableApi.query()" />
  </Page>
</template>
