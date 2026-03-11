<script setup lang="ts">
import { computed } from 'vue';

import {
  Descriptions,
  Divider,
  Modal,
  Table,
  Tag,
  Timeline,
} from 'ant-design-vue';

const props = defineProps<{
  cellData: any;
  cellId: string;
  visible: boolean;
}>();

const emit = defineEmits<{
  (e: 'update:visible', val: boolean): void;
}>();

const open = computed({
  get: () => props.visible,
  set: (val) => emit('update:visible', val),
});

const cellIdParts = computed(() => {
  const parts = props.cellId.split('#');
  return { colId: parts[parts.length - 1] || '', rowId: parts[0] || '' };
});

const basicInfo = computed(() => {
  if (!props.cellData) return [];
  const d = props.cellData;
  const items: { label: string; value: string }[] = [];
  items.push({ label: '单元格位置', value: props.cellId });
  if (d.row?.rowName) items.push({ label: '行名称', value: d.row.rowName });
  if (d.col?.colName) items.push({ label: '列名称', value: d.col.colName });
  if (d.value !== undefined) items.push({ label: '当前值', value: d.value });
  if (d.realValue !== undefined)
    items.push({ label: '实际值', value: d.realValue });
  return items;
});

const viewMapEntries = computed(() => {
  if (!props.cellData?.viewMap) return [];
  return Object.entries(props.cellData.viewMap).map(([key, value]) => ({
    key,
    value: value as string,
  }));
});

const childDetails = computed(() => {
  if (!props.cellData?.childs) return [];
  return props.cellData.childs.filter(
    (child: any) => child.childs?.length > 0 || child.viewMap || child.formula,
  );
});

// Table columns for child sub-items
const subChildColumns = [
  { dataIndex: 'name', key: 'name', title: '名称' },
  { dataIndex: 'value', key: 'value', title: '值' },
];

function getColorForCls(cls: string) {
  const map: Record<string, string> = {
    blue: 'blue',
    green: 'green',
    red: 'red',
    yellow: 'orange',
  };
  return map[cls] || 'default';
}
</script>

<template>
  <Modal
    v-model:open="open"
    :title="`单元格详细信息 - ${cellId}`"
    :footer="null"
    width="700px"
    :body-style="{ maxHeight: '70vh', overflow: 'auto' }"
  >
    <template v-if="cellData">
      <!-- 基本信息 -->
      <Descriptions
        title="基本信息"
        :column="2"
        size="small"
        bordered
        class="mb-4"
      >
        <Descriptions.Item
          v-for="item in basicInfo"
          :key="item.label"
          :label="item.label"
        >
          {{ item.value }}
        </Descriptions.Item>
      </Descriptions>

      <!-- 校验信息 (viewMap) -->
      <template v-if="viewMapEntries.length > 0">
        <Divider orientation="left" class="!my-3">校验信息</Divider>
        <div class="verify-info-list">
          <div
            v-for="entry in viewMapEntries"
            :key="entry.key"
            class="verify-info-item"
          >
            <Tag :color="getColorForCls(cellData.cls || '')">
              {{ entry.key }}
            </Tag>
            <span class="verify-info-value">{{ entry.value }}</span>
          </div>
        </div>
      </template>

      <!-- 计算详情 (childs) -->
      <template v-if="childDetails.length > 0">
        <Divider orientation="left" class="!my-3">计算详情</Divider>
        <Timeline class="mt-2">
          <Timeline.Item v-for="(child, idx) in childDetails" :key="idx">
            <!-- 公式 -->
            <div v-if="child.formula" class="formula-row">
              <strong>公式：</strong>
              <code class="formula-code">{{ child.formula.content }}</code>
            </div>

            <!-- viewMap -->
            <div v-if="child.viewMap" class="child-view-map">
              <div
                v-for="(val, key) in child.viewMap"
                :key="key"
                class="verify-info-item"
              >
                <span class="verify-info-label">{{ key }}：</span>
                <span class="verify-info-value">{{ val }}</span>
              </div>
            </div>

            <!-- 子项明细 -->
            <Table
              v-if="child.childs && child.childs.length > 0"
              :columns="subChildColumns"
              :data-source="
                child.childs.filter((c: any) => c.name && c.value)
              "
              :pagination="false"
              size="small"
              :row-key="(r: any) => r.name"
              class="mt-2"
            />
          </Timeline.Item>
        </Timeline>
      </template>

      <!-- No extra info -->
      <div
        v-if="viewMapEntries.length === 0 && childDetails.length === 0"
        class="text-center text-gray-400 py-4"
      >
        暂无额外校验详情
      </div>
    </template>
  </Modal>
</template>

<style scoped>
.verify-info-list {
  display: flex;
  flex-direction: column;
  gap: 8px;
  padding: 0 8px;
}

.verify-info-item {
  display: flex;
  align-items: flex-start;
  gap: 8px;
  line-height: 1.6;
}

.verify-info-label {
  font-weight: 500;
  color: #606266;
  white-space: nowrap;
}

.verify-info-value {
  color: #303133;
  word-break: break-all;
}

.formula-row {
  margin-bottom: 8px;
}

.formula-code {
  background: #f5f5f5;
  padding: 2px 8px;
  border-radius: 4px;
  font-size: 13px;
  color: #c41d7f;
}

.child-view-map {
  margin: 4px 0;
  padding-left: 8px;
  border-left: 2px solid #e8e8e8;
}
</style>
