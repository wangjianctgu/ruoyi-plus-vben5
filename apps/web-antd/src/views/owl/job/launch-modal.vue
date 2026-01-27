<script setup lang="ts">
import type { RuleObject } from 'ant-design-vue/es/form';

import { ref } from 'vue';

import { useVbenModal } from '@vben/common-ui';
import { $t } from '@vben/locales';

import { DatePicker, Form, FormItem } from 'ant-design-vue';

import { manualLaunchCheck } from '#/api/owl/job';

const emit = defineEmits<{ reload: [] }>();

/**
 * 定义表单数据类型
 */
interface FormData {
  dataDate?: string;
  workIds?: string[];
}

/**
 * 表单数据ref
 */
const formData = ref<FormData>({
  dataDate: undefined,
  workIds: [],
});

type AntdFormRules<T> = Partial<Record<keyof T, RuleObject[]>> & {
  [key: string]: RuleObject[];
};
/**
 * 表单校验规则
 */
const formRules = ref<AntdFormRules<FormData>>({
  dataDate: [{ required: true, message: '请选择日期' }],
});

/**
 * useForm解构出表单方法
 */
const { validate, validateInfos, resetFields } = Form.useForm(
  formData,
  formRules,
);

const [BasicModal, modalApi] = useVbenModal({
  class: 'w-[400px]',
  onClosed: handleClosed,
  onConfirm: handleConfirm,
  onOpenChange: async (isOpen) => {
    if (!isOpen) {
      return null;
    }
    modalApi.modalLoading(true);

    const { workIds } = modalApi.getData() as { workIds?: string[] };
    formData.value.workIds = workIds || [];

    modalApi.modalLoading(false);
  },
});

async function handleConfirm() {
  try {
    modalApi.lock(true);
    await validate();
    await manualLaunchCheck({
      workIds: formData.value.workIds,
      dataDate: formData.value.dataDate,
    });
    emit('reload');
    modalApi.close();
  } catch (error) {
    console.error(error);
  } finally {
    modalApi.lock(false);
  }
}

async function handleClosed() {
  formData.value = {
    dataDate: undefined,
    workIds: [],
  };
  resetFields();
}
</script>

<template>
  <BasicModal title="选择日期">
    <Form layout="vertical">
      <FormItem label="日期" v-bind="validateInfos.dataDate">
        <DatePicker
          v-model:value="formData.dataDate"
          value-format="YYYY-MM-DD"
          class="w-full"
        />
      </FormItem>
    </Form>
  </BasicModal>
</template>