<script setup lang="ts">
import { computed, ref } from 'vue';

import { useVbenModal } from '@vben/common-ui';
import { $t } from '@vben/locales';
import { cloneDeep } from '@vben/utils';

import { useVbenForm } from '#/adapter/form';
import {
  transRuleAdd,
  transRuleDetail,
  transRuleUpdate,
  transRuleEditDetail,
  transRuleEditUpdate,
  transRuleCompleteDetail,
} from '#/api/output/transRule';
import { defaultFormValueGetter, useBeforeCloseDiff } from '#/utils/popup';

import { Input } from 'ant-design-vue';
import { modalSchema } from './data';
import transCodeTableModal from './transCodeTable-modal.vue';

const emit = defineEmits<{ reload: [] }>();

const isUpdate = ref(false);
const formUpdataType = ref('index');
const title = computed(() => {
  return isUpdate.value ? $t('pages.common.edit') : $t('pages.common.add');
});

const [BasicForm, formApi] = useVbenForm({
  commonConfig: {
    labelWidth: 120,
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

const [TransCodeTableModal, transCodeTableModalApi] = useVbenModal({
  connectedComponent: transCodeTableModal,
});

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
        record = await transRuleEditDetail(id);
      } else if (updataType === 'complete') {
        record = await transRuleCompleteDetail(id);
      } else if (updataType === 'view') {
        record = await transRuleDetail(id);
      } else {
        record = await transRuleDetail(id);
      }

      await formApi.setValues(record);

      // 在complete和view模式下禁用所有字段
      if (updataType === 'complete' || updataType === 'view') {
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

    markInitialized();
    modalApi.modalLoading(false);
  },
});

async function handleConfirm() {
  try {
    modalApi.lock(true);

    // view 和 complete 模式下只关闭弹窗
    if (
      formUpdataType.value === 'view' ||
      formUpdataType.value === 'complete'
    ) {
      modalApi.close();
      return;
    }

    const { valid } = await formApi.validate();
    if (!valid) {
      return;
    }
    const data = cloneDeep(await formApi.getValues());

    if (formUpdataType.value === 'edit') {
      await transRuleEditUpdate(data);
    } else if (isUpdate.value) {
      await transRuleUpdate(data);
    } else {
      await transRuleAdd(data);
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
  await formApi.resetForm();
  resetInitialized();
}

// 搜索选择交易编码
async function selectTransCode() {
  transCodeTableModalApi.open();
}

// 处理从交易编码选择弹窗返回的数据
function handleTransCodeReload(row: any) {
  console.log('row', row);

  if (row) {
    // 将选中的交易编码信息填入表单
    formApi.setValues({
      transCode: row.transCode,
      transName: row.transName,
      transType: row.transType,
      ioFlag: row.ioFlag,
      inputCodeNo: row.inputCodeNo,
      goodsId: row.goodsId,
      goodsName: row.goodsName,
      model: row.model,
      unit: row.unit,
      price: row.price,
      key: row.key,
      des: row.des,
    });
  }
}
</script>

<template>
  <BasicModal
    v-bind="$attrs"
    :title="title"
    class="w-[1200px]"
    style="color: #000"
  >
    <BasicForm>
      <template #transCode="slotProps">
        <div class="flex w-full items-center">
          <Input v-bind="slotProps" class="flex-1" />
          <a-button
            type="primary"
            size="small"
            class="ml-2 flex items-center"
            @click="selectTransCode"
            :disabled="
              formUpdataType === 'complete' || formUpdataType === 'view'
            "
          >
            搜索选择
          </a-button>
        </div>
      </template>
    </BasicForm>
  </BasicModal>
  <TransCodeTableModal @reload="handleTransCodeReload" />
</template>

<style scoped>
/* :deep(.ant-input-disabled),
:deep(.ant-input[disabled]) {
  color: rgb(0 0 0) !important;
}

:deep(.ant-select-disabled .ant-select-selector) {
  color: rgb(0 0 0) !important;
}

:deep(.ant-input-textarea-disabled textarea) {
  color: rgb(0 0 0) !important;
} */
</style>
