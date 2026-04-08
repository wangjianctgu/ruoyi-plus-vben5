<script setup lang="ts">
import type { UploadFile } from 'ant-design-vue/es/upload/interface';

import { ref } from 'vue';

import { useVbenModal } from '@vben/common-ui';
import { ExcelIcon, InBoxIcon } from '@vben/icons';

import { Modal, Upload } from 'ant-design-vue';

import { importInvoiceVerify, downloadInvoiceVerifyTemplate } from '#/api/input/invoiceVerify';
import { downloadExcelFile } from '#/utils/file/download';

const emit = defineEmits<{ success: [] }>();

const [BasicModal, modalApi] = useVbenModal({
  title: '导入发票查验',
  width: '600px',
  onClosed: () => {
    fileList.value = [];
  },
  onConfirm: handleConfirm,
});

const UploadDragger = Upload.Dragger;

const fileList = ref<UploadFile[]>([]);

async function handleConfirm() {
  const file = fileList.value[0]?.originFileObj as File | undefined;
  if (!file) {
    Modal.warning({
      title: '提示',
      content: '请先选择要导入的 Excel 文件',
    });
    return;
  }

  try {
    await importInvoiceVerify(file);
    // 导入成功，关闭弹框并刷新列表
    modalApi.close();
    emit('success');
  } catch (error) {
    console.error('导入失败:', error);
  }
}

async function handleDownloadTemplate() {
  try {
    const data = await downloadInvoiceVerifyTemplate();
    downloadExcelFile(data, '发票查验导入模板');
  } catch (error) {
    Modal.error({
      title: '提示',
      content: '下载模板失败',
    });
  }
}

function downloadExcelFile(data: BlobPart, filename: string) {
  const blob = new Blob([data], { type: 'application/octet-stream' });
  const blobURL = window.URL.createObjectURL(blob);
  const tempLink = document.createElement('a');
  tempLink.style.display = 'none';
  tempLink.href = blobURL;
  tempLink.setAttribute('download', `${filename}-${Date.now()}.xlsx`);
  document.body.append(tempLink);
  tempLink.click();
  tempLink.remove();
  window.URL.revokeObjectURL(blobURL);
}
</script>

<template>
  <BasicModal>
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
          请按照模板格式填写发票信息进行导入
        </p>
      </UploadDragger>

      <div class="flex items-center justify-center gap-2 text-sm">
        <span>首次使用请先下载模板：</span>
        <a-button type="link" @click="handleDownloadTemplate">
          <div class="flex items-center gap-1">
            <ExcelIcon />
            <span>下载模板</span>
          </div>
        </a-button>
      </div>
    </div>
  </BasicModal>
</template>