<script setup lang="ts">
import type { ReportDesign } from '#/api/beehive/reportDesign/model';

import { computed, onMounted, ref } from 'vue';
import { useRoute, useRouter } from 'vue-router';

import { Page, useVbenModal } from '@vben/common-ui';

import {
  ArrowLeftOutlined,
  CloudUploadOutlined,
  DownloadOutlined,
  DownOutlined,
  EditOutlined,
  EyeOutlined,
  FileTextOutlined,
  HighlightOutlined,
  SendOutlined,
} from '@ant-design/icons-vue';
import {
  Button,
  Card,
  Divider,
  Dropdown,
  Menu,
  MenuItem,
  message,
  Select,
  Spin,
  Tag,
  Tooltip,
} from 'ant-design-vue';

import {
  exportQuick,
  getCalibers,
  getCols,
  getReportInfo,
  getRows,
  renderReport,
  reportRelease,
  uploadQuick,
} from '#/api/beehive/reportDesign';
import { getDictOptions } from '#/utils/dict';

import CaliberSettingsModal from './modals/caliber-settings-modal.vue';
import ReportInfoModal from './modals/report-info-modal.vue';
import RowColSettingsModal from './modals/row-col-settings-modal.vue';

const route = useRoute();
const router = useRouter();

// 报表ID
const reportId = ref(route.query.reportId as string);

// 状态
const loading = ref(false);
const fullscreenLoading = ref(false);
const reportInfo = ref<null | ReportDesign.ReportRecord>(null);
const caliberList = ref<ReportDesign.Caliber[]>([]);
const selectedCaliberId = ref('');
const reportHTML = ref('');

// 行列数据
const allRows = ref<ReportDesign.RowData[]>([]);
const allCols = ref<ReportDesign.ColData[]>([]);

// 选中的单元格
// const selectedCells = ref<Set<string>>(new Set());

// 频度映射
const frequencyOptions = getDictOptions('beehive_report_freqence');
const frequencyMap = computed(() => {
  const map: Record<string, string> = {};
  frequencyOptions.forEach((opt) => {
    map[opt.value as string] = opt.label;
  });
  return map;
});

// Modals
const [ReportInfoModalInstance, reportInfoModalApi] = useVbenModal({
  connectedComponent: ReportInfoModal,
});
const [CaliberSettingsModalInstance, caliberSettingsModalApi] = useVbenModal({
  connectedComponent: CaliberSettingsModal,
});
const [RowColSettingsModalInstance, rowColSettingsModalApi] = useVbenModal({
  connectedComponent: RowColSettingsModal,
});

// 加载报表信息
async function loadReportInfo() {
  if (!reportId.value) return;
  loading.value = true;
  try {
    const data = await getReportInfo(reportId.value);
    reportInfo.value = data;
    document.title = `报表定制 - ${data?.reportName || reportId.value}`;
    await loadCaliberList();
  } catch {
    message.error('加载报表信息失败');
  } finally {
    loading.value = false;
  }
}

// 加载口径列表
async function loadCaliberList() {
  if (!reportId.value) return;
  try {
    const data = await getCalibers(reportId.value);
    caliberList.value = data || [];
    if (caliberList.value.length > 0) {
      selectedCaliberId.value = caliberList.value[0]?.caliberId || '';
      await loadAllRowsAndCols();
      await loadReport(selectedCaliberId.value);
    } else {
      message.warning('暂无口径数据');
    }
  } catch {
    message.error('加载口径列表失败');
  }
}

// 加载报表
async function loadReport(caliberId: string) {
  if (!caliberId) {
    message.warning('请选择有效的口径');
    return;
  }
  loading.value = true;
  try {
    const data = await renderReport(caliberId, 'template');
    reportHTML.value = data || '';
  } catch {
    message.error('加载报表失败');
  } finally {
    loading.value = false;
  }
}

// 加载所有行列数据
async function loadAllRowsAndCols() {
  if (!selectedCaliberId.value) return;
  try {
    const [rowData, colData] = await Promise.all([
      getRows(selectedCaliberId.value, -1),
      getCols(selectedCaliberId.value, -1),
    ]);
    allRows.value = rowData || [];
    allCols.value = colData || [];
  } catch {
    console.error('加载行列数据失败');
  }
}

// 口径变更
async function handleCaliberChange(caliberId: any) {
  if (!caliberId || typeof caliberId !== 'string') return;
  selectedCaliberId.value = caliberId;
  await loadAllRowsAndCols();
  await loadReport(caliberId);
}

// 快速查看
async function handleRenderType(type: string) {
  if (!selectedCaliberId.value) {
    message.warning('请先选择口径');
    return;
  }
  loading.value = true;
  try {
    const data = await renderReport(selectedCaliberId.value, type);
    reportHTML.value = data || '';
    const renderTypeMap: Record<string, string> = {
      template: '模板视图',
      viewFormula: '公式视图',
      getCellStyle: '样式视图',
      viewDeptCell: '授权视图',
    };
    message.success(`${renderTypeMap[type]}加载成功`);
  } catch {
    message.error('加载报表失败');
  } finally {
    loading.value = false;
  }
}

// 快速导出
async function handleExportCommand(type: string) {
  if (!selectedCaliberId.value) {
    message.warning('请先选择口径');
    return;
  }
  try {
    const response = await exportQuick(
      selectedCaliberId.value,
      reportId.value,
      type,
    );
    const blob = new Blob([response as any], {
      type: 'application/vnd.ms-excel',
    });
    const link = document.createElement('a');
    link.href = window.URL.createObjectURL(blob);
    link.download = `${reportId.value}_${type}.xlsx`;
    link.click();
    window.URL.revokeObjectURL(link.href);
    message.success('导出成功');
  } catch {
    message.error('导出失败');
  }
}

// 快速导入
async function handleImportCommand(type: string) {
  if (!selectedCaliberId.value) {
    message.warning('请先选择口径');
    return;
  }
  // 创建文件选择器
  const input = document.createElement('input');
  input.type = 'file';
  input.accept = '.xlsx,.xls';
  input.addEventListener('change', async (e) => {
    const file = (e.target as HTMLInputElement).files?.[0];
    if (!file) return;

    const formData = new FormData();
    formData.append('file', file);

    loading.value = true;
    try {
      await uploadQuick(
        formData,
        selectedCaliberId.value,
        reportId.value,
        type,
      );
      message.success('导入成功');
      await loadReportInfo();
    } catch {
      message.error('导入失败');
    } finally {
      loading.value = false;
    }
  });
  input.click();
}

// 样式定义菜单
function handleStyleCommand(command: string) {
  if (!selectedCaliberId.value) {
    message.warning('请先选择口径');
    return;
  }
  switch (command) {
    case 'cell': {
      message.info('单元格设置功能开发中');
      break;
    }
    case 'col': {
      rowColSettingsModalApi.setData({
        type: 'col',
        caliberId: selectedCaliberId.value,
      });
      rowColSettingsModalApi.open();
      break;
    }
    case 'dept': {
      message.info('部门授权功能开发中');
      break;
    }
    case 'row': {
      rowColSettingsModalApi.setData({
        type: 'row',
        caliberId: selectedCaliberId.value,
      });
      rowColSettingsModalApi.open();
      break;
    }
  }
}

// 打开报表定义弹窗
function openReportInfoModal() {
  reportInfoModalApi.setData({ reportId: reportId.value });
  reportInfoModalApi.open();
}

// 打开口径设置弹窗
function openCaliberSettings() {
  caliberSettingsModalApi.setData({
    caliberId: selectedCaliberId.value,
    reportId: reportId.value,
    caliberList: caliberList.value,
  });
  caliberSettingsModalApi.open();
}

// 发布报表
async function handleRelease() {
  if (!selectedCaliberId.value) {
    message.warning('请先选择口径');
    return;
  }

  fullscreenLoading.value = true;
  try {
    await reportRelease(reportId.value, selectedCaliberId.value);
    message.success('发布成功');
    await loadCaliberList();
  } catch (error: any) {
    message.error(error.message || '发布失败');
  } finally {
    fullscreenLoading.value = false;
  }
}

// 返回列表
function goBack() {
  router.back();
}

// 格式化口径显示
function formatCaliberLabel(caliber: ReportDesign.Caliber) {
  return `${caliber.startDate} ~ ${caliber.endDate}${caliber.htmlTemplate ? '(已生效)' : ''}`;
}

onMounted(() => {
  if (reportId.value) {
    loadReportInfo();
  }
});
</script>

<template>
  <Page :auto-content-height="true">
    <Spin :spinning="fullscreenLoading" tip="发布中...">
      <div class="report-container">
        <!-- 顶部控制栏 -->
        <Card size="small" class="mb-4">
          <div class="flex flex-wrap items-center justify-between gap-4">
            <!-- 左侧信息区 -->
            <div class="flex items-center gap-4">
              <Tag color="blue" v-if="reportInfo">
                {{ reportInfo.reportId }}
              </Tag>
              <Tag color="green" v-if="reportInfo">
                {{
                  frequencyMap[reportInfo.reportFreqence || ''] ||
                  reportInfo.reportFreqence
                }}
              </Tag>
              <Divider type="vertical" />
              <span class="text-gray-500">口径:</span>
              <Select
                v-model:value="selectedCaliberId"
                style="width: 280px"
                placeholder="请选择口径"
                :options="
                  caliberList.map((c) => ({
                    value: c.caliberId,
                    label: formatCaliberLabel(c),
                  }))
                "
                @change="handleCaliberChange"
              />
              <Button type="primary" size="small" @click="openCaliberSettings">
                口径设置
              </Button>
            </div>

            <!-- 右侧操作区 -->
            <div class="flex items-center gap-2">
              <!-- 报表定义 -->
              <Tooltip title="报表定义">
                <Button @click="openReportInfoModal">
                  <template #icon><FileTextOutlined /></template>
                  报表定义
                </Button>
              </Tooltip>

              <!-- 快速导入 -->
              <Dropdown>
                <Button>
                  <template #icon><CloudUploadOutlined /></template>
                  快速导入
                  <DownOutlined />
                </Button>
                <template #overlay>
                  <Menu
                    @click="({ key }) => handleImportCommand(key as string)"
                  >
                    <MenuItem key="template">模板导入</MenuItem>
                    <MenuItem key="style">样式导入</MenuItem>
                    <MenuItem key="formula">公式导入</MenuItem>
                    <MenuItem key="all">全量导入</MenuItem>
                  </Menu>
                </template>
              </Dropdown>

              <!-- 快速导出 -->
              <Dropdown>
                <Button>
                  <template #icon><DownloadOutlined /></template>
                  快速导出
                  <DownOutlined />
                </Button>
                <template #overlay>
                  <Menu
                    @click="({ key }) => handleExportCommand(key as string)"
                  >
                    <MenuItem key="template">模板导出</MenuItem>
                    <MenuItem key="style">样式导出</MenuItem>
                    <MenuItem key="formula">公式导出</MenuItem>
                    <MenuItem key="all">全量导出</MenuItem>
                  </Menu>
                </template>
              </Dropdown>

              <!-- 样式定义 -->
              <Dropdown>
                <Button>
                  <template #icon><HighlightOutlined /></template>
                  样式定义
                  <DownOutlined />
                </Button>
                <template #overlay>
                  <Menu @click="({ key }) => handleStyleCommand(key as string)">
                    <MenuItem key="row">行设置</MenuItem>
                    <MenuItem key="col">列设置</MenuItem>
                    <MenuItem key="cell">单元格设置</MenuItem>
                    <MenuItem key="dept">部门授权</MenuItem>
                  </Menu>
                </template>
              </Dropdown>

              <!-- 公式定义 -->
              <Tooltip title="公式定义">
                <Button @click="message.info('公式定义功能开发中')">
                  <template #icon><EditOutlined /></template>
                  公式定义
                </Button>
              </Tooltip>

              <!-- 快速查看 -->
              <Dropdown>
                <Button>
                  <template #icon><EyeOutlined /></template>
                  快速查看
                  <DownOutlined />
                </Button>
                <template #overlay>
                  <Menu @click="({ key }) => handleRenderType(key as string)">
                    <MenuItem key="template">模板视图</MenuItem>
                    <MenuItem key="viewFormula">公式视图</MenuItem>
                    <MenuItem key="getCellStyle">样式视图</MenuItem>
                    <MenuItem key="viewDeptCell">授权视图</MenuItem>
                  </Menu>
                </template>
              </Dropdown>

              <!-- 发布 -->
              <Tooltip title="发布报表">
                <Button type="primary" danger @click="handleRelease">
                  <template #icon><SendOutlined /></template>
                  发布
                </Button>
              </Tooltip>
            </div>
          </div>
        </Card>

        <!-- 报表内容 -->
        <Card class="report-content">
          <Spin :spinning="loading" tip="加载中...">
            <div
              v-if="reportHTML"
              class="report-html-container overflow-auto"
              style="min-height: 500px"
              v-html="reportHTML"
            ></div>
            <div
              v-else
              class="flex items-center justify-center"
              style="min-height: 500px"
            >
              <span class="text-gray-400">暂无报表数据</span>
            </div>
          </Spin>
        </Card>

        <!-- 底部操作栏 -->
        <div class="mt-4 flex justify-start">
          <Button type="primary" @click="goBack">
            <template #icon><ArrowLeftOutlined /></template>
            返回列表
          </Button>
        </div>
      </div>
    </Spin>

    <!-- 报表定义弹窗 -->
    <ReportInfoModalInstance @save-success="loadReportInfo" />

    <!-- 口径设置弹窗 -->
    <CaliberSettingsModalInstance @save-success="loadCaliberList" />

    <!-- 行列设置弹窗 -->
    <RowColSettingsModalInstance
      @save-success="loadReport(selectedCaliberId)"
    />
  </Page>
</template>

<style scoped>
.report-container {
  padding: 16px;
}

.report-html-container :deep(table) {
  width: 100%;
  border-collapse: collapse;
}

.report-html-container :deep(td),
.report-html-container :deep(th) {
  padding: 4px 8px;
  text-align: center;
  border: 1px solid #d9d9d9;
}

.report-html-container :deep(th) {
  font-weight: 500;
  background-color: #fafafa;
}

.report-html-container :deep(input) {
  width: 100%;
  text-align: right;
  outline: none;
  background: transparent;
  border: none;
}

.report-html-container :deep(input:focus) {
  background-color: #e6f4ff;
}

.report-html-container :deep(.selected-cell) {
  background-color: #bae0ff !important;
}
</style>
