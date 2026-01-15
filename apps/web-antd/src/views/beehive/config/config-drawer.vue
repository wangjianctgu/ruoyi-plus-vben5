<script setup lang="ts">
import { computed, ref } from 'vue';

import { useVbenDrawer } from '@vben/common-ui';

import { useVbenForm } from '#/adapter/form';
import { addConfig, getConfig, updateConfig } from '#/api/beehive/config';
import type { ConfigRecord } from '#/api/beehive/config/model';
import { getSsIdFromPath } from '#/utils/ssid';

import { drawerSchema } from './data';

const emit = defineEmits<{ reload: [] }>();

const isUpdate = ref(false);
const title = computed(() => (isUpdate.value ? '修改参数' : '添加参数'));

const [BasicForm, formApi] = useVbenForm({
  commonConfig: {
    componentProps: {
      class: 'w-full',
      allowClear: true,
    },
    labelWidth: 100,
  },
  schema: drawerSchema(),
  showDefaultActions: false,
});

const [BasicDrawer, drawerApi] = useVbenDrawer({
  onConfirm: handleConfirm,
  async onOpenChange(isOpen) {
    if (!isOpen) return;
    drawerApi.drawerLoading(true);

    try {
      const { configId, update } = drawerApi.getData() as {
        configId?: string | number;
        update: boolean;
      };
      isUpdate.value = update;

      if (configId && update) {
        const record = await getConfig(configId);
        await formApi.setValues(record);
      } else {
        await formApi.setValues({
          ssId: getSsIdFromPath(),
          configType: 'Y',
        });
      }
    } catch (error) {
      console.error('Drawer open failed:', error);
    } finally {
      drawerApi.drawerLoading(false);
    }
  },
});

async function handleConfirm() {
  try {
    drawerApi.lock(true);
    const { valid } = await formApi.validate();
    if (!valid) return;

    const values = await formApi.getValues();
    const data = { ...values } as ConfigRecord;

    if (isUpdate.value) {
      await updateConfig(data);
    } else {
      await addConfig(data);
    }

    emit('reload');
    drawerApi.close();
  } catch (error) {
    console.error(error);
  } finally {
    drawerApi.lock(false);
  }
}
</script>

<template>
  <BasicDrawer :title="title" class="w-[600px]">
    <BasicForm />
  </BasicDrawer>
</template>
