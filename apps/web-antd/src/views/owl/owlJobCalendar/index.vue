<script setup lang="ts">
import type { OwlJobCalendar } from '#/api/owl/owlJobCalendar/model';

import { ref } from 'vue';

import { Page, useVbenModal } from '@vben/common-ui';
import { getVxePopupContainer } from '@vben/utils';

import { Modal, Popconfirm, Space, Tag } from 'ant-design-vue';

import { useVbenVxeGrid, vxeCheckboxChecked } from '#/adapter/vxe-table';
import {
  delOwlJobCalendar,
  exportOwlJobCalendar,
  owlJobCalendarList,
} from '#/api/owl/owlJobCalendar';
import { commonDownloadExcel } from '#/utils/file/download';

import { columns, querySchema } from './data';

const loading = ref(false);
const [BasicTable, tableApi] = useVbenVxeGrid({
  formOptions: {
    commonConfig: {
      componentProps: {
        allowClear: true,
      },
      labelWidth: 120,
    },
    schema: querySchema(),
    wrapperClass: 'grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4',
  },
  gridOptions: {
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
          return await owlJobCalendarList({
            pageNum: page.currentPage,
            pageSize: page.pageSize,
            ...formValues,
          });
        },
      },
    },
    rowConfig: {
      keyField: 'logicId',
    },
    id: 'owl-job-calendar-index',
  },
});

function handleAdd() {
  Modal.info({
    title: '提示',
    content: '新增功能待实现',
  });
}

function handleEdit(row: OwlJobCalendar) {
  Modal.info({
    title: '提示',
    content: '修改功能待实现',
  });
}

async function handleDelete(row: OwlJobCalendar) {
  await delOwlJobCalendar([row.logicId!]);
  await tableApi.query();
}

function handleMultiDelete() {
  const rows = tableApi.grid.getCheckboxRecords();
  const ids = rows
    .map((row: OwlJobCalendar) => row.logicId)
    .filter((id): id is number => id !== undefined);

  Modal.confirm({
    title: '提示',
    okType: 'danger',
    content: `确认删除选中的${ids.length}条记录吗？`,
    onOk: async () => {
      await delOwlJobCalendar(ids);
      await tableApi.query();
    },
  });
}

function handleDownloadExcel() {
  commonDownloadExcel(exportOwlJobCalendar, '流程日历管理', tableApi.formApi.form.values);
}

function getIsRunStyle(isRun: string) {
  if (isRun === '已运行') {
    return { color: '#52c41a' };
  }
  return { color: '#000000' };
}

function getAutoRegFlagTag(autoRegFlag: string) {
  return autoRegFlag === '1' ? '是' : '否';
}
</script>

<template>
  <Page auto-content-height>
    <BasicTable table-title="流程日历管理列表">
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
      <template #runFreq="{ row }">
        <Tag color="blue">{{ row.runFreq }}</Tag>
      </template>
      <template #autoRegFlag="{ row }">
        <Tag :color="row.autoRegFlag === '1' ? 'green' : 'default'">
          {{ getAutoRegFlagTag(row.autoRegFlag) }}
        </Tag>
      </template>
      <template #isRun="{ row }">
        <span :style="getIsRunStyle(row.isRun)">{{ row.isRun }}</span>
      </template>
      <template #action="{ row }">
        <Space>
          <ghost-button @click="handleEdit(row)">修改</ghost-button>
          <Popconfirm
            :get-popup-container="getVxePopupContainer"
            placement="left"
            title="确认删除？"
            @confirm="handleDelete(row)"
          >
            <ghost-button danger @click.stop="">删除</ghost-button>
          </Popconfirm>
        </Space>
      </template>
    </BasicTable>
  </Page>
</template>