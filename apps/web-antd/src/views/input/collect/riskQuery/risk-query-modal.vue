<script setup lang="ts">
import { useVbenModal } from '@vben/common-ui';
import { cloneDeep } from '@vben/utils';

import { useVbenForm } from '#/adapter/form';
import { fetchRiskInfo } from '#/api/input/collectTask';

import { buildRiskQueryParams, riskQuerySchema } from './data';

const emit = defineEmits<{
  success: [{ endDate: string; startDate: string }];
}>();

const [BasicForm, formApi] = useVbenForm({
  commonConfig: {
    formItemClass: 'col-span-1',
    componentProps: {
      class: 'w-full',
    },
    labelWidth: 100,
  },
  schema: riskQuerySchema(),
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

    const formValues = cloneDeep(await formApi.getValues()) as Record<
      string,
      any
    >;
    const data = buildRiskQueryParams(formValues);
    await fetchRiskInfo(data);
    emit('success', {
      endDate: data.endDate,
      startDate: data.startDate,
    });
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
  <BasicModal title="执行风险查询" class="w-[520px]">
    <BasicForm />
  </BasicModal>
</template>
