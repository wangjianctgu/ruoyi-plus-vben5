<script setup lang="ts">
import { computed, ref } from 'vue';

import { useVbenDrawer } from '@vben/common-ui';
import { cloneDeep } from '@vben/utils';

import { SearchOutlined } from '@ant-design/icons-vue';
import { Alert, Input, message, Table, Tree } from 'ant-design-vue';

import { useVbenForm } from '#/adapter/form';
import {
  addTaskTemplate,
  getCheckReport,
  getInstTree,
  getTaskTemplate,
  saveTaskTemplateBanks,
  saveTaskTemplateReports,
  updateTaskTemplate,
} from '#/api/beehive/taskTemplate';
import { listAllSummaryType } from '#/api/system/summaryType';
import { workCalendarList } from '#/api/system/workCalendar';
import { defaultFormValueGetter, useBeforeCloseDiff } from '#/utils/popup';
import { renderDict } from '#/utils/render';
import { getSsIdFromPath } from '#/utils/ssid';

import { drawerSchema } from './data';

const emit = defineEmits<{ reload: [] }>();

interface DrawerProps {
  ssId?: string;
  taskTemplateId?: string;
  update: boolean;
}

const isUpdate = ref(false);
const title = computed(() =>
  isUpdate.value ? '修改任务模板' : '添加任务模板',
);

// Summary Type & Work Calendar Options
const summaryTypeOptions = ref<any[]>([]);
const workCalendarOptions = ref<any[]>([]);

// Institution Tree
const bankTreeData = ref<any[]>([]);
const selectedBankIds = ref<string[]>([]);
const bankTreeProps = {
  children: 'children',
  title: 'label',
  key: 'id',
};

// Report Selection
const reportLoading = ref(false);
const allReportList = ref<any[]>([]); // To store all reports for client-side filtering/selection
const reportList = ref<any[]>([]); // Filtered and paginated list for display
const selectedReportIds = ref<string[]>([]);
const selectedTaskFrequence = ref<string | undefined>(undefined);
const reportSearchKeyword = ref('');
const totalReports = ref(0);

const [BasicForm, formApi] = useVbenForm({
  commonConfig: {
    componentProps: {
      class: 'w-full',
      allowClear: true,
    },
    formItemClass: 'col-span-2',
    labelWidth: 140,
  },
  schema: drawerSchema(),
  showDefaultActions: false,
  wrapperClass: 'grid-cols-2',
});

async function handleTaskTemplateIdChange(taskTemplateId: string) {
  if (!taskTemplateId) return;
  const values = await formApi.getValues();
  // Refresh bank tree if summary type is already selected
  if (values.summaryTypeId) {
    await handleSummaryTypeChange(values.summaryTypeId);
  }
  // Refresh report list
  await fetchReports(taskTemplateId);
}

// Fetch options
async function fetchOptions() {
  try {
    const summaryTypes = await listAllSummaryType();
    summaryTypeOptions.value = (summaryTypes || []).map((item: any) => ({
      label: item.summaryTypeName,
      value: item.summaryTypeId,
    }));

    const calendars = await workCalendarList({ pageNum: 1, pageSize: 100 });
    workCalendarOptions.value = (calendars.rows || []).map((item: any) => ({
      label: item.calendarName,
      value: item.calendarId,
    }));

    await formApi.updateSchema([
      {
        fieldName: 'taskTemplateId',
        componentProps: {
          onChange: (val: string) => handleTaskTemplateIdChange(val),
        },
      },
      {
        fieldName: 'summaryTypeId',
        componentProps: {
          options: summaryTypeOptions.value,
          onChange: (val: string) => handleSummaryTypeChange(val),
        },
      },
      {
        fieldName: 'taskFrequence',
        componentProps: {
          onChange: (val: string) => handleTaskFrequenceChange(val),
        },
      },
      {
        fieldName: 'workDayId',
        componentProps: {
          options: workCalendarOptions.value,
        },
      },
    ]);
  } catch (error) {
    console.error('Failed to fetch options:', error);
  }
}

async function handleSummaryTypeChange(summaryTypeId: string) {
  if (!summaryTypeId) {
    bankTreeData.value = [];
    selectedBankIds.value = [];
    return;
  }
  try {
    const values = await formApi.getValues();
    const taskTemplateId = (values as any).taskTemplateId;
    const res = await getInstTree({
      ssId: getSsIdFromPath(),
      summaryTypeId,
      taskTemplateId: taskTemplateId || '',
    });
    // The API returns { treeData, checkedKeys }
    if (res && (res as any).treeData) {
      bankTreeData.value = (res as any).treeData;
      selectedBankIds.value = (res as any).checkedKeys || [];
    } else {
      bankTreeData.value = (res as any[]) || [];
      selectedBankIds.value = [];
    }
  } catch (error) {
    console.error('Failed to fetch bank tree:', error);
  }
}

function filterSelectedReportsByTaskFrequence(taskFrequence?: string) {
  if (!taskFrequence) {
    return;
  }

  const reportIds = new Set(
    (allReportList.value || [])
      .filter((item) => item.REPORT_FREQENCE === taskFrequence)
      .map((item) => item.REPORT_ID),
  );

  selectedReportIds.value = selectedReportIds.value.filter((reportId) =>
    reportIds.has(reportId),
  );
}

function handleReportFilter() {
  const filtered = (allReportList.value || []).filter((item) => {
    const keyword = reportSearchKeyword.value.toLowerCase();
    const matchesTaskFrequence =
      !selectedTaskFrequence.value ||
      item.REPORT_FREQENCE === selectedTaskFrequence.value;

    return (
      matchesTaskFrequence &&
      (!keyword ||
        (item.REPORT_ID && item.REPORT_ID.toLowerCase().includes(keyword)) ||
        (item.REPORT_NAME && item.REPORT_NAME.toLowerCase().includes(keyword)))
    );
  });

  totalReports.value = filtered.length;
  reportList.value = filtered;
}

function handleTaskFrequenceChange(taskFrequence?: string) {
  selectedTaskFrequence.value = taskFrequence;
  filterSelectedReportsByTaskFrequence(taskFrequence);
  handleReportFilter();
}

async function fetchReports(taskTemplateId?: string) {
  reportLoading.value = true;
  try {
    let tid = taskTemplateId;
    if (!tid) {
      const values = formApi.getValues();
      tid = (values as any).taskTemplateId;
    }

    const params = {
      ssId: getSsIdFromPath(),
      taskTemplateId: tid || '',
    };
    const res = await getCheckReport(params);
    const data = (res as any).data || res || [];
    allReportList.value = data;

    // Initialize selectedReportIds based on CHECKED property
    selectedReportIds.value = data
      .filter((item: any) => item.CHECKED === '1')
      .map((item: any) => item.REPORT_ID);

    filterSelectedReportsByTaskFrequence(selectedTaskFrequence.value);
    handleReportFilter();
  } catch (error) {
    console.error('Failed to fetch reports:', error);
  } finally {
    reportLoading.value = false;
  }
}

function onReportSearch() {
  handleReportFilter();
}

const { onBeforeClose, markInitialized, resetInitialized } = useBeforeCloseDiff(
  {
    initializedGetter: defaultFormValueGetter(formApi),
    currentGetter: defaultFormValueGetter(formApi),
  },
);

const [BasicDrawer, drawerApi] = useVbenDrawer({
  onBeforeClose,
  onClosed: handleClosed,
  onConfirm: handleConfirm,
  async onOpenChange(isOpen) {
    if (!isOpen) return;
    drawerApi.drawerLoading(true);

    try {
      await fetchOptions();

      const { ssId, taskTemplateId, update } =
        drawerApi.getData() as DrawerProps;
      isUpdate.value = update;

      if (ssId && taskTemplateId && update) {
        const record = await getTaskTemplate(ssId, taskTemplateId);
        const displayData = {
          ...record,
          isUpdate: true,
        };

        // Split combined deadline strings as per old project logic: "days HH:mm"
        if (
          record.systemDeadline &&
          typeof record.systemDeadline === 'string'
        ) {
          const parts = record.systemDeadline.split(' ');
          if (parts.length === 2 && parts[0] && parts[1]) {
            displayData.systemDeadlineDays = Number.parseInt(parts[0], 10);
            displayData.systemDeadline = parts[1];
          }
        }

        const innerDl = record.systemAudDeadline || record.innerDeadline;
        if (innerDl && typeof innerDl === 'string') {
          const parts = innerDl.split(' ');
          if (parts.length === 2 && parts[0] && parts[1]) {
            displayData.innerDeadlineDays = Number.parseInt(parts[0], 10);
            displayData.innerDeadline = parts[1];
          }
        }

        displayData.initOpers = record.initOpers
          ? (record.initOpers as any).split(',')
          : [];

        await formApi.setValues(displayData);
        selectedTaskFrequence.value = displayData.taskFrequence;
        if (record.summaryTypeId) {
          await handleSummaryTypeChange(record.summaryTypeId);
        }
        await fetchReports(taskTemplateId || '');
      } else {
        await formApi.setValues({
          ssId: getSsIdFromPath(),
          taskFrequence: 'M',
          startMode: 'AUTO',
          offsetDays: 0,
          startTime: '05:00',
          systemDeadline: '12:30',
          systemDeadlineDays: 1,
          innerDeadline: '12:30',
          innerDeadlineDays: 1,
          needReady: 'N',
          needReview: 'N',
          needAuditSelf: 'N',
          needAuditSup: 'N',
          needFourEyes: 'N',
          manualSelectOrgs: 'N',
          bankBySumType: 'Y',
          needSubmitCheck: 'N',
          initAuto: 'N',
          taskTemplateId: '',
        });
        selectedTaskFrequence.value = 'M';
        await fetchReports();
      }

      await markInitialized();
    } catch (error) {
      console.error('Drawer open failed:', error);
    } finally {
      drawerApi.drawerLoading(false);
    }
  },
});

async function handleConfirm() {
  try {
    drawerApi.lock(true);
    const { valid } = await formApi.validate();
    if (!valid) return;

    const values = await formApi.getValues();
    const data = cloneDeep(values);
    data.ssId = data.ssId || getSsIdFromPath();
    // Backwards compatibility for typo in old project
    data.needReday = data.needReady;

    // Set hidden parameters as per old project logic
    data.bankBySumType = data.bankBySumType || 'Y';
    data.needSubmitCheck = data.needSubmitCheck || 'N';

    // Formatting as per old project logic
    if (data.systemDeadline && data.systemDeadlineDays !== undefined) {
      data.systemDeadline = `${data.systemDeadlineDays} ${data.systemDeadline}`;
    }
    if (data.innerDeadline && data.innerDeadlineDays !== undefined) {
      data.innerDeadline = `${data.innerDeadlineDays} ${data.innerDeadline}`;
      // In old code, systemAudDeadline is sent with the same value as innerDeadline
      data.systemAudDeadline = data.innerDeadline;
    }
    if (data.initOpers && Array.isArray(data.initOpers)) {
      data.initOpers = data.initOpers.join(',');
    }

    await (isUpdate.value ? updateTaskTemplate(data) : addTaskTemplate(data));

    // Save report associations - following old logic of sending array of objects
    const reportData = (selectedReportIds.value || []).map(
      (reportId, index) => ({
        ssId: data.ssId,
        taskTemplateId: data.taskTemplateId,
        reportId,
        runOrder: index + 1,
      }),
    );
    await saveTaskTemplateReports(reportData);

    // Save bank associations - following old logic
    const bankData = (selectedBankIds.value || []).map((bankId) => ({
      ssId: data.ssId,
      taskTemplateId: data.taskTemplateId,
      bankId,
    }));
    await saveTaskTemplateBanks(bankData);

    message.success(isUpdate.value ? '修改成功' : '新增成功');
    resetInitialized();
    emit('reload');
    drawerApi.close();
  } catch (error) {
    console.error(error);
  } finally {
    drawerApi.lock(false);
  }
}

async function handleClosed() {
  await formApi.resetForm();
  selectedBankIds.value = [];
  selectedReportIds.value = [];
  bankTreeData.value = [];
  allReportList.value = [];
  reportList.value = [];
  selectedTaskFrequence.value = undefined;
  resetInitialized();
}

const reportColumns = [
  { title: '报表编号', dataIndex: 'REPORT_ID', width: 120 },
  { title: '报表名称', dataIndex: 'REPORT_NAME', ellipsis: true },
  {
    title: '频度',
    dataIndex: 'REPORT_FREQENCE',
    width: 80,
    customRender: ({ record }: any) => {
      return renderDict(record.REPORT_FREQENCE, 'beehive_report_freqence');
    },
  },
];

function onReportSelectChange(keys: any[]) {
  selectedReportIds.value = keys;
}
</script>

<template>
  <BasicDrawer :title="title" class="w-[900px]">
    <BasicForm>
      <template #bankTreeSlot>
        <div
          v-if="bankTreeData.length > 0"
          class="max-h-[300px] overflow-auto rounded border p-2"
        >
          <Tree
            v-model:checked-keys="selectedBankIds"
            :tree-data="bankTreeData"
            :field-names="bankTreeProps"
            checkable
            default-expand-all
          />
        </div>
        <div v-else class="text-gray-400">请先选择汇总关系</div>
      </template>

      <template #reportSelectionSlot>
        <div class="mb-4">
          <Alert
            message="请选择需要关联到此任务模板的报表"
            type="info"
            show-icon
            class="mb-2"
          />
          <div class="mb-2 flex gap-2">
            <Input
              v-model:value="reportSearchKeyword"
              placeholder="请输入报表编号或名称"
              class="w-[300px]"
              @press-enter="onReportSearch"
            />
            <a-button type="primary" @click="onReportSearch">
              <template #icon>
                <SearchOutlined />
              </template>
              搜索
            </a-button>
          </div>
          <Table
            :columns="reportColumns"
            :data-source="reportList"
            :loading="reportLoading"
            :row-selection="{
              selectedRowKeys: selectedReportIds,
              onChange: onReportSelectChange,
            }"
            row-key="REPORT_ID"
            :pagination="false"
            :scroll="{ y: 400 }"
            size="small"
            bordered
          />
          <div class="mt-2 flex items-center justify-between">
            <span>
              已选择
              <span class="font-bold text-blue-600">{{
                selectedReportIds.length
              }}</span>
              个报表
            </span>
          </div>
        </div>
      </template>
    </BasicForm>
  </BasicDrawer>
</template>
