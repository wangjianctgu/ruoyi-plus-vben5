<script setup lang="ts">
import { computed } from 'vue';

import {
  ApartmentOutlined,
  BarChartOutlined,
  BlockOutlined,
  DownOutlined,
  FileTextOutlined,
  HistoryOutlined,
  LinkOutlined,
  NodeIndexOutlined,
  OrderedListOutlined,
  SearchOutlined,
} from '@ant-design/icons-vue';
import { Button, Dropdown, Menu, Tag } from 'ant-design-vue';

interface Props {
  formulaTrace: any;
  calcTrace?: any;
  dataModHistory: any;
  summaryTrace?: any;
  indicatorRelations?: any;
  dataAnalysis?: any;
  cellFillInstruction?: any;
  downBankStatus?: any;
  permissions: Record<string, boolean>;
}

const props = defineProps<Props>();

const emit = defineEmits([
  'command',
  'exitFormulaTrace',
  'exitCalcTrace',
  'exitDataModHistory',
  'exitSummaryTrace',
  'exitIndicatorRelations',
  'exitDataAnalysis',
  'exitInstructions',
  'exitDownBankStatus',
]);

const activeModes = computed(() => {
  const modes = [];
  if (props.formulaTrace?.active) {
    modes.push({
      key: 'formulaTrace',
      label: '公式追溯',
      type: 'success',
      action: () => emit('exitFormulaTrace'),
    });
  }
  if (props.calcTrace?.active) {
    modes.push({
      key: 'calcTrace',
      label: '计算追溯',
      type: 'cyan',
      action: () => emit('exitCalcTrace'),
    });
  }
  if (props.dataModHistory?.active) {
    modes.push({
      key: 'dataModHistory',
      label: '修改历史',
      type: 'warning',
      action: () => emit('exitDataModHistory'),
    });
  }
  if (props.summaryTrace?.active) {
    modes.push({
      key: 'summaryTrace',
      label: '汇总追溯',
      type: 'orange',
      action: () => emit('exitSummaryTrace'),
    });
  }
  if (props.indicatorRelations?.active) {
    modes.push({
      key: 'indicatorRelations',
      label: '指标关系',
      type: 'geekblue',
      action: () => emit('exitIndicatorRelations'),
    });
  }
  if (props.dataAnalysis?.active) {
    modes.push({
      key: 'dataAnalysis',
      label: '数据分析',
      type: 'cyan',
      action: () => emit('exitDataAnalysis'),
    });
  }
  if (props.cellFillInstruction?.active) {
    modes.push({
      key: 'instructions',
      label: '填报说明',
      type: 'processing',
      action: () => emit('exitInstructions'),
    });
  }
  if (props.downBankStatus?.active) {
    modes.push({
      key: 'downBankStatus',
      label: '下级机构状态',
      type: 'cyan',
      action: () => emit('exitDownBankStatus'),
    });
  }
  return modes;
});

function handleCommand(key: string) {
  emit('command', key);
}
</script>

<template>
  <Dropdown :trigger="['click']">
    <Button
      class="extended-btn"
      :class="{
        'extended-btn-active': activeModes.length > 0,
        'extended-btn-loading':
          formulaTrace?.loading ||
          calcTrace?.loading ||
          dataModHistory?.loading ||
          summaryTrace?.loading ||
          indicatorRelations?.loading ||
          dataAnalysis?.loading ||
          cellFillInstruction?.loading ||
          downBankStatus?.loading,
      }"
    >
      <span class="btn-content">
        扩展
        <span v-if="activeModes.length > 0" class="mode-badge">{{
          activeModes.length
        }}</span>
      </span>
      <DownOutlined />
    </Button>
    <template #overlay>
      <div
        class="msg-dropdown-content rounded-md border border-gray-100 bg-white shadow-lg dark:border-gray-700 dark:bg-[#1f1f1f]"
      >
        <!-- Active Modes Header -->
        <div
          v-if="activeModes.length > 0"
          class="border-b border-gray-100 bg-gray-50 p-3 dark:border-gray-700 dark:bg-[#2a2a2a]"
        >
          <div class="mb-2 text-xs font-medium text-gray-500">
            当前启用模式:
          </div>
          <div class="flex flex-wrap gap-2">
            <Tag
              v-for="mode in activeModes"
              :key="mode.key"
              :color="mode.type"
              closable
              @close="mode.action"
              class="cursor-pointer transition-opacity hover:opacity-80"
            >
              {{ mode.label }}
            </Tag>
          </div>
        </div>

        <Menu
          @click="(e: any) => handleCommand(e.key as string)"
          class="max-h-[400px] w-64 overflow-y-auto !border-none"
        >
          <!-- 追溯类 -->
          <Menu.Item
            key="formulaTrace"
            :class="{ 'active-item': formulaTrace?.active }"
          >
            <template #icon><SearchOutlined /></template>
            公式追溯
          </Menu.Item>
          <Menu.Item
            key="calcTrace"
            :class="{ 'active-item': calcTrace?.active }"
          >
            <template #icon><NodeIndexOutlined /></template>
            计算追溯
          </Menu.Item>
          <Menu.Item
            key="dataModHistory"
            :class="{ 'active-item': dataModHistory?.active }"
          >
            <template #icon><HistoryOutlined /></template>
            数据修改历史
          </Menu.Item>
          <Menu.Item
            key="summaryTrace"
            :class="{ 'active-item': summaryTrace?.active }"
          >
            <template #icon><OrderedListOutlined /></template>
            汇总追溯
          </Menu.Item>
          <Menu.Item
            key="indicatorRelations"
            :class="{ 'active-item': indicatorRelations?.active }"
          >
            <template #icon><LinkOutlined /></template>
            指标关系
          </Menu.Item>
          <Menu.Item
            key="instructions"
            :class="{ 'active-item': cellFillInstruction?.active }"
          >
            <template #icon><FileTextOutlined /></template>
            填报说明
          </Menu.Item>

          <Menu.Divider />

          <!-- 其他功能 -->
          <Menu.Item key="auditQuery">
            <template #icon><FileTextOutlined /></template>
            审核查询
          </Menu.Item>
          <Menu.Item
            key="dataAnalysis"
            :class="{ 'active-item': dataAnalysis?.active }"
          >
            <template #icon><BarChartOutlined /></template>
            数据分析
          </Menu.Item>
          <Menu.Item key="dependentReports">
            <template #icon><BlockOutlined /></template>
            依赖报表
          </Menu.Item>
          <Menu.Item key="detailTrace">
            <template #icon><OrderedListOutlined /></template>
            明细追溯
          </Menu.Item>

          <Menu.Divider />

          <Menu.Item
            key="downBankStatus"
            :class="{ 'active-item': downBankStatus?.active }"
          >
            <template #icon><ApartmentOutlined /></template>
            下级机构状态
          </Menu.Item>
        </Menu>
      </div>
    </template>
  </Dropdown>
</template>

<style scoped>
.extended-btn {
  display: inline-flex;
  gap: 4px;
  align-items: center;
}

.extended-btn-active {
  color: #1677ff;
  background-color: #e6f4ff;
  border-color: #1677ff;
}

.mode-badge {
  display: inline-block;
  width: 16px;
  height: 16px;
  margin-left: 4px;
  font-size: 10px;
  line-height: 16px;
  color: white;
  text-align: center;
  background-color: #ff4d4f;
  border-radius: 50%;
}

.active-item {
  font-weight: 500;
  color: #1890ff;
  background-color: #e6f7ff;
  border-left: 2px solid #1890ff;
}
</style>
