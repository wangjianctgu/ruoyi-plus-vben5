<script setup lang="ts">
import { computed, nextTick, ref } from 'vue';

import { useVbenModal } from '@vben/common-ui';

import { useVbenForm } from '#/adapter/form';
import { FileUpload } from '#/components/upload-server';
import { defaultFormValueGetter, useBeforeCloseDiff } from '#/utils/popup';

import { modalSchema } from './data';

const emit = defineEmits<{ reload: [] }>();

const fileList = ref<string[]>([]);

const [BasicForm, formApi] = useVbenForm({
  commonConfig: {
    labelWidth: 120,
  },
  schema: modalSchema(),
  showDefaultActions: false,
  wrapperClass: 'grid-cols-1',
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
      return null;
    }
    if (fileList.value.length > 0) {
      fileList.value = [];
      emit('reload');
      await markInitialized();
      modalApi.close();
      return null;
    }
  },
});

// 过滤表单值，只传递有效的非空值
const formData = computed(() => {
  const values = formApi.getValues();
  return values;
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
        :data="formData"
      />
    </div>
  </BasicModal>
</template>
