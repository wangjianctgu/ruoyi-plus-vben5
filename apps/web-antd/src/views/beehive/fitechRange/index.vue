<script setup lang="ts">
import type { VbenFormProps } from '@vben/common-ui';

import type { VxeGridProps } from '#/adapter/vxe-table';
import type { FitechRange } from '#/api/beehive/fitechRange/model';

import { ref } from 'vue';

import { Page, useVbenDrawer } from '@vben/common-ui';
import { getVxePopupContainer } from '@vben/utils';

import { Card, Modal, Popconfirm, Space, Tree } from 'ant-design-vue';

import { useVbenVxeGrid, vxeCheckboxChecked } from '#/adapter/vxe-table';
import { delFitechRange, listFitechRange } from '#/api/beehive/fitechRange';
import { deptInfo, lpInstList, lpInstTree } from '#/api/system/dept';
import { commonDownloadExcel } from '#/utils/file/download';

import { columns, querySchema } from './data';
import FitechRangeDrawer from './fitech-range-drawer.vue';

// 左侧法人机构
const lpInstOptions = ref<any[]>([]);
const selectedLpInstDeptId = ref<number | undefined>(undefined);
const lpInstTreeData = ref<any[]>([]);
const selectedInstDeptId = ref<number | undefined>(undefined);
const treeLoading = ref(false);

// 表格相关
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
        return await listFitechRange({
          pageNum: page.currentPage,
          pageSize: page.pageSize,
          ...formValues,
        });
      },
    },
  },
  rowConfig: {
    keyField: 'bfrId',
  },
  id: 'beehive-fitech-range-index',
};

const [BasicTable, tableApi] = useVbenVxeGrid({
  formOptions,
  gridOptions,
});

const [FitechRangeDrawerInstance, drawerApi] = useVbenDrawer({
  connectedComponent: FitechRangeDrawer,
});

// 初始化法人机构列表
async function initLpInstList() {
  try {
    const data = await lpInstList();
    console.log('Debug lpInstList response:', data);
    // If the data is wrapped in an object with a 'data' array, handle it
    const options = Array.isArray(data) ? data : (data as any)?.data || [];
    lpInstOptions.value = options;
    if (options.length > 0 && !selectedLpInstDeptId.value) {
      selectedLpInstDeptId.value = options[0].deptId;
      loadLpInstTree();
    }
  } catch (error) {
    console.error('获取法人机构列表失败', error);
  }
}

// 加载法人机构树
async function loadLpInstTree() {
  if (!selectedLpInstDeptId.value) {
    lpInstTreeData.value = [];
    return;
  }
  treeLoading.value = true;
  try {
    const data = await lpInstTree({ deptId: selectedLpInstDeptId.value });
    console.log('Debug tree response:', data);
    lpInstTreeData.value = Array.isArray(data)
      ? data
      : (data as any)?.data || [];
  } catch (error) {
    console.error('获取法人机构树失败', error);
  } finally {
    treeLoading.value = false;
  }
}

// 法人机构选择变化
function handleLpInstChange(value: number) {
  selectedLpInstDeptId.value = value;
  selectedInstDeptId.value = undefined;
  loadLpInstTree();
}

// 树节点选择
async function handleTreeSelect(selectedKeys: any[]) {
  if (selectedKeys.length === 0) return;
  const deptId = selectedKeys[0];
  selectedInstDeptId.value = deptId;

  try {
    // 使用 deptInfo 替代已取消的 getInstDeptExt 接口
    const dept = await deptInfo(deptId);
    const formApi = tableApi.formApi;

    // 判断是否是法人机构
    if (dept.instProperty?.includes('0')) {
      formApi.setValues({ legalInstNo: dept.deptNo, instNo: undefined });
    } else {
      formApi.setValues({ instNo: dept.deptNo, legalInstNo: undefined });
    }
    tableApi.reload();
  } catch (error) {
    console.error('获取机构信息失败', error);
  }
}

// 新增
async function handleAdd() {
  if (!selectedLpInstDeptId.value) {
    Modal.warning({ title: '提示', content: '请选择法人机构' });
    return;
  }
  if (!selectedInstDeptId.value) {
    Modal.warning({ title: '提示', content: '请选择下属机构' });
    return;
  }

  try {
    // 获取法人机构信息
    const lpInstInfo = await deptInfo(selectedLpInstDeptId.value);
    const instInfo = await deptInfo(selectedInstDeptId.value);

    drawerApi.setData({
      legalInstNo: lpInstInfo.deptNo,
      legalInstName: lpInstInfo.deptName,
      legalPersonCode: lpInstInfo.legalPersonCode || '',
      instNo: instInfo.deptNo,
      instName: instInfo.deptName,
    });
    drawerApi.open();
  } catch (error) {
    console.error('获取机构信息失败', error);
  }
}

// 编辑
async function handleEdit(record: FitechRange.RangeRecord) {
  drawerApi.setData({ id: record.bfrId });
  drawerApi.open();
}

// 删除
async function handleDelete(row: FitechRange.RangeRecord) {
  await delFitechRange(String(row.bfrId));
  await tableApi.query();
}

// 批量删除
function handleMultiDelete() {
  const rows = tableApi.grid.getCheckboxRecords();
  const ids = rows.map((row: FitechRange.RangeRecord) => String(row.bfrId));
  Modal.confirm({
    title: '提示',
    okType: 'danger',
    content: `确认删除选中的${ids.length}条记录吗？`,
    onOk: async () => {
      await delFitechRange(ids);
      await tableApi.query();
    },
  });
}

// 导出
function handleDownloadExcel() {
  commonDownloadExcel(
    async (params) => {
      const { exportFitechRange } = await import('#/api/beehive/fitechRange');
      return exportFitechRange(params);
    },
    '口径信息配置',
    tableApi.formApi.form.values,
  );
}

// 初始化
initLpInstList();
</script>

<template>
  <Page :auto-content-height="true" content-class="flex gap-[8px] w-full">
    <!-- 左侧法人机构树 -->
    <Card class="w-[280px] flex-shrink-0 overflow-auto" title="法人机构">
      <template #extra>
        <a-select
          v-model:value="selectedLpInstDeptId"
          :options="
            lpInstOptions.map((item) => ({
              label: `${item.deptName}(${item.deptNo})`,
              value: item.deptId,
            }))
          "
          class="w-[180px]"
          placeholder="请选择法人机构"
          allow-clear
          show-search
          :filter-option="
            (input: string, option: any) =>
              option.label.toLowerCase().includes(input.toLowerCase())
          "
          @change="handleLpInstChange"
        />
      </template>
      <Tree
        v-if="lpInstTreeData.length > 0"
        :tree-data="lpInstTreeData"
        :field-names="{ title: 'label', key: 'id', children: 'children' }"
        default-expand-all
        :loading="treeLoading"
        @select="handleTreeSelect"
      />
      <div v-else class="text-center text-gray-400">请选择法人机构</div>
    </Card>

    <!-- 右侧表格 -->
    <BasicTable class="flex-1 overflow-hidden" table-title="口径信息配置">
      <template #toolbar-tools>
        <Space>
          <a-button
            v-access:code="['beehive:fitechRange:export']"
            @click="handleDownloadExcel"
          >
            导出
          </a-button>
          <a-button
            :disabled="!vxeCheckboxChecked(tableApi)"
            danger
            type="primary"
            v-access:code="['beehive:fitechRange:remove']"
            @click="handleMultiDelete"
          >
            删除
          </a-button>
          <a-button
            type="primary"
            v-access:code="['beehive:fitechRange:add']"
            @click="handleAdd"
          >
            新增
          </a-button>
        </Space>
      </template>
      <template #action="{ row }">
        <Space>
          <GhostButton
            v-access:code="['beehive:fitechRange:edit']"
            @click="handleEdit(row)"
          >
            修改
          </GhostButton>
          <Popconfirm
            :get-popup-container="getVxePopupContainer"
            placement="left"
            title="确认删除？"
            @confirm="handleDelete(row)"
          >
            <GhostButton
              danger
              v-access:code="['beehive:fitechRange:remove']"
              @click.stop=""
            >
              删除
            </GhostButton>
          </Popconfirm>
        </Space>
      </template>
    </BasicTable>
    <FitechRangeDrawerInstance @reload="tableApi.query()" />
  </Page>
</template>
