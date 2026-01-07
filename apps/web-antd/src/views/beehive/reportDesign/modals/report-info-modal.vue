<script setup lang="ts">
import type { ReportDesign } from '#/api/beehive/reportDesign/model';

import { ref } from 'vue';

import { useVbenForm, useVbenModal } from '@vben/common-ui';

import { Button, message } from 'ant-design-vue';

import { getReportInfo, setReportInfo } from '#/api/beehive/reportDesign';

import { reportInfoSchema } from '../data';

const emit = defineEmits<{
  saveSuccess: [];
}>();

const [Modal, modalApi] = useVbenModal({
  async onOpenChange(isOpen) {
    if (isOpen) {
      const data = modalApi.getData<{ reportId: string }>();
      if (data?.reportId) {
        reportId.value = data.reportId;
        await loadReportInfo();
      }
    }
  },
});

const loading = ref(false);
const reportId = ref('');

const [Form, formApi] = useVbenForm({
  schema: reportInfoSchema(),
  showDefaultActions: false,
  commonConfig: {
    labelWidth: 100,
    componentProps: {
      class: 'w-full',
    },
  },
  wrapperClass: 'grid-cols-1 md:grid-cols-2',
});

async function loadReportInfo() {
  if (!reportId.value) return;
  loading.value = true;
  try {
    const data = await getReportInfo(reportId.value);
    if (data) {
      await formApi.setValues(data);
    }
  } catch {
    message.error('加载报表信息失败');
  } finally {
    loading.value = false;
  }
}

async function handleSubmit() {
  try {
    const values = await formApi.getValues();
    loading.value = true;
    await setReportInfo(values as ReportDesign.ReportRecord);
    message.success('保存成功');
    modalApi.close();
    emit('saveSuccess');
  } catch (error: any) {
    message.error(error.message || '保存失败');
  } finally {
    loading.value = false;
  }
}
</script>

<template>
  <Modal title="报表定义" class="w-[800px]">
    <div class="p-4">
      <Form />
    </div>

    <template #footer>
      <Button @click="modalApi.close()">取消</Button>
      <Button type="primary" :loading="loading" @click="handleSubmit">
        保存
      </Button>
    </template>
  </Modal>
</template>
