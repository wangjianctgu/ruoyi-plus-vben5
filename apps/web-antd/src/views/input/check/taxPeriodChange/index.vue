<script setup lang="ts">
import type { VbenFormProps } from '@vben/common-ui';

import type { VxeGridProps } from '#/adapter/vxe-table';

import { Page } from '@vben/common-ui';

import { message, Space } from 'ant-design-vue';

import { useVbenVxeGrid } from '#/adapter/vxe-table';
import { exportTaxPeriodChange, taxPeriodChangeList } from '#/api/input/taxPeriodChange';
import { commonDownloadExcel } from '#/utils/file/download';

import { columns, querySchema } from './data';

// import TaxPeriodChangeDrawer from './taxPeriodChange-drawer.vue';

const formOptions: VbenFormProps = {
  commonConfig: {
    labelWidth: 100,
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
        return await taxPeriodChangeList({
          pageNum: page.currentPage,
          pageSize: page.pageSize,
          ...formValues,
        });
      },
    },
  },
  rowConfig: {
    keyField: 'gmfnsrsbh',
  },
  id: 'input-tax-period-change-index',
};

const [BasicTable, tableApi] = useVbenVxeGrid({
  formOptions,
  gridOptions,
});

// function handleAdd() {
//   drawerApi.setData({});
//   drawerApi.open();
// }

// async function handleEdit(record: InputSkssq) {
//   drawerApi.setData({ id: record.gmfnsrsbh });
//   drawerApi.open();
// }

// async function handleDelete(row: InputSkssq) {
//   await deleteTaxPeriodChange([row.gmfnsrsbh!]);
//   await tableApi.query();
// }

// function handleMultiDelete() {
//   const rows = tableApi.grid.getCheckboxRecords();
//   const ids = rows.map((row: InputSkssq) => row.gmfnsrsbh);
//   Modal.confirm({
//     title: '提示',
//     okType: 'danger',
//     content: `确认删除选中的${ids.length}条记录吗？`,
//     onOk: async () => {
//       await deleteTaxPeriodChange(ids);
//       await tableApi.query();
//     },
//   });
// }

function handleDownloadExcel() {
  commonDownloadExcel(
    exportTaxPeriodChange,
    '税款所属期列表',
    tableApi.formApi.form.values,
  );
}

function handleGetTaxPeriod() {
  message.warning('未查询到相关纳税人识别号乐企信息');
}

function handleChangeTaxPeriod() {
  message.warning('未查询到相关纳税人识别号乐企信息');
}
</script>

<template>
  <Page auto-content-height>
    <BasicTable table-title="申请税款所属额变更">
      <template #toolbar-tools>
        <Space>
          <a-button
            v-access:code="['input:checkTaxPeriodChange:export']"
            @click="handleDownloadExcel"
          >
            导出
          </a-button>
          <!-- <a-button
            :disabled="!vxeCheckboxChecked(tableApi)"
            danger
            type="primary"
            v-access:code="['input:checkTaxPeriodChange:remove']"
            @click="handleMultiDelete"
          >
            删除
          </a-button>
          <a-button
            type="primary"
            v-access:code="['input:checkTaxPeriodChange:add']"
            @click="handleAdd"
          >
            新增
          </a-button> -->
          <a-button
            type="primary"
            v-access:code="['input:checkTaxPeriodChange:get']"
            @click="handleGetTaxPeriod"
          >
            获取属期
          </a-button>
          <a-button
            type="primary"
            v-access:code="['input:checkTaxPeriodChange:change']"
            @click="handleChangeTaxPeriod"
          >
            变更属期
          </a-button>
        </Space>
      </template>
      <!-- <template #action="{ row }">
        <Space>
          <a-button
            type="link"
            v-access:code="['input:checkTaxPeriodChange:edit']"
            @click="handleEdit(row)"
          >
            修改
          </a-button>
          <Popconfirm
            :get-popup-container="getVxePopupContainer"
            placement="left"
            title="确认删除？"
            @confirm="handleDelete(row)"
          >
            <a-button
              danger
              type="link"
              v-access:code="['input:checkTaxPeriodChange:remove']"
              @click.stop=""
            >
              删除
            </a-button>
          </Popconfirm>
        </Space>
      </template> -->
    </BasicTable>
  </Page>
</template>
