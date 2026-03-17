<script setup lang="ts">
import type {
  BeehiveReportStatus,
  TaskInstanceVo,
} from '#/api/beehive/dataFill/model';

import { computed, h, ref, watch } from 'vue';

import { Page } from '@vben/common-ui';

import {
  CheckCircleOutlined,
  CheckOutlined,
  ClearOutlined,
  CloseCircleOutlined,
  CloseOutlined,
  DatabaseOutlined,
  FileTextOutlined,
  InfoCircleOutlined,
  PlayCircleOutlined,
  ReloadOutlined,
  RollbackOutlined,
} from '@ant-design/icons-vue';
import {
  Button,
  Card,
  Checkbox,
  Col,
  Empty,
  Form,
  Input,
  message,
  Modal,
  Row,
  Select,
  Spin,
  Switch,
  Tag,
  Tooltip,
  Tree,
  Typography,
} from 'ant-design-vue';

import {
  getReportStatusTree,
  listForCombo,
  listReportsByTaskInstance,
  normalSubmit,
} from '#/api/beehive/dataFill';
import {
  batchCallbackReportStatus,
  batchReviewReportStatus,
} from '#/api/beehive/reportStatus';
import { getSsIdFromPath } from '#/utils/ssid';

import BatchSubmitResult from '../dataFill/components/BatchSubmitResult.vue';

const SSID = getSsIdFromPath();

type ReportFilterKey = 'actionable' | 'all' | 'review' | 'submit' | 'warning';
type TreeCheckResult =
  | (number | string)[]
  | { checked: (number | string)[]; halfChecked: (number | string)[] };

interface NodeStatusStatistics {
  audited: number;
  filled: number;
  reviewed: number;
  submitted: number;
  total: number;
  unfilled: number;
  verifyFailed: number;
  warning: number;
}

interface TreeReportStatus {
  brsId?: number | string;
  reportId: string;
  reportName?: string;
  inputStatus?: null | string;
  verifyStatus?: null | string;
  totalVerifyStatus?: null | string;
  warningStatus?: null | string;
  warningDesc?: null | string;
  submitTime?: null | string;
  submitUser?: null | string;
}

interface InstitutionTreeNode {
  bankCode?: string;
  bankName?: string;
  children?: InstitutionTreeNode[];
  dataDate?: string;
  id: string;
  isLeaf?: boolean | null;
  key?: string;
  label: string;
  parentId?: string;
  reportCount?: number;
  reportStatusMap?: Record<string, TreeReportStatus>;
  statusStatistics?: Partial<NodeStatusStatistics>;
  taskTemplateId?: string;
  taskTemplateName?: string;
}

interface ReportOption {
  reportId: string;
  reportName: string;
}

interface ReportAggregate {
  callbackReadyCount: number;
  disabled: boolean;
  disabledReason: string;
  existingCount: number;
  institutionCount: number;
  reportId: string;
  reportName: string;
  reviewReadyCount: number;
  selected: boolean;
  submitCandidateCount: number;
  uninitCount: number;
  verifyFailedCount: number;
  warningCount: number;
}

interface SelectionEntry {
  bankId: string;
  bankName: string;
  reportId: string;
  reportInfo?: TreeReportStatus;
  reportName: string;
}

interface PreviewReason {
  color: string;
  count: number;
  help?: string;
  label: string;
}

interface ActionPreview {
  brsIds: (number | string)[];
  executableCount: number;
  missingCount: number;
  noBrsIdCount: number;
  note?: string;
  reasons: PreviewReason[];
  reportBanks: string[];
  totalCombos: number;
  uninitCount: number;
  verifyFailedCount: number;
  warningCount: number;
  wrongStatusCount: number;
}

const reportFilterOptions: { key: ReportFilterKey; label: string }[] = [
  { key: 'actionable', label: '隐藏全不可操作' },
  { key: 'all', label: '全部' },
  { key: 'submit', label: '可提交' },
  { key: 'review', label: '待复核' },
  { key: 'warning', label: '有预警' },
];

const taskOptions = ref<TaskInstanceVo[]>([]);
const selectedTask = ref<string | undefined>(undefined);
const taskLoading = ref(false);

const institutionTreeData = ref<InstitutionTreeNode[]>([]);
const selectedInstitutions = ref<string[]>([]);
const checkedKeys = ref<string[]>([]);
const isExpandAll = ref(false);
const checkStrictly = ref(true);
const treeLoading = ref(false);
const detailLoading = ref(false);
const detailLoadFailed = ref(false);
const expandedKeys = ref<string[]>([]);

const availableReports = ref<ReportOption[]>([]);
const selectedReports = ref<string[]>([]);
const reportKeyword = ref('');
const reportFilter = ref<ReportFilterKey>('actionable');

const operationLoading = ref({
  callback: false,
  review: false,
  reviewNotPass: false,
  submit: false,
});

const rejectDialogVisible = ref(false);
const rejectForm = ref({
  brsIds: [] as (number | string)[],
  passOrNotInfo: '',
});
const rejectFormRef = ref();

const batchResultVisible = ref(false);
const batchResultData = ref<any>({});

const currentTaskInfo = computed(() => {
  if (!selectedTask.value) {
    return { dataDate: '', taskTemplateId: '' };
  }
  const [taskTemplateId, dataDate] = selectedTask.value.split('_');
  return {
    dataDate: dataDate ?? '',
    taskTemplateId: taskTemplateId ?? '',
  };
});

function normalizeStatus(value?: null | string) {
  return value?.trim().toUpperCase() ?? '';
}

function isUninitStatus(value?: null | string) {
  const status = normalizeStatus(value);
  return (
    !status ||
    [
      '0',
      'INIT',
      'UNFILLED',
      'UNINIT',
      '数据初始化',
      '未初始化',
      '未填报',
    ].includes(status)
  );
}

function isInputStatus(value?: null | string) {
  return ['1', 'FILLED', 'INPUT', '填报', '已填报'].includes(
    normalizeStatus(value),
  );
}

function isSubmittedStatus(value?: null | string) {
  return ['2', 'SUBMITED', 'SUBMITTED', '已提交', '待复核'].includes(
    normalizeStatus(value),
  );
}

function isNothingStatus(value?: null | string) {
  return ['NOTHING', '不上报'].includes(normalizeStatus(value));
}

function hasWarning(reportInfo?: TreeReportStatus) {
  if (!reportInfo) return false;
  if (reportInfo.warningDesc?.trim()) return true;
  return ['1', 'FAIL', 'NOTPASS', 'WARN', 'WARNING'].includes(
    normalizeStatus(reportInfo.warningStatus),
  );
}

function hasVerifyFailure(reportInfo?: TreeReportStatus) {
  if (!reportInfo) return false;
  const verifyStatus = normalizeStatus(reportInfo.verifyStatus);
  const totalVerifyStatus = normalizeStatus(reportInfo.totalVerifyStatus);
  return (
    ['2', 'FAIL', 'NOTPASS'].includes(verifyStatus) ||
    ['2', 'FAIL', 'NOTPASS'].includes(totalVerifyStatus)
  );
}

function canReview(reportInfo?: TreeReportStatus) {
  return !!reportInfo?.brsId && isSubmittedStatus(reportInfo.inputStatus);
}

function canCallback(reportInfo?: TreeReportStatus) {
  if (!reportInfo?.brsId) return false;
  if (isNothingStatus(reportInfo.inputStatus)) return false;
  return (
    !isUninitStatus(reportInfo.inputStatus) &&
    !isInputStatus(reportInfo.inputStatus)
  );
}

function canAttemptSubmit(reportInfo?: TreeReportStatus) {
  return !!reportInfo && !isNothingStatus(reportInfo.inputStatus);
}

function buildBankReportKey(bankId: string, reportId: string) {
  return `${bankId}::${reportId}`;
}

function flattenInstitutionNodes(
  nodes: InstitutionTreeNode[],
  bucket: InstitutionTreeNode[] = [],
) {
  nodes.forEach((node) => {
    bucket.push(node);
    if (Array.isArray(node.children) && node.children.length > 0) {
      flattenInstitutionNodes(node.children, bucket);
    }
  });
  return bucket;
}

function getAllNodeKeys(nodes: InstitutionTreeNode[]) {
  return flattenInstitutionNodes(nodes, []).map((node) => node.id);
}

function getRootNodeKeys(nodes: InstitutionTreeNode[]) {
  return nodes.map((node) => node.id);
}

function findNodeById(
  nodes: InstitutionTreeNode[],
  id: string,
): InstitutionTreeNode | null {
  for (const node of nodes) {
    if (node.id === id) return node;
    if (Array.isArray(node.children) && node.children.length > 0) {
      const found = findNodeById(node.children, id);
      if (found) return found;
    }
  }
  return null;
}

function buildReportOptions(nodes: InstitutionTreeNode[]) {
  const reportMap = new Map<string, ReportOption>();
  flattenInstitutionNodes(nodes).forEach((node) => {
    Object.entries(node.reportStatusMap ?? {}).forEach(
      ([reportId, reportInfo]) => {
        if (!reportMap.has(reportId)) {
          reportMap.set(reportId, {
            reportId,
            reportName: reportInfo.reportName || reportId,
          });
        }
      },
    );
  });
  return [...reportMap.values()].toSorted((left, right) =>
    left.reportId.localeCompare(right.reportId),
  );
}

function buildDetailMap(reportStatuses: BeehiveReportStatus[]) {
  const detailMap = new Map<string, BeehiveReportStatus>();
  reportStatuses.forEach((reportStatus) => {
    if (!reportStatus.bankId || !reportStatus.reportId) return;
    detailMap.set(
      buildBankReportKey(reportStatus.bankId, reportStatus.reportId),
      reportStatus,
    );
  });
  return detailMap;
}

function enrichTreeWithDetails(
  nodes: InstitutionTreeNode[],
  detailMap: Map<string, BeehiveReportStatus>,
): InstitutionTreeNode[] {
  return nodes.map((node) => {
    const reportStatusMap = Object.fromEntries(
      Object.entries(node.reportStatusMap ?? {}).map(
        ([reportId, reportInfo]) => {
          const detail = detailMap.get(buildBankReportKey(node.id, reportId));
          return [
            reportId,
            {
              ...reportInfo,
              brsId: detail?.brsId ?? reportInfo.brsId,
            },
          ];
        },
      ),
    );

    return {
      ...node,
      children: Array.isArray(node.children)
        ? enrichTreeWithDetails(node.children, detailMap)
        : undefined,
      key: node.id,
      reportStatusMap,
    };
  });
}

function uniqueValues<T>(items: T[]) {
  return [...new Set(items)];
}

function getNodeSummaryTags(statusStatistics?: Partial<NodeStatusStatistics>) {
  const stats = statusStatistics ?? {};
  return [
    { color: 'blue', count: stats.filled ?? 0, key: 'filled', label: '填报' },
    {
      color: 'processing',
      count: stats.submitted ?? 0,
      key: 'submitted',
      label: '待复核',
    },
    {
      color: 'purple',
      count: stats.reviewed ?? 0,
      key: 'reviewed',
      label: '待审核',
    },
    {
      color: 'success',
      count: stats.audited ?? 0,
      key: 'audited',
      label: '完成',
    },
    {
      color: 'warning',
      count: stats.warning ?? 0,
      key: 'warning',
      label: '预警',
    },
    {
      color: 'error',
      count: stats.verifyFailed ?? 0,
      key: 'verifyFailed',
      label: '校验失败',
    },
  ].filter((tag) => tag.count > 0);
}

function buildPreviewContent(lines: string[]) {
  return h(
    'div',
    { class: 'confirm-preview' },
    lines.map((line) => h('div', { class: 'confirm-line' }, line)),
  );
}

function syncExpandedKeys() {
  expandedKeys.value = isExpandAll.value
    ? getAllNodeKeys(institutionTreeData.value)
    : getRootNodeKeys(institutionTreeData.value);
}

async function loadTaskOptions() {
  try {
    taskLoading.value = true;
    const response = await listForCombo(SSID);
    taskOptions.value = response || [];
    if (taskOptions.value.length > 0) {
      const firstTask = taskOptions.value[0]!;
      selectedTask.value = `${firstTask.taskTemplateId}_${firstTask.dataDate}`;
    }
  } catch {
    message.error('获取任务列表失败');
  } finally {
    taskLoading.value = false;
  }
}

async function loadInstitutionTree(options?: { preserveSelection?: boolean }) {
  const preserveSelection = options?.preserveSelection ?? false;
  const previousInstitutions = preserveSelection
    ? [...selectedInstitutions.value]
    : [];
  const previousReports = preserveSelection ? [...selectedReports.value] : [];
  const { taskTemplateId, dataDate } = currentTaskInfo.value;

  if (!taskTemplateId || !dataDate) {
    institutionTreeData.value = [];
    availableReports.value = [];
    return;
  }

  try {
    treeLoading.value = true;
    detailLoading.value = true;
    detailLoadFailed.value = false;

    const [treeResult, detailResult] = await Promise.allSettled([
      getReportStatusTree({ dataDate, taskTemplateId }),
      listReportsByTaskInstance({
        all: true,
        dataDate,
        ssId: SSID,
        taskTemplateId,
      }),
    ]);

    if (treeResult.status === 'rejected') {
      throw treeResult.reason;
    }

    const detailList =
      detailResult.status === 'fulfilled' ? detailResult.value || [] : [];

    if (detailResult.status === 'rejected') {
      detailLoadFailed.value = true;
      message.warning('报表状态明细加载失败，复核/打回预览将不可用');
    }

    institutionTreeData.value = enrichTreeWithDetails(
      (treeResult.value || []) as InstitutionTreeNode[],
      buildDetailMap(detailList),
    );
    availableReports.value = buildReportOptions(institutionTreeData.value);

    if (preserveSelection) {
      selectedInstitutions.value = previousInstitutions.filter((id) =>
        findNodeById(institutionTreeData.value, id),
      );
      checkedKeys.value = [...selectedInstitutions.value];
      const availableReportIds = new Set(
        availableReports.value.map((report) => report.reportId),
      );
      selectedReports.value = previousReports.filter((reportId) =>
        availableReportIds.has(reportId),
      );
    } else {
      selectedInstitutions.value = [];
      checkedKeys.value = [];
      selectedReports.value = [];
    }

    syncExpandedKeys();
  } catch {
    message.error('获取机构报表树失败');
  } finally {
    treeLoading.value = false;
    detailLoading.value = false;
  }
}

async function handleTaskChange(value?: string) {
  if (!value) {
    institutionTreeData.value = [];
    availableReports.value = [];
    selectedInstitutions.value = [];
    checkedKeys.value = [];
    selectedReports.value = [];
    return;
  }

  reportKeyword.value = '';
  reportFilter.value = 'actionable';
  await loadInstitutionTree();
}

function toggleExpandAll() {
  isExpandAll.value = !isExpandAll.value;
  syncExpandedKeys();
}

function handleInstitutionCheck(checked: TreeCheckResult) {
  const nextKeys = Array.isArray(checked)
    ? checked.map(String)
    : checked.checked.map(String);

  checkedKeys.value = uniqueValues(nextKeys);
  selectedInstitutions.value = uniqueValues(nextKeys);
}

function setReportSelection(reportId: string, checked: boolean) {
  const reportSet = new Set(selectedReports.value);
  if (checked) {
    reportSet.add(reportId);
  } else {
    reportSet.delete(reportId);
  }
  selectedReports.value = [...reportSet];
}

function toggleReportSelection(reportId: string, disabled = false) {
  if (disabled) return;
  setReportSelection(reportId, !selectedReports.value.includes(reportId));
}

function removeSelectedReport(reportId: string) {
  selectedReports.value = selectedReports.value.filter((id) => id !== reportId);
}

function clearSelectedReports() {
  selectedReports.value = [];
}

const allInstitutionNodes = computed(() =>
  flattenInstitutionNodes(institutionTreeData.value, []),
);

const institutionNodeMap = computed(() => {
  const map = new Map<string, InstitutionTreeNode>();
  allInstitutionNodes.value.forEach((node) => {
    map.set(node.id, node);
  });
  return map;
});

const selectedInstitutionNodes = computed(
  () =>
    uniqueValues(selectedInstitutions.value)
      .map((id) => institutionNodeMap.value.get(id))
      .filter(Boolean) as InstitutionTreeNode[],
);

const scopedInstitutionNodes = computed(() =>
  selectedInstitutionNodes.value.length > 0
    ? selectedInstitutionNodes.value
    : allInstitutionNodes.value,
);

const selectedReportDetails = computed(() =>
  availableReports.value.filter((report) =>
    selectedReports.value.includes(report.reportId),
  ),
);

const treeDataForView = computed(() => institutionTreeData.value as any[]);

const reportAggregates = computed<ReportAggregate[]>(() => {
  const scopeNodes = scopedInstitutionNodes.value;
  const hasScopedSelection = selectedInstitutionNodes.value.length > 0;

  return availableReports.value.map((report) => {
    let callbackReadyCount = 0;
    let existingCount = 0;
    let reviewReadyCount = 0;
    let submitCandidateCount = 0;
    let uninitCount = 0;
    let verifyFailedCount = 0;
    let warningCount = 0;

    scopeNodes.forEach((node) => {
      const reportInfo = node.reportStatusMap?.[report.reportId];
      if (!reportInfo) return;

      existingCount++;

      if (canAttemptSubmit(reportInfo)) submitCandidateCount++;
      if (canReview(reportInfo)) reviewReadyCount++;
      if (canCallback(reportInfo)) callbackReadyCount++;
      if (isUninitStatus(reportInfo.inputStatus)) uninitCount++;
      if (hasWarning(reportInfo)) warningCount++;
      if (hasVerifyFailure(reportInfo)) verifyFailedCount++;
    });

    const disabled = hasScopedSelection && existingCount === 0;
    let disabledReason = '';

    if (disabled) {
      disabledReason = '所选机构下不存在该报表';
    } else if (
      submitCandidateCount === 0 &&
      reviewReadyCount === 0 &&
      callbackReadyCount === 0 &&
      warningCount === 0
    ) {
      disabledReason = '当前范围暂无可操作状态';
    }

    return {
      callbackReadyCount,
      disabled,
      disabledReason,
      existingCount,
      institutionCount: scopeNodes.length,
      reportId: report.reportId,
      reportName: report.reportName,
      reviewReadyCount,
      selected: selectedReports.value.includes(report.reportId),
      submitCandidateCount,
      uninitCount,
      verifyFailedCount,
      warningCount,
    };
  });
});

const visibleReportAggregates = computed(() => {
  const keyword = reportKeyword.value.trim().toLowerCase();

  return reportAggregates.value.filter((report) => {
    if (
      keyword &&
      !`${report.reportId} ${report.reportName}`.toLowerCase().includes(keyword)
    ) {
      return false;
    }

    switch (reportFilter.value) {
      case 'actionable': {
        return (
          report.submitCandidateCount > 0 ||
          report.reviewReadyCount > 0 ||
          report.callbackReadyCount > 0 ||
          report.warningCount > 0
        );
      }
      case 'review': {
        return report.reviewReadyCount > 0;
      }
      case 'submit': {
        return report.submitCandidateCount > 0;
      }
      case 'warning': {
        return report.warningCount > 0;
      }
      default: {
        return true;
      }
    }
  });
});

const selectableVisibleReportIds = computed(() =>
  visibleReportAggregates.value
    .filter((report) => !report.disabled)
    .map((report) => report.reportId),
);

const allVisibleReportsSelected = computed(() => {
  const visibleIds = selectableVisibleReportIds.value;
  return (
    visibleIds.length > 0 &&
    visibleIds.every((reportId) => selectedReports.value.includes(reportId))
  );
});

function selectAllReports() {
  const visibleIds = selectableVisibleReportIds.value;
  if (visibleIds.length === 0) return;

  if (allVisibleReportsSelected.value) {
    selectedReports.value = selectedReports.value.filter(
      (reportId) => !visibleIds.includes(reportId),
    );
    return;
  }

  const reportSet = new Set(selectedReports.value);
  visibleIds.forEach((reportId) => {
    reportSet.add(reportId);
  });
  selectedReports.value = [...reportSet];
}

const selectedEntries = computed<SelectionEntry[]>(() => {
  if (
    selectedInstitutionNodes.value.length === 0 ||
    selectedReportDetails.value.length === 0
  ) {
    return [];
  }

  const entries: SelectionEntry[] = [];

  selectedInstitutionNodes.value.forEach((node) => {
    selectedReportDetails.value.forEach((report) => {
      entries.push({
        bankId: node.id,
        bankName: node.bankName || node.label,
        reportId: report.reportId,
        reportInfo: node.reportStatusMap?.[report.reportId],
        reportName: report.reportName,
      });
    });
  });

  return entries;
});

function buildSubmitPreview(entries: SelectionEntry[]): ActionPreview {
  const matchedEntries = entries.filter((entry) =>
    canAttemptSubmit(entry.reportInfo),
  );
  const reportBanks = uniqueValues(
    matchedEntries.map((entry) => `${entry.reportId}=${entry.bankId}`),
  );
  const missingCount = entries.filter((entry) => !entry.reportInfo).length;
  const wrongStatusCount = entries.filter((entry) =>
    isNothingStatus(entry.reportInfo?.inputStatus),
  ).length;
  const uninitCount = matchedEntries.filter((entry) =>
    isUninitStatus(entry.reportInfo?.inputStatus),
  ).length;
  const warningCount = matchedEntries.filter((entry) =>
    hasWarning(entry.reportInfo),
  ).length;
  const verifyFailedCount = matchedEntries.filter((entry) =>
    hasVerifyFailure(entry.reportInfo),
  ).length;

  const reasons: PreviewReason[] = [];
  if (reportBanks.length > 0) {
    reasons.push({
      color: 'processing',
      count: reportBanks.length,
      label: '有状态',
    });
  }
  if (missingCount > 0) {
    reasons.push({
      color: 'default',
      count: missingCount,
      label: '无记录',
    });
  }
  if (wrongStatusCount > 0) {
    reasons.push({
      color: 'default',
      count: wrongStatusCount,
      label: '不上报',
    });
  }
  if (uninitCount > 0) {
    reasons.push({
      color: 'warning',
      count: uninitCount,
      help: '这些报表仍会被提交尝试，但最终能否提交以服务端校验为准。',
      label: '未初始化',
    });
  }
  if (verifyFailedCount > 0) {
    reasons.push({
      color: 'error',
      count: verifyFailedCount,
      help: '存在校验未通过的报表，服务端可能判定不可提交。',
      label: '校验未通过',
    });
  }
  if (warningCount > 0) {
    reasons.push({
      color: 'warning',
      count: warningCount,
      label: '有预警',
    });
  }

  return {
    brsIds: [],
    executableCount: reportBanks.length,
    missingCount,
    noBrsIdCount: 0,
    note:
      reportBanks.length > 0
        ? '批量提交最终可提交数量仍以服务端工作流、校验和权限判断为准。'
        : undefined,
    reasons,
    reportBanks,
    totalCombos: entries.length,
    uninitCount,
    verifyFailedCount,
    warningCount,
    wrongStatusCount,
  };
}

function buildReviewPreview(entries: SelectionEntry[]): ActionPreview {
  const matchedEntries = entries.filter((entry) => entry.reportInfo);
  const executableEntries = matchedEntries.filter((entry) =>
    canReview(entry.reportInfo),
  );
  const brsIds = uniqueValues(
    executableEntries
      .map((entry) => entry.reportInfo?.brsId)
      .filter(Boolean) as (number | string)[],
  );
  const missingCount = entries.filter((entry) => !entry.reportInfo).length;
  const noBrsIdCount = matchedEntries.filter(
    (entry) => !entry.reportInfo?.brsId,
  ).length;
  const wrongStatusCount = matchedEntries.filter(
    (entry) => entry.reportInfo?.brsId && !canReview(entry.reportInfo),
  ).length;
  const warningCount = matchedEntries.filter((entry) =>
    hasWarning(entry.reportInfo),
  ).length;
  const verifyFailedCount = matchedEntries.filter((entry) =>
    hasVerifyFailure(entry.reportInfo),
  ).length;

  const reasons: PreviewReason[] = [];
  if (brsIds.length > 0) {
    reasons.push({
      color: 'processing',
      count: brsIds.length,
      label: '待复核',
    });
  }
  if (wrongStatusCount > 0) {
    reasons.push({
      color: 'default',
      count: wrongStatusCount,
      label: '非待复核状态',
    });
  }
  if (missingCount > 0) {
    reasons.push({
      color: 'default',
      count: missingCount,
      label: '无记录',
    });
  }
  if (noBrsIdCount > 0) {
    reasons.push({
      color: 'warning',
      count: noBrsIdCount,
      help: '树接口不返回 brsId，这些条目无法进入批量复核请求。',
      label: '缺少 brsId',
    });
  }
  if (verifyFailedCount > 0) {
    reasons.push({
      color: 'error',
      count: verifyFailedCount,
      label: '校验未通过',
    });
  }
  if (warningCount > 0) {
    reasons.push({
      color: 'warning',
      count: warningCount,
      label: '有预警',
    });
  }

  return {
    brsIds,
    executableCount: brsIds.length,
    missingCount,
    noBrsIdCount,
    reasons,
    reportBanks: [],
    totalCombos: entries.length,
    uninitCount: 0,
    verifyFailedCount,
    warningCount,
    wrongStatusCount,
  };
}

function buildCallbackPreview(entries: SelectionEntry[]): ActionPreview {
  const matchedEntries = entries.filter((entry) => entry.reportInfo);
  const executableEntries = matchedEntries.filter((entry) =>
    canCallback(entry.reportInfo),
  );
  const brsIds = uniqueValues(
    executableEntries
      .map((entry) => entry.reportInfo?.brsId)
      .filter(Boolean) as (number | string)[],
  );
  const missingCount = entries.filter((entry) => !entry.reportInfo).length;
  const noBrsIdCount = matchedEntries.filter(
    (entry) => !entry.reportInfo?.brsId,
  ).length;
  const wrongStatusCount = matchedEntries.filter(
    (entry) => entry.reportInfo?.brsId && !canCallback(entry.reportInfo),
  ).length;
  const warningCount = matchedEntries.filter((entry) =>
    hasWarning(entry.reportInfo),
  ).length;
  const verifyFailedCount = matchedEntries.filter((entry) =>
    hasVerifyFailure(entry.reportInfo),
  ).length;

  const reasons: PreviewReason[] = [];
  if (brsIds.length > 0) {
    reasons.push({
      color: 'processing',
      count: brsIds.length,
      label: '可打回',
    });
  }
  if (wrongStatusCount > 0) {
    reasons.push({
      color: 'default',
      count: wrongStatusCount,
      label: '已在填报/未初始化',
    });
  }
  if (missingCount > 0) {
    reasons.push({
      color: 'default',
      count: missingCount,
      label: '无记录',
    });
  }
  if (noBrsIdCount > 0) {
    reasons.push({
      color: 'warning',
      count: noBrsIdCount,
      label: '缺少 brsId',
    });
  }
  if (warningCount > 0) {
    reasons.push({
      color: 'warning',
      count: warningCount,
      label: '有预警',
    });
  }
  if (verifyFailedCount > 0) {
    reasons.push({
      color: 'error',
      count: verifyFailedCount,
      label: '校验未通过',
    });
  }

  return {
    brsIds,
    executableCount: brsIds.length,
    missingCount,
    noBrsIdCount,
    reasons,
    reportBanks: [],
    totalCombos: entries.length,
    uninitCount: 0,
    verifyFailedCount,
    warningCount,
    wrongStatusCount,
  };
}

const submitPreview = computed(() => buildSubmitPreview(selectedEntries.value));
const reviewPreview = computed(() => buildReviewPreview(selectedEntries.value));
const callbackPreview = computed(() =>
  buildCallbackPreview(selectedEntries.value),
);

const scopeSummary = computed(() => {
  let totalStatuses = 0;
  let warningCount = 0;
  let verifyFailedCount = 0;
  let reviewReadyCount = 0;

  scopedInstitutionNodes.value.forEach((node) => {
    Object.values(node.reportStatusMap ?? {}).forEach((reportInfo) => {
      if (isNothingStatus(reportInfo.inputStatus)) return;
      totalStatuses++;
      if (hasWarning(reportInfo)) warningCount++;
      if (hasVerifyFailure(reportInfo)) verifyFailedCount++;
      if (canReview(reportInfo)) reviewReadyCount++;
    });
  });

  return {
    reviewReadyCount,
    totalStatuses,
    verifyFailedCount,
    warningCount,
  };
});

const baseSelectionReady = computed(
  () =>
    !!selectedTask.value &&
    selectedInstitutions.value.length > 0 &&
    selectedReports.value.length > 0,
);

const selectedInstitutionNames = computed(() =>
  selectedInstitutionNodes.value.map((node) => node.bankName || node.label),
);

const submitDisabledReason = computed(() => {
  if (!selectedTask.value) return '请选择任务实例';
  if (selectedInstitutions.value.length === 0) return '请选择机构';
  if (selectedReports.value.length === 0) return '请选择报表';
  if (submitPreview.value.executableCount === 0) {
    return '所选范围内没有可提交记录';
  }
  return '';
});

const reviewDisabledReason = computed(() => {
  if (!selectedTask.value) return '请选择任务实例';
  if (selectedInstitutions.value.length === 0) return '请选择机构';
  if (selectedReports.value.length === 0) return '请选择报表';
  if (detailLoading.value) return '正在加载报表状态明细';
  if (detailLoadFailed.value) return '报表状态明细加载失败，无法进行复核';
  if (reviewPreview.value.executableCount === 0)
    return '所选范围内没有待复核报表';
  return '';
});

const callbackDisabledReason = computed(() => {
  if (!selectedTask.value) return '请选择任务实例';
  if (selectedInstitutions.value.length === 0) return '请选择机构';
  if (selectedReports.value.length === 0) return '请选择报表';
  if (detailLoading.value) return '正在加载报表状态明细';
  if (detailLoadFailed.value) return '报表状态明细加载失败，无法进行打回';
  if (callbackPreview.value.executableCount === 0)
    return '所选范围内没有可打回报表';
  return '';
});

async function handleBatchSubmit() {
  if (submitDisabledReason.value) {
    message.warning(submitDisabledReason.value);
    return;
  }

  Modal.confirm({
    content: buildPreviewContent([
      `已选机构 ${selectedInstitutions.value.length} 个`,
      `已选报表 ${selectedReports.value.length} 份`,
      `将尝试提交 ${submitPreview.value.executableCount} 项`,
      submitPreview.value.missingCount > 0
        ? `自动跳过无记录 ${submitPreview.value.missingCount} 项`
        : '所选组合都有状态记录',
      '最终可提交数量以服务端工作流、校验和权限校验结果为准。',
    ]),
    title: '确认批量提交',
    onOk: async () => {
      try {
        operationLoading.value.submit = true;
        const { dataDate, taskTemplateId } = currentTaskInfo.value;
        const response = await normalSubmit(
          SSID,
          taskTemplateId,
          dataDate,
          submitPreview.value.reportBanks,
        );

        batchResultData.value = response;
        batchResultVisible.value = true;
        void loadInstitutionTree({ preserveSelection: true });
      } catch (error: any) {
        message.error(`批量提交失败: ${error.message || '未知错误'}`);
      } finally {
        operationLoading.value.submit = false;
      }
    },
  });
}

async function handleBatchReview() {
  if (reviewDisabledReason.value) {
    message.warning(reviewDisabledReason.value);
    return;
  }

  Modal.confirm({
    content: buildPreviewContent([
      `待复核记录 ${reviewPreview.value.executableCount} 项`,
      reviewPreview.value.wrongStatusCount > 0
        ? `自动排除非待复核状态 ${reviewPreview.value.wrongStatusCount} 项`
        : '未发现状态不匹配项',
      reviewPreview.value.noBrsIdCount > 0
        ? `缺少 brsId ${reviewPreview.value.noBrsIdCount} 项`
        : '复核主键识别完整',
    ]),
    title: '确认复核通过',
    onOk: async () => {
      try {
        operationLoading.value.review = true;
        await batchReviewReportStatus({
          brsIds: reviewPreview.value.brsIds,
          pass: true,
        });
        message.success(
          `批量复核通过完成，共处理 ${reviewPreview.value.executableCount} 项`,
        );
        await loadInstitutionTree({ preserveSelection: true });
      } catch (error: any) {
        message.error(`批量复核通过失败: ${error.message || '未知错误'}`);
      } finally {
        operationLoading.value.review = false;
      }
    },
  });
}

function handleBatchReviewNotPass() {
  if (reviewDisabledReason.value) {
    message.warning(reviewDisabledReason.value);
    return;
  }

  rejectForm.value = {
    brsIds: reviewPreview.value.brsIds,
    passOrNotInfo: '',
  };
  rejectDialogVisible.value = true;
}

async function handleBatchCallback() {
  if (callbackDisabledReason.value) {
    message.warning(callbackDisabledReason.value);
    return;
  }

  Modal.confirm({
    content: buildPreviewContent([
      `将打回 ${callbackPreview.value.executableCount} 项`,
      callbackPreview.value.wrongStatusCount > 0
        ? `自动排除填报/未初始化 ${callbackPreview.value.wrongStatusCount} 项`
        : '当前记录均可打回',
      callbackPreview.value.noBrsIdCount > 0
        ? `缺少 brsId ${callbackPreview.value.noBrsIdCount} 项`
        : '打回主键识别完整',
    ]),
    title: '确认批量打回',
    onOk: async () => {
      try {
        operationLoading.value.callback = true;
        await batchCallbackReportStatus({
          brsIds: callbackPreview.value.brsIds,
          passOrNotInfo: '批量打回',
        });
        message.success(
          `批量打回完成，共处理 ${callbackPreview.value.executableCount} 项`,
        );
        await loadInstitutionTree({ preserveSelection: true });
      } catch (error: any) {
        message.error(`批量打回失败: ${error.message || '未知错误'}`);
      } finally {
        operationLoading.value.callback = false;
      }
    },
  });
}

async function submitReject() {
  try {
    await rejectFormRef.value?.validate();
    operationLoading.value.reviewNotPass = true;
    await batchReviewReportStatus({
      brsIds: rejectForm.value.brsIds,
      pass: false,
      passOrNotInfo: rejectForm.value.passOrNotInfo,
    });
    rejectDialogVisible.value = false;
    message.success(
      `批量复核不通过完成，共处理 ${rejectForm.value.brsIds.length} 项`,
    );
    await loadInstitutionTree({ preserveSelection: true });
  } catch (error: any) {
    if (!error?.errorFields) {
      message.error(`批量复核不通过失败: ${error.message || '未知错误'}`);
    }
  } finally {
    operationLoading.value.reviewNotPass = false;
  }
}

function handleBatchResultClosed() {
  batchResultVisible.value = false;
  void loadInstitutionTree({ preserveSelection: true });
}

watch(selectedTask, (value) => {
  void handleTaskChange(value);
});

loadTaskOptions();
</script>

<template>
  <Page :auto-content-height="true" class="batch-submit-page">
    <Card class="operation-card" :bordered="false">
      <div class="operation-header">
        <div>
          <Typography.Title :level="4" style="margin: 0">
            <PlayCircleOutlined class="mr-2" />
            批量提交操作
          </Typography.Title>
          <Typography.Text type="secondary" class="mt-1 block">
            先选任务、机构与报表，再根据状态预览决定是否执行提交、复核或打回。
          </Typography.Text>
        </div>
        <div class="operation-state">
          <Tag v-if="detailLoading" color="processing">正在同步复核明细</Tag>
          <Tag v-else-if="detailLoadFailed" color="warning">
            复核/打回预览不可用
          </Tag>
          <Tag v-else color="success">复核明细已同步</Tag>
        </div>
      </div>

      <div class="operation-buttons">
        <Button
          type="primary"
          :icon="h(CheckCircleOutlined)"
          :disabled="!!submitDisabledReason"
          :loading="operationLoading.submit"
          class="submit-btn"
          @click="handleBatchSubmit"
        >
          批量提交
        </Button>

        <Button
          type="primary"
          :icon="h(CheckOutlined)"
          :disabled="!!reviewDisabledReason"
          :loading="operationLoading.review"
          class="review-pass-btn"
          @click="handleBatchReview"
        >
          复核通过
        </Button>

        <Button
          type="default"
          danger
          :icon="h(CloseOutlined)"
          :disabled="!!reviewDisabledReason"
          :loading="operationLoading.reviewNotPass"
          @click="handleBatchReviewNotPass"
        >
          复核不通过
        </Button>

        <Button
          type="default"
          :icon="h(RollbackOutlined)"
          :disabled="!!callbackDisabledReason"
          :loading="operationLoading.callback"
          class="callback-btn"
          @click="handleBatchCallback"
        >
          批量打回
        </Button>
      </div>
    </Card>

    <div class="main-content">
      <Card class="left-panel" :bordered="false">
        <div class="task-selection">
          <Typography.Text strong class="mb-2 block">
            <ReloadOutlined class="mr-1" />
            选择任务实例
          </Typography.Text>
          <Select
            v-model:value="selectedTask"
            allow-clear
            show-search
            style="width: 100%"
            placeholder="请选择任务实例"
            :loading="taskLoading"
            :filter-option="
              (input, option) =>
                String(option?.label || '')
                  .toLowerCase()
                  .includes(input.toLowerCase())
            "
          >
            <Select.Option
              v-for="item in taskOptions"
              :key="`${item.taskTemplateId}_${item.dataDate}`"
              :value="`${item.taskTemplateId}_${item.dataDate}`"
              :label="`${item.taskTemplateName} | ${item.dataDate}`"
            >
              {{ item.taskTemplateName }} | {{ item.dataDate }}
            </Select.Option>
          </Select>
        </div>

        <div class="institution-tree">
          <div class="tree-header">
            <Typography.Text strong>
              <DatabaseOutlined class="mr-1" />
              机构列表
            </Typography.Text>
            <div class="tree-controls">
              <Tooltip title="开启后选择父节点会自动选择所有子节点">
                <Switch
                  v-model:checked="checkStrictly"
                  size="small"
                  checked-children="独立"
                  un-checked-children="关联"
                />
              </Tooltip>
              <Button type="link" size="small" @click="toggleExpandAll">
                {{ isExpandAll ? '收起' : '展开' }}全部
              </Button>
            </div>
          </div>

          <Spin :spinning="treeLoading" class="tree-container">
            <Tree
              v-if="institutionTreeData.length > 0"
              v-model:expanded-keys="expandedKeys"
              checkable
              class="institution-tree-component"
              :check-strictly="checkStrictly"
              :checked-keys="checkedKeys"
              :field-names="{ title: 'label', key: 'id', children: 'children' }"
              :tree-data="treeDataForView"
              @check="handleInstitutionCheck"
            >
              <template #title="{ label, reportCount, statusStatistics }">
                <div class="tree-node-title">
                  <div class="tree-node-main">
                    <span class="node-label">{{ label }}</span>
                    <Tag v-if="reportCount" color="blue">{{ reportCount }}</Tag>
                  </div>
                  <div class="tree-node-tags">
                    <Tag
                      v-for="tag in getNodeSummaryTags(statusStatistics)"
                      :key="tag.key"
                      :color="tag.color"
                    >
                      {{ tag.label }} {{ tag.count }}
                    </Tag>
                  </div>
                </div>
              </template>
            </Tree>
            <Empty
              v-else-if="!treeLoading"
              description="请先选择任务实例"
              :image="Empty.PRESENTED_IMAGE_SIMPLE"
            >
              <template #description>
                <span>
                  <InfoCircleOutlined class="mr-1" />
                  请先选择任务实例
                </span>
              </template>
            </Empty>
          </Spin>
        </div>
      </Card>

      <Card class="middle-panel" :bordered="false">
        <template #title>
          <div class="report-list-header">
            <span>
              <FileTextOutlined class="mr-1" />
              报表列表
            </span>
            <div class="report-list-actions">
              <Tag color="default">
                当前范围 {{ scopedInstitutionNodes.length }} 个机构
              </Tag>
              <Button type="link" size="small" @click="selectAllReports">
                {{
                  allVisibleReportsSelected ? '取消当前筛选' : '选中当前筛选'
                }}
              </Button>
            </div>
          </div>
        </template>

        <div class="report-toolbar">
          <Input
            v-model:value="reportKeyword"
            allow-clear
            placeholder="搜索报表编号或名称"
          />
          <div class="report-filter-tags">
            <Tag
              v-for="filterOption in reportFilterOptions"
              :key="filterOption.key"
              class="report-filter-tag"
              :color="
                reportFilter === filterOption.key ? 'processing' : 'default'
              "
              @click="reportFilter = filterOption.key"
            >
              {{ filterOption.label }}
            </Tag>
          </div>
          <Typography.Text type="secondary" class="report-filter-tip">
            {{
              selectedInstitutionNodes.length > 0
                ? '以下统计已限定在当前勾选机构范围内。'
                : '未选机构时按全部机构统计。'
            }}
          </Typography.Text>
        </div>

        <Spin :spinning="treeLoading" class="report-list">
          <div v-if="visibleReportAggregates.length > 0">
            <div
              v-for="report in visibleReportAggregates"
              :key="report.reportId"
              class="report-item"
              :class="{
                disabled: report.disabled,
                selected: report.selected,
              }"
              @click="
                toggleReportSelection(
                  report.reportId,
                  report.disabled && !report.selected,
                )
              "
            >
              <Checkbox
                :checked="report.selected"
                :disabled="report.disabled && !report.selected"
                @click.stop
                @change="
                  (event) =>
                    setReportSelection(
                      report.reportId,
                      Boolean(event.target.checked),
                    )
                "
              />
              <div class="report-item-main">
                <div class="report-item-title">
                  <Tag color="blue" class="report-id">
                    {{ report.reportId }}
                  </Tag>
                  <span class="report-name">{{ report.reportName }}</span>
                </div>
                <div class="report-item-meta">
                  <Tag color="processing">
                    有状态 {{ report.existingCount }}/{{
                      report.institutionCount
                    }}
                  </Tag>
                  <Tag v-if="report.submitCandidateCount > 0" color="cyan">
                    可提交 {{ report.submitCandidateCount }}
                  </Tag>
                  <Tag v-if="report.reviewReadyCount > 0" color="success">
                    待复核 {{ report.reviewReadyCount }}
                  </Tag>
                  <Tag v-if="report.callbackReadyCount > 0" color="gold">
                    可打回 {{ report.callbackReadyCount }}
                  </Tag>
                  <Tag v-if="report.warningCount > 0" color="warning">
                    预警 {{ report.warningCount }}
                  </Tag>
                  <Tag v-if="report.verifyFailedCount > 0" color="error">
                    校验失败 {{ report.verifyFailedCount }}
                  </Tag>
                  <Tag v-if="report.uninitCount > 0" color="default">
                    未初始化 {{ report.uninitCount }}
                  </Tag>
                </div>
                <Typography.Text
                  v-if="report.disabledReason"
                  type="secondary"
                  class="report-disabled-reason"
                >
                  {{ report.disabledReason }}
                </Typography.Text>
              </div>
            </div>
          </div>
          <Empty
            v-else-if="!treeLoading"
            description="当前筛选下没有报表"
            :image="Empty.PRESENTED_IMAGE_SIMPLE"
          >
            <template #description>
              <span>
                <InfoCircleOutlined class="mr-1" />
                当前筛选下没有报表
              </span>
            </template>
          </Empty>
        </Spin>
      </Card>

      <Card class="right-panel" :bordered="false">
        <template #title>
          <div class="selected-reports-header">
            <span>
              <CheckCircleOutlined class="mr-1" />
              已选范围
            </span>
            <Button
              type="link"
              size="small"
              :icon="h(ClearOutlined)"
              @click="clearSelectedReports"
            >
              清空报表
            </Button>
          </div>
        </template>

        <div class="selection-panel">
          <div class="selection-block">
            <div class="selection-block-title">已选机构</div>
            <div
              v-if="selectedInstitutionNames.length > 0"
              class="selection-tags"
            >
              <Tag
                v-for="name in selectedInstitutionNames.slice(0, 8)"
                :key="name"
                color="default"
              >
                {{ name }}
              </Tag>
              <Typography.Text
                v-if="selectedInstitutionNames.length > 8"
                type="secondary"
              >
                其余 {{ selectedInstitutionNames.length - 8 }} 个已折叠
              </Typography.Text>
            </div>
            <Empty
              v-else
              description="尚未选择机构"
              :image="Empty.PRESENTED_IMAGE_SIMPLE"
            />
          </div>

          <div class="selection-block">
            <div class="selection-block-title">已选报表</div>
            <div
              v-if="selectedReportDetails.length > 0"
              class="selected-reports-list"
            >
              <div
                v-for="report in selectedReportDetails"
                :key="report.reportId"
                class="selected-report-item"
              >
                <div class="report-info">
                  <Tag color="success">{{ report.reportId }}</Tag>
                  <Typography.Text ellipsis class="report-name">
                    {{ report.reportName }}
                  </Typography.Text>
                </div>
                <Button
                  type="text"
                  size="small"
                  :icon="h(CloseOutlined)"
                  danger
                  @click="removeSelectedReport(report.reportId)"
                />
              </div>
            </div>
            <Empty
              v-else
              description="尚未选择报表"
              :image="Empty.PRESENTED_IMAGE_SIMPLE"
            />
          </div>

          <div class="selection-block">
            <div class="selection-block-title">操作前预览</div>

            <div class="preview-section">
              <div class="preview-section-header">
                <span>批量提交</span>
                <Tag color="processing">
                  {{ submitPreview.executableCount }}
                </Tag>
              </div>
              <div class="preview-reasons">
                <Tooltip
                  v-for="reason in submitPreview.reasons"
                  :key="`submit-${reason.label}`"
                  :title="reason.help"
                >
                  <Tag :color="reason.color">
                    {{ reason.label }} {{ reason.count }}
                  </Tag>
                </Tooltip>
              </div>
              <Typography.Text v-if="submitPreview.note" type="secondary">
                {{ submitPreview.note }}
              </Typography.Text>
            </div>

            <div class="preview-section">
              <div class="preview-section-header">
                <span>复核通过 / 不通过</span>
                <Tag color="success">{{ reviewPreview.executableCount }}</Tag>
              </div>
              <div class="preview-reasons">
                <Tooltip
                  v-for="reason in reviewPreview.reasons"
                  :key="`review-${reason.label}`"
                  :title="reason.help"
                >
                  <Tag :color="reason.color">
                    {{ reason.label }} {{ reason.count }}
                  </Tag>
                </Tooltip>
              </div>
              <Typography.Text type="secondary">
                {{
                  reviewDisabledReason ||
                  '符合条件的 brsId 会进入批量复核请求。'
                }}
              </Typography.Text>
            </div>

            <div class="preview-section">
              <div class="preview-section-header">
                <span>批量打回</span>
                <Tag color="gold">{{ callbackPreview.executableCount }}</Tag>
              </div>
              <div class="preview-reasons">
                <Tooltip
                  v-for="reason in callbackPreview.reasons"
                  :key="`callback-${reason.label}`"
                  :title="reason.help"
                >
                  <Tag :color="reason.color">
                    {{ reason.label }} {{ reason.count }}
                  </Tag>
                </Tooltip>
              </div>
              <Typography.Text type="secondary">
                {{
                  callbackDisabledReason || '将自动排除填报中与未初始化条目。'
                }}
              </Typography.Text>
            </div>
          </div>
        </div>
      </Card>
    </div>

    <Card class="status-card" :bordered="false">
      <Row :gutter="24">
        <Col :span="6">
          <div class="status-item">
            <Typography.Text type="secondary">已选机构</Typography.Text>
            <div class="status-value">
              <Tag
                :color="selectedInstitutions.length > 0 ? 'success' : 'default'"
              >
                {{ selectedInstitutions.length }} 个
              </Tag>
            </div>
          </div>
        </Col>
        <Col :span="6">
          <div class="status-item">
            <Typography.Text type="secondary">已选报表</Typography.Text>
            <div class="status-value">
              <Tag :color="selectedReports.length > 0 ? 'success' : 'default'">
                {{ selectedReports.length }} 份
              </Tag>
            </div>
          </div>
        </Col>
        <Col :span="6">
          <div class="status-item">
            <Typography.Text type="secondary">当前范围报表状态</Typography.Text>
            <div class="status-value">
              <Tag color="processing">{{ scopeSummary.totalStatuses }} 项</Tag>
            </div>
          </div>
        </Col>
        <Col :span="6">
          <div class="status-item">
            <Typography.Text type="secondary">待复核 / 预警</Typography.Text>
            <div class="status-value">
              <Tag color="success">{{ scopeSummary.reviewReadyCount }}</Tag>
              <Tag color="warning" class="ml-2">
                {{ scopeSummary.warningCount + scopeSummary.verifyFailedCount }}
              </Tag>
            </div>
          </div>
        </Col>
      </Row>
      <div class="status-footer-text">
        <Tag v-if="baseSelectionReady" color="success">
          <CheckCircleOutlined class="mr-1" />
          已选范围可进入批量操作预览
        </Tag>
        <Tag v-else color="warning">
          <CloseCircleOutlined class="mr-1" />
          请继续补齐任务、机构和报表选择
        </Tag>
      </div>
    </Card>

    <Modal
      v-model:visible="rejectDialogVisible"
      title="请输入复核不通过原因"
      @ok="submitReject"
    >
      <Form ref="rejectFormRef" :model="rejectForm" layout="vertical">
        <Form.Item
          label="不通过原因"
          name="passOrNotInfo"
          :rules="[
            { required: true, message: '请输入不通过原因' },
            { min: 2, max: 200, message: '长度在 2 到 200 个字符' },
          ]"
        >
          <Input.TextArea
            v-model:value="rejectForm.passOrNotInfo"
            show-count
            :maxlength="200"
            placeholder="请输入不通过原因"
            :rows="4"
          />
        </Form.Item>
      </Form>
    </Modal>

    <BatchSubmitResult
      v-model:visible="batchResultVisible"
      :result-data="batchResultData"
      title="批量提交结果"
      @close="handleBatchResultClosed"
      @confirm="handleBatchResultClosed"
    />
  </Page>
</template>

<style scoped>
.batch-submit-page {
  display: flex;
  flex-direction: column;
  gap: 16px;
  padding: 16px;
}

.operation-card,
.left-panel,
.middle-panel,
.right-panel,
.status-card {
  border-radius: 12px;
}

.operation-card :deep(.ant-card-body) {
  padding: 20px 24px;
}

.operation-header {
  display: flex;
  gap: 16px;
  align-items: flex-start;
  justify-content: space-between;
  margin-bottom: 16px;
}

.operation-state {
  display: flex;
  justify-content: flex-end;
  min-width: 200px;
}

.operation-buttons {
  display: flex;
  flex-wrap: wrap;
  gap: 12px;
  margin-bottom: 16px;
}

.submit-btn {
  background-color: #52c41a;
  border-color: #52c41a;
}

.submit-btn:hover {
  background-color: #73d13d !important;
  border-color: #73d13d !important;
}

.review-pass-btn {
  background-color: #1890ff;
}

.callback-btn {
  color: #fff;
  background-color: #faad14;
  border-color: #faad14;
}

.callback-btn:hover {
  color: #fff !important;
  background-color: #ffc53d !important;
  border-color: #ffc53d !important;
}

.main-content {
  display: flex;
  flex: 1;
  gap: 16px;
  min-height: 0;
  overflow: hidden;
}

.left-panel {
  display: flex;
  flex-direction: column;
  width: 360px;
  overflow: hidden;
}

.left-panel :deep(.ant-card-body) {
  display: flex;
  flex-direction: column;
  height: 100%;
  padding: 16px;
}

.task-selection {
  padding-bottom: 16px;
  margin-bottom: 16px;
  border-bottom: 1px solid rgb(15 23 42 / 8%);
}

.institution-tree {
  display: flex;
  flex: 1;
  flex-direction: column;
  min-height: 0;
  overflow: hidden;
}

.tree-header {
  display: flex;
  gap: 12px;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 12px;
}

.tree-controls {
  display: flex;
  gap: 8px;
  align-items: center;
}

.tree-container {
  flex: 1;
  padding: 8px;
  overflow-y: auto;
  border: 1px solid rgb(15 23 42 / 8%);
  border-radius: 8px;
}

.institution-tree-component {
  background: transparent;
}

.tree-node-title {
  display: flex;
  flex-direction: column;
  gap: 6px;
  padding: 2px 0;
}

.tree-node-main {
  display: flex;
  gap: 8px;
  align-items: center;
}

.node-label {
  font-weight: 500;
}

.tree-node-tags {
  display: flex;
  flex-wrap: wrap;
  gap: 4px;
}

.middle-panel {
  display: flex;
  flex: 1;
  flex-direction: column;
  overflow: hidden;
}

.middle-panel :deep(.ant-card-body) {
  display: flex;
  flex: 1;
  flex-direction: column;
  min-height: 0;
  padding: 16px;
}

.report-list-header,
.selected-reports-header {
  display: flex;
  gap: 12px;
  align-items: center;
  justify-content: space-between;
  width: 100%;
}

.report-list-actions {
  display: flex;
  gap: 8px;
  align-items: center;
}

.report-toolbar {
  display: flex;
  flex-direction: column;
  gap: 10px;
  padding-bottom: 16px;
}

.report-filter-tags {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
}

.report-filter-tip {
  line-height: 1.5;
}

.report-list {
  flex: 1;
  min-height: 0;
  overflow-y: auto;
}

.report-item {
  display: flex;
  gap: 12px;
  align-items: flex-start;
  padding: 14px;
  margin-bottom: 10px;
  background: rgb(250 250 250 / 75%);
  border: 1px solid transparent;
  border-radius: 10px;
  transition:
    border-color 0.2s ease,
    background-color 0.2s ease,
    transform 0.2s ease;
}

.report-item:hover {
  background: rgb(24 144 255 / 5%);
  border-color: rgb(24 144 255 / 35%);
  transform: translateY(-1px);
}

.report-item.selected {
  background: rgb(24 144 255 / 10%);
  border-color: #1890ff;
}

.report-item.disabled {
  opacity: 0.68;
}

.report-item.disabled:hover {
  background: rgb(250 250 250 / 75%);
  border-color: transparent;
  transform: none;
}

.report-item-main {
  flex: 1;
  min-width: 0;
}

.report-item-title {
  display: flex;
  gap: 8px;
  align-items: center;
  margin-bottom: 8px;
}

.report-id {
  margin: 0;
}

.report-name {
  font-weight: 600;
}

.report-item-meta {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
}

.report-disabled-reason {
  display: block;
  margin-top: 8px;
}

.right-panel {
  width: 340px;
  overflow: hidden;
}

.right-panel :deep(.ant-card-body) {
  height: calc(100% - 58px);
  padding: 0;
  overflow-y: auto;
}

.selection-panel {
  display: flex;
  flex-direction: column;
  gap: 18px;
  padding: 16px;
}

.selection-block {
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.selection-block-title {
  font-weight: 600;
  color: rgb(15 23 42 / 88%);
}

.selection-tags {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
}

.selected-reports-list {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.selected-report-item {
  display: flex;
  gap: 8px;
  align-items: center;
  justify-content: space-between;
  padding: 8px 10px;
  background: rgb(15 23 42 / 3%);
  border-radius: 8px;
}

.report-info {
  display: flex;
  flex: 1;
  gap: 8px;
  align-items: center;
  min-width: 0;
}

.preview-section {
  padding: 12px;
  background: rgb(250 250 250 / 90%);
  border: 1px solid rgb(15 23 42 / 8%);
  border-radius: 10px;
}

.preview-section + .preview-section {
  margin-top: 10px;
}

.preview-section-header {
  display: flex;
  gap: 8px;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 8px;
  font-weight: 600;
}

.preview-reasons {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
  margin-bottom: 8px;
}

.status-card :deep(.ant-card-body) {
  padding: 20px 24px;
}

.status-item {
  display: flex;
  flex-direction: column;
  gap: 8px;
  align-items: center;
  justify-content: center;
  min-height: 86px;
  padding: 8px;
  background: rgb(250 250 250 / 90%);
  border: 1px solid rgb(15 23 42 / 6%);
  border-radius: 10px;
}

.status-value {
  font-size: 18px;
  font-weight: 600;
}

.status-footer-text {
  margin-top: 16px;
}

.confirm-preview {
  display: flex;
  flex-direction: column;
  gap: 8px;
  line-height: 1.5;
}

.confirm-line {
  color: rgb(15 23 42 / 88%);
}

:global(html.dark) .batch-submit-page .task-selection {
  border-bottom-color: rgb(255 255 255 / 10%);
}

:global(html.dark) .batch-submit-page .tree-container {
  background: rgb(255 255 255 / 2%);
  border-color: rgb(255 255 255 / 10%);
}

:global(html.dark) .batch-submit-page .node-label,
:global(html.dark) .batch-submit-page .report-name,
:global(html.dark) .batch-submit-page .selection-block-title,
:global(html.dark) .batch-submit-page .preview-section-header,
:global(html.dark) .batch-submit-page .confirm-line {
  color: rgb(255 255 255 / 88%);
}

:global(html.dark) .batch-submit-page .report-filter-tip,
:global(html.dark) .batch-submit-page .report-disabled-reason,
:global(html.dark) .batch-submit-page .preview-section .ant-typography,
:global(html.dark) .batch-submit-page .status-item .ant-typography,
:global(html.dark) .batch-submit-page .selected-report-item .ant-typography {
  color: rgb(255 255 255 / 65%) !important;
}

:global(html.dark) .batch-submit-page .report-item {
  background: rgb(255 255 255 / 6%);
  border-color: rgb(255 255 255 / 8%);
}

:global(html.dark) .batch-submit-page .report-item:hover {
  background: rgb(24 144 255 / 12%);
  border-color: rgb(64 150 255 / 45%);
}

:global(html.dark) .batch-submit-page .report-item.selected {
  background: rgb(24 144 255 / 18%);
  border-color: #4096ff;
}

:global(html.dark) .batch-submit-page .report-item.disabled:hover {
  background: rgb(255 255 255 / 6%);
  border-color: rgb(255 255 255 / 8%);
}

:global(html.dark) .batch-submit-page .selected-report-item,
:global(html.dark) .batch-submit-page .preview-section,
:global(html.dark) .batch-submit-page .status-item {
  background: #1f1f1f;
  border-color: #303030;
}

:global(html.dark) .batch-submit-page .selected-report-item {
  box-shadow: inset 0 0 0 1px rgb(255 255 255 / 5%);
}

:global(html.dark) .batch-submit-page .preview-section,
:global(html.dark) .batch-submit-page .status-item {
  box-shadow: inset 0 0 0 1px rgb(255 255 255 / 4%);
}

@media (max-width: 1400px) {
  .right-panel {
    width: 320px;
  }
}

@media (max-width: 1200px) {
  .main-content {
    flex-direction: column;
  }

  .left-panel,
  .middle-panel,
  .right-panel {
    width: 100%;
    max-height: 420px;
  }
}

@media (max-width: 768px) {
  .batch-submit-page {
    padding: 12px;
  }

  .operation-header {
    flex-direction: column;
  }

  .operation-state {
    justify-content: flex-start;
    min-width: auto;
  }

  .report-list-header,
  .selected-reports-header {
    flex-direction: column;
    align-items: flex-start;
  }
}
</style>
