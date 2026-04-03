<script setup lang="ts">
import type { InputBillCheckweight } from '#/api/input/billCheckweight/model';

import { computed, ref } from 'vue';

import { useVbenDrawer } from '@vben/common-ui';
import { DictEnum } from '@vben/constants';

import { Descriptions, DescriptionsItem, Tag } from 'ant-design-vue';

import { billCheckweightInfo } from '#/api/input/billCheckweight';
import { getDictLabel } from '#/utils/dict';

const detail = ref<InputBillCheckweight | null>(null);

const resultColor = computed(() => {
  if (detail.value?.checkweightResult === '0') {
    return 'success';
  }
  if (detail.value?.checkweightResult === '1') {
    return 'error';
  }
  return 'default';
});

const [BasicDrawer, drawerApi] = useVbenDrawer({
  onClosed: () => {
    detail.value = null;
  },
  async onOpenChange(isOpen) {
    if (!isOpen) {
      return null;
    }
    drawerApi.drawerLoading(true);
    try {
      const { id } = drawerApi.getData() as { id: string };
      detail.value = await billCheckweightInfo(id);
    } finally {
      drawerApi.drawerLoading(false);
    }
  },
});

function displayValue(value?: null | number | string) {
  if (value === null || value === undefined || value === '') {
    return '-';
  }
  return value;
}
</script>

<template>
  <BasicDrawer title="发票验重详情" class="w-[720px]" :footer="false">
    <template v-if="detail">
      <Descriptions title="基本信息" :column="2" bordered size="small">
        <DescriptionsItem label="报销单号">
          {{ displayValue(detail.orderNo) }}
        </DescriptionsItem>
        <DescriptionsItem label="验重结果">
          <Tag :color="resultColor">
            {{
              getDictLabel(
                DictEnum.INPUT_CHECKWEIGHTRESULT,
                detail.checkweightResult,
              ) || '-'
            }}
          </Tag>
        </DescriptionsItem>
        <DescriptionsItem label="发票代码">
          {{ displayValue(detail.invoiceCode) }}
        </DescriptionsItem>
        <DescriptionsItem label="发票号码">
          {{ displayValue(detail.invoiceNo) }}
        </DescriptionsItem>
        <DescriptionsItem label="报销金额">
          {{ displayValue(detail.amount) }}
        </DescriptionsItem>
        <DescriptionsItem label="导入日期">
          {{ displayValue(detail.importDate) }}
        </DescriptionsItem>
      </Descriptions>

      <Descriptions
        title="匹配信息"
        :column="2"
        bordered
        size="small"
        class="mt-4"
      >
        <DescriptionsItem label="标准发票代码">
          {{ displayValue(detail.matchedInvoiceCode) }}
        </DescriptionsItem>
        <DescriptionsItem label="标准发票号码">
          {{ displayValue(detail.matchedInvoiceNo) }}
        </DescriptionsItem>
        <DescriptionsItem label="关联发票ID">
          {{ displayValue(detail.sourceBillId) }}
        </DescriptionsItem>
        <DescriptionsItem label="导入批次号">
          {{ displayValue(detail.batchId) }}
        </DescriptionsItem>
      </Descriptions>

      <Descriptions
        title="审计信息"
        :column="1"
        bordered
        size="small"
        class="mt-4"
      >
        <DescriptionsItem label="创建时间">
          {{ displayValue(detail.createTime) }}
        </DescriptionsItem>
      </Descriptions>
    </template>
  </BasicDrawer>
</template>
