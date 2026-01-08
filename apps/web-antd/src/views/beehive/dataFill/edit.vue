<script setup lang="ts">
import { onMounted, ref } from 'vue';
import { useRoute, useRouter } from 'vue-router';

import { Page } from '@vben/common-ui';

import {
  CalculatorOutlined,
  CheckOutlined,
  CopyOutlined,
  DownloadOutlined,
  DownOutlined,
  FileExcelOutlined,
  FileTextOutlined,
  HistoryOutlined,
  InfoCircleOutlined,
  RollbackOutlined,
  SaveOutlined,
  SearchOutlined,
  SendOutlined,
  SyncOutlined,
  UploadOutlined,
  WarningOutlined,
} from '@ant-design/icons-vue';
import {
  Button,
  Card,
  Dropdown,
  Form,
  Input,
  Menu,
  message,
  Modal,
  Result,
  Select,
  Tag,
} from 'ant-design-vue';

import {
  calcReportData,
  export3Report,
  getReportFill,
  listReportsByTaskInstance,
  normalSubmit,
  recoverReportData,
  saveReportData,
  verifyReportData,
} from '#/api/beehive/dataFill';
import { ReportDisplay } from '#/components/beehive';
import { getSsIdFromPath } from '#/utils/ssid';

import AdjustReasonDialog from './components/AdjustReasonDialog.vue';
import BankTreeSelect from './components/BankTreeSelect.vue';
import BatchSubmitResult from './components/BatchSubmitResult.vue';
import DataModHistoryDrawer from './components/DataModHistoryDrawer.vue';
import DataTraceDrawer from './components/DataTraceDrawer.vue';
import FormulaTraceDrawer from './components/FormulaTraceDrawer.vue';
import ImportDialog from './components/ImportDialog.vue';

const route = useRoute();
const router = useRouter();

// Query Parameters
const reportId = ref(route.query.reportId as string);
const bankId = ref(route.query.bankId as string);
const taskTemplateId = ref(route.query.taskTemplateId as string);
const dataDate = ref(route.query.dataDate as string);
const ssId = ref((route.query.ssId as string) || getSsIdFromPath());
const editable = ref('Y');

// State
const loading = ref(false);
const reportHtml = ref('');
const beforeContent = ref('');
const reportOptions = ref<any[]>([]);
const changedData = ref<Record<string, string>>({});

// Status Indicators
const verifyStatus = ref('NOTRUN');
const totalVerifyStatus = ref('NOTRUN');
const warningStatus = ref('NOTRUN');

// Button Loading States
const buttonLoading = ref({
  save: false,
  recover: false,
  reportCalc: false,
  total: false,
  calc: false,
  verify: false,
  warning: false,
  submit: false,
  export: false,
});

// Report Display Ref
const reportDisplayRef = ref();
const reportContainer = ref<HTMLElement | null>(null);

// Dialog/Drawer visibility
const adjustDialogVisible = ref(false);
const importDialogVisible = ref(false);
const dataTraceVisible = ref(false);
const historyDrawerVisible = ref(false);
const formulaDrawerVisible = ref(false);
const batchResultVisible = ref(false);

// Expansion modes & data (Placeholders for now, logic to be fully expanded if needed)
const currentMode = ref<'formula' | 'history' | 'none'>('none');
const expansionLoading = ref(false);
const clickableCells = ref<string[]>([]);
const currentCellInfo = ref<any>({});
const traceParams = ref<any>({});
const historyData = ref<any>({});
const formulaTreeData = ref<any[]>([]);
const batchResultData = ref<any>({});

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
    if (res?.content) {
      reportHtml.value = res.content;
      beforeContent.value = res.beforeContent || '';
    } else {
      reportHtml.value = '';
    }
    document.title = `数据填报 - ${res?.reportName || reportId.value}`;

    // Reset and fetch status
    fetchReportStatus();
  } catch (error) {
    console.error(error);
    message.error('加载报表数据失败');
  } finally {
    loading.value = false;
  }
}

async function fetchReportStatus() {
  try {
    const res = await listReportsByTaskInstance({
      taskTemplateId: taskTemplateId.value,
      dataDate: dataDate.value,
      bankId: bankId.value,
      ssId: ssId.value,
      reportId: reportId.value,
    });
    if (res && res.length > 0) {
      const statusData = res.find((r: any) => r.reportId === reportId.value);
      if (statusData) {
        verifyStatus.value = statusData.verifyStatus;
        totalVerifyStatus.value = statusData.totalVerifyStatus;
        warningStatus.value = statusData.warningStatus;
      }
    }
  } catch (error) {
    console.error('Failed to fetch report status', error);
  }
}

// Data Collection Logic
function getContainer(): HTMLElement | null {
  return reportDisplayRef.value?.getReportContainer() || reportContainer.value;
}

function saveOriginalValues() {
  const container = getContainer();
  if (!container) return;
  const inputs = container.querySelectorAll('input[type="text"]');
  inputs.forEach((input: any) => {
    const value = input.value || '0';
    input.dataset.original = value;
  });
}

function validateInputFormat(input: HTMLInputElement): boolean {
  const dataType = input.getAttribute('dtype') || 'N';
  const precision = Number.parseInt(input.getAttribute('pn') || '0', 10);
  const maxLength = Number.parseInt(input.getAttribute('maxlength') || '0', 10);
  const value = input.value.trim();

  if (!value) return true;

  if (dataType === 'N') {
    if (!/^-?\d*(?:\.\d*)?$/.test(value)) return false;
    if (precision > 0) {
      const parts = value.split('.');
      if (parts.length > 1 && parts[1].length > precision) return false;
    }
    if (maxLength > 0 && value.length > maxLength) return false;
  }
  return true;
}

function collectChangedData(): boolean {
  changedData.value = {};
  let hasInvalidFormat = false;
  const container = getContainer();
  if (!container) return false;
  const inputs = container.querySelectorAll('input[type="text"]');
  let modifiedCount = 0;

  inputs.forEach((input: any) => {
    const rowId = input.closest('tr')?.id;
    const colId = input.getAttribute('cid');

    let id = null;
    id =
      rowId && colId && rowId !== 'undefined'
        ? `${rowId}#${colId}`
        : input.getAttribute('id') || input.getAttribute('name');

    const originalValue = input.dataset.original || '0';
    const currentValue = input.value || '0';

    if (validateInputFormat(input)) {
      input.closest('td')?.classList.remove('cell-error');
    } else {
      hasInvalidFormat = true;
      input.closest('td')?.classList.add('cell-error');
    }

    if (id && (currentValue !== originalValue || currentValue !== '0')) {
      changedData.value[id] = currentValue;
      modifiedCount++;
    }
  });

  if (hasInvalidFormat) {
    message.error('存在格式错误的数据，请先修正');
    return false;
  }

  return true;
}

function handleInputChange(event: any) {
  const { input, cell, originalValue, currentValue } = event;

  if (originalValue === currentValue) {
    input.dataset.changed = 'false';
    cell?.classList.remove('cell-changed', 'cell-error', 'cell-warning');
  } else {
    input.dataset.changed = 'true';
    cell?.classList.remove('cell-changed', 'cell-error', 'cell-warning');

    if (validateInputFormat(input)) {
      cell?.classList.add('cell-changed');
    } else {
      cell?.classList.add('cell-error');
    }
  }
}

function handleReportInitialized(container: HTMLElement) {
  reportContainer.value = container;
  setTimeout(() => {
    saveOriginalValues();
  }, 500);
}

// Operations
async function handleSave() {
  if (collectChangedData() === false) return;

  if (Object.keys(changedData.value).length === 0) {
    message.info('当前没有修改的数据');
    return;
  }

  try {
    loading.value = true;
    buttonLoading.value.save = true;
    const res = await saveReportData(
      {
        ssId: ssId.value,
        reportId: reportId.value,
        bankId: bankId.value,
        dataDate: dataDate.value,
      },
      changedData.value,
    );

    if (res) {
      message.success('保存成功');
      loadReport();
    }
  } catch (error: any) {
    message.error(`保存数据出错: ${error.message || '未知错误'}`);
  } finally {
    loading.value = false;
    buttonLoading.value.save = false;
  }
}

async function handleCalcOperation(operId: 'calc' | 'report_calc' | 'total') {
  if (collectChangedData() === false) return;

  try {
    loading.value = true;
    buttonLoading.value[operId] = true;

    const res = await calcReportData(
      {
        ssId: ssId.value,
        reportId: reportId.value,
        bankId: bankId.value,
        dataDate: dataDate.value,
        operId,
      },
      changedData.value,
    );

    if (res) {
      message.success('计算完成');
      loadReport();
    }
  } catch (error: any) {
    message.error(`计算出错: ${error.message || '未知错误'}`);
  } finally {
    loading.value = false;
    // @ts-ignore
    buttonLoading.value[operId] = false;
  }
}

async function handleVerifyImpl(operId: 'verify' | 'warning') {
  if (collectChangedData() === false) return;

  try {
    loading.value = true;
    // @ts-ignore
    buttonLoading.value[operId] = true;

    const res = await verifyReportData(
      {
        ssId: ssId.value,
        reportId: reportId.value,
        bankId: bankId.value,
        dataDate: dataDate.value,
        taskTemplateId: taskTemplateId.value,
        operId,
      },
      changedData.value,
    );

    if (res) {
      message.success('操作完成');
      fetchReportStatus();
    }
  } catch (error: any) {
    message.error(`操作出错: ${error.message || '未知错误'}`);
  } finally {
    loading.value = false;
    // @ts-ignore
    buttonLoading.value[operId] = false;
  }
}

function handleVerify() {
  handleVerifyImpl('verify');
}

function handleWarning() {
  handleVerifyImpl('warning');
}

function handleRecover() {
  Modal.confirm({
    title: '提示',
    content:
      '数据恢复会将当前报表填报的数据恢复到初始值且不可回退！\n请确认是否执行该操作？',
    onOk: async () => {
      try {
        loading.value = true;
        buttonLoading.value.recover = true;
        const res = await recoverReportData({
          ssId: ssId.value,
          reportId: reportId.value,
          bankId: bankId.value,
          dataDate: dataDate.value,
        });
        if (res) {
          message.success('数据已恢复');
          loadReport();
        }
      } catch (error: any) {
        message.error(`恢复出错: ${error.message || '未知错误'}`);
      } finally {
        loading.value = false;
        buttonLoading.value.recover = false;
      }
    },
  });
}

function handleSubmit() {
  Modal.confirm({
    title: '提示',
    content: '确定要提交当前报表吗？',
    onOk: async () => {
      try {
        loading.value = true;
        buttonLoading.value.submit = true;
        const reportBanks = [`${reportId.value}=${bankId.value}`];
        const res = await normalSubmit(
          ssId.value,
          taskTemplateId.value,
          dataDate.value,
          reportBanks,
        );
        if (res) {
          batchResultData.value = res;
          batchResultVisible.value = true;
        }
      } catch (error: any) {
        message.error(`提交出错: ${error.message || '未知错误'}`);
      } finally {
        loading.value = false;
        buttonLoading.value.submit = false;
      }
    },
  });
}

async function handleExport() {
  if (buttonLoading.value.export) return;
  Modal.confirm({
    title: '导出确认',
    content: `确定要导出报表 [${reportId.value}] 吗？`,
    onOk: async () => {
      try {
        buttonLoading.value.export = true;
        const res = await export3Report({
          ssId: ssId.value,
          taskTemplateId: taskTemplateId.value,
          reportIds: [reportId.value],
          dataDate: dataDate.value,
          bankIds: [bankId.value],
          exportType: 'both',
        });
        const blob = new Blob([res], {
          type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
        });
        const url = window.URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.href = url;
        link.download = `Report_${reportId.value}_${dataDate.value}.xlsx`;
        document.body.append(link);
        link.click();
        link.remove();
        window.URL.revokeObjectURL(url);
        message.success('导出成功');
      } catch (error: any) {
        message.error(`导出失败: ${error.message || '未知错误'}`);
      } finally {
        buttonLoading.value.export = false;
      }
    },
  });
}

function handleBankChange() {
  loadReportOptions();
}

async function loadReportOptions() {
  if (!bankId.value || !taskTemplateId.value || !dataDate.value) return;
  try {
    const res = await listReportsByTaskInstance({
      bankId: bankId.value,
      taskTemplateId: taskTemplateId.value,
      dataDate: dataDate.value,
      ssId: ssId.value,
    });
    reportOptions.value = res || [];
  } catch {
    reportOptions.value = [];
  }
}

function handleReportChange(val: string) {
  if (!val) return;
  reportId.value = val;
  router.replace({
    query: {
      ...route.query,
      reportId: val,
      bankId: bankId.value,
    },
  });
  loadReport();
}

function handleOperation(key: string) {
  switch (key) {
    case 'adjustReason': {
      adjustDialogVisible.value = true;

      break;
    }
    case 'export': {
      // handled by click event directly on menu item

      break;
    }
    case 'history': {
      currentMode.value = 'history';
      historyDrawerVisible.value = true;

      break;
    }
    case 'import': {
      importDialogVisible.value = true;

      break;
    }
    case 'trace': {
      currentMode.value = 'formula';
      formulaDrawerVisible.value = true;

      break;
    }
    default: {
      message.info('功能开发中');
    }
  }
}

onMounted(() => {
  loadReportOptions();
  loadReport();
});
</script>

<template>
  <Page :auto-content-height="true">
    <div class="h-full border-none bg-transparent">
      <!-- Report Switch Header -->
      <Card class="report-switch-header mb-4 shadow-sm">
        <Form layout="inline" size="small">
          <Form.Item label="任务名称">
            <Input :value="taskTemplateId" readonly style="width: 120px" />
          </Form.Item>
          <Form.Item label="数据日期">
            <Input
              v-model:value="dataDate"
              readonly
              style="width: 100px; text-align: center"
            />
          </Form.Item>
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

      <!-- Toolbar -->
      <div
        class="sticky top-0 z-10 flex flex-col rounded-t-lg border-b bg-white shadow-sm dark:border-gray-700 dark:bg-[#1f1f1f]"
      >
        <div class="flex items-center justify-between p-4">
          <div class="flex items-center gap-2">
            <!-- Left Toolbar -->
            <Button :loading="buttonLoading.recover" @click="handleRecover">
              <template #icon><RollbackOutlined /></template>
              恢复
            </Button>

            <Button
              type="primary"
              :loading="buttonLoading.save"
              @click="handleSave"
              class="border-green-600 bg-green-600 hover:bg-green-500"
            >
              <template #icon><SaveOutlined /></template>
              保存
            </Button>

            <Button
              type="primary"
              :loading="buttonLoading.reportCalc"
              @click="handleCalcOperation('report_calc')"
            >
              <template #icon><CopyOutlined /></template>
              表间取数
            </Button>

            <Button
              type="primary"
              :loading="buttonLoading.total"
              @click="handleCalcOperation('total')"
            >
              <template #icon><FileTextOutlined /></template>
              汇总
            </Button>

            <Button
              type="primary"
              :loading="buttonLoading.calc"
              @click="handleCalcOperation('calc')"
            >
              <template #icon><CalculatorOutlined /></template>
              计算
            </Button>

            <Button
              type="primary"
              danger
              ghost
              :loading="buttonLoading.verify"
              @click="handleVerify"
            >
              <template #icon><CheckOutlined /></template>
              校验
            </Button>

            <Button
              type="primary"
              danger
              :loading="buttonLoading.warning"
              @click="handleWarning"
            >
              <template #icon><WarningOutlined /></template>
              预警
            </Button>

            <Dropdown>
              <Button :loading="buttonLoading.export">
                <template #icon><FileExcelOutlined /></template>
                Excel
                <DownOutlined />
              </Button>
              <template #overlay>
                <Menu @click="(e: any) => handleOperation(e.key as string)">
                  <Menu.Item key="import">
                    <template #icon><UploadOutlined /></template>
                    导入
                  </Menu.Item>
                  <Menu.Item key="export" @click="handleExport">
                    <template #icon><DownloadOutlined /></template>
                    导出
                  </Menu.Item>
                  <Menu.Item key="advancedExport">
                    <template #icon><FileTextOutlined /></template>
                    高级导出
                  </Menu.Item>
                  <Menu.Item key="batchExport">
                    <template #icon><FileTextOutlined /></template>
                    批量导出明细
                  </Menu.Item>
                </Menu>
              </template>
            </Dropdown>
          </div>

          <div class="flex items-center gap-2">
            <!-- Right Toolbar -->
            <Button
              type="primary"
              @click="handleSubmit"
              :loading="buttonLoading.submit"
            >
              <template #icon><SendOutlined /></template>
              提交
            </Button>

            <Button @click="handleOperation('adjustReason')">
              <template #icon><InfoCircleOutlined /></template>
              调整原因
            </Button>

            <Button
              type="dashed"
              @click="handleOperation('advancedCompare')"
              class="!border-yellow-600 !text-yellow-600"
            >
              <template #icon><SyncOutlined /></template>
              高级比对
            </Button>

            <Dropdown>
              <Button> 更多操作 <DownOutlined /> </Button>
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
          </div>
        </div>

        <!-- Status Bar -->
        <div
          class="flex items-center justify-center gap-4 border-t bg-gray-50 p-2 dark:border-gray-700 dark:bg-[#2a2a2a]"
        >
          <div class="flex items-center gap-1">
            <span class="text-xs text-gray-500">校验状态:</span>
            <Tag
              :color="
                verifyStatus === 'PASS'
                  ? 'success'
                  : verifyStatus === 'NOTPASS'
                    ? 'error'
                    : 'default'
              "
            >
              {{
                verifyStatus === 'PASS'
                  ? '通过'
                  : verifyStatus === 'NOTPASS'
                    ? '不通过'
                    : '未校验'
              }}
            </Tag>
          </div>
          <div class="flex items-center gap-1">
            <span class="text-xs text-gray-500">总分状态:</span>
            <Tag
              :color="
                totalVerifyStatus === 'PASS'
                  ? 'success'
                  : totalVerifyStatus === 'NOTPASS'
                    ? 'error'
                    : 'default'
              "
            >
              {{
                totalVerifyStatus === 'PASS'
                  ? '通过'
                  : totalVerifyStatus === 'NOTPASS'
                    ? '不通过'
                    : '未校验'
              }}
            </Tag>
          </div>
          <div class="flex items-center gap-1">
            <span class="text-xs text-gray-500">提示状态:</span>
            <Tag
              :color="
                warningStatus === 'PASS'
                  ? 'success'
                  : warningStatus === 'NOTPASS'
                    ? 'warning'
                    : 'default'
              "
            >
              {{
                warningStatus === 'PASS'
                  ? '通过'
                  : warningStatus === 'NOTPASS'
                    ? '不通过'
                    : '未校验'
              }}
            </Tag>
          </div>
        </div>
      </div>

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
            @report-initialized="handleReportInitialized"
            @input-change="handleInputChange"
          />
          <div
            v-if="!reportHtml && !loading"
            class="absolute inset-0 z-10 flex items-center justify-center bg-white/50"
          >
            <Result status="404" title="请先选择报表" />
          </div>
        </div>
      </div>
    </div>

    <AdjustReasonDialog
      v-model:visible="adjustDialogVisible"
      :bank-id="bankId"
      :report-id="reportId"
      :data-date="dataDate"
    />
    <ImportDialog
      v-model:visible="importDialogVisible"
      :report-id="reportId"
      :data-date="dataDate"
      :bank-id="bankId"
    />
    <DataTraceDrawer v-model:visible="dataTraceVisible" />
    <FormulaTraceDrawer v-model:visible="formulaDrawerVisible" />
    <DataModHistoryDrawer v-model:visible="historyDrawerVisible" />
    <BatchSubmitResult
      v-model:visible="batchResultVisible"
      :result-data="batchResultData"
    />
  </Page>
</template>

<style scoped>
:deep(.cell-error input) {
  background-color: #fcc !important;
  border: 1px solid red !important;
}

:deep(.cell-error) {
  background-color: #fcc !important;
}
</style>
