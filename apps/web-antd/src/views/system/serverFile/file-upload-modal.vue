<script setup lang="ts">
import { computed, nextTick, ref, watch } from 'vue'; // 新增 watch

import { useVbenModal } from '@vben/common-ui';

import { useVbenForm } from '#/adapter/form';
import { FileUpload } from '#/components/upload-server';
import { defaultFormValueGetter, useBeforeCloseDiff } from '#/utils/popup';

import { modalSchema } from './data';

const emit = defineEmits<{ reload: [] }>();

const fileList = ref<string[]>([]);

// 定义响应式的表单数据存储，用于实时同步表单值
const formValues = ref<Record<string, any>>({});

const [BasicForm, formApi] = useVbenForm({
  commonConfig: {
    labelWidth: 120,
  },
  schema: modalSchema(),
  showDefaultActions: false,
  wrapperClass: 'grid-cols-1',
  // 使用 handleValuesChange 回调实时更新表单值
  handleValuesChange: (values) => {
    formValues.value = values;
  },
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
  onOpenChange: async (isOpen) => {
    if (isOpen) {
      await nextTick();
      const values = await formApi.getValues();
      formValues.value = values;
      return null;
    }
    if (fileList.value.length > 0) {
      fileList.value = [];
      emit('reload');
    }
    await markInitialized();
    modalApi.close();
    return null;
  },
});

// 初始化时设置表单值
watch(
  () => formApi.isMounted,
  async (isMounted) => {
    if (isMounted) {
      await nextTick();
      const values = await formApi.getValues();
      formValues.value = values;
    }
  },
  { immediate: true },
);

// 最终给FileUpload绑定的data，使用formValues确保响应式更新
// formValues通过watch实时同步表单值，computed能正确追踪到变化
const uploadData = computed(() => {
  return { ...formValues.value };
});

async function handleClosed() {
  await formApi.resetForm();
  resetInitialized();
}
</script>

<template>
  <BasicModal
    :close-on-click-modal="false"
    :footer="false"
    :fullscreen-button="false"
    title="文件上传"
  >
    <BasicForm />
    <div class="flex flex-col gap-4">
      <FileUpload
        v-model:value="fileList"
        :enable-drag-upload="true"
        :max-count="3"
        upload-url="/system/serverFile/upload/file"
        :data="uploadData"
      />
    </div>
  </BasicModal>
</template>
