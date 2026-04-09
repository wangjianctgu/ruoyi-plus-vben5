<script setup lang="ts">
import { message } from 'ant-design-vue';
import { ref } from 'vue';

import { useVbenModal } from '@vben/common-ui';

import { useVbenForm } from '#/adapter/form';

const emit = defineEmits<{ reload: [] }>();

const lrfsfOptions = [
  { label: '销方', value: '1' },
  { label: '购方', value: '2' },
];

const hzqrxxztdmOptions = [
  { label: '无需确认', value: '0' },
  { label: '销方录入待购方确认', value: '1' },
  { label: '购方录入待销方确认', value: '2' },
  { label: '购销双方确认', value: '3' },
];

const [BasicForm, formApi] = useVbenForm({
  commonConfig: {
    labelWidth: 120,
    componentProps: {
      class: 'w-full',
    },
  },
  schema: [
    {
      component: 'Input',
      fieldName: 'xsfSbh',
      label: '销售方税号',
    },
    {
      component: 'Input',
      fieldName: 'xsfMc',
      label: '销售方名称',
    },
    {
      component: 'Input',
      fieldName: 'gmfSbh',
      label: '购买方税号',
      rules: 'required',
    },
    {
      component: 'Input',
      fieldName: 'gmfMc',
      label: '购买方名称',
      rules: 'required',
    },
    {
      component: 'Select',
      fieldName: 'lrfsf',
      label: '录入方身份',
      componentProps: {
        options: lrfsfOptions,
        placeholder: '请选择录入方身份',
      },
    },
    {
      component: 'DatePicker',
      fieldName: 'lrrqStart',
      label: '录入日期起',
      componentProps: {
        format: 'YYYY-MM-DD',
        valueFormat: 'YYYY-MM-DD',
        placeholder: '请选择录入日期起',
        disabledDate: (current: Date) => current && current > new Date(),
      },
    },
    {
      component: 'DatePicker',
      fieldName: 'lrrqEnd',
      label: '录入日期止',
      componentProps: {
        format: 'YYYY-MM-DD',
        valueFormat: 'YYYY-MM-DD',
        placeholder: '请选择录入日期止',
        disabledDate: (current: Date) => current && current > new Date(),
      },
    },
    {
      component: 'Input',
      fieldName: 'lzfpdm',
      label: '蓝字发票代码',
    },
    {
      component: 'Input',
      fieldName: 'lzfphm',
      label: '蓝字发票号码',
    },
    {
      component: 'Input',
      fieldName: 'hzfpxxqrdbh',
      label: '红字确认单编号',
    },
    {
      component: 'Select',
      fieldName: 'hzqrxxztdm',
      label: '红字确认信息状态代码',
      componentProps: {
        options: hzqrxxztdmOptions,
        placeholder: '请选择红字确认信息状态代码',
      },
    },
  ],
  showDefaultActions: false,
  wrapperClass: 'grid-cols-1 md:grid-cols-2',
});

const [BasicModal, modalApi] = useVbenModal({
  fullscreenButton: false,
  onClosed: handleClosed,
  onConfirm: handleConfirm,
  onOpenChange: async (isOpen) => {
    if (!isOpen) {
      return null;
    }
    modalApi.modalLoading(true);
    modalApi.modalLoading(false);
  },
});

async function handleConfirm() {
  try {
    modalApi.lock(true);
    const { valid } = await formApi.validate();
    if (!valid) {
      return;
    }
    // TODO: 调用同步接口
    message.warning('未查询到相关纳税人识别号乐企信息');
    emit('reload');
    modalApi.close();
  } finally {
    modalApi.lock(false);
  }
}

async function handleClosed() {
  await formApi.resetForm();
}
</script>

<template>
  <BasicModal title="红字确认单同步" class="w-[700px]">
    <BasicForm />
  </BasicModal>
</template>
