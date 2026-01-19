<script setup lang="ts">
import type { VbenFormProps } from '@vben/common-ui';

import { computed, ref } from 'vue';

import { useVbenDrawer } from '@vben/common-ui';

import { message } from 'ant-design-vue';
import dayjs from 'dayjs';

import { useVbenForm } from '#/adapter/form';
import {
  addOwlTimedTask,
  owlTimedTaskInfo,
  updateOwlTimedTask,
} from '#/api/owl/owlTimedTask';
import { listAllTask } from '#/api/owl/task';
import { listAllCalendar } from '#/api/system/workCalendar';

const [Drawer, drawerApi] = useVbenDrawer({
  onConfirm: submit,
  onOpenChange: (isOpen) => {
    if (isOpen) {
      const data = drawerApi.getData();
      if (data?.id) {
        mode.value = 'edit';
        loadDetail(data.id);
      } else {
        mode.value = 'add';
        resetForm();
      }
    }
  },
});

const mode = ref<'add' | 'edit'>('add');
const taskList = ref<any[]>([]);
const calendarList = ref<any[]>([]);

const dayOffsetList = computed(() => {
  const runFreq = formApi.form.values.runFreq;
  switch (runFreq) {
    case 'D': {
      return Array.from({ length: 28 }, (_, i) => i + 1);
    }
    case 'T': {
      return [1, 2, 3, 4, 5, 6, 7];
    }
    case 'W': {
      return [1, 2, 3, 4, 5, 6];
    }
    default: {
      return [];
    }
  }
});

const baseFormSchema: FormSchema[] = [
  {
    component: 'Select',
    fieldName: 'taskId',
    label: '任务编号',
    rules: 'required',
    componentProps: {
      options: computed(() =>
        taskList.value.map((item) => ({
          label: item.taskId,
          value: item.taskId,
        })),
      ),
      onChange: (value: string) => {
        const task = taskList.value.find((item) => item.taskId === value);
        if (task) {
          formApi.form.values.taskName = task.taskName;
        }
      },
    },
    dependencies: {
      show: () => mode.value === 'add',
      triggerFields: [''],
    },
  },
  {
    component: 'Select',
    fieldName: 'taskName',
    label: '任务名称',
    rules: 'required',
    componentProps: {
      options: computed(() =>
        taskList.value.map((item) => ({
          label: item.taskName,
          value: item.taskName,
        })),
      ),
      onChange: (value: string) => {
        const task = taskList.value.find((item) => item.taskName === value);
        if (task) {
          formApi.form.values.taskId = task.taskId;
        }
      },
    },
    dependencies: {
      show: () => mode.value === 'add',
      triggerFields: [''],
    },
  },
  {
    component: 'Input',
    fieldName: 'taskId',
    label: '任务编号',
    rules: 'required',
    dependencies: {
      show: () => mode.value === 'edit',
      triggerFields: [''],
    },
    componentProps: {
      disabled: true,
    },
  },
  {
    component: 'Input',
    fieldName: 'taskName',
    label: '任务名称',
    rules: 'required',
    dependencies: {
      show: () => mode.value === 'edit',
      triggerFields: [''],
    },
    componentProps: {
      disabled: true,
    },
  },
  {
    component: 'Select',
    fieldName: 'runFreq',
    label: '频度',
    rules: 'required',
    componentProps: {
      options: [
        { label: '每日', value: 'D' },
        { label: '每周', value: 'W' },
        { label: '每月', value: 'T' },
      ],
      onChange: () => {
        formApi.form.values.dayOffset = undefined;
      },
    },
  },
  {
    component: 'Select',
    fieldName: 'dayOffset',
    label: '偏移天数',
    componentProps: {
      options: dayOffsetList,
    },
  },
  {
    component: 'TimePicker',
    fieldName: 'timeOffset',
    label: '开始时间',
    componentProps: {
      format: 'HH:mm:ss',
      valueFormat: 'HH:mm:ss',
    },
  },
  {
    component: 'Select',
    fieldName: 'calendarId',
    label: '日历编号',
    componentProps: {
      options: computed(() =>
        calendarList.value.map((item) => ({
          label: `${item.calendarId}(${item.calendarName})`,
          value: item.calendarId,
        })),
      ),
    },
  },
  {
    component: 'Select',
    fieldName: 'calendarFlag',
    label: '节假日逻辑',
    componentProps: {
      options: [
        { label: '跳过节假日', value: '1' },
        { label: '不跳过节假日', value: '0' },
      ],
    },
  },
  {
    component: 'Switch',
    fieldName: 'autoRegFlag',
    label: '自动运行',
    defaultValue: '0',
    componentProps: {
      checkedValue: '1',
      unCheckedValue: '0',
    },
  },
  {
    component: 'Select',
    fieldName: 'serverNode',
    label: '服务器节点',
    componentProps: {
      options: [
        { label: '节点1', value: 'node1' },
        { label: '节点2', value: 'node2' },
      ],
    },
  },
];

const [Form, formApi] = useVbenForm({
  commonConfig: {
    labelWidth: 100,
    componentProps: {
      class: 'w-full',
    },
  },
  schema: baseFormSchema,
  wrapperClass: 'grid-cols-2',
  showDefaultActions: false,
});

async function loadDetail(id: string) {
  try {
    const data = await owlTimedTaskInfo(id);
    formApi.form.values = {
      ...data,
      timeOffset: data.timeOffset
        ? dayjs(data.timeOffset, 'HH:mm:ss')
        : undefined,
    };
  } catch (error) {
    console.error('加载详情失败', error);
  }
}

function resetForm() {
  formApi.form.values = {
    taskId: undefined,
    taskName: undefined,
    runFreq: undefined,
    dayOffset: undefined,
    timeOffset: undefined,
    autoRegFlag: '0',
    calendarId: undefined,
    calendarFlag: undefined,
    serverNode: undefined,
  };
}

async function submit() {
  try {
    await formApi.validate();
    const values = formApi.form.values;
    const data = {
      ...values,
      timeOffset: values.timeOffset
        ? (values.timeOffset as dayjs.Dayjs).format('HH:mm:ss')
        : undefined,
    };
    if (mode.value === 'edit') {
      await updateOwlTimedTask(data);
      message.success('修改成功');
    } else {
      await addOwlTimedTask(data);
      message.success('新增成功');
    }
    drawerApi.close();
  } catch (error) {
    console.error('提交失败', error);
  }
}

async function loadSelectData() {
  try {
    const [taskRes, calendarRes] = await Promise.all([
      listAllTask(),
      listAllCalendar(),
    ]);
    taskList.value = taskRes.data || [];
    calendarList.value = calendarRes.data || [];
  } catch (error) {
    console.error('加载下拉数据失败', error);
  }
}

// 监听抽屉打开，加载下拉数据
drawerApi.useState?.((state) => {
  if (state.isOpen) {
    loadSelectData();
  }
});
</script>

<template>
  <Drawer :title="mode === 'add' ? '新增定时任务' : '修改定时任务'">
    <Form />
  </Drawer>
</template>
