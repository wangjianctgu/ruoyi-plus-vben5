<script setup lang="ts">
import { ref, h, computed } from 'vue';

import { useVbenVxeGrid } from '#/adapter/vxe-table';
import { useVbenForm } from '#/adapter/form';
import type { VbenFormProps, VbenFormSchema } from '@vben/common-ui';
import type { VxeGridProps } from '#/adapter/vxe-table';
import { Page, useVbenModal } from '@vben/common-ui';
import { Modal, Space, message } from 'ant-design-vue';
import type { BlueBillInfo } from '#/api/output/blueBillInfo/model';
import {
  listCompleteBillInfo,
  getCompleteBillInfo,
  completeDownloadBillInfo,
} from '#/api/output/blueBillInfo';
import { getBillSample } from '#/api/output/billInfo';
import { commonDownloadExcel } from '#/utils/file/download';
import { getDictOptions } from '#/utils/dict';
import { DictEnum } from '@vben/constants';
import { renderDict } from '#/utils/render';
import SdInvoice from '#/components/Invoice/SdInvoice.vue';

// ========== 查询表单配置 ==========
const querySchema = (): VbenFormSchema[] => [
  { component: 'Input', fieldName: 'billId', label: '票据编号' },
  { component: 'RangePicker', fieldName: 'applyDateRange', label: '申请日期' },
  { component: 'RangePicker', fieldName: 'billDateRange', label: '开票日期' },
  { component: 'Input', fieldName: 'billNo', label: '发票号码' },
  { component: 'Input', fieldName: 'gmfmc', label: '购方名称' },
  { component: 'Input', fieldName: 'gmfnsrsbh', label: '购方税号' },
  { component: 'Input', fieldName: 'xsfmc', label: '销方名称' },
  { component: 'Input', fieldName: 'xsfnsrsbh', label: '销方税号' },
  {
    component: 'Select',
    fieldName: 'pdfstatus',
    componentProps: { options: getDictOptions(DictEnum.OUTPUT_PDFSTATUS) },
    label: 'PDF制版状态',
  },
  {
    component: 'Select',
    fieldName: 'fpzl',
    componentProps: { options: getDictOptions(DictEnum.OUTPUT_DIGITAL_FAPIAO_TYPE) },
    label: '发票种类',
  },
  {
    component: 'Select',
    fieldName: 'issueType',
    componentProps: { options: getDictOptions(DictEnum.OUTPUT_ISSUE_TYPE) },
    label: '开具种类',
  },
  {
    component: 'Select',
    fieldName: 'dataSource',
    componentProps: { options: getDictOptions(DictEnum.OUTPUT_DATA_SOURCE) },
    label: '数据来源',
  },
  {
    component: 'Select',
    fieldName: 'verifyStatus',
    componentProps: { options: getDictOptions(DictEnum.OUTPUT_VERIFY_STATUS) },
    label: '校验状态',
  },
  {
    component: 'Select',
    fieldName: 'datastatus',
    componentProps: { options: getDictOptions(DictEnum.OUTPUT_DATASTATUS1) },
    label: '票据状态',
  },
];

// ========== 表格列配置 ==========
const columns: VxeGridProps['columns'] = [
  { type: 'checkbox', width: 60, fixed: 'left' },
  {
    field: 'verifyStatus',
    title: '校验状态',
    slots: { default: ({ row }) => renderDict(row.verifyStatus, DictEnum.OUTPUT_VERIFY_STATUS) },
    minWidth: 100,
  },
  {
    field: 'datastatus',
    title: '票据状态',
    slots: { default: ({ row }) => renderDict(row.datastatus, DictEnum.OUTPUT_DATASTATUS1) },
    minWidth: 120,
  },
  { field: 'billId', title: '票据编号', fixed: 'left', minWidth: 150 },
  { field: 'applyDate', title: '申请日期', minWidth: 100 },
  { field: 'billDate', title: '开票日期', minWidth: 100 },
  { field: 'billNo', title: '发票号码', minWidth: 120 },
  { field: 'gmfmc', title: '购方名称', minWidth: 120 },
  { field: 'gmfnsrsbh', title: '购方税号', minWidth: 150 },
  { field: 'xsfmc', title: '销方名称', minWidth: 120 },
  { field: 'jshj', title: '价税合计', minWidth: 100 },
  {
    field: 'fpzl',
    title: '发票种类',
    slots: { default: ({ row }) => renderDict(row.fpzl, DictEnum.OUTPUT_DIGITAL_FAPIAO_TYPE) },
    minWidth: 100,
  },
  {
    field: 'pdfstatus',
    title: 'PDF状态',
    slots: { default: ({ row }) => renderDict(row.pdfstatus, DictEnum.OUTPUT_PDFSTATUS) },
    minWidth: 80,
  },
  {
    field: 'action',
    fixed: 'right',
    slots: { default: 'action' },
    title: '操作',
    width: 220,
  },
];

// ========== 查看详情表单配置 ==========
const viewSchema = (): VbenFormSchema[] => [
  { component: 'Divider', label: '发票信息', fieldName: 'divider1', formItemClass: 'col-span-2' },
  { component: 'Input', fieldName: 'billId', label: '票据编号' },
  { component: 'DatePicker', fieldName: 'applyDate', label: '申请日期' },
  { component: 'DatePicker', fieldName: 'billDate', label: '开票日期' },
  { component: 'Input', fieldName: 'billNo', label: '发票号码' },
  { component: 'Input', fieldName: 'gmfmc', label: '购方名称' },
  { component: 'Input', fieldName: 'gmfnsrsbh', label: '购方税号' },
  { component: 'Input', fieldName: 'gmfdzdh', label: '购方地址电话' },
  { component: 'Input', fieldName: 'gmfkhh', label: '购方开户行' },
  { component: 'Input', fieldName: 'gmfyhzh', label: '购方银行账号' },
  { component: 'Input', fieldName: 'gmfemail', label: '购方邮箱' },
  { component: 'Divider', label: '销方信息', fieldName: 'divider2', formItemClass: 'col-span-2' },
  { component: 'Input', fieldName: 'xsfmc', label: '销方名称' },
  { component: 'Input', fieldName: 'xsfnsrsbh', label: '销方税号' },
  { component: 'Input', fieldName: 'xsfdzdh', label: '销方地址电话' },
  { component: 'Input', fieldName: 'xsfyhzh', label: '销方银行账号' },
  { component: 'Divider', label: '金额信息', fieldName: 'divider3', formItemClass: 'col-span-2' },
  { component: 'Input', fieldName: 'hjje', label: '合计金额' },
  { component: 'Input', fieldName: 'hjse', label: '合计税额' },
  { component: 'Input', fieldName: 'jshj', label: '价税合计' },
  { component: 'Input', fieldName: 'kpr', label: '开票人' },
  { component: 'Input', fieldName: 'fhr', label: '复核人' },
  { component: 'Input', fieldName: 'skr', label: '收款人' },
  { component: 'Divider', label: 'PDF信息', fieldName: 'divider4', formItemClass: 'col-span-2' },
  {
    component: 'Select',
    fieldName: 'pdfstatus',
    componentProps: { options: getDictOptions(DictEnum.OUTPUT_PDFSTATUS) },
    label: 'PDF制版状态',
  },
  { component: 'Input', fieldName: 'pdfmessg', label: 'PDF错误原因' },
  { component: 'Input', fieldName: 'pdfUrl', label: 'PDF下载链接', formItemClass: 'col-span-2' },
];

// ========== 邮件弹窗状态 ==========
const mailVisible = ref(false);
const mailForm = ref({ billIds: [] as string[], gmfmc: '', gmfemail: '' });

// ========== 表格配置 ==========
const formOptions: VbenFormProps = {
  commonConfig: { labelWidth: 110, componentProps: { allowClear: true } },
  schema: querySchema(),
  wrapperClass: 'grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4',
  handleReset: async () => {
    const { formApi, reload } = tableApi;
    await formApi.resetForm();
    const formValues = formApi.form.values;
    formApi.setLatestSubmissionValues(formValues);
    await reload(formValues);
  },
};

const gridOptions: VxeGridProps = {
  checkboxConfig: { highlight: true, reserve: true, trigger: 'cell' },
  columns,
  height: 'auto',
  keepSource: true,
  pagerConfig: {},
  proxyConfig: {
    ajax: {
      query: async ({ page }, formValues = {}) => {
        const params = { ...formValues };
        if (params.applyDateRange && params.applyDateRange.length === 2) {
          params.params = { ...params.params, beginApplyDate: params.applyDateRange[0], endApplyDate: params.applyDateRange[1] };
          delete params.applyDateRange;
        }
        if (params.billDateRange && params.billDateRange.length === 2) {
          params.params = { ...params.params, beginBillDate: params.billDateRange[0], endBillDate: params.billDateRange[1] };
          delete params.billDateRange;
        }
        return await listCompleteBillInfo({ pageNum: page.currentPage, pageSize: page.pageSize, ...params });
      },
    },
  },
  rowConfig: { keyField: 'billId' },
  id: 'output-blue-bill-info-complete-index',
};

const [BasicTable, tableApi] = useVbenVxeGrid({ formOptions, gridOptions });

// ========== 查看详情弹窗 ==========
const [ViewForm, viewFormApi] = useVbenForm({
  commonConfig: { formItemClass: 'col-span-1', componentProps: { class: 'w-full', disabled: true }, labelWidth: 140 },
  schema: viewSchema(),
  showDefaultActions: false,
  wrapperClass: 'grid-cols-2',
});

const [ViewModal, viewModalApi] = useVbenModal({
  onClosed: async () => { await viewFormApi.resetForm(); },
  async onOpenChange(isOpen) {
    if (!isOpen) return null;
    viewModalApi.modalLoading(true);
    const { id } = viewModalApi.getData() as { id?: string };
    if (id) {
      try {
        const record = await getCompleteBillInfo(id);
        await viewFormApi.setValues(record);
      } catch (error) { console.error('获取详情失败:', error); }
    }
    viewModalApi.modalLoading(false);
  },
});

// ========== 发票票样弹窗 ==========
const sampleVisible = ref(false);
const billValueObj = ref<any>({});
const billDetailValueArr = ref<any[]>([]);

// ========== 操作方法 ==========
function handleView(record: BlueBillInfo) {
  viewModalApi.setData({ id: record.billId });
  viewModalApi.open();
}

async function handleSample(record: BlueBillInfo) {
  try {
    const response = await getBillSample(record.billId);
    billValueObj.value = response.data;
    billDetailValueArr.value = response.data.vmsBillItemSampleVoList || [];
    sampleVisible.value = true;
  } catch (error) {
    console.error('获取票样失败:', error);
    message.error('获取票样失败');
  }
}

async function handleDownload(record?: BlueBillInfo) {
  const rows = record ? [record] : tableApi.grid.getCheckboxRecords();
  const billIds = rows.map((row: BlueBillInfo) => row.billId);
  if (billIds.length === 0) {
    message.warning('请选择要下载的记录');
    return;
  }

  // 检查状态
  const datastatuses = rows.map((row: BlueBillInfo) => row.datastatus);
  if (datastatuses.some((s) => s === '07' || s === '09')) {
    message.error('包含开票失败或开票锁定中的蓝票，不能下载！');
    return;
  }

  Modal.confirm({
    title: '提示',
    content: `是否确认下载选中的${billIds.length}条记录？`,
    onOk: async () => {
      try {
        // 使用第一条记录的信息下载
        const firstRow = rows[0] as BlueBillInfo;
        const pdfUrl = firstRow.pdfUrl;
        if (pdfUrl && (pdfUrl.startsWith('http://') || pdfUrl.startsWith('https://'))) {
          // 直接下载
          const fileName = `${firstRow.xsfnsrsbh}_${firstRow.billNo}_${firstRow.kprq?.trim() || ''}`;
          window.open(pdfUrl, '_blank');
        } else {
          // 通过接口获取PDF链接
          const response = await completeDownloadBillInfo({
            downflag: '4',
            nsrsbh: firstRow.xsfnsrsbh || '',
            fphm: firstRow.billNo || '',
            kprq: firstRow.kprq || '',
          });
          if (response.data?.pdfUrl) {
            window.open(response.data.pdfUrl, '_blank');
          }
        }
        message.success('下载成功');
      } catch (error) {
        console.error('下载失败:', error);
        message.error('下载失败');
      }
    },
  });
}

function handleSendMail(record?: BlueBillInfo) {
  const rows = record ? [record] : tableApi.grid.getCheckboxRecords();
  const billIds = rows.map((row: BlueBillInfo) => row.billId);
  if (billIds.length === 0) {
    message.warning('请选择要发送邮件的记录');
    return;
  }

  // 检查是否同一客户
  const gmfmcs = [...new Set(rows.map((row: BlueBillInfo) => row.gmfmc))];
  if (gmfmcs.length > 1) {
    message.error('请选择同一客户发送邮件');
    return;
  }

  mailForm.value = {
    billIds,
    gmfmc: rows[0]?.gmfmc || '',
    gmfemail: rows[0]?.gmfemail || '',
  };
  mailVisible.value = true;
}

async function handleMailOk() {
  if (!mailForm.value.gmfemail) {
    message.error('请输入邮箱地址');
    return;
  }
  try {
    // TODO: 调用发送邮件API
    message.success('邮件发送成功');
    mailVisible.value = false;
    await tableApi.reload();
  } catch (error) {
    console.error('发送邮件失败:', error);
    message.error('发送邮件失败');
  }
}

function handleExport() {
  const formValues = tableApi.formApi.form.values;
  commonDownloadExcel({ url: 'output/blueBillInfo/complete/export', method: 'post' }, '蓝票完成信息', formValues);
}
</script>

<template>
  <Page :auto-content-height="true" content-class="flex gap-[8px] w-full">
    <BasicTable class="flex-1 overflow-hidden" table-title="蓝票完成列表">
      <template #toolbar-tools>
        <Space>
          <a-button v-access:code="['output:blueBillInfo:completeExport']" @click="handleExport">导出</a-button>
          <a-button type="primary" v-access:code="['output:blueBillInfo:completeDownload']" @click="handleDownload()">蓝票下载</a-button>
          <a-button v-access:code="['output:blueBillInfo:invoiceAgree']" @click="handleSendMail()">发送邮件</a-button>
        </Space>
      </template>
      <template #action="{ row }">
        <Space>
          <template v-if="row.datastatus === '08'">
            <a-button type="link" v-access:code="['output:blueBillInfo:completeDownload']" @click="handleDownload(row)">下载</a-button>
            <a-button type="link" @click="handleSendMail(row)">发送邮件</a-button>
          </template>
          <a-button type="link" v-access:code="['output:blueBillInfo:completeView']" @click="handleView(row)">查看</a-button>
          <a-button type="link" v-access:code="['output:blueBillInfo:completeSample']" @click="handleSample(row)">票样</a-button>
        </Space>
      </template>
    </BasicTable>

    <!-- 查看详情弹窗 -->
    <ViewModal title="查看详情" class="w-[1100px]">
      <ViewForm />
      <div v-if="viewFormApi.form.values.billId" class="mt-4">
        <a-divider>发票票样</a-divider>
        <SdInvoice :InvoiceInformation="viewFormApi.form.values" :InitData="viewFormApi.form.values.outputBillItemInfoList || []" />
      </div>
    </ViewModal>

    <!-- 发票票样弹窗 -->
    <a-modal v-model:open="sampleVisible" title="发票票样" width="1100px" :footer="null">
      <SdInvoice :InvoiceInformation="billValueObj" :InitData="billDetailValueArr" />
    </a-modal>

    <!-- 发送邮件弹窗 -->
    <a-modal v-model:open="mailVisible" title="发送邮件" @ok="handleMailOk">
      <a-form :label-col="{ span: 6 }" :wrapper-col="{ span: 16 }">
        <a-form-item label="客户名称">
          <a-input v-model:value="mailForm.gmfmc" placeholder="请输入客户名称" />
        </a-form-item>
        <a-form-item label="邮箱地址" required>
          <a-input v-model:value="mailForm.gmfemail" placeholder="请输入邮箱地址" />
        </a-form-item>
      </a-form>
    </a-modal>
  </Page>
</template>
