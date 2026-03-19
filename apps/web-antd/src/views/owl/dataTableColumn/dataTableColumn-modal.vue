<script setup lang="ts">
import type { RuleObject } from 'ant-design-vue/es/form';

import { computed, ref } from 'vue';

import { useVbenModal } from '@vben/common-ui';
import { $t } from '@vben/locales';
import { cloneDeep } from '@vben/utils';

import { DatePicker, Form, FormItem, Input, InputNumber, Select } from 'ant-design-vue';

import {
  addDataTableColumn,
  getDataTableColumn,
  updateDataTableColumn,
} from '#/api/owl/dataTableColumn';
import { useBeforeCloseDiff } from '#/utils/popup';

const emit = defineEmits<{ reload: [] }>();

const isUpdate = ref(false);
const title = computed(() => {
  return isUpdate.value ? $t('pages.common.edit') : $t('pages.common.add');
});

interface FormData {
  columnId?: string;
  tableId?: string;
  fieldName?: string;
  fieldDes?: string;
  fieldType?: string;
  javaField?: string;
  javaType?: string;
  sort?: number;
  createBy?: string;
  createTime?: string;
  updateBy?: string;
  updateTime?: string;
}

const defaultValues: FormData = {
  columnId: undefined,
  tableId: '',
  fieldName: '',
  fieldDes: '',
  fieldType: undefined,
  javaField: '',
  javaType: undefined,
  sort: 0,
  createBy: undefined,
  createTime: undefined,
  updateBy: undefined,
  updateTime: undefined,
};

const formData = ref(defaultValues);

type AntdFormRules<T> = Partial<Record<keyof T, RuleObject[]>> & {
  [key: string]: RuleObject[];
};

const formRules = ref<AntdFormRules<FormData>>({
  tableId: [
    { required: true, message: $t('ui.formRules.required') },
  ],
  fieldName: [
    { required: true, message: $t('ui.formRules.required') },
  ],
  fieldDes: [
    { required: true, message: $t('ui.formRules.required') },
  ],
  fieldType: [
    { required: true, message: $t('ui.formRules.required') },
  ],
  javaField: [
    { required: true, message: $t('ui.formRules.required') },
  ],
  javaType: [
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
      const record = await getDataTableColumn(id);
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
      ? updateDataTableColumn(data)
      : addDataTableColumn(data));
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

// 字段数据类型选项
const fieldTypeOptions = [
  { label: '字符串', value: 'String' },
  { label: '整数', value: 'Integer' },
  { label: '长整数', value: 'Long' },
  { label: '浮点数', value: 'Float' },
  { label: '双精度', value: 'Double' },
  { label: '布尔值', value: 'Boolean' },
  { label: '日期', value: 'Date' },
  { label: '时间', value: 'DateTime' },
  { label: '文本', value: 'Text' },
];

// JAVA变量类型选项
const javaTypeOptions = [
  { label: 'Long', value: 'Long' },
  { label: 'String', value: 'String' },
  { label: 'Date', value: 'Date' },
  { label: 'Map', value: 'Map' },
  { label: 'List', value: 'List' },
  { label: 'BigDecimal', value: 'BigDecimal' },
  { label: 'Integer', value: 'Integer' },
  { label: 'Boolean', value: 'Boolean' },
  { label: 'Double', value: 'Double' },
];
</script>

<template>
  <BasicModal :title="title">
    <Form layout="vertical">
      <FormItem label="归属表编号" v-bind="validateInfos.tableId">
        <Input
          v-model:value="formData.tableId"
          :placeholder="$t('ui.formRules.required')"
        />
      </FormItem>
      <FormItem label="字段名" v-bind="validateInfos.fieldName">
        <Input
          v-model:value="formData.fieldName"
          :placeholder="$t('ui.formRules.required')"
        />
      </FormItem>
      <FormItem label="字段描述" v-bind="validateInfos.fieldDes">
        <Input.TextArea
          v-model:value="formData.fieldDes"
          :placeholder="$t('ui.formRules.required')"
          :rows="2"
        />
      </FormItem>
      <FormItem label="字段数据类型" v-bind="validateInfos.fieldType">
        <Select
          v-model:value="formData.fieldType"
          :placeholder="$t('ui.formRules.required')"
          allow-clear
          show-search
          :filter-option="(input: string, option: any) => {
            return option.label.toLowerCase().includes(input.toLowerCase());
          }"
          :options="fieldTypeOptions"
        />
      </FormItem>
      <FormItem label="JAVA变量名" v-bind="validateInfos.javaField">
        <Input
          v-model:value="formData.javaField"
          :placeholder="$t('ui.formRules.required')"
        />
      </FormItem>
      <FormItem label="JAVA变量类型" v-bind="validateInfos.javaType">
        <Select
          v-model:value="formData.javaType"
          :placeholder="$t('ui.formRules.required')"
          allow-clear
          show-search
          :filter-option="(input: string, option: any) => {
            return option.label.toLowerCase().includes(input.toLowerCase());
          }"
          :options="javaTypeOptions"
        />
      </FormItem>
      <FormItem label="排序">
        <InputNumber v-model:value="formData.sort" :min="0" class="w-full" />
      </FormItem>
      <FormItem v-if="isUpdate" label="创建者">
        <Input v-model:value="formData.createBy" disabled />
      </FormItem>
      <FormItem v-if="isUpdate" label="创建时间">
        <DatePicker
          v-model:value="formData.createTime"
          show-time
          format="YYYY-MM-DD HH:mm:ss"
          class="w-full"
          disabled
        />
      </FormItem>
      <FormItem v-if="isUpdate" label="更新者">
        <Input v-model:value="formData.updateBy" disabled />
      </FormItem>
      <FormItem v-if="isUpdate" label="更新时间">
        <DatePicker
          v-model:value="formData.updateTime"
          show-time
          format="YYYY-MM-DD HH:mm:ss"
          class="w-full"
          disabled
        />
      </FormItem>
    </Form>
  </BasicModal>
</template>