<script setup lang="ts">
import { computed } from 'vue';

import {
  Button,
  Card,
  Col,
  Modal,
  Row,
  Statistic,
  Table,
  Tag,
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
    width="800px"
    @cancel="handleClose"
  >
    <div class="flex flex-col gap-6">
      <!-- Summary Statistics -->
      <Card
        title="提交结果统计"
        size="small"
        :bordered="false"
        class="bg-gray-50"
      >
        <Row :gutter="16">
          <Col :span="6">
            <Card size="small">
              <Statistic
                title="总提交数"
                :value="resultInfo.totals"
                :value-style="{ color: '#1890ff' }"
              />
            </Card>
          </Col>
          <Col :span="6">
            <Card size="small">
              <Statistic
                title="提交成功"
                :value="resultInfo.normals"
                :value-style="{ color: '#52c41a' }"
              />
            </Card>
          </Col>
          <Col :span="6">
            <Card size="small">
              <Statistic
                title="强制提交"
                :value="resultInfo.forces"
                :value-style="{ color: '#faad14' }"
              />
            </Card>
          </Col>
          <Col :span="6">
            <Card size="small">
              <Statistic
                title="提交失败"
                :value="resultInfo.cants"
                :value-style="{ color: '#ff4d4f' }"
              />
            </Card>
          </Col>
        </Row>
      </Card>

      <!-- Details Table -->
      <Table
        :columns="columns"
        :data-source="reportStatusStore"
        size="middle"
        :pagination="false"
        :scroll="{ y: 400 }"
        bordered
      >
        <template #bodyCell="{ column, record, text }">
          <template v-if="column.key === 'instName'">
            <span>[{{ record.bankId }}] {{ text }}</span>
          </template>
          <template v-else-if="column.key === 'submitStatus'">
            <Tag :color="getStatusTagColor(text)">{{ text }}</Tag>
          </template>
        </template>
      </Table>
    </div>

    <template #footer>
      <Button @click="handleClose">取消</Button>
      <Button type="primary" @click="handleConfirm">确定</Button>
    </template>
  </Modal>
</template>
