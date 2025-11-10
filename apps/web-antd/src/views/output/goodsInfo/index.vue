<script setup lang="ts">
import { useVbenVxeGrid, vxeCheckboxChecked } from '#/adapter/vxe-table';
import type { VbenFormProps } from '@vben/common-ui';
import type { VxeGridProps } from '#/adapter/vxe-table';
import { Page, useVbenDrawer } from '@vben/common-ui';
import { commonDownloadExcel } from '#/utils/file/download';
import { Modal, Popconfirm, Space, message } from 'ant-design-vue';
import type { Good } from '#/api/output/goodsInfo/model';
import {
  goodDeptTreeSelect,
  goodExport,
  goodList,
  goodRemove,
} from '#/api/output/goodsInfo';

import { useRouter } from 'vue-router';

import { alert, VbenButton } from '@vben/common-ui';
import DeptTree from '#/views/system/user/dept-tree.vue';
import { ref } from 'vue';
import { columns, querySchema } from './data';
import { getVxePopupContainer } from '@vben/utils';
import goodsInfoDrawer from './goodsInfo-drawer.vue';
import { identity } from 'lodash-es';

// 左边部门用
const selectDeptId = ref<string[]>([]);
const formOptions: VbenFormProps = {
  commonConfig: {
    labelWidth: 80,
    componentProps: {
      allowClear: true,
    },
  },
  schema: querySchema(),
  wrapperClass: 'grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4',
  handleReset: async () => {
    selectDeptId.value = [];
    const { formApi, reload } = tableApi;
    await formApi.resetForm();
    const formValues = formApi.form.values;
    formApi.setLatestSubmissionValues(formValues);
    await reload(formValues);
  },
};
const gridOptions: VxeGridProps = {
  checkboxConfig: {
    // 高亮
    highlight: true,
    // 翻页时保留选中状态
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
        // 部门树选择处理
        if (selectDeptId.value.length === 1) {
          formValues.deptId = selectDeptId.value[0];
        } else {
          Reflect.deleteProperty(formValues, 'deptId');
        }

        return await goodList({
          pageNum: page.currentPage,
          pageSize: page.pageSize,
          ...formValues,
        });
      },
    },
  },
  rowConfig: {
    keyField: 'spbm',
  },
  id: 'output-goods-info-index',
};

const [BasicTable, tableApi] = useVbenVxeGrid({
  formOptions,
  gridOptions,
});

const [GoodsInfoDrawer, drawerApi] = useVbenDrawer({
  connectedComponent: goodsInfoDrawer,
});

// 添加这些方法的实现
function handleEdit(record: Good) {
  // 编辑逻辑
  drawerApi.setData({ id: record.spbm });
  drawerApi.open();
}
function handleAdd() {
  let id = selectDeptId.value[0];
  if (!id) {
    message.warning('请在左侧点击选择销售方机构');
    return;
  }
  drawerApi.setData({ deptId: id });
  drawerApi.open();
}
function handleMultiDelete() {
  const rows = tableApi.grid.getCheckboxRecords();
  const ids = rows.map((row: Good) => row.spbm);
  Modal.confirm({
    title: '提示',
    okType: 'danger',
    content: `确认删除选中的${ids.length}条记录吗？`,
    onOk: async () => {
      await goodRemove(ids);
      await tableApi.query();
    },
  });
}
async function handleDelete(row: Good) {
  await goodRemove([row.spbm]);
  await tableApi.query();
}

function handleDownloadExcel() {
  commonDownloadExcel(goodExport, '商品信息', tableApi.formApi.form.values);
}
const router = useRouter();
function handleAssignSaler(record: Good) {
  router.push(`/out/goods-saler/saler/${record.spbm}`);
}
</script>

<template>
  <Page :auto-content-height="true" content-class="flex gap-[8px] w-full">
    <DeptTree
      :api="goodDeptTreeSelect"
      v-model:select-dept-id="selectDeptId"
      class="w-[260px]"
      @reload="() => tableApi.reload()"
      @select="() => tableApi.reload()"
    />
    <BasicTable class="flex-1 overflow-hidden" table-title="商品列表">
      <template #toolbar-tools>
        <Space>
          <a-button
            v-access:code="['output:goodsInfo:export']"
            @click="handleDownloadExcel"
          >
            {{ $t('pages.common.export') }}
          </a-button>
          <a-button
            :disabled="!vxeCheckboxChecked(tableApi)"
            danger
            type="primary"
            v-access:code="['output:goodsInfo:remove']"
            @click="handleMultiDelete"
          >
            {{ $t('pages.common.delete') }}
          </a-button>
          <a-button
            type="primary"
            v-access:code="['output:goodsInfo:add']"
            @click="handleAdd"
          >
            {{ $t('pages.common.add') }}
          </a-button>
        </Space>
      </template>
      <template #action="{ row }">
        <Space>
          <GhostButton
            v-access:code="['output:goodsInfo:edit']"
            @click="handleEdit(row)"
          >
            {{ $t('pages.common.edit') }}
          </GhostButton>
          <Popconfirm
            :get-popup-container="getVxePopupContainer"
            placement="left"
            title="确认删除？"
            @confirm="handleDelete(row)"
          >
            <GhostButton
              danger
              v-access:code="['output:goodsInfo:remove']"
              @click.stop=""
            >
              {{ $t('pages.common.delete') }}
            </GhostButton>
          </Popconfirm>
          <GhostButton
            danger
            v-access:code="['output:goodsInfo:edit']"
            @click.stop="handleAssignSaler(row)"
          >
            {{ $t('output.goodInfo.fpgxf') }}
          </GhostButton>
        </Space>
      </template>
    </BasicTable>
    <GoodsInfoDrawer @reload="tableApi.query()" />
  </Page>
</template>
