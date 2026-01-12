<script setup lang="ts">
import type { UploadProps } from 'ant-design-vue';

import type { ReportDesign } from '#/api/beehive/reportDesign/model';

import { computed, ref } from 'vue';

import { useVbenModal } from '@vben/common-ui';

import { UploadOutlined } from '@ant-design/icons-vue';
import {
  Button,
  Form,
  FormItem,
  Input,
  message,
  Tag,
  Upload,
} from 'ant-design-vue';

import { makeBee } from '#/api/beehive/reportDesign';
import { getSsIdFromPath } from '#/utils/ssid';

const [Modal, modalApi] = useVbenModal({
  onOpenChange(isOpen) {
    if (isOpen) {
      const data = modalApi.getData<{
        makeType: 'history' | 'new';
        selections: ReportDesign.ReportRecord[];
      }>();
      if (data) {
        selections.value = [...data.selections];
        form.value.makeType = data.makeType || 'new';
      }
      resetForm();
    }
  },
});

const loading = ref(false);
const selections = ref<ReportDesign.ReportRecord[]>([]);
const form = ref({
  file: null as File | null,
  fileName: '',
  bankName: '',
  makeType: 'new' as 'history' | 'new',
});

const fileList = ref<UploadProps['fileList']>([]);

const modalTitle = computed(() => {
  return form.value.makeType === 'new' ? '生成制度' : '生成历史制度';
});

function resetForm() {
  form.value = {
    file: null,
    fileName: '',
    bankName: '',
    makeType: form.value.makeType,
  };
  fileList.value = [];
}

const beforeUpload: UploadProps['beforeUpload'] = (file) => {
  const fileName = file.name.toLowerCase();
  if (!fileName.endsWith('.sql')) {
    message.error('请选择.sql格式的文件');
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

function handleRemoveReport(report: ReportDesign.ReportRecord) {
  const index = selections.value.findIndex(
    (item) => item.reportId === report.reportId,
  );
  if (index !== -1) {
    selections.value.splice(index, 1);
  }
}

async function handleSubmit() {
  if (selections.value.length === 0) {
    message.error('请至少选择一条报表记录');
    return;
  }

  loading.value = true;

  try {
    const formData = new FormData();
    if (form.value.file) {
      formData.append('file', form.value.file);
    } else {
      formData.append('file', new Blob());
    }
    formData.append('bankName', form.value.bankName);
    formData.append('makeType', form.value.makeType);
    formData.append('ssId', getSsIdFromPath());

    const reportIds = selections.value.map((r) => r.reportId).join(',');
    formData.append('reportIds', reportIds);

    const response = await makeBee(formData);

    // 创建下载链接
    const blob = new Blob([response as any], { type: 'application/bin' });
    const link = document.createElement('a');
    link.href = window.URL.createObjectURL(blob);
    const yyyymmdd = new Date().toISOString().slice(0, 10).replaceAll('-', '');
    link.download = `${getSsIdFromPath()}_${yyyymmdd}.beehive`;
    link.click();
    window.URL.revokeObjectURL(link.href);

    message.success('制度生成成功');
    modalApi.close();
  } catch (error: any) {
    message.error(error.message || '生成失败');
  } finally {
    loading.value = false;
  }
}
</script>

<template>
  <Modal :title="modalTitle" class="w-[500px]">
    <div class="p-4">
      <Form :model="form" layout="vertical">
        <FormItem label="SQL文件">
          <Upload
            v-model:file-list="fileList"
            :before-upload="beforeUpload"
            :max-count="1"
            accept=".sql"
            @remove="handleRemove"
          >
            <Button>
              <template #icon><UploadOutlined /></template>
              选择文件
            </Button>
          </Upload>
        </FormItem>

        <FormItem label="银行名称">
          <Input v-model:value="form.bankName" placeholder="请输入银行名称" />
        </FormItem>

        <FormItem label="已选报表">
          <div
            class="flex max-h-32 flex-wrap gap-2 overflow-y-auto rounded border bg-gray-50 p-2"
          >
            <Tag
              v-for="report in selections"
              :key="report.reportId"
              closable
              @close="handleRemoveReport(report)"
            >
              {{ report.reportId }}
            </Tag>
            <span v-if="selections.length === 0" class="text-gray-400">
              未选择任何报表
            </span>
          </div>
        </FormItem>
      </Form>
    </div>

    <template #footer>
      <Button @click="modalApi.close()">取消</Button>
      <Button type="primary" :loading="loading" @click="handleSubmit">
        生成
      </Button>
    </template>
  </Modal>
</template>
