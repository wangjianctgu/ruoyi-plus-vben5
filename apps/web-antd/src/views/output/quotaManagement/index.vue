<script setup lang="ts">
import { useVbenVxeGrid, vxeCheckboxChecked } from '#/adapter/vxe-table';
import type { VbenFormProps } from '@vben/common-ui';
import type { VxeGridProps } from '#/adapter/vxe-table';
import { Page, useVbenModal } from '@vben/common-ui';
import { Modal, Space, message } from 'ant-design-vue';

import type { QuotaManagement } from '#/api/output/quotaManagement/model';
import {
  quotaManagementExport,
  quotaManagementList,
  quotaManagementQuotaUpdate,
  quotaManagementRemove,
} from '#/api/output/quotaManagement';
import { commonDownloadExcel } from '#/utils/file/download';

import { columns, querySchema } from './data';
import FaceAuthModalComp from './faceAuth-modal.vue';
import LoginModalComp from './login-modal.vue';
import QuotaManagementDrawerComp from './quotaManagement-drawer.vue';

const formOptions: VbenFormProps = {
  commonConfig: {
    labelWidth: 120,
    componentProps: { allowClear: true },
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
  },
  columns,
  height: 'auto',
  keepSource: true,
  pagerConfig: {},
  proxyConfig: {
    ajax: {
      query: async ({ page }, formValues = {}) =>
        await quotaManagementList({
          pageNum: page.currentPage,
          pageSize: page.pageSize,
          ...formValues,
        }),
    },
  },
  rowConfig: { keyField: 'quotaId' },
  id: 'output-quotaManagement-index',
};

const [BasicTable, tableApi] = useVbenVxeGrid({ formOptions, gridOptions });
const [QuotaManagementDrawer, drawerApi] = useVbenModal({
  connectedComponent: QuotaManagementDrawerComp,
});
const [LoginModal, loginModalApi] = useVbenModal({
  connectedComponent: LoginModalComp,
});
const [FaceAuthModal, faceAuthModalApi] = useVbenModal({
  connectedComponent: FaceAuthModalComp,
});

function handleAdd() {
  drawerApi.setData({});
  drawerApi.open();
}

function handleEdit(record: QuotaManagement) {
  drawerApi.setData({ id: record.quotaId, openType: 'update' });
  drawerApi.open();
}

function handleView(record: QuotaManagement) {
  drawerApi.setData({ id: record.quotaId, openType: 'view' });
  drawerApi.open();
}

async function handleDelete(row: QuotaManagement) {
  await quotaManagementRemove([row.quotaId]);
  await tableApi.query();
}

function handleMultiDelete() {
  const rows = tableApi.grid.getCheckboxRecords();
  const ids = rows.map((row: QuotaManagement) => row.quotaId);
  if (!ids.length) return;
  Modal.confirm({
    title: '\u786e\u8ba4',
    okType: 'danger',
    content: `\u786e\u8ba4\u5220\u9664\u5df2\u9009\u4e2d\u7684 ${ids.length} \u6761\u8bb0\u5f55\u5417\uff1f`,
    onOk: async () => {
      await quotaManagementRemove(ids);
      await tableApi.query();
    },
  });
}

function handleDownloadExcel() {
  commonDownloadExcel(
    quotaManagementExport,
    'quota-management',
    tableApi.formApi.form.values,
  );
}

function handleLoginDppt(record: QuotaManagement) {
  loginModalApi.setData({
    deptNo: record.deptNo,
    deptName: record.deptName,
    nsrsbh: record.nsrsbh,
    username: record.username,
    password: record.password,
    sms: '',
  });
  loginModalApi.open();
}

function handleFaceAuth(record: QuotaManagement) {
  faceAuthModalApi.setData({
    deptNo: record.deptNo,
    deptName: record.deptName,
    nsrsbh: record.nsrsbh,
    username: record.username,
    rzid: (record as any).rzid || '',
  });
  faceAuthModalApi.open();
}

function handleQuotaUpdate(record: QuotaManagement) {
  Modal.confirm({
    title: '\u989d\u5ea6\u66f4\u65b0',
    content: `\u786e\u8ba4\u66f4\u65b0\u7eb3\u7a0e\u4eba(${record.nsrsbh})\u989d\u5ea6\u5417\uff1f`,
    onOk: async () => {
      await quotaManagementQuotaUpdate({
        nsrsbh: record.nsrsbh,
        username: record.username,
      });
      message.success('\u989d\u5ea6\u66f4\u65b0\u6210\u529f');
      await tableApi.query();
    },
  });
}
</script>

<template>
  <Page :auto-content-height="true">
    <BasicTable :table-title="'\u6570\u7535\u53d1\u7968\u989d\u5ea6\u4fe1\u606f'">
      <template #toolbar-tools>
        <Space>
          <a-button
            v-access:code="['output:quotaManagement:export']"
            @click="handleDownloadExcel"
          >
            {{ $t('pages.common.export') }}
          </a-button>
          <a-button
            :disabled="!vxeCheckboxChecked(tableApi)"
            danger
            type="primary"
            v-access:code="['output:quotaManagement:remove']"
            @click="handleMultiDelete"
          >
            {{ $t('pages.common.delete') }}
          </a-button>
          <a-button
            type="primary"
            v-access:code="['output:quotaManagement:add']"
            @click="handleAdd"
          >
            {{ $t('pages.common.add') }}
          </a-button>
        </Space>
      </template>
      <template #action="{ row }">
        <Space>
          <ghost-button
            v-access:code="['output:quotaManagement:loginDppt']"
            @click.stop="handleLoginDppt(row)"
          >
            {{ '\u767b\u5f55' }}
          </ghost-button>
          <ghost-button
            v-access:code="['output:quotaManagement:faceAuth']"
            @click.stop="handleFaceAuth(row)"
          >
            {{ '\u8ba4\u8bc1' }}
          </ghost-button>
          <ghost-button
            v-access:code="['output:quotaManagement:edit']"
            @click.stop="handleEdit(row)"
          >
            {{ $t('pages.common.edit') }}
          </ghost-button>
          <ghost-button
            danger
            v-access:code="['output:quotaManagement:remove']"
            @click.stop="handleDelete(row)"
          >
            {{ $t('pages.common.delete') }}
          </ghost-button>
          <ghost-button
            v-access:code="['output:quotaManagement:view']"
            @click.stop="handleView(row)"
          >
            {{ $t('pages.common.view') }}
          </ghost-button>
          <ghost-button
            v-access:code="['output:quotaManagement:quotaUpdate']"
            @click.stop="handleQuotaUpdate(row)"
          >
            {{ '\u989d\u5ea6\u66f4\u65b0' }}
          </ghost-button>
        </Space>
      </template>
    </BasicTable>
    <QuotaManagementDrawer @reload="tableApi.query()" />
    <LoginModal @reload="tableApi.query()" />
    <FaceAuthModal @reload="tableApi.query()" />
  </Page>
</template>
