<script setup lang="ts">
import type { RequestResponse } from '@vben/request';

import type { SummaryRela } from '#/api/system/summaryRela/model';

import { onBeforeUnmount, onMounted, ref } from 'vue';
import { useRouter } from 'vue-router';

import { Page } from '@vben/common-ui';

import {
  ArrowDownOutlined,
  CheckOutlined,
  SearchOutlined,
  SyncOutlined,
} from '@ant-design/icons-vue';
import {
  Button,
  Card,
  Cascader,
  DatePicker,
  Dropdown,
  Empty,
  Form,
  Menu,
  message,
  notification,
  Select,
} from 'ant-design-vue';

import {
  exportIntegratedReport,
  lookVerifyReportData,
  queryReportFill,
} from '#/api/beehive/dataFill';
import { listReportAll } from '#/api/beehive/reportDesign';
import { dictDataInfo } from '#/api/system/dict/dict-data';
import { summaryRelaListByTypeId } from '#/api/system/summaryRela';
import { listAllSummaryType } from '#/api/system/summaryType';
import ReportDisplay from '#/components/beehive/ReportDisplay/index.vue';
import { downloadByData } from '#/utils/file/download';
import { getSsIdFromPath } from '#/utils/ssid';

import VerifyCellDetailModal from '../../dataFill/components/VerifyCellDetailModal.vue';

interface CascaderOption {
  children?: CascaderOption[];
  disabled?: boolean;
  isLeaf?: boolean;
  label: string;
  loading?: boolean;
  value: string;
}

interface QueryResultContext {
  bankId: string;
  dataDate: string;
  reportFreqence: string;
  reportId: string;
}

const ssId = ref(getSsIdFromPath());
const router = useRouter();
const loading = ref(false);
const exportLoading = ref(false);
const buttonLoading = ref({
  verify: false,
});
const hasQueried = ref(false);
const queryResult = ref<null | string>(null);
const queryResultContext = ref<null | QueryResultContext>(null);
const reportDisplayRef = ref();
const reportContainer = ref<HTMLElement | null>(null);
const verifyResults = ref<any>(null);
const verifyHighlighted = ref<HTMLElement[]>([]);
const cellDetailVisible = ref(false);
const cellDetailId = ref('');
const cellDetailData = ref<any>(null);

const queryParams = ref({
  frequenceReport: [] as string[],
  summaryBank: [] as string[],
  dataDate: new Date().toISOString().split('T')[0],
  statisTerms: 'DATEDATA',
});

const frequenceOptions = ref<CascaderOption[]>([]);
const summaryOptions = ref<CascaderOption[]>([]);

const statisTermsOptions = [
  { label: '本期值', value: 'DATEDATA' },
  { label: '比上期(比)', value: 'S1B' },
  { label: '比上期(差)', value: 'S1C' },
  { label: '比同期(比)', value: 'T1B' },
  { label: '比同期(差)', value: 'T1C' },
  { label: '比年初(比)', value: 'C1B' },
  { label: '比年初(差)', value: 'C1C' },
];

async function loadFrequenceReportOptions() {
  try {
    const res = await dictDataInfo('beehive_report_freqence');
    frequenceOptions.value = res.map((d: any) => ({
      label: d.dictLabel,
      value: d.dictValue,
      isLeaf: false,
    }));
  } catch (error) {
    console.error('加载频度字典失败', error);
  }
}

async function loadSummaryBankOptions() {
  try {
    const res = await listAllSummaryType();
    const filtered = (res || []).filter(
      (item) => item.ssId?.toUpperCase() === ssId.value.toUpperCase(),
    );
    summaryOptions.value = filtered.map((item) => ({
      label: item.summaryTypeName,
      value: item.summaryTypeId,
      isLeaf: false,
    }));
  } catch (error) {
    console.error('加载汇总关系失败', error);
    message.error('加载汇总关系失败');
  }
}

async function handleLoadReports(selectedOptions: CascaderOption[]) {
  const targetOption = selectedOptions[selectedOptions.length - 1];
  targetOption.loading = true;

  // Level 1: Frequency -> Load Reports
  try {
    const res = await listReportAll({
      reportFreqence: targetOption.value,
      ssId: ssId.value,
    });
    targetOption.loading = false;
    targetOption.children =
      !res || res.length === 0
        ? [
            {
              label: '该频度下暂无可用报表',
              value: 'no-reports',
              isLeaf: true,
              disabled: true,
            },
          ]
        : res.map((r: any) => ({
            label: `${r.reportId} - ${r.reportName}`,
            value: r.reportId,
            isLeaf: true,
          }));
    frequenceOptions.value = [...frequenceOptions.value];
  } catch (error) {
    console.error('加载报表列表失败', error);
    targetOption.loading = false;
    targetOption.children = [
      {
        label: '加载失败，请重试',
        value: 'error',
        isLeaf: true,
        disabled: true,
      },
    ];
    frequenceOptions.value = [...frequenceOptions.value];
  }
}

function formatInstLabel(instId: string, instName?: string) {
  return instName ? `[${instId}] ${instName}` : `[${instId}]`;
}

function normalizeInstId(instId?: string) {
  return instId?.trim().toUpperCase() || '';
}

function normalizeInstName(instName?: string) {
  return instName?.trim() || undefined;
}

function buildSummaryBankTree(relations: SummaryRela[]): CascaderOption[] {
  const nodeMap = new Map<
    string,
    {
      children: string[];
      hasName: boolean;
      label: string;
    }
  >();
  const childIds = new Set<string>();
  const orderedIds: string[] = [];

  const ensureNode = (instId: string, instName?: string) => {
    if (!instId) {
      return;
    }
    if (!nodeMap.has(instId)) {
      nodeMap.set(instId, {
        children: [],
        hasName: !!instName,
        label: formatInstLabel(instId, instName),
      });
      orderedIds.push(instId);
      return;
    }
    if (instName) {
      nodeMap.get(instId)!.hasName = true;
      nodeMap.get(instId)!.label = formatInstLabel(instId, instName);
    }
  };

  relations.forEach((item) => {
    const superiorInstId = normalizeInstId(item.superiorInstId);
    const subordinateInstId = normalizeInstId(item.subordinateInstId);
    const superiorInstName = normalizeInstName(item.superiorInstName);
    const subordinateInstName = normalizeInstName(item.subordinateInstName);

    ensureNode(superiorInstId, superiorInstName);
    ensureNode(subordinateInstId, subordinateInstName);
    childIds.add(subordinateInstId);

    const parentNode = nodeMap.get(superiorInstId);
    if (
      parentNode &&
      subordinateInstId &&
      !parentNode.children.includes(subordinateInstId)
    ) {
      parentNode.children.push(subordinateInstId);
    }
  });

  const buildTree = (
    instIds: string[],
    pathVisited: Set<string> = new Set(),
  ): CascaderOption[] => {
    return instIds.flatMap((instId) => {
      if (!instId || pathVisited.has(instId) || !nodeMap.has(instId)) {
        return [];
      }

      const currentNode = nodeMap.get(instId)!;
      const nextPathVisited = new Set(pathVisited);
      nextPathVisited.add(instId);
      const children = buildTree(currentNode.children, nextPathVisited);

      if (!currentNode.hasName) {
        return children;
      }

      return [
        {
          label: currentNode.label,
          value: instId,
          isLeaf: children.length === 0,
          ...(children.length > 0 ? { children } : {}),
        },
      ];
    });
  };

  const rootIds = orderedIds.filter((instId) => !childIds.has(instId));

  return buildTree(rootIds.length > 0 ? rootIds : orderedIds);
}

async function handleLoadBanks(selectedOptions: CascaderOption[]) {
  const targetOption = selectedOptions[selectedOptions.length - 1];
  if (targetOption.children?.length) {
    return;
  }
  targetOption.loading = true;

  // Level 1: SummaryType -> Load Banks
  try {
    const res = await summaryRelaListByTypeId(targetOption.value);
    targetOption.loading = false;
    const banks = buildSummaryBankTree(res || []);
    targetOption.children =
      banks.length === 0
        ? [
            {
              label: '该汇总关系下暂无可用机构',
              value: 'no-banks',
              isLeaf: true,
              disabled: true,
            },
          ]
        : banks;
    summaryOptions.value = [...summaryOptions.value];
  } catch (error) {
    console.error('加载机构列表失败', error);
    targetOption.loading = false;
    targetOption.children = [
      {
        label: '加载失败，请重试',
        value: 'error',
        isLeaf: true,
        disabled: true,
      },
    ];
    summaryOptions.value = [...summaryOptions.value];
  }
}

function getSelectedReportId() {
  return queryParams.value.frequenceReport.at(-1) || '';
}

function getSelectedBankId() {
  return queryParams.value.summaryBank.at(-1) || '';
}

function decodeDownloadFilename(filename: string) {
  try {
    return decodeURIComponent(filename.replaceAll('+', '%20'));
  } catch {
    return filename;
  }
}

function getFilenameFromContentDisposition(header?: string | string[]) {
  if (!header) {
    return '';
  }

  const headerValue = Array.isArray(header) ? header.join(';') : header;
  const matched = headerValue.match(/filename\*?=(?:utf-8''|"?)([^";]+)/i);
  if (matched?.[1]) {
    return decodeDownloadFilename(matched[1].trim().replaceAll('"', ''));
  }

  const fallbackMatched = headerValue.match(
    /filename\s*=\s*(?:"([^"]*)"|([^;]*))/i,
  );
  const fallbackFilename = fallbackMatched?.[1] ?? fallbackMatched?.[2];
  return fallbackFilename
    ? decodeDownloadFilename(fallbackFilename.trim())
    : '';
}

function getContainer(): HTMLElement | null {
  return reportDisplayRef.value?.getReportContainer() || reportContainer.value;
}

function handleReportInitialized(container: HTMLElement) {
  reportContainer.value = container;
}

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

  const inputSelector = `tr[id="${rowId}"] input[cid="${colId}"]`;
  const input = container.querySelector(inputSelector);
  if (input) return input.closest('td') as HTMLElement;

  if (info?.row && info?.col) {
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

  let cell = container.querySelector(
    `tr[id="${rowId}"] td[c="${colId}"]`,
  ) as HTMLElement | null;
  if (cell) return cell;

  const colNumber = getColumnNumber(colId);
  if (colNumber && colNumber !== colId) {
    cell = container.querySelector(
      `tr[id="${rowId}"] td[c="${colNumber}"]`,
    ) as HTMLElement | null;
    if (cell) return cell;
  }

  return null;
}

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
      cell.style.position = '';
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

function resetVerifyState() {
  clearVerifyHighlights();
  verifyResults.value = null;
  cellDetailVisible.value = false;
  cellDetailId.value = '';
  cellDetailData.value = null;
}

function highlightVerifyCells(cellStyles: Record<string, any>) {
  const container = getContainer();
  if (!container || !cellStyles) return;

  Object.keys(cellStyles).forEach((key) => {
    const cell = findCell(container, key, cellStyles[key]);
    if (cell) {
      cell.classList.add('cell-warning');
      verifyHighlighted.value.push(cell);
    }
  });
}

const VERIFY_COLOR_MAP: Record<string, { bg: string; border: string }> = {
  red: { bg: 'rgba(245, 108, 108, 0.25)', border: '2px solid #f56c6c' },
  yellow: { bg: 'rgba(230, 162, 60, 0.25)', border: '2px solid #e6a23c' },
  green: { bg: 'rgba(103, 194, 58, 0.25)', border: '2px solid #67c23a' },
  blue: { bg: 'rgba(64, 158, 255, 0.25)', border: '2px solid #409eff' },
};

function applyCellColorStyles(resultL: Record<string, any>) {
  clearVerifyHighlights();

  const container = getContainer();
  if (!container || !resultL) return;

  Object.keys(resultL).forEach((cellId) => {
    const cellData = resultL[cellId];
    if (!cellData?.cls) return;

    const cell = findCell(container, cellId, cellData);
    if (!cell) return;

    cell.classList.remove(
      'cell-red',
      'cell-yellow',
      'cell-green',
      'cell-blue',
      'cell-warning',
    );
    cell.classList.add(`cell-${cellData.cls}`);

    const colorStyle = VERIFY_COLOR_MAP[cellData.cls];
    if (colorStyle) {
      cell.style.backgroundColor = colorStyle.bg;
      cell.style.border = colorStyle.border;
      cell.style.position = 'relative';
    }

    cell.style.cursor = 'pointer';
    cell.title = '点击查看校验详情';

    const handler = (event: Event) => {
      event.preventDefault();
      event.stopPropagation();
      handleVerifyCellClick(cellId, cellData);
    };
    // @ts-ignore
    cell.__verify_click_handler__ = handler;
    cell.addEventListener('click', handler);
    verifyHighlighted.value.push(cell);
  });
}

function handleVerifyCellClick(cellId: string, cellData: any) {
  cellDetailId.value = cellId;
  cellDetailData.value = cellData;
  cellDetailVisible.value = true;
}

function showVerifyMessages(results: any) {
  const { totalVerifyMsg, verifyMsg } = results || {};

  if (verifyMsg) {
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
}

async function handleQuery() {
  const selectedReportId = getSelectedReportId();
  const selectedBankId = getSelectedBankId();

  if (queryParams.value.frequenceReport.length !== 2) {
    message.warning('请选择频度和报表');
    return;
  }
  if (queryParams.value.summaryBank.length < 2 || !selectedBankId) {
    message.warning('请选择汇总关系和机构');
    return;
  }
  if (!queryParams.value.dataDate) {
    message.warning('请选择数据日期');
    return;
  }

  try {
    loading.value = true;
    hasQueried.value = true;
    resetVerifyState();
    const res = await queryReportFill({
      ssId: ssId.value,
      reportId: selectedReportId,
      reportFreqence: queryParams.value.frequenceReport[0],
      bankId: selectedBankId,
      dataDate: queryParams.value.dataDate,
      statisTerms: queryParams.value.statisTerms,
    });
    queryResult.value = res || '';
    queryResultContext.value = {
      bankId: selectedBankId,
      dataDate: queryParams.value.dataDate,
      reportFreqence: queryParams.value.frequenceReport[0] || '',
      reportId: selectedReportId,
    };
  } catch (error) {
    console.error(error);
    message.error('查询失败');
    queryResult.value = null;
    queryResultContext.value = null;
  } finally {
    loading.value = false;
  }
}

function handleAdvancedCompare() {
  if (!queryResultContext.value) {
    message.warning('请先完成查询');
    return;
  }

  const { href } = router.resolve({
    path: '/beehive/dataFill/advancedCompare',
    query: {
      bankId: queryResultContext.value.bankId,
      dataDate: queryResultContext.value.dataDate,
      reportId: queryResultContext.value.reportId,
      ssId: ssId.value,
    },
  });
  window.open(href, '_blank', 'noopener,noreferrer');
}

function resetQuery() {
  resetVerifyState();
  queryParams.value = {
    frequenceReport: [],
    summaryBank: [],
    dataDate: new Date().toISOString().split('T')[0],
    statisTerms: 'DATEDATA',
  };
  queryResult.value = null;
  queryResultContext.value = null;
  hasQueried.value = false;
}

async function handleVerify() {
  if (!queryResultContext.value) {
    message.warning('请先完成查询');
    return;
  }

  try {
    buttonLoading.value.verify = true;

    const res = await lookVerifyReportData({
      ssId: ssId.value,
      reportId: queryResultContext.value.reportId,
      bankId: queryResultContext.value.bankId,
      dataDate: queryResultContext.value.dataDate,
      operId: 'verify',
    });

    verifyResults.value = res;
    clearVerifyHighlights();

    if (res?.resultL && Object.keys(res.resultL).length > 0) {
      applyCellColorStyles(res.resultL);
    } else if (res?.cellStyles && Object.keys(res.cellStyles).length > 0) {
      highlightVerifyCells(res.cellStyles);
    }

    showVerifyMessages(res);
  } catch (error: any) {
    const errMsg = error?.message || '未知错误';
    if (errMsg.length <= 100) {
      message.error(`校验失败: ${errMsg}`);
    }
  } finally {
    buttonLoading.value.verify = false;
  }
}

async function handleExport(command: string) {
  if (!queryResultContext.value) {
    message.warning('请先完成查询');
    return;
  }

  let includeStatistics: boolean | undefined;
  if (command === 'stats') {
    includeStatistics = true;
  } else if (command === 'report') {
    includeStatistics = false;
  }
  if (includeStatistics === undefined) {
    message.warning('暂不支持该导出类型');
    return;
  }

  try {
    exportLoading.value = true;
    const response = await exportIntegratedReport({
      ssId: ssId.value,
      reportId: queryResultContext.value.reportId,
      dataDate: queryResultContext.value.dataDate,
      bankId: queryResultContext.value.bankId,
      includeStatistics,
    });

    const nativeResponse = response as RequestResponse<Blob>;
    const contentType = nativeResponse.headers?.['content-type'];
    const contentTypeValue = Array.isArray(contentType)
      ? contentType.join(';')
      : contentType;

    if (contentTypeValue?.includes('application/json')) {
      const result = JSON.parse(await nativeResponse.data.text());
      throw new Error(result?.msg || '导出失败');
    }

    const filename =
      getFilenameFromContentDisposition(
        nativeResponse.headers?.['content-disposition'],
      ) ||
      `${queryResultContext.value.reportId}_${queryResultContext.value.dataDate}_${queryResultContext.value.bankId}${includeStatistics ? '_统计' : ''}.xlsx`;

    downloadByData(nativeResponse.data, filename);
    message.success('导出成功');
  } catch (error: any) {
    if (error?.response?.data instanceof Blob) {
      try {
        const result = JSON.parse(await error.response.data.text());
        message.error(result?.msg || '导出失败');
        return;
      } catch {
        // ignore parse errors and fall through to generic message
      }
    }
    message.error(error?.message || '导出失败');
  } finally {
    exportLoading.value = false;
  }
}

onMounted(() => {
  loadFrequenceReportOptions();
  loadSummaryBankOptions();
});

onBeforeUnmount(() => {
  clearVerifyHighlights();
});
</script>

<template>
  <Page auto-content-height>
    <div class="page-container">
      <Card class="query-card shadow-sm">
        <Form layout="inline" class="gap-y-4">
          <Form.Item label="频度报表">
            <Cascader
              v-model:value="queryParams.frequenceReport"
              :options="frequenceOptions"
              :load-data="handleLoadReports"
              placeholder="请选择频度和报表"
              style="width: 300px"
              expand-trigger="hover"
            />
          </Form.Item>
          <Form.Item label="汇总机构">
            <Cascader
              v-model:value="queryParams.summaryBank"
              :options="summaryOptions"
              :load-data="handleLoadBanks"
              change-on-select
              placeholder="请选择汇总关系和机构"
              style="width: 300px"
              expand-trigger="hover"
            />
          </Form.Item>
          <Form.Item label="数据日期">
            <DatePicker
              v-model:value="queryParams.dataDate"
              value-format="YYYY-MM-DD"
              style="width: 150px"
            />
          </Form.Item>
          <Form.Item label="统计项">
            <Select
              v-model:value="queryParams.statisTerms"
              style="width: 150px"
              :options="statisTermsOptions"
            />
          </Form.Item>
          <Form.Item>
            <div class="flex gap-2">
              <Button type="primary" @click="handleQuery" :loading="loading">
                <template #icon><SearchOutlined /></template>
                查询
              </Button>
              <Button @click="resetQuery">
                <template #icon><SyncOutlined /></template>
                重置
              </Button>
            </div>
          </Form.Item>
        </Form>
      </Card>

      <!-- 结果展示 -->
      <Card v-if="queryResult" class="report-result-card shadow-sm">
        <template #title>
          <div class="flex w-full items-center justify-between gap-4">
            <span>查询结果</span>
            <Button
              type="dashed"
              class="!border-yellow-600 !text-yellow-600"
              @click="handleAdvancedCompare"
            >
              <template #icon><SyncOutlined /></template>
              高级对比
            </Button>
          </div>
        </template>

        <div class="report-display-wrapper">
          <ReportDisplay
            ref="reportDisplayRef"
            :report-html="queryResult"
            :loading="loading"
            :show-toolbar="true"
            :enable-zoom="true"
            :enable-resize="true"
            @report-initialized="handleReportInitialized"
          >
            <template #toolbar-right>
              <Dropdown>
                <Button
                  size="small"
                  type="text"
                  class="toolbar-btn"
                  :loading="exportLoading"
                >
                  导出 <ArrowDownOutlined />
                </Button>
                <template #overlay>
                  <Menu>
                    <Menu.Item @click="handleExport('stats')">
                      导出报表及统计项
                    </Menu.Item>
                    <Menu.Item @click="handleExport('report')">
                      导出报表
                    </Menu.Item>
                  </Menu>
                </template>
              </Dropdown>
              <Button
                size="small"
                type="text"
                class="toolbar-btn"
                :loading="buttonLoading.verify"
                @click="handleVerify"
              >
                <template #icon><CheckOutlined /></template>
                校验
              </Button>
              <Button size="small" type="text" class="toolbar-btn">
                <template #icon><SearchOutlined /></template>
                数据追溯
              </Button>
            </template>
          </ReportDisplay>
        </div>
      </Card>

      <Card
        v-else-if="!hasQueried"
        class="result-placeholder-card py-20 text-center shadow-sm"
      >
        <Empty description="请选择查询条件进行报表数据查询">
          <template #image>
            <SearchOutlined style="font-size: 64px; color: #bfbfbf" />
          </template>
        </Empty>
      </Card>

      <Card v-else class="result-placeholder-card py-20 shadow-sm">
        <Empty description="暂无查询结果" />
      </Card>

      <VerifyCellDetailModal
        v-model:visible="cellDetailVisible"
        :cell-id="cellDetailId"
        :cell-data="cellDetailData"
      />
    </div>
  </Page>
</template>

<style scoped>
/* 页面容器 - 使用 flex 布局铺满整个页面 */
.page-container {
  display: flex;
  flex-direction: column;
  gap: 16px;
  height: 100%;
  padding: 16px;
}

/* 查询卡片 - 自适应高度 */
.query-card {
  flex-shrink: 0;
}

/* 查询结果 Card - 占据剩余空间 */
.report-result-card,
.result-placeholder-card {
  display: flex;
  flex: 1;
  flex-direction: column;
  min-height: 0; /* 重要：允许 flex 子元素缩小 */
  overflow: hidden;
}

/* 确保 Card 内容区域也使用 flex 布局 */
.report-result-card :deep(.ant-card-body),
.result-placeholder-card :deep(.ant-card-body) {
  display: flex;
  flex: 1;
  flex-direction: column;
  padding: 0;
  overflow: hidden;
}

/* 占位符卡片的内容居中 */
.result-placeholder-card :deep(.ant-card-body) {
  align-items: center;
  justify-content: center;
  padding: 20px;
}

/* 报表显示容器 - 填充剩余空间并可滚动 */
.report-display-wrapper {
  flex: 1;
  min-height: 0; /* 重要：允许 flex 子元素缩小 */
  overflow: auto;
}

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
  color: #fff;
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
  color: #fff;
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
  color: #fff;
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
  color: #fff;
  border-radius: 50%;
  font-size: 9px;
  line-height: 14px;
  text-align: center;
  font-style: italic;
  font-weight: bold;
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
