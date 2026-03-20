<script setup lang="ts">
import { ref, h } from 'vue';

import { useVbenVxeGrid, vxeCheckboxChecked } from '#/adapter/vxe-table';
import type { VbenFormProps } from '@vben/common-ui';
import type { VxeGridProps } from '#/adapter/vxe-table';
import { Page, useVbenModal } from '@vben/common-ui';
import { Modal, Space, message, Input } from 'ant-design-vue';
import type { QuotaManagement } from '#/api/output/quotaManagement/model';
import {
  quotaManagementList,
  quotaManagementRemove,
  quotaManagementExport,
  quotaManagementQuotaUpdate,
} from '#/api/output/quotaManagement';

import { commonDownloadExcel } from '#/utils/file/download';
import { columns, querySchema } from './data';
import quotaManagementDrawer from './quotaManagement-drawer.vue';
import loginModal from './login-modal.vue';
import faceAuthModal from './faceAuth-modal.vue';

const formOptions: VbenFormProps = {
  commonConfig: {
    labelWidth: 120,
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
  },
  columns,
  height: 'auto',
  keepSource: true,
  pagerConfig: {},
  proxyConfig: {
    ajax: {
      query: async ({ page }, formValues = {}) => {
        return await quotaManagementList({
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
  id: 'output-quotaManagement-index',
};

const [BasicTable, tableApi] = useVbenVxeGrid({
  formOptions,
  gridOptions,
});
const [QuotaManagementDrawer, drawerApi] = useVbenModal({
  connectedComponent: quotaManagementDrawer,
});
const [LoginModal, loginModalApi] = useVbenModal({
  connectedComponent: loginModal,
});
const [FaceAuthModal, faceAuthModalApi] = useVbenModal({
  connectedComponent: faceAuthModal,
});

function handleAdd() {
  drawerApi.setData({});
  drawerApi.open();
}

async function handleEdit(record: QuotaManagement) {
  drawerApi.setData({ id: record.quotaId, openType: 'update' });
  drawerApi.open();
}

async function handleView(record: QuotaManagement) {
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
  Modal.confirm({
    title: '提示',
    okType: 'danger',
    content: `确认删除选中的${ids.length}条记录吗？`,
    onOk: async () => {
      await quotaManagementRemove(ids);
      await tableApi.query();
    },
  });
}

function handleDownloadExcel() {
  commonDownloadExcel(
    quotaManagementExport,
    '数电发票额度信息',
    tableApi.formApi.form.values,
  );
}

/** 电子税局登录 */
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

/** 扫码人脸认证 */
function handleFaceAuth(record: QuotaManagement) {
  faceAuthModalApi.setData({
    deptNo: record.deptNo,
    deptName: record.deptName,
    nsrsbh: record.nsrsbh,
    username: record.username,
  });
  faceAuthModalApi.open();
}

/** 额度更新 */
async function handleQuotaUpdate(record: QuotaManagement) {
  Modal.confirm({
    title: '额度更新',
    content: `是否确认更新"${record.nsrsbh}"的额度信息？`,
    onOk: async () => {
      try {
        await quotaManagementQuotaUpdate({
          nsrsbh: record.nsrsbh,
          username: record.username,
        });
        message.success('额度更新成功');
        await tableApi.query();
      } catch (error) {
        console.error(error);
      }
    },
  });
}
</script>

<template>
  <Page :auto-content-height="true">
    <BasicTable table-title="数电发票额度信息列表">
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
            登录
          </ghost-button>
          <ghost-button
            v-access:code="['output:quotaManagement:faceAuth']"
            @click.stop="handleFaceAuth(row)"
          >
            认证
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
            额度更新
          </ghost-button>
        </Space>
      </template>
    </BasicTable>
    <QuotaManagementDrawer @reload="tableApi.query()" />
    <LoginModal @reload="tableApi.query()" />
    <FaceAuthModal @reload="tableApi.query()" />
  </Page>
</template>