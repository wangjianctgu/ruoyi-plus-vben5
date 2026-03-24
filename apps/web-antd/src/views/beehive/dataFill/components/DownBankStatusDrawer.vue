<script setup lang="ts">
import { computed, ref, watch } from 'vue';

import { Button, Drawer, Empty, Table, Tag } from 'ant-design-vue';

interface DownBankStatusNode {
  children?: DownBankStatusNode[];
  id?: string;
  inputStatus?: string;
  leaf?: boolean;
  text?: string;
  verifyStatus?: string;
}

interface Props {
  visible: boolean;
  loading: boolean;
  statusData: DownBankStatusNode[];
  contextInfo: {
    bankId?: string;
    dataDate?: string;
    reportId?: string;
  };
}

const props = defineProps<Props>();
const emit = defineEmits([
  'update:visible',
  'close',
  'expandNode',
  'navigateToEdit',
  'refresh',
]);

const drawerVisible = computed({
  get: () => props.visible,
  set: (val) => emit('update:visible', val),
});
const expandedRowKeys = ref<Array<number | string>>([]);

const columns = [
  {
    title: '机构',
    dataIndex: 'bankName',
    key: 'bankName',
    width: 320,
  },
  {
    title: '机构编号',
    dataIndex: 'bankCode',
    key: 'bankCode',
    width: 180,
  },
  {
    title: '填报状态',
    dataIndex: 'inputStatus',
    key: 'inputStatus',
    width: 180,
  },
  {
    title: '校验状态',
    dataIndex: 'verifyStatus',
    key: 'verifyStatus',
    width: 180,
  },
  {
    title: '节点类型',
    dataIndex: 'leaf',
    key: 'leaf',
    width: 120,
    align: 'center' as const,
  },
  {
    title: '操作',
    key: 'action',
    width: 140,
    align: 'center' as const,
  },
];

const normalizedStatusData = computed(() => {
  return normalizeNodes(props.statusData);
});

const flattenedStatusData = computed(() => {
  const result: any[] = [];
  const walk = (nodes: any[]) => {
    nodes.forEach((node) => {
      result.push(node);
      if (Array.isArray(node.children) && node.children.length > 0) {
        walk(node.children);
      }
    });
  };
  walk(normalizedStatusData.value);
  return result;
});

const summary = computed(() => {
  const rows = flattenedStatusData.value;
  return {
    failCount: rows.filter((row) => isVerifyFailStatus(row.verifyStatus))
      .length,
    passCount: rows.filter((row) => isVerifyPassStatus(row.verifyStatus))
      .length,
    submittedCount: rows.filter((row) => isSubmittedStatus(row.inputStatus))
      .length,
    total: rows.length,
  };
});

function normalizeNodes(nodes: DownBankStatusNode[] = []): any[] {
  if (!Array.isArray(nodes)) {
    return [];
  }

  return nodes.map((node, index) => {
    const { bankCode, bankName } = parseBankText(node?.text, node?.id);
    return {
      ...node,
      __key: `${node?.id || bankCode || bankName || 'node'}__${index}`,
      bankCode,
      bankName,
      children: normalizeNodes(node?.children || []),
    };
  });
}

function parseBankText(text?: string, id?: string) {
  const rawText = String(text || '').trim();
  const rightBracketIndex = rawText.indexOf(']');
  if (rawText.startsWith('[') && rightBracketIndex > 1) {
    return {
      bankCode: rawText.slice(1, rightBracketIndex) || id || '-',
      bankName: rawText.slice(rightBracketIndex + 1).trim() || id || '-',
    };
  }

  return {
    bankCode: id || '-',
    bankName: rawText || id || '-',
  };
}

function normalizeStatus(status: any) {
  return String(status || '')
    .trim()
    .toUpperCase();
}

function isSubmittedStatus(status: any) {
  const normalized = normalizeStatus(status);
  return (
    normalized.includes('提交') ||
    normalized.includes('复核') ||
    normalized.includes('审核') ||
    normalized.includes('完成') ||
    [
      '2',
      '3',
      '4',
      'AUDITED',
      'OVER',
      'REVIEWED',
      'SUBMITED',
      'SUBMITTED',
    ].includes(normalized)
  );
}

function isVerifyPassStatus(status: any) {
  const normalized = normalizeStatus(status);
  if (isVerifyFailStatus(normalized)) {
    return false;
  }
  return (
    normalized.includes('通过') || ['1', 'PASS', 'SUCCESS'].includes(normalized)
  );
}

function isVerifyFailStatus(status: any) {
  const normalized = normalizeStatus(status);
  return (
    normalized.includes('不通过') ||
    normalized.includes('失败') ||
    ['2', 'FAIL', 'FAILED', 'NOTPASS'].includes(normalized)
  );
}

function getInputStatusColor(status: any) {
  const normalized = normalizeStatus(status);
  if (!normalized) {
    return 'default';
  }
  if (
    normalized.includes('审核') ||
    normalized.includes('完成') ||
    ['4', 'AUDITED', 'OVER'].includes(normalized)
  ) {
    return 'success';
  }
  if (normalized.includes('复核') || ['3', 'REVIEWED'].includes(normalized)) {
    return 'processing';
  }
  if (
    normalized.includes('提交') ||
    ['2', 'SUBMITED', 'SUBMITTED'].includes(normalized)
  ) {
    return 'blue';
  }
  if (
    normalized.includes('填报') ||
    normalized.includes('初始化') ||
    ['1', 'FILLED', 'INIT'].includes(normalized)
  ) {
    return 'gold';
  }
  return 'default';
}

function getVerifyStatusColor(status: any) {
  if (isVerifyPassStatus(status)) {
    return 'success';
  }
  if (isVerifyFailStatus(status)) {
    return 'error';
  }
  return 'default';
}

function formatDisplayValue(value: any, fallback = '-') {
  if (value === null || value === undefined || value === '') {
    return fallback;
  }
  return String(value);
}

function getRowKey(record: any) {
  return record?.id || record?.__key;
}

function isExpandableRow(record: any) {
  return (
    record?.leaf === false ||
    (Array.isArray(record?.children) && record.children.length > 0)
  );
}

function handleExpand(expanded: boolean, record: any) {
  const rowKey = getRowKey(record);
  if (!rowKey) {
    return;
  }

  if (expanded) {
    expandedRowKeys.value = [...new Set([rowKey, ...expandedRowKeys.value])];
    if (record?.id) {
      emit('expandNode', record.id);
    }
    return;
  }

  expandedRowKeys.value = expandedRowKeys.value.filter((key) => key !== rowKey);
}

function handleNavigate(record: any) {
  if (!record?.id) {
    return;
  }
  emit('navigateToEdit', record.id);
}

function handleClose() {
  drawerVisible.value = false;
  emit('close');
}

function handleRefresh() {
  emit('refresh');
}

watch(
  normalizedStatusData,
  (rows) => {
    const allKeys: Array<number | string> = [];
    const walk = (items: any[]) => {
      items.forEach((item) => {
        const key = getRowKey(item);
        if (key) {
          allKeys.push(key);
        }
        if (Array.isArray(item.children) && item.children.length > 0) {
          walk(item.children);
        }
      });
    };
    walk(rows);
    expandedRowKeys.value = expandedRowKeys.value.filter((key) =>
      allKeys.includes(key),
    );
  },
  { immediate: true },
);
</script>

<template>
  <Drawer
    v-model:visible="drawerVisible"
    title="下级机构状态"
    placement="bottom"
    height="58%"
    @close="handleClose"
  >
    <div class="flex h-full flex-col gap-4">
      <div
        class="rounded-2xl border border-cyan-100 bg-cyan-50 p-4 text-gray-800 dark:border-cyan-500/20 dark:bg-[#11252b] dark:text-gray-100"
      >
        <div class="grid grid-cols-2 gap-4 text-sm lg:grid-cols-4">
          <div class="flex flex-col">
            <span class="text-xs text-gray-500 dark:text-gray-400">
              当前报表
            </span>
            <span class="font-bold">
              {{ formatDisplayValue(contextInfo.reportId) }}
            </span>
          </div>
          <div class="flex flex-col">
            <span class="text-xs text-gray-500 dark:text-gray-400">
              当前机构
            </span>
            <span class="font-bold">
              {{ formatDisplayValue(contextInfo.bankId) }}
            </span>
          </div>
          <div class="flex flex-col">
            <span class="text-xs text-gray-500 dark:text-gray-400">
              数据日期
            </span>
            <span class="font-bold">
              {{ formatDisplayValue(contextInfo.dataDate) }}
            </span>
          </div>
          <div class="flex flex-col">
            <span class="text-xs text-gray-500 dark:text-gray-400">
              结果统计
            </span>
            <span class="font-bold">共 {{ summary.total }} 家下级机构</span>
          </div>
        </div>
      </div>

      <div class="flex items-center justify-between gap-4">
        <div class="text-sm font-medium text-gray-700 dark:text-gray-200">
          机构状态明细
        </div>
        <div class="flex flex-wrap gap-2">
          <Tag color="blue">已提交及以上 {{ summary.submittedCount }} 家</Tag>
          <Tag color="success">校验通过 {{ summary.passCount }} 家</Tag>
          <Tag color="error">校验不通过 {{ summary.failCount }} 家</Tag>
          <Tag color="cyan">共 {{ summary.total }} 家</Tag>
        </div>
      </div>

      <div
        class="down-bank-table-wrapper flex-1 overflow-hidden rounded-xl border border-gray-200 dark:border-gray-700"
      >
        <Table
          :columns="columns"
          :data-source="normalizedStatusData"
          :expanded-row-keys="expandedRowKeys"
          :loading="loading"
          :pagination="false"
          :row-key="getRowKey"
          :row-expandable="isExpandableRow"
          bordered
          size="middle"
          :scroll="{ y: 'calc(100vh - 470px)', x: 960 }"
          @expand="handleExpand"
        >
          <template #emptyText>
            <Empty description="暂无下级机构状态数据" />
          </template>
          <template #bodyCell="{ column, record, text }">
            <template v-if="column.key === 'bankName'">
              <div class="flex flex-col">
                <span class="font-medium text-gray-900 dark:text-gray-100">
                  {{ record.bankName || '-' }}
                </span>
                <span class="text-xs text-gray-400 dark:text-gray-500">
                  {{ record.text || '-' }}
                </span>
              </div>
            </template>
            <template v-else-if="column.key === 'bankCode'">
              <span class="font-mono text-gray-700 dark:text-gray-200">
                {{ text || '-' }}
              </span>
            </template>
            <template v-else-if="column.key === 'inputStatus'">
              <Tag :color="getInputStatusColor(text)">
                {{ formatDisplayValue(text) }}
              </Tag>
            </template>
            <template v-else-if="column.key === 'verifyStatus'">
              <Tag :color="getVerifyStatusColor(text)">
                {{ formatDisplayValue(text) }}
              </Tag>
            </template>
            <template v-else-if="column.key === 'leaf'">
              <Tag :color="record.leaf ? 'default' : 'purple'">
                {{ record.leaf ? '叶子节点' : '父节点' }}
              </Tag>
            </template>
            <template v-else-if="column.key === 'action'">
              <Button
                type="link"
                size="small"
                @click.stop="handleNavigate(record)"
              >
                前往编辑
              </Button>
            </template>
          </template>
        </Table>
      </div>

      <div class="mt-auto flex justify-end border-t pt-4">
        <Button class="mr-2" @click="handleRefresh" :loading="loading">
          刷新
        </Button>
        <Button @click="handleClose">关闭</Button>
      </div>
    </div>
  </Drawer>
</template>

<style scoped>
:deep(.down-bank-table-wrapper .ant-table-container) {
  border-radius: 0.75rem;
  overflow: hidden;
}

:deep(.down-bank-table-wrapper .ant-empty-description) {
  color: rgb(107 114 128);
}

.dark :deep(.down-bank-table-wrapper .ant-empty-description) {
  color: rgb(156 163 175);
}
</style>
