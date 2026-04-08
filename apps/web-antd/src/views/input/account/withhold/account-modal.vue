<script setup lang="ts">
import type { InputWithholdingPaymentAccountBo } from '#/api/input/withholdPayment/model';

import { computed, reactive } from 'vue';

import { useVbenModal } from '@vben/common-ui';

import { Alert, DatePicker, message, Select } from 'ant-design-vue';

import { withholdPaymentAccount } from '#/api/input/withholdPayment';
import { getDictOptions } from '#/utils/dict';

import { ACCOUNT_PURPOSE_DICT } from './data';

const emit = defineEmits<{ success: [] }>();

const PURPOSE_DESCRIPTIONS: Record<string, string> = {
  '02': '用于企业所得税税前扣除场景，按所选月份生成入账记录。',
  '03': '用于企业所得税不得扣除场景，入账后仍会进入当前台账。',
};

const accountForm = reactive<InputWithholdingPaymentAccountBo>({
  ids: [],
  rzyt: '02',
  rzsj: currentMonth(),
});

const accountPurposeOptions = computed(() =>
  getDictOptions(ACCOUNT_PURPOSE_DICT).filter(({ value }) =>
    ['02', '03'].includes(String(value)),
  ),
);

const selectedPurposeLabel = computed(
  () =>
    accountPurposeOptions.value.find(
      ({ value }) => String(value) === accountForm.rzyt,
    )?.label ?? '未选择',
);

const selectedPurposeDescription = computed(
  () =>
    PURPOSE_DESCRIPTIONS[accountForm.rzyt ?? ''] ??
    '请选择需要执行的入账用途。',
);

const formattedAccountTime = computed(() =>
  formatAccountTime(accountForm.rzsj),
);

const [BasicModal, modalApi] = useVbenModal({
  onClosed: clearAccountForm,
  onConfirm: handleConfirm,
  onOpenChange: (isOpen) => {
    if (!isOpen) {
      return null;
    }

    const { ids = [] } = modalApi.getData() as { ids?: string[] };
    accountForm.ids = [...ids];
    accountForm.rzyt = '02';
    accountForm.rzsj = currentMonth();
  },
});

function currentMonth() {
  const now = new Date();
  const month = `${now.getMonth() + 1}`.padStart(2, '0');
  return `${now.getFullYear()}${month}`;
}

function clearAccountForm() {
  accountForm.ids = [];
  accountForm.rzyt = '02';
  accountForm.rzsj = currentMonth();
}

async function handleConfirm() {
  if (accountForm.ids.length === 0) {
    message.warning('请至少选择一张代扣代缴完税凭证');
    return;
  }
  if (!accountForm.rzyt) {
    message.warning('请选择入账用途');
    return;
  }
  if (!accountForm.rzsj) {
    message.warning('请选择入账时间');
    return;
  }
  if (!isValidAccountTime(accountForm.rzsj)) {
    message.warning('入账时间格式应为 YYYYMM，例如 202604');
    return;
  }

  try {
    modalApi.lock(true);
    await withholdPaymentAccount({
      ids: [...accountForm.ids],
      rzyt: accountForm.rzyt,
      rzsj: accountForm.rzsj,
    });
    emit('success');
    modalApi.close();
  } finally {
    modalApi.lock(false);
  }
}

function isValidAccountTime(value?: string) {
  const digits = (value ?? '').replaceAll(/\D/g, '');
  if (digits.length < 6) {
    return false;
  }
  const month = Number(digits.slice(4, 6));
  return month >= 1 && month <= 12;
}

function formatAccountTime(value?: string) {
  if (!value) {
    return '--';
  }
  const digits = value.replaceAll(/\D/g, '');
  if (digits.length < 6) {
    return value;
  }
  return `${digits.slice(0, 4)}-${digits.slice(4, 6)}`;
}
</script>

<template>
  <BasicModal title="代扣代缴入账" class="w-[640px]">
    <div class="space-y-5">
      <div class="rounded-2xl border border-slate-200 bg-slate-50 px-5 py-4">
        <div
          class="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between"
        >
          <div>
            <div class="text-xs uppercase tracking-[0.18em] text-slate-400">
              Withhold Account Batch
            </div>
            <div class="mt-2 text-2xl font-semibold text-slate-900">
              {{ accountForm.ids.length }} 张凭证待入账
            </div>
            <div class="mt-2 text-sm text-slate-500">
              确认后将按照所选用途和所属月份执行批量入账。
            </div>
          </div>
          <div
            class="rounded-xl border border-white bg-white px-4 py-3 shadow-sm"
          >
            <div class="text-xs text-slate-400">当前选择</div>
            <div class="mt-1 text-sm font-medium text-slate-900">
              {{ selectedPurposeLabel }}
            </div>
            <div class="mt-1 text-xs text-slate-500">
              时间 {{ formattedAccountTime }}
            </div>
          </div>
        </div>
      </div>

      <div class="grid gap-4 md:grid-cols-[minmax(0,1.4fr)_minmax(220px,1fr)]">
        <div class="rounded-2xl border border-slate-200 bg-white p-4">
          <div class="text-sm font-medium text-slate-900">入账设置</div>
          <div class="mt-1 text-xs leading-5 text-slate-500">
            请先选择入账用途，再指定本次入账时间。
          </div>

          <div class="mt-5 space-y-5">
            <div>
              <div class="mb-2 text-sm font-medium text-slate-700">
                入账用途
              </div>
              <Select
                v-model:value="accountForm.rzyt"
                :options="accountPurposeOptions"
                allow-clear
                option-filter-prop="label"
                placeholder="请选择入账用途"
                size="large"
              />
              <div
                class="mt-2 rounded-xl bg-slate-50 px-3 py-2 text-xs leading-5 text-slate-500"
              >
                {{ selectedPurposeDescription }}
              </div>
            </div>

            <div>
              <div class="mb-2 text-sm font-medium text-slate-700">
                入账时间
              </div>
              <DatePicker
                v-model:value="accountForm.rzsj"
                allow-clear
                class="w-full"
                format="YYYY-MM"
                picker="month"
                placeholder="请选择入账时间"
                size="large"
                value-format="YYYYMM"
              />
              <div class="mt-2 text-xs leading-5 text-slate-500">
                选择月份即可，提交时会按所属期口径传入后端。
              </div>
            </div>
          </div>
        </div>

        <div class="space-y-4">
          <div class="rounded-2xl border border-slate-200 bg-white p-4">
            <div class="text-sm font-medium text-slate-900">操作摘要</div>
            <div class="mt-3 grid grid-cols-2 gap-3">
              <div class="rounded-xl bg-white px-3 py-3">
                <div class="text-xs text-slate-400">已选凭证</div>
                <div class="mt-1 text-xl font-semibold text-slate-900">
                  {{ accountForm.ids.length }}
                </div>
              </div>
              <div class="rounded-xl bg-white px-3 py-3">
                <div class="text-xs text-slate-400">入账时间</div>
                <div class="mt-1 text-xl font-semibold text-slate-900">
                  {{ formattedAccountTime }}
                </div>
              </div>
              <div class="rounded-xl bg-white px-3 py-3">
                <div class="text-xs text-slate-400">入账用途</div>
                <div class="mt-1 text-sm font-semibold text-slate-900">
                  {{ selectedPurposeLabel }}
                </div>
              </div>
            </div>
            <div
              class="mt-3 rounded-xl border border-dashed border-slate-200 bg-slate-50 px-3 py-3 text-xs leading-5 text-slate-500"
            >
              确认后将对当前勾选凭证批量提交入账申请。
            </div>
          </div>
        </div>
      </div>

      <Alert
        message="确认前请核对入账用途和入账时间，提交后会直接执行批量入账。"
        show-icon
        type="info"
      />
    </div>
  </BasicModal>
</template>
