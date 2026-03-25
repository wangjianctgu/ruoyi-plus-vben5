<script setup lang="ts">
import { ref } from 'vue';

import { useVbenModal } from '@vben/common-ui';
import { Input, message } from 'ant-design-vue';

import { useVbenForm } from '#/adapter/form';
import {
  quotaManagementLoginDpptRaw,
  quotaManagementSendSmsRaw,
} from '#/api/output/quotaManagement';

import { loginSchema } from './data';

const emit = defineEmits<{ reload: [] }>();

const [BasicForm, formApi] = useVbenForm({
  commonConfig: { labelWidth: 120 },
  schema: loginSchema(),
  showDefaultActions: false,
  wrapperClass: 'grid-cols-1 md:grid-cols-2',
});

const [BasicModal, modalApi] = useVbenModal({
  fullscreenButton: false,
  title: '\u7535\u5b50\u7a0e\u5c40\u767b\u5f55',
  width: 550,
  async onOpenChange(isOpen) {
    if (!isOpen) return null;
    modalApi.modalLoading(true);
    const data = modalApi.getData() as Record<string, any>;
    await formApi.setValues(data);
    modalApi.modalLoading(false);
  },
});

const countdown = ref(0);
let timer: null | ReturnType<typeof setInterval> = null;

function startCountdown() {
  countdown.value = 59;
  if (timer) clearInterval(timer);
  timer = setInterval(() => {
    if (countdown.value <= 0) {
      clearInterval(timer!);
      timer = null;
      return;
    }
    countdown.value -= 1;
  }, 1000);
}

async function handleSendSms() {
  const data = await formApi.getValues();
  startCountdown();
  try {
    const response = await quotaManagementSendSmsRaw(data);
    if (response?.code === 200) {
      message.success(response?.msg || '\u9a8c\u8bc1\u7801\u53d1\u9001\u6210\u529f');
    } else {
      message.error(response?.msg || '\u9a8c\u8bc1\u7801\u53d1\u9001\u5931\u8d25');
    }
  } catch (error) {
    console.error(error);
    message.error('\u9a8c\u8bc1\u7801\u53d1\u9001\u5931\u8d25');
  }
}

async function handleConfirm() {
  try {
    modalApi.lock(true);
    const { valid } = await formApi.validate();
    if (!valid) return;
    const data = await formApi.getValues();
    const response = await quotaManagementLoginDpptRaw(data);
    if (response?.code === 200) {
      message.success(response?.msg || '\u767b\u5f55\u6210\u529f');
      emit('reload');
      modalApi.close();
    } else {
      message.error(response?.msg || '\u767b\u5f55\u5931\u8d25');
    }
  } catch (error) {
    console.error(error);
    message.error('\u767b\u5f55\u5931\u8d25');
  } finally {
    modalApi.lock(false);
  }
}

function handleClosed() {
  if (timer) {
    clearInterval(timer);
    timer = null;
  }
  countdown.value = 0;
}
</script>

<template>
  <BasicModal @closed="handleClosed" @confirm="handleConfirm">
    <BasicForm>
      <template #sms="slotProps">
        <div class="flex w-full items-center">
          <Input v-bind="slotProps" class="flex-1" />
          <a-button
            :disabled="countdown > 0"
            class="ml-2"
            size="small"
            type="primary"
            @click="handleSendSms"
          >
            {{ countdown > 0 ? `${countdown}\u79d2` : '\u53d1\u9001\u9a8c\u8bc1\u7801' }}
          </a-button>
        </div>
      </template>
    </BasicForm>
  </BasicModal>
</template>
