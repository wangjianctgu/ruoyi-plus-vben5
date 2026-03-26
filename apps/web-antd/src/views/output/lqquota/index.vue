<script setup lang="ts">
import type { VbenFormProps } from '@vben/common-ui';
import type { VxeGridProps } from '#/adapter/vxe-table';
import type { LqQuota } from '#/api/output/lqQuota/model';

import { ref } from 'vue';

import { Page, useVbenModal } from '@vben/common-ui';
import { getVxePopupContainer } from '@vben/utils';

import { message, Modal, Popconfirm, Space } from 'ant-design-vue';

import { useVbenVxeGrid, vxeCheckboxChecked } from '#/adapter/vxe-table';
import {
  lqQuotaDetail,
  lqQuotaDownloadEdxx,
  lqQuotaExport,
  lqQuotaList,
  lqQuotaRemove,
  lqQuotaSyncEdxx,
} from '#/api/output/lqQuota';
import { commonDownloadExcel } from '#/utils/file/download';

import { columns, querySchema } from './data';
import lqquotaModal from './lqquota-modal.vue';

const detailOpen = ref(false);
const detailData = ref<Partial<LqQuota>>({});
const downloadOpen = ref(false);
const downloadLoading = ref(false);
const downloadForm = ref<{ quotaId?: number | string; sqed?: string }>({});

const formOptions: VbenFormProps = {
  commonConfig: {
    labelWidth: 110,
    componentProps: {
      allowClear: true,
    },
  },
  schema: querySchema(),
  wrapperClass: 'grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4',
};

const gridOptions: VxeGridProps = {
  checkboxConfig: {
    highlight: true,
    reserve: true,
  },
  columns,
  height: 'auto',
  keepSource: true,
  pagerConfig: {},
  proxyConfig: {
    ajax: {
      query: async ({ page }, formValues = {}) => {
        return await lqQuotaList({
          pageNum: page.currentPage,
          pageSize: page.pageSize,
          ...formValues,
        });
      },
    },
  },
  rowConfig: {
    keyField: 'quotaId',
  },
  id: 'output-lq-quota-index',
};

const [BasicTable, tableApi] = useVbenVxeGrid({
  formOptions,
  gridOptions,
});
const [LqQuotaModal, modalApi] = useVbenModal({
  connectedComponent: lqquotaModal,
});

function handleAdd() {
  modalApi.setData({});
  modalApi.open();
}

function handleEdit(record: LqQuota) {
  modalApi.setData({ id: record.quotaId });
  modalApi.open();
}

async function handleView(record: LqQuota) {
  if (!record.quotaId) return;
  detailData.value = await lqQuotaDetail(record.quotaId);
  detailOpen.value = true;
}

async function handleDelete(row: LqQuota) {
  if (!row.quotaId) return;
  await lqQuotaRemove([row.quotaId]);
  await tableApi.query();
}

function handleMultiDelete() {
  const rows = tableApi.grid.getCheckboxRecords() as LqQuota[];
  const ids = rows
    .map((row) => row.quotaId)
    .filter((id): id is number | string => id !== undefined && id !== null);
  if (ids.length === 0) return;

  Modal.confirm({
    title: '提示',
    okType: 'danger',
    content: `确认删除选中的 ${ids.length} 条记录吗？`,
    onOk: async () => {
      await lqQuotaRemove(ids);
      await tableApi.query();
    },
  });
}

function handleSync(row: LqQuota) {
  if (!row.quotaId) return;
  Modal.confirm({
    title: '确认同步',
    content: `确认同步额度信息（ID: ${row.quotaId}）吗？`,
    onOk: async () => {
      await lqQuotaSyncEdxx(row.quotaId!);
      message.success('同步成功');
      await tableApi.query();
    },
  });
}

function handleOpenDownload(row: LqQuota) {
  if (!row.quotaId) return;
  downloadForm.value = {
    quotaId: row.quotaId,
    sqed: row.sq || '',
  };
  downloadOpen.value = true;
}

async function handleDownloadConfirm() {
  if (!downloadForm.value.quotaId) return;
  if (!downloadForm.value.sqed) {
    message.warning('请输入申请额度');
    return;
  }
  try {
    downloadLoading.value = true;
    await lqQuotaDownloadEdxx(downloadForm.value.quotaId, downloadForm.value.sqed);
    message.success('额度下载成功');
    downloadOpen.value = false;
    await tableApi.query();
  } finally {
    downloadLoading.value = false;
  }
}

function handleDownloadExcel() {
  commonDownloadExcel(
    lqQuotaExport,
    '乐企额度信息',
    tableApi.formApi.form.values,
    {},
  );
}
</script>

<template>
  <Page :auto-content-height="true">
    <BasicTable table-title="乐企额度信息列表">
      <template #toolbar-tools>
        <Space>
          <a-button
            v-access:code="['output:lqQuota:export']"
            @click="handleDownloadExcel"
          >
            {{ $t('pages.common.export') }}
          </a-button>
          <a-button
            :disabled="!vxeCheckboxChecked(tableApi)"
            danger
            type="primary"
            v-access:code="['output:lqQuota:remove']"
            @click="handleMultiDelete"
          >
            {{ $t('pages.common.delete') }}
          </a-button>
          <a-button
            type="primary"
            v-access:code="['output:lqQuota:add']"
            @click="handleAdd"
          >
            {{ $t('pages.common.add') }}
          </a-button>
        </Space>
      </template>
      <template #action="{ row }">
        <Space>
          <ghost-button
            v-access:code="['output:lqQuota:edit']"
            @click.stop="handleEdit(row)"
          >
            编辑
          </ghost-button>
          <ghost-button @click.stop="handleView(row)">查看</ghost-button>
          <ghost-button
            v-access:code="['output:lqQuota:syncEdxx']"
            @click.stop="handleSync(row)"
          >
            同步
          </ghost-button>
          <ghost-button
            v-access:code="['output:lqQuota:downloadEdxx']"
            @click.stop="handleOpenDownload(row)"
          >
            下载
          </ghost-button>
          <Popconfirm
            :get-popup-container="getVxePopupContainer"
            placement="left"
            title="确认删除？"
            @confirm="handleDelete(row)"
          >
            <ghost-button
              danger
              v-access:code="['output:lqQuota:remove']"
              @click.stop=""
            >
              删除
            </ghost-button>
          </Popconfirm>
        </Space>
      </template>
    </BasicTable>
    <LqQuotaModal @reload="tableApi.query()" />

    <a-modal
      v-model:open="detailOpen"
      title="查看乐企额度信息"
      width="1000px"
      :footer="null"
    >
      <a-descriptions bordered :column="2" size="small">
        <a-descriptions-item label="纳税人识别号">{{ detailData.nsrsbh }}</a-descriptions-item>
        <a-descriptions-item label="直连单位乐企ID">{{ detailData.jrdwptbh }}</a-descriptions-item>
        <a-descriptions-item label="使用单位乐企ID">{{ detailData.sydwptbh }}</a-descriptions-item>
        <a-descriptions-item label="能力编码">{{ detailData.nlbm }}</a-descriptions-item>
        <a-descriptions-item label="用例编码">{{ detailData.ylbm }}</a-descriptions-item>
        <a-descriptions-item label="平台编号">{{ detailData.ptbh }}</a-descriptions-item>
        <a-descriptions-item label="省级税务机关代码">{{ detailData.sjswjgdm }}</a-descriptions-item>
        <a-descriptions-item label="企业标识">{{ detailData.entCode }}</a-descriptions-item>
        <a-descriptions-item label="机构号">{{ detailData.deptNo }}</a-descriptions-item>
        <a-descriptions-item label="机构名称">{{ detailData.deptName }}</a-descriptions-item>
        <a-descriptions-item label="本月授信额度">{{ detailData.bysxed }}</a-descriptions-item>
        <a-descriptions-item label="可用剩余额度">{{ detailData.kysyed }}</a-descriptions-item>
        <a-descriptions-item label="已下载额度">{{ detailData.yxzed }}</a-descriptions-item>
        <a-descriptions-item label="已下载未使用额度">{{ detailData.yxzwsyed }}</a-descriptions-item>
        <a-descriptions-item label="属期">{{ detailData.sq }}</a-descriptions-item>
        <a-descriptions-item label="阈值">{{ detailData.yz }}</a-descriptions-item>
        <a-descriptions-item label="备注" :span="2">{{ detailData.remark }}</a-descriptions-item>
      </a-descriptions>
    </a-modal>

    <a-modal
      v-model:open="downloadOpen"
      title="下载额度"
      :confirm-loading="downloadLoading"
      @ok="handleDownloadConfirm"
    >
      <a-form layout="vertical">
        <a-form-item label="申请额度">
          <a-input v-model:value="downloadForm.sqed" placeholder="请输入申请额度" />
        </a-form-item>
      </a-form>
    </a-modal>
  </Page>
</template>
