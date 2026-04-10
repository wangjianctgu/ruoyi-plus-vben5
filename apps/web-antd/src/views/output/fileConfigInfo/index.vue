<script setup lang="ts">
import { ref } from 'vue';

import { useVbenVxeGrid } from '#/adapter/vxe-table';
import type { VbenFormProps } from '@vben/common-ui';
import type { VxeGridProps } from '#/adapter/vxe-table';
import { getVxePopupContainer } from '@vben/utils';
import { Modal, Popconfirm, Space, message } from 'ant-design-vue';
import { Page, useVbenDrawer } from '@vben/common-ui';
import type { OutputFileConfigInfo } from '#/api/output/fileConfigInfo/model';
import {
  outputFileConfigInfoList,
  outputFileConfigInfoRemove,
  outputFileConfigInfoDetail,
  outputFileConfigInfoExport,
} from '#/api/output/fileConfigInfo';

import { commonDownloadExcel } from '#/utils/file/download';
import { columns, querySchema } from './data';
import fileConfigInfoDrawer from './fileConfigInfo-drawer.vue';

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
        return await outputFileConfigInfoList({
          pageNum: page.currentPage,
          pageSize: page.pageSize,
          ...formValues,
        });
      },
    },
  },
  rowConfig: {
    keyField: 'fileConfigId',
  },
  id: 'output-file-config-info-index',
};

const [BasicTable, tableApi] = useVbenVxeGrid({
  formOptions,
  gridOptions,
});
const [FileConfigInfoDrawer, drawerApi] = useVbenDrawer({
  connectedComponent: fileConfigInfoDrawer,
});

function handleEdit(record: OutputFileConfigInfo) {
  drawerApi.setData({ id: record.fileConfigId });
  drawerApi.open();
}

function handleAdd() {
  drawerApi.setData({});
  drawerApi.open();
}

function handleMultiDelete() {
  const rows = tableApi.grid.getCheckboxRecords();
  const ids = rows.map((row: OutputFileConfigInfo) => row.fileConfigId!);
  const names = rows.map((row: OutputFileConfigInfo) => row.name);
  Modal.confirm({
    title: '提示',
    okType: 'danger',
    content: `确认删除选中的${ids.length}条记录吗？`,
    onOk: async () => {
      await outputFileConfigInfoRemove(ids);
      await tableApi.query();
    },
  });
}

async function handleDelete(row: OutputFileConfigInfo) {
  await outputFileConfigInfoRemove([row.fileConfigId!]);
  await tableApi.query();
}

function handleDownloadExcel() {
  commonDownloadExcel(outputFileConfigInfoExport, '文件配置管理', tableApi.formApi.form.values);
}

function handleReload() {
  tableApi.query();
}
</script>

<template>
  <Page :auto-content-height="true" content-class="flex gap-[8px] w-full">
    <BasicTable class="flex-1 overflow-hidden" table-title="文件配置管理列表">
      <template #toolbar-tools>
        <Space>
          <a-button
            v-access:code="['output:configInfo:export']"
            @click="handleDownloadExcel"
          >
            {{ $t('pages.common.export') }}
          </a-button>
          <a-button
            danger
            type="primary"
            v-access:code="['output:configInfo:remove']"
            @click="handleMultiDelete"
          >
            {{ $t('pages.common.delete') }}
          </a-button>
          <a-button
            type="primary"
            v-access:code="['output:configInfo:add']"
            @click="handleAdd"
          >
            {{ $t('pages.common.add') }}
          </a-button>
        </Space>
      </template>
      <template #action="{ row }">
        <Space>
          <GhostButton
            v-access:code="['output:configInfo:edit']"
            @click="handleEdit(row)"
          >
            {{ $t('pages.common.edit') }}
          </GhostButton>
          <Popconfirm
            :get-popup-container="getVxePopupContainer"
            title="确认删除吗？"
            @confirm="handleDelete(row)"
          >
            <GhostButton
              danger
              v-access:code="['output:configInfo:remove']"
            >
              {{ $t('pages.common.delete') }}
            </GhostButton>
          </Popconfirm>
        </Space>
      </template>
    </BasicTable>
    <FileConfigInfoDrawer @reload="handleReload" />
  </Page>
</template>