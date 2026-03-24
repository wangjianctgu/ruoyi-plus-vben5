<script setup lang="ts">
import type { RuleObject } from 'ant-design-vue/es/form';

import { computed, onMounted, ref } from 'vue';

import { useVbenModal } from '@vben/common-ui';
import { $t } from '@vben/locales';
import { cloneDeep } from '@vben/utils';

import {
  Form,
  FormItem,
  Input,
  Select,
  Switch,
  TimePicker,
} from 'ant-design-vue';

import {
  addOwlTimedTask,
  owlTimedTaskInfo,
  updateOwlTimedTask,
} from '#/api/owl/owlTimedTask';
import { listAllTask } from '#/api/owl/task';
import { getDictOptions } from '#/utils/dict';
import { useBeforeCloseDiff } from '#/utils/popup';

const emit = defineEmits<{ reload: [] }>();

/**
 * 任务列表
 */
const taskList = ref<Array<{ taskId: string; taskName: string }>>([]);

const isUpdate = ref(false);
const title = computed(() => {
  return isUpdate.value ? $t('pages.common.edit') : $t('pages.common.add');
});

/**
 * 定义表单数据类型
 */
interface FormData {
  taskId?: string;
  taskName?: string;
  runFreq?: string;
  dayOffset?: number;
  timeOffset?: string;
  autoRegFlag?: string;
  calendarId?: string;
  calendarFlag?: string;
  serverNode?: string;
}

/**
 * 定义默认值 用于reset
 */
const defaultValues: FormData = {
  taskId: '',
  taskName: '',
  runFreq: '',
  dayOffset: 0,
  timeOffset: '',
  autoRegFlag: '0',
  calendarId: '',
  calendarFlag: '',
  serverNode: '',
};

/**
 * 表单数据ref
 */
const formData = ref(defaultValues);

type AntdFormRules<T> = Partial<Record<keyof T, RuleObject[]>> & {
  [key: string]: RuleObject[];
};
/**
 * 表单校验规则
 */
const formRules = ref<AntdFormRules<FormData>>({
  taskId: [{ required: true, message: $t('ui.formRules.required') }],
  taskName: [{ required: true, message: $t('ui.formRules.required') }],
  runFreq: [{ required: true, message: $t('ui.formRules.selectRequired') }],
  serverNode: [{ required: true, message: $t('ui.formRules.selectRequired') }],
});

/**
 * useForm解构出表单方法
 */
const { validate, validateInfos, resetFields } = Form.useForm(
  formData,
  formRules,
);

function customFormValueGetter() {
  return JSON.stringify(formData.value);
}

const { onBeforeClose, markInitialized, resetInitialized } = useBeforeCloseDiff(
  {
    initializedGetter: customFormValueGetter,
    currentGetter: customFormValueGetter,
  },
);

const [BasicModal, modalApi] = useVbenModal({
  class: 'w-[600px]',
  fullscreenButton: true,
  onBeforeClose,
  onClosed: handleClosed,
  onConfirm: handleConfirm,
  onOpenChange: async (isOpen) => {
    if (!isOpen) {
      return null;
    }
    modalApi.modalLoading(true);

    // 加载任务列表
    await loadTaskList();

    const { id } = modalApi.getData() as { id?: string };
    isUpdate.value = !!id;
    if (isUpdate.value && id) {
      const record = await owlTimedTaskInfo(id);
      formData.value = record;
    }
    await markInitialized();

    modalApi.modalLoading(false);
  },
});

async function handleConfirm() {
  try {
    modalApi.lock(true);
    await validate();
    // 可能会做数据处理 使用cloneDeep深拷贝
    const data = cloneDeep(formData.value);
    await (isUpdate.value ? updateOwlTimedTask(data) : addOwlTimedTask(data));
    resetInitialized();
    emit('reload');
    modalApi.close();
  } catch (error) {
    console.error(error);
  } finally {
    modalApi.lock(false);
  }
}

async function handleClosed() {
  formData.value = defaultValues;
  resetFields();
  resetInitialized();
}

/**
 * 加载任务列表
 */
async function loadTaskList() {
  try {
    const response = await listAllTask();
    taskList.value = response || [];
  } catch (error) {
    console.error('加载任务列表失败:', error);
    taskList.value = [];
  }
}

/**
 * 当任务编号变化时，自动填充任务名称
 */
function handleTaskIdChange(taskId: string) {
  const task = taskList.value.find((item) => item.taskId === taskId);
  if (task) {
    formData.value.taskName = task.taskName;
  }
}

/**
 * 频度变化时，处理偏移天数选项
 */
const dayOffsetOptions = ref<Array<{ label: string; value: number }>>([]);

function handleRunFreqChange(value: string) {
  formData.value.dayOffset = undefined;

  const buildOptions = (max: number) =>
    Array.from({ length: max }, (_, index) => {
      const value = index + 1;
      return {
        label: String(value),
        value,
      };
    });

  switch (value) {
    case 'D': {
      dayOffsetOptions.value = buildOptions(28);
      break;
    }
    case 'W': {
      dayOffsetOptions.value = buildOptions(6);
      break;
    }
    case 'T': {
      dayOffsetOptions.value = buildOptions(7);
      break;
    }
    default: {
      dayOffsetOptions.value = buildOptions(28);
    }
  }
}
</script>

<template>
  <BasicModal :title="title">
    <Form
      layout="horizontal"
      :label-col="{ style: { width: '100px' } }"
      :wrapper-col="{ style: { width: 'calc(100% - 100px)' } }"
    >
      <FormItem label="任务编号" v-bind="validateInfos.taskId">
        <Select
          v-model:value="formData.taskId"
          :placeholder="$t('ui.formRules.required')"
          :options="taskList.map(item => ({ label: item.taskId, value: item.taskId }))"
          :disabled="isUpdate"
          @change="handleTaskIdChange"
          filterable
          show-search
          allow-clear
        />
      </FormItem>
      <FormItem label="任务名称" v-bind="validateInfos.taskName">
        <Input
          :placeholder="$t('ui.formRules.required')"
          v-model:value="formData.taskName"
          :disabled="isUpdate"
        />
      </FormItem>
      <div class="grid sm:grid-cols-1 lg:grid-cols-2">
        <FormItem label="频度" v-bind="validateInfos.runFreq">
          <Select
            v-model:value="formData.runFreq"
            :options="getDictOptions('owl_run_freq')"
            @change="handleRunFreqChange"
          />
        </FormItem>
        <FormItem label="偏移天数">
          <Select
            v-model:value="formData.dayOffset"
            :options="dayOffsetOptions"
          />
        </FormItem>
      </div>
      <div class="grid sm:grid-cols-1 lg:grid-cols-2">
        <FormItem label="开始时间">
          <TimePicker
            v-model:value="formData.timeOffset"
            format="HH:mm:ss"
            value-format="HH:mm:ss"
            class="w-full"
          />
        </FormItem>
        <FormItem label="节假日逻辑">
          <Select
            v-model:value="formData.calendarFlag"
            :options="getDictOptions('owl_calendar_flag')"
          />
        </FormItem>
      </div>
      <div class="grid sm:grid-cols-1 lg:grid-cols-2">
        <FormItem label="日历编号">
          <Input v-model:value="formData.calendarId" />
        </FormItem>
        <FormItem label="自动运行">
          <Switch
            v-model:checked="formData.autoRegFlag"
            checked-children="是"
            un-checked-children="否"
            checked-value="1"
            un-checked-value="0"
          />
        </FormItem>
      </div>
      <FormItem label="服务器节点" v-bind="validateInfos.serverNode">
        <Select
          v-model:value="formData.serverNode"
          :options="getDictOptions('owl_server_node')"
        />
      </FormItem>
    </Form>
  </BasicModal>
</template>
