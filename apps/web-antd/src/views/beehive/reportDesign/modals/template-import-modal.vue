<script setup lang="ts">
import type { UploadProps } from 'ant-design-vue';

import { ref } from 'vue';

import { useVbenModal } from '@vben/common-ui';

import { UploadOutlined } from '@ant-design/icons-vue';
import {
  Alert,
  Button,
  DatePicker,
  Form,
  FormItem,
  Input,
  message,
  Upload,
} from 'ant-design-vue';
import dayjs from 'dayjs';

import { uploadReportTemplate } from '#/api/beehive/reportDesign';
import { getSsIdFromPath } from '#/utils/ssid';

const emit = defineEmits<{
  reload: [];
}>();

const [Modal, modalApi] = useVbenModal({
  onOpenChange(isOpen) {
    if (isOpen) {
      resetForm();
    }
  },
});

const loading = ref(false);
const formRef = ref();
const form = ref({
  reportId: '',
  startDate: dayjs('2000-01-01'),
  file: null as File | null,
  fileName: '',
});

const fileList = ref<UploadProps['fileList']>([]);

const rules = {
  reportId: [{ required: true, message: '请输入报表编号', trigger: 'blur' }],
  startDate: [{ required: true, message: '请选择启用时间', trigger: 'change' }],
};

function resetForm() {
  form.value = {
    reportId: '',
    startDate: dayjs('2000-01-01'),
    file: null,
    fileName: '',
  };
  fileList.value = [];
}

const beforeUpload: UploadProps['beforeUpload'] = (file) => {
  const isExcel =
    file.type ===
      'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' ||
    file.type === 'application/vnd.ms-excel';
  if (!isExcel) {
    message.error('只能上传Excel文件！');
    return Upload.LIST_IGNORE;
  }
  form.value.file = file;
  form.value.fileName = file.name;
  return false; // 阻止自动上传
};

const handleRemove = () => {
  form.value.file = null;
  form.value.fileName = '';
};

async function handleSubmit() {
  try {
    await formRef.value?.validate();

    if (!form.value.file) {
      message.error('请选择要上传的模板文件');
      return;
    }

    loading.value = true;

    const formData = new FormData();
    formData.append('file', form.value.file);
    formData.append('reportId', form.value.reportId);
    formData.append(
      'startDate',
      form.value.startDate?.format('YYYY-MM-DD') || '2000-01-01',
    );
    formData.append('ssId', getSsIdFromPath());

    await uploadReportTemplate(formData);
    message.success('模板导入成功');
    modalApi.close();
    emit('reload');
  } catch (error: any) {
    if (error.message) {
      message.error(error.message);
    }
  } finally {
    loading.value = false;
  }
}
</script>

<template>
  <Modal title="模板导入" class="w-[600px]">
    <div class="p-4">
      <div class="mb-6 text-center">
        <UploadOutlined class="mb-2 text-5xl text-primary" />
        <h3 class="text-lg font-bold">导入报表模板</h3>
        <p class="text-gray-500">请填写以下信息并选择Excel模板文件</p>
      </div>

      <Form ref="formRef" :model="form" :rules="rules" layout="vertical">
        <FormItem label="报表编号" name="reportId">
          <Input
            v-model:value="form.reportId"
            placeholder="请输入报表编号"
            allow-clear
          />
        </FormItem>

        <FormItem label="启用时间" name="startDate">
          <DatePicker
            v-model:value="form.startDate"
            format="YYYY-MM-DD"
            value-format="YYYY-MM-DD"
            style="width: 100%"
            placeholder="选择日期"
          />
        </FormItem>

        <FormItem label="模板文件" required>
          <Upload
            v-model:file-list="fileList"
            :before-upload="beforeUpload"
            :max-count="1"
            accept=".xlsx,.xls"
            @remove="handleRemove"
          >
            <Button>
              <template #icon><UploadOutlined /></template>
              选择文件
            </Button>
          </Upload>
        </FormItem>
      </Form>

      <Alert
        message="提示"
        description="请确保上传的是有效的Excel模板文件（.xlsx或.xls格式）"
        type="info"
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
