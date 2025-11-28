<script setup lang="ts">
import type { VbenFormProps } from '@vben/common-ui';

import type { VxeGridProps } from '#/adapter/vxe-table';
import type { SysSubSystem } from '#/api/system/sysSubSystem/model';

import { ref } from 'vue';

import { useVbenModal } from '@vben/common-ui';
import { $t } from '@vben/locales';
import { eachTree, getVxePopupContainer, listToTree } from '@vben/utils';

import { Popconfirm, Space } from 'ant-design-vue';

import { useVbenVxeGrid } from '#/adapter/vxe-table';
import { subSystemList, subSystemRemove } from '#/api/system/sysSubSystem';

import { columns } from './data';
import sysSubSystemModal from './sysSubSystem-modal.vue';

const formOptions: VbenFormProps = {
  commonConfig: {
    labelWidth: 120,
    componentProps: {
      allowClear: true,
    },
  },
  schema: [
    {
      component: 'Input',
      fieldName: 'ssId',
      label: '子系统编码',
    },
    {
      component: 'Input',
      fieldName: 'ssName',
      label: '子系统名称',
    },
  ],
  wrapperClass: 'grid-cols-1 md:grid-cols-2 lg:grid-cols-3',
};

const gridOptions: VxeGridProps = {
  columns,
  height: 'auto',
  keepSource: true,
  pagerConfig: {
    enabled: false,
  },
  proxyConfig: {
    ajax: {
      query: async (_, formValues = {}) => {
        const resp = await subSystemList({
          ...formValues,
        });
        // 手动转为树结构
        const treeData = listToTree(resp, { id: 'subId', pid: 'parentId' });
        // 添加hasChildren字段
        eachTree(treeData, (item) => {
          item.hasChildren = !!(item.children && item.children.length > 0);
        });

        return { rows: treeData };
      },
    },
  },
  rowConfig: {
    keyField: 'subId',
    // 高亮点击行
    isCurrent: true,
  },
  treeConfig: {
    parentField: 'parentId',
    rowField: 'subId',
    // 使用懒加载需要自行构造hasChild字段 不需要自动转换为树结构
    transform: false,
    // 刷新接口后 记录展开行的情况
    reserve: true,
    // 是否存在子节点的字段
    hasChildField: 'hasChildren',
    // 开启展开 懒加载
    lazy: true,
    // 懒加载方法 直接返回children
    loadMethod: ({ row }) => row.children ?? [],
  },
  id: 'system-subsystem-index',
};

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
    // 需要监听使用箭头展开的情况 否则展开/折叠的数据不一致
    toggleTreeExpand: (e) => {
      const { row = {}, expanded } = e;
      row.expand = expanded;
    },
  },
});

const [SysSubSystemModal, modalApi] = useVbenModal({
  connectedComponent: sysSubSystemModal,
});

const sysSubSystemOptions = ref<SysSubSystem[]>([]);
function handleAdd() {
  modalApi.setData({ sysSubSystemOptions: sysSubSystemOptions.value });
  modalApi.open();
}

function handleSubAdd(row: SysSubSystem) {
  const { subId } = row;
  modalApi.setData({
    id: subId,
    update: false,
    sysSubSystemOptions: sysSubSystemOptions.value,
  });
  modalApi.open();
}

async function handleEdit(record: SysSubSystem) {
  modalApi.setData({
    id: record.subId,
    update: true,
    sysSubSystemOptions: sysSubSystemOptions.value,
  });
  modalApi.open();
}

async function handleDelete(row: SysSubSystem) {
  await subSystemRemove([row.subId]);
  await tableApi.query();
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
 * 编辑/添加成功后刷新表格
 */
async function afterEditOrAdd() {
  tableApi.query();
}
</script>

<template>
  <Page>
    <BasicTable table-title="子系统配置">
      <template #toolbar-tools>
        <Space>
          <a-button @click="setExpandOrCollapse(false)">
            {{ $t('pages.common.collapse') }}
          </a-button>
          <a-button @click="setExpandOrCollapse(true)">
            {{ $t('pages.common.expand') }}
          </a-button>
          <a-button type="primary" @click="handleAdd">
            {{ $t('pages.common.add') }}
          </a-button>
        </Space>
      </template>
      <template #action="{ row }">
        <Space>
          <ghost-button @click="handleEdit(row)">
            {{ $t('pages.common.edit') }}
          </ghost-button>
          <ghost-button class="btn-success" @click="handleSubAdd(row)">
            {{ $t('pages.common.add') }}
          </ghost-button>
          <Popconfirm
            :get-popup-container="getVxePopupContainer"
            placement="left"
            :title="`是否确认删除 [${row.ssName}] ?`"
            @confirm="handleDelete(row)"
          >
            <ghost-button danger @click.stop="">
              {{ $t('pages.common.delete') }}
            </ghost-button>
          </Popconfirm>
        </Space>
      </template>
    </BasicTable>

    <SysSubSystemModal @reload="afterEditOrAdd" />
  </Page>
</template>
