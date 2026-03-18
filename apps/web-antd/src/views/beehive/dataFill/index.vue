<script setup lang="ts">
import type { VbenFormProps } from '@vben/common-ui';

import type { VxeGridProps } from '#/adapter/vxe-table';
import type {
  BeehiveReportStatus,
  TaskInstanceVo,
} from '#/api/beehive/dataFill/model';
import type { TaskTemplate } from '#/api/beehive/taskTemplate/model';

import { h, ref, watch } from 'vue';
import { useRouter } from 'vue-router';

import { Page } from '@vben/common-ui';

import {
  CheckOutlined,
  ContainerOutlined,
  DownloadOutlined,
  EditOutlined,
  EyeOutlined,
  InfoCircleOutlined,
  PlusOutlined,
  SettingOutlined,
  UploadOutlined,
  WarningOutlined,
} from '@ant-design/icons-vue';
import {
  Button,
  Checkbox,
  Col,
  message,
  Modal,
  Row,
  Select,
  Space,
  Tag,
  Tooltip,
  TreeSelect,
} from 'ant-design-vue';

import { useVbenVxeGrid, vxeCheckboxChecked } from '#/adapter/vxe-table';
import {
  batchReportOperation,
  export3Report,
  initReportData,
  listForCombo,
  listReportsByTaskInstance,
  normalSubmit,
} from '#/api/beehive/dataFill';
import { getInstTree, getTaskTemplate } from '#/api/beehive/taskTemplate';
import { getSsIdFromPath } from '#/utils/ssid';

import BatchSubmitResult from './components/BatchSubmitResult.vue';
import { columns, querySchema } from './data';

const router = useRouter();
const ssId = ref(getSsIdFromPath());
const loading = ref(false);

const taskInstanceOptions = ref<TaskInstanceVo[]>([]);
const bankTreeData = ref<any[]>([]);
const currentTaskTemplate = ref<null | TaskTemplate>(null);
const selectedTaskInstance = ref<string | undefined>(undefined);
const selectedBankId = ref<string | undefined>(undefined);
const queryParams = ref({
  taskTemplateId: undefined as string | undefined,
  dataDate: undefined as string | undefined,
});

// Batch operation state
const batchOperationDialogVisible = ref(false);
const selectedOperations = ref<string[]>([]);
const batchLoading = ref(false);
const exportLoading = ref(false);

// Batch submit result
const batchResultVisible = ref(false);
const batchResultData = ref<any>({});

const availableOperations = [
  { key: 'init', label: '初始化', icon: h(SettingOutlined) },
  { key: 'calc_reports', label: '表间取数', icon: h(ContainerOutlined) },
  { key: 'total', label: '汇总', icon: h(PlusOutlined) },
  { key: 'calc', label: '计算', icon: h(SettingOutlined) },
  { key: 'verify', label: '校验', icon: h(CheckOutlined) },
  { key: 'warning', label: '预警', icon: h(WarningOutlined) },
];

// Initialize task instance options
async function loadTaskInstances() {
  try {
    const res = await listForCombo(ssId.value);
    taskInstanceOptions.value = res || [];
    if (taskInstanceOptions.value.length > 0) {
      const first = taskInstanceOptions.value[0]!;
      selectedTaskInstance.value = `${first.taskTemplateId}_${first.dataDate}`;
    }
  } catch {
    message.error('获取任务实例失败');
  }
}

// Load bank tree when task template changes
async function loadBankTree(taskTemplateId: string, _dataDate: string) {
  try {
    const templateRes = await getTaskTemplate(ssId.value, taskTemplateId);
    if (templateRes) {
      currentTaskTemplate.value = templateRes;
      const summaryTypeId = templateRes.summaryTypeId || '1104';
      const treeRes = await getInstTree({
        summaryTypeId,
        taskTemplateId,
        ssId: ssId.value,
      });
      bankTreeData.value = (treeRes as any).treeData || [];
    } else {
      currentTaskTemplate.value = null;
      bankTreeData.value = [];
    }
  } catch {
    message.error('获取机构树失败');
    bankTreeData.value = [];
  }
}

watch(selectedTaskInstance, async (newVal) => {
  if (newVal) {
    const task = taskInstanceOptions.value.find(
      (t) => `${t.taskTemplateId}_${t.dataDate}` === newVal,
    );
    if (task) {
      queryParams.value.taskTemplateId = task.taskTemplateId;
      queryParams.value.dataDate = task.dataDate;
      // 先清空机构选择，再重新加载机构树
      selectedBankId.value = undefined;
      await loadBankTree(task.taskTemplateId, task.dataDate);
      // 自动选择第一个机构并搜索
      if (bankTreeData.value.length > 0) {
        selectedBankId.value = bankTreeData.value[0].id;
        // selectedBankId 的 watch 会自动触发 handleQuery
      }
    }
  } else {
    currentTaskTemplate.value = null;
    queryParams.value.taskTemplateId = undefined;
    queryParams.value.dataDate = undefined;
    bankTreeData.value = [];
    selectedBankId.value = undefined;
  }
});

watch(selectedBankId, () => {
  handleQuery();
});

const formOptions: VbenFormProps = {
  commonConfig: {
    labelWidth: 80,
  },
  handleSubmit: handleQuery,
  handleReset: resetQuery,
  schema: querySchema(),
  showDefaultActions: true,
};

const gridOptions: VxeGridProps = {
  checkboxConfig: {
    highlight: true,
    reserve: true,
    trigger: 'default',
  },
  columns,
  height: 'auto',
  keepSource: true,
  pagerConfig: {
    enabled: false,
  },
  proxyConfig: {
    ajax: {
      query: async () => {
        if (!selectedBankId.value || !queryParams.value.taskTemplateId) {
          return { items: [], total: 0 };
        }
        const res = await listReportsByTaskInstance({
          ssId: ssId.value,
          taskTemplateId: queryParams.value.taskTemplateId,
          dataDate: queryParams.value.dataDate,
          bankId: selectedBankId.value,
        });
        return {
          rows: (res || []).map((item) => ({
            ...item,
            reportCode: item.caliberId?.split('@')[0] || item.reportId,
          })),
          total: (res || []).length,
        };
      },
    },
  },
  rowConfig: {
    keyField: 'reportId',
  },
  id: 'beehive-dataFill-index',
};

const [BasicTable, tableApi] = useVbenVxeGrid({
  formOptions,
  gridOptions: {
    ...gridOptions,
    loading: loading.value,
  },
});

watch(loading, (val) => {
  tableApi.setGridOptions({ loading: val });
});

function handleQuery() {
  tableApi.query();
}

function resetQuery() {
  selectedTaskInstance.value = undefined;
  selectedBankId.value = undefined;
  handleQuery();
}

/** 批量操作 */
function showBatchOperationDialog() {
  selectedOperations.value = [];
  batchOperationDialogVisible.value = true;
}

async function handleBatchOperations() {
  const selectedRows = tableApi.grid.getCheckboxRecords();
  if (selectedRows.length === 0) {
    message.warning('请至少选择一条记录');
    return;
  }
  if (selectedOperations.value.length === 0) {
    message.warning('请选择至少一项操作');
    return;
  }

  try {
    batchLoading.value = true;
    await batchReportOperation({
      ssId: ssId.value,
      taskTemplateId: queryParams.value.taskTemplateId!,
      dataDate: queryParams.value.dataDate!,
      bankArr: [selectedBankId.value!],
      reportArr: selectedRows.map((r) => r.reportId),
      operIdArr: selectedOperations.value,
    });
    message.success('批量操作已开始');
    batchOperationDialogVisible.value = false;
    handleQuery();
  } catch (error) {
    console.error(error);
  } finally {
    batchLoading.value = false;
  }
}

/** 提交报表 */
async function handleSubmit() {
  const selectedRows = tableApi.grid.getCheckboxRecords();
  if (selectedRows.length === 0) {
    message.warning('请选择要提交的报表');
    return;
  }

  Modal.confirm({
    title: '确认提交',
    content: '确认提交选中的报表吗？',
    onOk: async () => {
      try {
        loading.value = true;
        const reportBanks = selectedRows.map(
          (r) => `${r.reportId}=${r.bankId}`,
        );
        const res: any = await normalSubmit(
          ssId.value,
          queryParams.value.taskTemplateId!,
          queryParams.value.dataDate!,
          reportBanks,
        );
        if (res) {
          batchResultData.value = res;
          batchResultVisible.value = true;
          handleQuery();
        }
      } catch (error) {
        console.error(error);
      } finally {
        loading.value = false;
      }
    },
  });
}

/** 导出 */
async function handleExport() {
  const selectedRows = tableApi.grid.getCheckboxRecords();
  if (selectedRows.length === 0) {
    message.warning('请选择要导出的报表');
    return;
  }

  try {
    exportLoading.value = true;
    const blob = await export3Report({
      ssId: ssId.value,
      taskTemplateId: queryParams.value.taskTemplateId,
      reportIds: selectedRows.map((r) => r.reportId),
      dataDate: queryParams.value.dataDate!,
      bankIds: [selectedBankId.value!],
      exportType: 'both',
    });
    const url = window.URL.createObjectURL(new Blob([blob as any]));
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', `报表导出_${Date.now()}.xlsx`);
    document.body.append(link);
    link.click();
    link.remove();
    window.URL.revokeObjectURL(url);
    message.success('导出成功');
  } catch {
    message.error('导出失败');
  } finally {
    exportLoading.value = false;
  }
}

/** 填报说明 */
function handleShowFillInstruction() {
  if (!queryParams.value.taskTemplateId) {
    message.warning('请先选择任务');
    return;
  }

  const taskDesc =
    currentTaskTemplate.value?.taskDesc?.trim() || '暂无填报说明';

  Modal.info({
    title: currentTaskTemplate.value?.taskTemplateName
      ? `${currentTaskTemplate.value.taskTemplateName} 填报说明`
      : '填报说明',
    width: 720,
    okText: '关闭',
    content: h(
      'div',
      {
        style: {
          lineHeight: '1.75',
          maxHeight: '60vh',
          overflowY: 'auto',
          paddingRight: '8px',
          whiteSpace: 'pre-wrap',
          wordBreak: 'break-word',
        },
      },
      taskDesc,
    ),
  });
}

/** 编辑跳转 */
async function handleEdit(row: BeehiveReportStatus) {
  if (
    !row.inputStatus ||
    row.inputStatus === 'UNINIT' ||
    row.inputStatus === '未初始化'
  ) {
    try {
      loading.value = true;
      await initReportData({
        operId: 'init',
        taskTemplateId: row.taskTemplateId,
        reportId: row.reportId,
        bankId: row.bankId,
        dataDate: queryParams.value.dataDate!,
        ssId: ssId.value,
      });
      message.success('初始化成功');
      goToEdit(row);
    } catch (error) {
      console.error(error);
    } finally {
      loading.value = false;
    }
  } else {
    goToEdit(row);
  }
}

function goToEdit(row: BeehiveReportStatus) {
  router.push({
    path: 'edit',
    query: {
      reportId: row.reportId,
      bankId: row.bankId,
      taskTemplateId: row.taskTemplateId,
      dataDate: queryParams.value.dataDate,
    },
  });
}

function handleView(row: BeehiveReportStatus) {
  router.push({
    path: 'view',
    query: {
      reportId: row.reportId,
      bankId: row.bankId,
      taskTemplateId: row.taskTemplateId,
      dataDate: queryParams.value.dataDate,
    },
  });
}

loadTaskInstances();
</script>

<template>
  <Page :auto-content-height="true">
    <BasicTable table-title="数据填报列表">
      <template #form-taskInstance>
        <Select
          v-model:value="selectedTaskInstance"
          placeholder="请选择任务"
          style="width: 300px"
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
      </template>

      <template #form-bankId>
        <TreeSelect
          v-model:value="selectedBankId"
          :tree-data="bankTreeData"
          placeholder="请选择机构"
          style="width: 300px"
          show-search
          allow-clear
          tree-default-expand-all
          :field-names="{ label: 'label', value: 'id', children: 'children' }"
        />
      </template>

      <template #toolbar-tools>
        <Space>
          <Button
            v-access:code="['beehive:dataFill:batchOperation']"
            type="primary"
            class="bg-blue-600"
            :disabled="!vxeCheckboxChecked(tableApi)"
            @click="showBatchOperationDialog"
          >
            <template #icon><SettingOutlined /></template>
            批量操作
          </Button>
          <Button
            v-access:code="['beehive:batchReportWorkflow:submit']"
            type="primary"
            class="bg-emerald-600"
            @click="handleSubmit"
            :disabled="!vxeCheckboxChecked(tableApi)"
          >
            <template #icon><UploadOutlined /></template>
            提交报表
          </Button>
          <Button
            type="primary"
            class="bg-orange-500"
            :loading="exportLoading"
            :disabled="!vxeCheckboxChecked(tableApi)"
            @click="handleExport"
          >
            <template #icon><DownloadOutlined /></template>
            批量导出
          </Button>
          <Button @click="handleShowFillInstruction">
            <template #icon><InfoCircleOutlined /></template>
            填报说明
          </Button>
        </Space>
      </template>

      <template #inputStatus="{ row }">
        <Tag :color="row.inputStatus === 'INIT' ? 'blue' : 'default'">
          {{ row.inputStatus }}
        </Tag>
      </template>

      <template #verifyStatus="{ row }">
        <Tag v-if="row.verifyStatus === 'PASS'" color="success">通过</Tag>
        <Tag v-else-if="row.verifyStatus === 'NOTPASS'" color="error">
          未通过
        </Tag>
        <Tag v-else>待校验</Tag>
      </template>

      <template #totalVeriftStatus="{ row }">
        <Tag v-if="row.totalVeriftStatus === 'PASS'" color="success">通过</Tag>
        <Tag v-else-if="row.totalVeriftStatus === 'NOTPASS'" color="error">
          未通过
        </Tag>
        <Tag v-else>待校验</Tag>
      </template>

      <template #warningStatus="{ row }">
        <Tag v-if="row.warningStatus === 'PASS'" color="success">通过</Tag>
        <Tag v-else-if="row.warningStatus === 'NOTPASS'" color="error">
          未通过
        </Tag>
        <Tag v-else>待校验</Tag>
      </template>

      <template #action="{ row }">
        <Space>
          <Tooltip title="填报">
            <Button type="link" size="small" @click="handleEdit(row)">
              <template #icon><EditOutlined /></template>
            </Button>
          </Tooltip>
          <Tooltip title="查看">
            <Button type="link" size="small" @click="handleView(row)">
              <template #icon><EyeOutlined /></template>
            </Button>
          </Tooltip>
        </Space>
      </template>
    </BasicTable>

    <Modal
      v-model:visible="batchOperationDialogVisible"
      title="批量操作报表"
      @ok="handleBatchOperations"
      :confirm-loading="batchLoading"
    >
      <div class="mb-4">
        <InfoCircleOutlined class="mr-2 text-blue-500" />
        已选择
        <strong>{{ tableApi.grid?.getCheckboxRecords?.().length || 0 }}</strong>
        条记录
      </div>
      <Checkbox.Group v-model:value="selectedOperations" class="w-full">
        <Row :gutter="[0, 16]">
          <Col v-for="op in availableOperations" :key="op.key" :span="8">
            <Checkbox :value="op.key">
              <component :is="op.icon" class="mr-1" />
              {{ op.label }}
            </Checkbox>
          </Col>
        </Row>
      </Checkbox.Group>
    </Modal>
    <BatchSubmitResult
      v-model:visible="batchResultVisible"
      :result-data="batchResultData"
      @confirm="handleQuery"
    />
  </Page>
</template>

<style scoped>
.bg-emerald-600 {
  background-color: #059669;
}

.bg-orange-500 {
  background-color: #f59e0b;
}
</style>
