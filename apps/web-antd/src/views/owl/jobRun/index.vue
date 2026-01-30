<script setup lang="ts">
import type { Job, JobOnlyRun } from '#/api/owl/job/model';
import type { JobLogger } from '#/api/owl/owlJobLogger/model';
import type { JobTask } from '#/api/owl/jobRun/model';

import { computed, onBeforeUnmount, ref } from 'vue';

import { Page } from '@vben/common-ui';

import {
  DatePicker,
  Input,
  message,
  Modal,
  Popconfirm,
  Select,
  Space,
  Switch,
  Table,
  Tag,
} from 'ant-design-vue';

import dayjs, { Dayjs } from 'dayjs';

import { jobOnlyRun } from '#/api/owl/jobOnlyRun';
import { listJobLogger } from '#/api/owl/owlJobLogger';
import { jobRun, queryTaskList } from '#/api/owl/jobRun';

const RangePicker = DatePicker.RangePicker;

// 频度选项
const freqList = [
  { key: 'D', value: '日' },
  { key: 'M', value: '月' },
  { key: 'Q', value: '季' },
  { key: 'Y', value: '年' },
];

// 流程补跑参数
const runJob = ref({
  freq: 'D',
  dataDate: [dayjs().format('YYYY-MM-DD'), dayjs().format('YYYY-MM-DD')],
});

// 自动刷新
const autoRefresh = ref(true);
let autoQueryInterval: ReturnType<typeof setInterval> | null = null;

// 显示搜索条件
const showSearch = ref(true);

// 流程列表相关
const loading = ref(false);
const jobList = ref<JobOnlyRun[]>([]);
const total = ref(0);
const selectedJobId = ref<string>('');
const selectedRowKeys = ref<string[]>([]);

// 流程查询参数
const queryParams = ref({
  pageNum: 1,
  pageSize: 10,
  jobId: undefined,
});

// 日志列表相关
const jobLoggerLoading = ref(false);
const jobLoggerList = ref<JobLogger[]>([]);
const jobLoggerTotal = ref(0);
const selectedLoggerIds = ref<string[]>([]);

// 日志查询参数
const jobLoggerQueryParams = ref({
  pageNum: 1,
  pageSize: 10,
  taskRunType: 1,
  runStatus: undefined,
  beginTime: undefined,
  jobId: undefined,
});

// 错误详情弹窗
const errorModalVisible = ref(false);
const errorInfo = ref('');

// 表格列定义
const jobColumns = [
  {
    title: '流程编号',
    dataIndex: 'jobId',
    key: 'jobId',
    width: 120,
  },
  {
    title: '流程名称',
    dataIndex: 'jobName',
    key: 'jobName',
    width: 200,
  },
  {
    title: '频度',
    dataIndex: 'runFreq',
    key: 'runFreq',
    width: 100,
  },
  {
    title: '服务器节点',
    dataIndex: 'serverNode',
    key: 'serverNode',
    width: 120,
  },
  {
    title: '是否已启动',
    dataIndex: 'autoRegFlag',
    key: 'autoRegFlag',
    width: 100,
  },
];

const loggerColumns = [
  {
    title: '流程编号',
    dataIndex: 'jobId',
    key: 'jobId',
    width: 120,
    ellipsis: true,
  },
  {
    title: '任务编号',
    dataIndex: 'taskId',
    key: 'taskId',
    width: 120,
    ellipsis: true,
  },
  {
    title: '数据日期',
    dataIndex: 'dataDate',
    key: 'dataDate',
    width: 120,
    ellipsis: true,
  },
  {
    title: '运行状态',
    dataIndex: 'runStatus',
    key: 'runStatus',
    width: 100,
    ellipsis: true,
  },
  {
    title: '运行时间',
    dataIndex: 'beginTime',
    key: 'beginTime',
    width: 160,
    ellipsis: true,
  },
  {
    title: '结束时间',
    dataIndex: 'endTime',
    key: 'endTime',
    width: 160,
    ellipsis: true,
  },
  {
    title: '错误信息',
    dataIndex: 'errorMsg',
    key: 'errorMsg',
    width: 150,
    ellipsis: true,
  },
  {
    title: '错误详情',
    dataIndex: 'errorStackInfo',
    key: 'errorStackInfo',
    width: 100,
  },
];

// 自动刷新控制
function autoRefreshChange(checked: boolean) {
  autoRefresh.value = checked;
  if (checked) {
    startAutoQuery();
  } else {
    stopAutoQuery();
  }
}

function startAutoQuery(data?: any) {
  stopAutoQuery();
  autoQueryInterval = setInterval(() => {
    autoGetJobLoggerList(data);
  }, 1000);
}

function autoGetJobLoggerList(data?: any) {
  listJobLogger(jobLoggerQueryParams.value).then((response) => {
    jobLoggerList.value = response.rows;
    jobLoggerTotal.value = response.total;

    // 判断是否存在任务状态不为running的记录，如果有则停止自动刷新
    if (data && data.workId && data.endDataDate) {
      const nonRunningTasks = jobLoggerList.value.filter(
        (task) =>
          (task.jobId === data.workId &&
            task.taskId === data.taskId &&
            task.dataDate === data.endDataDate &&
            task.runStatus === 'success') ||
          task.runStatus === 'fail',
      );

      if (nonRunningTasks.length > 0) {
        stopAutoQuery();
        autoRefresh.value = false;
        message.success('任务已结束');
      }
    }
  });
}

function stopAutoQuery() {
  if (autoQueryInterval) {
    clearInterval(autoQueryInterval);
    autoQueryInterval = null;
  }
}

// 查询流程列表
function getList() {
  loading.value = true;
  jobOnlyRun(queryParams.value)
    .then((response) => {
      jobList.value = response.rows;
      total.value = response.total;
    })
    .finally(() => {
      loading.value = false;
    });
}

// 查询日志列表
function getJobLoggerList() {
  jobLoggerLoading.value = true;
  listJobLogger(jobLoggerQueryParams.value)
    .then((response) => {
      jobLoggerList.value = response.rows;
      jobLoggerTotal.value = response.total;
    })
    .finally(() => {
      jobLoggerLoading.value = false;
    });
}

// 显示错误详情弹窗
function handleErrorMsg(error: string) {
  errorInfo.value = error;
  errorModalVisible.value = true;
}

// 搜索按钮操作
function handleQuery() {
  queryParams.value.pageNum = 1;
  getList();
}

// 重置按钮操作
function resetQuery() {
  queryParams.value.jobId = undefined;
  handleQuery();
}

// 日志搜索按钮操作
function jobLoggerHandleQuery() {
  jobLoggerQueryParams.value.pageNum = 1;
  getJobLoggerList();
}

// 日志重置按钮操作
function jobLoggerResetQuery() {
  jobLoggerQueryParams.value.beginTime = undefined;
  jobLoggerHandleQuery();
}

// 流程表格单选
function handleJobRowSelection(selectedKeys: string[], selectedRows: JobOnlyRun[]) {
  selectedRowKeys.value = selectedKeys;
  if (selectedRows.length > 0) {
    selectedJobId.value = selectedRows[0].jobId!;
    jobLoggerQueryParams.value.jobId = selectedRows[0].jobId;
    getJobLoggerList();
  }
}

// 双击补跑流程
function handleRowDblclick(record: JobOnlyRun) {
  selectedRowKeys.value = [record.jobId!];
  selectedJobId.value = record.jobId!;
  jobLoggerQueryParams.value.jobId = record.jobId;
  getJobLoggerList();
}

// 日志表格多选
function handleLoggerRowSelection(selectedKeys: string[]) {
  selectedLoggerIds.value = selectedKeys;
}

// 删除日志
function handleDelete() {
  if (selectedLoggerIds.value.length === 0) {
    message.warning('请选择要删除的记录');
    return;
  }

  Modal.confirm({
    title: '提示',
    okType: 'danger',
    content: `确认删除选中的${selectedLoggerIds.value.length}条记录吗？`,
    onOk: async () => {
      // 这里需要调用删除接口
      message.success('删除成功');
      getJobLoggerList();
    },
  });
}

// 流程补跑
async function handleJobRun() {
  if (selectedJobId.value) {
    const data = {
      workId: selectedJobId.value,
      freq: runJob.value.freq,
      startDataDate: runJob.value.dataDate[0],
      endDataDate: runJob.value.dataDate[1],
    };

    try {
      const tasks = await queryTaskList(selectedJobId.value);
      if (tasks.length > 0) {
        data.taskId = tasks[tasks.length - 1].taskId!;
        await jobRun(data);
        jobLoggerQueryParams.value.jobId = data.workId;
        startAutoQuery(data);
        autoRefresh.value = true;
        message.success('开始执行');
      }
    } catch (error) {
      console.error('执行失败:', error);
    }
  } else {
    message.warning('请选择需要执行的流程');
  }
}

// 分页变化
function handleJobPageChange(page: number, pageSize: number) {
  queryParams.value.pageNum = page;
  queryParams.value.pageSize = pageSize;
  getList();
}

function handleLoggerPageChange(page: number, pageSize: number) {
  jobLoggerQueryParams.value.pageNum = page;
  jobLoggerQueryParams.value.pageSize = pageSize;
  getJobLoggerList();
}

// 组件卸载时清理定时器
onBeforeUnmount(() => {
  stopAutoQuery();
});

// 初始化查询
getList();
</script>

<template>
  <Page auto-content-height>
    <div class="job-run-container">
      <!-- 顶部操作栏 -->
      <div class="toolbar">
        <Space size="middle">
          <div>
            <label style="margin-right: 8px">频度:</label>
            <Select
              v-model:value="runJob.freq"
              style="width: 120px"
              placeholder="请选择频度"
              :options="freqList.map((item) => ({ label: item.value, value: item.key }))"
            />
          </div>
          <div>
            <label style="margin-right: 8px">数据日期:</label>
            <RangePicker
              v-model:value="runJob.dataDate"
              format="YYYY-MM-DD"
              value-format="YYYY-MM-DD"
            />
          </div>
          <a-button type="primary" @click="handleJobRun">运行</a-button>
        </Space>
      </div>

      <!-- 双栏布局 -->
      <div class="table-container">
        <!-- 左侧：流程列表 -->
        <div class="left-panel">
          <div class="panel-title">流程列表（单选）</div>
          <div class="search-bar">
            <Space>
              <Input
                v-model:value="queryParams.jobId"
                placeholder="请输入流程编号/名称"
                style="width: 200px"
                allowClear
                @pressEnter="handleQuery"
              />
              <a-button type="primary" @click="handleQuery">搜索</a-button>
              <a-button @click="resetQuery">重置</a-button>
            </Space>
          </div>
          <Table
            :columns="jobColumns"
            :data-source="jobList"
            :loading="loading"
            :pagination="{
              current: queryParams.pageNum,
              pageSize: queryParams.pageSize,
              total: total,
              showSizeChanger: true,
              showTotal: (total) => `共 ${total} 条`,
            }"
            :row-selection="{
              type: 'radio',
              selectedRowKeys: selectedRowKeys,
              onChange: handleJobRowSelection,
            }"
            rowKey="jobId"
            size="small"
            @row-dblclick="handleRowDblclick"
            @change="handleJobPageChange"
          >
            <template #bodyCell="{ column, record }">
              <template v-if="column.key === 'runFreq'">
                <Tag color="blue">{{ record.runFreq }}</Tag>
              </template>
              <template v-if="column.key === 'serverNode'">
                <Tag color="green">{{ record.serverNode }}</Tag>
              </template>
              <template v-if="column.key === 'autoRegFlag'">
                <Tag :color="record.autoRegFlag === '1' ? 'success' : 'default'">
                  {{ record.autoRegFlag === '1' ? '是' : '否' }}
                </Tag>
              </template>
            </template>
          </Table>
        </div>

        <!-- 右侧：流程执行日志 -->
        <div class="right-panel">
          <div class="panel-title">流程执行日志</div>
          <div class="search-bar">
            <Space>
              <DatePicker
                v-model:value="jobLoggerQueryParams.beginTime"
                format="YYYY-MM-DD HH:mm:ss"
                value-format="YYYY-MM-DD HH:mm:ss"
                show-time
                placeholder="请选择运行时间"
                @change="jobLoggerHandleQuery"
              />
              <a-button type="primary" @click="jobLoggerHandleQuery">搜索</a-button>
              <a-button @click="jobLoggerResetQuery">重置</a-button>
              <Popconfirm
                title="确认删除选中的日志记录吗？"
                @confirm="handleDelete"
              >
                <a-button danger :disabled="selectedLoggerIds.length === 0">
                  删除
                </a-button>
              </Popconfirm>
              <Switch
                v-model:checked="autoRefresh"
                checked-children="自动刷新"
                un-checked-children="关闭刷新"
                @change="autoRefreshChange"
              />
            </Space>
          </div>
          <Table
            :columns="loggerColumns"
            :data-source="jobLoggerList"
            :loading="jobLoggerLoading"
            :pagination="{
              current: jobLoggerQueryParams.pageNum,
              pageSize: jobLoggerQueryParams.pageSize,
              total: jobLoggerTotal,
              showSizeChanger: true,
              showTotal: (total) => `共 ${total} 条`,
            }"
            :row-selection="{
              selectedRowKeys: selectedLoggerIds,
              onChange: handleLoggerRowSelection,
            }"
            rowKey="logicId"
            size="small"
            @change="handleLoggerPageChange"
          >
            <template #bodyCell="{ column, record }">
              <template v-if="column.key === 'runStatus'">
                <Tag :color="record.runStatus === 'success' ? 'success' : record.runStatus === 'fail' ? 'error' : 'processing'">
                  {{ record.runStatus }}
                </Tag>
              </template>
              <template v-if="column.key === 'errorStackInfo'">
                <a-button
                  v-if="record.errorStackInfo"
                  type="link"
                  size="small"
                  @click="handleErrorMsg(record.errorStackInfo)"
                >
                  错误详情
                </a-button>
              </template>
            </template>
          </Table>
        </div>
      </div>
    </div>

    <!-- 错误详情弹窗 -->
    <Modal
      v-model:open="errorModalVisible"
      title="错误信息"
      :footer="null"
      width="800px"
    >
      <pre class="error-info">{{ errorInfo }}</pre>
    </Modal>
  </Page>
</template>

<style scoped>
.job-run-container {
  padding: 16px;
}

.toolbar {
  margin-bottom: 20px;
  padding: 16px;
  background: #fff;
  border-radius: 4px;
}

.table-container {
  display: flex;
  gap: 16px;
  min-height: 600px;
}

.left-panel,
.right-panel {
  flex: 1;
  background: #fff;
  border-radius: 4px;
  padding: 16px;
}

.panel-title {
  font-size: 16px;
  font-weight: bold;
  margin-bottom: 16px;
}

.search-bar {
  margin-bottom: 16px;
}

.error-info {
  white-space: pre-wrap;
  word-wrap: break-word;
  background: #f5f5f5;
  padding: 16px;
  border-radius: 4px;
  max-height: 400px;
  overflow-y: auto;
}
</style>