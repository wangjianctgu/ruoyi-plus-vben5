<script setup lang="ts">
import type { EchartsUIType } from '@vben/plugins/echarts';
import type {
  AdvancedCompareAbnormalResult,
  AdvancedCompareColumn,
  AdvancedCompareMemo,
  AdvancedCompareMeta,
  AdvancedCompareRow,
  AdvancedCompareSubBank,
} from '#/api/beehive/dataFill/model';

import { computed, nextTick, onMounted, ref, watch } from 'vue';
import { useRoute } from 'vue-router';

import { Page } from '@vben/common-ui';
import { EchartsUI, useEcharts } from '@vben/plugins/echarts';

import {
  DownloadOutlined,
  PaperClipOutlined,
  ReloadOutlined,
  UploadOutlined,
} from '@ant-design/icons-vue';
import {
  Alert,
  Button,
  Card,
  Empty,
  Input,
  InputNumber,
  message,
  Modal,
  Select,
  Space,
  Table,
  Tag,
  Upload,
} from 'ant-design-vue';

import { useVbenVxeGrid } from '#/adapter/vxe-table';
import {
  deleteAdvancedCompareMemo,
  exportAdvancedCompare,
  getAdvancedCompareAbnormalResults,
  getAdvancedCompareMeta,
  getAdvancedCompareMemos,
  getAdvancedCompareTrend,
  getAdvancedCompareValues,
  saveAdvancedCompareMemo,
} from '#/api/beehive/dataFill';
import { checkLoginBeforeDownload, ossUpload } from '#/api/system/oss';
import { downloadByData } from '#/utils/file/download';
import { getSsIdFromPath } from '#/utils/ssid';

const route = useRoute();

const ssId = String(route.query.ssId || getSsIdFromPath());
const reportId = String(route.query.reportId || '');
const bankId = String(route.query.bankId || '');
const taskTemplateId = String(route.query.taskTemplateId || '');
const dataDate = String(route.query.dataDate || '');

const meta = ref<AdvancedCompareMeta>();
const metaLoading = ref(false);
const valueLoading = ref(false);
const exportLoading = ref(false);

const selectedMetricKeys = ref<string[]>([]);
const selectedSubBankKeys = ref<string[]>([]);
const balanceRange = ref<number>(50);
const rateRange = ref<number>(10);
const unit = ref<number>(0);
const precision = ref<number>(2);

const valueCache = ref<Record<string, Record<string, string>>>({});
const unavailableMap = ref<Record<string, string>>({});
const tableData = ref<Record<string, any>[]>([]);

const trendVisible = ref(false);
const trendLoading = ref(false);
const trendTitle = ref('');
const trendChartRef = ref<EchartsUIType>();
const { renderEcharts, resize } = useEcharts(trendChartRef);

const memoVisible = ref(false);
const memoLoading = ref(false);
const memoSubmitting = ref(false);
const memoText = ref('');
const memoFileList = ref<any[]>([]);
const memoRows = ref<AdvancedCompareMemo[]>([]);
const memoContext = ref<{ colId: string; indexName: string; rowId: string }>();

const abnormalVisible = ref(false);
const abnormalLoading = ref(false);
const abnormalRows = ref<AdvancedCompareAbnormalResult[]>([]);
const abnormalContext = ref<{ indexName: string }>();

const iconKeys = [
  'moreLessIcon',
  'ydPreIcon',
  'ydPreRateIcon',
  'ydYearStarIcon',
  'ydYearStarRateIcon',
  'ydInfoIcon',
  'ydAbnormalIcon',
] as const;

const unitOptions = [
  { label: '元', value: 0 },
  { label: '千', value: 3 },
  { label: '万', value: 4 },
  { label: '百万', value: 6 },
  { label: '亿', value: 8 },
];

const precisionOptions = Array.from({ length: 7 }).map((_, index) => ({
  label: `${index} 位`,
  value: index,
}));

const memoTableColumns = [
  { title: '用户', dataIndex: 'userId', width: 120 },
  { title: '时间', dataIndex: 'createTime', width: 180 },
  { title: '说明', dataIndex: 'theMemo' },
  { title: '附件', dataIndex: 'fileName', width: 220 },
  { title: '操作', key: 'action', width: 140, fixed: 'right' as const },
];

const abnormalTableColumns = [
  { title: '阈值类型', dataIndex: 'thresholdType', width: 120 },
  { title: '比较日期', dataIndex: 'lastDate', width: 120 },
  { title: '上期值', dataIndex: 'lastVal', width: 140 },
  { title: '本期值', dataIndex: 'currentVal', width: 140 },
  { title: '阈值', dataIndex: 'thresholdVal', width: 140 },
  { title: '状态', dataIndex: 'thresholdStatus', width: 120 },
  { title: '分析时间', dataIndex: 'analysisTime', width: 180 },
  { title: '分析说明', dataIndex: 'abnDesc' },
];

const metricOptionList = computed(() =>
  (meta.value?.columns || []).map((item) => ({
    label: item.label,
    value: item.key,
  })),
);

const subBankOptionList = computed(() =>
  (meta.value?.subBanks || []).map((item) => ({
    label: item.bankName,
    value: item.key,
  })),
);

const selectedColumns = computed(() => [
  ...selectedMetricKeys.value,
  ...selectedSubBankKeys.value,
]);

const selectedUnavailableMessages = computed(() =>
  selectedColumns.value
    .map((key) => unavailableMap.value[key])
    .filter((message): message is string => Boolean(message)),
);

const rowMetaMap = computed<Record<string, AdvancedCompareRow>>(() => {
  const result: Record<string, AdvancedCompareRow> = {};
  (meta.value?.rows || []).forEach((item) => {
    result[item.indexId] = item;
  });
  return result;
});

const columnMetaMap = computed<Record<string, AdvancedCompareColumn | AdvancedCompareSubBank>>(() => {
  const result: Record<string, AdvancedCompareColumn | AdvancedCompareSubBank> =
    {};
  (meta.value?.columns || []).forEach((item) => {
    result[item.key] = item;
  });
  (meta.value?.subBanks || []).forEach((item) => {
    result[item.key] = item;
  });
  return result;
});

const storageKey = computed(
  () =>
    `beehive-advanced-compare:${ssId}:${reportId}:${bankId}:${taskTemplateId || '-'}`,
);

const gridOptions: any = {
  columns: [],
  data: [],
  height: 'auto',
  rowConfig: {
    keyField: 'indexId',
    isCurrent: true,
    isHover: true,
  },
  showOverflow: true,
  stripe: true,
  id: 'beehive-advanced-compare-grid',
  toolbarConfig: {
    custom: true,
    refresh: false,
    zoom: true,
  },
};

const gridEvents: any = {
  cellClick: ({ column, row }: any) => {
    const field = String(column.field || '');
    if (!field || field === 'indexId' || field === 'indexName') {
      return;
    }
    handleActionClick(field, row);
  },
};

const [Grid, gridApi] = useVbenVxeGrid({
  showSearchForm: false,
  gridOptions,
  gridEvents,
});

watch(
  () => JSON.stringify(selectedColumns.value),
  async (value, oldValue) => {
    if (!meta.value) {
      return;
    }
    const current = JSON.parse(value) as string[];
    const previous = oldValue ? (JSON.parse(oldValue) as string[]) : [];
    const added = current.filter((item) => !previous.includes(item));
    await ensureColumnsLoaded(added);
    refreshTable();
  },
);

watch(
  () => [unit.value, precision.value],
  () => {
    refreshTable();
  },
);

watch(
  () => [balanceRange.value, rateRange.value],
  async () => {
    if (!meta.value) {
      return;
    }
    const keys = selectedColumns.value.filter((item) =>
      iconKeys.includes(item as (typeof iconKeys)[number]),
    );
    if (keys.length === 0) {
      return;
    }
    keys.forEach((key) => {
      Reflect.deleteProperty(valueCache.value, key);
    });
    await ensureColumnsLoaded(keys);
    refreshTable();
  },
);

watch(
  () => [
    selectedMetricKeys.value,
    selectedSubBankKeys.value,
    balanceRange.value,
    rateRange.value,
    unit.value,
    precision.value,
  ],
  () => {
    persistState();
  },
  { deep: true },
);

onMounted(() => {
  if (!reportId || !bankId || !dataDate) {
    message.error('缺少高级对比必要参数');
    return;
  }
  loadMeta();
});

async function loadMeta() {
  try {
    metaLoading.value = true;
    meta.value = undefined;
    valueCache.value = {};
    unavailableMap.value = {};
    tableData.value = [];
    meta.value = await getAdvancedCompareMeta({
      ssId,
      reportId,
      bankId,
      dataDate,
      taskTemplateId,
    });
    restoreState();
    refreshTable();
    await ensureColumnsLoaded(selectedColumns.value);
    refreshTable();
  } catch (error: any) {
    message.error(error?.message || '加载高级对比元数据失败');
  } finally {
    metaLoading.value = false;
  }
}

function restoreState() {
  let saved: Record<string, any> = {};
  try {
    const raw = window.localStorage.getItem(storageKey.value);
    saved = raw ? JSON.parse(raw) : {};
  } catch {
    window.localStorage.removeItem(storageKey.value);
  }
  const availableMetricKeys = new Set((meta.value?.columns || []).map((item) => item.key));
  const availableSubBankKeys = new Set((meta.value?.subBanks || []).map((item) => item.key));

  selectedMetricKeys.value = Array.isArray(saved.selectedMetricKeys)
    ? saved.selectedMetricKeys.filter((item: string) => availableMetricKeys.has(item))
    : [];
  selectedSubBankKeys.value = Array.isArray(saved.selectedSubBankKeys)
    ? saved.selectedSubBankKeys.filter((item: string) => availableSubBankKeys.has(item))
    : [];

  balanceRange.value = Number(saved.balanceRange ?? meta.value?.balanceRange ?? 50);
  rateRange.value = Number(saved.rateRange ?? meta.value?.rateRange ?? 10);
  unit.value = Number(saved.unit ?? meta.value?.baseUnit ?? 0);
  precision.value = Number(saved.precision ?? 2);
}

function persistState() {
  window.localStorage.setItem(
    storageKey.value,
    JSON.stringify({
      balanceRange: balanceRange.value,
      precision: precision.value,
      rateRange: rateRange.value,
      selectedMetricKeys: selectedMetricKeys.value,
      selectedSubBankKeys: selectedSubBankKeys.value,
      unit: unit.value,
    }),
  );
}

async function ensureColumnsLoaded(columns: string[]) {
  const needLoad = columns.filter((item) => !valueCache.value[item]);
  if (needLoad.length === 0) {
    return;
  }

  try {
    valueLoading.value = true;
    const res = await getAdvancedCompareValues({
      ssId,
      reportId,
      bankId,
      dataDate,
      taskTemplateId,
      columns: needLoad,
      balanceRange: balanceRange.value,
      rateRange: rateRange.value,
    });
    for (const item of res.items || []) {
      if (item.unavailableReason) {
        unavailableMap.value[item.columnKey] = item.unavailableReason;
        message.warning(item.unavailableReason);
        continue;
      }
      delete unavailableMap.value[item.columnKey];
      valueCache.value[item.columnKey] = item.values || {};
    }
  } catch (error: any) {
    message.error(error?.message || '加载高级对比列数据失败');
  } finally {
    valueLoading.value = false;
  }
}

function refreshTable() {
  const rows = (meta.value?.rows || []).map((rowMeta) => {
    const row: Record<string, any> = {
      colId: rowMeta.colId,
      indexId: rowMeta.indexId,
      indexName: rowMeta.indexName,
      rowId: rowMeta.rowId,
    };
    selectedColumns.value.forEach((columnKey) => {
      row[columnKey] = valueCache.value[columnKey]?.[rowMeta.indexId] ?? '';
    });
    return row;
  });
  tableData.value = rows;
  gridApi.setGridOptions({
    columns: buildGridColumns(),
    data: rows,
    loading: metaLoading.value || valueLoading.value,
  });
}

function buildGridColumns() {
  const columns: any[] = [
    {
      field: 'indexId',
      fixed: 'left',
      title: '指标编码',
      width: 180,
    },
    {
      field: 'indexName',
      fixed: 'left',
      minWidth: 280,
      title: '指标名称',
    },
  ];

  selectedColumns.value.forEach((columnKey) => {
    const metaInfo = columnMetaMap.value[columnKey];
    const isBuiltin = 'kind' in (metaInfo || {});
    const kind = isBuiltin ? (metaInfo as AdvancedCompareColumn).kind : 'number';
    columns.push({
      align: kind === 'icon' || kind === 'action' ? 'center' : 'right',
      className:
        kind === 'icon' || kind === 'action'
          ? 'advanced-compare-action-cell'
          : '',
      field: columnKey,
      formatter: ({ row }: any) => formatCell(row, columnKey),
      minWidth: kind === 'icon' || kind === 'action' ? 120 : 150,
      title: getColumnTitle(metaInfo, columnKey),
    });
  });

  return columns;
}

function getColumnTitle(
  metaInfo: AdvancedCompareColumn | AdvancedCompareSubBank | undefined,
  columnKey: string,
) {
  if (!metaInfo) {
    return columnKey;
  }
  if ('label' in metaInfo) {
    return metaInfo.label;
  }
  if ('bankName' in metaInfo) {
    return metaInfo.bankName;
  }
  return columnKey;
}

function formatCell(row: Record<string, any>, columnKey: string) {
  const value = row[columnKey];
  if (value === undefined || value === null || value === '') {
    return '';
  }
  const metaInfo = columnMetaMap.value[columnKey];
  const rowMeta = rowMetaMap.value[row.indexId];
  const isBuiltin = metaInfo && 'kind' in metaInfo;
  const kind = isBuiltin ? (metaInfo as AdvancedCompareColumn).kind : 'number';

  if (kind === 'action') {
    if (columnKey === 'ydInfoIcon') {
      return value === 'exists' ? '查看说明' : '添加说明';
    }
    return '查看明细';
  }

  if (kind === 'icon') {
    if (columnKey === 'moreLessIcon') {
      return value === 'down' ? '减少趋势' : '增加趋势';
    }
    return value === 'normal' ? '阈值正常' : '查看异动';
  }

  if (kind === 'percent') {
    return `${formatNumber(value, precision.value)}%`;
  }

  if (rowMeta?.percentage) {
    return `${formatNumber(Number(value) * 100, precision.value)}%`;
  }

  return formatNumber(applyUnit(value, unit.value), precision.value);
}

function applyUnit(value: number | string, targetUnit: number) {
  const numericValue = Number(value);
  if (!Number.isFinite(numericValue)) {
    return value;
  }
  if (targetUnit <= 0) {
    return numericValue;
  }
  return numericValue / 10 ** targetUnit;
}

function formatNumber(value: number | string, digits: number) {
  const numericValue = Number(value);
  if (!Number.isFinite(numericValue)) {
    return String(value);
  }
  return numericValue.toFixed(digits).replace(/\.?0+$/, '');
}

async function handleActionClick(columnKey: string, row: Record<string, any>) {
  const metaInfo = columnMetaMap.value[columnKey];
  if (!metaInfo || !('kind' in metaInfo)) {
    return;
  }
  if ((metaInfo.kind === 'icon' || metaInfo.kind === 'action') && !row[columnKey]) {
    return;
  }

  if (
    ['moreLessIcon', 'ydPreIcon', 'ydPreRateIcon', 'ydYearStarIcon', 'ydYearStarRateIcon'].includes(
      columnKey,
    )
  ) {
    await openTrend(row, columnKey);
    return;
  }
  if (columnKey === 'ydInfoIcon') {
    await openMemo(row);
    return;
  }
  if (columnKey === 'ydAbnormalIcon') {
    await openAbnormal(row);
  }
}

async function openTrend(row: Record<string, any>, metricKey: string) {
  try {
    trendLoading.value = true;
    trendVisible.value = true;
    trendTitle.value = `${row.indexName} - ${(columnMetaMap.value[metricKey] as AdvancedCompareColumn).label}`;
    const trend = await getAdvancedCompareTrend({
      ssId,
      reportId,
      bankId,
      dataDate,
      taskTemplateId,
      rowId: row.rowId,
      colId: row.colId,
      metricKey,
    });
    await nextTick();
    renderEcharts({
      grid: { bottom: 24, left: 36, right: 24, top: 36 },
      series: [
        {
          data: trend.points.map((item) => Number(item.value || 0)),
          smooth: trend.chartType === 'line',
          type: trend.chartType,
        },
      ],
      tooltip: {
        trigger: 'axis',
      },
      xAxis: {
        data: trend.points.map((item) => item.date),
        type: 'category',
      },
      yAxis: {
        type: 'value',
      },
    });
    resize();
  } catch (error: any) {
    message.error(error?.message || '加载趋势图失败');
  } finally {
    trendLoading.value = false;
  }
}

async function openMemo(row: Record<string, any>) {
  memoContext.value = {
    colId: row.colId,
    indexName: row.indexName,
    rowId: row.rowId,
  };
  memoVisible.value = true;
  memoText.value = '';
  memoFileList.value = [];
  await loadMemos();
}

async function loadMemos() {
  if (!memoContext.value) {
    return;
  }
  try {
    memoLoading.value = true;
    memoRows.value = await getAdvancedCompareMemos({
      ssId,
      reportId,
      bankId,
      dataDate,
      taskTemplateId,
      rowId: memoContext.value.rowId,
      colId: memoContext.value.colId,
      metricKey: 'ydInfoIcon',
    });
  } catch (error: any) {
    message.error(error?.message || '加载异动说明失败');
  } finally {
    memoLoading.value = false;
  }
}

async function submitMemo() {
  if (!memoContext.value) {
    return;
  }
  if (!memoText.value && memoFileList.value.length === 0) {
    message.warning('请输入说明或上传附件');
    return;
  }
  try {
    memoSubmitting.value = true;
    let ossId: number | string | undefined;
    let fileName: string | undefined;
    if (memoFileList.value.length > 0) {
      const file = memoFileList.value[0].originFileObj;
      const uploadRes: any = await ossUpload(file);
      ossId = uploadRes?.data?.ossId;
      fileName = uploadRes?.data?.fileName;
    }
    await saveAdvancedCompareMemo({
      ssId,
      reportId,
      bankId,
      dataDate,
      taskTemplateId,
      rowId: memoContext.value.rowId,
      colId: memoContext.value.colId,
      theMemo: memoText.value,
      ossId,
      fileName,
    });
    message.success('异动说明已保存');
    memoText.value = '';
    memoFileList.value = [];
    delete valueCache.value.ydInfoIcon;
    await ensureColumnsLoaded(selectedColumns.value.includes('ydInfoIcon') ? ['ydInfoIcon'] : []);
    refreshTable();
    await loadMemos();
  } catch (error: any) {
    message.error(error?.message || '保存异动说明失败');
  } finally {
    memoSubmitting.value = false;
  }
}

async function removeMemo(row: any) {
  try {
    await deleteAdvancedCompareMemo({
      subKey: row.subKey,
      theTimeStamp: row.theTimeStamp,
      userId: row.userId,
    });
    message.success('异动说明已删除');
    delete valueCache.value.ydInfoIcon;
    await ensureColumnsLoaded(selectedColumns.value.includes('ydInfoIcon') ? ['ydInfoIcon'] : []);
    refreshTable();
    await loadMemos();
  } catch (error: any) {
    message.error(error?.message || '删除异动说明失败');
  }
}

async function downloadMemoFile(row: any) {
  if (!row.ossId) {
    return;
  }
  await checkLoginBeforeDownload();
  window.open(`/api/resource/oss/download/${row.ossId}`, '_blank', 'noopener,noreferrer');
}

async function openAbnormal(row: Record<string, any>) {
  abnormalContext.value = { indexName: row.indexName };
  abnormalVisible.value = true;
  try {
    abnormalLoading.value = true;
    abnormalRows.value = await getAdvancedCompareAbnormalResults({
      ssId,
      reportId,
      bankId,
      dataDate,
      taskTemplateId,
      rowId: row.rowId,
      colId: row.colId,
      metricKey: 'ydAbnormalIcon',
    });
  } catch (error: any) {
    message.error(error?.message || '加载异动分析失败');
  } finally {
    abnormalLoading.value = false;
  }
}

async function handleExport() {
  try {
    exportLoading.value = true;
    const blob = await exportAdvancedCompare({
      ssId,
      reportId,
      bankId,
      dataDate,
      taskTemplateId,
      columns: selectedColumns.value,
      unit: unit.value,
      precision: precision.value,
      balanceRange: balanceRange.value,
      rateRange: rateRange.value,
    });
    downloadByData(
      blob,
      `高级对比_${meta.value?.reportName || reportId}_${bankId}_${dataDate}.xlsx`,
    );
  } catch (error: any) {
    message.error(error?.message || '导出高级对比失败');
  } finally {
    exportLoading.value = false;
  }
}
</script>

<template>
  <Page auto-content-height content-class="flex flex-col gap-4 advanced-compare-page">
    <Card :loading="metaLoading">
      <template #title>
        <Space wrap>
          <span>高级对比</span>
          <Tag color="blue">{{ meta?.reportName || reportId }}</Tag>
          <Tag color="cyan">{{ meta?.bankName || bankId }}</Tag>
          <Tag>{{ dataDate }}</Tag>
        </Space>
      </template>
      <div class="flex flex-col gap-4">
        <Alert
          type="info"
          show-icon
          message="先选择分析列，再按需打开下级机构列。异动阈值变更后，已选异动列会自动重算。"
        />

        <div class="grid grid-cols-1 gap-4 xl:grid-cols-2">
          <div>
            <div class="mb-2 text-sm font-medium">分析列</div>
            <Select
              v-model:value="selectedMetricKeys"
              mode="multiple"
              :options="metricOptionList"
              :max-tag-count="6"
              placeholder="选择分析列"
              style="width: 100%"
            />
          </div>
          <div>
            <div class="mb-2 text-sm font-medium">一级下级机构列</div>
            <Select
              v-model:value="selectedSubBankKeys"
              mode="multiple"
              :options="subBankOptionList"
              :max-tag-count="6"
              placeholder="选择下级机构列"
              style="width: 100%"
            />
          </div>
        </div>

        <div class="flex flex-wrap items-end gap-3">
          <div>
            <div class="mb-2 text-sm font-medium">额值阈值(万元)</div>
            <InputNumber v-model:value="balanceRange" :min="0" style="width: 140px" />
          </div>
          <div>
            <div class="mb-2 text-sm font-medium">比值阈值(%)</div>
            <InputNumber v-model:value="rateRange" :min="0" style="width: 140px" />
          </div>
          <div>
            <div class="mb-2 text-sm font-medium">显示单位</div>
            <Select v-model:value="unit" :options="unitOptions" style="width: 120px" />
          </div>
          <div>
            <div class="mb-2 text-sm font-medium">显示精度</div>
            <Select v-model:value="precision" :options="precisionOptions" style="width: 120px" />
          </div>
          <div class="ml-auto flex flex-wrap gap-2">
            <Button @click="loadMeta">
              <template #icon><ReloadOutlined /></template>
              刷新
            </Button>
            <Button
              type="primary"
              :loading="exportLoading"
              :disabled="selectedColumns.length === 0"
              @click="handleExport"
            >
              <template #icon><DownloadOutlined /></template>
              导出
            </Button>
          </div>
        </div>

        <div
          v-if="selectedColumns.length === 0"
          class="rounded border border-dashed border-gray-300 py-8"
        >
          <Empty description="尚未选择任何高级对比列" />
        </div>

        <Alert
          v-else-if="selectedUnavailableMessages.length > 0"
          type="warning"
          show-icon
          :message="selectedUnavailableMessages[0]"
          :description="selectedUnavailableMessages.slice(1).join('；') || undefined"
        />
      </div>
    </Card>

    <Grid table-title="高级对比明细" />

    <Modal
      v-model:visible="trendVisible"
      :title="trendTitle"
      width="960px"
      :footer="null"
      destroy-on-close
    >
      <div v-if="trendLoading" class="py-10 text-center text-gray-500">趋势数据加载中...</div>
      <EchartsUI v-else ref="trendChartRef" height="400px" width="100%" />
    </Modal>

    <Modal
      v-model:visible="memoVisible"
      :title="memoContext ? `${memoContext.indexName} - 异动说明` : '异动说明'"
      width="900px"
      destroy-on-close
      :footer="null"
    >
      <div class="flex flex-col gap-4">
        <Table
          :columns="memoTableColumns"
          :data-source="memoRows"
          :loading="memoLoading"
          :pagination="false"
          size="small"
          :scroll="{ y: 260 }"
          :row-key="(record) => `${record.subKey}-${record.theTimeStamp}-${record.userId}`"
        >
          <template #bodyCell="{ column, record }">
            <template v-if="column.key === 'action'">
              <Space>
                <Button
                  v-if="record.ossId"
                  type="link"
                  size="small"
                  @click="downloadMemoFile(record)"
                >
                  下载
                </Button>
                <Button type="link" size="small" danger @click="removeMemo(record)">
                  删除
                </Button>
              </Space>
            </template>
          </template>
        </Table>

        <div class="rounded border bg-gray-50 p-4">
          <div class="mb-2 text-sm font-medium">新增说明</div>
          <Input.TextArea
            v-model:value="memoText"
            :rows="4"
            placeholder="请输入异动说明"
          />
          <div class="mt-3 flex flex-wrap items-center gap-3">
            <Upload
              v-model:file-list="memoFileList"
              :max-count="1"
              :before-upload="() => false"
            >
              <Button>
                <template #icon><UploadOutlined /></template>
                选择附件
              </Button>
            </Upload>
            <Button
              type="primary"
              :loading="memoSubmitting"
              @click="submitMemo"
            >
              <template #icon><PaperClipOutlined /></template>
              保存说明
            </Button>
          </div>
        </div>
      </div>
    </Modal>

    <Modal
      v-model:visible="abnormalVisible"
      :title="abnormalContext ? `${abnormalContext.indexName} - 异动分析` : '异动分析'"
      width="1100px"
      :footer="null"
      destroy-on-close
    >
      <Table
        :columns="abnormalTableColumns"
        :data-source="abnormalRows"
        :loading="abnormalLoading"
        :pagination="false"
        size="small"
        :scroll="{ x: 1000, y: 360 }"
        :row-key="(record, index) => `${record.analysisTime || 'analysis'}-${record.lastDate || 'date'}-${index}`"
      />
    </Modal>
  </Page>
</template>

<style scoped>
:deep(.advanced-compare-action-cell) {
  cursor: pointer;
  color: rgb(22 119 255);
  font-weight: 500;
}
</style>
