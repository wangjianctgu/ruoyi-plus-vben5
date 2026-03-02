<script setup lang="ts">
import type { VbenFormProps } from '@vben/common-ui';

import type { VxeGridProps } from '#/adapter/vxe-table';

import { ref } from 'vue';

import { Page } from '@vben/common-ui';

import {
  Button,
  message,
  Modal,
  Popconfirm,
  Space,
  Textarea,
} from 'ant-design-vue';

import { useVbenVxeGrid } from '#/adapter/vxe-table';
import {
  delTaskLogger,
  exportTaskLogger,
  listTaskLogger,
} from '#/api/owl/taskLogger';
import { commonDownloadExcel } from '#/utils/file/download';

import { columns, querySchema } from './data';

const errorDialogVisible = ref(false);
const errorDetailContent = ref('');

const formOptions: VbenFormProps = {
  commonConfig: {
    labelWidth: 80,
    componentProps: {
      allowClear: true,
    },
  },
  schema: querySchema(),
  wrapperClass: 'grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4',
};

const gridOptions: VxeGridProps = {
  checkboxConfig: {
    highlight: true,
    reserve: true,
  },
  columns,
  height: 'auto',
  keepSource: true,
  pagerConfig: {},
  proxyConfig: {
    ajax: {
      query: async ({ page }, formValues = {}) => {
        return await listTaskLogger({
          pageNum: page.currentPage,
          pageSize: page.pageSize,
          taskRunType: '2,3',
          ...formValues,
        });
      },
    },
  },
  rowConfig: {
    keyField: 'logicId',
  },
  id: 'owl-task-logger-index',
};

const [BasicTable, tableApi] = useVbenVxeGrid({
  formOptions,
  gridOptions,
});

// 显示错误详情弹窗
function handleErrorMsg(errorInfo: string) {
  errorDetailContent.value = errorInfo || '暂无错误信息';
  errorDialogVisible.value = true;
}

// 复制错误详情
function copyErrorDetail() {
  if (errorDetailContent.value) {
    navigator.clipboard
      .writeText(errorDetailContent.value)
      .then(() => {
        message.success('错误详情已复制到剪贴板');
      })
      .catch(() => {
        // 如果 navigator.clipboard 不可用，使用传统方法
        const textarea = document.createElement('textarea');
        textarea.value = errorDetailContent.value;
        document.body.append(textarea);
        textarea.select();
        document.execCommand('copy');
        textarea.remove();
        message.success('错误详情已复制到剪贴板');
      });
  }
}

async function handleDelete(row: any) {
  Modal.confirm({
    title: '提示',
    content: `是否确认删除任务日志管理编号为"${row.taskId}"的数据项？`,
    okText: '确定',
    cancelText: '取消',
    onOk: async () => {
      await delTaskLogger([row.taskId]);
      await tableApi.query();
    },
  });
}

function handleMultiDelete() {
  const rows = tableApi.grid.getCheckboxRecords();
  const ids = rows.map((row: any) => row.logicId);
  if (ids.length === 0) {
    return;
  }
  Modal.confirm({
    title: '提示',
    okType: 'danger',
    content: `确认删除选中的${ids.length}条记录吗？`,
    onOk: async () => {
      await delTaskLogger(ids);
      await tableApi.query();
    },
  });
}

// 导出按钮操作
function handleExport() {
  commonDownloadExcel(
    exportTaskLogger,
    '任务日志管理',
    tableApi.formApi.form.values,
  );
}
</script>

<template>
  <Page auto-content-height>
    <BasicTable table-title="任务日志管理列表">
      <template #toolbar-tools>
        <Space>
          <Button danger @click="handleMultiDelete">批量删除</Button>
          <Button @click="handleExport">导出</Button>
        </Space>
      </template>
      <template #errorMsg="{ row }">
        <Button
          v-if="row.errorMsg"
          type="link"
          @click.stop="handleErrorMsg(row.errorMsg)"
        >
          错误详情
        </Button>
      </template>
      <template #errorStackInfo="{ row }">
        <Button
          v-if="row.errorStackInfo"
          type="link"
          @click.stop="handleErrorMsg(row.errorStackInfo)"
        >
          错误详情
        </Button>
      </template>
      <template #action="{ row }">
        <Space>
          <Popconfirm title="确定删除吗？" @confirm="handleDelete(row)">
            <Button danger type="link" @click.stop="">删除</Button>
          </Popconfirm>
        </Space>
      </template>
    </BasicTable>

    <!-- 错误详情弹出框 -->
    <Modal
      v-model:open="errorDialogVisible"
      title="错误详情"
      width="70%"
      @ok="errorDialogVisible = false"
      @cancel="errorDialogVisible = false"
    >
      <div class="error-detail-container">
        <Textarea
          v-model:value="errorDetailContent"
          :rows="20"
          readonly
          placeholder="暂无错误信息"
          class="error-detail-textarea"
        />
      </div>
      <template #footer>
        <Space>
          <Button type="primary" @click="copyErrorDetail">复制</Button>
          <Button @click="errorDialogVisible = false">关闭</Button>
        </Space>
      </template>
    </Modal>
  </Page>
</template>

<style scoped>
.error-detail-container {
  max-height: 500px;
  overflow-y: auto;
}

.error-detail-textarea {
  font-family: 'Courier New', monospace;
  font-size: 12px;
  line-height: 1.4;
}
</style>
