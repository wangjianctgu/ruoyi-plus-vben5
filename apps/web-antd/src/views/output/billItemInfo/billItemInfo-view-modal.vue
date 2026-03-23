<script setup lang="ts">
import { useVbenModal } from '@vben/common-ui';
import { useVbenForm } from '#/adapter/form';
import { getBillItemInfo } from '#/api/output/billItemInfo';
import { buildBillItemInfoDetailSchema } from './data';

const [BasicForm, formApi] = useVbenForm({
  commonConfig: {
    labelWidth: 140,
    formItemClass: 'col-span-1',
    componentProps: {
      class: 'w-full',
      disabled: true,
    },
  },
  schema: buildBillItemInfoDetailSchema(),
  showDefaultActions: false,
  wrapperClass: 'grid-cols-2',
});

const [BasicModal, modalApi] = useVbenModal({
  fullscreenButton: false,
  onClosed: handleClosed,
  onOpenChange: async (isOpen) => {
    if (!isOpen) {
      return null;
    }
    modalApi.modalLoading(true);

    const { id } = modalApi.getData() as { id?: string };

    if (id) {
      try {
        const record = await getBillItemInfo(id);
        await formApi.setValues(record);
      } catch (error) {
        console.error('获取详情失败:', error);
      }
    }

    modalApi.modalLoading(false);
  },
});

async function handleClosed() {
  await formApi.resetForm();
}
</script>

<template>
  <BasicModal
    v-bind="$attrs"
    title="查看发票明细信息"
    class="w-[800px]"
    :footer="false"
  >
    <BasicForm />
  </BasicModal>
</template>
