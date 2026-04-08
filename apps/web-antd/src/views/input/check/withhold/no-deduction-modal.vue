<script setup lang="ts">
import type { InputWithholdingPaymentCheckBo } from '#/api/input/withholdPayment/model';

import { computed, reactive } from 'vue';

import { useVbenModal } from '@vben/common-ui';

import { Alert, Input, message, Select } from 'ant-design-vue';

import { withholdPaymentCheck } from '#/api/input/withholdPayment';
import { getDictOptions } from '#/utils/dict';

import { CHECK_TYPE_NO_DEDUCT, NO_DEDUCTION_TYPE_DICT } from './data';

const emit = defineEmits<{ success: [] }>();

const checkForm = reactive<InputWithholdingPaymentCheckBo>({
  ids: [],
  gxlxDm: CHECK_TYPE_NO_DEDUCT,
  bdklx: undefined,
  bdkyy: undefined,
});

const noDeductionTypeOptions = computed(() =>
  getDictOptions(NO_DEDUCTION_TYPE_DICT),
);

const selectedTypeLabel = computed(
  () =>
    noDeductionTypeOptions.value.find(
      ({ value }) => String(value) === checkForm.bdklx,
    )?.label ?? '未选择',
);

const showReason = computed(() => checkForm.bdklx === '5');

const [BasicModal, modalApi] = useVbenModal({
  onClosed: resetForm,
  onConfirm: handleConfirm,
  onOpenChange: (isOpen) => {
    if (!isOpen) {
      return null;
    }

    const { ids = [] } = modalApi.getData() as { ids?: string[] };
    checkForm.ids = [...ids];
    checkForm.gxlxDm = CHECK_TYPE_NO_DEDUCT;
    checkForm.bdklx = undefined;
    checkForm.bdkyy = undefined;
  },
});

function resetForm() {
  checkForm.ids = [];
  checkForm.gxlxDm = CHECK_TYPE_NO_DEDUCT;
  checkForm.bdklx = undefined;
  checkForm.bdkyy = undefined;
}

async function handleConfirm() {
  if (checkForm.ids.length === 0) {
    message.warning('请至少选择一张代扣代缴完税凭证');
    return;
  }
  if (!checkForm.bdklx) {
    message.warning('请选择不抵扣类型');
    return;
  }

  const reason = checkForm.bdkyy?.trim();
  if (checkForm.bdklx === '5' && !reason) {
    message.warning('不抵扣类型为“其他”时，请填写不抵扣原因');
    return;
  }

  try {
    modalApi.lock(true);
    await withholdPaymentCheck({
      ids: [...checkForm.ids],
      gxlxDm: CHECK_TYPE_NO_DEDUCT,
      bdklx: checkForm.bdklx,
      bdkyy: reason || undefined,
    });
    emit('success');
    modalApi.close();
  } finally {
    modalApi.lock(false);
  }
}
</script>

<template>
  <BasicModal title="申请不抵扣" class="w-[640px]">
    <div class="space-y-5">
      <div class="rounded-2xl border border-slate-200 bg-slate-50 px-5 py-4">
        <div
          class="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between"
        >
          <div>
            <div class="text-xs uppercase tracking-[0.18em] text-slate-400">
              Withhold No Deduction Batch
            </div>
            <div class="mt-2 text-2xl font-semibold text-slate-900">
              {{ checkForm.ids.length }} 张凭证待提交
            </div>
            <div class="mt-2 text-sm text-slate-500">
              请确认不抵扣类型；选择“其他”时还需填写具体原因。
            </div>
          </div>
          <div
            class="rounded-xl border border-white bg-white px-4 py-3 shadow-sm"
          >
            <div class="text-xs text-slate-400">当前选择</div>
            <div class="mt-1 text-sm font-medium text-slate-900">
              {{ selectedTypeLabel }}
            </div>
          </div>
        </div>
      </div>

      <div class="grid gap-4 md:grid-cols-[minmax(0,1.4fr)_minmax(220px,1fr)]">
        <div class="rounded-2xl border border-slate-200 bg-white p-4">
          <div class="text-sm font-medium text-slate-900">不抵扣设置</div>
          <div class="mt-1 text-xs leading-5 text-slate-500">
            系统将按当前选择批量提交“不抵扣勾选”。
          </div>

          <div class="mt-5 space-y-5">
            <div>
              <div class="mb-2 text-sm font-medium text-slate-700">
                不抵扣类型
              </div>
              <Select
                v-model:value="checkForm.bdklx"
                :options="noDeductionTypeOptions"
                allow-clear
                option-filter-prop="label"
                placeholder="请选择不抵扣类型"
                size="large"
              />
            </div>

            <div>
              <div class="mb-2 text-sm font-medium text-slate-700">
                不抵扣原因
              </div>
              <Input.TextArea
                v-model:value="checkForm.bdkyy"
                :auto-size="{ minRows: 3, maxRows: 5 }"
                :maxlength="200"
                placeholder="当不抵扣类型为“其他”时必填"
                show-count
              />
              <div class="mt-2 text-xs leading-5 text-slate-500">
                <span v-if="showReason">当前类型必须填写原因。</span>
                <span v-else>非“其他”场景可不填。</span>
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
                  {{ checkForm.ids.length }}
                </div>
              </div>
              <div class="rounded-xl bg-white px-3 py-3">
                <div class="text-xs text-slate-400">不抵扣类型</div>
                <div class="mt-1 text-sm font-semibold text-slate-900">
                  {{ selectedTypeLabel }}
                </div>
              </div>
            </div>
            <div
              class="mt-3 rounded-xl border border-dashed border-slate-200 bg-slate-50 px-3 py-3 text-xs leading-5 text-slate-500"
            >
              确认后将对当前勾选凭证批量提交不抵扣勾选。
            </div>
          </div>
        </div>
      </div>

      <Alert
        message="请核对不抵扣类型；如果选择“其他”，系统会要求同时提交不抵扣原因。"
        show-icon
        type="info"
      />
    </div>
  </BasicModal>
</template>
