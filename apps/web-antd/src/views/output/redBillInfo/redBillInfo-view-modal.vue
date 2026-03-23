<script setup lang="ts">
import { ref } from 'vue';

import { useVbenModal } from '@vben/common-ui';
import { useVbenForm } from '#/adapter/form';
import { getRedCheckBillInfo } from '#/api/output/redBillInfo';
import { buildRedBillDetailSchema, redBillItemColumns } from './data';
import { Table, Divider } from 'ant-design-vue';

const openType = ref<'view'>('view');

const [BasicForm, formApi] = useVbenForm({
  commonConfig: {
    labelWidth: 140,
    formItemClass: 'col-span-1',
    componentProps: {
      class: 'w-full',
      disabled: true,
    },
  },
  schema: buildRedBillDetailSchema(),
  showDefaultActions: false,
  wrapperClass: 'grid-cols-2',
});

// 明细数据
const itemData = ref<any[]>([]);

const [BasicModal, modalApi] = useVbenModal({
  fullscreenButton: false,
  onClosed: handleClosed,
  onOpenChange: async (isOpen) => {
    if (!isOpen) {
      return null;
    }
    modalApi.modalLoading(true);

    const { id, openType: type } = modalApi.getData() as {
      id?: string;
      openType?: 'view';
    };

    openType.value = type || 'view';

    if (id) {
      try {
        const record = await getRedCheckBillInfo(id);
        await formApi.setValues(record);
        // 设置明细数据
        itemData.value = record.outputBillItemInfoList || record.vmsBillItemInfoList || [];
      } catch (error) {
        console.error('获取详情失败:', error);
      }
    }

    modalApi.modalLoading(false);
  },
});

async function handleClosed() {
  await formApi.resetForm();
  itemData.value = [];
}
</script>

<template>
  <BasicModal
    v-bind="$attrs"
    title="查看红票信息"
    class="w-[1100px]"
    :footer="false"
  >
    <BasicForm />
    
    <Divider orientation="center">数电发票明细信息</Divider>
    
    <Table
      :columns="redBillItemColumns"
      :data-source="itemData"
      :pagination="false"
      :scroll="{ x: 1500 }"
      size="small"
      bordered
      row-key="billItemId"
    />
  </BasicModal>
</template>
