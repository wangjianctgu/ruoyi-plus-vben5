<script setup lang="ts">
import { ref } from 'vue';

import { useVbenModal } from '@vben/common-ui';
import { useVbenForm } from '#/adapter/form';
import { getBillInfo } from '#/api/output/billInfo';
import { buildBillInfoDetailSchema, billItemColumns } from './data';
import { Table, Divider } from 'ant-design-vue';

const [BasicForm, formApi] = useVbenForm({
  commonConfig: {
    labelWidth: 140,
    formItemClass: 'col-span-1',
    componentProps: {
      class: 'w-full',
      disabled: true,
    },
  },
  schema: buildBillInfoDetailSchema(),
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

    try {
      const { id } = modalApi.getData() as { id?: string };

      if (!id) {
        console.error('缺少必要的 id 参数');
        modalApi.close();
        return;
      }

      const record = await getBillInfo(id);
      await formApi.setValues(record);
      // 设置明细数据
      itemData.value = record.outputBillItemInfoList || [];
    } catch (error) {
      console.error('获取详情失败:', error);
      modalApi.close();
    } finally {
      modalApi.modalLoading(false);
    }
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
    title="查看发票信息"
    class="w-[1100px]"
    :footer="false"
  >
    <BasicForm />
    
    <Divider orientation="center">数电发票明细信息</Divider>
    
    <Table
      :columns="billItemColumns"
      :data-source="itemData"
      :pagination="false"
      :scroll="{ x: 1500 }"
      size="small"
      bordered
      row-key="billItemId"
    />
  </BasicModal>
</template>
