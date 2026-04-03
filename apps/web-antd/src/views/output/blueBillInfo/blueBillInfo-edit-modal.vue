<script setup lang="ts">
import { computed, ref } from 'vue';

import { useVbenModal } from '@vben/common-ui';
import { message } from 'ant-design-vue';
import { cloneDeep } from '@vben/utils';

import { useVbenForm } from '#/adapter/form';
import { getEditBillInfo, updateBillInfo } from '#/api/output/blueBillInfo';
import { defaultFormValueGetter, useBeforeCloseDiff } from '#/utils/popup';
import { buildBlueBillDetailSchema } from './data';
import { blueBillItemColumns } from './data';
import { Table, Divider, Space, Input, Button } from 'ant-design-vue';
import type { BillItemInfo } from '#/api/output/blueBillInfo/model';

const emit = defineEmits<{ reload: [] }>();

const isUpdate = ref(false);
const title = computed(() => '修改蓝票信息');

// 明细数据
const itemData = ref<BillItemInfo[]>([]);
// const selectedRowKeys = ref<string[]>([]);
let tempIdCounter = 0;

const [BasicForm, formApi] = useVbenForm({
  commonConfig: {
    labelWidth: 140,
    formItemClass: 'col-span-1',
    componentProps: {
      class: 'w-full',
    },
  },
  schema: buildBlueBillDetailSchema(),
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
        // 设置明细数据
        itemData.value = (record.outputBillItemInfoList || []).map((item, index) => ({
          ...item,
          _tempId: item.billItemId || `temp_${index}`,
        }));
      } catch (error) {
        console.error('获取详情失败:', error);
      }
    }

    markInitialized();
    modalApi.modalLoading(false);
  },
});

/*
// 新增明细行
function handleAddItem() {
  tempIdCounter++;
  const newItem: BillItemInfo & { _tempId: string } = {
    billItemId: undefined,
    spbm: '',
    zxbm: '',
    xmmc: '',
    ggxh: '',
    dw: '',
    xmsl: '',
    xmdj: '',
    xmje: '',
    se: '',
    sl: '',
    hsbz: '',
    spsm: '',
    fphxz: '',
    yhzcbs: '',
    lslbs: '',
    zzstsgl: '',
    kce: '',
    spfwjc: '',
    bz: '',
    _tempId: `temp_${tempIdCounter}`,
  };
  itemData.value = [...itemData.value, newItem];
}

// 删除明细行
function handleDeleteItem() {
  if (selectedRowKeys.value.length === 0) {
    message.warning('请选择要删除的明细行');
    return;
  }
  itemData.value = itemData.value.filter(
    (item) => !selectedRowKeys.value.includes(item._tempId || item.billItemId || '')
  );
  selectedRowKeys.value = [];
}

// 行选择变化
function handleRowSelectionChange(keys: string[]) {
  selectedRowKeys.value = keys;
}
*/

async function handleConfirm() {
  try {
    modalApi.lock(true);

    const { valid } = await formApi.validate();
    if (!valid) {
      return;
    }
    
    const formData = cloneDeep(await formApi.getValues());
    // 清理临时ID并合并明细数据
    formData.outputBillItemInfoList = itemData.value.map(({ _tempId, ...rest }) => rest);

    await updateBillInfo(formData);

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
  itemData.value = [];
  // selectedRowKeys.value = [];
  // tempIdCounter = 0;
  resetInitialized();
}
</script>

<template>
  <BasicModal
    v-bind="$attrs"
    :title="title"
    class="w-[1100px]"
    :footer="false"
  >
    <BasicForm />
    
    <Divider orientation="left">
      <Space>
        <span>发票明细信息</span>
        <!-- <Button type="primary" size="small" @click="handleAddItem">
          新增
        </Button>
        <Button danger size="small" @click="handleDeleteItem">
          删除
        </Button> -->
      </Space>
    </Divider>
    
    <Table
      :columns="blueBillItemColumns"
      :data-source="itemData"
      :pagination="false"
      :scroll="{ x: 1500 }"
      size="small"
      bordered
      :row-key="(record: any) => record._tempId || record.billItemId"
    >
      <!-- 
    <template #bodyCell="{ column, record }">
        <template v-if="column.dataIndex === 'billItemId'">
          <Input v-model:value="record.billItemId" placeholder="明细编号" />
        </template>
        <template v-else-if="column.dataIndex === 'spbm'">
          <Input v-model:value="record.spbm" placeholder="编码" />
        </template>
        <template v-else-if="column.dataIndex === 'xmmc'">
          <Input v-model:value="record.xmmc" placeholder="项目名称" />
        </template>
        <template v-else-if="column.dataIndex === 'ggxh'">
          <Input v-model:value="record.ggxh" placeholder="规格型号" />
        </template>
        <template v-else-if="column.dataIndex === 'dw'">
          <Input v-model:value="record.dw" placeholder="单位" />
        </template>
        <template v-else-if="column.dataIndex === 'xmsl'">
          <Input v-model:value="record.xmsl" placeholder="数量" />
        </template>
        <template v-else-if="column.dataIndex === 'xmdj'">
          <Input v-model:value="record.xmdj" placeholder="单价" />
        </template>
        <template v-else-if="column.dataIndex === 'xmje'">
          <Input v-model:value="record.xmje" placeholder="金额" />
        </template>
        <template v-else-if="column.dataIndex === 'sl'">
          <Input v-model:value="record.sl" placeholder="税率" />
        </template>
        <template v-else-if="column.dataIndex === 'se'">
          <Input v-model:value="record.se" placeholder="税额" />
        </template>
        <template v-else-if="column.dataIndex === 'hsbz'">
          <Input v-model:value="record.hsbz" placeholder="含税标志" />
        </template>
        <template v-else-if="column.dataIndex === 'fphxz'">
          <Input v-model:value="record.fphxz" placeholder="发票行性质" />
        </template>
        <template v-else-if="column.dataIndex === 'spfwjc'">
          <Input v-model:value="record.spfwjc" placeholder="商品服务简称" />
        </template>
        <template v-else-if="column.dataIndex === 'bz'">
          <Input v-model:value="record.bz" placeholder="备注" />
        </template>
      </template>
-->
    </Table>

    <div class="mt-4 text-right">
      <Space>
        <Button @click="modalApi.close()">取消</Button>
        <Button type="primary" @click="handleConfirm">确定</Button>
      </Space>
    </div>
  </BasicModal>
</template>
