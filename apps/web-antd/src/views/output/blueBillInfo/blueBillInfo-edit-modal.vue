<script setup lang="ts">
import { computed, ref } from 'vue';

import { useVbenModal } from '@vben/common-ui';
import { message } from 'ant-design-vue';
import { $t } from '@vben/locales';
import { cloneDeep } from '@vben/utils';

import { useVbenForm } from '#/adapter/form';
import { getEditBillInfo, updateBillInfo } from '#/api/output/blueBillInfo';
import { defaultFormValueGetter, useBeforeCloseDiff } from '#/utils/popup';
import { getDictOptions } from '#/utils/dict';
import { DictEnum } from '@vben/constants';

import type { VbenFormSchema } from '@vben/common-ui';

const emit = defineEmits<{ reload: [] }>();

const isUpdate = ref(false);
const openType = ref<'edit'>('edit');
const title = computed(() => '修改蓝票信息');

// 编辑表单配置
const editSchema = (): VbenFormSchema[] => [
  { component: 'Divider', label: '购方信息', fieldName: 'divider1', formItemClass: 'col-span-2' },
  { component: 'Input', fieldName: 'gmfmc', label: '购方名称', rules: 'required' },
  { component: 'Input', fieldName: 'gmfnsrsbh', label: '购方税号', rules: 'required' },
  { component: 'Input', fieldName: 'gmfdzdh', label: '购方地址电话' },
  { component: 'Input', fieldName: 'gmfkhh', label: '购方开户行' },
  { component: 'Input', fieldName: 'gmfyhzh', label: '购方银行账号' },
  { component: 'Input', fieldName: 'gmfemail', label: '购方邮箱' },
  { component: 'Divider', label: '金额信息', fieldName: 'divider2', formItemClass: 'col-span-2' },
  { component: 'Input', fieldName: 'hjje', label: '合计金额', rules: 'required' },
  { component: 'Input', fieldName: 'hjse', label: '合计税额', rules: 'required' },
  { component: 'Input', fieldName: 'jshj', label: '价税合计', rules: 'required' },
  { component: 'Divider', label: '开票信息', fieldName: 'divider3', formItemClass: 'col-span-2' },
  {
    component: 'Select',
    fieldName: 'fpzl',
    label: '发票种类',
    rules: 'required',
    componentProps: { options: getDictOptions(DictEnum.OUTPUT_DIGITAL_FAPIAO_TYPE) },
  },
  {
    component: 'Select',
    fieldName: 'issueType',
    label: '开具种类',
    componentProps: { options: getDictOptions(DictEnum.OUTPUT_ISSUE_TYPE) },
  },
  { component: 'Textarea', fieldName: 'bz', label: '备注' },
];

const [BasicForm, formApi] = useVbenForm({
  commonConfig: {
    labelWidth: 140,
    formItemClass: 'col-span-1',
    componentProps: { class: 'w-full' },
  },
  schema: editSchema(),
  showDefaultActions: false,
  wrapperClass: 'grid-cols-2',
});

const { onBeforeClose, markInitialized, resetInitialized } = useBeforeCloseDiff(
  {
    initializedGetter: defaultFormValueGetter(formApi),
    currentGetter: defaultFormValueGetter(formApi),
  },
);

const [BasicModal, modalApi] = useVbenModal({
  fullscreenButton: false,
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

    if (id) {
      try {
        const record = await getEditBillInfo(id);
        await formApi.setValues(record);
      } catch (error) {
        console.error('获取详情失败:', error);
      }
    }

    markInitialized();
    modalApi.modalLoading(false);
  },
});

async function handleConfirm() {
  try {
    modalApi.lock(true);

    const { valid } = await formApi.validate();
    if (!valid) {
      return;
    }
    const data = cloneDeep(await formApi.getValues());

    await updateBillInfo(data);

    resetInitialized();
    emit('reload');
    message.success('修改成功');
    modalApi.close();
  } catch (error) {
    console.error(error);
    message.error('修改失败');
  } finally {
    modalApi.lock(false);
  }
}

async function handleClosed() {
  await formApi.resetForm();
  resetInitialized();
}
</script>

<template>
  <BasicModal
    v-bind="$attrs"
    :title="title"
    class="w-[800px]"
  >
    <BasicForm />
  </BasicModal>
</template>
