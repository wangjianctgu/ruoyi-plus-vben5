<script setup lang="ts">
import type { SummaryRela } from '#/api/system/summaryRela/model';
import type { SubSystem, SummaryType } from '#/api/system/summaryType/model';

import { computed, onMounted, ref, watch } from 'vue';

import { Page, useVbenDrawer } from '@vben/common-ui';

import {
  Card,
  Empty,
  Input,
  message,
  Modal,
  Select,
  Tree,
} from 'ant-design-vue';

import {
  summaryRelaDeptTree,
  summaryRelaListByTypeId,
  summaryRelaRemove,
} from '#/api/system/summaryRela';
import {
  listSubSystem,
  summaryTypeList,
  summaryTypeRemove,
} from '#/api/system/summaryType';

import SummaryRelaDrawer from './summary-rela-drawer.vue';
import SummaryTypeDrawer from './summary-type-drawer.vue';

// ============ 汇总类型管理 ============
const typeSearchValue = ref('');
const typeList = ref<SummaryType[]>([]);
const currentType = ref<SummaryType>({} as SummaryType);
const subSystemList = ref<SubSystem[]>([]);
const queryParams = ref({
  pageNum: 1,
  pageSize: 100,
  summaryTypeId: undefined as string | undefined,
  summaryTypeName: undefined as string | undefined,
  ssId: undefined as string | undefined,
});

// ============ 汇总关系管理 ============
const relaList = ref<SummaryRela[]>([]);
const relaTreeData = ref<any[]>([]);
const deptOptions = ref<any[]>([]);
const deptIdToNoMap = ref<Record<string, string>>({});
const deptNoToIdMap = ref<Record<string, string>>({});

// ============ Drawers ============
const [TypeDrawer, typeDrawerApi] = useVbenDrawer({
  connectedComponent: SummaryTypeDrawer,
});

const [RelaDrawer, relaDrawerApi] = useVbenDrawer({
  connectedComponent: SummaryRelaDrawer,
});

// ============ 计算属性 ============
const filteredTypeList = computed(() => {
  if (!typeSearchValue.value) {
    return typeList.value;
  }
  return typeList.value.filter((item) =>
    item.summaryTypeName.includes(typeSearchValue.value),
  );
});

// ============ 监听 ============
watch(
  () => currentType.value.summaryTypeId,
  (newVal) => {
    if (newVal) {
      getRelaList(newVal);
    }
  },
);

// ============ 初始化 ============
onMounted(() => {
  getTypeList();
  getDeptOptions();
  getSubSystemList();
});

// ============ 汇总类型方法 ============
async function getTypeList() {
  try {
    const response = await summaryTypeList(queryParams.value);
    typeList.value = response.rows || [];
  } catch (error) {
    console.error('获取汇总类型列表失败:', error);
  }
}

async function getSubSystemList() {
  try {
    subSystemList.value = await listSubSystem();
  } catch (error) {
    console.error('获取子系统列表失败:', error);
  }
}

function handleTypeQuery() {
  getTypeList();
}

function handleAddType() {
  typeDrawerApi.setData({});
  typeDrawerApi.open();
}

function handleUpdateType(record: SummaryType) {
  typeDrawerApi.setData({ summaryTypeId: record.summaryTypeId });
  typeDrawerApi.open();
}

function handleDeleteType(record: SummaryType) {
  Modal.confirm({
    title: '提示',
    content: `是否确认删除汇总类型编码为"${record.summaryTypeId}"的数据项？`,
    okType: 'danger',
    onOk: async () => {
      try {
        await summaryTypeRemove(record.summaryTypeId);
        message.success('删除成功');
        await getTypeList();
        // 如果删除的是当前选中的类型，清空当前类型
        if (currentType.value.summaryTypeId === record.summaryTypeId) {
          currentType.value = {} as SummaryType;
          relaTreeData.value = [];
        }
      } catch (error) {
        console.error('删除失败:', error);
      }
    },
  });
}

function handleTypeSelect(record: SummaryType) {
  currentType.value = record;
}

// ============ 汇总关系方法 ============
async function getRelaList(summaryTypeId: string) {
  try {
    const response = await summaryRelaListByTypeId(summaryTypeId);
    relaList.value = response || [];
    buildRelaTreeData();
  } catch (error) {
    console.error('获取汇总关系列表失败:', error);
  }
}

async function getDeptOptions() {
  try {
    const response = await summaryRelaDeptTree();
    deptOptions.value = buildDeptTree(response || []);
    buildDeptMappings(deptOptions.value);
  } catch (error) {
    console.error('获取部门树失败:', error);
  }
}

function buildDeptTree(data: any[]): any[] {
  const map = new Map();
  const result: any[] = [];

  data.forEach((item) => {
    map.set(item.deptId, { ...item, children: [] });
  });

  data.forEach((item) => {
    const node = map.get(item.deptId);
    if (item.parentId && map.has(item.parentId)) {
      map.get(item.parentId).children.push(node);
    } else {
      result.push(node);
    }
  });

  return result;
}

function buildDeptMappings(deptList: any[]) {
  const buildMap = (list: any[]) => {
    list.forEach((dept) => {
      deptIdToNoMap.value[dept.deptId] = dept.deptNo;
      deptNoToIdMap.value[dept.deptNo] = dept.deptId;
      if (dept.children && dept.children.length > 0) {
        buildMap(dept.children);
      }
    });
  };
  buildMap(deptList);
}

function buildRelaTreeData() {
  if (!relaList.value || relaList.value.length === 0) {
    relaTreeData.value = [];
    return;
  }

  const instMap = new Map();

  // 首先收集所有的上级机构
  relaList.value.forEach((item) => {
    if (!instMap.has(item.superiorInstId)) {
      instMap.set(item.superiorInstId, {
        id: item.superiorInstId,
        instId: item.superiorInstId,
        instName: item.superiorInstName,
        children: [],
        relationType: false,
      });
    }
  });

  // 然后添加所有下级机构作为子节点
  relaList.value.forEach((item) => {
    const parentNode = instMap.get(item.superiorInstId);

    let childNode;
    if (instMap.has(item.subordinateInstId)) {
      childNode = instMap.get(item.subordinateInstId);
      childNode.relationType = true;
      childNode.calcFlag = item.calcFlag;
      childNode.operatorFlag = item.operatorFlag;
      childNode.relation = item;
    } else {
      childNode = {
        id: item.subordinateInstId,
        instId: item.subordinateInstId,
        instName: item.subordinateInstName,
        children: [],
        relationType: true,
        calcFlag: item.calcFlag,
        operatorFlag: item.operatorFlag,
        relation: item,
      };
      instMap.set(item.subordinateInstId, childNode);
    }

    // 将下级机构添加为上级机构的子节点
    if (
      parentNode &&
      !parentNode.children.some((child: any) => child.id === childNode.id)
    ) {
      parentNode.children.push(childNode);
    }
  });

  // 找出根节点
  const childIds = new Set();
  relaList.value.forEach((item) => {
    childIds.add(item.subordinateInstId);
  });

  relaTreeData.value = [...instMap.values()].filter(
    (node: any) => !childIds.has(node.id),
  );
}

function handleAddRela() {
  if (!currentType.value.summaryTypeId) {
    message.warning('请先选择汇总类型');
    return;
  }
  relaDrawerApi.setData({
    summaryTypeId: currentType.value.summaryTypeId,
    deptOptions: deptOptions.value,
    deptIdToNoMap: deptIdToNoMap.value,
    deptNoToIdMap: deptNoToIdMap.value,
  });
  relaDrawerApi.open();
}

function handleAddChildRela(data: any) {
  relaDrawerApi.setData({
    summaryTypeId: currentType.value.summaryTypeId,
    superiorInstId: data.instId,
    deptOptions: deptOptions.value,
    deptIdToNoMap: deptIdToNoMap.value,
    deptNoToIdMap: deptNoToIdMap.value,
  });
  relaDrawerApi.open();
}

function handleViewRela(relation: SummaryRela) {
  relaDrawerApi.setData({
    summaryTypeId: relation.summaryTypeId,
    superiorInstId: relation.superiorInstId,
    subordinateInstId: relation.subordinateInstId,
    readonly: true,
    deptOptions: deptOptions.value,
    deptIdToNoMap: deptIdToNoMap.value,
    deptNoToIdMap: deptNoToIdMap.value,
  });
  relaDrawerApi.open();
}

function handleDeleteRela(relation: SummaryRela) {
  Modal.confirm({
    title: '提示',
    content: '是否确认删除该汇总关系？',
    okType: 'danger',
    onOk: async () => {
      try {
        await summaryRelaRemove(
          relation.summaryTypeId,
          relation.superiorInstId,
          relation.subordinateInstId,
        );
        message.success('删除成功');
        await getRelaList(currentType.value.summaryTypeId);
      } catch (error) {
        console.error('删除失败:', error);
      }
    },
  });
}

function handleReloadTypes() {
  getTypeList();
}

function handleReloadRelas() {
  if (currentType.value.summaryTypeId) {
    getRelaList(currentType.value.summaryTypeId);
  }
}
</script>

<template>
  <Page :auto-content-height="true" content-class="flex gap-[16px] w-full p-4">
    <!-- 左侧汇总类型面板 -->
    <Card class="w-[400px] flex-shrink-0" title="汇总类型管理">
      <template #extra>
        <a-button
          v-access:code="['system:summaryType:add']"
          size="small"
          type="primary"
          @click="handleAddType"
        >
          <template #icon>
            <icon-ant-design:plus-outlined />
          </template>
          新增类型
        </a-button>
      </template>

      <!-- 搜索区域 -->
      <div class="mb-4 space-y-3">
        <Input
          v-model:value="typeSearchValue"
          allow-clear
          placeholder="请输入汇总类型名称"
        >
          <template #prefix>
            <icon-ant-design:search-outlined />
          </template>
        </Input>

        <Select
          v-model:value="queryParams.ssId"
          allow-clear
          class="w-full"
          placeholder="请选择子系统"
          show-search
        >
          <Select.Option
            v-for="item in subSystemList"
            :key="item.ssId"
            :label="item.ssName"
            :value="item.ssId"
          />
        </Select>

        <a-button block type="primary" @click="handleTypeQuery">
          <template #icon>
            <icon-ant-design:search-outlined />
          </template>
          搜索
        </a-button>
      </div>

      <!-- 类型列表 -->
      <div class="type-list-container">
        <div
          v-for="item in filteredTypeList"
          :key="item.summaryTypeId"
          class="type-item"
          :class="[
            currentType.summaryTypeId === item.summaryTypeId && 'active',
          ]"
          @click="handleTypeSelect(item)"
        >
          <div class="type-content">
            <icon-ant-design:file-text-outlined class="type-icon" />
            <div class="type-info">
              <div class="type-name">{{ item.summaryTypeName }}</div>
              <div class="type-id">{{ item.summaryTypeId }}</div>
            </div>
          </div>
          <div class="type-actions">
            <a-space :size="4">
              <a-button
                v-access:code="['system:summaryType:edit']"
                size="small"
                @click.stop="handleUpdateType(item)"
              >
                编辑
              </a-button>
              <a-button
                v-access:code="['system:summaryType:remove']"
                danger
                size="small"
                @click.stop="handleDeleteType(item)"
              >
                删除
              </a-button>
            </a-space>
          </div>
        </div>
        <Empty v-if="filteredTypeList.length === 0" description="暂无数据" />
      </div>
    </Card>

    <!-- 右侧汇总关系面板 -->
    <Card class="flex-1 overflow-hidden" title="汇总关系管理">
      <template #extra>
        <a-space>
          <span v-if="currentType.summaryTypeName" class="text-sm">
            当前类型:
            <a-tag color="blue" class="ml-2">
              {{ currentType.summaryTypeName }} ({{
                currentType.summaryTypeId
              }})
            </a-tag>
          </span>
          <span v-else class="text-sm text-gray-500">请在左侧选择汇总类型</span>
          <a-button
            v-access:code="['system:summaryRela:add']"
            :disabled="!currentType.summaryTypeId"
            size="small"
            type="primary"
            @click="handleAddRela"
          >
            <template #icon>
              <icon-ant-design:plus-outlined />
            </template>
            新增关系
          </a-button>
        </a-space>
      </template>

      <!-- 关系树形结构 -->
      <div v-if="relaTreeData.length > 0" class="rela-tree-container">
        <Tree
          :tree-data="relaTreeData"
          :field-names="{ key: 'id', title: 'instName' }"
          default-expand-all
        >
          <template
            #title="{
              instId,
              instName,
              relationType,
              calcFlag,
              operatorFlag,
              relation,
            }"
          >
            <div class="custom-tree-node">
              <div class="inst-info">
                <icon-ant-design:bank-outlined class="mr-2 text-blue-500" />
                <span class="inst-id">[{{ instId }}]</span>
                <span class="inst-name">{{ instName }}</span>
                <a-space v-if="relationType" :size="4" class="ml-3">
                  <a-tag
                    :color="operatorFlag === '+' ? 'success' : 'warning'"
                    size="small"
                  >
                    {{ operatorFlag === '+' ? '加法' : '减法' }}
                  </a-tag>
                  <a-tag
                    :color="calcFlag === 'Y' ? 'processing' : 'default'"
                    size="small"
                  >
                    {{ calcFlag === 'Y' ? '参与计算' : '不参与计算' }}
                  </a-tag>
                </a-space>
              </div>
              <div class="node-actions">
                <a-space :size="4">
                  <a-button
                    v-access:code="['system:summaryRela:add']"
                    size="small"
                    @click.stop="handleAddChildRela({ instId, instName })"
                  >
                    添加
                  </a-button>
                  <template v-if="relationType">
                    <a-button
                      v-access:code="['system:summaryRela:query']"
                      size="small"
                      @click.stop="handleViewRela(relation)"
                    >
                      查看
                    </a-button>
                    <a-button
                      v-access:code="['system:summaryRela:remove']"
                      danger
                      size="small"
                      @click.stop="handleDeleteRela(relation)"
                    >
                      删除
                    </a-button>
                  </template>
                </a-space>
              </div>
            </div>
          </template>
        </Tree>
      </div>

      <!-- 无数据提示 -->
      <div v-else class="empty-block">
        <Empty description="暂无汇总关系数据">
          <template #description>
            <div class="text-gray-500">
              请先在左侧选择汇总类型，然后点击"新增关系"按钮添加汇总关系
            </div>
          </template>
        </Empty>
      </div>
    </Card>

    <!-- 汇总类型抽屉 -->
    <TypeDrawer @reload="handleReloadTypes" />

    <!-- 汇总关系抽屉 -->
    <RelaDrawer @reload="handleReloadRelas" />
  </Page>
</template>

<style scoped>
.type-list-container {
  max-height: calc(100vh - 400px);
  overflow-y: auto;
}

.type-item {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 12px;
  margin-bottom: 8px;
  cursor: pointer;
  background: var(--ant-color-bg-container);
  border: 1px solid var(--ant-color-border);
  border-radius: 8px;
  transition: all 0.3s ease;
}

.type-item:hover {
  background-color: var(--ant-color-primary-bg-hover);
  border-color: var(--ant-color-primary);
  box-shadow: 0 2px 8px rgb(0 0 0 / 8%);
  transform: translateX(4px);
}

.type-item.active {
  background-color: var(--ant-color-primary-bg);
  border-color: var(--ant-color-primary);
  box-shadow: 0 2px 12px rgb(24 144 255 / 20%);
}

.type-content {
  display: flex;
  flex: 1;
  gap: 12px;
  align-items: center;
  min-width: 0;
}

.type-icon {
  flex-shrink: 0;
  font-size: 18px;
  color: var(--ant-color-primary);
}

.type-info {
  flex: 1;
  min-width: 0;
}

.type-name {
  overflow: hidden;
  text-overflow: ellipsis;
  font-size: 14px;
  font-weight: 500;
  color: var(--ant-color-text);
  white-space: nowrap;
}

.type-id {
  margin-top: 2px;
  font-size: 12px;
  color: var(--ant-color-text-secondary);
}

.type-actions {
  flex-shrink: 0;
  opacity: 0;
  transition: opacity 0.2s;
}

.type-item:hover .type-actions {
  opacity: 1;
}

.rela-tree-container {
  max-height: calc(100vh - 320px);
  padding: 8px 0;
  overflow-y: auto;
}

.custom-tree-node {
  display: flex;
  align-items: center;
  justify-content: space-between;
  width: 100%;
  min-height: 32px;
  padding: 4px 8px 4px 0;
}

.inst-info {
  display: flex;
  flex: 1;
  align-items: center;
  min-width: 0;
}

.inst-id {
  flex-shrink: 0;
  margin-right: 8px;
  font-family: Consolas, Monaco, monospace;
  font-size: 13px;
  color: var(--ant-color-text-secondary);
}

.inst-name {
  flex-shrink: 0;
  font-size: 14px;
  font-weight: 500;
  color: var(--ant-color-text);
}

.node-actions {
  flex-shrink: 0;
  margin-left: 12px;
  opacity: 0;
  transition: opacity 0.2s;
}

:deep(.ant-tree-treenode:hover) .node-actions {
  opacity: 1;
}

.empty-block {
  display: flex;
  align-items: center;
  justify-content: center;
  min-height: 400px;
}

/* 滚动条样式 */
.type-list-container::-webkit-scrollbar,
.rela-tree-container::-webkit-scrollbar {
  width: 6px;
}

.type-list-container::-webkit-scrollbar-thumb,
.rela-tree-container::-webkit-scrollbar-thumb {
  background-color: var(--ant-color-border);
  border-radius: 3px;
}

.type-list-container::-webkit-scrollbar-thumb:hover,
.rela-tree-container::-webkit-scrollbar-thumb:hover {
  background-color: var(--ant-color-text-secondary);
}

/* 树节点悬停效果 */
:deep(.ant-tree-treenode) {
  transition: background-color 0.2s;
}

:deep(.ant-tree-treenode:hover) {
  background-color: var(--ant-color-fill-quaternary);
}
</style>
