<script setup lang="ts">
import type { FilePath } from '#/api/owl/filePath/model';
import type { Files } from '#/api/owl/files/model';

import { ref } from 'vue';

import { Page, useVbenModal } from '@vben/common-ui';
import { getVxePopupContainer } from '@vben/utils';

import {
  Button,
  Form,
  Input,
  message,
  Modal,
  Popconfirm,
  Space,
  Table,
  Upload,
} from 'ant-design-vue';

import { useVbenVxeGrid, vxeCheckboxChecked } from '#/adapter/vxe-table';
import {
  addFilePath,
  delFilePath,
  exportFilePath,
  getFilePath,
  listFilePath,
  updateFilePath,
} from '#/api/owl/filePath';
import { delFiles, downloadFile, listFiles, uploadFile } from '#/api/owl/files';

const FormItem = Form.Item;
const { TextArea } = Input;

// 上传相关
const uploading = ref(false);
const fileList = ref<any[]>([]);
const supplementData = ref({
  owlfile: 'D:/Upload/data',
  filePathId: '',
});

// 按钮loading
const buttonLoading = ref(false);

// 遮罩层
const loading = ref(false);
const filesLoading = ref(false);

// 选中的文件路径
const selectedPath = ref('');
const selectedPathId = ref<string | null>(null);

// 弹出层标题
const title = ref('');
const fileTitle = ref('');

// 是否显示弹出层
const open = ref(false);
const fileOpen = ref(false);

// 弹出层类型 add 新增 update 修改
const openType = ref('');

// 表单参数
const form = ref<Partial<FilePath>>({});

// 文件表单参数
const fileForm = ref({
  file: undefined as File | undefined,
});

// 表单校验
const rules = {
  filePathId: [{ required: true, message: '文件路径编号不能为空', trigger: 'blur' }],
  realFilePath: [{ required: true, message: '实际文件路径不能为空', trigger: 'blur' }],
  filePathDesc: [{ required: true, message: '文件路径说明不能为空', trigger: 'blur' }],
};

// 搜索表单数据
const searchForm = ref({
  filePathId: '',
  realFilePath: '',
  filePathDesc: '',
});

// 左侧：文件路径表格
const filePathColumns = [
  {
    type: 'checkbox',
    width: 50,
  },
  {
    title: '文件路径编号',
    field: 'filePathId',
    width: 150,
  },
  {
    title: '实际文件路径',
    field: 'realFilePath',
    width: 200,
  },
  {
    title: '文件路径说明',
    field: 'filePathDesc',
    width: 200,
  },
  {
    title: '操作',
    field: 'action',
    width: 150,
    fixed: 'right',
    slots: { default: 'filePathAction' },
  },
];

const [FilePathTable, filePathTableApi] = useVbenVxeGrid({
  gridOptions: {
    checkboxConfig: {
      highlight: true,
      reserve: true,
    },
    columns: filePathColumns,
    height: 'auto',
    keepSource: true,
    pagerConfig: {},
    proxyConfig: {
      ajax: {
        query: async ({ page }, formValues = {}) => {
          return await listFilePath({
            pageNum: page.currentPage,
            pageSize: page.pageSize,
            ...formValues,
          });
        },
      },
    },
    rowConfig: {
      keyField: 'filePathId',
      isCurrent: true,
      isHover: true,
    },
    id: 'owl-file-path-index',
  },
});

// 搜索按钮操作
function handleSearch() {
  filePathTableApi.query();
}

// 重置按钮操作
function handleReset() {
  searchForm.value = {
    filePathId: '',
    realFilePath: '',
    filePathDesc: '',
  };
  filePathTableApi.query();
}

// 右侧：文件表格
const filesColumns = [
  {
    type: 'checkbox',
    width: 50,
  },
  {
    title: '文件名',
    field: 'fileName',
    width: 150,
  },
  {
    title: '类型',
    field: 'fileSuffix',
    width: 80,
  },
  {
    title: '大小',
    field: 'fileSize',
    width: 100,
  },
  {
    title: '修改时间',
    field: 'updateTime',
    width: 160,
  },
  {
    title: '操作',
    field: 'action',
    width: 150,
    fixed: 'right',
    slots: { default: 'filesAction' },
  },
];

const [FilesTable, filesTableApi] = useVbenVxeGrid({
  gridOptions: {
    checkboxConfig: {
      highlight: true,
      reserve: true,
    },
    columns: filesColumns,
    height: 'auto',
    keepSource: true,
    pagerConfig: {},
    proxyConfig: {
      ajax: {
        query: async ({ page }) => {
          if (!selectedPathId.value) {
            return { rows: [], total: 0 };
          }
          return await listFiles({
            pageNum: page.currentPage,
            pageSize: page.pageSize,
            filePathId: selectedPathId.value,
          });
        },
      },
    },
    rowConfig: {
      keyField: 'ofId',
    },
    id: 'owl-files-index',
  },
});

// 处理行双击事件
function handleRowDblClick(row: FilePath) {
  selectedPath.value = row.realFilePath || '';
  selectedPathId.value = row.filePathId || null;
  supplementData.value = {
    owlfile: row.realFilePath || '',
    filePathId: row.filePathId || '',
  };
  filesTableApi.query();
}

// 取消按钮
function handleCancel() {
  open.value = false;
  openType.value = '';
  resetForm();
}

// 文件取消按钮
function handleFileCancel() {
  fileOpen.value = false;
  resetFileForm();
}

// 表单重置
function resetForm() {
  form.value = {};
}

// 文件表单重置
function resetFileForm() {
  fileForm.value = {
    file: undefined,
  };
  fileList.value = [];
}

// 新增按钮操作
function handleAdd() {
  resetForm();
  open.value = true;
  openType.value = 'add';
  title.value = '添加文件路径信息';
}

// 修改按钮操作
async function handleUpdate(row?: FilePath) {
  const filePathId =
    row?.filePathId ||
    filePathTableApi.grid.getCheckboxRecords()[0]?.filePathId;

  if (!filePathId) {
    message.warning('请选择要修改的记录');
    return;
  }

  loading.value = true;
  try {
    const response = await getFilePath(filePathId);
    form.value = response;
    open.value = true;
    openType.value = 'update';
    title.value = '修改文件路径信息';
  } finally {
    loading.value = false;
  }
}

// 提交按钮
async function submitForm() {
  buttonLoading.value = true;
  try {
    if (openType.value === 'update' && form.value.filePathId) {
      await updateFilePath(form.value);
      message.success('修改成功');
    } else {
      await addFilePath(form.value);
      message.success('新增成功');
    }
    open.value = false;
    openType.value = '';
    filePathTableApi.query();
  } finally {
    buttonLoading.value = false;
  }
}

// 文件提交按钮
async function fileSubmitForm() {
  if (!fileForm.value.file) {
    message.warning('请选择要上传的文件');
    return;
  }

  uploading.value = true;
  try {
    await uploadFile(fileForm.value.file, supplementData.value);
    message.success('上传成功');
    fileOpen.value = false;
    if (selectedPathId.value) {
      filesTableApi.query();
    }
  } finally {
    uploading.value = false;
  }
}

// 删除按钮操作
async function handleDelete(row?: FilePath) {
  const filePathIds =
    row?.filePathId ||
    filePathTableApi.grid
      .getCheckboxRecords()
      .map((r: FilePath) => r.filePathId)
      .filter((id): id is string => id !== undefined);

  if (!filePathIds || filePathIds.length === 0) {
    message.warning('请选择要删除的记录');
    return;
  }

  Modal.confirm({
    title: '提示',
    okType: 'danger',
    content: `确认删除选中的${filePathIds.length}条记录吗？`,
    onOk: async () => {
      await delFilePath(filePathIds);
      message.success('删除成功');
      filePathTableApi.query();
    },
  });
}

// 删除文件按钮操作
async function handleFilesDelete(row?: Files) {
  const ofIds =
    row?.ofId ||
    filesTableApi.grid.getCheckboxRecords().map((r: Files) => r.ofId);

  if (!ofIds || ofIds.length === 0) {
    message.warning('请选择要删除的文件');
    return;
  }

  Modal.confirm({
    title: '提示',
    okType: 'danger',
    content: `确认删除选中的${ofIds.length}个文件吗？`,
    onOk: async () => {
      await delFiles(ofIds);
      message.success('删除成功');
      filesTableApi.query();
    },
  });
}

// 下载文件操作
async function handleDownload(row: Files) {
  if (!row.ofId) {
    message.warning('文件ID不能为空');
    return;
  }

  filesLoading.value = true;
  try {
    const blob = await downloadFile(row.ofId);
    const link = document.createElement('a');
    let fileName = row.originalName || row.fileName || `file_${row.ofId}`;
    if (row.fileSuffix && !fileName.endsWith(row.fileSuffix)) {
      fileName += '.' + row.fileSuffix;
    }
    link.href = URL.createObjectURL(blob);
    link.download = fileName;
    link.click();
    URL.revokeObjectURL(link.href);
    message.success('下载成功');
  } catch (error) {
    message.error('下载失败');
  } finally {
    filesLoading.value = false;
  }
}

// 导出按钮操作
function handleExport() {
  Modal.confirm({
    title: '提示',
    content: '确认导出文件路径管理数据吗？',
    onOk: async () => {
      const blob = await exportFilePath(filePathTableApi.formApi.form.values);
      const link = document.createElement('a');
      link.href = URL.createObjectURL(blob);
      link.download = `filePath_${Date.now()}.xlsx`;
      link.click();
      URL.revokeObjectURL(link.href);
      message.success('导出成功');
    },
  });
}

// 文件按钮操作
function handleFile() {
  if (!selectedPathId.value) {
    message.warning('请先双击左侧选择路径');
    return;
  }
  resetFileForm();
  fileOpen.value = true;
  fileTitle.value = '上传文件';
}

// 上传文件处理
function handleUploadChange(info: any) {
  if (info.file.status === 'done') {
    message.success('上传成功');
  } else if (info.file.status === 'error') {
    message.error('上传失败');
  }
}

function handleBeforeUpload(file: File) {
  fileForm.value.file = file;
  return false;
}

// 格式化文件大小
function formatFileSize(size?: number) {
  if (!size) return '0 B';
  const units = ['B', 'KB', 'MB', 'GB'];
  let index = 0;
  let fileSize = size;
  while (fileSize >= 1024 && index < units.length - 1) {
    fileSize /= 1024;
    index++;
  }
  return `${fileSize.toFixed(2)} ${units[index]}`;
}
</script>

<template>
  <Page auto-content-height>
    <div class="file-path-container">
      <!-- 双栏布局 -->
      <div class="table-container">
        <!-- 左侧：本地文件路径管理 -->
        <div class="left-panel">
          <div class="panel-title">本地文件路径管理</div>
          <div class="search-area">
            <div class="search-row">
              <Input
                v-model:value="searchForm.filePathId"
                placeholder="请输入文件路径编号"
                allowClear
                class="search-input"
                @pressEnter="handleSearch"
              />
              <Input
                v-model:value="searchForm.realFilePath"
                placeholder="请输入实际文件路径"
                allowClear
                class="search-input"
                @pressEnter="handleSearch"
              />
              <Input
                v-model:value="searchForm.filePathDesc"
                placeholder="请输入文件路径说明"
                allowClear
                class="search-input"
                @pressEnter="handleSearch"
              />
              <a-button type="primary" @click="handleSearch">
                <SearchOutlined />
                搜索
              </a-button>
              <a-button @click="handleReset">
                <ReloadOutlined />
                重置
              </a-button>
            </div>
          </div>
          <FilePathTable table-title="文件路径列表">
            <template #toolbar-tools>
              <Space>
                <a-button type="primary" @click="handleAdd">新增</a-button>
                <a-button
                  :disabled="!vxeCheckboxChecked(filePathTableApi)"
                  @click="handleUpdate"
                >
                  修改
                </a-button>
                <a-button
                  :disabled="!vxeCheckboxChecked(filePathTableApi)"
                  danger
                  @click="handleDelete"
                >
                  删除
                </a-button>
                <a-button @click="handleExport">导出</a-button>
              </Space>
            </template>
            <template #filePathAction="{ row }">
              <Space>
                <ghost-button @click="handleUpdate(row)">修改</ghost-button>
                <Popconfirm
                  :get-popup-container="getVxePopupContainer"
                  placement="left"
                  title="确认删除？"
                  @confirm="handleDelete(row)"
                >
                  <ghost-button danger @click.stop="">删除</ghost-button>
                </Popconfirm>
              </Space>
            </template>
          </FilePathTable>
        </div>

        <!-- 右侧：文件管理 -->
        <div class="right-panel">
          <div class="panel-title">文件管理</div>
          <div class="selected-path-info">
            <span>当前路径: </span>
            <span v-if="selectedPath" class="path-text">{{ selectedPath }}</span>
            <span v-else class="path-hint">请双击左侧选择路径</span>
          </div>
          <FilesTable table-title="文件列表">
            <template #toolbar-tools>
              <Space>
                <a-button
                  type="primary"
                  :disabled="!selectedPathId"
                  @click="handleFile"
                >
                  上传文件
                </a-button>
                <a-button
                  :disabled="!vxeCheckboxChecked(filesTableApi)"
                  danger
                  @click="handleFilesDelete"
                >
                  删除
                </a-button>
              </Space>
            </template>
            <template #fileSize="{ row }">
              {{ formatFileSize(row.fileSize) }}
            </template>
            <template #filesAction="{ row }">
              <Space>
                <ghost-button @click="handleDownload(row)">下载</ghost-button>
                <Popconfirm
                  :get-popup-container="getVxePopupContainer"
                  placement="left"
                  title="确认删除？"
                  @confirm="handleFilesDelete(row)"
                >
                  <ghost-button danger @click.stop="">删除</ghost-button>
                </Popconfirm>
              </Space>
            </template>
          </FilesTable>
        </div>
      </div>
    </div>

    <!-- 添加或修改文件路径信息对话框 -->
    <Modal v-model:open="open" :title="title" width="500px" @ok="submitForm">
      <Form ref="formRef" :model="form" :rules="rules" :label-col="{ span: 6 }">
        <FormItem label="文件路径编号" name="filePathId">
          <Input
            v-model:value="form.filePathId"
            placeholder="请输入文件路径编号"
            :disabled="openType === 'update'"
          />
        </FormItem>
        <FormItem label="实际文件路径" name="realFilePath">
          <Input
            v-model:value="form.realFilePath"
            placeholder="请输入实际文件路径"
          />
        </FormItem>
        <FormItem label="文件路径说明" name="filePathDesc">
          <TextArea
            v-model:value="form.filePathDesc"
            placeholder="请输入文件路径说明"
            :rows="4"
          />
        </FormItem>
      </Form>
    </Modal>

    <!-- 上传文件对话框 -->
    <Modal
      v-model:open="fileOpen"
      :title="fileTitle"
      width="500px"
      @ok="fileSubmitForm"
    >
      <Form :label-col="{ span: 6 }">
        <FormItem label="文件名">
          <Upload
            v-model:file-list="fileList"
            :before-upload="handleBeforeUpload"
            :disabled="uploading"
          >
            <a-button>
              <UploadOutlined />
              选择文件
            </a-button>
          </Upload>
        </FormItem>
        <FormItem v-if="selectedPath" label="保存路径">
          <span>{{ selectedPath }}</span>
        </FormItem>
      </Form>
    </Modal>
  </Page>
</template>

<style scoped>
.file-path-container {
  padding: 16px;
}

.table-container {
  display: flex;
  gap: 16px;
  min-height: 700px;
}

.left-panel {
  flex: 0 0 65%;
  background: #fff;
  border-radius: 4px;
  padding: 16px;
}

.right-panel {
  flex: 0 0 35%;
  background: #fff;
  border-radius: 4px;
  padding: 16px;
}

.panel-title {
  font-size: 16px;
  font-weight: bold;
  margin-bottom: 16px;
}

.search-area {
  margin-bottom: 16px;
  padding: 16px;
  background: #f9f9f9;
  border-radius: 4px;
}

.search-row {
  display: flex;
  gap: 12px;
  align-items: center;
}

.search-input {
  flex: 1;
  min-width: 0;
}

.selected-path-info {
  margin-bottom: 16px;
  padding: 8px 12px;
  background: #f5f5f5;
  border-radius: 4px;
  font-size: 14px;
}

.path-text {
  color: #1890ff;
  font-weight: 500;
}

.path-hint {
  color: #999;
  font-style: italic;
}
</style>