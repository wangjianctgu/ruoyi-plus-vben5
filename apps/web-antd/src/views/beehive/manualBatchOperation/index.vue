<script setup lang="ts">
import type { TaskInstanceVo } from '#/api/beehive/dataFill/model';

import { computed, h, ref, watch } from 'vue';
import { useRouter } from 'vue-router';

import { Page } from '@vben/common-ui';

import {
  CheckCircleOutlined,
  CheckOutlined,
  ClearOutlined,
  CloseCircleOutlined,
  CloseOutlined,
  DatabaseOutlined,
  DeleteOutlined,
  InfoCircleOutlined,
  PlayCircleOutlined,
  ReloadOutlined,
  SettingOutlined,
  SyncOutlined,
  WarningOutlined,
} from '@ant-design/icons-vue';
import {
  Button,
  Card,
  Checkbox,
  Col,
  Empty,
  message,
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
  batchReportOperation,
  getReportStatusTree,
  listForCombo,
} from '#/api/beehive/dataFill';
import { getSsIdFromPath } from '#/utils/ssid';

const SSID = getSsIdFromPath();
const router = useRouter();

// Task related state
const taskOptions = ref<TaskInstanceVo[]>([]);
const selectedTask = ref<string | undefined>(undefined);
const taskLoading = ref(false);

// Institution tree related state
const institutionTreeData = ref<any[]>([]);
const selectedInstitutions = ref<string[]>([]);
const checkedKeys = ref<string[]>([]);
const isExpandAll = ref(false);
const checkStrictly = ref(true); // Default: independent selection
const treeLoading = ref(false);
const expandedKeys = ref<string[]>([]);

// Report related state
const availableReports = ref<{ reportId: string; reportName: string }[]>([]);
const selectedReports = ref<string[]>([]);

// Operation related state
const availableOperations = [
  { key: 'clear', label: '清空', icon: h(DeleteOutlined), color: 'error' },
  {
    key: 'init',
    label: '初始化',
    icon: h(ReloadOutlined),
    color: 'processing',
  },
  {
    key: 'calc_reports',
    label: '表间取数',
    icon: h(SyncOutlined),
    color: 'blue',
  },
  { key: 'total', label: '汇总', icon: h(DatabaseOutlined), color: 'cyan' },
  { key: 'calc', label: '计算', icon: h(SettingOutlined), color: 'purple' },
  { key: 'verify', label: '校验', icon: h(CheckOutlined), color: 'green' },
  { key: 'warning', label: '预警', icon: h(WarningOutlined), color: 'warning' },
  { key: 'all', label: '全部', icon: h(PlayCircleOutlined), color: 'default' },
];
const allOperationKeys = [
  'clear',
  'init',
  'calc_reports',
  'total',
  'calc',
  'verify',
  'warning',
];
const selectedOperations = ref<string[]>([]);
const executing = ref(false);

// Computed properties
const currentTaskInfo = computed(() => {
  if (!selectedTask.value) return { taskTemplateId: '', dataDate: '' };
  const [taskTemplateId, dataDate] = selectedTask.value.split('_');
  return { taskTemplateId, dataDate };
});

const canExecute = computed(() => {
  return (
    selectedTask.value &&
    selectedInstitutions.value.length > 0 &&
    selectedReports.value.length > 0 &&
    selectedOperations.value.length > 0
  );
});

const allReportsSelected = computed(() => {
  return (
    availableReports.value.length > 0 &&
    selectedReports.value.length === availableReports.value.length
  );
});

const selectedReportDetails = computed(() => {
  return availableReports.value.filter((report) =>
    selectedReports.value.includes(report.reportId),
  );
});

// Load task options
async function loadTaskOptions() {
  try {
    taskLoading.value = true;
    const response = await listForCombo(SSID);
    taskOptions.value = response || [];

    // Auto select first task if available
    if (taskOptions.value.length > 0) {
      const firstTask = taskOptions.value[0]!;
      const taskValue = `${firstTask.taskTemplateId}_${firstTask.dataDate}`;
      selectedTask.value = taskValue;
    }
  } catch {
    message.error('获取任务列表失败');
  } finally {
    taskLoading.value = false;
  }
}

// Handle task change
async function handleTaskChange(value: string | undefined) {
  if (!value) {
    institutionTreeData.value = [];
    availableReports.value = [];
    selectedInstitutions.value = [];
    checkedKeys.value = [];
    selectedReports.value = [];
    return;
  }

  await loadInstitutionTree();
}

// Load institution tree
async function loadInstitutionTree() {
  try {
    treeLoading.value = true;
    const { taskTemplateId, dataDate } = currentTaskInfo.value;
    if (!taskTemplateId || !dataDate) return;

    const response = await getReportStatusTree({ taskTemplateId, dataDate });

    institutionTreeData.value = response || [];
    extractAvailableReports();

    // Auto expand all if needed
    if (isExpandAll.value) {
      expandedKeys.value = getAllNodeKeys();
    }
  } catch {
    message.error('获取机构报表树失败');
  } finally {
    treeLoading.value = false;
  }
}

// Extract available reports from tree
function extractAvailableReports() {
  const reportMap = new Map<string, { reportId: string; reportName: string }>();

  const extractFromNode = (node: any) => {
    // Check if node has reportStatusMap
    if (node.reportStatusMap && typeof node.reportStatusMap === 'object') {
      Object.entries(node.reportStatusMap).forEach(
        ([reportId, reportInfo]: [string, any]) => {
          if (!reportMap.has(reportId)) {
            reportMap.set(reportId, {
              reportId,
              reportName: reportInfo.reportName || reportId,
            });
          }
        },
      );
    }

    // Recursively process children
    if (node.children && Array.isArray(node.children)) {
      node.children.forEach((child: any) => extractFromNode(child));
    }
  };

  // Process all root nodes
  if (Array.isArray(institutionTreeData.value)) {
    institutionTreeData.value.forEach((node) => extractFromNode(node));
  }

  availableReports.value = [...reportMap.values()];
  selectedReports.value = [];
}

// Get all node keys
function getAllNodeKeys(): string[] {
  const keys: string[] = [];
  const getKeys = (nodes: any[]) => {
    if (Array.isArray(nodes)) {
      nodes.forEach((node) => {
        if (node.id) {
          keys.push(node.id);
        }
        if (node.children && Array.isArray(node.children)) {
          getKeys(node.children);
        }
      });
    }
  };
  getKeys(institutionTreeData.value);
  return keys;
}

// Toggle expand all
function toggleExpandAll() {
  isExpandAll.value = !isExpandAll.value;
  expandedKeys.value = isExpandAll.value ? getAllNodeKeys() : [];
}

// Handle institution check
function handleInstitutionCheck(
  checked:
    | (number | string)[]
    | { checked: (number | string)[]; halfChecked: (number | string)[] },
) {
  if (Array.isArray(checked)) {
    checkedKeys.value = checked.map(String);
    selectedInstitutions.value = checked.map(String);
  } else {
    checkedKeys.value = checked.checked.map(String);
    selectedInstitutions.value = checked.checked.map(String);
  }
}

// Toggle operation selection
function toggleOperation(operationKey: string) {
  if (operationKey === 'all') {
    // Toggle all operations together, including the "all" marker itself.
    selectedOperations.value = selectedOperations.value.includes('all')
      ? []
      : ['all', ...allOperationKeys];
  } else {
    const index = selectedOperations.value.indexOf(operationKey);
    if (index === -1) {
      selectedOperations.value.push(operationKey);
    } else {
      selectedOperations.value.splice(index, 1);
    }

    // Auto check 'all' if all operations are selected
    const hasAllOps = allOperationKeys.every((op) =>
      selectedOperations.value.includes(op),
    );
    if (hasAllOps && !selectedOperations.value.includes('all')) {
      selectedOperations.value.push('all');
    } else if (!hasAllOps && selectedOperations.value.includes('all')) {
      const allIndex = selectedOperations.value.indexOf('all');
      selectedOperations.value.splice(allIndex, 1);
    }
  }
}

// Toggle report selection
function toggleReportSelection(reportId: string) {
  const index = selectedReports.value.indexOf(reportId);
  if (index === -1) {
    selectedReports.value.push(reportId);
  } else {
    selectedReports.value.splice(index, 1);
  }
}

function setReportSelection(reportId: string, checked: boolean) {
  const index = selectedReports.value.indexOf(reportId);

  if (checked && index === -1) {
    selectedReports.value.push(reportId);
  } else if (!checked && index !== -1) {
    selectedReports.value.splice(index, 1);
  }
}

// Select/Deselect all reports
function selectAllReports() {
  selectedReports.value = allReportsSelected.value
    ? []
    : availableReports.value.map((report) => report.reportId);
}

// Clear selected reports
function clearSelectedReports() {
  selectedReports.value = [];
}

// Remove single selected report
function removeSelectedReport(reportId: string) {
  const index = selectedReports.value.indexOf(reportId);
  if (index !== -1) {
    selectedReports.value.splice(index, 1);
  }
}

// Execute batch operation
async function handleExecute() {
  if (!canExecute.value) {
    message.warning('请选择任务、机构、报表和操作');
    return;
  }

  try {
    executing.value = true;
    const { taskTemplateId, dataDate } = currentTaskInfo.value;
    if (!taskTemplateId || !dataDate) {
      message.warning('请选择任务实例');
      return;
    }

    // Filter out 'all' to keep only actual operations
    const actualOperations = selectedOperations.value.filter(
      (op) => op !== 'all',
    );

    await batchReportOperation({
      ssId: SSID,
      taskTemplateId,
      dataDate,
      bankArr: selectedInstitutions.value,
      reportArr: selectedReports.value,
      operIdArr: actualOperations,
    });

    message.success('批量操作已开始执行');
  } catch {
    message.error('执行失败');
  } finally {
    executing.value = false;
  }
}

function handleViewBatchInfo() {
  const { taskTemplateId, dataDate } = currentTaskInfo.value;

  router.push({
    path: './batchInfo',
    query: {
      ...(taskTemplateId ? { taskTemplateId } : {}),
      ...(dataDate ? { dataDate } : {}),
    },
  });
}

// Watch for task changes
watch(selectedTask, handleTaskChange);

// Initialize
loadTaskOptions();
</script>

<template>
  <Page :auto-content-height="true" class="manual-batch-operation">
    <!-- Operation buttons area -->
    <Card class="operation-card" :bordered="false">
      <div class="operation-header">
        <div>
          <Typography.Title :level="4" style="margin: 0">
            <PlayCircleOutlined class="mr-2" />
            批量操作
          </Typography.Title>
          <Typography.Text type="secondary" class="mt-1 block">
            请选择要执行的操作类型后点击执行
          </Typography.Text>
        </div>
        <div class="header-actions">
          <Button
            size="large"
            :icon="h(InfoCircleOutlined)"
            @click="handleViewBatchInfo"
          >
            查看批操作信息
          </Button>
          <Button
            type="primary"
            :icon="h(CheckCircleOutlined)"
            :loading="executing"
            size="large"
            @click="handleExecute"
          >
            执行操作
          </Button>
        </div>
      </div>

      <div class="operation-buttons">
        <Tag
          v-for="operation in availableOperations"
          :key="operation.key"
          :color="
            selectedOperations.includes(operation.key)
              ? operation.color
              : 'default'
          "
          class="operation-tag cursor-pointer"
          @click="toggleOperation(operation.key)"
        >
          <component :is="operation.icon" class="mr-1" />
          {{ operation.label }}
        </Tag>
      </div>
    </Card>

    <!-- Main content area -->
    <div class="main-content">
      <!-- Left panel: Task selection and institution tree -->
      <Card class="left-panel" :bordered="false">
        <!-- Task selection -->
        <div class="task-selection">
          <Typography.Text strong class="mb-2 block">
            <ReloadOutlined class="mr-1" />
            选择任务实例
          </Typography.Text>
          <Select
            v-model:value="selectedTask"
            placeholder="请选择任务实例"
            style="width: 100%"
            allow-clear
            show-search
            :loading="taskLoading"
            :filter-option="
              (input, option) =>
                option?.label?.toLowerCase().includes(input.toLowerCase())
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

        <!-- Institution tree -->
        <div class="institution-tree">
          <div class="tree-header">
            <Typography.Text strong>
              <DatabaseOutlined class="mr-1" />
              机构列表
            </Typography.Text>
            <div class="tree-controls">
              <Tooltip content="开启后选择父节点会自动选择所有子节点">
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
              :tree-data="institutionTreeData"
              :field-names="{ title: 'label', key: 'id', children: 'children' }"
              checkable
              :check-strictly="checkStrictly"
              :checked-keys="checkedKeys"
              class="institution-tree-component"
              @check="handleInstitutionCheck"
            >
              <template #title="{ label, reportCount }">
                <span class="node-label">{{ label }}</span>
                <Tag v-if="reportCount" color="blue" size="small" class="ml-2">
                  {{ reportCount }}
                </Tag>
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

      <!-- Middle panel: Report list -->
      <Card class="middle-panel" :bordered="false">
        <template #title>
          <div class="report-list-header">
            <span>
              <DatabaseOutlined class="mr-1" />
              报表列表
            </span>
            <Button type="link" size="small" @click="selectAllReports">
              {{ allReportsSelected ? '取消全选' : '全选' }}
            </Button>
          </div>
        </template>

        <Spin :spinning="treeLoading" class="report-list">
          <div v-if="availableReports.length > 0">
            <div
              v-for="(report, index) in availableReports"
              :key="report.reportId"
              class="report-item cursor-pointer"
              :class="{ selected: selectedReports.includes(report.reportId) }"
              @click="toggleReportSelection(report.reportId)"
            >
              <Checkbox
                :checked="selectedReports.includes(report.reportId)"
                @click.stop
                @change="
                  (e) => setReportSelection(report.reportId, e.target.checked)
                "
              />
              <span class="report-index">{{ index + 1 }}</span>
              <Tag color="blue" class="report-id">{{ report.reportId }}</Tag>
              <span class="report-name">{{ report.reportName }}</span>
            </div>
          </div>
          <Empty
            v-else-if="!treeLoading"
            description="暂无报表数据"
            :image="Empty.PRESENTED_IMAGE_SIMPLE"
          >
            <template #description>
              <span>
                <InfoCircleOutlined class="mr-1" />
                暂无报表数据
              </span>
            </template>
          </Empty>
        </Spin>
      </Card>

      <!-- Right panel: Selected reports -->
      <Card class="right-panel" :bordered="false">
        <template #title>
          <div class="selected-reports-header">
            <span>
              <CheckCircleOutlined class="mr-1" />
              已选报表
              <Tag color="green" class="ml-2">
                {{ selectedReportDetails.length }}
              </Tag>
            </span>
            <Button
              type="link"
              size="small"
              :icon="h(ClearOutlined)"
              @click="clearSelectedReports"
            >
              清空
            </Button>
          </div>
        </template>

        <div class="selected-reports-list">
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
          <Empty
            v-if="selectedReportDetails.length === 0"
            description="请从左侧选择报表"
            :image="Empty.PRESENTED_IMAGE_SIMPLE"
          />
        </div>
      </Card>
    </div>

    <!-- Status summary -->
    <Card class="status-card" :bordered="false">
      <Row :gutter="24">
        <Col :span="6">
          <div class="status-item">
            <Typography.Text type="secondary">已选操作</Typography.Text>
            <div class="status-value">
              <Tag
                :color="selectedOperations.length > 0 ? 'success' : 'default'"
              >
                {{ selectedOperations.filter((op) => op !== 'all').length }} 项
              </Tag>
            </div>
          </div>
        </Col>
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
            <Typography.Text type="secondary">执行状态</Typography.Text>
            <div class="status-value">
              <Tag v-if="canExecute" color="success">
                <CheckCircleOutlined class="mr-1" />
                准备就绪
              </Tag>
              <Tag v-else color="warning">
                <CloseCircleOutlined class="mr-1" />
                条件未满足
              </Tag>
            </div>
          </div>
        </Col>
      </Row>
    </Card>
  </Page>
</template>

<style scoped>
/* Responsive adjustments */
@media (max-width: 1200px) {
  .operation-header {
    align-items: flex-start;
    flex-direction: column;
  }

  .header-actions {
    flex-wrap: wrap;
  }

  .main-content {
    flex-direction: column;
  }

  .left-panel,
  .middle-panel,
  .right-panel {
    width: 100%;
    max-height: 300px;
  }
}

.manual-batch-operation {
  display: flex;
  flex-direction: column;
  gap: 16px;
  padding: 16px;
}

.operation-card {
  margin-bottom: 8px;
  border-radius: 12px;
}

.operation-card :deep(.ant-card-body) {
  padding: 20px 24px;
}

.operation-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  margin-bottom: 16px;
}

.header-actions {
  display: flex;
  gap: 12px;
  align-items: center;
}

.operation-buttons {
  display: flex;
  flex-wrap: wrap;
  gap: 12px;
}

.operation-tag {
  padding: 6px 16px;
  font-size: 14px;
  user-select: none;
  border-radius: 6px;
  transition: all 0.3s;
}

.operation-tag:hover {
  box-shadow: 0 4px 12px rgb(0 0 0 / 15%);
  transform: translateY(-2px);
}

.main-content {
  display: flex;
  flex: 1;
  gap: 16px;
  min-height: 0;
  margin-top: 8px;
  overflow: hidden;
}

.left-panel {
  display: flex;
  flex-direction: column;
  width: 360px;
  overflow: hidden;
  border-radius: 12px;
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
  border-bottom: 1px solid rgb(128 128 128 / 20%);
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
  border: 1px solid rgb(128 128 128 / 20%);
  border-radius: 8px;
}

.institution-tree-component {
  background: transparent;
}

.middle-panel {
  display: flex;
  flex: 1;
  flex-direction: column;
  overflow: hidden;
  border-radius: 12px;
}

.middle-panel :deep(.ant-card-body) {
  flex: 1;
  overflow-y: auto;
}

.report-list-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  width: 100%;
}

.report-list {
  height: 100%;
}

.report-item {
  display: flex;
  align-items: center;
  padding: 12px;
  margin-bottom: 8px;
  border: 1px solid rgb(128 128 128 / 20%);
  border-radius: 8px;
  transition: all 0.2s;
}

.report-item:hover {
  border-color: #1890ff;
  opacity: 0.9;
}

.report-item.selected {
  background: rgb(24 144 255 / 10%);
  border-color: #1890ff;
}

.report-item :deep(.ant-checkbox-wrapper) {
  margin-right: 12px;
}

.report-index {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 28px;
  height: 28px;
  margin-right: 12px;
  font-size: 12px;
  background: rgb(128 128 128 / 15%);
  border-radius: 50%;
}

.report-id {
  margin-right: 12px;
  font-weight: 500;
}

.report-name {
  flex: 1;
}

.right-panel {
  display: flex;
  flex-direction: column;
  width: 320px;
  overflow: hidden;
  border-radius: 12px;
}

.right-panel :deep(.ant-card-body) {
  flex: 1;
  overflow-y: auto;
}

.selected-reports-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  width: 100%;
}

.selected-reports-list {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.selected-report-item {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 10px 12px;
  background: rgb(82 196 26 / 8%);
  border: 1px solid rgb(82 196 26 / 30%);
  border-radius: 8px;
  transition: all 0.2s;
}

.selected-report-item:hover {
  box-shadow: 0 2px 8px rgb(0 0 0 / 8%);
}

.selected-report-item .report-info {
  display: flex;
  flex: 1;
  gap: 8px;
  align-items: center;
  min-width: 0;
}

.selected-report-item .report-name {
  flex: 1;
  font-size: 13px;
}

.status-card {
  margin-top: 8px;
  border-radius: 12px;
}

.status-item {
  padding: 8px;
  text-align: center;
}

.status-value {
  margin-top: 8px;
}
</style>
