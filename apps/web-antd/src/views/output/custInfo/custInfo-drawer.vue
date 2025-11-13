<script setup lang="ts">
import { computed, ref } from 'vue';

import { useVbenDrawer } from '@vben/common-ui';
import { $t } from '@vben/locales';
import { cloneDeep } from '@vben/utils';

import { useVbenForm } from '#/adapter/form';
import { drawerSchema } from './data';
import {
  custInfoAdd,
  custInfoUpdate,
  custInfoDetail,
  custInfoEditDetail,
  custInfoEditUpdate,
  custInfoCompleteDetail,
  custInfoCompleteUpdate,
} from '#/api/output/custInfo';
import { defaultFormValueGetter, useBeforeCloseDiff } from '#/utils/popup';

defineOptions({ name: 'CustInfoDrawer' });

const emit = defineEmits<{ reload: [] }>();

const isUpdate = ref(false);
const formUpdataType = ref('index');
const title = computed(() => {
  return isUpdate.value ? $t('pages.common.edit') : $t('pages.common.add');
});

const [BasicForm, formApi] = useVbenForm({
  commonConfig: {
    formItemClass: 'col-span-1',
    componentProps: {
      class: 'w-full',
      allowClear: true,
    },
    labelWidth: 120,
  },
  schema: drawerSchema(),
  showDefaultActions: false,
  wrapperClass: 'grid-cols-2',
});

const { onBeforeClose, markInitialized, resetInitialized } = useBeforeCloseDiff(
  {
    initializedGetter: defaultFormValueGetter(formApi),
    currentGetter: defaultFormValueGetter(formApi),
  },
);

const [BasicDrawer, drawerApi] = useVbenDrawer({
  onBeforeClose,
  onClosed: handleClosed,
  onConfirm: handleConfirm,
  async onOpenChange(isOpen) {
    if (!isOpen) {
      return null;
    }
    drawerApi.drawerLoading(true);

    // const { id } = drawerApi.getData() as { id?: number | string };
    const { id, updataType } = drawerApi.getData() as {
      id?: number | string;
      updataType?: string;
    };

    formUpdataType.value = updataType ? updataType : 'index'; // 存储操作哪个表单

    isUpdate.value = !!id;

    // 更新 && 赋值
    if (isUpdate.value && id) {
      let record = {};
      if (updataType === 'edit') {
        record = await custInfoEditDetail(id);
      } else if (updataType === 'complete') {
        record = await custInfoCompleteDetail(id);
      } else {
        record = await custInfoDetail(id);
      }

      await formApi.setValues(record);
    }

    await markInitialized();
    drawerApi.drawerLoading(false);
  },
});

async function handleConfirm() {
  try {
    drawerApi.lock(true);
    const { valid } = await formApi.validate();
    if (!valid) {
      return;
    }
    const data = cloneDeep(await formApi.getValues());

    if (formUpdataType.value === 'edit') {
      await custInfoEditUpdate(data);
    } else if (formUpdataType.value === 'complete') {
      await custInfoCompleteUpdate(data);
    } else if (isUpdate.value) {
      await custInfoUpdate(data);
    } else {
      await custInfoAdd(data);
    }

    resetInitialized();
    emit('reload');
    drawerApi.close();
  } catch (error) {
    console.error(error);
  } finally {
    drawerApi.lock(false);
  }
}

async function handleClosed() {
  await formApi.resetForm();
  resetInitialized();
}

defineExpose({
  drawerApi,
});
</script>

<template>
  <BasicDrawer :title="title" class="w-[800px]">
    <BasicForm />
  </BasicDrawer>
</template>
