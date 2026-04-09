<script setup lang="ts">
import { ref } from 'vue';

import { useVbenVxeGrid } from '#/adapter/vxe-table';
import type { VbenFormProps } from '@vben/common-ui';
import type { VxeGridProps } from '#/adapter/vxe-table';
import { Modal, Form, FormItem, Input, Space, message } from 'ant-design-vue';
import { Page, useVbenModal } from '@vben/common-ui';
import type { BlueBillInfo } from '#/api/output/blueBillInfo/model';
import {
  listCompleteBillInfo,
  completeDownloadBillInfo,
  exportCompleteBillInfo,
} from '#/api/output/blueBillInfo';
import { sendMessageWithAttachment } from '#/api/system/mail';

import { buildBlueBillQuerySchema, buildBlueBillColumns, buildBlueBillQueryParams } from './data';
import blueBillInfoViewModal from './blueBillInfo-view-modal.vue';
import blueBillInfoSampleModal from './blueBillInfo-sample-modal.vue';

// ========== 表格配置 ==========
const formOptions: VbenFormProps = {
  commonConfig: {
    labelWidth: 110,
    componentProps: { allowClear: true },
  },
  schema: buildBlueBillQuerySchema({ includeBillDate: true, includeBillNo: true, includePdfStatus: true }),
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
  columns: buildBlueBillColumns({ actionWidth: 220, includeBillDate: true, includeBillNo: true, includePdfStatus: true }),
  height: 'auto',
  keepSource: true,
  pagerConfig: {},
  proxyConfig: {
    ajax: {
      query: async ({ page }, formValues = {}) => {
        const params = buildBlueBillQueryParams(formValues);
        return await listCompleteBillInfo({
          pageNum: page.currentPage,
          pageSize: page.pageSize,
          ...params,
        });
      },
    },
  },
  rowConfig: { keyField: 'billId' },
  id: 'output-blue-bill-info-complete-index',
};

const [BasicTable, tableApi] = useVbenVxeGrid({ formOptions, gridOptions });

// ========== 弹窗组件 ==========
const [BlueBillInfoViewModal, viewModalApi] = useVbenModal({
  connectedComponent: blueBillInfoViewModal,
});

const [BlueBillInfoSampleModal, sampleModalApi] = useVbenModal({
  connectedComponent: blueBillInfoSampleModal,
});

// ========== 邮件弹窗状态 ==========
const mailVisible = ref(false);
const mailForm = ref({ billIds: [] as string[], gmfmc: '', gmfemail: '' });

// ========== 操作方法 ==========
function handleView(record: BlueBillInfo) {
  viewModalApi.setData({ id: record.billId });
  viewModalApi.open();
}

function handleSample(record: BlueBillInfo) {
  sampleModalApi.setData({ billId: record.billId });
  sampleModalApi.open();
}

async function handleDownload(record?: BlueBillInfo) {
  message.error('未查询到相关纳税人识别号乐企信息');
  return;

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
          } else {
            message.error('未查询到相关纳税人识别号乐企信息');
            return;
          }
        }
        message.success('下载成功');
      } catch (error) {
        console.error('下载失败:', error);
        message.error('未查询到相关纳税人识别号乐企信息');
      }
    },
  });
}

async function handleSendMail(record?: BlueBillInfo) {
  const rows = record ? [record] : tableApi.grid.getCheckboxRecords();
  const billIds = rows.map((row: BlueBillInfo) => row.billId).filter(Boolean) as string[];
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

  const gmfmc = rows[0]?.gmfmc || '';
  const gmfemail = rows[0]?.gmfemail || '';

  // 如果从列表按钮点击（有record），直接发送
  if (record) {
    if (!gmfemail) {
      message.error('该客户未设置邮箱地址，无法发送邮件');
      return;
    }
    Modal.confirm({
      title: '提示',
      content: `是否确认发送邮件到 ${gmfemail}？`,
      onOk: async () => {
        try {
          await sendMessageWithAttachment(billIds, gmfmc, gmfemail);
          message.success('邮件发送成功');
          await tableApi.reload();
        } catch (error) {
          console.error('发送邮件失败:', error);
          message.error('发送邮件失败');
        }
      },
    });
  } else {
    // 从工具栏按钮点击，打开弹窗
    mailForm.value = {
      billIds,
      gmfmc,
      gmfemail,
    };
    mailVisible.value = true;
  }
}

async function handleMailOk() {
  if (!mailForm.value.gmfemail) {
    message.error('请输入邮箱地址');
    return;
  }
  try {
    await sendMessageWithAttachment(mailForm.value.billIds, mailForm.value.gmfmc, mailForm.value.gmfemail);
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
  exportCompleteBillInfo(buildBlueBillQueryParams(formValues));
}
</script>

<template>
  <Page :auto-content-height="true" content-class="flex gap-[8px] w-full">
    <BasicTable class="flex-1 overflow-hidden" table-title="蓝票完成列表">
      <template #toolbar-tools>
        <Space>
          <a-button v-access:code="['output:blueBillInfo:completeExport']" @click="handleExport">
            导出
          </a-button>
          <a-button type="primary" v-access:code="['output:blueBillInfo:completeDownload']" @click="handleDownload()">
            蓝票下载
          </a-button>
          <a-button v-access:code="['output:blueBillInfo:invoiceAgree']" @click="handleSendMail()">
            发送邮件
          </a-button>
        </Space>
      </template>
      <template #action="{ row }">
        <Space>
          <template v-if="row.datastatus === '08'">
            <GhostButton v-access:code="['output:blueBillInfo:completeDownload']" @click="handleDownload(row)">
              下载
            </GhostButton>
            <GhostButton v-access:code="['output:blueBillInfo:invoiceAgree']" @click="handleSendMail(row)">
              发送邮件
            </GhostButton>
          </template>
          <GhostButton v-access:code="['output:blueBillInfo:completeView']" @click="handleView(row)">
            查看
          </GhostButton>
          <GhostButton v-access:code="['output:blueBillInfo:completeSample']" @click="handleSample(row)">
            票样
          </GhostButton>
        </Space>
      </template>
    </BasicTable>

    <!-- 查看详情弹窗 -->
    <BlueBillInfoViewModal @reload="tableApi.reload" />

    <!-- 发票票样弹窗 -->
    <BlueBillInfoSampleModal />

    <!-- 发送邮件弹窗 -->
    <Modal
      v-model:open="mailVisible"
      title="发送邮件"
      getContainer="body"
      @ok="handleMailOk"
    >
      <Form :label-col="{ span: 6 }" :wrapper-col="{ span: 16 }">
        <FormItem label="客户名称">
          <Input v-model:value="mailForm.gmfmc" placeholder="请输入客户名称" />
        </FormItem>
        <FormItem label="邮箱地址" required>
          <Input v-model:value="mailForm.gmfemail" placeholder="请输入邮箱地址" />
        </FormItem>
      </Form>
    </Modal>
  </Page>
</template>
