<script setup lang="ts">
import { ref, h } from 'vue';

import { useVbenVxeGrid } from '#/adapter/vxe-table';
import { useVbenForm } from '#/adapter/form';
import type { VbenFormProps, VbenFormSchema } from '@vben/common-ui';
import type { VxeGridProps } from '#/adapter/vxe-table';
import { Page, useVbenModal } from '@vben/common-ui';
import { Modal, Space, message } from 'ant-design-vue';
import type { BlueBillInfo } from '#/api/output/blueBillInfo/model';
import {
  listEditBillInfo,
  getEditBillInfo,
  commitBillInfo,
  updateBillInfo,
  undoBillInfo,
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
  { component: 'Input', fieldName: 'gmfmc', label: '购方名称' },
  { component: 'Input', fieldName: 'gmfnsrsbh', label: '购方税号' },
  { component: 'Input', fieldName: 'xsfmc', label: '销方名称' },
  { component: 'Input', fieldName: 'xsfnsrsbh', label: '销方税号' },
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
  { field: 'gmfmc', title: '购方名称', minWidth: 120 },
  { field: 'gmfnsrsbh', title: '购方税号', minWidth: 150 },
  { field: 'xsfmc', title: '销方名称', minWidth: 120 },
  { field: 'hjje', title: '合计金额', minWidth: 100 },
  { field: 'hjse', title: '合计税额', minWidth: 100 },
  { field: 'jshj', title: '价税合计', minWidth: 100 },
  {
    field: 'fpzl',
    title: '发票种类',
    slots: { default: ({ row }) => renderDict(row.fpzl, DictEnum.OUTPUT_DIGITAL_FAPIAO_TYPE) },
    minWidth: 100,
  },
  {
    field: 'dataSource',
    title: '数据来源',
    slots: { default: ({ row }) => renderDict(row.dataSource, DictEnum.OUTPUT_DATA_SOURCE) },
    minWidth: 100,
  },
  { field: 'action', fixed: 'right', slots: { default: 'action' }, title: '操作', width: 200 },
];

// ========== 查看详情表单配置 ==========
const viewSchema = (): VbenFormSchema[] => [
  { component: 'Divider', label: '发票信息', fieldName: 'divider1', formItemClass: 'col-span-2' },
  { component: 'Input', fieldName: 'billId', label: '票据编号' },
  { component: 'DatePicker', fieldName: 'applyDate', label: '申请日期' },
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
  { component: 'Divider', label: '开票信息', fieldName: 'divider4', formItemClass: 'col-span-2' },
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
  { component: 'Textarea', fieldName: 'bz', label: '备注' },
  { component: 'Divider', label: '数据状态', fieldName: 'divider5', formItemClass: 'col-span-2' },
  {
    component: 'Select',
    fieldName: 'verifyStatus',
    componentProps: { options: getDictOptions(DictEnum.OUTPUT_VERIFY_STATUS) },
    label: '校验状态',
  },
  { component: 'Input', fieldName: 'verifyMsg', label: '校验信息' },
  {
    component: 'Select',
    fieldName: 'datastatus',
    componentProps: { options: getDictOptions(DictEnum.OUTPUT_DATASTATUS1) },
    label: '票据状态',
  },
];

// ========== 编辑表单配置 ==========
const editSchema = (): VbenFormSchema[] => [
  { component: 'Divider', label: '购方信息', fieldName: 'divider1', formItemClass: 'col-span-2' },
  { component: 'Input', fieldName: 'gmfmc', label: '购方名称', rules: 'required' },
  { component: 'Input', fieldName: 'gmfnsrsbh', label: '购方税号', rules: 'required' },
  { component: 'Input', fieldName: 'gmfdzdh', label: '购方地址电话' },
  { component: 'Input', fieldName: 'gmfkhh', label: '购方开户行' },
  { component: 'Input', fieldName: 'gmfyhzh', label: '购方银行账号' },
  { component: 'Input', fieldName: 'gmfemail', label: '购方邮箱' },
  { component: 'Divider', label: '金额信息', fieldName: 'divider2', formItemClass: 'col-span-2' },
  { component: 'Input', fieldName: 'hjje', label: '合计金额', rules: 'required' },
  { component: 'Input', fieldName: 'hjse', label: '合计税额', rules: 'required' },
  { component: 'Input', fieldName: 'jshj', label: '价税合计', rules: 'required' },
  { component: 'Divider', label: '开票信息', fieldName: 'divider3', formItemClass: 'col-span-2' },
  {
    component: 'Select',
    fieldName: 'fpzl',
    componentProps: { options: getDictOptions(DictEnum.OUTPUT_DIGITAL_FAPIAO_TYPE) },
    label: '发票种类',
    rules: 'required',
  },
  {
    component: 'Select',
    fieldName: 'issueType',
    componentProps: { options: getDictOptions(DictEnum.OUTPUT_ISSUE_TYPE) },
    label: '开具种类',
  },
  { component: 'Textarea', fieldName: 'bz', label: '备注' },
];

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
          params.params = { beginApplyDate: params.applyDateRange[0], endApplyDate: params.applyDateRange[1] };
          delete params.applyDateRange;
        }
        return await listEditBillInfo({ pageNum: page.currentPage, pageSize: page.pageSize, ...params });
      },
    },
  },
  rowConfig: { keyField: 'billId' },
  id: 'output-blue-bill-info-edit-index',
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
        const record = await getEditBillInfo(id);
        await viewFormApi.setValues(record);
      } catch (error) { console.error('获取详情失败:', error); }
    }
    viewModalApi.modalLoading(false);
  },
});

// ========== 编辑弹窗 ==========
const [EditForm, editFormApi] = useVbenForm({
  commonConfig: { formItemClass: 'col-span-1', componentProps: { class: 'w-full' }, labelWidth: 140 },
  schema: editSchema(),
  showDefaultActions: false,
  wrapperClass: 'grid-cols-2',
});

const [EditModal, editModalApi] = useVbenModal({
  onClosed: async () => { await editFormApi.resetForm(); },
  async onOpenChange(isOpen) {
    if (!isOpen) return null;
    editModalApi.modalLoading(true);
    const { id } = editModalApi.getData() as { id?: string };
    if (id) {
      try {
        const record = await getEditBillInfo(id);
        await editFormApi.setValues(record);
      } catch (error) { console.error('获取详情失败:', error); }
    }
    editModalApi.modalLoading(false);
  },
  onConfirm: handleEditConfirm,
});

async function handleEditConfirm() {
  try {
    const values = await editFormApi.getValues();
    await updateBillInfo(values);
    message.success('修改成功');
    editModalApi.close();
    await tableApi.reload();
  } catch (error) {
    console.error('修改失败:', error);
    message.error('修改失败');
  }
}

// ========== 发票票样弹窗 ==========
const sampleVisible = ref(false);
const billValueObj = ref<any>({});
const billDetailValueArr = ref<any[]>([]);

// ========== 操作方法 ==========
function handleView(record: BlueBillInfo) {
  viewModalApi.setData({ id: record.billId });
  viewModalApi.open();
}

function handleEdit(record: BlueBillInfo) {
  editModalApi.setData({ id: record.billId });
  editModalApi.open();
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

function handleCommit(record?: BlueBillInfo) {
  const rows = record ? [record] : tableApi.grid.getCheckboxRecords();
  const billIds = rows.map((row: BlueBillInfo) => row.billId);
  if (billIds.length === 0) {
    message.warning('请选择要提交的记录');
    return;
  }

  Modal.confirm({
    title: '提示',
    content: `是否确认提交选中的${billIds.length}条记录？`,
    onOk: async () => {
      try {
        await commitBillInfo(billIds.join(','));
        message.success('提交成功');
        await tableApi.reload();
      } catch (error) {
        console.error('提交失败:', error);
        message.error('提交失败');
      }
    },
  });
}

function handleUndo(record?: BlueBillInfo) {
  const rows = record ? [record] : tableApi.grid.getCheckboxRecords();
  const billIds = rows.map((row: BlueBillInfo) => row.billId);
  if (billIds.length === 0) {
    message.warning('请选择要撤销的记录');
    return;
  }

  Modal.confirm({
    title: '提示',
    content: `是否确认撤销选中的${billIds.length}条记录？`,
    onOk: async () => {
      try {
        await undoBillInfo(billIds.join(','));
        message.success('撤销成功');
        await tableApi.reload();
      } catch (error) {
        console.error('撤销失败:', error);
        message.error('撤销失败');
      }
    },
  });
}

function handleExport() {
  const formValues = tableApi.formApi.form.values;
  commonDownloadExcel({ url: 'output/blueBillInfo/edit/export', method: 'post' }, '蓝票编辑信息', formValues);
}
</script>

<template>
  <Page :auto-content-height="true" content-class="flex gap-[8px] w-full">
    <BasicTable class="flex-1 overflow-hidden" table-title="蓝票编辑列表">
      <template #toolbar-tools>
        <Space>
          <a-button type="primary" v-access:code="['output:blueBillInfo:editCommit']" @click="handleCommit()">批量提交</a-button>
          <a-button v-access:code="['output:blueBillInfo:editEdit']" @click="handleEdit(tableApi.grid.getCheckboxRecords()[0])">修改</a-button>
          <a-button danger v-access:code="['output:blueBillInfo:editUndo']" @click="handleUndo()">批量撤销</a-button>
          <a-button v-access:code="['output:blueBillInfo:editExport']" @click="handleExport">导出</a-button>
        </Space>
      </template>
      <template #action="{ row }">
        <Space>
          <a-button type="link" v-access:code="['output:blueBillInfo:editCommit']" @click="handleCommit(row)">提交</a-button>
          <a-button type="link" v-access:code="['output:blueBillInfo:editEdit']" @click="handleEdit(row)">修改</a-button>
          <a-button type="link" danger v-access:code="['output:blueBillInfo:editUndo']" @click="handleUndo(row)">撤销</a-button>
          <a-button type="link" v-access:code="['output:blueBillInfo:editView']" @click="handleView(row)">查看</a-button>
          <a-button type="link" v-access:code="['output:blueBillInfo:editSample']" @click="handleSample(row)">票样</a-button>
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

    <!-- 编辑弹窗 -->
    <EditModal title="修改蓝票信息" class="w-[800px]" />
    <EditForm />

    <!-- 发票票样弹窗 -->
    <a-modal v-model:open="sampleVisible" title="发票票样" width="1100px" :footer="null">
      <SdInvoice :InvoiceInformation="billValueObj" :InitData="billDetailValueArr" />
    </a-modal>
  </Page>
</template>
