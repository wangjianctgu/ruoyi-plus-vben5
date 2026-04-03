<script setup lang="ts">
import type { UploadFile } from 'ant-design-vue/es/upload/interface';

import type {
  ApiResponse,
  InputBillCheckweightImportResult,
} from '#/api/input/billCheckweight/model';

import { h, ref } from 'vue';

import { useVbenModal } from '@vben/common-ui';
import { ExcelIcon, InBoxIcon } from '@vben/icons';

import {
  Alert,
  Descriptions,
  DescriptionsItem,
  message,
  Modal,
  Table,
  Upload,
} from 'ant-design-vue';

import {
  billCheckweightImportData,
  billCheckweightImportTemplate,
} from '#/api/input/billCheckweight';
import { commonDownloadExcel } from '#/utils/file/download';

const emit = defineEmits<{ success: [] }>();

const UploadDragger = Upload.Dragger;

const fileList = ref<UploadFile[]>([]);
const importResult = ref<InputBillCheckweightImportResult | null>(null);

const errorColumns = [
  {
    dataIndex: 'rowNum',
    key: 'rowNum',
    title: '行号',
    width: 80,
  },
  {
    dataIndex: 'orderNo',
    key: 'orderNo',
    title: '报销单号',
    width: 180,
  },
  {
    dataIndex: 'invoiceNo',
    key: 'invoiceNo',
    title: '发票号码',
    width: 160,
  },
  {
    dataIndex: 'message',
    key: 'message',
    title: '错误信息',
  },
];

const [BasicModal, modalApi] = useVbenModal({
  onCancel: handleCancel,
  onClosed: resetState,
  onConfirm: handleSubmit,
});

async function handleSubmit() {
  const file = fileList.value[0]?.originFileObj as File | undefined;
  if (!file) {
    message.warning('请先选择要导入的 Excel 文件');
    return;
  }

  try {
    modalApi.modalLoading(true);
    const response = await billCheckweightImportData(file);
    const result = normalizeImportResult(response);

    if (result.success) {
      emit('success');
      handleCancel();
      Modal.success({
        title: '导入完成',
        content: h('div', { class: 'space-y-1' }, [
          h('p', result.message || '发票验重导入成功'),
          h('p', `有效行数：${result.totalRows}`),
          h('p', `成功入库：${result.successRows}`),
          h('p', `导入批次号：${result.batchId || '-'}`),
        ]),
      });
      return;
    }

    importResult.value = result;
  } catch (error) {
    console.error(error);
  } finally {
    modalApi.modalLoading(false);
  }
}

function normalizeImportResult(
  response: ApiResponse<InputBillCheckweightImportResult>,
): InputBillCheckweightImportResult {
  const result = response.data;
  return {
    batchId: result?.batchId,
    errors: result?.errors ?? [],
    message: result?.message || response.msg || '导入失败',
    success: response.code === 200 && (result?.success ?? true),
    successRows: result?.successRows ?? 0,
    totalRows: result?.totalRows ?? 0,
  };
}

function handleCancel() {
  modalApi.close();
}

function resetState() {
  fileList.value = [];
  importResult.value = null;
}
</script>

<template>
  <BasicModal
    :close-on-click-modal="false"
    :fullscreen-button="false"
    title="导入发票验重"
    class="w-[920px]"
  >
    <div class="space-y-4">
      <UploadDragger
        v-model:file-list="fileList"
        :before-upload="() => false"
        :max-count="1"
        :show-upload-list="true"
        accept="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet, application/vnd.ms-excel"
      >
        <p class="ant-upload-drag-icon flex items-center justify-center">
          <InBoxIcon class="size-[48px] text-primary" />
        </p>
        <p class="ant-upload-text">点击或者拖拽 Excel 文件到此处</p>
        <p class="ant-upload-hint">
          模板表头固定为报销单号、发票代码(可空)、发票号码、报销金额。
        </p>
      </UploadDragger>

      <div
        class="flex flex-col gap-2 rounded-xl border border-dashed border-slate-200 bg-slate-50 px-4 py-3 text-sm text-slate-500"
      >
        <div class="flex items-center gap-2">
          <span>仅支持 xlsx、xls 文件，整批校验失败时不会落库。</span>
        </div>
        <div class="flex items-center gap-2">
          <span>首次使用请先下载模板：</span>
          <a-button
            type="link"
            @click="
              commonDownloadExcel(
                billCheckweightImportTemplate,
                '发票验重导入模板',
              )
            "
          >
            <div class="flex items-center gap-1">
              <ExcelIcon />
              <span>下载模板</span>
            </div>
          </a-button>
        </div>
      </div>

      <template v-if="importResult">
        <Alert
          :message="importResult.message"
          :type="importResult.success ? 'success' : 'error'"
          show-icon
        />

        <Descriptions :column="3" bordered size="small">
          <DescriptionsItem label="有效行数">
            {{ importResult.totalRows }}
          </DescriptionsItem>
          <DescriptionsItem label="成功入库">
            {{ importResult.successRows }}
          </DescriptionsItem>
          <DescriptionsItem label="导入批次号">
            {{ importResult.batchId || '-' }}
          </DescriptionsItem>
        </Descriptions>

        <div
          v-if="importResult.errors.length > 0"
          class="rounded-xl border border-red-100 bg-white p-3"
        >
          <div class="mb-3 text-sm font-medium text-slate-900">错误明细</div>
          <Table
            :columns="errorColumns"
            :data-source="importResult.errors"
            :pagination="{ hideOnSinglePage: true, pageSize: 6 }"
            :row-key="
              (record) =>
                `${record.rowNum ?? 'row'}-${record.invoiceNo ?? record.orderNo ?? 'error'}`
            "
            :scroll="{ y: 260 }"
            size="small"
          />
        </div>
      </template>
    </div>
  </BasicModal>
</template>
