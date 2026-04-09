<script setup lang="ts">
import type {
  InputDeductStatisticsDetail,
  InputDeductStatisticsDetailSummary,
  InputDeductStatisticsRecordBo,
} from '#/api/input/checkDeductionStats/model';

import { computed, ref } from 'vue';

import { useVbenModal } from '@vben/common-ui';

import { Alert, Table, Tabs, Tag } from 'ant-design-vue';

import { checkDeductionStatsOperate } from '#/api/input/checkDeductionStats';

import {
  actionLabel,
  customsDetailColumns,
  invoiceDetailColumns,
  withholdDetailColumns,
} from './data';

const emit = defineEmits<{ success: [] }>();

interface ModalData {
  actionType: string;
  records: InputDeductStatisticsRecordBo[];
  summary: InputDeductStatisticsDetailSummary;
}

const actionType = ref('');
const records = ref<InputDeductStatisticsRecordBo[]>([]);
const summary = ref<InputDeductStatisticsDetailSummary>({
  dkdjList: [],
  fpList: [],
  hgjksList: [],
});

const modalTitle = computed(() => actionLabel(actionType.value));

const selectedCount = computed(() => records.value.length);

const taxpayerPreview = computed(() =>
  [
    ...new Set(
      [
        ...summary.value.fpList.map(({ nsrsbh }) => nsrsbh),
        ...summary.value.dkdjList.map(({ nsrsbh }) => nsrsbh),
        ...summary.value.hgjksList.map(({ nsrsbh }) => nsrsbh),
      ].filter(Boolean),
    ),
  ]
    .slice(0, 6)
    .join('、'),
);

function sumDetailCount(list: InputDeductStatisticsDetail[]) {
  return list.reduce((total, item) => total + Number(item.count ?? 0), 0);
}

function sumDetailAmount(
  list: InputDeductStatisticsDetail[],
  field: 'hjje' | 'hjse',
) {
  return list.reduce((total, item) => total + Number(item[field] ?? 0), 0);
}

const invoiceCount = computed(() => sumDetailCount(summary.value.fpList));
const withholdCount = computed(() => sumDetailCount(summary.value.dkdjList));
const customsCount = computed(() => sumDetailCount(summary.value.hgjksList));

const [BasicModal, modalApi] = useVbenModal({
  onClosed: resetState,
  onConfirm: handleConfirm,
  onOpenChange: (isOpen) => {
    if (!isOpen) {
      return null;
    }
    const data = (modalApi.getData() as ModalData | undefined) ?? {
      actionType: '',
      records: [],
      summary: { dkdjList: [], fpList: [], hgjksList: [] },
    };
    actionType.value = data.actionType;
    records.value = [...data.records];
    summary.value = {
      dkdjList: [...(data.summary?.dkdjList ?? [])],
      fpList: [...(data.summary?.fpList ?? [])],
      hgjksList: [...(data.summary?.hgjksList ?? [])],
    };
  },
});

function resetState() {
  actionType.value = '';
  records.value = [];
  summary.value = {
    dkdjList: [],
    fpList: [],
    hgjksList: [],
  };
}

async function handleConfirm() {
  if (records.value.length === 0 || !actionType.value) {
    return;
  }
  try {
    modalApi.lock(true);
    await checkDeductionStatsOperate(actionType.value, records.value);
    emit('success');
    modalApi.close();
  } finally {
    modalApi.lock(false);
  }
}

function rowKey(record: InputDeductStatisticsDetail, index: number) {
  return `${record.nsrsbh ?? 'unknown'}-${record.fplxDm ?? 'none'}-${record.gxztDm ?? 'none'}-${index}`;
}
</script>

<template>
  <BasicModal
    v-bind="$attrs"
    :title="modalTitle"
    class="w-[1100px]"
    confirm-text="确认执行"
  >
    <div class="space-y-5">
      <div class="rounded-2xl border border-slate-200 bg-slate-50 px-5 py-4">
        <div
          class="flex flex-col gap-4 xl:flex-row xl:items-start xl:justify-between"
        >
          <div>
            <div class="text-xs uppercase tracking-[0.2em] text-slate-400">
              Deduction Statistics
            </div>
            <div class="mt-2 flex flex-wrap items-center gap-3">
              <div class="text-2xl font-semibold text-slate-900">
                {{ selectedCount }} 条记录待处理
              </div>
              <Tag color="processing">{{ modalTitle }}</Tag>
            </div>
            <div class="mt-2 text-sm leading-6 text-slate-500">
              将根据当前所选纳税人的勾选明细汇总执行本次抵扣统计操作。
            </div>
            <div v-if="taxpayerPreview" class="mt-3 text-xs text-slate-400">
              预览税号：{{ taxpayerPreview }}
              <span v-if="selectedCount > 6"> 等</span>
            </div>
          </div>
          <div class="grid grid-cols-3 gap-3 xl:min-w-[420px]">
            <div
              class="rounded-xl border border-white bg-white px-4 py-3 shadow-sm"
            >
              <div class="text-xs text-slate-400">发票汇总条数</div>
              <div class="mt-1 text-xl font-semibold text-slate-900">
                {{ invoiceCount }}
              </div>
            </div>
            <div
              class="rounded-xl border border-white bg-white px-4 py-3 shadow-sm"
            >
              <div class="text-xs text-slate-400">代扣代缴条数</div>
              <div class="mt-1 text-xl font-semibold text-slate-900">
                {{ withholdCount }}
              </div>
            </div>
            <div
              class="rounded-xl border border-white bg-white px-4 py-3 shadow-sm"
            >
              <div class="text-xs text-slate-400">海关缴款书条数</div>
              <div class="mt-1 text-xl font-semibold text-slate-900">
                {{ customsCount }}
              </div>
            </div>
          </div>
        </div>
      </div>

      <div class="grid gap-4 md:grid-cols-3">
        <div class="rounded-2xl border border-slate-200 bg-white p-4">
          <div class="text-sm font-medium text-slate-900">发票金额汇总</div>
          <div class="mt-2 text-xs text-slate-400">合计金额 / 合计税额</div>
          <div class="mt-3 text-lg font-semibold text-slate-900">
            {{ sumDetailAmount(summary.fpList, 'hjje').toLocaleString() }}
          </div>
          <div class="text-sm text-slate-500">
            税额：{{ sumDetailAmount(summary.fpList, 'hjse').toLocaleString() }}
          </div>
        </div>
        <div class="rounded-2xl border border-slate-200 bg-white p-4">
          <div class="text-sm font-medium text-slate-900">代扣代缴汇总</div>
          <div class="mt-2 text-xs text-slate-400">计税金额 / 实缴金额</div>
          <div class="mt-3 text-lg font-semibold text-slate-900">
            {{ sumDetailAmount(summary.dkdjList, 'hjje').toLocaleString() }}
          </div>
          <div class="text-sm text-slate-500">
            实缴：{{
              sumDetailAmount(summary.dkdjList, 'hjse').toLocaleString()
            }}
          </div>
        </div>
        <div class="rounded-2xl border border-slate-200 bg-white p-4">
          <div class="text-sm font-medium text-slate-900">海关缴款书汇总</div>
          <div class="mt-2 text-xs text-slate-400">税款金额</div>
          <div class="mt-3 text-lg font-semibold text-slate-900">
            {{ sumDetailAmount(summary.hgjksList, 'hjje').toLocaleString() }}
          </div>
          <div class="text-sm text-slate-500">
            共 {{ customsCount }} 条勾选记录
          </div>
        </div>
      </div>

      <Alert
        message="请先核对三类明细汇总后再确认执行。本次页面仅展示汇总结果，不展示逐票明细。"
        show-icon
        type="info"
      />

      <Tabs type="card">
        <Tabs.TabPane key="invoice" tab="发票信息">
          <Table
            :columns="invoiceDetailColumns"
            :data-source="summary.fpList"
            :locale="{ emptyText: '暂无数据' }"
            :pagination="false"
            :row-key="rowKey"
            bordered
            size="small"
            :scroll="{ x: 860, y: 280 }"
          />
        </Tabs.TabPane>
        <Tabs.TabPane key="withhold" tab="代扣代缴信息">
          <Table
            :columns="withholdDetailColumns"
            :data-source="summary.dkdjList"
            :locale="{ emptyText: '暂无数据' }"
            :pagination="false"
            :row-key="rowKey"
            bordered
            size="small"
            :scroll="{ x: 760, y: 280 }"
          />
        </Tabs.TabPane>
        <Tabs.TabPane key="customs" tab="海关缴款书信息">
          <Table
            :columns="customsDetailColumns"
            :data-source="summary.hgjksList"
            :locale="{ emptyText: '暂无数据' }"
            :pagination="false"
            :row-key="rowKey"
            bordered
            size="small"
            :scroll="{ x: 760, y: 280 }"
          />
        </Tabs.TabPane>
      </Tabs>
    </div>
  </BasicModal>
</template>
