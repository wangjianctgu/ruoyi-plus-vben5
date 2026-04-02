<script setup lang="ts">
import { computed, ref } from 'vue';

import { useVbenDrawer } from '@vben/common-ui';
import { cloneDeep } from '@vben/utils';
import { message } from 'ant-design-vue';

import { useVbenForm } from '#/adapter/form';
import { redInvoiceHzqrdInfo, redInvoiceHzqrdUpdate } from '#/api/input/redInvoice/hzqrd';
import { defaultFormValueGetter, useBeforeCloseDiff } from '#/utils/popup';

import { drawerSchema } from './data';

const emit = defineEmits<{ reload: [] }>();

const isUpdate = ref(false);
const title = computed(() => {
  return isUpdate.value ? '编辑红字确认单' : '新增红字确认单';
});

const [BasicForm, formApi] = useVbenForm({
  commonConfig: {
    formItemClass: 'col-span-2',
    componentProps: {
      class: 'w-full',
    },
    labelWidth: 140,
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

    try {
      const drawerData = drawerApi.getData() as {
        id?: number | string;
        record?: Record<string, unknown>;
        uuid?: string;
      };
      const rowData = drawerData.record as
        | { id?: number | string; uuid?: number | string }
        | undefined;
      const id = drawerData.id ?? drawerData.uuid ?? rowData?.id ?? rowData?.uuid;
      isUpdate.value = !!id;

      if (rowData) {
        await formApi.setValues(rowData);
      }

      if (isUpdate.value && id) {
        try {
          const detail = await redInvoiceHzqrdInfo(id);
          const detailRecord = (detail as { data?: Record<string, unknown> }).data ?? detail;
          await formApi.setValues(detailRecord);
        } catch (error) {
          console.error(error);
          if (!rowData) {
            message.warning('详情加载失败');
          }
        }
      }

      await markInitialized();
    } finally {
      drawerApi.drawerLoading(false);
    }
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
    await redInvoiceHzqrdUpdate(data);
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
</script>

<template>
  <BasicDrawer :title="title" class="w-[800px]">
    <BasicForm />
  </BasicDrawer>
</template>
