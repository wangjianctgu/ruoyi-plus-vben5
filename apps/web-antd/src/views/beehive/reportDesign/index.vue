<script setup lang="ts">
import type { VbenFormProps } from '@vben/common-ui';

import type { VxeGridProps } from '#/adapter/vxe-table';
import type { ReportDesign } from '#/api/beehive/reportDesign/model';

import { h, ref } from 'vue';
import { useRouter } from 'vue-router';

import { Page, useVbenModal } from '@vben/common-ui';
import { getVxePopupContainer } from '@vben/utils';

import {
  DeleteOutlined,
  DownloadOutlined,
  DownOutlined,
  EditOutlined,
  FileAddOutlined,
  FileTextOutlined,
  HistoryOutlined,
  ImportOutlined,
  SendOutlined,
  SettingOutlined,
} from '@ant-design/icons-vue';
import {
  Checkbox,
  Dropdown,
  Menu,
  MenuItem,
  message,
  Modal,
  Popconfirm,
  Space,
} from 'ant-design-vue';

import { useVbenVxeGrid } from '#/adapter/vxe-table';
import {
  batchExportFormula,
  batchGenerateFmlDesc,
  batchReportRelease,
  deleteReport,
  listReport,
} from '#/api/beehive/reportDesign';
import { getSsIdFromPath } from '#/utils/ssid';

import { columns, querySchema } from './data';
import BeeUploadModal from './modals/bee-upload-modal.vue';
import FormulaImportModal from './modals/formula-import-modal.vue';
import HistoryImportModal from './modals/history-import-modal.vue';
import LogViewModal from './modals/log-view-modal.vue';
import MakeBeeModal from './modals/make-bee-modal.vue';
import TemplateImportModal from './modals/template-import-modal.vue';

const router = useRouter();

// 表格选中的报表
const selections = ref<ReportDesign.ReportRecord[]>([]);

const formOptions: VbenFormProps = {
  schema: querySchema(),
  commonConfig: {
    labelWidth: 80,
    componentProps: {
      allowClear: true,
    },
  },
  wrapperClass: 'grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5',
};

const gridOptions: VxeGridProps = {
  checkboxConfig: {
    highlight: true,
    reserve: true,
    trigger: 'default',
  },
  columns,
  height: 'auto',
  keepSource: true,
  pagerConfig: {},
  proxyConfig: {
    ajax: {
      query: async ({ page }, formValues = {}) => {
        // 转换 isIncludeExtRp 为后端需要的格式
        const params = {
          pageNum: page.currentPage,
          pageSize: page.pageSize,
          ssId: getSsIdFromPath(),
          ...formValues,
        };
        return await listReport(params);
      },
    },
  },
  rowConfig: {
    keyField: 'reportId',
  },
  id: 'beehive-report-design-index',
};

const [BasicTable, tableApi] = useVbenVxeGrid({
  formOptions,
  gridOptions,
  gridEvents: {
    checkboxChange: () => {
      selections.value = tableApi.grid.getCheckboxRecords();
    },
    checkboxAll: () => {
      selections.value = tableApi.grid.getCheckboxRecords();
    },
  },
});

// Modal控制
const [TemplateImportModalInstance, templateImportApi] = useVbenModal({
  connectedComponent: TemplateImportModal,
});
const [BeeUploadModalInstance, beeUploadApi] = useVbenModal({
  connectedComponent: BeeUploadModal,
});
const [MakeBeeModalInstance, makeBeeApi] = useVbenModal({
  connectedComponent: MakeBeeModal,
});
const [HistoryImportModalInstance, historyImportApi] = useVbenModal({
  connectedComponent: HistoryImportModal,
});
const [FormulaImportModalInstance, formulaImportApi] = useVbenModal({
  connectedComponent: FormulaImportModal,
});
const [LogViewModalInstance, logViewApi] = useVbenModal({
  connectedComponent: LogViewModal,
});

// 新建报表
function handleAdd() {
  templateImportApi.setData({});
  templateImportApi.open();
}

// 编辑报表
function handleEdit(row: ReportDesign.ReportRecord) {
  router.push({
    path: 'view',
    query: { reportId: row.reportId },
  });
}

// 删除报表
function handleDelete(row: ReportDesign.ReportRecord) {
  const deletePhysicalTable = ref(false);

  Modal.confirm({
    title: '删除确认',
    content: () =>
      h('div', {}, [
        h('p', {}, `确认删除报表编号为"${row.reportId}"的数据项?`),
        h(
          'div',
          { style: { marginTop: '15px' } },
          h(
            Checkbox,
            {
              checked: deletePhysicalTable.value,
              'onUpdate:checked': (val: boolean) => {
                deletePhysicalTable.value = val;
              },
            },
            () => '同时删除物理表',
          ),
        ),
      ]),
    okType: 'danger',
    okText: '确定',
    cancelText: '取消',
    onOk: async () => {
      try {
        await deleteReport(row.reportId, deletePhysicalTable.value ? 'Y' : 'N');
        message.success('删除成功');
        await tableApi.query();
      } catch (error) {
        message.error('删除失败');
        throw error;
      }
    },
  });
}

// 制度升级
function handleLevelSettings() {
  beeUploadApi.setData({});
  beeUploadApi.open();
}

// 生成制度
function handleCreateFormula() {
  if (selections.value.length === 0) {
    message.warning('请至少选择一条报表记录');
    return;
  }
  makeBeeApi.setData({
    selections: selections.value,
    makeType: 'new',
  });
  makeBeeApi.open();
}

// 生成历史制度
function handleHistoryCheck() {
  if (selections.value.length === 0) {
    message.warning('请至少选择一条报表记录');
    return;
  }
  makeBeeApi.setData({
    selections: selections.value,
    makeType: 'history',
  });
  makeBeeApi.open();
}

// 历史口径导入
function handleImport() {
  historyImportApi.setData({});
  historyImportApi.open();
}

// 非制度公式导出
async function handleNonSystemExport() {
  if (selections.value.length === 0) {
    message.warning('请至少选择一条报表记录');
    return;
  }

  Modal.confirm({
    title: '导出确认',
    content: '确认导出选中报表的非制度公式？',
    onOk: async () => {
      const reportIds = selections.value.map((report) => report.reportId);
      const hide = message.loading('正在导出公式，请稍候...', 0);
      try {
        const response = await batchExportFormula(getSsIdFromPath(), reportIds);
        // 创建下载链接
        const blob = new Blob([response as any], { type: 'application/zip' });
        const link = document.createElement('a');
        link.href = window.URL.createObjectURL(blob);
        const today = new Date();
        const dateStr =
          today.getFullYear() +
          String(today.getMonth() + 1).padStart(2, '0') +
          String(today.getDate()).padStart(2, '0');
        link.download = `${getSsIdFromPath()}_formula_${dateStr}.zip`;
        link.click();
        window.URL.revokeObjectURL(link.href);
        message.success('非制度公式导出成功');
      } catch {
        message.error('导出失败，请稍后重试');
      } finally {
        hide();
      }
    },
  });
}

// 公式导入
function handleSystemImport() {
  formulaImportApi.setData({});
  formulaImportApi.open();
}

// 一键发布
async function handleOneClickPublish() {
  if (selections.value.length === 0) {
    message.warning('请至少选择一条报表记录');
    return;
  }

  Modal.confirm({
    title: '发布确认',
    content: '确认一键发布选中的报表？发布后报表将生效，请谨慎操作！',
    onOk: async () => {
      const reportIds = selections.value.map((report) => report.reportId);
      const hide = message.loading('正在发布报表，请稍候...', 0);
      try {
        const threadId = await batchReportRelease(getSsIdFromPath(), reportIds);
        hide();
        message.success('报表开始发布，请稍后查看日志');
        if (threadId) {
          showLogDialog(threadId, 'publish', '报表发布');
        }
      } catch {
        hide();
        message.error('发布请求发送失败');
      }
    },
  });
}

// 日志查看
function handleViewLog() {
  logViewApi.setData({ type: 'view' });
  logViewApi.open();
}

// 生成公式描述
async function handleReportDescription() {
  if (selections.value.length === 0) {
    message.warning('请至少选择一条报表记录');
    return;
  }

  Modal.confirm({
    title: '生成确认',
    content: '确认生成选中报表的公式描述？',
    onOk: async () => {
      const reportIds = selections.value.map((report) => report.reportId);
      const hide = message.loading('正在生成公式描述，请稍候...', 0);
      try {
        const threadId = await batchGenerateFmlDesc(reportIds);
        hide();
        message.success('公式描述开始生成，请稍后查看日志');
        if (threadId) {
          showLogDialog(threadId, 'formula_desc', '公式描述生成');
        }
      } catch {
        hide();
        message.error('生成请求发送失败');
      }
    },
  });
}

// 显示日志对话框
function showLogDialog(threadId: string, type: string, name: string) {
  // 存储日志信息到localStorage
  const logInfo = {
    threadId,
    type,
    name,
    timestamp: new Date().toISOString(),
  };
  localStorage.setItem(`${type}_thread_id`, JSON.stringify(logInfo));
  logViewApi.setData({ threadId, type });
  logViewApi.open();
}

// 批量操作菜单点击
function handleBatchCommand(_event: { key: string }) {
  if (selections.value.length === 0) {
    message.warning('请至少选择一条记录');
    return;
  }
  // 根据key执行对应操作
  const key = _event.key;
  if (key === 'batchPublish') {
    handleOneClickPublish();
  } else if (key === 'batchExport') {
    handleNonSystemExport();
  }
}
</script>

<template>
  <Page :auto-content-height="true">
    <BasicTable table-title="报表定制">
      <template #toolbar-tools>
        <Space wrap>
          <!-- 新建 -->
          <a-button
            type="primary"
            v-access:code="['beehive:report:add']"
            @click="handleAdd"
          >
            <template #icon><FileAddOutlined /></template>
            新建
          </a-button>

          <!-- 制度升级 -->
          <a-button
            v-access:code="['beehive:report:edit']"
            @click="handleLevelSettings"
          >
            <template #icon><SettingOutlined /></template>
            制度升级
          </a-button>

          <!-- 生成制度 -->
          <a-button
            v-access:code="['beehive:report:edit']"
            @click="handleCreateFormula"
          >
            <template #icon><DownloadOutlined /></template>
            生成制度
          </a-button>

          <!-- 批量操作下拉菜单 -->
          <Dropdown>
            <a-button>
              批量操作
              <DownOutlined />
            </a-button>
            <template #overlay>
              <Menu @click="handleBatchCommand">
                <MenuItem
                  key="batchPublish"
                  v-access:code="['beehive:report:public']"
                >
                  批量发布
                </MenuItem>
                <MenuItem
                  key="batchExport"
                  v-access:code="['beehive:report:export']"
                >
                  批量导出
                </MenuItem>
              </Menu>
            </template>
          </Dropdown>

          <!-- 生成历史制度 -->
          <a-button
            v-access:code="['beehive:report:edit']"
            @click="handleHistoryCheck"
          >
            <template #icon><HistoryOutlined /></template>
            生成历史制度
          </a-button>

          <!-- 历史口径导入 -->
          <a-button
            v-access:code="['beehive:report:import']"
            @click="handleImport"
          >
            <template #icon><ImportOutlined /></template>
            历史口径导入
          </a-button>

          <!-- 非制度公式导出 -->
          <a-button
            v-access:code="['beehive:report:export']"
            @click="handleNonSystemExport"
          >
            <template #icon><FileTextOutlined /></template>
            非制度公式导出
          </a-button>

          <!-- 公式导入 -->
          <a-button
            v-access:code="['beehive:report:import']"
            @click="handleSystemImport"
          >
            <template #icon><ImportOutlined /></template>
            公式导入
          </a-button>

          <!-- 一键发布 -->
          <a-button
            type="primary"
            v-access:code="['beehive:report:public']"
            @click="handleOneClickPublish"
          >
            <template #icon><SendOutlined /></template>
            一键发布
          </a-button>

          <!-- 日志查看 -->
          <a-button
            v-access:code="['beehive:report:view']"
            @click="handleViewLog"
          >
            <template #icon><FileTextOutlined /></template>
            日志查看
          </a-button>

          <!-- 生成公式描述 -->
          <a-button
            v-access:code="['beehive:report:edit']"
            @click="handleReportDescription"
          >
            <template #icon><FileTextOutlined /></template>
            生成公式描述
          </a-button>
        </Space>
      </template>

      <template #action="{ row }">
        <Space>
          <ghost-button
            v-access:code="['beehive:report:edit']"
            @click.stop="handleEdit(row)"
          >
            <template #icon><EditOutlined /></template>
            编辑
          </ghost-button>
          <Popconfirm
            :get-popup-container="getVxePopupContainer"
            placement="left"
            title="确认删除？"
            @confirm="handleDelete(row)"
          >
            <ghost-button
              danger
              v-access:code="['beehive:report:remove']"
              @click.stop=""
            >
              <template #icon><DeleteOutlined /></template>
              删除
            </ghost-button>
          </Popconfirm>
        </Space>
      </template>
    </BasicTable>

    <!-- 模板导入弹窗 -->
    <TemplateImportModalInstance @reload="tableApi.query()" />

    <!-- 制度升级弹窗 -->
    <BeeUploadModalInstance @success="showLogDialog" />

    <!-- 生成制度弹窗 -->
    <MakeBeeModalInstance />

    <!-- 历史口径导入弹窗 -->
    <HistoryImportModalInstance @success="showLogDialog" />

    <!-- 公式导入弹窗 -->
    <FormulaImportModalInstance @success="showLogDialog" />

    <!-- 日志查看弹窗 -->
    <LogViewModalInstance />
  </Page>
</template>
