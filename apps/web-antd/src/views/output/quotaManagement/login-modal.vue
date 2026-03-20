<script setup lang="ts">
import { ref, h } from 'vue';

import { useVbenModal } from '@vben/common-ui';
import { message } from 'ant-design-vue';

import { useVbenForm } from '#/adapter/form';
import {
  quotaManagementSendSms,
  quotaManagementLoginDppt,
} from '#/api/output/quotaManagement';

import { loginSchema } from './data';

const emit = defineEmits<{ reload: [] }>();

const [BasicForm, formApi] = useVbenForm({
  commonConfig: {
    labelWidth: 120,
  },
  schema: loginSchema(),
  showDefaultActions: false,
  wrapperClass: 'grid-cols-1 md:grid-cols-2',
});

const [BasicModal, modalApi] = useVbenModal({
  fullscreenButton: false,
  title: '电子税局登录',
  width: 550,
  async onOpenChange(isOpen) {
    if (!isOpen) {
      return null;
    }
    modalApi.modalLoading(true);

    const data = modalApi.getData() as any;
    await formApi.setValues(data);

    modalApi.modalLoading(false);
  },
});

const countdown = ref(0);
const timer = ref<any>(null);

async function handleSendSms() {
  const formValues = await formApi.getValues();

  countdown.value = 59;
  timer.value = setInterval(() => {
    if (countdown.value > 0) {
      countdown.value--;
    } else {
      clearInterval(timer.value);
      timer.value = null;
    }
  }, 1000);

  try {
    await quotaManagementSendSms(formValues);
    message.success('验证码发送成功');
  } catch (error) {
    console.error(error);
  }
}

async function handleConfirm() {
  try {
    modalApi.lock(true);
    const { valid } = await formApi.validate();
    if (!valid) {
      return;
    }
    const data = await formApi.getValues();

    await quotaManagementLoginDppt(data);
    message.success('登录成功');
    emit('reload');
    modalApi.close();
  } catch (error) {
    console.error(error);
  } finally {
    modalApi.lock(false);
  }
}

function handleClosed() {
  if (timer.value) {
    clearInterval(timer.value);
    timer.value = null;
  }
  countdown.value = 0;
}
</script>

<template>
  <BasicModal @confirm="handleConfirm" @closed="handleClosed">
    <BasicForm>
      <template #sms="slotProps">
        <div class="flex w-full items-center">
          <Input v-bind="slotProps" class="flex-1" />
          <a-button
            type="primary"
            size="small"
            class="ml-2"
            :disabled="countdown > 0"
            @click="handleSendSms"
          >
            {{ countdown > 0 ? `${countdown}秒` : '发送验证码' }}
          </a-button>
        </div>
      </template>
    </BasicForm>
  </BasicModal>
</template>