import type { FormSchema } from '@vben/common-ui';

export const formSchema: FormSchema[] = [
  {
    component: 'Input',
    fieldName: 'jobId',
    label: '流程编号',
    rules: [{ required: true, message: '请输入流程编号' }],
    componentProps: {
      placeholder: '请输入流程编号',
    },
  },
  {
    component: 'Input',
    fieldName: 'runFreq',
    label: '频度',
    rules: [{ required: true, message: '请输入频度' }],
    componentProps: {
      placeholder: '请输入频度',
    },
  },
  {
    component: 'InputNumber',
    fieldName: 'dayOffset',
    label: '偏移天数',
    rules: [{ required: true, message: '请输入偏移天数' }],
    componentProps: {
      placeholder: '请输入偏移天数',
      style: { width: '100%' },
      min: 0,
    },
  },
  {
    component: 'Input',
    fieldName: 'timeOffset',
    label: '开始时间',
    rules: [{ required: true, message: '请输入开始时间' }],
    componentProps: {
      placeholder: '请输入开始时间（格式：HH:mm:ss）',
    },
  },
  {
    component: 'Select',
    fieldName: 'autoRegFlag',
    label: '自动运行',
    rules: [{ required: true, message: '请选择自动运行' }],
    componentProps: {
      placeholder: '请选择自动运行',
      options: [
        { label: '是', value: '1' },
        { label: '否', value: '0' },
      ],
    },
  },
  {
    component: 'Input',
    fieldName: 'calendarFlag',
    label: '节假日逻辑',
    componentProps: {
      placeholder: '请输入节假日逻辑',
    },
  },
];