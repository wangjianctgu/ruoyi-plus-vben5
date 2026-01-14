<script setup lang="ts">
import { nextTick, ref } from 'vue';

import { useVbenModal } from '@vben/common-ui';
import { useSortable } from '@vben/hooks';

import {
  ArrowDownOutlined,
  ArrowUpOutlined,
  MenuOutlined,
} from '@ant-design/icons-vue';
import { Alert, Table } from 'ant-design-vue';

import {
  getTemplateReportsByOrder,
  saveTemplateReportsOrder,
} from '#/api/beehive/taskTemplate';
import { getSsIdFromPath } from '#/utils/ssid';

const reportList = ref<any[]>([]);
const loading = ref(false);
const currentTask = ref<any>(null);

const [BasicModal, modalApi] = useVbenModal({
  onCancel: () => modalApi.close(),
  onConfirm: async () => {
    modalApi.setState({ confirmLoading: true });
    try {
      const reports = reportList.value.map((item, index) => ({
        ssId: currentTask.value.ssId || getSsIdFromPath(),
        taskTemplateId: currentTask.value.taskTemplateId,
        reportId: item.REPORT_ID,
        runOrder: index + 1,
      }));
      await saveTemplateReportsOrder(reports);
      modalApi.close();
    } finally {
      modalApi.setState({ confirmLoading: false });
    }
  },
  onOpenChange: async (isOpen: boolean) => {
    if (isOpen) {
      const data = modalApi.getData();
      console.log('Opening Report Order Modal with data:', data);
      currentTask.value = data;
      const taskName = data?.taskTemplateName || '';
      if (taskName) {
        modalApi.setState({ title: `报表顺序 - ${taskName}` });
      }
      loading.value = true;
      try {
        const ssId = data.ssId || getSsIdFromPath();
        console.log(
          'Fetching reports for ssId:',
          ssId,
          'taskId:',
          data.taskTemplateId,
        );
        const res = await getTemplateReportsByOrder(ssId, data.taskTemplateId);
        // More robust data extraction handling common RuoYi/Vben structures
        if (Array.isArray(res)) {
          reportList.value = res;
        } else if (res && typeof res === 'object') {
          reportList.value = (res as any).data || (res as any).rows || [];
        } else {
          reportList.value = [];
        }
        console.log('Fetched report list:', reportList.value);

        await nextTick();
        initDraggable();
      } catch (error) {
        console.error('Failed to fetch report order:', error);
      } finally {
        loading.value = false;
      }
    }
  },
  title: '报表顺序',
});

async function initDraggable() {
  const el = document.querySelector(
    '.report-order-table .ant-table-tbody',
  ) as HTMLElement;
  if (!el) return;

  const { initializeSortable } = useSortable(el, {
    handle: '.drag-handle',
    onEnd: (evt) => {
      const { newIndex, oldIndex } = evt;
      if (
        oldIndex !== undefined &&
        newIndex !== undefined &&
        oldIndex !== newIndex
      ) {
        const list = [...reportList.value];
        const [movedItem] = list.splice(oldIndex, 1);
        list.splice(newIndex, 0, movedItem);
        // Reset state and re-apply to trigger Vue reactivity properly for the table
        reportList.value = [];
        nextTick(() => {
          reportList.value = list;
        });
      }
    },
  });
  await initializeSortable();
}

function moveUp(index: number) {
  if (index > 0) {
    const list = [...reportList.value];
    const [item] = list.splice(index, 1);
    list.splice(index - 1, 0, item);
    reportList.value = list;
  }
}

function moveDown(index: number) {
  if (index < reportList.value.length - 1) {
    const list = [...reportList.value];
    const [item] = list.splice(index, 1);
    list.splice(index + 1, 0, item);
    reportList.value = list;
  }
}

const columns = [
  {
    align: 'center' as const,
    dataIndex: 'drag',
    title: '排序',
    width: 60,
  },
  {
    align: 'center' as const,
    customRender: ({ index }: any) => index + 1,
    title: '顺序',
    width: 70,
  },
  { dataIndex: 'REPORT_ID', title: '报表编号', width: 150 },
  { dataIndex: 'REPORT_NAME', title: '报表名称' },
  { align: 'center' as const, dataIndex: 'action', title: '操作', width: 120 },
];
</script>

<template>
  <BasicModal class="w-[700px]">
    <Alert
      class="mb-4"
      message="可拖动左侧图标或使用上下按钮调整报表执行顺序，顺序从上到下依次执行"
      show-icon
      type="info"
    />
    <Table
      :columns="columns"
      :data-source="reportList"
      :loading="loading"
      :pagination="false"
      bordered
      class="report-order-table"
      row-key="REPORT_ID"
      size="small"
    >
      <template #bodyCell="{ column, index }">
        <template v-if="column.dataIndex === 'drag'">
          <div class="drag-handle cursor-move text-gray-400">
            <MenuOutlined />
          </div>
        </template>
        <template v-if="column.dataIndex === 'action'">
          <div class="flex justify-center gap-2">
            <a-button
              :disabled="index === 0"
              size="small"
              type="link"
              @click="moveUp(index)"
            >
              <template #icon>
                <ArrowUpOutlined />
              </template>
            </a-button>
            <a-button
              :disabled="index === reportList.length - 1"
              size="small"
              type="link"
              @click="moveDown(index)"
            >
              <template #icon>
                <ArrowDownOutlined />
              </template>
            </a-button>
          </div>
        </template>
      </template>
    </Table>
  </BasicModal>
</template>


