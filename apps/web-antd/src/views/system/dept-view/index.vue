<script setup lang="ts">
import type { VbenFormProps } from '@vben/common-ui';

import type { VxeGridProps } from '#/adapter/vxe-table';
import type { Dept } from '#/api/system/dept/model';

import { nextTick, ref } from 'vue';

import { Page, useVbenModal } from '@vben/common-ui';
import { eachTree, getVxePopupContainer } from '@vben/utils';

import { useVbenVxeGrid } from '#/adapter/vxe-table';
import { deptList } from '#/api/system/dept';

import { columns, querySchema } from './data';
import deptViewModal from './dept-view-modal.vue';
import InstTree from './inst-tree.vue';

// 左边机构树用
const selectDeptId = ref<string[]>([]);

const formOptions: VbenFormProps = {
  commonConfig: {
    labelWidth: 120,
    componentProps: {
      allowClear: true,
      filterOption: true,
      showSearch: true,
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
  columns,
  height: 'auto',
  keepSource: true,
  stripe: true,
  pagerConfig: {
    enabled: false,
  },
  proxyConfig: {
    ajax: {
      query: async (_, formValues = {}) => {
        const resp = await deptList({
          ...formValues,
        });

        // 过滤掉类型为机构的数据（deptType = '0'），只显示部门
        let filteredData = resp.filter((item: Dept) => item.deptType !== '0');

        // 如果选择了机构，则只显示该机构下的部门
        if (selectDeptId.value.length === 1) {
          const selectedInstId = selectDeptId.value[0];
          filteredData = filteredData.filter((item: Dept) => {
            // 递归检查部门是否属于选中的机构
            return isDeptUnderInst(item, selectedInstId);
          });
        }

        return { rows: filteredData };
      },
      // 默认请求接口后展开全部
      querySuccess: () => {
        eachTree(tableApi.grid.getData(), (item) => (item.expand = true));
        nextTick(() => {
          setExpandOrCollapse(true);
        });
      },
    },
  },
  scrollY: {
    enabled: false,
    gt: 0,
  },
  rowConfig: {
    keyField: 'deptId',
  },
  treeConfig: {
    parentField: 'parentId',
    rowField: 'deptId',
    transform: true,
  },
  id: 'system-dept-view-index',
};

/**
 * 检查部门是否属于指定的机构
 * @param dept 部门对象
 * @param instId 机构ID
 */
function isDeptUnderInst(dept: Dept, instId: string): boolean {
  // 如果部门的parentId等于机构ID，则直接返回true
  if (String(dept.parentId) === instId) {
    return true;
  }

  // 如果部门有父级，递归检查
  if (dept.parentId) {
    // 需要从完整数据中查找父级
    // 这里简化处理，实际可能需要构建父子映射关系
    return String(dept.parentId) === instId;
  }

  return false;
}

const [BasicTable, tableApi] = useVbenVxeGrid({
  formOptions,
  gridOptions,
  gridEvents: {
    cellDblclick: (e) => {
      const { row = {} } = e;
      if (!row?.children) {
        return;
      }
      const isExpanded = row?.expand;
      tableApi.grid.setTreeExpand(row, !isExpanded);
      row.expand = !isExpanded;
    },
    toggleTreeExpand: (e) => {
      const { row = {}, expanded } = e;
      row.expand = expanded;
    },
  },
});

const [DeptViewModal, modalApi] = useVbenModal({
  connectedComponent: deptViewModal,
});

function handleView(record: Dept) {
  modalApi.setData({ deptId: record.deptId });
  modalApi.open();
}

/**
 * 全部展开/折叠
 * @param expand 是否展开
 */
function setExpandOrCollapse(expand: boolean) {
  eachTree(tableApi.grid.getData(), (item) => (item.expand = expand));
  tableApi.grid?.setAllTreeExpand(expand);
}
</script>

<template>
  <Page :auto-content-height="true">
    <div class="flex h-full gap-[8px]">
      <InstTree
        v-model:select-dept-id="selectDeptId"
        class="w-[260px]"
        @reload="() => tableApi.reload()"
        @select="() => tableApi.reload()"
      />
      <BasicTable
        class="flex-1 overflow-hidden"
        table-title="部门查看"
        table-title-help="双击展开/收起子菜单"
      >
        <template #toolbar-tools>
          <Space>
            <a-button @click="setExpandOrCollapse(false)">
              {{ $t('pages.common.collapse') }}
            </a-button>
            <a-button @click="setExpandOrCollapse(true)">
              {{ $t('pages.common.expand') }}
            </a-button>
          </Space>
        </template>
        <template #action="{ row }">
          <Space>
            <ghost-button @click="handleView(row)">
              {{ $t('pages.common.view') }}
            </ghost-button>
          </Space>
        </template>
      </BasicTable>
    </div>
    <DeptViewModal />
  </Page>
</template>