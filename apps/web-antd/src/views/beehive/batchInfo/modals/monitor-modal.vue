<script setup lang="ts">
import { computed, ref } from 'vue';

import { useVbenModal } from '@vben/common-ui';

import {
  CheckCircleOutlined,
  ClockCircleOutlined,
  CloseCircleOutlined,
  InfoCircleOutlined,
  LoadingOutlined,
  PauseCircleOutlined,
} from '@ant-design/icons-vue';
import { Spin, Tooltip, Tree } from 'ant-design-vue';

const rawData = ref<any[]>([]);
const loading = ref(false);

const [ModalInstance, modalApi] = useVbenModal({
  title: '批量处理监控详情',
  onOpenChange(isOpen) {
    if (isOpen) {
      const data = modalApi.getData<any>();
      rawData.value = data?.rawData || [];
      loading.value = data?.loading || false;
    }
  },
});

/**
 * 获取状态图标
 */
function getStatusIcon(data: any) {
  const status = data.status || aggregateStatus(data.children);
  switch (status) {
    case 'ERROR': {
      return CloseCircleOutlined;
    }
    case 'RUNNING': {
      return LoadingOutlined;
    }
    case 'STOPPED': {
      return PauseCircleOutlined;
    }
    case 'SUCCESS': {
      return CheckCircleOutlined;
    }
    case 'WAITING': {
      return ClockCircleOutlined;
    }
    default: {
      return null;
    }
  }
}

/**
 * 获取状态颜色
 */
function getStatusColor(data: any) {
  const status = data.status || aggregateStatus(data.children);
  switch (status) {
    case 'ERROR': {
      return '#ff4d4f';
    }
    case 'RUNNING': {
      return '#ff4d4f';
    }
    case 'STOPPED': {
      return '#faad14';
    }
    case 'SUCCESS': {
      return '#52c41a';
    }
    case 'WAITING': {
      return '#909399';
    }
    default: {
      return '#606266';
    }
  }
}

/**
 * 聚合子节点状态
 */
function aggregateStatus(children: any[]): string {
  if (!Array.isArray(children) || children.length === 0) return '';
  const priority: Record<string, number> = {
    ERROR: 4,
    RUNNING: 3,
    WAITING: 2,
    SUCCESS: 1,
  };
  let best = '';
  let bestScore = 0;
  for (const ch of children) {
    const s = ch.status || aggregateStatus(ch.children);
    const score = priority[s] || 0;
    if (score > bestScore) {
      best = s;
      bestScore = score;
    }
  }
  return best;
}

/**
 * 转换树形数据
 */
function transformTreeData(data: any[]): any[] {
  if (!Array.isArray(data)) return [];
  return data.map((raw) => buildBankNode(raw));
}

function buildBankNode(raw: any): any {
  const label = raw.text || raw.name || raw.id;
  const bankNode: any = { key: raw.id, title: label, children: [] };
  const extra = extractExtra(raw);
  const reportGroupChildren = buildReportGroups(extra);
  if (reportGroupChildren.length > 0) {
    bankNode.children.push({
      key: `${raw.id}:reports`,
      title: '报表分组',
      children: reportGroupChildren,
    });
  }
  const subBanks = Array.isArray(raw.children)
    ? raw.children.map((ch) => buildBankNode(ch))
    : [];
  if (subBanks.length > 0) {
    bankNode.children.push({
      key: `${raw.id}:subbanks`,
      title: '下级机构',
      children: subBanks,
    });
  }
  return bankNode;
}

function buildReportGroups(extra: any) {
  const reportMap: any = {};
  const keyRegex = /^(\w+)-([a-z_]+)(?:-(tip|plan))?$/;
  Object.keys(extra || {}).forEach((key) => {
    const m = keyRegex.exec(key);
    if (!m) return;
    const reportId = m[1];
    const oper = m[2];
    const suffix = m[3];
    reportMap[reportId] = reportMap[reportId] || {};
    const operObj = reportMap[reportId][oper!] || {
      oper,
      status: undefined,
      tip: undefined,
      plan: undefined,
    };
    if (!suffix) operObj.status = extra[key];
    else if (suffix === 'tip') operObj.tip = extra[key];
    else if (suffix === 'plan') operObj.plan = extra[key];
    reportMap[reportId][oper!] = operObj;
  });

  return Object.keys(reportMap)
    .toSorted()
    .map((reportId) => {
      const operMap = reportMap[reportId];
      const operNodes = Object.keys(operMap)
        .toSorted()
        .map((operKey) => {
          const operObj = operMap[operKey];
          return {
            key: `${reportId}:${operObj.oper}`,
            title: `${getOperLabel(operObj.oper)}（${reportId}）`,
            status: operObj.status,
            tip: operObj.tip,
            plan: operObj.plan,
            isLeaf: true,
          };
        });
      return {
        key: reportId,
        title: `报表：${reportId}`,
        children: operNodes,
      };
    });
}

function extractExtra(raw: any) {
  const extra: any = {};
  if (raw && raw.extra && typeof raw.extra === 'object') {
    Object.assign(extra, raw.extra);
  }
  if (!raw || typeof raw !== 'object') return extra;
  const skip = new Set([
    'children',
    'expanded',
    'id',
    'label',
    'name',
    'parentId',
    'reportId',
    'text',
  ]);
  Object.keys(raw).forEach((k) => {
    if (skip.has(k)) return;
    if (k.includes('-')) extra[k] = raw[k];
  });
  return extra;
}

function getOperLabel(oper: string) {
  const map: any = {
    init: '初始化',
    calc: '计算（单报）',
    calc_reports: '计算（含汇总）',
    total: '汇总',
    verify: '审核',
    warning: '预警',
  };
  return map[oper] || oper;
}

const treeData = computed(() => transformTreeData(rawData.value));
</script>

<template>
  <ModalInstance class="w-[800px]">
    <div class="p-4">
      <Spin :spinning="loading">
        <div class="monitor-tree-wrapper">
          <Tree
            :tree-data="treeData"
            default-expand-all
            block-node
            class="monitor-tree"
          >
            <template #title="nodeData">
              <div class="flex w-full items-center justify-between pr-4">
                <span class="flex items-center">
                  <component
                    :is="getStatusIcon(nodeData)"
                    v-if="getStatusIcon(nodeData)"
                    :style="{ color: getStatusColor(nodeData) }"
                    class="mr-2"
                  />
                  {{ nodeData.title }}
                </span>
                <span class="flex items-center gap-2">
                  <Tooltip v-if="nodeData.tip" :title="nodeData.tip">
                    <InfoCircleOutlined class="text-gray-400" />
                  </Tooltip>
                  <span v-if="nodeData.plan" class="progress-tag">
                    {{ nodeData.plan }}
                  </span>
                </span>
              </div>
            </template>
          </Tree>
        </div>
      </Spin>
    </div>
  </ModalInstance>
</template>

<style scoped>
.monitor-tree-wrapper {
  max-height: 600px;
  padding: 12px;
  overflow-y: auto;
  border: 1px solid #f0f0f0;
  border-radius: 4px;
}

.monitor-tree :deep(.ant-tree-node-content-wrapper) {
  width: calc(100% - 24px);
}

.progress-tag {
  padding: 0 8px;
  font-size: 12px;
  color: #8c8c8c;
  background-color: #fafafa;
  border: 1px solid #f0f0f0;
  border-radius: 10px;
}
</style>
