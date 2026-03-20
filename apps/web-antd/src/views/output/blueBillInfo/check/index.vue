<script setup lang="ts">
import { ref } from 'vue';

import { useVbenVxeGrid } from '#/adapter/vxe-table';
import type { VbenFormProps } from '@vben/common-ui';
import type { VxeGridProps } from '#/adapter/vxe-table';
import { getVxePopupContainer } from '@vben/utils';
import { Modal, Popconfirm, Space, message } from 'ant-design-vue';
import { Page, useVbenModal } from '@vben/common-ui';
import type { BlueBillInfo } from '#/api/output/blueBillInfo/model';
import {
  listCheckBillInfo,
  checkAgreeBillInfo,
  checkRefuseBillInfo,
} from '#/api/output/blueBillInfo';
import { getBillSample } from '#/api/output/billInfo';

import { commonDownloadExcel } from '#/utils/file/download';
import { columns, querySchema } from './data';
import checkViewModal from './check-view-modal.vue';
import SdInvoice from '#/components/Invoice/SdInvoice.vue';

const formOptions: VbenFormProps = {
  commonConfig: {
    labelWidth: 110,
    componentProps: {
      allowClear: true,
    },
  },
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
  checkboxConfig: {
    highlight: true,
    reserve: true,
    trigger: 'cell',
  },
  columns,
  height: 'auto',
  keepSource: true,
  pagerConfig: {},
  proxyConfig: {
    ajax: {
      query: async ({ page }, formValues = {}) => {
        // 处理日期范围
        const params = { ...formValues };
        if (params.applyDateRange && params.applyDateRange.length === 2) {
          params.params = {
            beginApplyDate: params.applyDateRange[0],
            endApplyDate: params.applyDateRange[1],
          };
          delete params.applyDateRange;
        }

        return await listCheckBillInfo({
          pageNum: page.currentPage,
          pageSize: page.pageSize,
          ...params,
        });
      },
    },
  },
  rowConfig: {
    keyField: 'billId',
  },
  id: 'output-blue-bill-info-check-index',
};

const [BasicTable, tableApi] = useVbenVxeGrid({
  formOptions,
  gridOptions,
});
const [CheckViewModal, viewModalApi] = useVbenModal({
  connectedComponent: checkViewModal,
});

// 发票票样弹窗
const sampleDialogVisible = ref(false);
const billValueObj = ref<any>({});
const billDetailValueArr = ref<any[]>([]);

// 查看详情
function handleView(record: BlueBillInfo) {
  viewModalApi.setData({ id: record.billId });
  viewModalApi.open();
}

// 查看票样
async function handleSample(record: BlueBillInfo) {
  try {
    const response = await getBillSample(record.billId);
    billValueObj.value = response.data;
    billDetailValueArr.value = response.data.vmsBillItemSampleVoList || [];
    sampleDialogVisible.value = true;
  } catch (error) {
    console.error('获取票样失败:', error);
    message.error('获取票样失败');
  }
}

// 审核通过
function handleCheckAgree(record?: BlueBillInfo) {
  const rows = record ? [record] : tableApi.grid.getCheckboxRecords();
  const billIds = rows.map((row: BlueBillInfo) => row.billId);

  if (billIds.length === 0) {
    message.warning('请选择要审核的记录');
    return;
  }

  Modal.confirm({
    title: '提示',
    content: `是否确认审核通过选中的${billIds.length}条记录？`,
    onOk: async () => {
      try {
        await checkAgreeBillInfo(billIds.join(','));
        message.success('审核通过成功');
        await tableApi.reload();
      } catch (error) {
        console.error('审核通过失败:', error);
        message.error('审核通过失败');
      }
    },
  });
}

// 审核拒绝
function handleCheckRefuse(record?: BlueBillInfo) {
  const rows = record ? [record] : tableApi.grid.getCheckboxRecords();
  const billIds = rows.map((row: BlueBillInfo) => row.billId);

  if (billIds.length === 0) {
    message.warning('请选择要审核的记录');
    return;
  }

  // 使用Ant Design Vue的Modal.confirm的input方式
  let reason = '';
  Modal.confirm({
    title: '审核拒绝',
    content: (h) => {
      return h('div', [
        h('p', `是否确认审核拒绝选中的${billIds.length}条记录？`),
        h('a-input', {
          placeholder: '请填写拒绝原因（3-50个字符）',
          onInput: (e: Event) => {
            reason = (e.target as HTMLInputElement).value;
          },
        }),
      ]);
    },
    onOk: async () => {
      if (!reason || reason.length < 3 || reason.length > 50) {
        message.error('拒绝原因长度必须介于3和50之间');
        return Promise.reject();
      }

      try {
        await checkRefuseBillInfo({
          billIds: billIds.join(','),
          checkReason: reason,
        });
        message.success('审核拒绝成功');
        await tableApi.reload();
      } catch (error) {
        console.error('审核拒绝失败:', error);
        message.error('审核拒绝失败');
      }
    },
  });
}

// 导出
function handleExport() {
  const formValues = tableApi.formApi.form.values;
  commonDownloadExcel(
    {
      url: 'output/blueBillInfo/check/export',
      method: 'post',
    },
    '蓝票审核信息',
    formValues
  );
}
</script>

<template>
  <Page :auto-content-height="true" content-class="flex gap-[8px] w-full">
    <BasicTable class="flex-1 overflow-hidden" table-title="蓝票审核列表">
      <template #toolbar-tools>
        <Space>
          <a-button
            v-access:code="['output:blueBillInfo:checkExport']"
            @click="handleExport"
          >
            导出
          </a-button>
          <a-button
            type="primary"
            v-access:code="['output:blueBillInfo:checkAgree']"
            @click="handleCheckAgree()"
          >
            批量审核通过
          </a-button>
          <a-button
            danger
            v-access:code="['output:blueBillInfo:checkRefuse']"
            @click="handleCheckRefuse()"
          >
            批量审核拒绝
          </a-button>
        </Space>
      </template>
      <template #action="{ row }">
        <Space>
          <a-button
            type="link"
            v-access:code="['output:blueBillInfo:checkAgree']"
            @click="handleCheckAgree(row)"
          >
            通过
          </a-button>
          <a-button
            type="link"
            danger
            v-access:code="['output:blueBillInfo:checkRefuse']"
            @click="handleCheckRefuse(row)"
          >
            拒绝
          </a-button>
          <a-button
            type="link"
            v-access:code="['output:blueBillInfo:checkView']"
            @click="handleView(row)"
          >
            查看
          </a-button>
          <a-button
            type="link"
            v-access:code="['output:blueBillInfo:checkSample']"
            @click="handleSample(row)"
          >
            票样
          </a-button>
        </Space>
      </template>
    </BasicTable>
    <CheckViewModal ref="checkViewModal" @reload="tableApi.reload" />
    
    <!-- 发票票样弹窗 -->
    <a-modal
      v-model:open="sampleDialogVisible"
      title="发票票样"
      width="1100px"
      :footer="null"
    >
      <SdInvoice
        :InvoiceInformation="billValueObj"
        :InitData="billDetailValueArr"
      />
    </a-modal>
  </Page>
</template>
