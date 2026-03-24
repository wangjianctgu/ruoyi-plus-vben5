<script setup lang="ts">
import { computed, ref } from 'vue';

import { useVbenModal } from '@vben/common-ui';
import { $t } from '@vben/locales';
import { cloneDeep } from '@vben/utils';

import { Button, Input, message, Modal } from 'ant-design-vue';

import { useVbenForm } from '#/adapter/form';
import { addJob, getJob, updateJob } from '#/api/quartz/job';
import { defaultFormValueGetter, useBeforeCloseDiff } from '#/utils/popup';

import Crontab from './crontab.vue';
import { drawerSchema } from './data';

defineOptions({
  name: 'JobModal',
});

const emit = defineEmits<{
  success: [];
}>();

const isUpdate = ref(false);
const title = computed(() => {
  return isUpdate.value ? $t('pages.common.edit') : $t('pages.common.add');
});

const currentId = ref<number>();

const [BasicForm, formApi] = useVbenForm({
  commonConfig: {
    labelWidth: 120,
    componentProps: {
      allowClear: true,
    },
  },
  schema: drawerSchema(),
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

    const { id } = modalApi.getData() as { id?: number };
    isUpdate.value = !!id;

    if (isUpdate.value && id) {
      currentId.value = id;
      const data = await getJob(id);
      await formApi.setValues(data);
    }
    await markInitialized();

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
    const values = await formApi.getValues();
    const data = cloneDeep(
      isUpdate.value ? { ...values, jobId: currentId.value } : values,
    );

    const api = isUpdate.value ? updateJob : addJob;
    await api(data);
    message.success(isUpdate.value ? '淇敼鎴愬姛' : '鏂板鎴愬姛');
    resetInitialized();
    emit('success');
    modalApi.close();
  } catch (error) {
    console.error(error);
  } finally {
    modalApi.lock(false);
  }
}

async function handleClosed() {
  await formApi.resetForm();
  resetInitialized();
}

const openCron = ref(false);
const expression = ref('');

async function handleShowCron() {
  const values = await formApi.getValues();
  expression.value = values.cronExpression || '';
  openCron.value = true;
}

function crontabFill(value: string) {
  formApi.setFieldValue('cronExpression', value);
  openCron.value = false;
}

function handleHideCron() {
  openCron.value = false;
}
</script>

<template>
  <BasicModal :title="title" class="w-[600px]">
    <BasicForm>
      <template #cronExpression>
        <div class="flex gap-2">
          <Input
            :value="formApi.form.values.cronExpression"
            placeholder="请输入 Cron 表达式"
            @update:value="(val: string) => formApi.setFieldValue('cronExpression', val)"
          />
          <Button type="primary" @click="handleShowCron">生成表达式</Button>
        </div>
      </template>
    </BasicForm>
  </BasicModal>

  <Modal
    v-model:open="openCron"
    title="Cron琛ㄨ揪寮忕敓鎴愬櫒"
    :footer="null"
    width="800px"
    destroy-on-close
    @cancel="handleHideCron"
  >
    <Crontab
      v-model:expression="expression"
      @hide="handleHideCron"
      @fill="crontabFill"
    />
  </Modal>
</template>

