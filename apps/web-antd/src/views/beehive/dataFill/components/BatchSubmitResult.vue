<script setup lang="ts">
import { computed } from 'vue';

import {
  Button,
  Card,
  Col,
  Modal,
  Row,
  Space,
  Statistic,
  Table,
  Tag,
  TypographyTitle,
} from 'ant-design-vue';

interface Props {
  visible: boolean;
  title?: string;
  resultData: {
    reportStatusStore?: any[];
    resultInfo?: {
      cants: number;
      forces: number;
      normals: number;
      totals: number;
    };
  };
}

const props = withDefaults(defineProps<Props>(), {
  title: '提交结果',
});

const emit = defineEmits(['update:visible', 'confirm', 'close']);

const dialogVisible = computed({
  get: () => props.visible,
  set: (val) => emit('update:visible', val),
});

const resultInfo = computed(() => {
  return (
    props.resultData.resultInfo || {
      totals: 0,
      normals: 0,
      forces: 0,
      cants: 0,
    }
  );
});

const reportStatusStore = computed(() => {
  return props.resultData.reportStatusStore || [];
});

const columns = [
  { title: '机构名称', dataIndex: 'instName', key: 'instName', minWidth: 150 },
  { title: '报表名称', dataIndex: 'viewName', key: 'viewName', minWidth: 200 },
  { title: '数据日期', dataIndex: 'dataDate', key: 'dataDate', width: 120 },
  { title: '状态', dataIndex: 'submitStatus', key: 'submitStatus', width: 150 },
];

function handleClose() {
  dialogVisible.value = false;
  emit('close');
}

function handleConfirm() {
  dialogVisible.value = false;
  emit('confirm');
}

function getStatusTagColor(status: string) {
  if (status.includes('成功')) return 'success';
  if (status.includes('强制')) return 'warning';
  return 'error';
}
</script>

<template>
  <Modal
    v-model:visible="dialogVisible"
    :title="title"
    width="900px"
    @cancel="handleClose"
  >
    <div class="result-container">
      <!-- Summary Statistics -->
      <div class="summary-section">
        <Row :gutter="16">
          <Col :span="6">
            <Card size="small" :bordered="true">
              <Statistic title="总提交数" :value="resultInfo.totals">
                <template #suffix>
                  <span class="text-sm text-gray-400">份</span>
                </template>
              </Statistic>
            </Card>
          </Col>
          <Col :span="6">
            <Card size="small" :bordered="true">
              <Statistic
                title="提交成功"
                :value="resultInfo.normals"
                class="success-stat"
              />
            </Card>
          </Col>
          <Col :span="6">
            <Card size="small" :bordered="true">
              <Statistic
                title="强制提交"
                :value="resultInfo.forces"
                class="warning-stat"
              />
            </Card>
          </Col>
          <Col :span="6">
            <Card size="small" :bordered="true">
              <Statistic
                title="提交失败"
                :value="resultInfo.cants"
                class="error-stat"
              />
            </Card>
          </Col>
        </Row>
      </div>

      <!-- Details Table -->
      <div class="table-section">
        <TypographyTitle :level="5" class="mb-3">提交详情清单</TypographyTitle>
        <Table
          :columns="columns"
          :data-source="reportStatusStore"
          size="middle"
          :pagination="{ pageSize: 50, hideOnSinglePage: true }"
          :scroll="{ y: 450 }"
          bordered
        >
          <template #bodyCell="{ column, record, text }">
            <template v-if="column.key === 'instName'">
              <!-- eslint-disable vue/html-closing-bracket-newline -->
              <span class="font-medium text-blue-500"
                >[{{ record.bankId }}] {{ text }}</span
              >
              <!-- eslint-enable vue/html-closing-bracket-newline -->
            </template>
            <template v-else-if="column.key === 'submitStatus'">
              <Tag :color="getStatusTagColor(text)">{{ text }}</Tag>
            </template>
          </template>
        </Table>
      </div>
    </div>

    <template #footer>
      <Space>
        <Button @click="handleClose">关闭</Button>
        <Button type="primary" @click="handleConfirm">确定并刷新</Button>
      </Space>
    </template>
  </Modal>
</template>

<style scoped>
.result-container {
  display: flex;
  flex-direction: column;
  gap: 24px;
}

.summary-section {
  padding: 8px 0;
}

.success-stat :deep(.ant-statistic-content-value) {
  color: #52c41a;
}

.warning-stat :deep(.ant-statistic-content-value) {
  color: #faad14;
}

.error-stat :deep(.ant-statistic-content-value) {
  color: #ff4d4f;
}

.table-section {
  margin-top: 8px;
}

:deep(.ant-table-thead > tr > th) {
  background-color: var(--ant-table-header-bg) !important;
}
</style>
