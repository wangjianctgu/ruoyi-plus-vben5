<script setup lang="ts">
import { onMounted, ref, watch } from 'vue';
import { useRoute, useRouter } from 'vue-router';

import { Page } from '@vben/common-ui';

import {
  ArrowLeftOutlined,
  DownOutlined,
  HistoryOutlined,
  SearchOutlined,
  SyncOutlined,
} from '@ant-design/icons-vue';
import {
  Button,
  Card,
  Dropdown,
  Form,
  Menu,
  message,
  Result,
  Select,
  Space,
  Tag,
} from 'ant-design-vue';

import {
  getCellExpandedData,
  getClickableCells,
  getReportFill,
  listReportsByTaskInstance,
} from '#/api/beehive/dataFill';
import { ReportDisplay } from '#/components/beehive';
import { getSsIdFromPath } from '#/utils/ssid';

import BankTreeSelect from './components/BankTreeSelect.vue';
import DataModHistoryDrawer from './components/DataModHistoryDrawer.vue';
import DataTraceDrawer from './components/DataTraceDrawer.vue';
import FormulaTraceDrawer from './components/FormulaTraceDrawer.vue';

const route = useRoute();
const router = useRouter();

const reportId = ref(route.query.reportId as string);
const bankId = ref(route.query.bankId as string);
const taskTemplateId = ref(route.query.taskTemplateId as string);
const dataDate = ref(route.query.dataDate as string);
const ssId = ref((route.query.ssId as string) || getSsIdFromPath());
const editable = ref('N');

const loading = ref(false);
const reportHtml = ref('');
const beforeContent = ref('');
const reportOptions = ref<any[]>([]);
const reportStatus = ref<any>(null);

// Report Display Ref
const reportDisplayRef = ref();

// Drawer visibility
const dataTraceVisible = ref(false);
const historyDrawerVisible = ref(false);
const formulaDrawerVisible = ref(false);

// Expansion modes
const currentMode = ref<'formula' | 'history' | 'none'>('none');
const expansionLoading = ref(false);
const clickableCells = ref<string[]>([]);
const currentCellInfo = ref<any>({});
const traceParams = ref<any>({});
const historyData = ref<any>({});
const formulaTreeData = ref<any[]>([]);

async function loadReport() {
  if (!reportId.value || !bankId.value || !dataDate.value) return;

  try {
    loading.value = true;
    const res = await getReportFill({
      ssId: ssId.value,
      reportId: reportId.value,
      bankId: bankId.value,
      dataDate: dataDate.value,
      editable: editable.value,
    });
    if (res) {
      reportHtml.value = res.content || '';
      beforeContent.value = res.beforeContent || '';

      const report = reportOptions.value.find(
        (r: any) => r.reportId === reportId.value,
      );
      if (report) {
        reportStatus.value = report;
      }

      // Clear highlights when loading new report
      if (currentMode.value !== 'none') {
        currentMode.value = 'none';
        clickableCells.value = [];
      }
    }
  } catch (error) {
    console.error(error);
    message.error('加载报表失败');
  } finally {
    loading.value = false;
  }
}

async function loadReportOptions() {
  if (!bankId.value || !taskTemplateId.value || !dataDate.value) {
    reportOptions.value = [];
    return;
  }
  try {
    const res = await listReportsByTaskInstance({
      ssId: ssId.value,
      taskTemplateId: taskTemplateId.value,
      dataDate: dataDate.value,
      bankId: bankId.value,
    });
    reportOptions.value = res || [];
  } catch (error) {
    console.error('加载报表列表失败', error);
  }
}

function handleOperation(type: string) {
  if (type === 'formula') {
    toggleMode('formula');
  } else if (type === 'history') {
    toggleMode('history');
  }
}

async function toggleMode(mode: 'formula' | 'history') {
  if (currentMode.value === mode) {
    currentMode.value = 'none';
    clearHighlights();
    return;
  }

  currentMode.value = mode;
  try {
    expansionLoading.value = true;
    const res: any = await getClickableCells(mode, {
      bankId: bankId.value,
      reportId: reportId.value,
      dataDate: dataDate.value,
      ssId: ssId.value,
    });
    clickableCells.value = res.clickableCells || [];
    highlightClickableCells();
    message.success(
      `${mode === 'formula' ? '公式追溯' : '修改历史'}模式已开启`,
    );
  } catch (error) {
    console.error(error);
  } finally {
    expansionLoading.value = false;
  }
}

function highlightClickableCells() {
  clearHighlights();
  const container = reportDisplayRef.value?.getReportContainer();
  if (!container) return;

  clickableCells.value.forEach((cellId: string) => {
    const [rowId, colId] = cellId.split('#');
    const tr = container.querySelector(`tr#${rowId}`);
    if (tr) {
      const td = tr.querySelector(`td[cid="${colId}"]`);
      if (td) {
        td.classList.add('expansion-clickable');
      }
    }
  });
}

function clearHighlights() {
  const container = reportDisplayRef.value?.getReportContainer();
  if (!container) return;
  container.querySelectorAll('.expansion-clickable').forEach((el: Element) => {
    el.classList.remove('expansion-clickable');
  });
}

async function handleCellClick(data: {
  cell: HTMLTableCellElement;
  col: number;
  row: number;
}) {
  if (currentMode.value === 'none') return;
  const { cell } = data;

  if (!cell || !cell.classList.contains('expansion-clickable')) return;

  const rowId = cell.closest('tr')?.id;
  const colId = cell.getAttribute('cid');
  if (!rowId || !colId) return;

  try {
    expansionLoading.value = true;
    const res = await getCellExpandedData(currentMode.value, {
      bankId: bankId.value,
      reportId: reportId.value,
      dataDate: dataDate.value,
      ssId: ssId.value,
      rowId,
      colId,
    });

    currentCellInfo.value = {
      rowId,
      colId,
      rowName: (
        cell.closest('tr')?.querySelector('td:first-child') as HTMLElement
      )?.innerText,
      colName: (
        reportDisplayRef.value
          ?.getReportContainer()
          ?.querySelector(
            `table thead th:nth-child(${(cell as any).cellIndex + 1})`,
          ) as HTMLElement
      )?.innerText,
      colValue: cell.innerText,
    };

    if (currentMode.value === 'history') {
      historyData.value = { datas: res, total: (res as any)?.length };
      historyDrawerVisible.value = true;
    } else if (currentMode.value === 'formula') {
      formulaTreeData.value = res || [];
      formulaDrawerVisible.value = true;
    }
  } catch (error) {
    console.error(error);
  } finally {
    expansionLoading.value = false;
  }
}

async function handleCellDoubleClick(data: {
  cell: HTMLTableCellElement;
  col: number;
  row: number;
}) {
  const { cell } = data;
  if (!cell) return;

  const rowId = cell.closest('tr')?.id;
  const colId = cell.getAttribute('cid');
  if (!rowId || !colId) return;

  currentCellInfo.value = {
    rowId,
    colId,
    rowName: (
      cell.closest('tr')?.querySelector('td:first-child') as HTMLElement
    )?.innerText,
    colName: (
      reportDisplayRef.value
        ?.getReportContainer()
        ?.querySelector(
          `table thead th:nth-child(${(cell as any).cellIndex + 1})`,
        ) as HTMLElement
    )?.innerText,
    colValue: cell.innerText,
  };

  traceParams.value = {
    ssId: ssId.value,
    taskTemplateId: taskTemplateId.value,
    reportId: reportId.value,
    bankId: bankId.value,
    dataDate: dataDate.value,
    editable: 'N',
  };

  dataTraceVisible.value = true;
}

function updateRoute() {
  router.replace({
    query: {
      ...route.query,
      reportId: reportId.value,
      bankId: bankId.value,
    },
  });
}

function handleGoBack() {
  router.push('/beehive/dataFill');
}

function handleBankChange() {
  loadReportOptions();
  reportId.value = '';
}

function handleReportChange(val: any) {
  reportId.value = val as string;
  updateRoute();
}

onMounted(async () => {
  await loadReportOptions();
  loadReport();
});

watch(
  () => [
    route.query.reportId,
    route.query.bankId,
    route.query.dataDate,
    route.query.ssId,
  ],
  async () => {
    const oldBankId = bankId.value;
    reportId.value = route.query.reportId as string;
    bankId.value = route.query.bankId as string;
    taskTemplateId.value = route.query.taskTemplateId as string;
    dataDate.value = route.query.dataDate as string;
    ssId.value = (route.query.ssId as string) || getSsIdFromPath();

    if (oldBankId !== bankId.value) {
      await loadReportOptions();
    }
    loadReport();
  },
);
</script>

<template>
  <Page :auto-content-height="true">
    <template #title>
      <div class="flex items-center">
        <Button type="link" @click="handleGoBack">
          <template #icon><ArrowLeftOutlined /></template>
          返回列表
        </Button>
      </div>
    </template>

    <div class="h-full border-none bg-transparent">
      <Card class="report-switch-header mb-4 shadow-sm">
        <Form layout="inline" size="small">
          <Form.Item label="机构">
            <BankTreeSelect
              v-model:value="bankId"
              :task-template-id="taskTemplateId"
              :ss-id="ssId"
              :data-date="dataDate"
              width="250px"
              @change="handleBankChange"
            />
          </Form.Item>
          <Form.Item label="报表">
            <Select
              v-model:value="reportId"
              placeholder="请选择报表"
              style="width: 300px"
              show-search
              :disabled="!bankId || reportOptions.length === 0"
              @change="handleReportChange"
            >
              <Select.Option
                v-for="item in reportOptions"
                :key="item.reportId"
                :value="item.reportId"
              >
                {{ item.reportName }} ({{ item.caliberId?.split('@')[0] }})
              </Select.Option>
            </Select>
          </Form.Item>
          <Form.Item>
            <Button @click="loadReport" :loading="loading">
              <template #icon><SyncOutlined /></template>
              刷新
            </Button>
          </Form.Item>
        </Form>
      </Card>

      <Affix :offset-top="0">
        <div
          class="z-10 flex items-center justify-between rounded-t-lg border-b bg-white p-4 shadow-sm dark:border-gray-700 dark:bg-[#1f1f1f]"
        >
          <div class="flex items-center gap-2">
            <span class="font-medium text-gray-500">报表查看：</span>
            <span class="font-bold">{{
              reportStatus?.reportName || reportId
            }}</span>
          </div>

          <Space v-if="reportId">
            <Tag v-if="reportStatus?.verifyStatus === 'PASS'" color="success">
              校验通过
            </Tag>
            <Tag
              v-else-if="reportStatus?.verifyStatus === 'NOTPASS'"
              color="error"
            >
              校验失败
            </Tag>
            <Tag v-else color="warning">待校验</Tag>

            <Dropdown>
              <Button> 辅助查询 <DownOutlined /> </Button>
              <template #overlay>
                <Menu @click="(e: any) => handleOperation(e.key as string)">
                  <Menu.Item key="trace">
                    <template #icon><SearchOutlined /></template>
                    公式追溯
                  </Menu.Item>
                  <Menu.Item key="history">
                    <template #icon><HistoryOutlined /></template>
                    修改历史
                  </Menu.Item>
                </Menu>
              </template>
            </Dropdown>
          </Space>
        </div>
      </Affix>

      <div class="rounded-b-lg bg-white p-4 dark:bg-[#1f1f1f]">
        <div
          v-if="beforeContent"
          v-html="beforeContent"
          class="report-header-content mb-4"
        ></div>

        <div class="relative min-h-[500px]">
          <ReportDisplay
            ref="reportDisplayRef"
            :report-html="reportHtml"
            :loading="loading"
            :show-toolbar="true"
            @cell-click="handleCellClick"
            @cell-dbl-click="handleCellDoubleClick"
          />
          <div
            v-if="!reportHtml && !loading"
            class="absolute inset-0 z-10 flex items-center justify-center bg-white/50"
          >
            <Result status="404" title="暂无报表数据" />
          </div>
        </div>
      </div>
    </div>

    <DataTraceDrawer
      v-model:visible="dataTraceVisible"
      :cell-info="currentCellInfo"
      :trace-params="traceParams"
    />

    <DataModHistoryDrawer
      v-model:visible="historyDrawerVisible"
      :cell-info="currentCellInfo"
      :history-data="historyData"
    />

    <FormulaTraceDrawer
      v-model:visible="formulaDrawerVisible"
      :loading="expansionLoading"
      :cell-info="currentCellInfo"
      :tree-data="formulaTreeData"
    />
  </Page>
</template>

<style scoped>
.report-switch-header {
  border-radius: 8px;
}

:deep(.expansion-clickable) {
  cursor: pointer;
  background-color: #e6f7ff !important;
  box-shadow: inset 0 0 0 1px #91d5ff;
}

:deep(.expansion-clickable:hover) {
  background-color: #bae7ff !important;
}

.report-header-content {
  overflow: auto;
}
</style>
