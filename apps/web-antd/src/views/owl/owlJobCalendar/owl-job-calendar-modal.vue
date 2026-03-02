<script setup lang="ts">
import type { OwlJobCalendar } from '#/api/owl/owlJobCalendar/model';

import { computed, ref } from 'vue';

import { useVbenModal } from '@vben/common-ui';

import { message } from 'ant-design-vue';

import { addOwlJobCalendar, owlJobCalendarInfo, updateOwlJobCalendar } from '#/api/owl/owlJobCalendar';

import { formSchema } from './modal-data';

const emit = defineEmits<{ reload: [] }>();

const [Modal, modalApi] = useVbenModal({
  fullscreenButton: false,
  draggable: true,
  title: computed(() => (isEdit.value ? '修改流程日历' : '新增流程日历')),
});

const isEdit = computed(() => !!modalApi.getData()?.id);

const formRef = ref();
const formData = ref<Partial<OwlJobCalendar>>({});

async function handleSubmit() {
  try {
    await formRef.value?.validate();
    const data = modalApi.getData();
    if (data?.id) {
      // 修改
      await updateOwlJobCalendar({
        ...formData.value,
        logicId: data.id,
      });
      message.success('修改成功');
    } else {
      // 新增
      await addOwlJobCalendar(formData.value);
      message.success('新增成功');
    }
    modalApi.close();
    emit('reload');
  } catch (error) {
    console.error('表单验证失败:', error);
  }
}

async function handleOpen() {
  const data = modalApi.getData();
  if (data?.id) {
    // 修改时加载数据
    const response = await owlJobCalendarInfo(data.id);
    formData.value = response;
  } else {
    // 新增时清空表单
    formData.value = {};
  }
}

modalApi.onOpen(handleOpen);
</script>

<template>
  <Modal
    :loading="modalApi.isLoading"
    @ok="handleSubmit"
  >
    <VbenForm
      ref="formRef"
      :schema="formSchema"
      :model-value="formData"
      @update:model-value="formData = $event"
    />
  </Modal>
</template>