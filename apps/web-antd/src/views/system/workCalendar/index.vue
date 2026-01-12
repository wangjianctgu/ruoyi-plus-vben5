<script setup lang="ts">
import type { VbenFormProps } from '@vben/common-ui';

import type { VxeGridProps } from '#/adapter/vxe-table';
import type { SysWorkCalendar } from '#/api/system/workCalendar/model';

import { useRouter } from 'vue-router';

import { Page, useVbenModal } from '@vben/common-ui';
import { getVxePopupContainer } from '@vben/utils';

import { Modal, Popconfirm, Space } from 'ant-design-vue';

import { useVbenVxeGrid, vxeCheckboxChecked } from '#/adapter/vxe-table';
import {
  workCalendarExport,
  workCalendarList,
  workCalendarRemove,
} from '#/api/system/workCalendar';
import { commonDownloadExcel } from '#/utils/file/download';

import { columns, querySchema } from './data';
import workCalendarModal from './work-calendar-modal.vue';

const router = useRouter();

const formOptions: VbenFormProps = {
  commonConfig: {
    labelWidth: 80,
    componentProps: {
      allowClear: true,
    },
  },
  schema: querySchema(),
  wrapperClass: 'grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4',
  // 日期选择格式化
  fieldMappingTime: [
    [
      'createTime',
      ['params[beginTime]', 'params[endTime]'],
      ['YYYY-MM-DD 00:00:00', 'YYYY-MM-DD 23:59:59'],
    ],
  ],
};

const gridOptions: VxeGridProps = {
  checkboxConfig: {
    // 高亮
    highlight: true,
    // 翻页时保留选中状态
    reserve: true,
  },
  columns,
  height: 'auto',
  keepSource: true,
  pagerConfig: {},
  proxyConfig: {
    ajax: {
      query: async ({ page }, formValues = {}) => {
        return await workCalendarList({
          pageNum: page.currentPage,
          pageSize: page.pageSize,
          ...formValues,
        });
      },
    },
  },
  rowConfig: {
    keyField: 'swcId',
  },
  id: 'system-workCalendar-index',
};

const [BasicTable, tableApi] = useVbenVxeGrid({
  formOptions,
  gridOptions,
});
const [WorkCalendarModal, modalApi] = useVbenModal({
  connectedComponent: workCalendarModal,
});

function handleAdd() {
  modalApi.setData({});
  modalApi.open();
}

async function handleEdit(record: SysWorkCalendar) {
  modalApi.setData({ id: record.swcId });
  modalApi.open();
}

async function handleDelete(row: SysWorkCalendar) {
  await workCalendarRemove([row.swcId!]);
  await tableApi.query();
}

function handleMultiDelete() {
  const rows = tableApi.grid.getCheckboxRecords();
  const ids = rows
    .map((row: SysWorkCalendar) => row.swcId)
    .filter((id): id is number => id !== undefined)
    .map(String);

  Modal.confirm({
    title: '提示',
    okType: 'danger',
    content: `确认删除选中的${ids.length}条记录吗？`,
    onOk: async () => {
      await workCalendarRemove(ids);
      await tableApi.query();
    },
  });
}

function handleDownloadExcel() {
  commonDownloadExcel(
    workCalendarExport,
    '工作日历',
    tableApi.formApi.form.values,
    {
      fieldMappingTime: formOptions.fieldMappingTime,
    },
  );
}

/** 所有日历明细查询 */
function handleWorkDaysDetailAll() {
  router.push('/system/workConfig/workDays');
}

/** 日历明细查询 - 列表模式 */
function handleWorkDaysDetail(row: SysWorkCalendar) {
  const swcId = row.swcId || '';
  const calendarModel = 0;
  const params = { swcId, calendarModel };
  router.push({
    path: `/system/workConfig/workDays`,
    query: params,
  });
}

/** 日历样式查看 - 日历模式 */
function handleCalendarSample(row: SysWorkCalendar) {
  const swcId = row.swcId || '';
  const calendarModel = 1;
  const params = { swcId, calendarModel };
  console.log('params:', params);

  router.push({
    path: `/system/workConfig/workDays`,
    query: params,
  });
}
</script>

<template>
  <Page :auto-content-height="true">
    <BasicTable table-title="工作日历列表">
      <template #toolbar-tools>
        <Space>
          <a-button
            v-access:code="['system:workDays:list']"
            @click="handleWorkDaysDetailAll"
          >
            所有日历明细
          </a-button>
          <a-button
            v-access:code="['system:workCalendar:export']"
            @click="handleDownloadExcel"
          >
            {{ $t('pages.common.export') }}
          </a-button>
          <a-button
            :disabled="!vxeCheckboxChecked(tableApi)"
            danger
            type="primary"
            v-access:code="['system:workCalendar:remove']"
            @click="handleMultiDelete"
          >
            {{ $t('pages.common.delete') }}
          </a-button>
          <a-button
            type="primary"
            v-access:code="['system:workCalendar:add']"
            @click="handleAdd"
          >
            {{ $t('pages.common.add') }}
          </a-button>
        </Space>
      </template>
      <template #action="{ row }">
        <Space>
          <ghost-button
            v-access:code="['system:workCalendar:edit']"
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
              v-access:code="['system:workCalendar:remove']"
              @click.stop=""
            >
              {{ $t('pages.common.delete') }}
            </ghost-button>
          </Popconfirm>
        </Space>
      </template>
      <template #calendarDetail="{ row }">
        <Space>
          <ghost-button
            v-access:code="['system:workDays:list']"
            @click.stop="handleWorkDaysDetail(row)"
          >
            列表模式
          </ghost-button>
          <ghost-button
            v-access:code="['system:workCalendar:sample']"
            @click.stop="handleCalendarSample(row)"
          >
            日历模式
          </ghost-button>
        </Space>
      </template>
    </BasicTable>
    <WorkCalendarModal @reload="tableApi.query()" />
  </Page>
</template>
