<script setup lang="ts">
import type { UploadProps } from 'ant-design-vue';

import { ref } from 'vue';

import { useVbenModal } from '@vben/common-ui';

import { UploadOutlined } from '@ant-design/icons-vue';
import {
  Alert,
  Button,
  Form,
  FormItem,
  message,
  Radio,
  RadioGroup,
  Upload,
} from 'ant-design-vue';

import { historyUpload } from '#/api/beehive/reportDesign';
import { getSsIdFromPath } from '#/utils/ssid';

const emit = defineEmits<{
  success: [threadId: string, type: string, name: string];
}>();

const [Modal, modalApi] = useVbenModal({
  onOpenChange(isOpen) {
    if (isOpen) {
      resetForm();
    }
  },
});

const loading = ref(false);
const form = ref({
  file: null as File | null,
  fileName: '',
  coverOrskip: 'cover',
});

const fileList = ref<UploadProps['fileList']>([]);

function resetForm() {
  form.value = {
    file: null,
    fileName: '',
    coverOrskip: 'cover',
  };
  fileList.value = [];
}

const beforeUpload: UploadProps['beforeUpload'] = (file) => {
  const fileName = file.name.toLowerCase();
  const isValid =
    fileName.endsWith('.xlsx') ||
    fileName.endsWith('.xls') ||
    fileName.endsWith('.zip');
  if (!isValid) {
    message.error('请选择Excel或Zip格式的文件');
    return Upload.LIST_IGNORE;
  }
  form.value.file = file;
  form.value.fileName = file.name;
  return false;
};

const handleRemove = () => {
  form.value.file = null;
  form.value.fileName = '';
};

async function handleSubmit() {
  if (!form.value.file) {
    message.error('请选择要上传的历史口径文件');
    return;
  }

  loading.value = true;

  try {
    const formData = new FormData();
    formData.append('file', form.value.file);
    formData.append('ssId', getSsIdFromPath());
    formData.append('coverOrskip', form.value.coverOrskip);

    const threadId = await historyUpload(formData);
    message.success('历史口径开始导入，请稍后查看日志');
    modalApi.close();

    if (threadId) {
      emit('success', threadId, 'history_import', '历史口径导入');
    }
  } catch (error: any) {
    message.error(error.message || '导入失败');
  } finally {
    loading.value = false;
  }
}
</script>

<template>
  <Modal title="历史口径导入" class="w-[500px]">
    <div class="p-4">
      <div class="mb-6 text-center">
        <UploadOutlined class="mb-2 text-5xl text-primary" />
        <h3 class="text-lg font-bold">历史口径导入</h3>
        <p class="text-gray-500">请选择历史口径文件并设置导入方式</p>
      </div>

      <Form :model="form" layout="vertical">
        <FormItem label="历史口径文件" required>
          <Upload
            v-model:file-list="fileList"
            :before-upload="beforeUpload"
            :max-count="1"
            accept=".xlsx,.xls,.zip"
            @remove="handleRemove"
          >
            <Button>
              <template #icon><UploadOutlined /></template>
              选择文件
            </Button>
          </Upload>
        </FormItem>

        <FormItem label="口径处理方式">
          <RadioGroup v-model:value="form.coverOrskip">
            <Radio value="cover">覆盖原有口径</Radio>
            <Radio value="skip">跳过原有口径</Radio>
          </RadioGroup>
        </FormItem>
      </Form>

      <Alert
        message="提示"
        description="导入历史口径会更新现有口径数据，请谨慎操作"
        type="warning"
        show-icon
        class="mt-4"
      />
    </div>

    <template #footer>
      <Button @click="modalApi.close()">取消</Button>
      <Button type="primary" :loading="loading" @click="handleSubmit">
        <template #icon><UploadOutlined /></template>
        导入
      </Button>
    </template>
  </Modal>
</template>
