<script setup lang="ts">
import { computed, ref } from 'vue';

import { useVbenModal } from '@vben/common-ui';
import { $t } from '@vben/locales';
import { cloneDeep } from '@vben/utils';

import { useVbenForm } from '#/adapter/form';
import {
  quotaManagementDetail,
  quotaManagementAdd,
  quotaManagementUpdate,
} from '#/api/output/quotaManagement';
import { defaultFormValueGetter, useBeforeCloseDiff } from '#/utils/popup';

import { drawerSchema, viewSchema } from './data';

const emit = defineEmits<{ reload: [] }>();

const isUpdate = ref(false);
const openType = ref('add');
const title = computed(() => {
  if (openType.value === 'view') return $t('pages.common.view');
  if (openType.value === 'update') return $t('pages.common.edit');
  return $t('pages.common.add');
});

const [BasicForm, formApi] = useVbenForm({
  commonConfig: {
    labelWidth: 120,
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
  async onOpenChange(isOpen) {
    if (!isOpen) {
      return null;
    }
    modalApi.modalLoading(true);

    const { id, openType: type } = modalApi.getData() as {
      id?: string;
      openType?: string;
    };

    openType.value = type || 'add';
    isUpdate.value = !!id;

    // 根据不同类型加载不同的 schema
    if (openType.value === 'view') {
      formApi.updateSchema(viewSchema());
    } else {
      formApi.updateSchema(drawerSchema());
    }

    if (isUpdate.value && id) {
      const record = await quotaManagementDetail(id);
      await formApi.setValues({ ...record, openType: openType.value });
    } else {
      await formApi.setValues({ openType: openType.value });
    }

    await markInitialized();
    modalApi.modalLoading(false);
  },
});

async function handleConfirm() {
  try {
    modalApi.lock(true);

    // view 模式下只关闭弹窗
    if (openType.value === 'view') {
      modalApi.close();
      return;
    }

    const { valid } = await formApi.validate();
    if (!valid) {
      return;
    }
    const data = cloneDeep(await formApi.getValues());

    // 移除 openType 字段
    delete data.openType;

    if (isUpdate.value) {
      await quotaManagementUpdate(data);
    } else {
      await quotaManagementAdd(data);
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
  <BasicModal :title="title" class="w-[900px]">
    <BasicForm />
  </BasicModal>
</template>