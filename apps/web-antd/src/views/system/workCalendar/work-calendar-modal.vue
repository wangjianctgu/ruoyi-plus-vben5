<script setup lang="ts">
import { computed, ref } from 'vue';

import { useVbenModal } from '@vben/common-ui';
import { $t } from '@vben/locales';
import { cloneDeep } from '@vben/utils';

import { Alert, Modal } from 'ant-design-vue';

import { useVbenForm } from '#/adapter/form';
import {
  workCalendarAdd,
  workCalendarCheckExist,
  workCalendarInfo,
  workCalendarUpdate,
} from '#/api/system/workCalendar';
import { defaultFormValueGetter, useBeforeCloseDiff } from '#/utils/popup';

import { modalSchema } from './data';

const emit = defineEmits<{ reload: [] }>();

const isUpdate = ref(false);
const title = computed(() => {
  return isUpdate.value ? $t('pages.common.edit') : $t('pages.common.add');
});

const [BasicForm, formApi] = useVbenForm({
  commonConfig: {
    labelWidth: 100,
  },
  schema: modalSchema(),
  showDefaultActions: false,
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

    const { id } = modalApi.getData() as { id?: number | string };
    isUpdate.value = !!id;

    if (isUpdate.value && id) {
      const record = await workCalendarInfo(id);
      await formApi.setValues(record);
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
    const data = cloneDeep(await formApi.getValues());

    if (isUpdate.value) {
      // 检查日历信息是否存在，如果不存在则需要重新初始化日历
      const exist = await workCalendarCheckExist(data);
      if (!exist) {
        Modal.confirm({
          title: '提示',
          content:
            '检测到日历类型、起始年份或结束年份发生变化，将重新初始化日历数据，是否继续？',
          onOk: async () => {
            await workCalendarUpdate(data);
            resetInitialized();
            emit('reload');
            modalApi.close();
          },
        });
        return;
      }
      await workCalendarUpdate(data);
    } else {
      await workCalendarAdd(data);
    }
    resetInitialized();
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
  resetInitialized();
}
</script>

<template>
  <BasicModal :title="title" class="w-[600px]">
    <!-- 新增时的提示信息 -->
    <Alert
      v-if="!isUpdate"
      message="温馨提示：初始化日历需要一段时间，请您耐心等待..."
      type="error"
      show-icon
      style="margin-bottom: 16px"
    />
    <!-- 修改时的提示信息 -->
    <Alert
      v-else
      message="温馨提示：如果修改了日历信息的起始年份、结束年份、日历类型，重新初始化日历，需要一段时间，请您耐心等待..."
      type="warning"
      show-icon
      style="margin-bottom: 16px"
    />
    <BasicForm />
  </BasicModal>
</template>
