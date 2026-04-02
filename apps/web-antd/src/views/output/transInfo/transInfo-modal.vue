<script setup lang="ts">
import { computed, ref } from 'vue';

import { useVbenModal } from '@vben/common-ui';
import { $t } from '@vben/locales';
import { cloneDeep } from '@vben/utils';

import { useVbenForm } from '#/adapter/form';
import {
  transInfoDetail,
  transInfoAdd,
  transInfoUpdate,
} from '#/api/output/transInfo';
import { defaultFormValueGetter, useBeforeCloseDiff } from '#/utils/popup';

import { Input } from 'ant-design-vue';
import { modalSchema } from './data';
import selectCustInfoModal from './selectCustInfo-modal.vue';
import selectGoodsModal from './selectGoods-modal.vue';

const emit = defineEmits<{ reload: [] }>();

const isUpdate = ref(false);
const openType = ref<'add' | 'edit' | 'view'>('view');
const title = computed(() => {
  if (openType.value === 'add') return '新增交易流水信息';
  if (openType.value === 'edit') return '修改交易流水信息';
  return '查看交易流水信息';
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

const [SelectCustInfoModal, selectCustInfoModalApi] = useVbenModal({
  connectedComponent: selectCustInfoModal,
});

const [SelectGoodsModal, selectGoodsModalApi] = useVbenModal({
  connectedComponent: selectGoodsModal,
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

    const { id, openType: type } = modalApi.getData() as {
      id?: string;
      openType?: 'add' | 'edit' | 'view';
    };

    openType.value = type || 'view';
    isUpdate.value = !!id;

    if (isUpdate.value && id) {
      const record = await transInfoDetail(id);
      await formApi.setValues(record);

      // 在 view 模式下禁用所有字段
      if (type === 'view') {
        const schema = modalSchema();
        const disabledSchema = schema.map((field: any) => ({
          fieldName: field.fieldName,
          componentProps: {
            ...field.componentProps,
            disabled: true,
          },
        }));
        formApi.updateSchema(disabledSchema);
      } else if (type === 'edit') {
        // 在编辑模式下禁用部分字段
        formApi.updateSchema([
          {
            fieldName: 'jylsh',
            componentProps: {
              disabled: true,
            },
          },
        ]);
      }
    } else if (type === 'add') {
      // 在新增模式下，移除所有字段的禁用状态
      formApi.updateSchema([
        {
          fieldName: 'xtly',
          componentProps: {
            disabled: false,
          },
        },
        {
          fieldName: 'ddh',
          componentProps: {
            disabled: false,
          },
        },
        {
          fieldName: 'jylsh',
          componentProps: {
            disabled: false,
          },
        },
        {
          fieldName: 'jylx',
          componentProps: {
            disabled: false,
          },
        },
        {
          fieldName: 'xsfnsrsbh',
          componentProps: {
            disabled: false,
          },
        },
        {
          fieldName: 'xsfmc',
          componentProps: {
            disabled: false,
          },
        },
        {
          fieldName: 'xsfdzdh',
          componentProps: {
            disabled: false,
          },
        },
        {
          fieldName: 'xsfyhzh',
          componentProps: {
            disabled: false,
          },
        },
        {
          fieldName: 'fkmc',
          componentProps: {
            disabled: false,
          },
        },
        {
          fieldName: 'gmfnsrsbh',
          componentProps: {
            disabled: false,
          },
        },
        {
          fieldName: 'gmfmc',
          componentProps: {
            disabled: false,
          },
        },
        {
          fieldName: 'gmfdzdh',
          componentProps: {
            disabled: false,
          },
        },
        {
          fieldName: 'gmfyhzh',
          componentProps: {
            disabled: false,
          },
        },
        {
          fieldName: 'gmfkhh',
          componentProps: {
            disabled: false,
          },
        },
        {
          fieldName: 'gmfsj',
          componentProps: {
            disabled: false,
          },
        },
        {
          fieldName: 'gmfsfzhm',
          componentProps: {
            disabled: false,
          },
        },
        {
          fieldName: 'gmfemail',
          componentProps: {
            disabled: false,
          },
        },
        {
          fieldName: 'kpr',
          componentProps: {
            disabled: false,
          },
        },
        {
          fieldName: 'skr',
          componentProps: {
            disabled: false,
          },
        },
        {
          fieldName: 'fhr',
          componentProps: {
            disabled: false,
          },
        },
        {
          fieldName: 'jshj',
          componentProps: {
            disabled: false,
          },
        },
        {
          fieldName: 'hjje',
          componentProps: {
            disabled: false,
          },
        },
        {
          fieldName: 'hjse',
          componentProps: {
            disabled: false,
          },
        },
        {
          fieldName: 'invoiceAmt',
          componentProps: {
            disabled: false,
          },
        },
        {
          fieldName: 'balanceAmt',
          componentProps: {
            disabled: false,
          },
        },
        {
          fieldName: 'xmmxxh',
          componentProps: {
            disabled: false,
          },
        },
      ]);
    }

    markInitialized();
    modalApi.modalLoading(false);
  },
});

async function handleConfirm() {
  try {
    modalApi.lock(true);

    // view 模式下只关闭弹窗
    if (openType.value === 'view') {
      modalApi.close();
      return;
    }

    const { valid } = await formApi.validate();
    if (!valid) {
      return;
    }
    const data = cloneDeep(await formApi.getValues());

    if (openType.value === 'edit') {
      await transInfoUpdate(data);
    } else if (openType.value === 'add') {
      await transInfoAdd(data);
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

// 搜索选择客户
async function selectCustInfo() {
  selectCustInfoModalApi.open();
}

// 处理从客户选择弹窗返回的数据
function handleCustInfoReload(row: any) {
  if (row) {
    // 将选中的客户信息填入表单
    formApi.setValues({
      fkzh: row.fkzh,
      fkmc: row.fkmc,
      gmfmc: row.gmfmc,
      gmfnsrsbh: row.gmfnsrsbh,
      khlx: row.khlx,
      gmfdzdh: row.gmfdzdh,
      gmfkhh: row.gmfkhh,
      gmfyhzh: row.gmfyhzh,
      gmfsj: row.gmfsj,
      gmfemail: row.gmfemail,
      collectionMethod: row.collectionMethod,
    });
  }
}

// 搜索选择商品编码
async function selectGoods() {
  selectGoodsModalApi.open();
}

// 处理从商品选择弹窗返回的数据
function handleGoodsReload(row: any) {
  if (row) {
    // 将选中的商品信息填入表单
    formApi.setValues({
      spbm: row.spbm,
      zxbm: row.zxbm,
      xmmc: row.xmmc,
      ggxh: row.ggxh,
      dw: row.dw,
      xmdj: row.xmdj,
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
      <template #fkzh="slotProps">
        <div class="flex w-full items-center">
          <Input v-bind="slotProps" class="flex-1" />
          <a-button
            type="primary"
            size="small"
            class="ml-2 flex items-center"
            @click="selectCustInfo"
            :disabled="openType === 'view'"
          >
            搜索选择
          </a-button>
        </div>
      </template>
      <template #spbm="slotProps">
        <div class="flex w-full items-center">
          <Input.TextArea v-bind="slotProps" class="flex-1" />
          <a-button
            type="primary"
            size="small"
            class="ml-2 flex items-center"
            @click="selectGoods"
            :disabled="openType === 'view'"
          >
            搜索选择
          </a-button>
        </div>
      </template>
    </BasicForm>
  </BasicModal>
  <SelectCustInfoModal @reload="handleCustInfoReload" />
  <SelectGoodsModal @reload="handleGoodsReload" />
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
