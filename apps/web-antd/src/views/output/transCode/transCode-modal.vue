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
  transCodeEditDetail,
  transCodeEditUpdate,
  transCodeCompleteDetail,
} from '#/api/output/transCode';
import { defaultFormValueGetter, useBeforeCloseDiff } from '#/utils/popup';

import { Input } from 'ant-design-vue';
import { modalSchema } from './data';

import goodsInfoTableModel from './goodsInfoTable-modal.vue';

const emit = defineEmits<{ reload: [] }>();

const isUpdate = ref(false);
const formUpdataType = ref('index');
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

    const { id, updataType } = modalApi.getData() as {
      id?: string;
      updataType?: string;
    };

    formUpdataType.value = updataType ? updataType : 'index'; // 存储操作哪个表单

    isUpdate.value = !!id;

    if (isUpdate.value && id) {
      let record = {};
      if (updataType === 'edit') {
        record = await transCodeEditDetail(id);
      } else if (updataType === 'complete') {
        record = await transCodeCompleteDetail(id);
      } else {
        record = await transCodeDetail(id);
      }

      await formApi.setValues(record);
      
      // 在complete模式下禁用所有字段
      if (updataType === 'complete') {
        const schema = modalSchema();
        const disabledSchema = schema.map((field: any) => ({
          fieldName: field.fieldName,
          componentProps: {
            ...field.componentProps,
            disabled: true,
          },
        }));
        formApi.updateSchema(disabledSchema);
      } else {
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

    if (formUpdataType.value === 'edit') {
      await transCodeEditUpdate(data);
    } else if (formUpdataType.value === 'complete') {
      // complete type is read-only, no update needed
      modalApi.close();
      return;
    } else if (isUpdate.value) {
      await transCodeUpdate(data);
    } else {
      await transCodeAdd(data);
    }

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
  // 重置表单时启用所有字段
  const schema = modalSchema();
  const enabledSchema = schema.map((field: any) => ({
    fieldName: field.fieldName,
    componentProps: {
      ...field.componentProps,
      disabled: false,
    },
  }));
  formApi.updateSchema(enabledSchema);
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

// 处理从商品选择弹窗返回的数据
function handleGoodsReload(row: any) {
  if (row) {
    // 将选中的商品信息填入表单
    formApi.setValues({
      goodsId: row.spbm, // 商品编号对应spbm
      goodsName: row.xmmc, // 商品名称对应xmmc
      model: row.ggxh, // 规格型号对应ggxh
      unit: row.dw, // 单位对应dw
      price: row.xmdj, // 单价对应xmdj
      des: row.des, // 说明对应des
    });
  }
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
            :disabled="formUpdataType === 'complete'"
          >
            搜索选择
          </a-button>
        </div>
      </template>
    </BasicForm>
  </BasicModal>
  <GoodsInfoTableModel @reload="handleGoodsReload" />
</template>
