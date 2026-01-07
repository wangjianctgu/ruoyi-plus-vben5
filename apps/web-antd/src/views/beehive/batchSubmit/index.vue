<script setup lang="ts">
import type { TaskInstanceVo } from '#/api/beehive/dataFill/model';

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
  normalSubmit,
} from '#/api/beehive/dataFill';
import {
  batchCallbackReportStatus,
  batchReviewReportStatus,
} from '#/api/beehive/reportStatus';
import { getSsIdFromPath } from '#/utils/ssid';

import BatchSubmitResult from '../dataFill/components/BatchSubmitResult.vue';

const SSID = getSsIdFromPath();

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
const operationLoading = ref({
  submit: false,
  review: false,
  reviewNotPass: false,
  callback: false,
});

// Reject dialog state
const rejectDialogVisible = ref(false);
const rejectForm = ref({
  passOrNotInfo: '',
  brsIds: [] as (number | string)[],
  reviewResult: 'PASS' as 'NOTPASS' | 'PASS',
});
const rejectFormRef = ref();

// Batch result modal state
const batchResultVisible = ref(false);
const batchResultData = ref<any>({});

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
    selectedReports.value.length > 0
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

// Toggle report selection
function toggleReportSelection(reportId: string) {
  const index = selectedReports.value.indexOf(reportId);
  if (index === -1) {
    selectedReports.value.push(reportId);
  } else {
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

// Find node by ID helper
function findNodeById(nodes: any[], id: string): any {
  for (const node of nodes) {
    if (node.id === id) return node;
    if (node.children) {
      const found = findNodeById(node.children, id);
      if (found) return found;
    }
  }
  return null;
}

// Get brsIds for selected institutions and reports
function getSelectedBrsIds(): (number | string)[] {
  const brsIds: (number | string)[] = [];
  selectedInstitutions.value.forEach((bankId) => {
    const node = findNodeById(institutionTreeData.value, bankId);
    if (node && node.reportStatusMap) {
      selectedReports.value.forEach((reportId) => {
        const reportInfo = node.reportStatusMap[reportId];
        if (reportInfo && reportInfo.brsId) {
          brsIds.push(reportInfo.brsId);
        }
      });
    }
  });
  return brsIds;
}

// Batch Submit
async function handleBatchSubmit() {
  if (!canExecute.value) {
    message.warning('请选择任务、机构和报表');
    return;
  }

  Modal.confirm({
    title: '提示',
    content: '确认提交选中的报表吗？',
    onOk: async () => {
      try {
        operationLoading.value.submit = true;
        const { taskTemplateId, dataDate } = currentTaskInfo.value;

        // Build reportBanks parameter
        const reportBanks: string[] = [];
        selectedInstitutions.value.forEach((bankId) => {
          selectedReports.value.forEach((report) => {
            reportBanks.push(`${report}=${bankId}`);
          });
        });

        const response = await normalSubmit(
          SSID,
          taskTemplateId,
          dataDate,
          reportBanks,
        );
        if (response) {
          batchResultData.value = response;
          batchResultVisible.value = true;
        } else {
          message.error('提交失败');
        }
      } catch (error: any) {
        message.error(`批量提交失败: ${error.message || '未知错误'}`);
      } finally {
        operationLoading.value.submit = false;
      }
    },
  });
}

// Batch Review Pass
async function handleBatchReview() {
  if (!canExecute.value) {
    message.warning('请选择任务、机构和报表');
    return;
  }

  const brsIds = getSelectedBrsIds();
  if (brsIds.length === 0) {
    message.warning('选中的范围内没有已初始化的报表状态');
    return;
  }

  Modal.confirm({
    title: '提示',
    content: '确认复核通过选中的报表吗？',
    onOk: async () => {
      try {
        operationLoading.value.review = true;
        await batchReviewReportStatus({
          brsIds,
          pass: true,
        });
        message.success('批量复核通过操作完成');
      } catch (error: any) {
        message.error(`批量复核通过失败: ${error.message || '未知错误'}`);
      } finally {
        operationLoading.value.review = false;
      }
    },
  });
}

// Batch Review Not Pass
async function handleBatchReviewNotPass() {
  if (!canExecute.value) {
    message.warning('请选择任务、机构和报表');
    return;
  }

  const brsIds = getSelectedBrsIds();
  if (brsIds.length === 0) {
    message.warning('选中的范围内没有已初始化的报表状态');
    return;
  }

  rejectForm.value = {
    passOrNotInfo: '',
    brsIds,
    reviewResult: 'NOTPASS',
  };
  rejectDialogVisible.value = true;
}

// Batch Callback
async function handleBatchCallback() {
  if (!canExecute.value) {
    message.warning('请选择任务、机构和报表');
    return;
  }

  const brsIds = getSelectedBrsIds();
  if (brsIds.length === 0) {
    message.warning('选中的范围内没有已初始化的报表状态');
    return;
  }

  Modal.confirm({
    title: '提示',
    content: '确认打回选中的报表吗？',
    onOk: async () => {
      try {
        operationLoading.value.callback = true;
        await batchCallbackReportStatus({
          brsIds,
          passOrNotInfo: '批量打回',
        });
        message.success('批量打回操作完成');
      } catch (error: any) {
        message.error(`批量打回失败: ${error.message || '未知错误'}`);
      } finally {
        operationLoading.value.callback = false;
      }
    },
  });
}

// Submit Review Not Pass
async function submitReject() {
  try {
    await rejectFormRef.value.validate();
    operationLoading.value.reviewNotPass = true;
    await batchReviewReportStatus({
      brsIds: rejectForm.value.brsIds,
      pass: false,
      passOrNotInfo: rejectForm.value.passOrNotInfo,
    });
    rejectDialogVisible.value = false;
    message.success('批量审核不通过成功');
  } catch (error: any) {
    if (error.name !== 'ValidationError') {
      message.error(`批量审核不通过失败: ${error.message || '未知错误'}`);
    }
  } finally {
    operationLoading.value.reviewNotPass = false;
  }
}

// Watch for task changes
watch(selectedTask, handleTaskChange);

// Initialize
loadTaskOptions();
</script>

<template>
  <Page :auto-content-height="true" class="batch-submit-page">
    <!-- Operation buttons area -->
    <Card class="operation-card" :bordered="false">
      <div class="operation-header">
        <div>
          <Typography.Title :level="4" style="margin: 0">
            <PlayCircleOutlined class="mr-2" />
            批量提交操作
          </Typography.Title>
          <Typography.Text type="secondary" class="mt-1 block">
            请选择任务、机构和报表后执行批量操作
          </Typography.Text>
        </div>
      </div>

      <div class="operation-buttons">
        <Button
          type="primary"
          :icon="h(CheckCircleOutlined)"
          :disabled="!canExecute"
          :loading="operationLoading.submit"
          class="submit-btn"
          @click="handleBatchSubmit"
        >
          批量提交
        </Button>

        <Button
          type="primary"
          :icon="h(CheckOutlined)"
          :disabled="!canExecute"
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
          :disabled="!canExecute"
          :loading="operationLoading.reviewNotPass"
          @click="handleBatchReviewNotPass"
        >
          复核不通过
        </Button>

        <Button
          type="default"
          :icon="h(RollbackOutlined)"
          :disabled="!canExecute"
          :loading="operationLoading.callback"
          class="callback-btn"
          @click="handleBatchCallback"
        >
          批量打回
        </Button>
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
              <FileTextOutlined class="mr-1" />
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
              class="report-item"
              :class="{ selected: selectedReports.includes(report.reportId) }"
              @click="toggleReportSelection(report.reportId)"
            >
              <Checkbox
                :checked="selectedReports.includes(report.reportId)"
                @change="toggleReportSelection(report.reportId)"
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

      <!-- Right panel: Selected reports summary -->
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

    <!-- Status summary footer -->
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
            <Typography.Text type="secondary">可操作报表状态</Typography.Text>
            <div class="status-value">
              <Tag
                :color="
                  getSelectedBrsIds().length > 0 ? 'processing' : 'default'
                "
              >
                {{ getSelectedBrsIds().length }} 项
              </Tag>
            </div>
          </div>
        </Col>
        <Col :span="6">
          <div class="status-item">
            <Typography.Text type="secondary">准备状态</Typography.Text>
            <div class="status-value">
              <Tag v-if="canExecute" color="success">
                <CheckCircleOutlined class="mr-1" />
                准备就绪
              </Tag>
              <Tag v-else color="warning">
                <CloseCircleOutlined class="mr-1" />
                请选择范围
              </Tag>
            </div>
          </div>
        </Col>
      </Row>
    </Card>

    <!-- Reject Reason Modal -->
    <Modal
      v-model:visible="rejectDialogVisible"
      title="请输入审核不通过原因"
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
            placeholder="请输入不通过原因"
            :rows="4"
            :maxlength="200"
            show-count
          />
        </Form.Item>
      </Form>
    </Modal>

    <!-- Batch Submit Result Modal -->
    <BatchSubmitResult
      v-model:visible="batchResultVisible"
      :result-data="batchResultData"
      title="批量提交结果"
      @confirm="batchResultVisible = false"
      @close="batchResultVisible = false"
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
  margin-bottom: 16px;
}

.operation-buttons {
  display: flex;
  flex-wrap: wrap;
  gap: 12px;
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
  color: white;
  background-color: #faad14;
  border-color: #faad14;
}

.callback-btn:hover {
  color: white !important;
  background-color: #ffc53d !important;
  border-color: #ffc53d !important;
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
  cursor: pointer;
  border: 1px solid transparent;
  border-radius: 8px;
  transition: all 0.3s;
}

.report-item:hover {
  background-color: rgb(0 0 0 / 2%);
}

.report-item.selected {
  background-color: rgb(24 144 255 / 10%);
  border-color: #1890ff;
}

.report-index {
  margin: 0 12px;
  color: #999;
}

.report-id {
  margin-right: 12px;
}

.report-name {
  flex: 1;
  font-weight: 500;
}

.right-panel {
  width: 300px;
  overflow: hidden;
  border-radius: 12px;
}

.right-panel :deep(.ant-card-body) {
  height: calc(100% - 58px);
  padding: 0;
  overflow-y: auto;
}

.selected-reports-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  width: 100%;
}

.selected-reports-list {
  padding: 16px;
}

.selected-report-item {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 8px;
  margin-bottom: 8px;
  background-color: rgb(0 0 0 / 2%);
  border-radius: 6px;
}

.report-info {
  display: flex;
  flex: 1;
  gap: 8px;
  align-items: center;
  min-width: 0;
}

.status-card {
  margin-top: 8px;
  border-radius: 12px;
}

.status-item {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 8px;
}

.status-value {
  margin-top: 4px;
  font-size: 18px;
  font-weight: 600;
}

@media (max-width: 1200px) {
  .main-content {
    flex-direction: column;
  }

  .left-panel,
  .middle-panel,
  .right-panel {
    width: 100%;
    max-height: 400px;
  }
}
</style>
