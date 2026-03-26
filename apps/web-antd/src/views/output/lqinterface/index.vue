<script setup lang="ts">
import type { VbenFormProps } from '@vben/common-ui';
import type { VxeGridProps } from '#/adapter/vxe-table';
import type { LqInterfaceLog } from '#/api/output/lqInterface/model';

import { Page, useVbenModal } from '@vben/common-ui';
import { getVxePopupContainer } from '@vben/utils';

import { Modal, Popconfirm, Space } from 'ant-design-vue';

import { useVbenVxeGrid, vxeCheckboxChecked } from '#/adapter/vxe-table';
import {
  lqInterfaceExport,
  lqInterfaceList,
  lqInterfaceRemove,
} from '#/api/output/lqInterface';
import { commonDownloadExcel } from '#/utils/file/download';

import { columns, querySchema } from './data';
import lqinterfaceModal from './lqinterface-modal.vue';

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
        return await lqInterfaceList({
          pageNum: page.currentPage,
          pageSize: page.pageSize,
          ...formValues,
        });
      },
    },
  },
  rowConfig: {
    keyField: 'logId',
  },
  id: 'output-lq-interface-index',
};

const [BasicTable, tableApi] = useVbenVxeGrid({
  formOptions,
  gridOptions,
});
const [LqInterfaceModal, modalApi] = useVbenModal({
  connectedComponent: lqinterfaceModal,
});

function handleAdd() {
  modalApi.setData({});
  modalApi.open();
}

function handleEdit(record: LqInterfaceLog) {
  modalApi.setData({ id: record.logId });
  modalApi.open();
}

async function handleDelete(row: LqInterfaceLog) {
  if (!row.logId) return;
  await lqInterfaceRemove([row.logId]);
  await tableApi.query();
}

function handleMultiDelete() {
  const rows = tableApi.grid.getCheckboxRecords() as LqInterfaceLog[];
  const ids = rows
    .map((row) => row.logId)
    .filter((id): id is number | string => id !== undefined && id !== null);
  if (ids.length === 0) {
    return;
  }
  Modal.confirm({
    title: '提示',
    okType: 'danger',
    content: `确认删除选中的 ${ids.length} 条记录吗？`,
    onOk: async () => {
      await lqInterfaceRemove(ids);
      await tableApi.query();
    },
  });
}

function handleDownloadExcel() {
  commonDownloadExcel(
    lqInterfaceExport,
    '接口日志',
    tableApi.formApi.form.values,
    {},
  );
}
</script>

<template>
  <Page :auto-content-height="true">
    <BasicTable table-title="接口日志列表">
      <template #toolbar-tools>
        <Space>
          <a-button
            v-access:code="['output:lqInterface:export']"
            @click="handleDownloadExcel"
          >
            {{ $t('pages.common.export') }}
          </a-button>
          <a-button
            :disabled="!vxeCheckboxChecked(tableApi)"
            danger
            type="primary"
            v-access:code="['output:lqInterface:remove']"
            @click="handleMultiDelete"
          >
            {{ $t('pages.common.delete') }}
          </a-button>
          <a-button
            type="primary"
            v-access:code="['output:lqInterface:add']"
            @click="handleAdd"
          >
            {{ $t('pages.common.add') }}
          </a-button>
        </Space>
      </template>
      <template #action="{ row }">
        <Space>
          <ghost-button
            v-access:code="['output:lqInterface:edit']"
            @click.stop="handleEdit(row)"
          >
            {{ $t('pages.common.edit') }}
          </ghost-button>
          <Popconfirm
            :get-popup-container="getVxePopupContainer"
            placement="left"
            title="确认删除？"
            @confirm="handleDelete(row)"
          >
            <ghost-button
              danger
              v-access:code="['output:lqInterface:remove']"
              @click.stop=""
            >
              {{ $t('pages.common.delete') }}
            </ghost-button>
          </Popconfirm>
        </Space>
      </template>
    </BasicTable>
    <LqInterfaceModal @reload="tableApi.query()" />
  </Page>
</template>
