<script setup lang="ts">
import { ref } from 'vue';

import { useVbenModal } from '@vben/common-ui';
import { message } from 'ant-design-vue';
import { getBillSample } from '#/api/output/billInfo';
import SdInvoice from '#/components/Invoice/SdInvoice.vue';

const billValueObj = ref<Record<string, any>>({});
const billDetailValueArr = ref<any[]>([]);

const [BasicModal, modalApi] = useVbenModal({
  fullscreenButton: false,
  onOpenChange: async (isOpen) => {
    if (!isOpen) {
      return null;
    }
    modalApi.modalLoading(true);

    const { billId } = modalApi.getData() as { billId?: string };

    if (billId) {
      try {
        const response = await getBillSample(billId);
        billValueObj.value = response.data || {};
        billDetailValueArr.value = response.data?.vmsBillItemSampleVoList || [];
      } catch (error) {
        console.error('获取票样失败:', error);
        message.error('获取票样失败');
      }
    }

    modalApi.modalLoading(false);
  },
});
</script>

<template>
  <BasicModal
    v-bind="$attrs"
    title="发票票样"
    class="w-[1100px]"
    :footer="false"
  >
    <SdInvoice :InvoiceInformation="billValueObj" :InitData="billDetailValueArr" />
  </BasicModal>
</template>
