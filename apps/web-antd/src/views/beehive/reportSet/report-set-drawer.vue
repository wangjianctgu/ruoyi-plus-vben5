<script setup lang="ts">
import { computed, onMounted, ref } from 'vue';

import { useVbenDrawer } from '@vben/common-ui';
import { cloneDeep } from '@vben/utils';

import { useVbenForm } from '#/adapter/form';
import {
  addReportSet,
  getReportSet,
  updateReportSet,
} from '#/api/beehive/reportSet';
import { lpInstList } from '#/api/system/dept';
import { defaultFormValueGetter, useBeforeCloseDiff } from '#/utils/popup';

import { drawerSchema } from './data';

const emit = defineEmits<{ reload: [] }>();

interface DrawerProps {
  id?: number | string;
  update: boolean;
}

const isUpdate = ref(false);
const currentId = ref<number | string | undefined>();
const lpInsts = ref<any[]>([]);

const title = computed(() => {
  return isUpdate.value ? '修改报文集定义' : '添加报文集定义';
});

const [BasicForm, formApi] = useVbenForm({
  commonConfig: {
    componentProps: {
      class: 'w-full',
      allowClear: true,
      filterOption: true,
      showSearch: true,
    },
    formItemClass: 'col-span-2',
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

    const { id, update } = drawerApi.getData() as DrawerProps;
    isUpdate.value = update;
    currentId.value = id;

    if (id && update) {
      const record = await getReportSet(id);
      // 后端 reportFreqence 是逗号分隔的字符串，前端多选需要数组
      const values = {
        ...record,
        reportFreqence: record.reportFreqence
          ? record.reportFreqence.split(',')
          : [],
      };
      await formApi.setValues(values);
    }

    await markInitialized();

    drawerApi.drawerLoading(false);
  },
});

onMounted(async () => {
  lpInsts.value = await lpInstList();
});

async function handleConfirm() {
  try {
    drawerApi.lock(true);
    const { valid } = await formApi.validate();
    if (!valid) {
      return;
    }
    const data = cloneDeep(await formApi.getValues());

    // 回填 legalInstName
    const inst = lpInsts.value.find((i) => i.deptNo === data.legalInstNo);
    if (inst) {
      data.legalInstName = inst.deptName;
    }

    // 前端多选是数组，后端需要逗号分隔的字符串
    if (Array.isArray(data.reportFreqence)) {
      data.reportFreqence = data.reportFreqence.join(',');
    }

    if (isUpdate.value && currentId.value) {
      data.brsId = currentId.value;
    }

    await (isUpdate.value
      ? updateReportSet(data as any)
      : addReportSet(data as any));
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
