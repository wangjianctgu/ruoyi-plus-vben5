<script setup lang="ts">
import type { TaskInstanceVo } from '#/api/beehive/dataFill/model';

import { computed, ref, watch } from 'vue';
import { useRouter } from 'vue-router';

import { Page } from '@vben/common-ui';

import {
  BellOutlined,
  CaretRightOutlined,
  InfoCircleOutlined,
  SearchOutlined,
  SyncOutlined,
} from '@ant-design/icons-vue';
import {
  Button,
  Card,
  Col,
  Empty,
  Form,
  message,
  Modal,
  Row,
  Select,
  Space,
  Spin,
} from 'ant-design-vue';

import { getReportStatusTree, listForCombo } from '#/api/beehive/dataFill';
import { renderDict } from '#/utils/render';
import { getSsIdFromPath } from '#/utils/ssid';

const router = useRouter();
const ssId = ref(getSsIdFromPath());
const loading = ref(false);

const taskInstanceOptions = ref<TaskInstanceVo[]>([]);
const selectedTaskInstance = ref<string | undefined>(undefined);
const treeData = ref<any[]>([]);
const reportColumns = ref<any[]>([]);
const statisticsData = ref<any>(null);
const updateTime = ref('');

// Flattened data for custom table rendering
const flattenedData = ref<any[]>([]);

const visibleData = computed(() => {
  return flattenedData.value.filter((item) => item.visible);
});

async function loadTaskInstances() {
  try {
    const res = await listForCombo(ssId.value);
    taskInstanceOptions.value = res || [];
  } catch {
    message.error('获取任务实例失败');
  }
}

async function handleQuery() {
  if (!selectedTaskInstance.value) {
    message.warning('请选择任务实例');
    return;
  }

  const task = taskInstanceOptions.value.find(
    (t) => `${t.taskTemplateId}_${t.dataDate}` === selectedTaskInstance.value,
  );
  if (!task) return;

  try {
    loading.value = true;
    const res = await getReportStatusTree({
      taskTemplateId: task.taskTemplateId,
      dataDate: task.dataDate,
    });
    treeData.value = res || [];
    processTableData();
    calculateStatistics();
    updateTime.value = new Date().toLocaleString();
  } catch (error) {
    console.error(error);
    message.error('查询失败');
  } finally {
    loading.value = false;
  }
}

function resetQuery() {
  selectedTaskInstance.value = undefined;
  treeData.value = [];
  flattenedData.value = [];
  reportColumns.value = [];
  statisticsData.value = null;
  updateTime.value = '';
}

function processTableData() {
  collectReportColumns();
  flattenTreeData();
}

function collectReportColumns() {
  const reportMap = new Map();

  const collectReports = (nodes: any[]) => {
    nodes.forEach((node) => {
      if (node.reportStatusMap) {
        Object.keys(node.reportStatusMap).forEach((reportId) => {
          const report = node.reportStatusMap[reportId];
          if (!reportMap.has(reportId)) {
            reportMap.set(reportId, {
              reportId,
              reportName: report.reportName || reportId,
            });
          }
        });
      }
      if (node.children && node.children.length > 0) {
        collectReports(node.children);
      }
    });
  };

  collectReports(treeData.value);
  reportColumns.value = [...reportMap.values()].toSorted((a: any, b: any) =>
    a.reportId.localeCompare(b.reportId),
  );
}

function flattenTreeData() {
  const result: any[] = [];

  const flatten = (nodes: any[], level = 0) => {
    nodes.forEach((node) => {
      const item = {
        ...node,
        level,
        isParent: !!(node.children && node.children.length > 0),
        hasChildren: !!(node.children && node.children.length > 0),
        expanded: level === 0,
        visible: true,
      };

      result.push(item);

      if (node.children && node.children.length > 0) {
        flatten(node.children, level + 1);
      }
    });
  };

  flatten(treeData.value);
  setInitialVisibility(result);
  flattenedData.value = result;
}

function setInitialVisibility(items: any[]) {
  items.forEach((item, index) => {
    if (item.level === 0) {
      item.visible = true;
    } else {
      let parent = null;
      for (let j = index - 1; j >= 0; j--) {
        if (items[j].level === item.level - 1) {
          parent = items[j];
          break;
        }
      }
      item.visible = parent ? parent.expanded : false;
    }
  });
}

function toggleExpand(item: any) {
  item.expanded = !item.expanded;
  updateAllVisibility();
}

function updateAllVisibility() {
  for (let i = 0; i < flattenedData.value.length; i++) {
    const item = flattenedData.value[i];
    if (item.level === 0) {
      item.visible = true;
    } else {
      let parent = null;
      for (let j = i - 1; j >= 0; j--) {
        if (flattenedData.value[j].level === item.level - 1) {
          parent = flattenedData.value[j];
          break;
        }
      }
      item.visible = !!(parent && parent.visible && parent.expanded);
    }
  }
}

function expandAll() {
  flattenedData.value.forEach((item) => {
    if (item.hasChildren) item.expanded = true;
  });
  updateAllVisibility();
}

function collapseAll() {
  flattenedData.value.forEach((item) => {
    if (item.hasChildren && item.level > 0) item.expanded = false;
  });
  updateAllVisibility();
}

function calculateStatistics() {
  if (treeData.value.length === 0) {
    statisticsData.value = null;
    return;
  }

  let totalCount = 0;
  let submittedCount = 0;
  let auditedCount = 0;
  let warningCount = 0;
  let unfilledCount = 0;

  const countNodes = (nodes: any[]) => {
    nodes.forEach((node) => {
      if (node.reportStatusMap) {
        Object.values(node.reportStatusMap).forEach((report: any) => {
          totalCount++;
          const status = report.inputStatus;
          if (status === 'UNFILLED' || status === '0') unfilledCount++;
          else if (['2', '3', 'REVIEWED', 'SUBMITED'].includes(status))
            submittedCount++;
          else if (['4', 'AUDITED', 'OVER'].includes(status)) auditedCount++;

          if (report.warningDesc?.trim()) warningCount++;
        });
      }
      if (node.children?.length) countNodes(node.children);
    });
  };

  countNodes(treeData.value);
  const completionRate =
    totalCount > 0
      ? `${Math.round(((submittedCount + auditedCount) / totalCount) * 100)}%`
      : '0%';

  statisticsData.value = {
    totalCount,
    submittedCount,
    auditedCount,
    warningCount,
    unfilledCount,
    completionRate,
  };
}

function handleReportClick(orgItem: any, report: any) {
  const task = taskInstanceOptions.value.find(
    (t) => `${t.taskTemplateId}_${t.dataDate}` === selectedTaskInstance.value,
  );
  if (!task) return;

  const url = router.resolve({
    path: '../reportData/edit',
    query: {
      reportId: report.reportId,
      reportName: report.reportName,
      taskTemplateId: task.taskTemplateId,
      bankId: orgItem.bankCode,
      bankName: orgItem.bankName,
      dataDate: task.dataDate,
    },
  });
  window.open(url.href, '_blank');
}

function handleUrgeReport(orgItem: any, report: any) {
  Modal.info({
    title: '催办任务',
    content: `正在催办: ${orgItem.bankName} - ${report.reportName}`,
    onOk() {
      message.success('催办功能正在开发中');
    },
  });
}

function formatSubmitTime(timeStr: string) {
  if (!timeStr) return '-';
  const date = new Date(timeStr);
  return `${(date.getMonth() + 1).toString().padStart(2, '0')}-${date.getDate().toString().padStart(2, '0')} ${date.getHours().toString().padStart(2, '0')}:${date.getMinutes().toString().padStart(2, '0')}`;
}

loadTaskInstances();

watch(selectedTaskInstance, (newVal) => {
  if (newVal) handleQuery();
});
</script>

<template>
  <Page auto-content-height>
    <div class="p-4">
      <!-- 查询条件 -->
      <Card class="mb-4 shadow-sm">
        <Form layout="inline">
          <Form.Item label="任务实例">
            <Select
              v-model:value="selectedTaskInstance"
              placeholder="请选择任务实例"
              style="width: 350px"
              show-search
              allow-clear
            >
              <Select.Option
                v-for="item in taskInstanceOptions"
                :key="`${item.taskTemplateId}_${item.dataDate}`"
                :value="`${item.taskTemplateId}_${item.dataDate}`"
              >
                {{ item.taskTemplateName }} ({{ item.dataDate }})
              </Select.Option>
            </Select>
          </Form.Item>
          <Form.Item>
            <Space>
              <Button type="primary" @click="handleQuery" :loading="loading">
                <template #icon><SearchOutlined /></template>
                查询
              </Button>
              <Button @click="resetQuery">重置</Button>
              <Button @click="handleQuery">
                <template #icon><SyncOutlined /></template>
                刷新
              </Button>
            </Space>
          </Form.Item>
        </Form>
      </Card>

      <!-- 统计信息 -->
      <Card v-if="statisticsData" class="mb-4 shadow-sm" title="统计信息">
        <template #extra>
          <span class="text-xs text-gray-400">更新时间: {{ updateTime }}</span>
        </template>
        <Row :gutter="16">
          <Col :span="4">
            <div class="stat-card">
              <div class="stat-value">{{ statisticsData.totalCount }}</div>
              <div class="stat-label">总报表数</div>
            </div>
          </Col>
          <Col :span="4">
            <div class="stat-card stat-submitted">
              <div class="stat-value">{{ statisticsData.submittedCount }}</div>
              <div class="stat-label">已提交/复核</div>
            </div>
          </Col>
          <Col :span="4">
            <div class="stat-card stat-audited">
              <div class="stat-value">{{ statisticsData.auditedCount }}</div>
              <div class="stat-label">已审核</div>
            </div>
          </Col>
          <Col :span="4">
            <div class="stat-card stat-warning">
              <div class="stat-value">{{ statisticsData.warningCount }}</div>
              <div class="stat-label">有预警</div>
            </div>
          </Col>
          <Col :span="4">
            <div class="stat-card stat-unfilled">
              <div class="stat-value">{{ statisticsData.unfilledCount }}</div>
              <div class="stat-label">未填报</div>
            </div>
          </Col>
          <Col :span="4">
            <div class="stat-card stat-rate">
              <div class="stat-value">{{ statisticsData.completionRate }}</div>
              <div class="stat-label">完成率</div>
            </div>
          </Col>
        </Row>
      </Card>

      <!-- 状态图例 -->
      <Card class="mb-4 shadow-sm" title="状态图例">
        <div class="flex flex-wrap gap-6">
          <div class="flex items-center gap-2">
            <span
              class="h-3 w-3 rounded-full bg-gray-200 dark:bg-gray-600"
            ></span>
            <span class="text-sm">未填报</span>
          </div>
          <div class="flex items-center gap-2">
            <span class="h-3 w-3 rounded-full bg-blue-400"></span>
            <span class="text-sm">已填报</span>
          </div>
          <div class="flex items-center gap-2">
            <span class="h-3 w-3 rounded-full bg-green-500"></span>
            <span class="text-sm">已提交/复核</span>
          </div>
          <div class="flex items-center gap-2">
            <span class="h-3 w-3 rounded-full bg-purple-600"></span>
            <span class="text-sm">已审核</span>
          </div>
          <div class="flex items-center gap-2">
            <span class="h-3 w-3 rounded-full bg-orange-500"></span>
            <span class="text-sm">有预警</span>
          </div>
        </div>
      </Card>

      <!-- 报表状态表格 -->
      <Card class="shadow-sm" title="机构报表状态">
        <template #extra>
          <Space>
            <Button size="small" @click="expandAll">展开全部</Button>
            <Button size="small" @click="collapseAll">收起全部</Button>
          </Space>
        </template>

        <div v-if="loading" class="flex justify-center py-20">
          <Spin tip="加载中..." />
        </div>
        <div
          v-else-if="visibleData.length === 0"
          class="flex justify-center py-20"
        >
          <Empty description="暂无数据" />
        </div>
        <div v-else class="overflow-auto">
          <div class="min-w-max border dark:border-gray-800">
            <!-- Header -->
            <div class="flex bg-gray-50 font-bold dark:bg-[#1f1f1f]">
              <div
                class="sticky left-0 z-10 flex w-64 items-center border-b border-r bg-gray-50 px-4 py-3 dark:border-gray-800 dark:bg-[#1f1f1f]"
              >
                机构名称
              </div>
              <div
                v-for="report in reportColumns"
                :key="report.reportId"
                class="flex w-60 flex-col items-center border-b border-r px-4 py-3 dark:border-gray-800"
              >
                <div class="text-sm text-gray-800 dark:text-gray-200">
                  {{ report.reportName }}
                </div>
                <div class="text-xs font-normal text-gray-400">
                  {{ report.reportId }}
                </div>
              </div>
            </div>

            <!-- Body -->
            <div
              v-for="item in visibleData"
              :key="item.id"
              class="flex border-b transition-colors hover:bg-gray-50 dark:border-gray-800 dark:hover:bg-[#2a2a2a]"
            >
              <!-- Org Column -->
              <div
                class="sticky left-0 z-10 flex w-64 items-center border-r bg-white px-4 py-2 group-hover:bg-gray-50 dark:border-gray-800 dark:bg-[#141414] dark:group-hover:bg-[#2a2a2a]"
                :style="{ paddingLeft: `${item.level * 20 + 16}px` }"
              >
                <span
                  v-if="item.hasChildren"
                  class="mr-2 cursor-pointer text-gray-400 hover:text-blue-500"
                  @click="toggleExpand(item)"
                >
                  <CaretRightOutlined
                    :class="{ 'rotate-90 transition-transform': item.expanded }"
                  />
                </span>
                <div class="flex flex-col truncate">
                  <span class="text-sm font-medium" :title="item.bankName">
                    {{ item.bankName }}
                  </span>
                  <span class="text-xs text-gray-400">
                    ({{ item.bankCode }})
                  </span>
                </div>
              </div>

              <!-- Report Columns -->
              <div
                v-for="report in reportColumns"
                :key="report.reportId"
                class="w-60 border-r px-2 py-2 dark:border-gray-800"
              >
                <div
                  v-if="item.reportStatusMap?.[report.reportId]"
                  class="report-status-cell group/cell relative cursor-pointer rounded border border-transparent p-2 hover:border-blue-200 hover:bg-blue-50/30 dark:hover:border-blue-800 dark:hover:bg-blue-900/30"
                  @click="handleReportClick(item, report)"
                >
                  <div class="flex flex-col gap-1 text-xs">
                    <div class="flex justify-between">
                      <span class="text-gray-400">状态:</span>
                      <component
                        :is="
                          renderDict(
                            item.reportStatusMap[report.reportId].inputStatus ??
                              '',
                            'beehive_report_status',
                          )
                        "
                      />
                    </div>
                    <div class="flex justify-between">
                      <span class="text-gray-400">校验:</span>
                      <component
                        :is="
                          renderDict(
                            item.reportStatusMap[report.reportId]
                              .verifyStatus ?? '',
                            'beehive_verify_status',
                          )
                        "
                      />
                    </div>
                    <div class="flex justify-between">
                      <span class="text-gray-400">总分校验:</span>
                      <component
                        :is="
                          renderDict(
                            item.reportStatusMap[report.reportId]
                              .totalVerifyStatus ?? '',
                            'beehive_verify_status',
                          )
                        "
                      />
                    </div>
                    <div
                      class="flex justify-between"
                      v-if="item.reportStatusMap[report.reportId].submitTime"
                    >
                      <span class="text-gray-400">提交时间:</span>
                      <span class="font-mono text-gray-600 dark:text-gray-400">
                        {{
                          formatSubmitTime(
                            item.reportStatusMap[report.reportId].submitTime,
                          )
                        }}
                      </span>
                    </div>
                    <div
                      v-if="item.reportStatusMap[report.reportId].warningDesc"
                      class="mt-1 flex items-start gap-1 text-orange-600"
                    >
                      <InfoCircleOutlined class="mt-0.5" />
                      <span class="break-all">{{
                        item.reportStatusMap[report.reportId].warningDesc
                      }}</span>
                    </div>
                  </div>

                  <!-- Urge Button -->
                  <div
                    v-if="false"
                    class="mt-2 text-right opacity-0 transition-opacity group-hover/cell:opacity-100"
                  >
                    <Button
                      size="small"
                      type="link"
                      danger
                      @click.stop="handleUrgeReport(item, report)"
                      class="h-auto p-0"
                    >
                      <template #icon><BellOutlined /></template>
                      催办
                    </Button>
                  </div>
                </div>
                <div
                  v-else
                  class="flex h-full items-center justify-center text-gray-300"
                >
                  -
                </div>
              </div>
            </div>
          </div>
        </div>
      </Card>
    </div>
  </Page>
</template>

<style scoped>
.stat-card {
  @apply rounded-lg border bg-gray-50 p-4 text-center transition-all hover:shadow-md dark:border-gray-800 dark:bg-[#1f1f1f];
}

.stat-value {
  @apply mb-1 text-2xl font-bold text-gray-800 dark:text-gray-200;
}

.stat-label {
  @apply text-sm text-gray-500 dark:text-gray-400;
}

.stat-submitted {
  @apply border-green-200 bg-green-50 dark:border-green-800/50 dark:bg-green-900/20;
}

.stat-submitted .stat-value {
  @apply text-green-600 dark:text-green-400;
}

.stat-audited {
  @apply border-purple-200 bg-purple-50 dark:border-purple-800/50 dark:bg-purple-900/20;
}

.stat-audited .stat-value {
  @apply text-purple-600 dark:text-purple-400;
}

.stat-warning {
  @apply border-orange-200 bg-orange-50 dark:border-orange-800/50 dark:bg-orange-900/20;
}

.stat-warning .stat-value {
  @apply text-orange-600 dark:text-orange-400;
}

.stat-unfilled {
  @apply border-gray-300 bg-gray-100 dark:border-gray-800 dark:bg-gray-800/20;
}

.stat-rate {
  @apply border-blue-200 bg-blue-50 dark:border-blue-800/50 dark:bg-blue-900/20;
}

.stat-rate .stat-value {
  @apply text-blue-600 dark:text-blue-400;
}

.report-status-cell {
  @apply transition-all duration-300;
}

/* Custom scrollbar for the table */
.overflow-auto::-webkit-scrollbar {
  width: 8px;
  height: 8px;
}

.overflow-auto::-webkit-scrollbar-thumb {
  @apply rounded bg-gray-300 hover:bg-gray-400 dark:bg-gray-700 dark:hover:bg-gray-600;
}

.overflow-auto::-webkit-scrollbar-track {
  @apply bg-gray-100 dark:bg-[#141414];
}
</style>
