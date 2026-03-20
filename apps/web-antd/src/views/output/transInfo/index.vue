<script setup lang="ts">
import { ref } from 'vue';

import { useVbenVxeGrid } from '#/adapter/vxe-table';
import type { VbenFormProps } from '@vben/common-ui';
import type { VxeGridProps } from '#/adapter/vxe-table';
import { Modal, Space, message } from 'ant-design-vue';
import { Page, useVbenModal } from '@vben/common-ui';
import type { TransInfo } from '#/api/output/transInfo/model';
import {
  transInfoList,
  transInfoRemove,
  transInfoExport,
  transInfoImport,
  transInfoBulkEdit,
} from '#/api/output/transInfo';

import { commonDownloadExcel } from '#/utils/file/download';
import { columns, querySchema } from './data';
import transInfoModal from './transInfo-modal.vue';

const uploadRef = ref();
const bulkEditDrawerVisible = ref(false);
const bulkEditForm = ref({
  gmfmc: '',
  gmfnsrsbh: '',
  gmfdzdh: '',
  gmfyhzh: '',
  gmfkhh: '',
  gmfxz: '',
  gmfsj: '',
  gmfemail: '',
  collectionMethod: '',
  khlx: '',
  fkmc: '',
});

const formOptions: VbenFormProps = {
  commonConfig: {
    labelWidth: 100,
    componentProps: {
      allowClear: true,
    },
  },
  schema: querySchema(),
  wrapperClass: 'grid-cols-1 md:grid-cols-2 lg:grid-cols-4',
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
        const params = { ...formValues };
        // 处理日期范围
        if (params.qqrqRange && Array.isArray(params.qqrqRange)) {
          params.qqrqBegin = params.qqrqRange[0];
          params.qqrqEnd = params.qqrqRange[1];
          delete params.qqrqRange;
        }
        if (params.jyrqRange && Array.isArray(params.jyrqRange)) {
          params.jyrqBegin = params.jyrqRange[0];
          params.jyrqEnd = params.jyrqRange[1];
          delete params.jyrqRange;
        }

        return await transInfoList({
          pageNum: page.currentPage,
          pageSize: page.pageSize,
          ...params,
        });
      },
    },
  },
  rowConfig: {
    keyField: 'jylsh',
  },
  id: 'output-trans-info-index',
};

const [BasicTable, tableApi] = useVbenVxeGrid({
  formOptions,
  gridOptions,
});
const [TransInfoModal, modalApi] = useVbenModal({
  connectedComponent: transInfoModal,
});

// 编辑功能
function handleEdit(record: TransInfo) {
  modalApi.setData({ id: record.jylsh, openType: 'edit' });
  modalApi.open();
}

// 新增功能
function handleAdd() {
  modalApi.setData({ openType: 'add' });
  modalApi.open();
}

// 查看功能
function handleView(record: TransInfo) {
  modalApi.setData({ id: record.jylsh, openType: 'view' });
  modalApi.open();
}

// 批量删除
function handleMultiDelete() {
  const rows = tableApi.grid.getCheckboxRecords();
  const ids = rows.map((row: TransInfo) => row.jylsh);
  Modal.confirm({
    title: '提示',
    okType: 'danger',
    content: `确认删除选中的${ids.length}条记录吗？`,
    onOk: async () => {
      await transInfoRemove(ids);
      await tableApi.query();
      message.success('删除成功');
    },
  });
}

// 单个删除
async function handleDelete(row: TransInfo) {
  await transInfoRemove([row.jylsh]);
  await tableApi.query();
  message.success('删除成功');
}

// 导出功能
function handleDownloadExcel() {
  commonDownloadExcel(transInfoExport, '交易流水信息', tableApi.formApi.form.values);
}

// 导入功能
function handleImport() {
  uploadRef.value?.click();
}

function handleFileChange(event: Event) {
  const file = (event.target as HTMLInputElement).files?.[0];
  if (file) {
    const formData = new FormData();
    formData.append('file', file);
    transInfoImport(formData).then(() => {
      message.success('导入成功');
      tableApi.query();
    });
  }
}

// 批量修改客户信息
function handleBulkEdit() {
  const rows = tableApi.grid.getCheckboxRecords();
  if (rows.length === 0) {
    message.warning('请先选择要修改的记录');
    return;
  }
  bulkEditDrawerVisible.value = true;
}

async function handleBulkEditConfirm() {
  const rows = tableApi.grid.getCheckboxRecords();
  const jylshs = rows.map((row: TransInfo) => row.jylsh);
  const data = rows.map((row: TransInfo) => ({
    ...row,
    ...bulkEditForm.value,
  }));
  await transInfoBulkEdit(data);
  message.success('批量修改成功');
  bulkEditDrawerVisible.value = false;
  await tableApi.query();
}
</script>

<template>
  <Page :auto-content-height="true" content-class="flex gap-[8px] w-full">
    <BasicTable class="flex-1 overflow-hidden" table-title="交易流水信息列表">
      <template #toolbar-tools>
        <Space>
          <a-button
            v-access:code="['output:transInfo:export']"
            @click="handleDownloadExcel"
          >
            {{ $t('pages.common.export') }}
          </a-button>
          <a-button
            type="info"
            v-access:code="['output:transInfo:editImport']"
            @click="handleImport"
          >
            导入
          </a-button>
          <a-button
            danger
            type="primary"
            v-access:code="['output:transInfo:remove']"
            @click="handleMultiDelete"
          >
            {{ $t('pages.common.delete') }}
          </a-button>
          <a-button
            success
            type="primary"
            v-access:code="['output:transInfo:edit']"
            @click="handleBulkEdit"
          >
            批量修改客户信息
          </a-button>
          <a-button
            type="primary"
            v-access:code="['output:transInfo:add']"
            @click="handleAdd"
          >
            {{ $t('pages.common.add') }}
          </a-button>
        </Space>
      </template>
      <template #action="{ row }">
        <Space>
          <a-button
            type="link"
            size="small"
            v-access:code="['output:transInfo:edit']"
            @click="handleEdit(row)"
          >
            修改
          </a-button>
          <a-popconfirm
            title="确认删除？"
            @confirm="handleDelete(row)"
          >
            <a-button
              type="link"
              size="small"
              danger
              v-access:code="['output:transInfo:remove']"
            >
              删除
            </a-button>
          </a-popconfirm>
          <a-button
            type="link"
            size="small"
            v-access:code="['output:transInfo:view']"
            @click="handleView(row)"
          >
            查看
          </a-button>
        </Space>
      </template>
    </BasicTable>
    <TransInfoModal
      ref="transInfoModal"
      @reload="tableApi.reload"
    />
    <input
      ref="uploadRef"
      type="file"
      accept=".xlsx,.xls"
      style="display: none"
      @change="handleFileChange"
    />
    <a-modal
      v-model:open="bulkEditDrawerVisible"
      title="批量修改客户信息"
      width="800px"
      @ok="handleBulkEditConfirm"
    >
      <a-form :label-col="{ span: 6 }" :wrapper-col="{ span: 16 }">
        <a-form-item label="购方名称">
          <a-input v-model:value="bulkEditForm.gmfmc" />
        </a-form-item>
        <a-form-item label="购方识别号">
          <a-input v-model:value="bulkEditForm.gmfnsrsbh" />
        </a-form-item>
        <a-form-item label="购方地址电话">
          <a-input v-model:value="bulkEditForm.gmfdzdh" />
        </a-form-item>
        <a-form-item label="购方银行账号">
          <a-input v-model:value="bulkEditForm.gmfyhzh" />
        </a-form-item>
        <a-form-item label="购方开户行">
          <a-input v-model:value="bulkEditForm.gmfkhh" />
        </a-form-item>
        <a-form-item label="购方性质">
          <a-input v-model:value="bulkEditForm.gmfxz" />
        </a-form-item>
        <a-form-item label="购方手机">
          <a-input v-model:value="bulkEditForm.gmfsj" />
        </a-form-item>
        <a-form-item label="购方邮箱">
          <a-input v-model:value="bulkEditForm.gmfemail" />
        </a-form-item>
        <a-form-item label="购方取票方式">
          <a-input v-model:value="bulkEditForm.collectionMethod" />
        </a-form-item>
        <a-form-item label="购方客户类型">
          <a-input v-model:value="bulkEditForm.khlx" />
        </a-form-item>
        <a-form-item label="购方付款名称">
          <a-input v-model:value="bulkEditForm.fkmc" />
        </a-form-item>
      </a-form>
    </a-modal>
  </Page>
</template>
