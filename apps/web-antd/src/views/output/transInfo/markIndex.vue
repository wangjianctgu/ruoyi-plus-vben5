<script setup lang="ts">
import { ref } from 'vue';

import { useVbenVxeGrid } from '#/adapter/vxe-table';
import type { VbenFormProps } from '@vben/common-ui';
import type { VxeGridProps } from '#/adapter/vxe-table';
import { Modal, Space, Input, message } from 'ant-design-vue';
import { Page, useVbenDrawer } from '@vben/common-ui';
import type { TransInfo } from '#/api/output/transInfo/model';
import {
  transInfoMarkList,
  transInfoMarking,
  transInfoExport,
} from '#/api/output/transInfo';

import { commonDownloadExcel } from '#/utils/file/download';
import { columns, querySchema } from './data';
import transInfoViewDrawer from './transInfo-view-drawer.vue';

const markModalVisible = ref(false);
const markForm = ref({
  jylsh: '',
  markJylsh: '',
});

const formOptions: VbenFormProps = {
  commonConfig: {
    labelWidth: 100,
    componentProps: {
      allowClear: true,
    },
  },
  schema: querySchema().filter((item) =>
    ['jylsh', 'jyrqRange', 'xsfmc', 'xsfnsrsbh', 'fkzh', 'gmfmc', 'gmfnsrsbh', 'khlx', 'fpzl', 'isMarkFlag', 'verifyStatus', 'datastatus', 'dataSource', 'billId'].includes(item.fieldName as string)
  ),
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
        if (params.jyrqRange && Array.isArray(params.jyrqRange)) {
          params.jyrqBegin = params.jyrqRange[0];
          params.jyrqEnd = params.jyrqRange[1];
          delete params.jyrqRange;
        }
        return await transInfoMarkList({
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
  id: 'output-trans-info-mark',
};

const [BasicTable, tableApi] = useVbenVxeGrid({
  formOptions,
  gridOptions,
});
const [TransInfoViewDrawer, drawerApi] = useVbenDrawer({
  connectedComponent: transInfoViewDrawer,
});

// 标记流水
function handleMarking(record: TransInfo) {
  markForm.value.jylsh = record.jylsh;
  markForm.value.markJylsh = '';
  markModalVisible.value = true;
}

// 批量标记流水
function handleBatchMarking() {
  const rows = tableApi.grid.getCheckboxRecords();
  if (rows.length === 0) {
    message.warning('请先选择要标记的记录');
    return;
  }
  const jylsh = rows[0].jylsh;
  markForm.value.jylsh = jylsh;
  markForm.value.markJylsh = '';
  markModalVisible.value = true;
}

// 确认标记
async function handleMarkConfirm() {
  if (!markForm.value.markJylsh) {
    message.warning('请输入标记流水号');
    return;
  }
  await transInfoMarking({
    jylsh: markForm.value.jylsh,
    markJylsh: markForm.value.markJylsh,
  });
  message.success('标记成功');
  markModalVisible.value = false;
  await tableApi.query();
}

// 查看详情
function handleView(record: TransInfo) {
  drawerApi.setData({ id: record.jylsh });
  drawerApi.open();
}

// 导出
function handleDownloadExcel() {
  commonDownloadExcel(transInfoExport, '标记列表', tableApi.formApi.form.values);
}
</script>

<template>
  <Page :auto-content-height="true" content-class="flex gap-[8px] w-full">
    <BasicTable class="flex-1 overflow-hidden" table-title="标记列表">
      <template #toolbar-tools>
        <Space>
          <a-button
            type="warning"
            v-access:code="['output:transInfo:markExport']"
            @click="handleDownloadExcel"
          >
            导出
          </a-button>
          <a-button
            success
            type="primary"
            v-access:code="['output:transInfo:marking']"
            @click="handleBatchMarking"
          >
            标记流水
          </a-button>
        </Space>
      </template>
      <template #action="{ row }">
        <Space>
          <a-button
            type="link"
            size="small"
            success
            v-access:code="['output:transInfo:marking']"
            @click="handleMarking(row)"
          >
            标记流水
          </a-button>
          <a-button
            type="link"
            size="small"
            v-access:code="['output:transInfo:markView']"
            @click="handleView(row)"
          >
            查看
          </a-button>
        </Space>
      </template>
    </BasicTable>
    <TransInfoViewDrawer ref="transInfoViewDrawer" @reload="tableApi.reload" />
    <Modal v-model:open="markModalVisible" title="标记交易流水" width="600px" @ok="handleMarkConfirm">
      <div style="padding: 20px">
        <div style="margin-bottom: 16px">
          <label style="display: inline-block; width: 120px; text-align: right;">原流水号:</label>
          <span>{{ markForm.jylsh }}</span>
        </div>
        <div>
          <label style="display: inline-block; width: 120px; text-align: right;">标记流水号:</label>
          <Input v-model:value="markForm.markJylsh" placeholder="请输入标记流水号" style="width: 300px" />
        </div>
      </div>
    </Modal>
  </Page>
</template>