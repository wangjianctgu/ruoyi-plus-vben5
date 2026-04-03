<script setup lang="ts">
import { computed, ref } from 'vue';

import { useVbenModal } from '@vben/common-ui';
import { defaultFormValueGetter, useBeforeCloseDiff } from '#/utils/popup';

import { useVbenForm } from '#/adapter/form';
import { getBillInfoDetail } from '#/api/input/billInfo';

import { modalSchema } from './data';

const emit = defineEmits<{ reload: [] }>();

const [BasicForm, formApi] = useVbenForm({
  commonConfig: {
    labelWidth: 120,
  },
  schema: modalSchema(),
  showDefaultActions: false,
  wrapperClass: 'grid-cols-1 md:grid-cols-2',
});

const { onBeforeClose, markInitialized, resetInitialized } = useBeforeCloseDiff(
  {
    initializedGetter: defaultFormValueGetter(formApi),
    currentGetter: defaultFormValueGetter(formApi),
  },
);

const [BasicModal, modalApi] = useVbenModal({
  fullscreenButton: false,
  onBeforeClose,
  onClosed: handleClosed,
  onConfirm: handleConfirm,
  onOpenChange: async (isOpen) => {
    if (!isOpen) {
      return null;
    }
    modalApi.modalLoading(true);

    const { id } = modalApi.getData() as { id?: string };

    if (id) {
      const record = await getBillInfoDetail(id);
      await formApi.setValues(record);
    }

    markInitialized();
    modalApi.modalLoading(false);
  },
});

async function handleConfirm() {
  modalApi.close();
}

async function handleClosed() {
  await formApi.resetForm();
  resetInitialized();
}
</script>

<template>
  <BasicModal
    v-bind="$attrs"
    title="查看票据详情"
    class="w-[900px]"
    :confirm-text="'关闭'"
  >
    <BasicForm />
  </BasicModal>
</template>