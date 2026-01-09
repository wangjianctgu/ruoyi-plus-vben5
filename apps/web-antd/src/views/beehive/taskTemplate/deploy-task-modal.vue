<script setup lang="ts">
import { useVbenModal } from '@vben/common-ui';

import { useVbenForm } from '#/adapter/form';
import { deployTask } from '#/api/beehive/taskTemplate';
import { getSsIdFromPath } from '#/utils/ssid';

const emit = defineEmits<{ reload: [] }>();

const [BasicForm, formApi] = useVbenForm({
  commonConfig: {
    componentProps: {
      class: 'w-full',
      allowClear: true,
    },
    labelWidth: 140,
  },
  schema: [
    {
      component: 'Input',
      fieldName: 'taskTemplateId',
      label: '任务模板ID',
      componentProps: { disabled: true },
    },
    {
      component: 'Input',
      fieldName: 'taskTemplateName',
      label: '模板名称',
      componentProps: { disabled: true },
    },
    {
      component: 'DatePicker',
      fieldName: 'dataDate',
      label: '数据日期',
      rules: 'required',
      componentProps: {
        valueFormat: 'YYYY-MM-DD',
      },
    },
    {
      component: 'Switch',
      fieldName: 'isInitAuto',
      label: '自动跑批',
      componentProps: {
        checkedValue: 'Y',
        unCheckedValue: 'N',
        class: 'w-auto',
      },
    },
    {
      component: 'Switch',
      fieldName: 'isEtlStaus',
      label: '检查依赖状态',
      componentProps: {
        checkedValue: 'Y',
        unCheckedValue: 'N',
        class: 'w-auto',
      },
    },
    {
      component: 'Select',
      fieldName: 'selectiveTaskStatus',
      label: '下发后任务状态',
      componentProps: {
        options: [
          { value: 'INPUT', label: '填报' },
          { value: 'READY', label: '准备' },
        ],
      },
    },
    {
      component: 'Select',
      fieldName: 'inputStatus',
      label: '报表状态',
      componentProps: {
        options: [
          { value: 'UNINIT', label: '未初始化' },
          { value: 'INPUT', label: '填报' },
        ],
      },
    },
  ],
  showDefaultActions: false,
});

const [BasicModal, modalApi] = useVbenModal({
  onCancel: () => modalApi.close(),
  onConfirm: async () => {
    const { valid } = await formApi.validate();
    if (!valid) return;
    const values = await formApi.getValues();
    modalApi.setState({ confirmLoading: true });
    try {
      await deployTask({
        ssId: getSsIdFromPath(),
        ...values,
      });
      emit('reload');
      modalApi.close();
    } finally {
      modalApi.setState({ confirmLoading: false });
    }
  },
  onOpenChange: async (isOpen) => {
    if (isOpen) {
      setTimeout(async () => {
        const data = modalApi.getData<any>();
        if (data) {
          await formApi.setValues({
            ssId: getSsIdFromPath(),
            selectiveTaskStatus: 'INPUT',
            inputStatus: 'UNINIT',
            isInitAuto: 'N',
            isEtlStaus: 'N',
            ...data,
          });
        }
      }, 150); // 缩短延迟，仅保留必要的挂载缓冲
    }
  },
  title: '任务下发',
});
</script>

<template>
  <BasicModal>
    <BasicForm />
  </BasicModal>
</template>
