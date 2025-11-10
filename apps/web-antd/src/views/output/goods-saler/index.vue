<script setup lang="ts">
import type { VbenFormProps } from '@vben/common-ui';
import { useTabs } from '@vben/hooks';

import type { VxeGridProps } from '#/adapter/vxe-table';

import { nextTick, onMounted } from 'vue';

import { Page } from '@vben/common-ui';
import { eachTree } from '@vben/utils';

import { Space } from 'ant-design-vue';

import { useVbenVxeGrid } from '#/adapter/vxe-table';
import { salerList } from '#/api/output/saler';
import { useRoute, useRouter } from 'vue-router';
import { columns, querySchema } from './data';
import {
  goodsInfoAuthDept,
  insertAuthDept,
  goodInfo,
} from '#/api/output/goodsInfo';
import { useVbenForm } from '#/adapter/form';
import { formSchema } from './data';

const { closeCurrentTab } = useTabs();

const route = useRoute();
const router = useRouter();
const spbm = route.params.spbm as string;

const [BasicForm, formApi] = useVbenForm({
  commonConfig: {
    componentProps: {
      class: 'w-full',
    },
    formItemClass: 'col-span-1',
  },
  layout: 'vertical',
  schema: formSchema(),
  showDefaultActions: false,
  wrapperClass: 'grid-cols-2 gap-x-4',
});

const gridOptions: VxeGridProps = {
  columns,
  height: 'auto',
  keepSource: true,
  stripe: true, // 设置斑马纹 by vijay
  pagerConfig: {
    enabled: false,
  },
  proxyConfig: {
    ajax: {
      query: async (_, formValues = {}) => {
        const resp = await salerList({
          ...formValues,
        });
        return { rows: resp };
      },
      // 默认请求接口后展开全部 不需要可以删除这段
      querySuccess: () => {
        // 默认展开 需要加上标记
        eachTree(tableApi.grid.getData(), (item) => (item.expand = true));
        nextTick(() => {
          setExpandOrCollapse(true);
          // 页面加载完成后，设置默认选中项
          setDefaultChecked();
        });
      },
    },
  },
  checkboxConfig: {
    // 高亮
    highlight: true,
    // 翻页时保留选中状态
    reserve: true,
    trigger: 'cell',
    // 严格模式，使父子节点不联动
    checkStrictly: true,
  },
  /**
   * 虚拟滚动  默认关闭
   */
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
  id: 'output-saler-index',
};

const [BasicTable, tableApi] = useVbenVxeGrid({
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
    // 需要监听使用箭头展开的情况 否则展开/折叠的数据不一致
    toggleTreeExpand: (e) => {
      const { row = {}, expanded } = e;
      row.expand = expanded;
    },
  },
});

/**
 * 设置默认选中项
 */
async function setDefaultChecked() {
  try {
    // 调用接口获取默认选中数据
    const response: any = await goodsInfoAuthDept(spbm);

    // 获取 allDeptList 数据
    const allDeptList = response?.allDeptList || [];

    // 获取flag为true的数据 (注意: flag是布尔值，不是字符串)
    const checkedDepts = allDeptList.filter((item: any) => item.flag === true);

    // 提取所有 deptId
    const deptIds = checkedDepts.map((item: any) => item.deptId);

    // 获取表格所有数据
    const tableData = tableApi.grid.getData();

    // 查找并选中对应的行
    tableData.forEach((row: any) => {
      if (deptIds.includes(row.deptId)) {
        tableApi.grid.setCheckboxRow(row, true);
      }
    });
  } catch (error) {
    console.error('设置默认选中项失败:', error);
  }
}

/**
 * 全部展开/折叠
 * @param expand 是否展开
 */
function setExpandOrCollapse(expand: boolean) {
  eachTree(tableApi.grid.getData(), (item) => (item.expand = expand));
  tableApi.grid?.setAllTreeExpand(expand);
}

/**
 * 提交选中的机构
 */
async function handleSubmit() {
  try {
    // 获取选中的行
    const selectedRows = tableApi.grid.getCheckboxRecords();

    // 提取选中行的 deptId
    const deptIds = selectedRows.map((row: any) => row.deptId);

    // 构造提交数据
    const submitData = {
      spbm: spbm,
      deptIds: deptIds,
    };

    // 调用接口提交数据
    await insertAuthDept(submitData);

    // 返回上一页或指定页面
    handleReturn();
  } catch (error) {
    console.error('提交失败:', error);
  }
}

/**
 * 返回上一页
 */
async function handleReturn() {
  await closeCurrentTab();
  router.push({
    path: '/out/goodsInfo',
  });
}

// 页面加载时调用
onMounted(() => {
  // 获取商品信息并设置到表单中
  goodInfo(spbm)
    .then((response) => {
      const goodsInfo = response as any;
      formApi.setValues({
        spbm: goodsInfo.spbm,
        xmmc: goodsInfo.xmmc,
      });
    })
    .catch((error) => {
      console.error('获取商品信息失败:', error);
    });
});
</script>

<template>
  <Page :auto-content-height="true">
    <div
      style="
        padding: 9px;
        font-family: var(--vxe-ui-font-family);
        background-color: #fff;
      "
    >
      <span
        style=" padding-left: 0.25rem;font-size: 1rem"
        >商品基本信息</span
      >
      <div style=" padding: 20px;background-color: #fff">
        <BasicForm class="basic-form" />
      </div>
    </div>

    <BasicTable
      class="basic-table"
      table-title="销方机构列表"
      table-title-help="双击展开/收起子菜单"
    >
      <template #toolbar-tools>
        <Space class="toolbar-space">
          <a-button @click="setExpandOrCollapse(false)">
            {{ $t('pages.common.collapse') }}
          </a-button>
          <a-button @click="setExpandOrCollapse(true)">
            {{ $t('pages.common.expand') }}
          </a-button>
        </Space>
      </template>
    </BasicTable>

    <!-- 居中浮于屏幕下方的按钮区域 -->
    <div class="button-container">
      <div class="button-group">
        <a-button type="primary" @click="handleSubmit"> 确认 </a-button>
        <a-button @click="handleReturn"> 返回 </a-button>
      </div>
    </div>
  </Page>
</template>

<style scoped>
.basic-form {
  width: 80%;
}

.basic-table {
  margin-top: 1rem;
}

.toolbar-space {
  display: flex;
  gap: 0.5rem;
}

.button-container {
  position: fixed;
  right: 0;
  bottom: 44px;
  left: 0;

  /* background-color: #fff; */

  /* box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.1), 0 2px 4px -1px rgba(0, 0, 0, 0.06); */
  z-index: 10;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 1rem;
}

.button-group {
  display: flex;
  gap: 1rem;
}

.w-full {
  width: 100%;
}

.mt-4 {
  margin-top: 1rem;
}

.col-span-1 {
  grid-column: span 1 / span 1;
}

.grid-cols-2 {
  grid-template-columns: repeat(2, minmax(0, 1fr));
}

.gap-x-4 {
  column-gap: 1rem;
}
</style>
