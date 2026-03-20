<script setup lang="ts">
import { computed } from 'vue';

import { useVbenModal } from '@vben/common-ui';
import { $t } from '@vben/locales';

import { useVbenForm } from '#/adapter/form';
import { viewSchema } from './data';
import { getCheckBillInfo } from '#/api/output/blueBillInfo';
import SdInvoice from '#/components/Invoice/SdInvoice.vue';

defineOptions({ name: 'CheckViewModal' });

const emit = defineEmits<{ reload: [] }>();

const title = computed(() => $t('pages.common.view'));

const [BasicForm, formApi] = useVbenForm({
  commonConfig: {
    formItemClass: 'col-span-1',
    componentProps: {
      class: 'w-full',
      disabled: true,
    },
    labelWidth: 140,
  },
  schema: viewSchema(),
  showDefaultActions: false,
  wrapperClass: 'grid-cols-2',
});

const [BasicModal, modalApi] = useVbenModal({
  onClosed: handleClosed,
  async onOpenChange(isOpen) {
    if (!isOpen) {
      return null;
    }
    modalApi.modalLoading(true);

    const { id } = modalApi.getData() as { id?: string };

    if (id) {
      try {
        const record = await getCheckBillInfo(id);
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

defineExpose({
  modalApi,
});
</script>

<template>
  <BasicModal :title="title" class="w-[1100px]">
    <BasicForm />
    <!-- 发票票样展示 -->
    <div v-if="formApi.form.values.billId" class="mt-4">
      <a-divider>发票票样</a-divider>
      <SdInvoice
        :InvoiceInformation="formApi.form.values"
        :InitData="formApi.form.values.outputBillItemInfoList || []"
      />
    </div>
  </BasicModal>
</template>
