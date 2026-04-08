<script setup lang="ts">
import type { UploadFile } from 'ant-design-vue/es/upload/interface';

import { ref } from 'vue';

import { useVbenModal } from '@vben/common-ui';
import { InBoxIcon } from '@vben/icons';

import { Alert, message, Upload } from 'ant-design-vue';

import { withholdPaymentImportAccount } from '#/api/input/withholdPayment';

const emit = defineEmits<{ success: [] }>();

const UploadDragger = Upload.Dragger;
const fileList = ref<UploadFile[]>([]);

const [BasicModal, modalApi] = useVbenModal({
  onCancel: handleCancel,
  onClosed: resetState,
  onConfirm: handleSubmit,
});

async function handleSubmit() {
  const file = fileList.value[0]?.originFileObj as File | undefined;
  if (!file) {
    message.warning('请先选择要导入的 Excel 文件');
    return;
  }

  try {
    modalApi.modalLoading(true);
    await withholdPaymentImportAccount(file);
    emit('success');
    modalApi.close();
  } finally {
    modalApi.modalLoading(false);
  }
}

function handleCancel() {
  modalApi.close();
}

function resetState() {
  fileList.value = [];
}
</script>

<template>
  <BasicModal
    :close-on-click-modal="false"
    :fullscreen-button="false"
    title="导入代扣代缴入账"
    class="w-[720px]"
  >
    <div class="space-y-4">
      <UploadDragger
        v-model:file-list="fileList"
        :before-upload="() => false"
        :max-count="1"
        :show-upload-list="true"
        accept="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet, application/vnd.ms-excel"
      >
        <p class="ant-upload-drag-icon flex items-center justify-center">
          <InBoxIcon class="size-[48px] text-primary" />
        </p>
        <p class="ant-upload-text">点击或者拖拽 Excel 文件到此处</p>
        <p class="ant-upload-hint">
          表头需包含代扣代缴完税凭证号、入账用途、入账时间，系统会按用途和时间分组提交入账。
        </p>
      </UploadDragger>

      <Alert
        message="导入模板中撤销入账用途为 06，正常入账用途为 02 或 03；入账时间建议按 YYYYMMDD 或 YYYY-MM-DD 维护。"
        show-icon
        type="info"
      />
    </div>
  </BasicModal>
</template>
