<script setup lang="ts">
import type { RuleObject } from 'ant-design-vue/es/form';

import { computed, ref } from 'vue';

import { useVbenModal } from '@vben/common-ui';
import { $t } from '@vben/locales';
import { cloneDeep } from '@vben/utils';

import { Form, FormItem, Input, InputNumber } from 'ant-design-vue';

import {
  addDataVerifyPattern,
  getDataVerifyPattern,
  updateDataVerifyPattern,
} from '#/api/owl/dataVerifyPattern';
import { useBeforeCloseDiff } from '#/utils/popup';

const emit = defineEmits<{ reload: [] }>();

const isUpdate = ref(false);
const title = computed(() => {
  return isUpdate.value ? $t('pages.common.edit') : $t('pages.common.add');
});

interface FormData {
  verifyPatternId?: string;
  verifyPatternNo?: string;
  verifyPatternName?: string;
  verifyPattern?: string;
  verifyPatternMessage?: string;
  sort?: number;
  remark?: string;
}

const defaultValues: FormData = {
  verifyPatternId: undefined,
  verifyPatternNo: '',
  verifyPatternName: '',
  verifyPattern: '',
  verifyPatternMessage: '',
  sort: 0,
  remark: '',
};

const formData = ref(defaultValues);

type AntdFormRules<T> = Partial<Record<keyof T, RuleObject[]>> & {
  [key: string]: RuleObject[];
};

const formRules = ref<AntdFormRules<FormData>>({
  verifyPatternNo: [
    { required: true, message: $t('ui.formRules.required') },
  ],
  verifyPatternName: [
    { required: true, message: $t('ui.formRules.required') },
  ],
  verifyPattern: [
    { required: true, message: $t('ui.formRules.required') },
  ],
  verifyPatternMessage: [
    { required: true, message: $t('ui.formRules.required') },
  ],
});

const { validate, validateInfos, resetFields } = Form.useForm(
  formData,
  formRules,
);

function customFormValueGetter() {
  return JSON.stringify(formData.value);
}

const { onBeforeClose, markInitialized, resetInitialized } = useBeforeCloseDiff(
  {
    initializedGetter: customFormValueGetter,
    currentGetter: customFormValueGetter,
  },
);

const [BasicModal, modalApi] = useVbenModal({
  class: 'w-[600px]',
  fullscreenButton: true,
  onBeforeClose,
  onClosed: handleClosed,
  onConfirm: handleConfirm,
  onOpenChange: async (isOpen) => {
    if (!isOpen) {
      return null;
    }
    modalApi.modalLoading(true);

    const { id } = modalApi.getData() as { id?: string };
    isUpdate.value = !!id;
    if (isUpdate.value && id) {
      const record = await getDataVerifyPattern(id);
      formData.value = record;
    }
    await markInitialized();

    modalApi.modalLoading(false);
  },
});

async function handleConfirm() {
  try {
    modalApi.lock(true);
    await validate();
    const data = cloneDeep(formData.value);
    await (isUpdate.value
      ? updateDataVerifyPattern(data)
      : addDataVerifyPattern(data));
    resetInitialized();
    emit('reload');
    modalApi.close();
  } catch (error) {
    console.error(error);
  } finally {
    modalApi.lock(false);
  }
}

async function handleClosed() {
  formData.value = defaultValues;
  resetFields();
  resetInitialized();
}
</script>

<template>
  <BasicModal :title="title">
    <Form layout="vertical" style="padding: 20px;">
      <FormItem label="正则编号" v-bind="validateInfos.verifyPatternNo">
        <Input
          v-model:value="formData.verifyPatternNo"
          :placeholder="$t('ui.formRules.required')"
          :disabled="isUpdate"
        />
      </FormItem>
      <FormItem label="正则名称" v-bind="validateInfos.verifyPatternName">
        <Input
          v-model:value="formData.verifyPatternName"
          :placeholder="$t('ui.formRules.required')"
        />
      </FormItem>
      <FormItem label="正则规则" v-bind="validateInfos.verifyPattern">
        <Input.TextArea
          v-model:value="formData.verifyPattern"
          :placeholder="$t('ui.formRules.required')"
          :rows="3"
        />
      </FormItem>
      <FormItem label="正则错误提示" v-bind="validateInfos.verifyPatternMessage">
        <Input.TextArea
          v-model:value="formData.verifyPatternMessage"
          :placeholder="$t('ui.formRules.required')"
          :rows="2"
        />
      </FormItem>
      <FormItem label="排序">
        <InputNumber v-model:value="formData.sort" :min="0" class="w-full" />
      </FormItem>
      <FormItem label="备注">
        <Input.TextArea v-model:value="formData.remark" :rows="3" />
      </FormItem>
    </Form>
  </BasicModal>
</template>
