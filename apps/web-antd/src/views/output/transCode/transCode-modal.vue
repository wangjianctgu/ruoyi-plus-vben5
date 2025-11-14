<script setup lang="ts">
import { computed, ref } from 'vue';

import { useVbenModal } from '@vben/common-ui';
import { $t } from '@vben/locales';
import { cloneDeep } from '@vben/utils';

import { useVbenForm } from '#/adapter/form';
import {
  transCodeAdd,
  transCodeDetail,
  transCodeUpdate,
} from '#/api/output/transCode';
import { defaultFormValueGetter, useBeforeCloseDiff } from '#/utils/popup';

import { Button, Input } from 'ant-design-vue';
import { modalSchema } from './data';

import goodsInfoTableModel from './goodsInfoTable-modal.vue';

const emit = defineEmits<{ reload: [] }>();

const isUpdate = ref(false);
const title = computed(() => {
  return isUpdate.value ? $t('pages.common.edit') : $t('pages.common.add');
});

const [BasicForm, formApi] = useVbenForm({
  commonConfig: {
    labelWidth: 100,
  },
  schema: modalSchema(),
  showDefaultActions: false,
  wrapperClass: 'grid-cols-1 md:grid-cols-2',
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

    if (isUpdate.value && id) {
      const record = await transCodeDetail(id);
      await formApi.setValues(record);
      // 在编辑模式下禁用交易编码字段
      formApi.updateSchema([
        {
          fieldName: 'transCode',
          componentProps: {
            disabled: true,
          },
        },
      ]);
    }
    await markInitialized();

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
    await (isUpdate.value ? transCodeUpdate(data) : transCodeAdd(data));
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
  // 重置表单时启用交易编码字段
  formApi.updateSchema([
    {
      fieldName: 'transCode',
      componentProps: {
        disabled: false,
      },
    },
  ]);
  await formApi.resetForm();
  resetInitialized();
}

const [GoodsInfoTableModel, goodsInfoTablModalApi] = useVbenModal({
  connectedComponent: goodsInfoTableModel,
});
// 搜索选择
async function selectGoods() {
  goodsInfoTablModalApi.open();
}
</script>

<template>
  <BasicModal :title="title" class="w-[800px]">
    <BasicForm>
      <template #goodsId="slotProps">
        <div class="flex w-full items-center">
          <Input v-bind="slotProps" class="flex-1" />
          <a-button
            type="primary"
            size="small"
            class="ml-2 flex items-center"
            @click="selectGoods"
          >
            搜索选择
          </a-button>
        </div>
      </template>
    </BasicForm>
  </BasicModal>
  <GoodsInfoTableModel />
</template>
