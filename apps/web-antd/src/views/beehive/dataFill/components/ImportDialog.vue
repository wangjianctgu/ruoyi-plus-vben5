<script setup lang="ts">
import { computed, ref, watch } from 'vue';

import { InboxOutlined, InfoCircleOutlined } from '@ant-design/icons-vue';
import { Button, Divider, message, Modal, Upload } from 'ant-design-vue';

import { importReport } from '#/api/beehive/dataFill';
import { getSsIdFromPath } from '#/utils/ssid';

interface Props {
  visible: boolean;
  reportId: string;
  dataDate: string;
  bankId: string;
  reportName?: string;
}

const props = withDefaults(defineProps<Props>(), {
  reportName: '',
});
const emit = defineEmits(['update:visible', 'importSuccess', 'close']);

const importing = ref(false);
const fileList = ref<any[]>([]);
const showModifyDetails = ref(false);
const modifyDetails = ref<Array<{ name: string; oldValue: string; value: string }>>([]);

const dialogVisible = computed({
  get: () => props.visible,
  set: (val) => emit('update:visible', val),
});

function handleCancel() {
  dialogVisible.value = false;
  fileList.value = [];
}

function handleClose() {
  emit('close');
}

async function handleSubmit() {
  if (fileList.value.length === 0) {
    message.warning('请选择要导入的 Excel 文件');
    return;
  }

  const file = fileList.value[0].originFileObj;

  // Validation
  const isExcel =
    file.type === 'application/vnd.ms-excel' ||
    file.type ===
      'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' ||
    file.name.endsWith('.xls') ||
    file.name.endsWith('.xlsx');

  if (!isExcel) {
    message.error('只能导入 Excel (.xls, .xlsx) 文件');
    return;
  }

  const isMoreThan10MB = file.size / 1024 / 1024 > 10;
  if (isMoreThan10MB) {
    message.error('文件大小不能超过 10MB');
    return;
  }

  try {
    importing.value = true;

    const ssId = getSsIdFromPath();
    const data = await importReport(
      file,
      ssId,
      props.reportId,
      props.dataDate,
      props.bankId,
    );

    // 处理导入成功
    handleImportSuccess(data);
  } catch (error: any) {
    message.error(`导入失败: ${error.message || '未知错误'}`);
  } finally {
    importing.value = false;
  }
}

function handleImportSuccess(data: any) {
  // 关闭导入对话框
  dialogVisible.value = false;
  fileList.value = [];

  // 触发成功事件，让父组件处理后续逻辑
  emit('importSuccess', {
    data,
    modifyList: data?.modifyList || [],
    cellTypeMismatchStr: data?.cellTypeMismatchStr,
  });

  if (data && data.modifyList && data.modifyList.length > 0) {
    // 有修改数据，显示成功消息
    message.success(`导入成功，共更新 ${data.modifyList.length} 条数据`);
    // 显示修改详情
    modifyDetails.value = data.modifyList;
    showModifyDetails.value = true;
  } else {
    message.success('导入成功');
  }

  // 检查是否有单元格类型不匹配的警告信息
  if (data && data.cellTypeMismatchStr) {
    message.warning(`单元格类型警告: ${data.cellTypeMismatchStr}`);
  }
}

function closeModifyDetails() {
  showModifyDetails.value = false;
  modifyDetails.value = [];
}

watch(
  () => props.visible,
  (newVal) => {
    if (newVal) {
      fileList.value = [];
    }
  },
);
</script>

<template>
  <Modal
    v-model:visible="dialogVisible"
    title="导入 Excel 数据"
    width="520px"
    @cancel="handleClose"
  >
    <div class="flex flex-col gap-4">
      <div
        class="rounded bg-gray-50 p-4 text-sm text-gray-600 dark:bg-gray-800 dark:text-gray-300"
      >
        <p>
          <strong>当前报表：</strong>{{ reportName || reportId }}
        </p>
        <p><strong>数据日期：</strong>{{ dataDate }}</p>
        <p><strong>机构代码：</strong>{{ bankId }}</p>
      </div>

      <Divider />

      <div>
        <h4 class="mb-2 flex items-center gap-2 font-medium">
          <InfoCircleOutlined class="text-blue-500" />
          导入说明
        </h4>
        <ul class="list-disc space-y-1 pl-5 text-sm text-gray-500">
          <li>请选择正确的 Excel 模版文件进行导入</li>
          <li>文件大小建议不要超过 10MB</li>
          <li>导入成功后，系统会将 Excel 中的数据覆盖当前填报数据</li>
          <li>建议在导入前先导出备份当前数据</li>
        </ul>
      </div>

      <Upload.Dragger
        v-model:file-list="fileList"
        name="file"
        :multiple="false"
        accept=".xls,.xlsx"
        :before-upload="() => false"
      >
        <p class="ant-upload-drag-icon">
          <InboxOutlined />
        </p>
        <p class="ant-upload-text">点击或拖拽文件到此区域上传</p>
        <p class="ant-upload-hint">仅支持 Excel (.xls, .xlsx) 格式文件</p>
      </Upload.Dragger>
    </div>

    <template #footer>
      <Button @click="handleCancel">取消</Button>
      <Button type="primary" :loading="importing" @click="handleSubmit">
        确认导入
      </Button>
    </template>
  </Modal>

  <!-- 修改详情弹窗 -->
  <Modal
    v-model:visible="showModifyDetails"
    title="导入数据修改详情"
    width="600px"
    :footer="null"
    @cancel="closeModifyDetails"
  >
    <div class="max-h-96 overflow-y-auto">
      <p class="mb-3 text-gray-600">以下数据已被修改:</p>
      <div
        v-for="(item, index) in modifyDetails"
        :key="index"
        class="flex items-center border-b border-gray-100 py-2"
      >
        <span class="min-w-28 font-bold text-gray-800">{{ item.name }}</span>
        <span class="ml-2 text-gray-400">{{ item.oldValue }}</span>
        <span class="mx-2 font-bold text-blue-500">→</span>
        <span class="font-bold text-green-500">{{ item.value }}</span>
      </div>
    </div>
  </Modal>
</template>
