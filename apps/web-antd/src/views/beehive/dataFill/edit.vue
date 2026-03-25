<script setup lang="ts">
import { onBeforeUnmount, onMounted, ref } from 'vue';
import { useRoute, useRouter } from 'vue-router';

import { Page } from '@vben/common-ui';
import { useTabs } from '@vben/hooks';

import {
  CalculatorOutlined,
  CheckOutlined,
  CopyOutlined,
  DownloadOutlined,
  DownOutlined,
  FileExcelOutlined,
  FileTextOutlined,
  InfoCircleOutlined,
  RollbackOutlined,
  SaveOutlined,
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
  notification,
  Result,
  Select,
  Tag,
} from 'ant-design-vue';

import {
  calcReportData,
  export3Report,
  getCalculateTraceCellExpandedData,
  getCalculateTraceClickableCells,
  getCellFillInstructionCellExpandedData,
  getCellFillInstructionClickableCells,
  getDataAnalysisCellExpandedData,
  getDataAnalysisClickableCells,
  getDataModHistoryCellExpandedData,
  getDataModHistoryClickableCells,
  getDownBankCellExpandedData,
  getFormulaCellExpandedData,
  getFormulaClickableCells,
  getIndicatorRelationsCellExpandedData,
  getIndicatorRelationsClickableCells,
  getReportFill,
  getTotalTraceCellExpandedData,
  getTotalTraceClickableCells,
  initReportData,
  listReportsByTaskInstance,
  normalSubmit,
  recoverReportData,
  saveReportData,
  verifyReportData,
} from '#/api/beehive/dataFill';
import { getTaskTemplate } from '#/api/beehive/taskTemplate';
import { ReportDisplay } from '#/components/beehive';
import { getSsIdFromPath } from '#/utils/ssid';

import AdjustReasonDialog from './components/AdjustReasonDialog.vue';
import BankTreeSelect from './components/BankTreeSelect.vue';
import BatchSubmitResult from './components/BatchSubmitResult.vue';
import CalcTraceModal from './components/CalcTraceModal.vue';
import DataAnalysisDrawer from './components/DataAnalysisDrawer.vue';
import DataModHistoryDrawer from './components/DataModHistoryDrawer.vue';
import DataTraceDrawer from './components/DataTraceDrawer.vue';
import DownBankStatusDrawer from './components/DownBankStatusDrawer.vue';
import ExtendedDropdown from './components/ExtendedDropdown.vue';
import FillInstructionSidebar from './components/FillInstructionSidebar.vue';
import FormulaTraceDrawer from './components/FormulaTraceDrawer.vue';
import ImportDialog from './components/ImportDialog.vue';
import IndicatorRelationDrawer from './components/IndicatorRelationDrawer.vue';
import TotalTraceDrawer from './components/TotalTraceDrawer.vue';
import VerifyCellDetailModal from './components/VerifyCellDetailModal.vue';

const route = useRoute();
const router = useRouter();
const { setTabTitle } = useTabs();
const DEFAULT_FILL_INSTRUCTION_WINDOW_WIDTH = 360;
const DEFAULT_FILL_INSTRUCTION_WINDOW_HEIGHT = 420;

function createDefaultFillInstructionWindowState() {
  const viewportWidth =
    typeof window === 'undefined'
      ? DEFAULT_FILL_INSTRUCTION_WINDOW_WIDTH + 48
      : window.innerWidth;

  return {
    height: DEFAULT_FILL_INSTRUCTION_WINDOW_HEIGHT,
    left: Math.max(
      16,
      viewportWidth - DEFAULT_FILL_INSTRUCTION_WINDOW_WIDTH - 24,
    ),
    top: 88,
    width: DEFAULT_FILL_INSTRUCTION_WINDOW_WIDTH,
  };
}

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
const reportDisplayKey = ref(0);
const reportOptions = ref<any[]>([]);
const changedData = ref<Record<string, string>>({});
const lastRenderedReportKey = ref('');

// Verify Results
const verifyResults = ref<any>(null);
const verifyHighlighted = ref<HTMLElement[]>([]);
const cellDetailVisible = ref(false);
const cellDetailId = ref('');
const cellDetailData = ref<any>(null);

// Status Indicators
const inputStatus = ref('');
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
const calcTraceVisible = ref(false);
const summaryTraceDrawerVisible = ref(false);
const indicatorRelationDrawerVisible = ref(false);
const dataAnalysisDrawerVisible = ref(false);
const downBankStatusDrawerVisible = ref(false);
const batchResultVisible = ref(false);
const fillInstructionWindowState = ref(
  createDefaultFillInstructionWindowState(),
);
const currentTraceCellInfo = ref<any>({});
const dataTraceParams = ref<any>({});
const summaryTypeId = ref('');

// Trace & Extended Features State
const formulaTrace = ref({
  active: false,
  clickableCells: {} as Record<string, any>,
  highlighted: [] as HTMLElement[],
  loading: false,
  treeData: [] as any[],
  currentCell: { rowId: '', colId: '' },
});

const calcTrace = ref({
  active: false,
  clickableCells: {} as Record<string, any>,
  highlighted: [] as HTMLElement[],
  loading: false,
  currentCellData: null as any,
  currentCellId: '',
});

const dataModHistory = ref({
  active: false,
  clickableCells: {} as Record<string, any>,
  highlighted: [] as HTMLElement[],
  loading: false,
  historyData: {},
  currentCell: { rowId: '', colId: '', rowName: '', colName: '', colValue: '' },
});

const summaryTrace = ref({
  active: false,
  clickableCells: {} as Record<string, any>,
  highlighted: [] as HTMLElement[],
  loading: false,
  traceData: [] as any[],
  total: 0,
  currentCell: { rowId: '', colId: '', rowName: '', colName: '', colValue: '' },
});

const indicatorRelations = ref({
  active: false,
  clickableCells: {} as Record<string, any>,
  highlighted: [] as HTMLElement[],
  loading: false,
  relations: [] as any[],
  currentCell: { rowId: '', colId: '', rowName: '', colName: '', colValue: '' },
});

const dataAnalysis = ref({
  active: false,
  clickableCells: null as null | Record<string, any>,
  highlighted: [] as HTMLElement[],
  loading: false,
  analysisData: [] as any[],
  currentCell: {
    rowId: '',
    colId: '',
    rowName: '',
    colName: '',
    colValue: '',
    reportId: '',
    bankId: '',
    dataDate: '',
  },
});

const cellFillInstruction = ref({
  active: false,
  clickableCells: {} as Record<string, any>,
  highlighted: [] as HTMLElement[],
  loading: false,
  hoveredCell: null as any,
  sidebarVisible: false,
  tooltipContent: '',
  currentCellInfo: null as any,
});

const downBankStatus = ref({
  active: false,
  loading: false,
  statusData: [] as any[],
});

const extendedPermissions = ref({
  auditQuery: true,
  calcTrace: true,
  downBankStatus: true,
  instructions: true,
  indicatorRelations: true,
  dataAnalysis: true,
  dependentReports: true,
  detailTrace: true,
  downloadOrgStatus: true,
  externalLink: true,
  historyChanges: true,
  manualChangeHistory: true,
  summaryTrace: true,
});

const batchResultData = ref<any>({});

async function ensureSummaryTypeId() {
  if (summaryTypeId.value) {
    return summaryTypeId.value;
  }
  if (!ssId.value || !taskTemplateId.value) {
    return '';
  }

  try {
    const taskTemplate = await getTaskTemplate(
      ssId.value,
      taskTemplateId.value,
    );
    summaryTypeId.value = taskTemplate?.summaryTypeId || '1104';
  } catch (error) {
    console.error('加载任务模板信息失败', error);
  }

  return summaryTypeId.value;
}

async function loadReport() {
  if (!reportId.value || !bankId.value || !dataDate.value) return;

  const requestReportKey = `${reportId.value}::${bankId.value}::${dataDate.value}`;

  try {
    loading.value = true;

    // 重置相关状态
    changedData.value = {};
    inputStatus.value = '';
    verifyStatus.value = 'NOTRUN';
    totalVerifyStatus.value = 'NOTRUN';
    warningStatus.value = 'NOTRUN';

    // 检查填报状态，如果未初始化则先进行初始化
    await fetchReportStatus();
    if (
      !inputStatus.value ||
      inputStatus.value === 'UNINIT' ||
      inputStatus.value === '未初始化'
    ) {
      try {
        await initReportData({
          operId: 'init',
          taskTemplateId: taskTemplateId.value,
          reportId: reportId.value,
          bankId: bankId.value,
          dataDate: dataDate.value,
          ssId: ssId.value,
        });
        message.success('报表已自动初始化');
        // 初始化后重新获取状态
        await fetchReportStatus();
      } catch (error) {
        console.error('初始化失败', error);
        message.error('报表初始化失败');
        return;
      }
    }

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
      beforeContent.value = '';
    }
    lastRenderedReportKey.value = requestReportKey;
    reportDisplayKey.value += 1;
    if (downBankStatusDrawerVisible.value) {
      void loadDownBankStatus();
    }
    document.title = `数据填报 - ${res?.reportName || reportId.value}`;
    setTabTitle(`${reportId.value}(${bankId.value})`);
  } catch (error) {
    if (lastRenderedReportKey.value !== requestReportKey) {
      reportHtml.value = '';
      beforeContent.value = '';
      reportDisplayKey.value += 1;
    }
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
        inputStatus.value = statusData.inputStatus || '';
        verifyStatus.value = statusData.verifyStatus || 'NOTRUN';
        totalVerifyStatus.value = statusData.totalVerifyStatus || 'NOTRUN';
        warningStatus.value = statusData.warningStatus || 'NOTRUN';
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
      const decimalPart = parts[1];
      if (decimalPart && decimalPart.length > precision) return false;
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

function handleReportInputEnter(event: KeyboardEvent) {
  if (
    event.key !== 'Enter' ||
    event.isComposing ||
    event.repeat ||
    loading.value ||
    buttonLoading.value.calc
  ) {
    return;
  }

  const target = event.target;
  if (!(target instanceof HTMLInputElement) || target.type !== 'text') {
    return;
  }

  const originalValue = target.dataset.original || '0';
  const currentValue = target.value || '0';
  if (currentValue === originalValue) {
    return;
  }

  event.preventDefault();
  event.stopPropagation();
  void handleCalcOperation('calc');
}

function bindReportEnterCalc(container: HTMLElement) {
  container.removeEventListener('keydown', handleReportInputEnter);
  container.addEventListener('keydown', handleReportInputEnter);
}

function handleReportInitialized(container: HTMLElement) {
  if (reportContainer.value && reportContainer.value !== container) {
    reportContainer.value.removeEventListener(
      'keydown',
      handleReportInputEnter,
    );
  }
  reportContainer.value = container;
  bindReportEnterCalc(container);
  setTimeout(() => {
    saveOriginalValues();

    // Re-apply highlights if modes are active
    if (formulaTrace.value.active) {
      fetchFormulaClickableCells();
    } else {
      clearFormulaHighlights();
    }

    if (calcTrace.value.active) {
      fetchCalcTraceClickableCells();
    } else {
      clearCalcTraceHighlights();
    }

    if (dataModHistory.value.active) {
      fetchDataModHistoryClickableCells();
    } else {
      clearDataModHistoryHighlights();
    }

    if (summaryTrace.value.active) {
      fetchSummaryTraceClickableCells();
    } else {
      clearSummaryTraceHighlights();
    }

    if (indicatorRelations.value.active) {
      fetchIndicatorRelationsClickableCells();
    } else {
      clearIndicatorRelationsHighlights();
    }

    if (dataAnalysis.value.active) {
      fetchDataAnalysisClickableCells();
    } else {
      clearDataAnalysisHighlights();
    }

    if (cellFillInstruction.value.active) {
      fetchCellFillInstructionClickableCells();
    } else {
      clearCellFillInstructionHighlights();
    }
  }, 500);
}

async function handleCellDoubleClick(data: {
  cell: HTMLTableCellElement;
  col: number;
  row: number;
}) {
  const { cell } = data;
  if (!cell) return;

  const cellInput = cell.querySelector('input[cid]') as HTMLInputElement | null;
  if (!cellInput) return;

  const rowId = cell.closest('tr')?.id;
  const colId = cellInput.getAttribute('cid');
  if (!rowId || !colId) return;

  currentTraceCellInfo.value = {
    rowId,
    colId,
    rowName: (
      cell.closest('tr')?.querySelector('td:first-child') as HTMLElement
    )?.innerText,
    colName: (
      reportDisplayRef.value
        ?.getReportContainer()
        ?.querySelector(
          `table thead th:nth-child(${cell.cellIndex + 1})`,
        ) as HTMLElement
    )?.innerText,
    colValue: cellInput.value || cell.innerText,
  };

  dataTraceParams.value = {
    ssId: ssId.value,
    taskTemplateId: taskTemplateId.value,
    reportId: reportId.value,
    bankId: bankId.value,
    dataDate: dataDate.value,
    editable: editable.value,
    rowLength: false,
    summaryTypeId: '',
    reportStatus: 'INPUT',
    configZeroStatus: 'N',
    reportZeroStatus: 'N',
    sort: JSON.stringify([{ property: 'colValue', direction: 'ASC' }]),
    nodeId: bankId.value,
  };

  dataTraceVisible.value = true;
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
      await loadReport();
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

  const loadingKey = operId === 'report_calc' ? 'reportCalc' : operId;

  try {
    loading.value = true;
    buttonLoading.value[loadingKey] = true;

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
      await loadReport();
    }
  } catch (error: any) {
    console.error(`计算出错: ${error.message || '未知错误'}`);
  } finally {
    loading.value = false;
    buttonLoading.value[loadingKey] = false;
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
      verifyResults.value = res;

      // 1. 从校验响应中直接更新状态
      if (res.reportStatus) {
        updateReportStatusFromVerify(res.reportStatus);
      } else {
        fetchReportStatus();
      }

      // 2. 高亮校验结果单元格
      if (res.cellStyles) {
        highlightVerifyCells(res.cellStyles);
      }

      // 3. 根据 cls 字段为单元格添加颜色
      if (res.resultL) {
        applyCellColorStyles(res.resultL);
      }

      // 4. 分别显示校验/总分/预警消息
      showVerifyMessages(operId, res);
    }
  } catch (error: any) {
    const errMsg = error.message || '未知错误';
    // 当错误信息过长时，requestClient 已经通过 notification 弹窗展示了。这里就不再用 toast 重复弹出了，避免长文本导致前端异常。
    if (errMsg.length <= 100) {
      message.error(`操作出错: ${errMsg}`);
    }
  } finally {
    loading.value = false;
    // @ts-ignore
    buttonLoading.value[operId] = false;
  }
}

// === 校验结果处理函数 ===

/** 从校验响应中直接更新校验状态（避免额外请求） */
function updateReportStatusFromVerify(reportStatus: any) {
  if (reportStatus.verifyStatus) {
    verifyStatus.value = reportStatus.verifyStatus;
  }
  // 注意：后端字段名可能是 totalVeriftStatus（拼写错误）
  if (reportStatus.totalVeriftStatus) {
    totalVerifyStatus.value = reportStatus.totalVeriftStatus;
  } else if (reportStatus.totalVerifyStatus) {
    totalVerifyStatus.value = reportStatus.totalVerifyStatus;
  }
  if (reportStatus.warningStatus) {
    warningStatus.value = reportStatus.warningStatus;
  }
}

/** 分别显示校验、总分校验、预警消息 */
function showVerifyMessages(operId: string, results: any) {
  const { verifyMsg, totalVerifyMsg, warningMsg } = results;

  if (operId === 'verify' && verifyMsg) {
    notification[verifyMsg.includes('通过') ? 'success' : 'warning']({
      message: '校验结果',
      description: verifyMsg,
      duration: 5,
    });
  }

  if (totalVerifyMsg) {
    notification[totalVerifyMsg.includes('通过') ? 'success' : 'error']({
      message: '总分校验结果',
      description: totalVerifyMsg,
      duration: 5,
    });
  }

  if (operId === 'warning' && warningMsg) {
    notification[warningMsg.includes('通过') ? 'success' : 'warning']({
      message: '预警结果',
      description: warningMsg,
      duration: 5,
    });
  }
}

/** 清除校验高亮状态 */
function clearVerifyHighlights() {
  verifyHighlighted.value.forEach((cell) => {
    try {
      cell.classList.remove(
        'cell-red',
        'cell-yellow',
        'cell-green',
        'cell-blue',
        'cell-warning',
      );
      cell.style.backgroundColor = '';
      cell.style.border = '';
      cell.style.cursor = '';
      cell.title = '';
      // @ts-ignore
      if (cell.__verify_click_handler__) {
        // @ts-ignore
        cell.removeEventListener('click', cell.__verify_click_handler__);
        // @ts-ignore
        delete cell.__verify_click_handler__;
      }
    } catch {}
  });
  verifyHighlighted.value = [];
}

/** 根据 cellStyles 高亮校验相关单元格 */
function highlightVerifyCells(cellStyles: Record<string, any>) {
  const container = getContainer();
  if (!container || !cellStyles) return;

  Object.keys(cellStyles).forEach((key) => {
    const cell = findCell(container, key, cellStyles[key]);
    if (cell) {
      cell.classList.add('cell-warning');
    }
  });
}

const VERIFY_COLOR_MAP: Record<string, { bg: string; border: string }> = {
  red: { bg: 'rgba(245, 108, 108, 0.25)', border: '2px solid #f56c6c' },
  yellow: { bg: 'rgba(230, 162, 60, 0.25)', border: '2px solid #e6a23c' },
  green: { bg: 'rgba(103, 194, 58, 0.25)', border: '2px solid #67c23a' },
  blue: { bg: 'rgba(64, 158, 255, 0.25)', border: '2px solid #409eff' },
};

/** 根据 resultL 的 cls 字段为单元格添加颜色标记 + 点击事件 */
function applyCellColorStyles(resultL: Record<string, any>) {
  // 清除旧的高亮
  clearVerifyHighlights();

  const container = getContainer();
  if (!container || !resultL) return;

  Object.keys(resultL).forEach((cellId) => {
    const cellData = resultL[cellId];
    if (!cellData.cls) return;

    const cell = findCell(container, cellId, cellData);
    if (!cell) return;

    // 移除旧颜色类
    cell.classList.remove(
      'cell-red',
      'cell-yellow',
      'cell-green',
      'cell-blue',
      'cell-warning',
    );

    // 添加新颜色类
    cell.classList.add(`cell-${cellData.cls}`);

    // 直接设置样式确保生效
    const colorStyle = VERIFY_COLOR_MAP[cellData.cls];
    if (colorStyle) {
      cell.style.backgroundColor = colorStyle.bg;
      cell.style.border = colorStyle.border;
      cell.style.position = 'relative';
    }

    // 点击事件：打开详情弹窗
    cell.style.cursor = 'pointer';
    cell.title = '点击查看校验详情';

    const handler = (evt: Event) => {
      evt.preventDefault();
      evt.stopPropagation();
      handleVerifyCellClick(cellId, cellData);
    };
    // @ts-ignore
    cell.__verify_click_handler__ = handler;
    cell.addEventListener('click', handler);
    verifyHighlighted.value.push(cell);
  });
}

/** 点击校验状态单元格，弹出详情 */
function handleVerifyCellClick(cellId: string, cellData: any) {
  cellDetailId.value = cellId;
  cellDetailData.value = cellData;
  cellDetailVisible.value = true;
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
          await loadReport();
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
        link.download = `${reportId.value}#${dataDate.value}#${bankId.value}.xlsx`;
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

async function handleBankChange() {
  await loadReportOptions();

  // 同步 URL
  const query = new URLSearchParams(window.location.search);
  query.set('bankId', bankId.value);
  window.history.replaceState(
    {},
    '',
    `${window.location.pathname}?${query.toString()}`,
  );

  // 切换机构后立即重新加载报表数据
  await loadReport();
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

// Helper to get column number from letter (A->4, B->5 etc. based on old logic)
function getColumnNumber(colId: string) {
  const colMap: Record<string, string> = {
    A: '4',
    B: '5',
    C: '6',
    D: '7',
    E: '8',
    F: '9',
  };
  return colMap[colId] || colId;
}

// Formula Trace Logic
function enterFormulaTraceMode() {
  if (calcTrace.value.active) exitCalcTraceMode();
  if (dataModHistory.value.active) exitDataModHistoryMode();
  if (summaryTrace.value.active) exitSummaryTraceMode();
  if (indicatorRelations.value.active) exitIndicatorRelationsMode();
  if (dataAnalysis.value.active) exitDataAnalysisMode();
  if (cellFillInstruction.value.active) exitCellFillInstructionMode();

  formulaTrace.value.active = true;
  notification.success({
    message: '公式追溯已启用',
    description: '点击高亮的单元格查看公式计算详情',
    duration: 3,
  });
  fetchFormulaClickableCells();
}

function exitFormulaTraceMode() {
  formulaTrace.value.active = false;
  clearFormulaHighlights();
  formulaDrawerVisible.value = false;
  notification.info({
    message: '公式追溯已关闭',
    description: '公式追溯模式已退出',
    duration: 2,
  });
}

function clearFormulaHighlights() {
  formulaTrace.value.highlighted.forEach((cell: HTMLElement) => {
    try {
      cell.classList.remove('cell-formula-clickable', 'cell-b_orange');
      cell.style.backgroundColor = '';
      cell.style.border = '';
      cell.style.cursor = '';
      cell.title = '';
      // Remove event listener if stored (needs proper handling or re-render)
      // Since we can't easily remove anonymous listeners attached via addEventListener without reference,
      // we rely on the fact that we might clone or refresh the report, OR we should store the handler.
      // For now, simpler approach: rely on `loadReport` refresh to clear complex bindings if switching often,
      // but for toggle, we just remove styles. The click handler will check `active` state or we store it.
      // In Vue setup, storing the handler on the element is one way (like old code).
      // @ts-ignore
      if (cell.__formula_click_handler__) {
        // @ts-ignore
        cell.removeEventListener('click', cell.__formula_click_handler__);
        // @ts-ignore
        delete cell.__formula_click_handler__;
      }
    } catch {}
  });
  formulaTrace.value.highlighted = [];
}

async function fetchFormulaClickableCells() {
  try {
    const data = await getFormulaClickableCells({
      bankId: bankId.value || '',
      reportId: reportId.value || '',
      dataDate: dataDate.value || '',
    });

    if (data) {
      formulaTrace.value.clickableCells = data;
      highlightFormulaCells();
    } else {
      message.warning('暂无公式追溯数据');
    }
  } catch (error: any) {
    message.error(error.message || '获取可追溯单元格失败');
  }
}

function findCell(
  container: HTMLElement,
  key: string,
  info: any,
): HTMLElement | null {
  if (!container || !key) return null;

  const parts = key.split('#');
  if (parts.length < 2) return null;
  const rowId = parts[0];
  const colId = parts[parts.length - 1] || '';

  // 1. Try finding input by cid
  const inputSelector = `tr[id="${rowId}"] input[cid="${colId}"]`;
  const input = container.querySelector(inputSelector);
  if (input) return input.closest('td') as HTMLElement;

  // 2. Try finding cell using table realRowNum/realColNum if available
  if (info && info.row && info.col) {
    const realRow = info.row.realRowNum;
    const realCol = info.col.realColNum;
    if (typeof realRow === 'number' && typeof realCol === 'number') {
      const table = container.querySelector('table');
      if (table) {
        const row = table.rows[realRow];
        if (row) {
          const cell = row.cells[realCol];
          if (cell) return cell as HTMLElement;
        }
      }
    }
  }

  // 3. Fallback: Try finding td by c attribute
  let cell = container.querySelector(
    `tr[id="${rowId}"] td[c="${colId}"]`,
  ) as HTMLElement;
  if (cell) return cell;

  // 4. Fallback: Helper map
  const colNumber = getColumnNumber(colId);
  if (colNumber && colNumber !== colId) {
    cell = container.querySelector(
      `tr[id="${rowId}"] td[c="${colNumber}"]`,
    ) as HTMLElement;
    if (cell) return cell;
  }

  return null;
}

function buildCurrentCellInfo(
  cell: HTMLElement,
  rowId: string,
  colId: string,
  cellInfo: any = {},
) {
  const tableCell = cell as HTMLTableCellElement;
  const cellInput = cell.querySelector('input[cid]') as HTMLInputElement | null;
  const rowName =
    cellInfo.row?.rowName ||
    (
      cell.closest('tr')?.querySelector('td:first-child') as HTMLElement | null
    )?.innerText?.trim() ||
    rowId;
  const colName =
    cellInfo.col?.colName ||
    (
      reportDisplayRef.value
        ?.getReportContainer()
        ?.querySelector(
          `table thead th:nth-child(${tableCell.cellIndex + 1})`,
        ) as HTMLElement | null
    )?.innerText?.trim() ||
    colId;

  return {
    rowId,
    colId,
    rowName,
    colName,
    colValue:
      cellInfo.value || cellInput?.value || cell.innerText?.trim() || '0',
  };
}

function highlightFormulaCells() {
  clearFormulaHighlights();
  const container = getContainer();
  if (!container) return;

  Object.keys(formulaTrace.value.clickableCells || {}).forEach((key) => {
    const info = formulaTrace.value.clickableCells[key] || {};
    const parts = key.split('#');
    const rowId = parts[0] || '';
    const colId = parts[parts.length - 1] || '';

    const cell = findCell(container, key, info);

    if (cell) {
      cell.classList.remove(
        'cell-red',
        'cell-yellow',
        'cell-green',
        'cell-blue',
        'cell-warning',
      );
      cell.classList.add('cell-formula-clickable', 'cell-b_orange');
      // Style
      Object.assign(cell.style, {
        backgroundColor: 'rgba(255, 159, 67, 0.25)',
        border: '2px solid #ff9f43',
        position: 'relative',
        cursor: 'pointer',
      });
      cell.title = '公式追溯';

      const handler = (evt: Event) => {
        evt.preventDefault();
        evt.stopPropagation();
        onFormulaCellClick(rowId, colId);
      };
      // @ts-ignore
      cell.__formula_click_handler__ = handler;
      cell.addEventListener('click', handler);
      formulaTrace.value.highlighted.push(cell);
    }
  });
}

async function onFormulaCellClick(rowId: string, colId: string) {
  formulaTrace.value.currentCell = { rowId, colId };
  formulaDrawerVisible.value = true;
  formulaTrace.value.loading = true;
  try {
    const data = await getFormulaCellExpandedData({
      dataDate: dataDate.value || '',
      rowId,
      colId,
      reportId: reportId.value || '',
      bankId: bankId.value || '',
    });
    if (data) {
      formulaTrace.value.treeData = Array.isArray(data) ? data : [];
    } else {
      formulaTrace.value.treeData = [];
      message.warning('暂无数据');
    }
  } catch (error: any) {
    formulaTrace.value.treeData = [];
    message.error(error.message || '加载追溯数据失败');
  } finally {
    formulaTrace.value.loading = false;
  }
}

// Calculate Trace Logic
function enterCalcTraceMode() {
  if (formulaTrace.value.active) exitFormulaTraceMode();
  if (dataModHistory.value.active) exitDataModHistoryMode();
  if (summaryTrace.value.active) exitSummaryTraceMode();
  if (indicatorRelations.value.active) exitIndicatorRelationsMode();
  if (dataAnalysis.value.active) exitDataAnalysisMode();
  if (cellFillInstruction.value.active) exitCellFillInstructionMode();

  calcTrace.value.active = true;
  notification.success({
    message: '计算追溯已启用',
    description: '点击高亮的单元格查看计算详情',
    duration: 3,
  });
  fetchCalcTraceClickableCells();
}

function exitCalcTraceMode() {
  calcTrace.value.active = false;
  clearCalcTraceHighlights();
  calcTraceVisible.value = false;
  calcTrace.value.currentCellData = null;
  calcTrace.value.currentCellId = '';
  notification.info({
    message: '计算追溯已关闭',
    description: '计算追溯模式已退出',
    duration: 2,
  });
}

function clearCalcTraceHighlights() {
  calcTrace.value.highlighted.forEach((cell: HTMLElement) => {
    try {
      cell.classList.remove('cell-calc-trace-clickable', 'cell-b_orange');
      cell.style.backgroundColor = '';
      cell.style.border = '';
      cell.style.cursor = '';
      cell.title = '';
      // @ts-ignore
      if (cell.__calc_trace_click_handler__) {
        // @ts-ignore
        cell.removeEventListener('click', cell.__calc_trace_click_handler__);
        // @ts-ignore
        delete cell.__calc_trace_click_handler__;
      }
    } catch {}
  });
  calcTrace.value.highlighted = [];
}

async function fetchCalcTraceClickableCells() {
  try {
    const data = await getCalculateTraceClickableCells({
      bankId: bankId.value || '',
      reportId: reportId.value || '',
      dataDate: dataDate.value || '',
    });

    if (data) {
      calcTrace.value.clickableCells = data;
      highlightCalcTraceCells();
    } else {
      message.warning('暂无计算追溯数据');
    }
  } catch (error: any) {
    message.error(error.message || '获取可追溯单元格失败');
  }
}

function highlightCalcTraceCells() {
  clearCalcTraceHighlights();
  const container = getContainer();
  if (!container) return;

  Object.keys(calcTrace.value.clickableCells || {}).forEach((key) => {
    const info = calcTrace.value.clickableCells[key] || {};
    const parts = key.split('#');
    const rowId = parts[0] || '';
    const colId = parts[parts.length - 1] || '';
    const cell = findCell(container, key, info);

    if (cell) {
      cell.classList.remove(
        'cell-red',
        'cell-yellow',
        'cell-green',
        'cell-blue',
        'cell-warning',
      );
      cell.classList.add('cell-calc-trace-clickable', 'cell-b_orange');
      Object.assign(cell.style, {
        backgroundColor: 'rgba(255, 159, 67, 0.25)',
        border: '2px solid #ff9f43',
        position: 'relative',
        cursor: 'pointer',
      });
      cell.title = '计算追溯';

      const handler = (evt: Event) => {
        evt.preventDefault();
        evt.stopPropagation();
        onCalcTraceCellClick(rowId, colId);
      };
      // @ts-ignore
      cell.__calc_trace_click_handler__ = handler;
      cell.addEventListener('click', handler);
      calcTrace.value.highlighted.push(cell);
    }
  });
}

async function onCalcTraceCellClick(rowId: string, colId: string) {
  calcTrace.value.currentCellId = `${rowId}#${colId}`;
  calcTrace.value.currentCellData = null;
  calcTraceVisible.value = true;
  calcTrace.value.loading = true;

  try {
    const data = await getCalculateTraceCellExpandedData({
      dataDate: dataDate.value || '',
      rowId,
      colId,
      reportId: reportId.value || '',
      bankId: bankId.value || '',
    });

    calcTrace.value.currentCellData = data?.datas || null;
    if (!calcTrace.value.currentCellData) {
      message.warning('暂无计算追溯数据');
    }
  } catch (error: any) {
    calcTrace.value.currentCellData = null;
    message.error(error.message || '加载计算追溯数据失败');
  } finally {
    calcTrace.value.loading = false;
  }
}

// Data Mod History Logic
function enterDataModHistoryMode() {
  if (formulaTrace.value.active) exitFormulaTraceMode();
  if (calcTrace.value.active) exitCalcTraceMode();
  if (summaryTrace.value.active) exitSummaryTraceMode();
  if (indicatorRelations.value.active) exitIndicatorRelationsMode();
  if (dataAnalysis.value.active) exitDataAnalysisMode();
  if (cellFillInstruction.value.active) exitCellFillInstructionMode();

  dataModHistory.value.active = true;
  notification.success({
    message: '修改历史已启用',
    description: '点击高亮的单元格查看数据修改历史',
    duration: 3,
  });
  fetchDataModHistoryClickableCells();
}

function exitDataModHistoryMode() {
  dataModHistory.value.active = false;
  clearDataModHistoryHighlights();
  historyDrawerVisible.value = false;
}

function clearDataModHistoryHighlights() {
  if (!dataModHistory.value.highlighted) return;
  dataModHistory.value.highlighted.forEach((cell: HTMLElement) => {
    try {
      cell.classList.remove('cell-data-mod-history-clickable', 'cell-b_orange');
      cell.style.backgroundColor = '';
      cell.style.border = '';
      cell.style.cursor = '';
      cell.title = '';
      // @ts-ignore
      if (cell.__data_mod_history_click_handler__) {
        // @ts-ignore
        cell.removeEventListener(
          'click',
          // @ts-ignore
          cell.__data_mod_history_click_handler__,
        );
        // @ts-ignore
        delete cell.__data_mod_history_click_handler__;
      }
    } catch {}
  });
  dataModHistory.value.highlighted = [];
}

async function fetchDataModHistoryClickableCells() {
  try {
    const data = await getDataModHistoryClickableCells({
      bankId: bankId.value,
      reportId: reportId.value,
      dataDate: dataDate.value,
    });
    if (data) {
      dataModHistory.value.clickableCells = data;
      highlightDataModHistoryCells();
    } else {
      message.warning('暂无修改历史数据');
    }
  } catch (error: any) {
    message.error(error.message || '获取可追溯单元格失败');
  }
}

function highlightDataModHistoryCells() {
  clearDataModHistoryHighlights();
  const container = getContainer();
  if (!container) return;

  Object.keys(dataModHistory.value.clickableCells || {}).forEach((key) => {
    const info = dataModHistory.value.clickableCells[key] || {};
    const parts = key.split('#');
    const rId = parts[0] || '';
    const cId = parts.length > 1 ? parts[parts.length - 1] || '' : '';

    const cell = findCell(container, key, info);

    if (cell) {
      cell.classList.remove(
        'cell-red',
        'cell-yellow',
        'cell-green',
        'cell-blue',
        'cell-warning',
      );
      cell.classList.add('cell-data-mod-history-clickable', 'cell-b_orange');
      Object.assign(cell.style, {
        backgroundColor: 'rgba(255, 159, 67, 0.25)',
        border: '2px solid #ff9f43',
        position: 'relative',
        cursor: 'pointer',
      });
      cell.title = '数据修改历史';

      const handler = (evt: Event) => {
        evt.preventDefault();
        evt.stopPropagation();
        onDataModHistoryCellClick(rId, cId, info);
      };
      // @ts-ignore
      cell.__data_mod_history_click_handler__ = handler;
      cell.addEventListener('click', handler);
      dataModHistory.value.highlighted.push(cell);
    }
  });
}

async function onDataModHistoryCellClick(
  rowId: string,
  colId: string,
  cellInfo: any,
) {
  dataModHistory.value.currentCell = {
    rowId,
    colId,
    rowName: cellInfo.row?.rowName || rowId,
    colName: cellInfo.col?.colName || colId,
    colValue: cellInfo.value || '0',
  };
  historyDrawerVisible.value = true;
  dataModHistory.value.loading = true;

  try {
    const data = await getDataModHistoryCellExpandedData({
      dataDate: dataDate.value || '',
      rowId,
      colId,
      reportId: reportId.value || '',
      bankId: bankId.value || '',
      start: '1',
      limit: '100',
    });

    if (data) {
      dataModHistory.value.historyData = data;
    } else {
      dataModHistory.value.historyData = {};
      message.warning(data.msg || '暂无数据');
    }
  } catch (error: any) {
    dataModHistory.value.historyData = {};
    message.error(error.message || '加载历史数据失败');
  } finally {
    dataModHistory.value.loading = false;
  }
}

// Summary Trace Logic
function enterSummaryTraceMode() {
  if (formulaTrace.value.active) exitFormulaTraceMode();
  if (calcTrace.value.active) exitCalcTraceMode();
  if (dataModHistory.value.active) exitDataModHistoryMode();
  if (indicatorRelations.value.active) exitIndicatorRelationsMode();
  if (dataAnalysis.value.active) exitDataAnalysisMode();
  if (cellFillInstruction.value.active) exitCellFillInstructionMode();

  summaryTrace.value.active = true;
  void ensureSummaryTypeId();
  notification.success({
    message: '汇总追溯已启用',
    description: '点击高亮的单元格查看汇总明细',
    duration: 3,
  });
  fetchSummaryTraceClickableCells();
}

function exitSummaryTraceMode() {
  summaryTrace.value.active = false;
  clearSummaryTraceHighlights();
  summaryTraceDrawerVisible.value = false;
  summaryTrace.value.traceData = [];
  summaryTrace.value.total = 0;
  notification.info({
    message: '汇总追溯已关闭',
    description: '汇总追溯模式已退出',
    duration: 2,
  });
}

function clearSummaryTraceHighlights() {
  if (!summaryTrace.value.highlighted) return;
  summaryTrace.value.highlighted.forEach((cell: HTMLElement) => {
    try {
      cell.classList.remove('cell-summary-trace-clickable', 'cell-b_orange');
      cell.style.backgroundColor = '';
      cell.style.border = '';
      cell.style.cursor = '';
      cell.title = '';
      // @ts-ignore
      if (cell.__summary_trace_click_handler__) {
        // @ts-ignore
        cell.removeEventListener('click', cell.__summary_trace_click_handler__);
        // @ts-ignore
        delete cell.__summary_trace_click_handler__;
      }
    } catch {}
  });
  summaryTrace.value.highlighted = [];
}

async function fetchSummaryTraceClickableCells() {
  try {
    const data = await getTotalTraceClickableCells({
      bankId: bankId.value || '',
      reportId: reportId.value || '',
      dataDate: dataDate.value || '',
    });

    if (data) {
      summaryTrace.value.clickableCells = data;
      highlightSummaryTraceCells();
    } else {
      message.warning('暂无汇总追溯数据');
    }
  } catch (error: any) {
    message.error(error.message || '获取可追溯单元格失败');
  }
}

function highlightSummaryTraceCells() {
  clearSummaryTraceHighlights();
  const container = getContainer();
  if (!container) return;

  Object.keys(summaryTrace.value.clickableCells || {}).forEach((key) => {
    const info = summaryTrace.value.clickableCells[key] || {};
    const parts = key.split('#');
    const rowId = parts[0] || '';
    const colId = parts[parts.length - 1] || '';
    const cell = findCell(container, key, info);

    if (cell) {
      cell.classList.remove(
        'cell-red',
        'cell-yellow',
        'cell-green',
        'cell-blue',
        'cell-warning',
      );
      cell.classList.add('cell-summary-trace-clickable', 'cell-b_orange');
      Object.assign(cell.style, {
        backgroundColor: 'rgba(255, 159, 67, 0.25)',
        border: '2px solid #ff9f43',
        position: 'relative',
        cursor: 'pointer',
      });
      cell.title = '汇总追溯';

      const handler = (evt: Event) => {
        evt.preventDefault();
        evt.stopPropagation();
        onSummaryTraceCellClick(rowId, colId, info, cell);
      };
      // @ts-ignore
      cell.__summary_trace_click_handler__ = handler;
      cell.addEventListener('click', handler);
      summaryTrace.value.highlighted.push(cell);
    }
  });
}

async function onSummaryTraceCellClick(
  rowId: string,
  colId: string,
  cellInfo: any,
  cell: HTMLElement,
) {
  summaryTrace.value.currentCell = buildCurrentCellInfo(
    cell,
    rowId,
    colId,
    cellInfo,
  );
  summaryTraceDrawerVisible.value = true;
  summaryTrace.value.loading = true;

  try {
    const currentSummaryTypeId = await ensureSummaryTypeId();
    if (!currentSummaryTypeId) {
      throw new Error('未获取到任务模板的汇总类型');
    }

    const data = await getTotalTraceCellExpandedData({
      dataDate: dataDate.value || '',
      rowId,
      colId,
      reportId: reportId.value || '',
      bankId: bankId.value || '',
      summaryTypeId: currentSummaryTypeId,
    });

    let datas: any[] = [];
    if (Array.isArray(data?.datas)) {
      datas = data.datas;
    } else if (Array.isArray(data)) {
      datas = data;
    }
    summaryTrace.value.traceData = datas;
    summaryTrace.value.total = data?.total ?? datas.length;

    if (datas.length === 0) {
      message.warning('暂无汇总追溯数据');
    }
  } catch (error: any) {
    summaryTrace.value.traceData = [];
    summaryTrace.value.total = 0;
    message.error(error.message || '加载汇总追溯数据失败');
  } finally {
    summaryTrace.value.loading = false;
  }
}

// Indicator Relations Logic
function enterIndicatorRelationsMode() {
  if (formulaTrace.value.active) exitFormulaTraceMode();
  if (calcTrace.value.active) exitCalcTraceMode();
  if (dataModHistory.value.active) exitDataModHistoryMode();
  if (summaryTrace.value.active) exitSummaryTraceMode();
  if (dataAnalysis.value.active) exitDataAnalysisMode();
  if (cellFillInstruction.value.active) exitCellFillInstructionMode();

  indicatorRelations.value.active = true;
  notification.success({
    message: '指标关系已启用',
    description: '点击高亮的单元格查看指标关联关系',
    duration: 3,
  });
  fetchIndicatorRelationsClickableCells();
}

function exitIndicatorRelationsMode() {
  indicatorRelations.value.active = false;
  clearIndicatorRelationsHighlights();
  indicatorRelationDrawerVisible.value = false;
  indicatorRelations.value.relations = [];
  indicatorRelations.value.currentCell = {
    rowId: '',
    colId: '',
    rowName: '',
    colName: '',
    colValue: '',
  };
  notification.info({
    message: '指标关系已关闭',
    description: '指标关系模式已退出',
    duration: 2,
  });
}

function clearIndicatorRelationsHighlights() {
  if (!indicatorRelations.value.highlighted) return;
  indicatorRelations.value.highlighted.forEach((cell: HTMLElement) => {
    try {
      cell.classList.remove(
        'cell-indicator-relations-clickable',
        'cell-b_orange',
      );
      cell.style.backgroundColor = '';
      cell.style.border = '';
      cell.style.cursor = '';
      cell.title = '';
      // @ts-ignore
      if (cell.__indicator_relations_click_handler__) {
        // @ts-ignore
        cell.removeEventListener(
          'click',
          // @ts-ignore
          cell.__indicator_relations_click_handler__,
        );
        // @ts-ignore
        delete cell.__indicator_relations_click_handler__;
      }
    } catch {}
  });
  indicatorRelations.value.highlighted = [];
}

async function fetchIndicatorRelationsClickableCells() {
  try {
    const data = await getIndicatorRelationsClickableCells({
      bankId: bankId.value || '',
      reportId: reportId.value || '',
      dataDate: dataDate.value || '',
    });

    if (data) {
      indicatorRelations.value.clickableCells = data;
      highlightIndicatorRelationsCells();
    } else {
      message.warning('暂无指标关系数据');
    }
  } catch (error: any) {
    message.error(error.message || '获取指标关系单元格失败');
  }
}

function highlightIndicatorRelationsCells() {
  clearIndicatorRelationsHighlights();
  const container = getContainer();
  if (!container) return;

  Object.keys(indicatorRelations.value.clickableCells || {}).forEach((key) => {
    const info = indicatorRelations.value.clickableCells[key] || {};
    const parts = key.split('#');
    const rowId = parts[0] || '';
    const colId = parts[parts.length - 1] || '';
    const cell = findCell(container, key, info);

    if (cell) {
      cell.classList.remove(
        'cell-red',
        'cell-yellow',
        'cell-green',
        'cell-blue',
        'cell-warning',
      );
      cell.classList.add('cell-indicator-relations-clickable', 'cell-b_orange');
      Object.assign(cell.style, {
        backgroundColor: 'rgba(255, 159, 67, 0.25)',
        border: '2px solid #ff9f43',
        position: 'relative',
        cursor: 'pointer',
      });
      cell.title = '指标关系';

      const handler = (evt: Event) => {
        evt.preventDefault();
        evt.stopPropagation();
        onIndicatorRelationsCellClick(rowId, colId, info, cell);
      };
      // @ts-ignore
      cell.__indicator_relations_click_handler__ = handler;
      cell.addEventListener('click', handler);
      indicatorRelations.value.highlighted.push(cell);
    }
  });
}

async function onIndicatorRelationsCellClick(
  rowId: string,
  colId: string,
  cellInfo: any,
  cell: HTMLElement,
) {
  indicatorRelations.value.currentCell = buildCurrentCellInfo(
    cell,
    rowId,
    colId,
    cellInfo,
  );
  indicatorRelationDrawerVisible.value = true;
  indicatorRelations.value.loading = true;

  try {
    const data = await getIndicatorRelationsCellExpandedData({
      dataDate: dataDate.value || '',
      rowId,
      colId,
      reportId: reportId.value || '',
      bankId: bankId.value || '',
    });

    let datas: any[] = [];
    if (Array.isArray(data?.datas)) {
      datas = data.datas;
    } else if (Array.isArray(data)) {
      datas = data;
    }

    indicatorRelations.value.relations = datas;
    if (datas.length === 0) {
      message.warning('暂无指标关系数据');
    }
  } catch (error: any) {
    indicatorRelations.value.relations = [];
    message.error(error.message || '加载指标关系数据失败');
  } finally {
    indicatorRelations.value.loading = false;
  }
}

// Data Analysis Logic
function enterDataAnalysisMode() {
  if (formulaTrace.value.active) exitFormulaTraceMode();
  if (calcTrace.value.active) exitCalcTraceMode();
  if (dataModHistory.value.active) exitDataModHistoryMode();
  if (summaryTrace.value.active) exitSummaryTraceMode();
  if (indicatorRelations.value.active) exitIndicatorRelationsMode();
  if (cellFillInstruction.value.active) exitCellFillInstructionMode();

  dataAnalysis.value.active = true;
  notification.success({
    message: '数据分析已启用',
    description: '点击高亮的单元格查看本期、上期、同比等分析数据',
    duration: 3,
  });
  fetchDataAnalysisClickableCells();
}

function exitDataAnalysisMode() {
  dataAnalysis.value.active = false;
  clearDataAnalysisHighlights();
  dataAnalysisDrawerVisible.value = false;
  dataAnalysis.value.analysisData = [];
  dataAnalysis.value.clickableCells = null;
  dataAnalysis.value.currentCell = {
    rowId: '',
    colId: '',
    rowName: '',
    colName: '',
    colValue: '',
    reportId: '',
    bankId: '',
    dataDate: '',
  };
  notification.info({
    message: '数据分析已关闭',
    description: '数据分析模式已退出',
    duration: 2,
  });
}

function clearDataAnalysisHighlights() {
  if (!dataAnalysis.value.highlighted) return;
  dataAnalysis.value.highlighted.forEach((cell: HTMLElement) => {
    try {
      cell.classList.remove('cell-data-analysis-clickable', 'cell-b_orange');
      cell.style.backgroundColor = '';
      cell.style.border = '';
      cell.style.cursor = '';
      cell.title = '';
      // @ts-ignore
      if (cell.__data_analysis_click_handler__) {
        // @ts-ignore
        cell.removeEventListener(
          'click',
          // @ts-ignore
          cell.__data_analysis_click_handler__,
        );
        // @ts-ignore
        delete cell.__data_analysis_click_handler__;
      }
    } catch {}
  });
  dataAnalysis.value.highlighted = [];
}

function buildDataAnalysisClickableCellsFromDom() {
  const container = getContainer();
  const cells: Record<string, any> = {};
  if (!container) {
    return cells;
  }

  const nodeList = container.querySelectorAll('tr[id] td[c] input');
  nodeList.forEach((node) => {
    const cellInput = node as HTMLInputElement;
    const cell = cellInput.closest('td') as HTMLElement | null;
    const rowId = cellInput.closest('tr')?.id || '';
    const colId =
      cellInput.getAttribute('cid') ||
      cell?.getAttribute('cid') ||
      cell?.getAttribute('c') ||
      '';

    if (!cell || !rowId || !colId) return;

    const key = `${rowId}#${colId}`;
    if (!cells[key]) {
      cells[key] = {
        row: { rowId },
        col: { colId },
        value: cellInput.value || cell.innerText?.trim() || '0',
      };
    }
  });

  return cells;
}

async function fetchDataAnalysisClickableCells() {
  try {
    const data = await getDataAnalysisClickableCells({
      bankId: bankId.value || '',
      reportId: reportId.value || '',
      dataDate: dataDate.value || '',
    });

    dataAnalysis.value.clickableCells =
      data === null || data === undefined
        ? buildDataAnalysisClickableCellsFromDom()
        : data;

    highlightDataAnalysisCells();

    if (
      !dataAnalysis.value.clickableCells ||
      Object.keys(dataAnalysis.value.clickableCells).length === 0
    ) {
      message.warning('暂无可分析的单元格');
    }
  } catch (error: any) {
    message.error(error.message || '获取数据分析单元格失败');
  }
}

function highlightDataAnalysisCells() {
  clearDataAnalysisHighlights();
  const container = getContainer();
  if (!container) return;

  Object.keys(dataAnalysis.value.clickableCells || {}).forEach((key) => {
    const info = dataAnalysis.value.clickableCells?.[key] || {};
    const parts = key.split('#');
    const rowId = parts[0] || '';
    const colId = parts[parts.length - 1] || '';
    const cell = findCell(container, key, info);

    if (cell) {
      cell.classList.remove(
        'cell-red',
        'cell-yellow',
        'cell-green',
        'cell-blue',
        'cell-warning',
      );
      cell.classList.add('cell-data-analysis-clickable', 'cell-b_orange');
      Object.assign(cell.style, {
        backgroundColor: 'rgba(22, 119, 255, 0.16)',
        border: '2px solid #1677ff',
        position: 'relative',
        cursor: 'pointer',
      });
      cell.title = '数据分析';

      const handler = (evt: Event) => {
        evt.preventDefault();
        evt.stopPropagation();
        onDataAnalysisCellClick(rowId, colId, info, cell);
      };
      // @ts-ignore
      cell.__data_analysis_click_handler__ = handler;
      cell.addEventListener('click', handler);
      dataAnalysis.value.highlighted.push(cell);
    }
  });
}

async function onDataAnalysisCellClick(
  rowId: string,
  colId: string,
  cellInfo: any,
  cell: HTMLElement,
) {
  dataAnalysis.value.currentCell = {
    ...buildCurrentCellInfo(cell, rowId, colId, cellInfo),
    reportId: reportId.value || '',
    bankId: bankId.value || '',
    dataDate: dataDate.value || '',
  };
  dataAnalysis.value.analysisData = [];
  dataAnalysis.value.loading = true;
  dataAnalysisDrawerVisible.value = true;

  try {
    const data = await getDataAnalysisCellExpandedData({
      dataDate: dataDate.value || '',
      rowId,
      colId,
      reportId: reportId.value || '',
      bankId: bankId.value || '',
    });

    let datas: any[] = [];
    if (Array.isArray(data?.datas)) {
      datas = data.datas;
    } else if (Array.isArray(data)) {
      datas = data;
    }

    dataAnalysis.value.analysisData = datas;
    if (datas.length === 0) {
      message.warning('暂无数据分析数据');
    }
  } catch (error: any) {
    dataAnalysis.value.analysisData = [];
    message.error(error.message || '加载数据分析数据失败');
  } finally {
    dataAnalysis.value.loading = false;
  }
}

// Fill Instructions Logic
function enterCellFillInstructionMode() {
  if (formulaTrace.value.active) exitFormulaTraceMode();
  if (calcTrace.value.active) exitCalcTraceMode();
  if (dataModHistory.value.active) exitDataModHistoryMode();
  if (summaryTrace.value.active) exitSummaryTraceMode();
  if (indicatorRelations.value.active) exitIndicatorRelationsMode();
  if (dataAnalysis.value.active) exitDataAnalysisMode();

  cellFillInstruction.value.active = true;
  cellFillInstruction.value.sidebarVisible = true;
  notification.success({
    message: '填报说明已启用',
    description: '点击高亮的单元格查看填报说明',
    duration: 3,
  });
  fetchCellFillInstructionClickableCells();
}

function exitCellFillInstructionMode() {
  cellFillInstruction.value.active = false;
  cellFillInstruction.value.sidebarVisible = false;
  clearCellFillInstructionHighlights();
  cellFillInstruction.value.currentCellInfo = null;
  cellFillInstruction.value.tooltipContent = '';
  notification.info({
    message: '填报说明已关闭',
    description: '填报说明模式已退出',
  });
}

function clearCellFillInstructionHighlights() {
  if (!cellFillInstruction.value.highlighted) return;
  cellFillInstruction.value.highlighted.forEach((cell: HTMLElement) => {
    try {
      cell.classList.remove('cell-fill-instruction-clickable', 'cell-b_orange');
      cell.style.backgroundColor = '';
      cell.style.border = '';
      cell.style.cursor = '';
      cell.title = '';
      // @ts-ignore
      if (cell.__fill_instruction_click_handler__) {
        // @ts-ignore
        cell.removeEventListener(
          'click',
          // @ts-ignore
          cell.__fill_instruction_click_handler__,
        );
        // @ts-ignore
        delete cell.__fill_instruction_click_handler__;
      }
    } catch {}
  });
  cellFillInstruction.value.highlighted = [];
}

async function fetchCellFillInstructionClickableCells() {
  try {
    const data = await getCellFillInstructionClickableCells({
      bankId: bankId.value,
      reportId: reportId.value,
      dataDate: dataDate.value,
    });
    if (data) {
      cellFillInstruction.value.clickableCells = data;
      highlightCellFillInstructionCells();
    } else {
      message.warning('暂无填报说明数据');
    }
  } catch (error: any) {
    message.error(error.message || '获取可追溯单元格失败');
  }
}

function highlightCellFillInstructionCells() {
  clearCellFillInstructionHighlights();
  const container = getContainer();
  if (!container) return;

  Object.keys(cellFillInstruction.value.clickableCells || {}).forEach((key) => {
    const info = cellFillInstruction.value.clickableCells[key] || {};
    const parts = key.split('#');
    const rowId = parts[0] || '';
    const colId = parts[parts.length - 1] || '';

    const cell = findCell(container, key, info);

    if (cell) {
      cell.classList.remove(
        'cell-red',
        'cell-yellow',
        'cell-green',
        'cell-blue',
        'cell-warning',
      );
      cell.classList.add('cell-fill-instruction-clickable', 'cell-b_orange');
      Object.assign(cell.style, {
        backgroundColor: 'rgba(255, 159, 67, 0.25)',
        border: '2px solid #ff9f43',
        position: 'relative',
        cursor: 'help',
      });
      cell.title = '填报说明';

      const handler = (evt: Event) => {
        evt.preventDefault();
        evt.stopPropagation();
        onCellFillInstructionClick(rowId, colId, info);
      };
      // @ts-ignore
      cell.__fill_instruction_click_handler__ = handler;
      cell.addEventListener('click', handler);
      cellFillInstruction.value.highlighted.push(cell);
    }
  });
}

async function onCellFillInstructionClick(
  rowId: string,
  colId: string,
  cellInfo: any,
) {
  cellFillInstruction.value.sidebarVisible = true;
  cellFillInstruction.value.loading = true;
  cellFillInstruction.value.currentCellInfo = {
    rowId,
    colId,
    rowName: cellInfo.row?.rowName || rowId,
    colName: cellInfo.col?.colName || colId,
    value: cellInfo.value || '0',
  };

  try {
    const data = await getCellFillInstructionCellExpandedData({
      dataDate: dataDate.value || '',
      rowId,
      colId,
      reportId: reportId.value || '',
      bankId: bankId.value || '',
    });

    cellFillInstruction.value.tooltipContent = data
      ? data.jgtbsm || '暂无填报说明'
      : '暂无填报说明';
  } catch {
    cellFillInstruction.value.tooltipContent = '加载填报说明失败';
  } finally {
    cellFillInstruction.value.loading = false;
  }
}

function normalizeExpandedTreeData(data: any): any[] {
  if (Array.isArray(data)) {
    return data;
  }
  if (Array.isArray(data?.list)) {
    return data.list;
  }
  if (Array.isArray(data?.treeData)) {
    return data.treeData;
  }
  if (Array.isArray(data?.children)) {
    return data.children;
  }
  return [];
}

async function fetchDownBankStatusData(targetBankId: string) {
  const currentSummaryTypeId = (await ensureSummaryTypeId()) || '';
  const data = await getDownBankCellExpandedData({
    ssId: ssId.value || '',
    taskTemplateId: taskTemplateId.value || '',
    reportId: reportId.value || '',
    bankId: targetBankId || '',
    dataDate: dataDate.value || '',
    summaryTypeId: currentSummaryTypeId,
  });

  return normalizeExpandedTreeData(data);
}

function replaceDownBankChildren(
  nodes: any[],
  targetBankId: string,
  children: any[],
): any[] {
  return nodes.map((node) => {
    if (node?.id === targetBankId) {
      return {
        ...node,
        children,
        leaf: children.length === 0,
      };
    }

    if (Array.isArray(node?.children) && node.children.length > 0) {
      return {
        ...node,
        children: replaceDownBankChildren(
          node.children,
          targetBankId,
          children,
        ),
      };
    }

    return node;
  });
}

async function loadDownBankStatus() {
  if (!reportId.value || !bankId.value || !dataDate.value) {
    downBankStatus.value.statusData = [];
    return;
  }

  try {
    downBankStatus.value.loading = true;
    downBankStatus.value.statusData = await fetchDownBankStatusData(
      bankId.value,
    );
    downBankStatus.value.active = downBankStatusDrawerVisible.value;
  } catch (error: any) {
    downBankStatus.value.statusData = [];
    message.error(error?.message || '获取下级机构状态失败');
  } finally {
    downBankStatus.value.loading = false;
  }
}

async function handleDownBankStatusExpand(targetBankId: string) {
  if (!targetBankId) {
    return;
  }

  try {
    downBankStatus.value.loading = true;
    const children = await fetchDownBankStatusData(targetBankId);
    downBankStatus.value.statusData = replaceDownBankChildren(
      downBankStatus.value.statusData,
      targetBankId,
      children,
    );
  } catch (error: any) {
    message.error(error?.message || '加载下级机构状态失败');
  } finally {
    downBankStatus.value.loading = false;
  }
}

function handleDownBankStatusNavigate(targetBankId: string) {
  if (!targetBankId) {
    return;
  }

  const query = new URLSearchParams(window.location.search);
  query.set('reportId', reportId.value || '');
  query.set('bankId', targetBankId);
  query.set('taskTemplateId', taskTemplateId.value || '');
  query.set('dataDate', dataDate.value || '');
  if (ssId.value) {
    query.set('ssId', ssId.value);
  }

  window.open(
    `${window.location.pathname}?${query.toString()}`,
    '_blank',
    'noopener,noreferrer',
  );
}

async function openDownBankStatusDrawer() {
  if (!reportId.value || !bankId.value || !dataDate.value) {
    message.warning('请先选择机构、报表和数据日期');
    return;
  }

  downBankStatus.value.active = true;
  downBankStatusDrawerVisible.value = true;
  await loadDownBankStatus();
}

function exitDownBankStatusDrawer() {
  downBankStatusDrawerVisible.value = false;
  downBankStatus.value.active = false;
}

// Handle Operations form ExtendedDropdown
async function handleExtendedOperation(command: string) {
  switch (command) {
    case 'calcTrace': {
      calcTrace.value.active ? exitCalcTraceMode() : enterCalcTraceMode();
      break;
    }
    case 'dataAnalysis': {
      dataAnalysis.value.active
        ? exitDataAnalysisMode()
        : enterDataAnalysisMode();
      break;
    }
    case 'dataModHistory': {
      dataModHistory.value.active
        ? exitDataModHistoryMode()
        : enterDataModHistoryMode();
      break;
    }
    case 'downBankStatus': {
      if (downBankStatus.value.active) {
        exitDownBankStatusDrawer();
      } else {
        await openDownBankStatusDrawer();
      }
      break;
    }
    case 'formulaTrace': {
      formulaTrace.value.active
        ? exitFormulaTraceMode()
        : enterFormulaTraceMode();
      break;
    }
    case 'indicatorRelations': {
      indicatorRelations.value.active
        ? exitIndicatorRelationsMode()
        : enterIndicatorRelationsMode();
      break;
    }
    case 'instructions': {
      cellFillInstruction.value.active
        ? exitCellFillInstructionMode()
        : enterCellFillInstructionMode();
      break;
    }
    case 'summaryTrace': {
      summaryTrace.value.active
        ? exitSummaryTraceMode()
        : enterSummaryTraceMode();
      break;
    }
    default: {
      message.info('功能开发中');
    }
  }
}

function handleOperation(key: string) {
  switch (key) {
    case 'advancedCompare': {
      if (!reportId.value || !bankId.value || !dataDate.value) {
        message.warning('请先选择机构、报表和数据日期');
        break;
      }

      const { href } = router.resolve({
        path: '/beehive/dataFill/advancedCompare',
        query: {
          bankId: bankId.value,
          dataDate: dataDate.value,
          reportId: reportId.value,
          ssId: ssId.value,
          taskTemplateId: taskTemplateId.value,
        },
      });
      window.open(href, '_blank', 'noopener,noreferrer');
      break;
    }
    case 'adjustReason': {
      adjustDialogVisible.value = true;

      break;
    }
    case 'export': {
      // handled by click event directly on menu item

      break;
    }
    case 'history': {
      // Fallback if triggered from old menu, currently mapped to dataModHistory in extended
      enterDataModHistoryMode();
      break;
    }
    case 'import': {
      importDialogVisible.value = true;

      break;
    }
    case 'trace': {
      enterFormulaTraceMode();
      break;
    }
    default: {
      message.info('功能开发中');
    }
  }
}

// 处理导入成功
function handleImportSuccess() {
  // 重新加载报表数据以显示导入的内容
  loadReport();
  fetchReportStatus();
}

// 报表切换处理
function onReportSelect(val: any) {
  if (!val) return;
  reportId.value = val;

  // 切换报表时立即清空旧的高亮状态，避免残留
  clearFormulaHighlights();
  clearCalcTraceHighlights();
  clearDataModHistoryHighlights();
  clearSummaryTraceHighlights();
  clearIndicatorRelationsHighlights();
  clearDataAnalysisHighlights();
  clearCellFillInstructionHighlights();

  // 仅更新浏览器地址栏，不触发 Vue Router 导航（避免 vben5 框架创建新标签页）
  const query = new URLSearchParams(window.location.search);
  query.set('reportId', val);
  query.set('bankId', bankId.value);
  window.history.replaceState(
    {},
    '',
    `${window.location.pathname}?${query.toString()}`,
  );

  // 重新加载报表
  loadReport();
}

function handleFillInstructionWindowStateChange(
  nextState: ReturnType<typeof createDefaultFillInstructionWindowState>,
) {
  fillInstructionWindowState.value = nextState;
}

onMounted(() => {
  fillInstructionWindowState.value = createDefaultFillInstructionWindowState();
  void ensureSummaryTypeId();
  loadReportOptions();
  loadReport();
});

onBeforeUnmount(() => {
  reportContainer.value?.removeEventListener('keydown', handleReportInputEnter);
});
</script>

<template>
  <Page :auto-content-height="true">
    <div class="h-full border-none bg-transparent">
      <!-- Report Switch Header -->
      <Card class="mb-4 shadow-sm">
        <div class="flex items-center justify-between">
          <Form layout="inline">
            <Form.Item label="任务名称">
              <Input :value="taskTemplateId" readonly style="width: 120px" />
            </Form.Item>
            <Form.Item label="数据日期">
              <Input
                v-model:value="dataDate"
                readonly
                style="width: 120px; text-align: center"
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
                :value="reportId"
                placeholder="请选择报表"
                style="width: 400px"
                show-search
                :disabled="!bankId || reportOptions.length === 0"
                @select="onReportSelect"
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
          <Tag :color="inputStatus === 'INIT' ? 'blue' : 'default'">
            {{ inputStatus }}
          </Tag>
        </div>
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
              高级对比
            </Button>

            <ExtendedDropdown
              :formula-trace="formulaTrace"
              :calc-trace="calcTrace"
              :data-mod-history="dataModHistory"
              :summary-trace="summaryTrace"
              :indicator-relations="indicatorRelations"
              :data-analysis="dataAnalysis"
              :cell-fill-instruction="cellFillInstruction"
              :down-bank-status="downBankStatus"
              :permissions="extendedPermissions"
              @command="handleExtendedOperation"
              @exit-formula-trace="exitFormulaTraceMode"
              @exit-calc-trace="exitCalcTraceMode"
              @exit-data-mod-history="exitDataModHistoryMode"
              @exit-summary-trace="exitSummaryTraceMode"
              @exit-indicator-relations="exitIndicatorRelationsMode"
              @exit-data-analysis="exitDataAnalysisMode"
              @exit-instructions="exitCellFillInstructionMode"
              @exit-down-bank-status="exitDownBankStatusDrawer"
            />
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
            <span class="text-xs text-gray-500">预警状态:</span>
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
        <!-- eslint-disable-next-line vue/no-v-html -->
        <div
          v-if="beforeContent"
          v-html="beforeContent"
          class="report-header-content mb-4"
        ></div>

        <div class="relative min-h-[500px]">
          <ReportDisplay
            :key="reportDisplayKey"
            ref="reportDisplayRef"
            :report-html="reportHtml"
            :loading="loading"
            :show-toolbar="true"
            @cell-dbl-click="handleCellDoubleClick"
            @report-initialized="handleReportInitialized"
            @input-change="handleInputChange"
          />
          <div
            v-if="!reportHtml && !loading"
            class="absolute inset-0 z-10 flex items-center justify-center bg-white/50"
          >
            <Result
              status="404"
              :title="reportId ? '当前报表暂无内容' : '请先选择报表'"
            />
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
      @import-success="handleImportSuccess"
    />
    <DataTraceDrawer
      v-model:visible="dataTraceVisible"
      :cell-info="currentTraceCellInfo"
      :trace-params="dataTraceParams"
    />
    <FormulaTraceDrawer
      v-if="formulaDrawerVisible"
      v-model:visible="formulaDrawerVisible"
      :loading="formulaTrace.loading"
      :tree-data="formulaTrace.treeData"
      :cell-info="formulaTrace.currentCell"
    />
    <CalcTraceModal
      v-model:visible="calcTraceVisible"
      :loading="calcTrace.loading"
      :cell-id="calcTrace.currentCellId"
      :cell-data="calcTrace.currentCellData"
    />

    <DataModHistoryDrawer
      v-if="historyDrawerVisible"
      v-model:visible="historyDrawerVisible"
      :loading="dataModHistory.loading"
      :history-data="dataModHistory.historyData"
      :cell-info="dataModHistory.currentCell"
      @close="historyDrawerVisible = false"
    />
    <TotalTraceDrawer
      v-if="summaryTraceDrawerVisible"
      v-model:visible="summaryTraceDrawerVisible"
      :loading="summaryTrace.loading"
      :trace-data="summaryTrace.traceData"
      :total="summaryTrace.total"
      :cell-info="summaryTrace.currentCell"
      @close="summaryTraceDrawerVisible = false"
    />
    <IndicatorRelationDrawer
      v-if="indicatorRelationDrawerVisible"
      v-model:visible="indicatorRelationDrawerVisible"
      :loading="indicatorRelations.loading"
      :relations="indicatorRelations.relations"
      :cell-info="indicatorRelations.currentCell"
      @close="indicatorRelationDrawerVisible = false"
    />
    <DataAnalysisDrawer
      v-if="dataAnalysisDrawerVisible"
      v-model:visible="dataAnalysisDrawerVisible"
      :loading="dataAnalysis.loading"
      :analysis-data="dataAnalysis.analysisData"
      :cell-info="dataAnalysis.currentCell"
      @close="dataAnalysisDrawerVisible = false"
    />
    <DownBankStatusDrawer
      v-if="downBankStatusDrawerVisible"
      v-model:visible="downBankStatusDrawerVisible"
      :loading="downBankStatus.loading"
      :status-data="downBankStatus.statusData"
      :context-info="{ reportId, bankId, dataDate }"
      @expand-node="handleDownBankStatusExpand"
      @navigate-to-edit="handleDownBankStatusNavigate"
      @refresh="loadDownBankStatus"
      @close="exitDownBankStatusDrawer"
    />

    <FillInstructionSidebar
      :visible="cellFillInstruction.sidebarVisible"
      :loading="cellFillInstruction.loading"
      :current-cell-info="cellFillInstruction.currentCellInfo"
      :instruction-content="cellFillInstruction.tooltipContent"
      :window-state="fillInstructionWindowState"
      @close="exitCellFillInstructionMode"
      @update:window-state="handleFillInstructionWindowStateChange"
    />
    <BatchSubmitResult
      v-model:visible="batchResultVisible"
      :result-data="batchResultData"
    />
    <VerifyCellDetailModal
      v-model:visible="cellDetailVisible"
      :cell-id="cellDetailId"
      :cell-data="cellDetailData"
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

/* === 校验结果单元格颜色样式 === */
:deep(.cell-red) {
  background-color: rgba(245, 108, 108, 0.25) !important;
  border: 2px solid #f56c6c !important;
  position: relative !important;
  box-shadow: inset 0 0 0 1px #f56c6c !important;
  cursor: pointer;
}
:deep(.cell-red)::after {
  content: '!';
  position: absolute;
  top: 2px;
  right: 2px;
  width: 14px;
  height: 14px;
  background-color: #f56c6c;
  color: white;
  border-radius: 50%;
  font-size: 9px;
  line-height: 14px;
  text-align: center;
  font-weight: bold;
  z-index: 10;
}
:deep(.cell-red):hover {
  background-color: rgba(245, 108, 108, 0.35) !important;
  box-shadow: 0 2px 8px rgba(245, 108, 108, 0.4) !important;
}

:deep(.cell-yellow) {
  background-color: rgba(230, 162, 60, 0.25) !important;
  border: 2px solid #e6a23c !important;
  position: relative !important;
  box-shadow: inset 0 0 0 1px #e6a23c !important;
  cursor: pointer;
}
:deep(.cell-yellow)::after {
  content: '!';
  position: absolute;
  top: 2px;
  right: 2px;
  width: 14px;
  height: 14px;
  background-color: #e6a23c;
  color: white;
  border-radius: 50%;
  font-size: 9px;
  line-height: 14px;
  text-align: center;
  font-weight: bold;
  z-index: 10;
}
:deep(.cell-yellow):hover {
  background-color: rgba(230, 162, 60, 0.35) !important;
  box-shadow: 0 2px 8px rgba(230, 162, 60, 0.4) !important;
}

:deep(.cell-green) {
  background-color: rgba(103, 194, 58, 0.25) !important;
  border: 2px solid #67c23a !important;
  position: relative !important;
  box-shadow: inset 0 0 0 1px #67c23a !important;
  cursor: pointer;
}
:deep(.cell-green)::after {
  content: '✓';
  position: absolute;
  top: 2px;
  right: 2px;
  width: 14px;
  height: 14px;
  background-color: #67c23a;
  color: white;
  border-radius: 50%;
  font-size: 9px;
  line-height: 14px;
  text-align: center;
  font-weight: bold;
  z-index: 10;
}
:deep(.cell-green):hover {
  background-color: rgba(103, 194, 58, 0.35) !important;
  box-shadow: 0 2px 8px rgba(103, 194, 58, 0.4) !important;
}

:deep(.cell-blue) {
  background-color: rgba(64, 158, 255, 0.25) !important;
  border: 2px solid #409eff !important;
  position: relative !important;
  box-shadow: inset 0 0 0 1px #409eff !important;
  cursor: pointer;
}
:deep(.cell-blue)::after {
  content: 'i';
  position: absolute;
  top: 2px;
  right: 2px;
  width: 14px;
  height: 14px;
  background-color: #409eff;
  color: white;
  border-radius: 50%;
  font-size: 9px;
  line-height: 14px;
  text-align: center;
  font-weight: bold;
  font-style: italic;
  z-index: 10;
}
:deep(.cell-blue):hover {
  background-color: rgba(64, 158, 255, 0.35) !important;
  box-shadow: 0 2px 8px rgba(64, 158, 255, 0.4) !important;
}

:deep(.cell-warning) {
  background-color: rgba(255, 193, 7, 0.15) !important;
  border: 1px dashed #ffc107 !important;
}
</style>
