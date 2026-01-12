<script setup lang="ts">
import type { VbenFormProps } from '@vben/common-ui';

import type { VxeGridProps } from '#/adapter/vxe-table';
import type { SysWorkDays } from '#/api/system/workDays/model';

import { computed, onMounted, ref } from 'vue';
import { useRoute } from 'vue-router';

import { Page, useVbenModal } from '@vben/common-ui';
import { getVxePopupContainer } from '@vben/utils';

import { Modal, Popconfirm, Space } from 'ant-design-vue';

import { useVbenVxeGrid, vxeCheckboxChecked } from '#/adapter/vxe-table';
import { workCalendarListAll } from '#/api/system/workCalendar';
import {
  workDaysAllList,
  workDaysExport,
  workDaysList,
  workDaysRemove,
} from '#/api/system/workDays';
import { commonDownloadExcel } from '#/utils/file/download';

import { getColumns, querySchema } from './data';
import WorkDaysCalendar from './work-days-calendar.vue';
import workDaysModal from './work-days-modal.vue';

const route = useRoute();

// 从路由参数获取 swcId 和 calendarModel
const swcId = computed(() => String(route.query.swcId || ''));
const calendarModelFromRoute = computed(() =>
  Number(route.query.calendarModel),
);

// 模式状态：0-列表模式，1-日历模式
const currentMode = ref<number>(0);

// 日历数据
const calendarWorkDays = ref<SysWorkDays[]>([]);

// 根据模式显示不同的页面标题
const pageTitle = computed(() => {
  if (currentMode.value === 1) {
    return '日历模式';
  }
  return '工作日列表';
});

// 是否显示模式切换按钮
const showModeSwitch = computed(() => {
  return swcId.value && swcId.value !== '';
});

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
      'dateValue',
      ['params[beginDateValue]', 'params[endDateValue]'],
      ['YYYY-MM-DD', 'YYYY-MM-DD'],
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
  columns: getColumns(currentMode.value),
  height: 'auto',
  keepSource: true,
  pagerConfig: {},
  proxyConfig: {
    ajax: {
      query: async ({ page }, formValues = {}) => {
        return await workDaysList({
          pageNum: page.currentPage,
          pageSize: page.pageSize,
          swcId: swcId.value || undefined,
          ...formValues,
        });
      },
    },
  },
  rowConfig: {
    keyField: 'swdId',
  },
  id: 'system-workDays-index',
};

const [BasicTable, tableApi] = useVbenVxeGrid({
  formOptions,
  gridOptions,
});
const [WorkDaysModal, modalApi] = useVbenModal({
  connectedComponent: workDaysModal,
});

const workCalendarOptions = ref<Array<{ label: string; value: number }>>([]);

// 加载日历选项
async function loadWorkCalendarOptions() {
  try {
    const list = await workCalendarListAll();
    workCalendarOptions.value = list.map((item) => ({
      label: `${item.calendarName}(${item.calendarId})`,
      value: item.swcId!,
    }));
  } catch (error) {
    console.error('加载日历选项失败:', error);
  }
}

// 初始化时加载日历选项
onMounted(() => {
  loadWorkCalendarOptions();
  // 根据路由参数设置初始模式
  if (calendarModelFromRoute.value === 1 && swcId.value && swcId.value !== '') {
    currentMode.value = 1;
    loadCalendarWorkDays();
  }
});

// 切换到列表模式
function handleListMode() {
  currentMode.value = 0;
}

// 切换到日历模式
function handleCalendarMode() {
  currentMode.value = 1;
  loadCalendarWorkDays();
}

// 加载日历模式的所有工作日数据
async function loadCalendarWorkDays() {
  if (!swcId.value || swcId.value === '') return;
  try {
    const list = await workDaysAllList(swcId.value);
    calendarWorkDays.value = list || [];
  } catch (error) {
    console.error('加载日历数据失败:', error);
  }
}

function handleAdd() {
  modalApi.setData({
    workCalendarOptions: workCalendarOptions.value,
    swcId: swcId.value || undefined,
  });
  modalApi.open();
}

async function handleEdit(record: SysWorkDays) {
  modalApi.setData({
    id: record.swdId,
    workCalendarOptions: workCalendarOptions.value,
    swcId: swcId.value || undefined,
  });
  modalApi.open();
}

async function handleDelete(row: SysWorkDays) {
  await workDaysRemove([row.swdId!]);
  await tableApi.query();
}

function handleMultiDelete() {
  const rows = tableApi.grid.getCheckboxRecords();
  const ids = rows
    .map((row: SysWorkDays) => row.swdId)
    .filter((id): id is number => id !== undefined)
    .map(String);

  Modal.confirm({
    title: '提示',
    okType: 'danger',
    content: `确认删除选中的${ids.length}条记录吗？`,
    onOk: async () => {
      await workDaysRemove(ids);
      await tableApi.query();
    },
  });
}

function handleDownloadExcel() {
  commonDownloadExcel(workDaysExport, '工作日', tableApi.formApi.form.values, {
    fieldMappingTime: formOptions.fieldMappingTime,
  });
}
</script>

<template>
  <Page :auto-content-height="true">
    <!-- 模式切换按钮 -->
    <div v-if="showModeSwitch" class="mode-switch">
      <Space>
        <a-button
          :type="currentMode === 0 ? 'primary' : 'default'"
          @click="handleListMode"
        >
          列表模式
        </a-button>
        <a-button
          :type="currentMode === 1 ? 'primary' : 'default'"
          @click="handleCalendarMode"
        >
          日历模式
        </a-button>
      </Space>
    </div>

    <!-- 列表模式 -->
    <BasicTable v-if="currentMode === 0" :table-title="pageTitle">
      <template #toolbar-tools>
        <Space>
          <a-button
            v-access:code="['system:workDays:export']"
            @click="handleDownloadExcel"
          >
            {{ $t('pages.common.export') }}
          </a-button>
          <a-button
            :disabled="!vxeCheckboxChecked(tableApi)"
            danger
            type="primary"
            v-access:code="['system:workDays:remove']"
            @click="handleMultiDelete"
          >
            {{ $t('pages.common.delete') }}
          </a-button>
          <a-button
            type="primary"
            v-access:code="['system:workDays:add']"
            @click="handleAdd"
          >
            {{ $t('pages.common.add') }}
          </a-button>
        </Space>
      </template>
      <template #action="{ row }">
        <Space>
          <ghost-button
            v-access:code="['system:workDays:edit']"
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
              v-access:code="['system:workDays:remove']"
              @click.stop=""
            >
              {{ $t('pages.common.delete') }}
            </ghost-button>
          </Popconfirm>
        </Space>
      </template>
    </BasicTable>

    <!-- 日历模式 -->
    <WorkDaysCalendar
      v-if="currentMode === 1"
      :work-days="calendarWorkDays"
      :swc-id="swcId"
      @reload="loadCalendarWorkDays"
    />

    <WorkDaysModal @reload="tableApi.query()" />
  </Page>
</template>

<style scoped>
.mode-switch {
  padding: 12px 16px;
  margin-bottom: 16px;
  background: #fff;
  border-radius: 8px;
}
</style>
