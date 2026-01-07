<script setup lang="ts">
import type { VbenFormProps } from '@vben/common-ui';

import type { VxeGridProps } from '#/adapter/vxe-table';
import type { TaskInstanceVo } from '#/api/beehive/dataFill/model';
import type { ReportStatusRecord } from '#/api/beehive/reportStatus/model';

import { ref, watch } from 'vue';
import { useRouter } from 'vue-router';

import { Page } from '@vben/common-ui';

import {
  DownloadOutlined,
  EyeOutlined,
  RollbackOutlined,
} from '@ant-design/icons-vue';
import {
  Button,
  Form,
  FormItem,
  Input,
  message,
  Modal,
  Select,
  Space,
  Tag,
  TreeSelect,
} from 'ant-design-vue';

import { useVbenVxeGrid, vxeCheckboxChecked } from '#/adapter/vxe-table';
import { listForCombo } from '#/api/beehive/dataFill';
import {
  batchCallbackReportStatus,
  exportReportStatus,
  listReportStatus,
} from '#/api/beehive/reportStatus';
import { getInstTree } from '#/api/beehive/taskTemplate';
import { getSsIdFromPath } from '#/utils/ssid';

import { columns, querySchema } from './data';

const router = useRouter();
const ssId = ref(getSsIdFromPath());

const taskInstanceOptions = ref<TaskInstanceVo[]>([]);
const bankTreeData = ref<any[]>([]);
const selectedTaskInstance = ref<string | undefined>(undefined);
const selectedBankId = ref<string | undefined>(undefined);
const queryParams = ref({
  taskTemplateId: undefined as string | undefined,
  dataDate: undefined as string | undefined,
  reportId: undefined as string | undefined,
});

// Reject dialog state
const rejectDialogVisible = ref(false);
const rejectForm = ref({
  passOrNotInfo: '',
  brsIds: [] as (number | string)[],
  isBatch: false,
});
const rejectFormRef = ref();

// Export loading state
const exportLoading = ref(false);

// Initialize task instance options
async function loadTaskInstances() {
  try {
    const res = await listForCombo(ssId.value);
    taskInstanceOptions.value = res || [];
  } catch {
    message.error('获取任务实例失败');
  }
}

// Load bank tree when task template changes
async function loadBankTree(taskTemplateId: string, _dataDate: string) {
  try {
    const summaryTypeId = '1104';
    const treeRes = await getInstTree({
      summaryTypeId,
      taskTemplateId,
      ssId: ssId.value,
    });
    bankTreeData.value = (treeRes as any).treeData || [];
  } catch {
    message.error('获取机构树失败');
    bankTreeData.value = [];
  }
}

watch(selectedTaskInstance, (newVal) => {
  if (newVal) {
    const task = taskInstanceOptions.value.find(
      (t) => `${t.taskTemplateId}_${t.dataDate}` === newVal,
    );
    if (task) {
      queryParams.value.taskTemplateId = task.taskTemplateId;
      queryParams.value.dataDate = task.dataDate;
      loadBankTree(task.taskTemplateId, task.dataDate);
    }
  } else {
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
  schema: querySchema(),
  commonConfig: {
    labelWidth: 100,
    componentProps: {
      allowClear: true,
    },
  },
  wrapperClass: 'grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4',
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
  proxyConfig: {
    ajax: {
      query: async ({ page }: { page: any }) => {
        const res = await listReportStatus({
          ssId: ssId.value,
          inputStatus: 'OVER',
          taskTemplateId: queryParams.value.taskTemplateId,
          dataDate: queryParams.value.dataDate,
          bankId: selectedBankId.value,
          reportId: queryParams.value.reportId,
          pageNum: page.currentPage,
          pageSize: page.pageSize,
        });
        return res;
      },
    },
  },
  pagerConfig: {},
  rowConfig: {
    keyField: 'brsId',
  },
  id: 'beehive-reportStatus-callback',
};

const [BasicTable, tableApi] = useVbenVxeGrid({
  formOptions,
  gridOptions,
});

function handleQuery() {
  tableApi.query();
}

function resetQuery() {
  selectedTaskInstance.value = undefined;
  selectedBankId.value = undefined;
  queryParams.value.reportId = undefined;
  queryParams.value.taskTemplateId = undefined;
  queryParams.value.dataDate = undefined;
  tableApi.formApi.resetForm();
  handleQuery();
}

/** 查看按钮操作 */
function handleView(row: ReportStatusRecord) {
  router.push({
    path: '../reportData/view',
    query: {
      reportId: row.reportId,
      bankId: row.bankId,
      dataDate: row.dataDate,
      taskTemplateId: row.taskTemplateId,
    },
  });
}

/** 单个打回按钮操作 */
function handleReject(row: ReportStatusRecord) {
  rejectForm.value = {
    passOrNotInfo: '',
    brsIds: [row.brsId],
    isBatch: false,
  };
  rejectDialogVisible.value = true;
}

/** 批量打回按钮操作 */
function handleBatchReject() {
  const selectedRows = tableApi.grid.getCheckboxRecords();
  if (selectedRows.length === 0) {
    message.warning('请至少选择一条记录');
    return;
  }
  rejectForm.value = {
    passOrNotInfo: '',
    brsIds: selectedRows.map((r) => r.brsId),
    isBatch: true,
  };
  rejectDialogVisible.value = true;
}

/** 提交打回 */
function submitReject() {
  rejectFormRef.value
    .validate()
    .then(async () => {
      try {
        await batchCallbackReportStatus({
          brsIds: rejectForm.value.brsIds,
          passOrNotInfo: rejectForm.value.passOrNotInfo,
        });
        rejectDialogVisible.value = false;
        message.success(rejectForm.value.isBatch ? '批量打回成功' : '打回成功');
        handleQuery();
      } catch {
        message.error('打回失败');
      }
    })
    .catch(() => {});
}

/** 导出按钮操作 */
async function handleExport() {
  try {
    exportLoading.value = true;
    const blob = await exportReportStatus({
      ssId: ssId.value,
      inputStatus: 'OVER',
      taskTemplateId: queryParams.value.taskTemplateId,
      dataDate: queryParams.value.dataDate,
      bankId: selectedBankId.value,
      reportId: queryParams.value.reportId,
    });
    const url = window.URL.createObjectURL(new Blob([blob as any]));
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', `reportStatus_${Date.now()}.xlsx`);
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

loadTaskInstances();
</script>

<template>
  <Page :auto-content-height="true">
    <BasicTable table-title="报表打回列表">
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

      <template #form-reportId>
        <Select
          v-model:value="queryParams.reportId"
          placeholder="请输入报表ID"
          style="width: 200px"
          show-search
          allow-clear
          :filter-option="
            (input: string, option: any) =>
              option.value.toLowerCase().includes(input.toLowerCase())
          "
        />
      </template>

      <template #toolbar-tools>
        <Space>
          <Button
            type="primary"
            :disabled="!selectedBankId"
            @click="handleQuery"
          >
            查询
          </Button>
          <Button @click="resetQuery">重置</Button>
          <Button
            danger
            :disabled="!vxeCheckboxChecked(tableApi)"
            @click="handleBatchReject"
          >
            <template #icon><RollbackOutlined /></template>
            批量打回
          </Button>
          <Button
            type="primary"
            class="bg-orange-500"
            :loading="exportLoading"
            @click="handleExport"
          >
            <template #icon><DownloadOutlined /></template>
            导出
          </Button>
        </Space>
      </template>

      <template #dataDate="{ row }">
        <Tag color="default">{{ row.dataDate }}</Tag>
      </template>

      <template #inputStatus="{ row }">
        <Tag v-if="row.inputStatus === 'OVER'" color="success">已完成</Tag>
        <Tag v-else>{{ row.inputStatus }}</Tag>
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
          <Button type="link" size="small" @click="handleView(row)">
            <template #icon><EyeOutlined /></template>
            查看
          </Button>
          <Button type="link" size="small" danger @click="handleReject(row)">
            <template #icon><RollbackOutlined /></template>
            打回
          </Button>
        </Space>
      </template>
    </BasicTable>

    <Modal
      v-model:visible="rejectDialogVisible"
      title="请输入打回原因"
      @ok="submitReject"
    >
      <Form ref="rejectFormRef" :model="rejectForm">
        <FormItem
          label="打回原因"
          name="passOrNotInfo"
          :rules="[
            { required: true, message: '请输入打回原因' },
            { min: 2, max: 200, message: '长度在 2 到 200 个字符' },
          ]"
        >
          <Input.TextArea
            v-model:value="rejectForm.passOrNotInfo"
            placeholder="请输入打回原因"
            :rows="4"
            :maxlength="200"
            show-count
          />
        </FormItem>
      </Form>
    </Modal>
  </Page>
</template>

<style scoped>
.bg-orange-500 {
  background-color: #f59e0b;
}
</style>
