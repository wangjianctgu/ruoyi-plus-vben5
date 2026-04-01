<script setup lang="ts">
import { useVbenModal } from '@vben/common-ui';
import { cloneDeep } from '@vben/utils';

import { Modal } from 'ant-design-vue';

import { useVbenForm } from '#/adapter/form';
import { withholdPaymentCollect } from '#/api/input/withholdPayment';

import { createTaskSchema } from './data';

const emit = defineEmits<{ reload: [] }>();

const [BasicForm, formApi] = useVbenForm({
  commonConfig: {
    formItemClass: 'col-span-1',
    componentProps: {
      class: 'w-full',
    },
    labelWidth: 120,
  },
  schema: createTaskSchema(),
  showDefaultActions: false,
});

const [BasicModal, modalApi] = useVbenModal({
  onClosed: handleClosed,
  onConfirm: handleConfirm,
});

async function handleConfirm() {
  try {
    modalApi.lock(true);
    const { valid } = await formApi.validate();
    if (!valid) {
      return;
    }
    const data = cloneDeep(await formApi.getValues()) as any;
    if (Array.isArray(data.instId)) {
      data.instId = data.instId.join(',');
    }
    const result = await withholdPaymentCollect(data);
    // 展示创建结果
    const lines = [`请求编号：${result.requestNo}`];
    lines.push(`创建任务数：${result.createdTaskCount || 0}`);
    if (result.taskNos && result.taskNos.length > 0) {
      lines.push(`任务编号：${result.taskNos.join(', ')}`);
    }
    if (result.duplicatedTaskNos && result.duplicatedTaskNos.length > 0) {
      lines.push(`重复任务：${result.duplicatedTaskNos.join(', ')}`);
    }
    Modal.success({
      title: '下发归集任务成功',
      content: lines.join('\n'),
      style: { whiteSpace: 'pre-wrap' },
    });
    emit('reload');
    modalApi.close();
  } catch (error) {
    console.error(error);
  } finally {
    modalApi.lock(false);
  }
}

async function handleClosed() {
  await formApi.resetForm();
}
</script>

<template>
  <BasicModal title="归集代扣代缴" class="w-[500px]">
    <BasicForm />
  </BasicModal>
</template>
