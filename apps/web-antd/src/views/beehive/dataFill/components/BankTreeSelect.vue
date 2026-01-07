<script setup lang="ts">
import { ref, watch } from 'vue';

import { TreeSelect } from 'ant-design-vue';

import { getInstTree, getTaskTemplate } from '#/api/beehive/taskTemplate';
import { getSsIdFromPath } from '#/utils/ssid';

interface Props {
  value?: string;
  taskTemplateId?: string;
  ssId?: string;
  dataDate?: string;
  placeholder?: string;
  width?: string;
}

const props = withDefaults(defineProps<Props>(), {
  value: undefined,
  taskTemplateId: undefined,
  ssId: getSsIdFromPath(),
  dataDate: undefined,
  placeholder: '请选择机构',
  width: '250px',
});

const emit = defineEmits(['update:value', 'change', 'loaded']);

const loading = ref(false);
const treeData = ref<any[]>([]);
const selectedId = ref<string | undefined>(props.value);

async function loadBankTree() {
  if (!props.taskTemplateId || !props.ssId) return;

  try {
    loading.value = true;
    const templateRes = await getTaskTemplate(props.ssId, props.taskTemplateId);
    if (templateRes) {
      const summaryTypeId = templateRes.summaryTypeId || '1104';
      const treeRes = await getInstTree({
        summaryTypeId,
        taskTemplateId: props.taskTemplateId,
        ssId: props.ssId,
      });
      treeData.value = (treeRes as any).treeData || [];
      emit('loaded', treeData.value);
    }
  } catch (error) {
    console.error('加载机构树失败', error);
  } finally {
    loading.value = false;
  }
}

watch(
  () => [props.taskTemplateId, props.ssId],
  () => {
    loadBankTree();
  },
  { immediate: true },
);

watch(
  () => props.value,
  (newVal) => {
    selectedId.value = newVal;
  },
);

function handleChange(val: any, label: any, extra: any) {
  emit('update:value', val);
  emit('change', { id: val, label, extra });
}
</script>

<template>
  <TreeSelect
    v-model:value="selectedId"
    :tree-data="treeData"
    :placeholder="placeholder"
    :style="{ width }"
    show-search
    allow-clear
    tree-default-expand-all
    :field-names="{ label: 'label', value: 'id', children: 'children' }"
    @change="handleChange"
  />
</template>
