<script setup lang="ts">
import { computed, onMounted, reactive, ref } from 'vue';
import { useRoute, useRouter } from 'vue-router';

import { Page } from '@vben/common-ui';

import {
  Col,
  Divider,
  Form,
  FormItem,
  Input,
  InputNumber,
  message,
  Row,
  Select,
  Textarea,
} from 'ant-design-vue';
import { useTabs } from '@vben/hooks';

import { queryListFilePath } from '#/api/owl/filePath';
import { queryListFtpServer } from '#/api/owl/ftpServer';
import {
  insertOrUpdate,
  taskInfo,
  taskTest as taskTestApi,
} from '#/api/owl/task';
import { querySimpleDatasourceList } from '#/api/system/datasource';
import { SqlEditor } from '#/components/sql-editor/index';

import { getDefaultScript as getDefaultScriptUtil } from './defaultScript';

const { closeCurrentTab } = useTabs();
const router = useRouter();
const route = useRoute();
const formRef = ref();
const buttonLoading = ref(false);
const openType = ref<'add' | 'update'>('add');
const taskDay = ref(0);
const taskHours = ref(23);
const taskMinutes = ref(45);

// 字典数据
const dictList = reactive({
  owl_task_type: [
    { label: '文件抽取', value: '1' },
    { label: '文件导出', value: '2' },
    { label: 'FTP取文件', value: '3' },
    { label: '数据库抽取', value: '4' },
    { label: '存储过程', value: '5' },
    { label: '操作系统批处理脚本', value: '6' },
    { label: 'ORACLE SQLLOADER', value: '7' },
    { label: 'Excel抽取', value: '8' },
    { label: 'java脚本', value: '9' },
    { label: '纯java脚本', value: '10' },
    { label: 'KettleJob', value: '11' },
    { label: 'djob-owlJob', value: '12' },
    { label: 'sqlList', value: '13' },
    { label: '数据转换', value: '14' },
  ],
});

const formState = reactive<any>({
  taskId: undefined,
  taskName: undefined,
  taskType: undefined,
  checkFlagType: undefined,
  ftpServerId: undefined,
  localDir: undefined,
  fileFlagName: undefined,
  dbSourceId: undefined,
  dbFlagSql: undefined,
  fileName: undefined,
  dbSql: undefined,
  clearDataSql: undefined,
  targetTable: undefined,
  configInfo: undefined,
  timeOut: undefined,
  serverName: undefined,
  retryTimes: undefined,
  ssId: undefined,
});
const checkFlagTypeList = ref<string[]>([]);
const ftpServerList = ref<any[]>([]);
const localDirList = ref<any[]>([]);
const datasourceListData = ref<any[]>([]);

const rules = {
  taskId: [
    {
      required: true,
      message: '任务编码不能为空',
      trigger: 'blur',
      type: 'string',
    },
  ],
  taskName: [
    {
      required: true,
      message: '任务名称不能为空',
      trigger: 'blur',
      type: 'string',
    },
  ],
  taskType: [
    {
      required: true,
      message: '任务类型不能为空',
      trigger: 'change',
      type: 'string',
    },
  ],
  checkFlagType: [
    {
      required: true,
      message: 'ok文件标识类型不能为空',
      trigger: 'change',
      type: 'string',
    },
  ],
} as const;

// 计算属性：控制字段显示
const isShowFtpDataSource = computed(() => {
  const { taskType, checkFlagType } = formState;
  return (
    (taskType === '1' &&
      ['无检查（远程）', '远程标识文件'].includes(checkFlagType)) ||
    (taskType === '3' &&
      ['无检查（远程）', '远程标识文件'].includes(checkFlagType)) ||
    (taskType === '6' &&
      ['无检查（远程）', '远程标识文件'].includes(checkFlagType)) ||
    (taskType === '7' &&
      ['无检查（远程）', '远程标识文件'].includes(checkFlagType)) ||
    (taskType === '8' &&
      ['无检查（远程）', '远程标识文件'].includes(checkFlagType)) ||
    (taskType === '9' && checkFlagType === '远程标识文件') ||
    (taskType === '10' && checkFlagType === '远程标识文件') ||
    (taskType === '11' &&
      ['无检查（远程）', '远程标识文件'].includes(checkFlagType))
  );
});

const isShowOkIdentifierName = computed(() => {
  const { taskType, checkFlagType } = formState;
  return (
    (taskType === '1' &&
      ['本地标识文件', '远程标识文件'].includes(checkFlagType)) ||
    (taskType === '3' && checkFlagType === '远程标识文件') ||
    (taskType === '5' && checkFlagType === '本地标识文件') ||
    (taskType === '6' &&
      ['本地标识文件', '远程标识文件'].includes(checkFlagType)) ||
    (taskType === '7' &&
      ['本地标识文件', '远程标识文件'].includes(checkFlagType)) ||
    (taskType === '8' &&
      ['本地标识文件', '远程标识文件'].includes(checkFlagType)) ||
    (taskType === '9' &&
      ['本地标识文件', '远程标识文件'].includes(checkFlagType)) ||
    (taskType === '10' &&
      ['本地标识文件', '远程标识文件'].includes(checkFlagType)) ||
    (taskType === '11' &&
      ['本地标识文件', '远程标识文件'].includes(checkFlagType)) ||
    (taskType === '12' && checkFlagType === '本地标识文件') ||
    (taskType === '13' && checkFlagType === '本地标识文件') ||
    (taskType === '14' && checkFlagType === '本地标识文件')
  );
});

const isShowLocalDirectory = computed(() => {
  const { taskType, checkFlagType } = formState;
  return (
    (taskType === '1' &&
      ['无检查（本地）', '本地标识文件'].includes(checkFlagType)) ||
    (taskType === '5' && checkFlagType === '本地标识文件') ||
    (taskType === '6' &&
      ['无检查（本地）', '本地标识文件', '远程标识文件'].includes(
        checkFlagType,
      )) ||
    (taskType === '7' &&
      ['无检查（本地）', '本地标识文件'].includes(checkFlagType)) ||
    (taskType === '8' &&
      ['无检查（本地）', '本地标识文件'].includes(checkFlagType)) ||
    (taskType === '9' && checkFlagType === '本地标识文件') ||
    (taskType === '10' && checkFlagType === '本地标识文件') ||
    (taskType === '11' &&
      ['无检查（本地）', '本地标识文件'].includes(checkFlagType)) ||
    (taskType === '12' && checkFlagType === '本地标识文件') ||
    (taskType === '13' && checkFlagType === '本地标识文件') ||
    (taskType === '14' && checkFlagType === '本地标识文件')
  );
});

const isShowFileName = computed(() => {
  const { taskType, checkFlagType } = formState;
  return (
    (taskType === '1' && !['数据库标识', '无检查'].includes(checkFlagType)) ||
    (taskType === '3' && checkFlagType === '无检查（远程）') ||
    (taskType === '6' &&
      ['无检查（本地）', '本地标识文件', '远程标识文件'].includes(
        checkFlagType,
      )) ||
    (taskType === '7' && !['数据库标识'].includes(checkFlagType)) ||
    (taskType === '8' && !['数据库标识'].includes(checkFlagType)) ||
    (taskType === '11' && !['数据库标识'].includes(checkFlagType))
  );
});

const isShowCleanSql = computed(() => {
  const { taskType, checkFlagType } = formState;
  return (
    (taskType === '1' && !['数据库标识', '无检查'].includes(checkFlagType)) ||
    (taskType === '4' && ['数据库标识', '无检查'].includes(checkFlagType)) ||
    (taskType === '3' && checkFlagType === '无检查（远程）') ||
    (taskType === '7' && !['数据库标识', '无检查'].includes(checkFlagType)) ||
    (taskType === '8' && !['数据库标识', '无检查'].includes(checkFlagType))
  );
});

const isShowTargetTableName = computed(() => {
  const { taskType, checkFlagType } = formState;
  return (
    (taskType === '1' && !['数据库标识', '无检查'].includes(checkFlagType)) ||
    (taskType === '4' && ['数据库标识', '无检查'].includes(checkFlagType)) ||
    (taskType === '3' && checkFlagType === '无检查（远程）') ||
    (taskType === '7' && !['数据库标识', '无检查'].includes(checkFlagType)) ||
    (taskType === '8' && !['数据库标识', '无检查'].includes(checkFlagType)) ||
    (taskType === '9' &&
      ['无检查（本地）', '本地标识文件', '远程标识文件'].includes(
        checkFlagType,
      )) ||
    (taskType === '10' &&
      ['无检查（本地）', '本地标识文件', '远程标识文件'].includes(
        checkFlagType,
      ))
  );
});

const isShowDatabaseDataSource = computed(() => {
  const { taskType, checkFlagType } = formState;
  return (
    (taskType === '4' && checkFlagType === '数据库标识') ||
    (taskType === '4' && checkFlagType === '无检查')
  );
});

const isShowDatabaseCheckSql = computed(() => {
  const { taskType, checkFlagType } = formState;
  return taskType === '4' && checkFlagType === '数据库标识';
});

const isShowExtractSql = computed(() => {
  const { taskType, checkFlagType } = formState;
  return (
    (taskType === '4' && checkFlagType === '数据库标识') ||
    (taskType === '4' && checkFlagType === '无检查')
  );
});

const isShowProcedure = computed(() => {
  const { taskType, checkFlagType } = formState;
  return (
    (taskType === '5' && checkFlagType === '本地标识文件') ||
    (taskType === '5' && checkFlagType === '无检查（本地）')
  );
});

// 下拉框过滤
function filterOption(input: string, option: any) {
  return option.label.toLowerCase().includes(input.toLowerCase());
}

// 查询所需下拉
async function getSelectList() {
  try {
    const ftpRes = await queryListFtpServer();
    ftpServerList.value = ftpRes?.rows || [];
  } catch (error) {
    console.error('获取FTP服务器列表失败', error);
    message.error('获取FTP服务器列表失败');
  }
  
  try {
    const filePathRes = await queryListFilePath();
    localDirList.value = filePathRes || [];
  } catch (error) {
    console.error('获取本地目录列表失败', error);
    message.error('获取本地目录列表失败');
  }

  try {
    const datasourceRes = await querySimpleDatasourceList();
    datasourceListData.value = datasourceRes || [];
  } catch (error) {
    console.error('获取数据源列表失败', error);
    message.error('获取数据源列表失败');
  }
}
// 查询任务详情
async function getTask(taskId: string) {
  try {
    const response = await taskInfo(taskId);
    Object.assign(formState, response);
    taskTypeChange(true);
    // 处理超时时间
    if (formState.timeOut) {
      const [days, hours, minutes] = formState.timeOut.split(':');
      taskDay.value = Number.parseInt(days) || 0;
      taskHours.value = Number.parseInt(hours) || 23;
      taskMinutes.value = Number.parseInt(minutes) || 45;
    }
  } catch (error) {
    console.error('获取任务详情失败', error);
  }
}

// 关闭按钮
function close() {
  closeCurrentTab()
}

// 表单重置
// function reset() {
//   Object.assign(formState, {
//     taskId: undefined,
//     taskName: undefined,
//     taskType: undefined,
//     checkFlagType: undefined,
//     ftpServerId: undefined,
//     localDir: undefined,
//     fileFlagName: undefined,
//     dbSourceId: undefined,
//     dbFlagSql: undefined,
//     fileName: undefined,
//     dbSql: undefined,
//     clearDataSql: undefined,
//     targetTable: undefined,
//     configInfo: undefined,
//     timeOut: undefined,
//     serverName: undefined,
//     retryTimes: undefined,
//     ssId: undefined,
//   });
//   checkFlagTypeList.value = [];
//   taskDay.value = 0;
//   taskHours.value = 23;
//   taskMinutes.value = 45;
//   // Ant Design Vue 4.x 中使用 resetFields 而不是 clearValidate
//   // 确保 formRef 已经初始化
//   if (formRef.value) {
//     formRef.value.resetFields();
//   }
// }

// 获取默认值
function getDefaultScript() {
  const result = getDefaultScriptUtil(
    formState.taskType!,
    formState.checkFlagType!,
  );
  if (result) {
    Object.assign(formState, result);
  }
}

// 提交按钮
async function submitForm() {
  try {
    await formRef.value.validate();
    formState.timeOut = `${taskDay.value}:${taskHours.value}:${taskMinutes.value}`;
    buttonLoading.value = true;
    await insertOrUpdate(formState);
    // message.success('保存成功');
    // close();
  } catch (error: any) {
    if (error.errorFields) {
      // 表单验证失败
      return;
    }
    console.error('提交失败', error);
  } finally {
    buttonLoading.value = false;
  }
}

// 测试按钮
async function handleTaskTest() {
  try {
    buttonLoading.value = true;
    await taskTestApi(formState);
    message.success('测试成功');
  } catch (error) {
    console.error('测试失败', error);
    message.error('测试失败');
  } finally {
    buttonLoading.value = false;
  }
}

// 任务类型变化
function taskTypeChange(isSave: boolean) {
  const taskType = formState.taskType;
  if (!isSave) {
    formState.checkFlagType = '';
  }
  switch (taskType) {
    case '1':
    case '7':
    case '8':
    case '11': {
      checkFlagTypeList.value = [
        '远程标识文件',
        '本地标识文件',
        '无检查（远程）',
        '无检查（本地）',
      ];
      break;
    }
    case '2': {
      checkFlagTypeList.value = ['无检查'];
      break;
    }
    case '4': {
      checkFlagTypeList.value = ['数据库标识', '无检查'];
      break;
    }
    case '3': {
      checkFlagTypeList.value = ['远程标识文件', '无检查（远程）'];
      break;
    }
    case '5':
    case '12':
    case '13':
    case '14': {
      checkFlagTypeList.value = ['本地标识文件', '无检查（本地）'];
      break;
    }
    case '6':
    case '9':
    case '10': {
      checkFlagTypeList.value = [
        '远程标识文件',
        '本地标识文件',
        '无检查（本地）',
      ];
      break;
    }
    default: {
      checkFlagTypeList.value = [];
    }
  }
}

onMounted(async () => {
  const taskId = route.params.taskId as string;
  if (taskId) {
    openType.value = 'update';
    await getTask(taskId);
  } else {
    openType.value = 'add';
    // 重置表单数据
    Object.assign(formState, {
      taskId: undefined,
      taskName: undefined,
      taskType: undefined,
      checkFlagType: undefined,
      ftpServerId: undefined,
      localDir: undefined,
      fileFlagName: undefined,
      dbSourceId: undefined,
      dbFlagSql: undefined,
      fileName: undefined,
      dbSql: undefined,
      clearDataSql: undefined,
      targetTable: undefined,
      configInfo: undefined,
      timeOut: undefined,
      serverName: undefined,
      retryTimes: undefined,
      ssId: undefined,
    });
    checkFlagTypeList.value = [];
    taskDay.value = 0;
    taskHours.value = 23;
    taskMinutes.value = 45;

    // 处理复制任务的情况
    const copyData = route.query.copyData as string;
    if (copyData) {
      try {
        const parsedData = JSON.parse(copyData);
        Object.assign(formState, parsedData, {
          taskId: undefined,
          taskName: undefined,
        });
        // 处理超时时间
        if (formState.timeOut) {
          const [days, hours, minutes] = formState.timeOut.split(':');
          taskDay.value = Number.parseInt(days) || 0;
          taskHours.value = Number.parseInt(hours) || 23;
          taskMinutes.value = Number.parseInt(minutes) || 45;
        }
        // 设置任务类型对应的下拉列表选项
        if (formState.taskType) {
          taskTypeChange(true);
        }
      } catch (error) {
        console.error('解析复制数据失败', error);
      }
    }
  }
  getSelectList();
});
</script>

<template>
  <Page
    :title="openType === 'update' ? '修改任务配置' : '新增任务配置'"
    auto-content-height
    class="bg-background-deep"
  >
    <Row :gutter="20">
      <!-- 左侧表单 -->
      <Col :span="10">
        <Form
          ref="formRef"
          :model="formState"
          :rules="rules"
          :label-col="{ span: 8 }"
          :wrapper-col="{ span: 16 }"
        >
          <Divider orientation="left">必要信息</Divider>

          <FormItem label="任务编码" name="taskId">
            <Input
              v-model:value="formState.taskId"
              placeholder="请输入任务编码"
              :disabled="openType === 'update'"
            />
          </FormItem>

          <FormItem label="任务名称" name="taskName">
            <Input
              v-model:value="formState.taskName"
              placeholder="请输入任务名称"
            />
          </FormItem>

          <FormItem label="任务类型" name="taskType">
            <Select
              v-model:value="formState.taskType"
              placeholder="请选择任务类型"
              @change="taskTypeChange(false)"
              :disabled="openType === 'update'"
              show-search
              :filter-option="filterOption"
              :options="dictList.owl_task_type"
            />
          </FormItem>

          <FormItem label="OK文件标识类型" name="checkFlagType">
            <Select
              v-model:value="formState.checkFlagType"
              placeholder="请选择OK文件标识类型"
              show-search
              :filter-option="filterOption"
              :options="
                checkFlagTypeList.map((item) => ({
                  label: item,
                  value: item,
                }))
              "
            />
          </FormItem>

          <Divider
            orientation="left"
            v-if="isShowFtpDataSource || isShowLocalDirectory || isShowFileName"
          >
            文件信息
          </Divider>
          <FormItem
            label="FTP数据源"
            name="ftpServerId"
            v-if="isShowFtpDataSource"
          >
            <Select
              v-model:value="formState.ftpServerId"
              placeholder="请选择FTP数据源"
              :options="
                ftpServerList.map((item) => ({
                  label: item.ftpServerId,
                  value: item.ftpServerId,
                }))
              "
            />
          </FormItem>
          <FormItem
            label="OK标识名称"
            name="fileFlagName"
            v-if="isShowOkIdentifierName"
          >
            <Input
              v-model:value="formState.fileFlagName"
              placeholder="请输入OK标识名称"
            />
          </FormItem>
          <FormItem
            label="本地目录"
            name="localDir"
            v-if="isShowLocalDirectory"
          >
            <Select
              v-model:value="formState.localDir"
              placeholder="请选择本地目录"
              show-search
              :filter-option="filterOption"
              :options="
                localDirList.map((item) => ({
                  label: item.filePathDesc,
                  value: item.filePathId,
                }))
              "
            />
          </FormItem>
          <FormItem
            :label="formState.taskType === '7' ? '命令参数' : '文件名称'"
            name="fileName"
            v-if="isShowFileName"
          >
            <Input
              v-model:value="formState.fileName"
              placeholder="请输入文件名称"
            />
          </FormItem>
          <Divider
            orientation="left"
            v-if="
              isShowDatabaseDataSource ||
              isShowDatabaseCheckSql ||
              isShowExtractSql
            "
          >
            数据库信息
          </Divider>
          <FormItem
            label="数据库数据源"
            name="dbSourceId"
            v-if="isShowDatabaseDataSource"
          >
            <Select
              v-model:value="formState.dbSourceId"
              placeholder="请选择数据库数据源"
              show-search
              :filter-option="filterOption"
              :options="
                datasourceListData.map((item) => ({
                  label: item.ssIdName,
                  value: item.ssIdName,
                }))
              "
            />
          </FormItem>
          <FormItem
            label="数据库标识sql"
            name="dbFlagSql"
            v-if="isShowDatabaseCheckSql"
          >
            <Input
              v-model:value="formState.dbFlagSql"
              placeholder="请输入数据库标识sql"
            />
          </FormItem>
          <FormItem label="抽取数据sql" name="dbSql" v-if="isShowExtractSql">
            <Textarea
              v-model:value="formState.dbSql"
              placeholder="请输入内容"
              :rows="4"
            />
          </FormItem>
          <Divider orientation="left">扩展信息</Divider>
          <FormItem
            :label="
              ['5'].includes(formState.taskType)
                ? '存储过程'
                : '抽取前清理的sql'
            "
            name="clearDataSql"
            v-if="isShowCleanSql || isShowProcedure"
          >
            <Input
              v-model:value="formState.clearDataSql"
              placeholder="请输入抽取前清理的sql"
            />
          </FormItem>
          <FormItem
            :label="
              ['9', '10'].includes(formState.taskType) ? '变量' : '目标表名'
            "
            name="targetTable"
            v-if="isShowTargetTableName"
          >
            <Input
              v-model:value="formState.targetTable"
              placeholder="请输入内容"
            />
          </FormItem>
          <FormItem label="超时时间" name="timeOut">
            <InputNumber
              v-model:value="taskDay"
              :min="0"
              size="small"
              style="width: 80px"
            />
            天
            <InputNumber
              v-model:value="taskHours"
              :min="0"
              size="small"
              style="width: 80px"
            />
            时
            <InputNumber
              v-model:value="taskMinutes"
              :min="0"
              size="small"
              style="width: 80px"
            />
            分
          </FormItem>
          <FormItem label="重试次数" name="retryTimes">
            <InputNumber
              v-model:value="formState.retryTimes"
              :min="0"
              size="small"
            />
          </FormItem>
        </Form>
      </Col>
      <!-- 右侧 configInfo 和按钮 -->
      <Col :span="12">
        <div style="display: flex; flex-direction: column; height: 100%">
          <div
            style="
              margin-bottom: 16px;
              display: flex;
              justify-content: flex-end;
              gap: 8px;
            "
          >
            <a-button
              :loading="buttonLoading"
              type="primary"
              @click="getDefaultScript"
            >
              默认值
            </a-button>
            <a-button
              :loading="buttonLoading"
              type="primary"
              @click="submitForm"
            >
              保 存
            </a-button>
            <a-button
              :loading="buttonLoading"
              type="primary"
              @click="handleTaskTest"
            >
              测 试
            </a-button>
            <a-button @click="close">返 回</a-button>
          </div>
          <FormItem
            :model="formState"
            :rules="rules"
            :label-col="{ span: 4 }"
            :wrapper-col="{ span: 20 }"
          >
            <FormItem
              :label="
                ['9', '10'].includes(formState.taskType)
                  ? 'java脚本'
                  : '配置扩展信息'
              "
              name="configInfo"
            >
              <div style="height: 80vh">
                <SqlEditor v-model="formState.configInfo" height="80vh" />
              </div>
            </FormItem>
          </FormItem>
        </div>
      </Col>
    </Row>
  </Page>
</template>

<style>
.bg-background-deep {
  background-color: hsl(0deg 0% 100%) !important;
}
</style>
