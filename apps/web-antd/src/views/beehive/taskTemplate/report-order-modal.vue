<script setup lang="ts">
import { ref } from 'vue';

import { useVbenModal } from '@vben/common-ui';

import { ArrowDownOutlined, ArrowUpOutlined } from '@ant-design/icons-vue';
import { Alert, Table } from 'ant-design-vue';

import {
  getTemplateReportsByOrder,
  saveTemplateReportsOrder,
} from '#/api/beehive/taskTemplate';

const reportList = ref<any[]>([]);
const loading = ref(false);
const currentTask = ref<any>(null);

const [BasicModal, modalApi] = useVbenModal({
  onCancel: () => modalApi.close(),
  onConfirm: async () => {
    modalApi.setState({ confirmLoading: true });
    try {
      const data = reportList.value.map((item, index) => ({
        ssId: currentTask.value.ssId,
        taskTemplateId: currentTask.value.taskTemplateId,
        reportId: item.REPORT_ID,
        runOrder: index + 1,
      }));
      await saveTemplateReportsOrder({ reports: data });
      modalApi.close();
    } finally {
      modalApi.setState({ confirmLoading: false });
    }
  },
  title: '报表顺序',
});

async function onOpenChange(isOpen: boolean) {
  if (isOpen) {
    const data = modalApi.getData();
    currentTask.value = data;
    loading.value = true;
    try {
      const res = await getTemplateReportsByOrder(
        data.ssId,
        data.taskTemplateId,
      );
      reportList.value = res;
    } finally {
      loading.value = false;
    }
  }
}

function moveUp(index: number) {
  if (index > 0) {
    const temp = reportList.value[index];
    reportList.value[index] = reportList.value[index - 1];
    reportList.value[index - 1] = temp;
    reportList.value = [...reportList.value];
  }
}

function moveDown(index: number) {
  if (index < reportList.value.length - 1) {
    const temp = reportList.value[index];
    reportList.value[index] = reportList.value[index + 1];
    reportList.value[index + 1] = temp;
    reportList.value = [...reportList.value];
  }
}

const columns = [
  { title: '报表编号', dataIndex: 'REPORT_ID', width: 150 },
  { title: '报表名称', dataIndex: 'REPORT_NAME' },
  { title: '操作', dataIndex: 'action', width: 120 },
];
</script>

<template>
  <BasicModal @open-change="onOpenChange" class="w-[700px]">
    <Alert
      message="可通过上下按钮调整报表执行顺序，顺序从上到下依次执行"
      type="info"
      show-icon
      class="mb-4"
    />
    <Table
      :columns="columns"
      :data-source="reportList"
      :loading="loading"
      row-key="REPORT_ID"
      size="small"
      bordered
      :pagination="false"
    >
      <template #bodyCell="{ column, index }">
        <template v-if="column.dataIndex === 'action'">
          <div class="flex gap-2">
            <a-button
              type="link"
              size="small"
              :disabled="index === 0"
              @click="moveUp(index)"
            >
              <template #icon>
                <ArrowUpOutlined />
              </template>
              上移
            </a-button>
            <a-button
              type="link"
              size="small"
              :disabled="index === reportList.length - 1"
              @click="moveDown(index)"
            >
              <template #icon>
                <ArrowDownOutlined />
              </template>
              下移
            </a-button>
          </div>
        </template>
      </template>
    </Table>
  </BasicModal>
</template>
