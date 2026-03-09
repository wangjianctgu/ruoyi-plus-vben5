<script setup lang="ts">
import { computed, h, onMounted, reactive, ref } from 'vue';
import { useRoute, useRouter } from 'vue-router';

import { Page } from '@vben/common-ui';
import { useTabs } from '@vben/hooks';

import {
  Col,
  Divider,
  Form,
  FormItem,
  Input,
  message,
  Row,
  Select,
  Switch,
  Table,
  TimePicker,
} from 'ant-design-vue';

import { addJob, jobInfo, updateJob } from '#/api/owl/job';
import { taskList } from '#/api/owl/task';
import { workCalendarListAll } from '#/api/system/workCalendar';
import { getDictOptions } from '#/utils/dict';
import { useRefreshStore } from '@vben/stores';

const router = useRouter();
const route = useRoute();
const { closeCurrentTab } = useTabs();
const refreshStore = useRefreshStore();
const formRef = ref();
const buttonLoading = ref(false);
const openType = ref<'add' | 'update'>('add');

// 字典数据
const dictList = {
  owl_run_freq: getDictOptions('owl_run_freq'),
  owl_calendar_flag: getDictOptions('owl_calendar_flag'),
  owl_server_node: getDictOptions('owl_server_node'),
  owl_task_type: getDictOptions('owl_task_type'),
};

const formState = reactive<any>({
  jobId: undefined,
  jobName: undefined,
  runFreq: undefined,
  dayOffset: undefined,
  timeOffset: undefined,
  autoRegFlag: undefined,
  calendarId: undefined,
  calendarFlag: undefined,
  serverNode: undefined,
  serialFlag: '1',
  taskSubList: [],
});

const calendarList = ref<any[]>([]);
const dayOffsetList = ref<number[]>([]);

// 任务相关
const showSearch = ref(true);
const tasks = ref<any[]>([]);
const taskTotal = ref(0);
const queryTaskParams = reactive({
  pageNum: 1,
  pageSize: 5,
  taskId: undefined,
  taskName: undefined,
  taskType: undefined,
});

// 已选任务相关
const selectedTaskIds = ref<Set<string>>(new Set());
const selectionLeftTasks = ref<any[]>([]);
const selectionRightTasks = ref<any[]>([]);
const leftTableRef = ref();

const rules = {
  jobId: [
    {
      required: true,
      message: '流程编号不能为空',
      trigger: 'blur',
      type: 'string',
    },
  ],
  jobName: [
    {
      required: true,
      message: '流程名称不能为空',
      trigger: 'blur',
      type: 'string',
    },
  ],
  runFreq: [
    {
      required: true,
      message: '频度不能为空',
      trigger: 'change',
      type: 'string',
    },
  ],
  serverNode: [
    {
      required: true,
      message: '服务器节点不能为空',
      trigger: 'change',
      type: 'string',
    },
  ],
  autoRegFlag: [
    {
      required: true,
      message: '是否启动自动运行不能为空',
      trigger: 'change',
      type: 'string',
    },
  ],
  timeOffset: [
    {
      required: true,
      message: '开始时间不能为空',
      trigger: 'change',
      type: 'string',
    },
  ],
} as const;

// 计算属性
const canMoveSelectedUp = computed(() => {
  return (
    selectionLeftTasks.value &&
    selectionLeftTasks.value.length > 0 &&
    !selectionLeftTasks.value.some((task) => {
      const index = formState.taskSubList.findIndex(
        (item: any) => item.taskId === task.taskId,
      );
      return index === 0;
    })
  );
});

const canMoveSelectedDown = computed(() => {
  return (
    selectionLeftTasks.value &&
    selectionLeftTasks.value.length > 0 &&
    !selectionLeftTasks.value.some((task) => {
      const index = formState.taskSubList.findIndex(
        (item: any) => item.taskId === task.taskId,
      );
      return index === formState.taskSubList.length - 1;
    })
  );
});

// 下拉框过滤
function filterOption(input: string, option: any) {
  return option.label.toLowerCase().includes(input.toLowerCase());
}

// 查询所需下拉
async function getSelectList() {
  try {
    const calendarRes = await workCalendarListAll();
    calendarList.value =
      calendarRes?.map((item) => ({
        label: `${item.calendarId}(${item.calendarName})`,
        value: item.calendarId,
      })) || [];
  } catch (error) {
    console.error('获取下拉列表失败', error);
  }
}

// 查询任务列表
async function getTaskList() {
  try {
    const response = await taskList({
      ...queryTaskParams,
      pageNum: queryTaskParams.pageNum,
      pageSize: queryTaskParams.pageSize,
    });
    // 过滤掉已选任务
    tasks.value = (response.rows || []).filter(
      (item: any) => !selectedTaskIds.value.has(item.taskId),
    );
    taskTotal.value = response.total || 0;
  } catch (error) {
    console.error('获取任务列表失败', error);
  }
}

// 查询流程详情
async function getJob(jobId: string) {
  try {
    const response = await jobInfo(jobId);
    Object.assign(formState, response);
    if (response.taskSubList) {
      formState.taskSubList = response.taskSubList;
      updateSelectedTaskIds();
      sortTaskSubList();
    }
    handleRunFreqChange(response.runFreq);
  } catch (error) {
    console.error('获取流程详情失败', error);
  }
}

// 关闭按钮
async function close() {
  // 设置刷新标记，让列表页面刷新
  refreshStore.setRefresh('/owl/job');
  await closeCurrentTab();
}

// 任务查询
function handleTaskQuery() {
  queryTaskParams.pageNum = 1;
  getTaskList();
}

// 重置查询
function resetQuery() {
  Object.assign(queryTaskParams, {
    pageNum: 1,
    pageSize: 5,
    taskId: undefined,
    taskName: undefined,
    taskType: undefined,
  });
  getTaskList();
}

// 提交表单
async function submitForm() {
  try {
    await formRef.value.validate();
    updateTaskOrder();
    buttonLoading.value = true;
    if (openType.value === 'update') {
      await updateJob(formState);
      // message.success('修改成功');
    } else {
      await addJob(formState);
      // message.success('新增成功');
    }
    // close();
  } catch (error: any) {
    if (error.errorFields) {
      return;
    }
    console.error('提交失败', error);
  } finally {
    buttonLoading.value = false;
  }
}

// 频度变化
function handleRunFreqChange(value: string) {
  dayOffsetList.value = [];
  switch (value) {
    case 'D': {
      dayOffsetList.value = Array.from({ length: 28 }, (_, i) => i + 1);
      break;
    }
    case 'T': {
      dayOffsetList.value = Array.from({ length: 7 }, (_, i) => i + 1);
      break;
    }
    case 'W': {
      dayOffsetList.value = Array.from({ length: 6 }, (_, i) => i + 1);
      break;
    }
    default: {
      dayOffsetList.value = Array.from({ length: 28 }, (_, i) => i + 1);
      break;
    }
  }
  if (openType.value === 'add') {
    formState.dayOffset = undefined;
  }
}

// 已选任务选择变更
function handleLeftTaskSelectionChange(selection: any[]) {
  selectionLeftTasks.value = selection;
}

// 待选任务选择变更
function handleRightTaskSelectionChange(selection: any[]) {
  selectionRightTasks.value = selection;
}

// 添加任务
function handleRightArrow() {
  if (selectionRightTasks.value && selectionRightTasks.value.length > 0) {
    const newTasks = selectionRightTasks.value.filter(
      (item: any) => !selectedTaskIds.value.has(item.taskId),
    );

    if (newTasks.length === 0) {
      message.warning('所选任务已存在于已选任务列表中');
      return;
    }

    let maxTaskOrder = 0;
    if (formState.taskSubList && formState.taskSubList.length > 0) {
      maxTaskOrder = Math.max(
        ...formState.taskSubList.map((t: any) => Number(t.taskOrder) || 0),
      );
    }

    newTasks.forEach((task: any, index: number) => {
      task.taskOrder = maxTaskOrder + 10 * (index + 1);
      task.runnableFlag = task.runnableFlag || '1';
      selectedTaskIds.value.add(task.taskId);
    });

    formState.taskSubList = formState.taskSubList.concat(newTasks);
    tasks.value = tasks.value.filter(
      (item: any) => !selectedTaskIds.value.has(item.taskId),
    );
    selectionRightTasks.value = [];
    sortTaskSubList();
  } else {
    message.error('请先勾选要添加的任务');
  }
}

// 移除任务
function handleLeftArrow() {
  if (!selectionLeftTasks.value || selectionLeftTasks.value.length === 0) {
    message.error('请先勾选要取消选中的任务');
    return;
  }

  const removedTaskIds = new Set(
    selectionLeftTasks.value.map((task: any) => task.taskId),
  );
  formState.taskSubList = formState.taskSubList.filter(
    (item: any) => !removedTaskIds.has(item.taskId),
  );
  updateSelectedTaskIds();
  selectionLeftTasks.value = [];
  getTaskList();
  updateTaskOrder();
}

// 上移选中
function moveSelectedUp() {
  if (!selectionLeftTasks.value || selectionLeftTasks.value.length === 0) {
    message.error('请先勾选要上移的任务');
    return;
  }

  const selectedIndices = selectionLeftTasks.value
    .map((task: any) => {
      return formState.taskSubList.findIndex(
        (item: any) => item.taskId === task.taskId,
      );
    })
    .filter((index: number) => index > 0)
    .sort((a: number, b: number) => a - b);

  if (selectedIndices.length === 0) {
    message.warning('选中的任务已在最顶部，无法上移');
    return;
  }

  for (const index of selectedIndices) {
    if (index > 0) {
      swapTasks(index, index - 1);
    }
  }

  updateTaskOrder();
}

// 下移选中
function moveSelectedDown() {
  if (!selectionLeftTasks.value || selectionLeftTasks.value.length === 0) {
    message.error('请先勾选要下移的任务');
    return;
  }

  const selectedIndices = selectionLeftTasks.value
    .map((task: any) => {
      return formState.taskSubList.findIndex(
        (item: any) => item.taskId === task.taskId,
      );
    })
    .filter((index: number) => index < formState.taskSubList.length - 1)
    .sort((a: number, b: number) => b - a);

  if (selectedIndices.length === 0) {
    message.warning('选中的任务已在最底部，无法下移');
    return;
  }

  for (const index of selectedIndices) {
    if (index < formState.taskSubList.length - 1) {
      swapTasks(index, index + 1);
    }
  }

  updateTaskOrder();
}

// 交换任务
function swapTasks(index1: number, index2: number) {
  const temp = formState.taskSubList[index1];
  formState.taskSubList.splice(index1, 1);
  formState.taskSubList.splice(index2, 0, temp);
}

// 上移
function moveUp(index: number) {
  if (index > 0) {
    swapTasks(index, index - 1);
    updateTaskOrder();
  }
}

// 下移
function moveDown(index: number) {
  if (index < formState.taskSubList.length - 1) {
    swapTasks(index, index + 1);
    updateTaskOrder();
  }
}

// 更新已选任务ID集合
function updateSelectedTaskIds() {
  selectedTaskIds.value = new Set(
    formState.taskSubList.map((task: any) => task.taskId),
  );
}

// 排序任务
function sortTaskSubList() {
  formState.taskSubList.sort((a: any, b: any) => {
    return (Number(a.taskOrder) || 0) - (Number(b.taskOrder) || 0);
  });
}

// 更新任务顺序
function updateTaskOrder() {
  formState.taskSubList.forEach((task: any, index: number) => {
    task.taskOrder = (index + 1) * 10;
  });
}

onMounted(async () => {
  const jobId = route.params.jobId as string;
  if (jobId) {
    openType.value = 'update';
    await getJob(jobId);
  } else {
    openType.value = 'add';
    Object.assign(formState, {
      jobId: undefined,
      jobName: undefined,
      runFreq: undefined,
      dayOffset: undefined,
      timeOffset: undefined,
      autoRegFlag: undefined,
      calendarId: undefined,
      calendarFlag: undefined,
      serverNode: undefined,
      taskSubList: [],
    });
    dayOffsetList.value = [];
  }
  getSelectList();
  getTaskList();
});
</script>

<template>
  <Page
    :title="openType === 'update' ? '修改定时流程管理' : '添加定时流程管理'"
    auto-content-height
    class="bg-background-deep"
  >
    <Row :gutter="20">
      <!-- 左侧必要信息 -->
      <Col :span="8">
        <Divider orientation="center">必要信息</Divider>
        <Form
          ref="formRef"
          :model="formState"
          :rules="rules"
          :label-col="{ span: 8 }"
          :wrapper-col="{ span: 16 }"
        >
          <FormItem label="流程编号" name="jobId">
            <Input
              v-model:value="formState.jobId"
              placeholder="请输入定时流程编号"
            />
          </FormItem>

          <FormItem label="流程名称" name="jobName">
            <Input
              v-model:value="formState.jobName"
              placeholder="请输入定时流程名称"
            />
          </FormItem>

          <FormItem label="频度" name="runFreq">
            <Select
              v-model:value="formState.runFreq"
              placeholder="请选择频度"
              :options="dictList.owl_run_freq"
              @change="handleRunFreqChange"
            />
          </FormItem>

          <FormItem label="偏移天数" name="dayOffset">
            <Select
              v-model:value="formState.dayOffset"
              placeholder="请选择偏移天数"
              :options="
                dayOffsetList.map((item) => ({
                  label: item,
                  value: item,
                }))
              "
            />
          </FormItem>

          <FormItem label="开始时间" name="timeOffset">
            <TimePicker
              v-model:value="formState.timeOffset"
              format="HH:mm:ss"
              value-format="HH:mm:ss"
              placeholder="请选择时间"
              style="width: 100%"
            />
          </FormItem>

          <FormItem label="自动运行" name="autoRegFlag">
            <Switch
              :checked="formState.autoRegFlag === '0'"
              checked-children="已启动"
              un-checked-children="未启动"
              @change="
                (checked: boolean) =>
                  (formState.autoRegFlag = checked ? '0' : '1')
              "
            />
          </FormItem>

          <FormItem label="日历编号" name="calendarId">
            <Select
              v-model:value="formState.calendarId"
              placeholder="请选择工作日历编号"
              show-search
              :filter-option="filterOption"
              :options="calendarList"
            />
          </FormItem>

          <FormItem label="节假日逻辑" name="calendarFlag">
            <Select
              v-model:value="formState.calendarFlag"
              placeholder="请选择节假日逻辑"
              :options="dictList.owl_calendar_flag"
            />
          </FormItem>

          <FormItem label="服务器节点" name="serverNode">
            <Select
              v-model:value="formState.serverNode"
              placeholder="请选择服务器节点"
              :options="dictList.owl_server_node"
            />
          </FormItem>

          <div class="dialog-footer">
            <a-button
              :loading="buttonLoading"
              type="primary"
              @click="submitForm"
            >
              保 存
            </a-button>
            <a-button @click="close">返 回</a-button>
          </div>
        </Form>
      </Col>

      <!-- 右侧任务选择 -->
      <Col :span="16">
        <Row>
          <!-- 待选任务 -->
          <Col :span="24">
            <Divider orientation="center">待选任务</Divider>
            <Form
              :model="queryTaskParams"
              layout="inline"
              v-show="showSearch"
              class="search-form"
            >
              <FormItem label="任务编号">
                <Input
                  v-model:value="queryTaskParams.taskId"
                  placeholder="请输入任务编号"
                  allow-clear
                  style="width: 150px"
                  @keyup.enter="handleTaskQuery"
                />
              </FormItem>
              <FormItem label="任务名称">
                <Input
                  v-model:value="queryTaskParams.taskName"
                  placeholder="请输入任务名称"
                  allow-clear
                  style="width: 150px"
                  @keyup.enter="handleTaskQuery"
                />
              </FormItem>
              <FormItem label="任务类型">
                <Select
                  v-model:value="queryTaskParams.taskType"
                  placeholder="请选择任务类型"
                  allow-clear
                  style="width: 130px"
                  :options="dictList.owl_task_type"
                />
              </FormItem>
              <FormItem>
                <a-button type="primary" @click="handleTaskQuery">
                  搜索
                </a-button>
                <a-button @click="resetQuery">重置</a-button>
              </FormItem>
            </Form>
            <Table
              :columns="[
                {
                  title: '任务编号',
                  dataIndex: 'taskId',
                  ellipsis: true,
                },
                {
                  title: '任务名称',
                  dataIndex: 'taskName',
                  ellipsis: true,
                },
                {
                  title: '任务类型',
                  dataIndex: 'taskType',
                  width: 100,
                  customRender: ({ record }: { record: any }) => {
                    const dictOption = dictList.owl_task_type.find(
                      (item: any) => item.value === record.taskType,
                    );
                    return dictOption ? dictOption.label : record.taskType;
                  },
                },
                {
                  title: 'ok文件标识类型',
                  dataIndex: 'checkFlagType',
                  width: 120,
                },
              ]"
              :data-source="tasks"
              :pagination="{
                current: queryTaskParams.pageNum,
                pageSize: queryTaskParams.pageSize,
                total: taskTotal,
                showSizeChanger: true,
                showQuickJumper: true,
                pageSizeOptions: ['5', '10', '20', '30', '50'],
                onChange: (page: number, pageSize: number) => {
                  queryTaskParams.pageNum = page;
                  queryTaskParams.pageSize = pageSize;
                  getTaskList();
                },
              }"
              :row-key="(record: any) => record.taskId"
              :row-selection="{
                selectedRowKeys: selectionRightTasks.map((t) => t.taskId),
                onChange: (selectedRowKeys: string[], selectedRows: any[]) => {
                  selectionRightTasks = selectedRows;
                },
              }"
              size="small"
              bordered
            />
          </Col>

          <!-- 中间按钮区域 -->
          <Col :span="24" style="margin: 10px 0; text-align: center">
            <a-radio-group
              v-model:value="formState.serialFlag"
              style="margin-right: 20px"
            >
              <a-radio-button value="1">串行</a-radio-button>
              <a-radio-button value="2">并行</a-radio-button>
            </a-radio-group>
            <a-button
              type="primary"
              @click="handleRightArrow"
              style="margin-right: 10px"
            >
              添加到已选任务
            </a-button>
            <a-button
              type="primary"
              @click="handleLeftArrow"
              style="margin-right: 10px"
            >
              移除已选任务
            </a-button>
            <a-button
              type="primary"
              @click="moveSelectedUp"
              style="margin-right: 10px"
              :disabled="!canMoveSelectedUp"
            >
              上移选中
            </a-button>
            <a-button
              type="primary"
              @click="moveSelectedDown"
              :disabled="!canMoveSelectedDown"
            >
              下移选中
            </a-button>
          </Col>

          <!-- 已选任务 -->
          <Col :span="24">
            <Divider orientation="center">已选任务</Divider>
            <Table
              ref="leftTableRef"
              :columns="[
                {
                  title: '序号',
                  width: 60,
                  customRender: ({ index }: { index: number }) => index + 1,
                },
                {
                  title: '任务编号',
                  dataIndex: 'taskId',
                  ellipsis: true,
                },
                {
                  title: '任务名称',
                  dataIndex: 'taskName',
                  ellipsis: true,
                },
                {
                  title: '任务类型',
                  dataIndex: 'taskType',
                  width: 100,
                  customRender: ({ record }: { record: any }) => {
                    const dictOption = dictList.owl_task_type.find(
                      (item: any) => item.value === record.taskType,
                    );
                    return dictOption ? dictOption.label : record.taskType;
                  },
                },
                {
                  title: 'ok文件标识类型',
                  dataIndex: 'checkFlagType',
                  width: 120,
                },
                {
                  title: '是否启用',
                  width: 100,
                  customRender: ({ record }: { record: any }) => {
                    return h(Switch, {
                      checked: record.runnableFlag === '1',
                      'onUpdate:checked': (checked: boolean) => {
                        record.runnableFlag = checked ? '1' : '0';
                      },
                    });
                  },
                },
                {
                  title: '操作',
                  width: 120,
                  customRender: ({
                    record,
                    index,
                  }: {
                    record: any;
                    index: number;
                  }) => {
                    return h(
                      'div',
                      { style: { display: 'flex', gap: '4px' } },
                      [
                        h(
                          'a',
                          {
                            onClick: () => moveUp(index),
                            style: {
                              cursor: index === 0 ? 'not-allowed' : 'pointer',
                              color: index === 0 ? '#ccc' : '#1890ff',
                            },
                          },
                          '上移',
                        ),
                        h(
                          'a',
                          {
                            onClick: () => moveDown(index),
                            style: {
                              cursor:
                                index === formState.taskSubList.length - 1
                                  ? 'not-allowed'
                                  : 'pointer',
                              color:
                                index === formState.taskSubList.length - 1
                                  ? '#ccc'
                                  : '#1890ff',
                            },
                          },
                          '下移',
                        ),
                      ],
                    );
                  },
                },
              ]"
              :data-source="formState.taskSubList"
              :pagination="false"
              :row-key="(record: any) => record.taskId"
              :row-selection="{
                selectedRowKeys: selectionLeftTasks.map((t) => t.taskId),
                onChange: (selectedRowKeys: string[], selectedRows: any[]) => {
                  selectionLeftTasks = selectedRows;
                },
              }"
              size="small"
              bordered
            />
          </Col>
        </Row>
      </Col>
    </Row>
  </Page>
</template>

<style>
.bg-background-deep {
  background-color: hsl(0deg 0% 100%) !important;
}

.dialog-footer {
  text-align: right;
  margin-top: 20px;
}

.search-form {
  margin-bottom: 16px;
}
</style>
