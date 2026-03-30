<script setup lang="ts">
import { computed } from 'vue';

import {
  Descriptions,
  Divider,
  Empty,
  Modal,
  Spin,
  Table,
  Tag,
  Timeline,
} from 'ant-design-vue';

import { decodeHtmlEntities } from '#/utils/html';

const props = defineProps<{
  cellData: any;
  cellId: string;
  loading: boolean;
  visible: boolean;
}>();

const emit = defineEmits<{
  (e: 'update:visible', val: boolean): void;
}>();

interface DisplayItem {
  emphasize?: boolean;
  label: string;
  value: string;
}

interface ViewMapEntry {
  key: string;
  value: string;
}

interface NestedTraceChild {
  cellId: string;
  key: string;
  name: string;
  value: string;
}

interface TraceDetail {
  cellId: string;
  colName: string;
  formulaContent: string;
  formulaDesc: string;
  key: string;
  nestedChildren: NestedTraceChild[];
  realColNum: string;
  realRowNum: string;
  rowName: string;
  title: string;
  value: string;
  viewMapEntries: ViewMapEntry[];
}

const subChildColumns = [
  { dataIndex: 'name', key: 'name', title: '引用项' },
  { dataIndex: 'value', key: 'value', title: '展示值', width: 140 },
];

const open = computed({
  get: () => props.visible,
  set: (val) => emit('update:visible', val),
});

function hasDisplayValue(value: unknown) {
  return value !== undefined && value !== null && value !== '';
}

function formatDisplayValue(value: unknown, fallback = '-') {
  if (!hasDisplayValue(value)) {
    return fallback;
  }
  const normalized = decodeHtmlEntities(value).trim();
  return normalized || fallback;
}

function buildCellId(data: any) {
  const rowId = formatDisplayValue(
    data?.row?.rowId ?? data?.formula?.rowId,
    '',
  );
  const colId = formatDisplayValue(
    data?.col?.colId ?? data?.formula?.colId,
    '',
  );
  return rowId && colId ? `${rowId}#${colId}` : rowId || colId || '-';
}

function buildDisplayName(data: any) {
  if (hasDisplayValue(data?.name)) {
    return formatDisplayValue(data.name);
  }
  const rowName = formatDisplayValue(data?.row?.rowName, '');
  const colName = formatDisplayValue(data?.col?.colName, '');
  if (rowName && colName) {
    return `${rowName}.${colName}`;
  }
  return rowName || colName || '-';
}

function toViewMapEntries(viewMap: Record<string, unknown> | undefined) {
  if (!viewMap || typeof viewMap !== 'object') {
    return [] as ViewMapEntry[];
  }
  return Object.entries(viewMap).map(([key, value]) => ({
    key,
    value: formatDisplayValue(value),
  }));
}

function mapNestedChildren(children: any[] | undefined) {
  if (!Array.isArray(children)) {
    return [] as NestedTraceChild[];
  }
  return children.map((child: any, index: number) => ({
    cellId: buildCellId(child),
    key: `${buildCellId(child)}__${index}`,
    name: buildDisplayName(child),
    value: formatDisplayValue(child?.value),
  }));
}

const summaryItems = computed<DisplayItem[]>(() => {
  if (!props.cellData) {
    return [];
  }
  const d = props.cellData;
  return [
    { label: '单元格位置', value: props.cellId },
    { label: '单元格名称', value: buildDisplayName(d) },
    { label: '报表', value: formatDisplayValue(d.reportId) },
    {
      label: '机构 / 日期',
      value: `${formatDisplayValue(d.bankId)} / ${formatDisplayValue(d.dataDate)}`,
    },
  ];
});

const contextItems = computed<DisplayItem[]>(() => {
  if (!props.cellData) {
    return [];
  }

  const d = props.cellData;
  const items: DisplayItem[] = [];

  const appendItem = (label: string, value: unknown) => {
    if (hasDisplayValue(value)) {
      items.push({ label, value: formatDisplayValue(value) });
    }
  };

  appendItem('行ID', d.row?.rowId);
  appendItem('行名称', d.row?.rowName);
  appendItem('真实行号', d.row?.realRowNum);
  appendItem('列ID', d.col?.colId);
  appendItem('列名称', d.col?.colName);
  appendItem('真实列号', d.col?.realColNum);

  return items;
});

const formulaTags = computed(() => {
  if (!props.cellData?.formula) {
    return [] as string[];
  }
  const formula = props.cellData.formula;
  const tags = [] as string[];

  if (hasDisplayValue(formula.calcType)) {
    tags.push(`类型:${formatDisplayValue(formula.calcType)}`);
  }
  if (hasDisplayValue(formula.groupId)) {
    tags.push(`组:${formatDisplayValue(formula.groupId)}`);
  }
  if (hasDisplayValue(formula.systemFlag)) {
    tags.push(formula.systemFlag === 'Y' ? '系统公式' : '自定义公式');
  }
  if (hasDisplayValue(formula.enabled)) {
    tags.push(formula.enabled === 'Y' ? '已启用' : '未启用');
  }

  return tags;
});

const viewMapEntries = computed(() =>
  toViewMapEntries(props.cellData?.viewMap),
);

const childDetails = computed<TraceDetail[]>(() => {
  if (!Array.isArray(props.cellData?.childs)) {
    return [];
  }

  return props.cellData.childs.map((child: any, index: number) => ({
    cellId: buildCellId(child),
    colName: formatDisplayValue(child?.col?.colName),
    formulaContent: formatDisplayValue(child?.formula?.content, ''),
    formulaDesc: formatDisplayValue(child?.formula?.contentDesc, ''),
    key: `${buildCellId(child)}__${index}`,
    nestedChildren: mapNestedChildren(child?.childs),
    realColNum: formatDisplayValue(child?.col?.realColNum, '-'),
    realRowNum: formatDisplayValue(child?.row?.realRowNum, '-'),
    rowName: formatDisplayValue(child?.row?.rowName),
    title: buildDisplayName(child),
    value: formatDisplayValue(child?.value),
    viewMapEntries: toViewMapEntries(child?.viewMap),
  }));
});

const hasDetailContent = computed(() => {
  return (
    contextItems.value.length > 0 ||
    Boolean(props.cellData?.formula?.content) ||
    Boolean(props.cellData?.formula?.contentDesc) ||
    viewMapEntries.value.length > 0 ||
    childDetails.value.length > 0
  );
});

function getNestedRowKey(record: NestedTraceChild) {
  return record.key;
}
</script>

<template>
  <Modal
    v-model:open="open"
    :title="`计算追溯 - ${cellId}`"
    :footer="null"
    width="920px"
    :body-style="{ maxHeight: '72vh', overflow: 'auto' }"
  >
    <Spin :spinning="loading">
      <template v-if="cellData">
        <div class="summary-panel">
          <div
            v-for="item in summaryItems"
            :key="item.label"
            class="summary-item"
            :class="{ 'summary-item--emphasis': item.emphasize }"
          >
            <span class="summary-item__label">{{ item.label }}</span>
            <span class="summary-item__value" :title="item.value">
              {{ item.value }}
            </span>
          </div>
        </div>

        <Descriptions
          v-if="contextItems.length > 0"
          title="维度信息"
          :column="2"
          size="small"
          bordered
          class="mb-4"
        >
          <Descriptions.Item
            v-for="item in contextItems"
            :key="item.label"
            :label="item.label"
          >
            {{ item.value }}
          </Descriptions.Item>
        </Descriptions>

        <template
          v-if="
            cellData.formula?.content ||
            cellData.formula?.contentDesc ||
            formulaTags.length > 0
          "
        >
          <Divider orientation="left" class="!my-3">当前公式</Divider>
          <div class="formula-panel">
            <div v-if="formulaTags.length > 0" class="formula-tags">
              <Tag v-for="tag in formulaTags" :key="tag" color="orange">
                {{ tag }}
              </Tag>
            </div>

            <div v-if="cellData.formula?.content" class="formula-code-block">
              <code class="formula-code">{{ cellData.formula.content }}</code>
            </div>

            <div v-if="cellData.formula?.contentDesc" class="formula-desc">
              {{ cellData.formula.contentDesc }}
            </div>
          </div>
        </template>

        <template v-if="viewMapEntries.length > 0">
          <Divider orientation="left" class="!my-3">计算信息</Divider>
          <div class="trace-info-grid">
            <div
              v-for="entry in viewMapEntries"
              :key="entry.key"
              class="trace-info-card"
            >
              <span class="trace-info-card__label">{{ entry.key }}</span>
              <span class="trace-info-card__value">{{ entry.value }}</span>
            </div>
          </div>
        </template>

        <template v-if="childDetails.length > 0">
          <Divider orientation="left" class="!my-3">计算详情</Divider>
          <div class="detail-meta">
            <Tag color="blue">依赖项 {{ childDetails.length }} 个</Tag>
          </div>

          <Timeline class="trace-timeline">
            <Timeline.Item v-for="child in childDetails" :key="child.key">
              <div class="trace-card">
                <div class="trace-card__header">
                  <div class="trace-card__title-wrap">
                    <div class="trace-card__title" :title="child.title">
                      {{ child.title }}
                    </div>
                    <div class="trace-card__cell">{{ child.cellId }}</div>
                  </div>

                  <div class="trace-card__metrics">
                    <div class="trace-card__metric">
                      <span>展示值</span>
                      <strong>{{ child.value }}</strong>
                    </div>
                  </div>
                </div>

                <div class="trace-card__grid">
                  <div class="trace-card__field">
                    <span class="field-label">行名称</span>
                    <span class="field-value" :title="child.rowName">
                      {{ child.rowName }}
                    </span>
                  </div>
                  <div class="trace-card__field">
                    <span class="field-label">列名称</span>
                    <span class="field-value" :title="child.colName">
                      {{ child.colName }}
                    </span>
                  </div>
                  <div class="trace-card__field">
                    <span class="field-label">真实行号</span>
                    <span class="field-value">{{ child.realRowNum }}</span>
                  </div>
                  <div class="trace-card__field">
                    <span class="field-label">真实列号</span>
                    <span class="field-value">{{ child.realColNum }}</span>
                  </div>
                </div>

                <div v-if="child.formulaContent" class="trace-card__block">
                  <div class="field-label">取值公式</div>
                  <code class="formula-code">{{ child.formulaContent }}</code>
                </div>

                <div v-if="child.formulaDesc" class="trace-card__desc">
                  {{ child.formulaDesc }}
                </div>

                <div
                  v-if="child.viewMapEntries.length > 0"
                  class="trace-card__view-map"
                >
                  <div
                    v-for="entry in child.viewMapEntries"
                    :key="`${child.key}-${entry.key}`"
                    class="trace-info-inline"
                  >
                    <span class="trace-info-inline__label">{{
                      entry.key
                    }}</span>
                    <span class="trace-info-inline__value">{{
                      entry.value
                    }}</span>
                  </div>
                </div>

                <Table
                  v-if="child.nestedChildren.length > 0"
                  :columns="subChildColumns"
                  :data-source="child.nestedChildren"
                  :pagination="false"
                  size="small"
                  :row-key="getNestedRowKey"
                  class="mt-3"
                >
                  <template #bodyCell="{ column, record, text }">
                    <template v-if="column.key === 'name'">
                      <div class="nested-trace-name">
                        <span class="nested-trace-name__title">
                          {{ record.name }}
                        </span>
                        <span class="nested-trace-name__meta">
                          {{ record.cellId }}
                        </span>
                      </div>
                    </template>
                    <template v-else-if="column.key === 'value'">
                      <span class="nested-trace-value">{{ text }}</span>
                    </template>
                  </template>
                </Table>
              </div>
            </Timeline.Item>
          </Timeline>
        </template>

        <div v-if="!hasDetailContent" class="py-6">
          <Empty description="暂无计算追溯详情" />
        </div>
      </template>

      <div v-else-if="!loading" class="py-6">
        <Empty description="暂无计算追溯数据" />
      </div>
    </Spin>
  </Modal>
</template>

<style scoped>
.summary-panel {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 12px;
  margin-bottom: 16px;
}

.summary-item {
  display: flex;
  flex-direction: column;
  gap: 6px;
  padding: 14px 16px;
  background: linear-gradient(180deg, #fafafa 0%, #f5f7fa 100%);
  border: 1px solid #edf0f5;
  border-radius: 12px;
}

.summary-item--emphasis {
  background: linear-gradient(135deg, #fff7e6 0%, #fff1d6 100%);
  border-color: #ffd591;
}

.summary-item__label {
  font-size: 12px;
  color: #8c8c8c;
}

.summary-item__value {
  font-size: 16px;
  font-weight: 600;
  color: #262626;
  word-break: break-all;
}

.formula-panel {
  display: flex;
  flex-direction: column;
  gap: 12px;
  padding: 14px 16px;
  background: #f8fafc;
  border: 1px solid #eef2f7;
  border-radius: 12px;
}

.formula-tags {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
}

.formula-code-block {
  padding: 12px 14px;
  background: #fff7e6;
  border-radius: 10px;
}

.formula-code {
  font-size: 13px;
  color: #d46b08;
  overflow-wrap: anywhere;
  white-space: pre-wrap;
}

.formula-desc {
  line-height: 1.75;
  color: #595959;
  white-space: pre-wrap;
}

.trace-info-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(180px, 1fr));
  gap: 12px;
}

.trace-info-card {
  display: flex;
  flex-direction: column;
  gap: 6px;
  padding: 14px 16px;
  background: #f0f7ff;
  border: 1px solid #d6e4ff;
  border-radius: 12px;
}

.trace-info-card__label {
  font-size: 12px;
  color: #597ef7;
}

.trace-info-card__value {
  font-size: 18px;
  font-weight: 600;
  color: #1d39c4;
  word-break: break-all;
}

.detail-meta {
  margin-bottom: 12px;
}

.trace-timeline {
  margin-top: 8px;
}

.trace-card {
  padding: 16px;
  background: #fff;
  border: 1px solid #eef0f4;
  border-radius: 14px;
  box-shadow: 0 6px 18px rgb(15 23 42 / 4%);
}

.trace-card__header {
  display: flex;
  gap: 16px;
  justify-content: space-between;
  margin-bottom: 14px;
}

.trace-card__title-wrap {
  min-width: 0;
}

.trace-card__title {
  font-size: 16px;
  font-weight: 600;
  color: #262626;
  word-break: break-all;
}

.trace-card__cell {
  margin-top: 4px;
  font-family: ui-monospace, SFMono-Regular, 'SF Mono', Consolas, monospace;
  font-size: 12px;
  color: #8c8c8c;
}

.trace-card__metrics {
  display: flex;
  gap: 10px;
}

.trace-card__metric {
  display: flex;
  flex-direction: column;
  min-width: 120px;
  padding: 10px 12px;
  text-align: right;
  background: #fafafa;
  border-radius: 10px;
}

.trace-card__metric span {
  font-size: 12px;
  color: #8c8c8c;
}

.trace-card__metric strong {
  margin-top: 4px;
  font-size: 16px;
  color: #262626;
  word-break: break-all;
}

.trace-card__grid {
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  gap: 12px;
}

.trace-card__field {
  display: flex;
  flex-direction: column;
  gap: 4px;
  min-width: 0;
}

.field-label {
  font-size: 12px;
  color: #8c8c8c;
}

.field-value {
  color: #262626;
  word-break: break-all;
}

.trace-card__block {
  display: flex;
  flex-direction: column;
  gap: 6px;
  padding: 12px 14px;
  margin-top: 14px;
  background: #fffaf0;
  border-radius: 10px;
}

.trace-card__desc {
  margin-top: 12px;
  line-height: 1.7;
  color: #595959;
  white-space: pre-wrap;
}

.trace-card__view-map {
  display: flex;
  flex-wrap: wrap;
  gap: 10px;
  margin-top: 12px;
}

.trace-info-inline {
  display: inline-flex;
  gap: 8px;
  align-items: center;
  padding: 6px 10px;
  background: #f5f7fa;
  border-radius: 999px;
}

.trace-info-inline__label {
  color: #8c8c8c;
}

.trace-info-inline__value {
  font-weight: 600;
  color: #262626;
}

.nested-trace-name {
  display: flex;
  flex-direction: column;
}

.nested-trace-name__title {
  color: #262626;
}

.nested-trace-name__meta {
  font-size: 12px;
  color: #8c8c8c;
}

.nested-trace-value {
  font-family: ui-monospace, SFMono-Regular, 'SF Mono', Consolas, monospace;
  color: #262626;
}

:deep(.ant-timeline-item-content) {
  min-height: auto;
}

:deep(.ant-table-container) {
  overflow: hidden;
  border-radius: 12px;
}

@media (max-width: 900px) {
  .summary-panel {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }

  .trace-card__grid {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
}

@media (max-width: 640px) {
  .summary-panel {
    grid-template-columns: 1fr;
  }

  .trace-card__header {
    flex-direction: column;
  }

  .trace-card__metrics {
    flex-direction: column;
  }

  .trace-card__grid {
    grid-template-columns: 1fr;
  }
}
</style>
