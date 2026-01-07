<script setup lang="ts">
import { computed, ref, watch } from 'vue';

import {
  DownloadOutlined,
  PlusOutlined,
  UploadOutlined,
} from '@ant-design/icons-vue';
import {
  Button,
  Form,
  Input,
  message,
  Modal,
  Table,
  Upload,
} from 'ant-design-vue';

import {
  getAdjustmentReasonList,
  insertAdjustmentReason,
} from '#/api/beehive/dataFill';
import { ossUpload } from '#/api/system/oss';

interface Props {
  visible: boolean;
  reportInfo: {
    bankId: string;
    dataDate: string;
    reportId: string;
  };
}

const props = defineProps<Props>();
const emit = defineEmits(['update:visible', 'reasonAdded', 'close']);

const loading = ref(false);
const submitting = ref(false);
const adjustReasonList = ref<any[]>([]);
const fileList = ref<any[]>([]);
const memo = ref('');

const dialogVisible = computed({
  get: () => props.visible,
  set: (val) => emit('update:visible', val),
});

const columns = [
  { title: '用户', dataIndex: 'userId', width: 120 },
  { title: '时间', dataIndex: 'createTime', width: 180 },
  { title: '描述', dataIndex: 'theMemo' },
  { title: '文件名', dataIndex: 'fileName', width: 200 },
  { title: '操作', key: 'action', width: 80, fixed: 'right' as const },
];

async function loadAdjustReasons() {
  if (
    !props.reportInfo.reportId ||
    !props.reportInfo.bankId ||
    !props.reportInfo.dataDate
  ) {
    return;
  }

  try {
    loading.value = true;
    const res = await getAdjustmentReasonList({
      reportId: props.reportInfo.reportId,
      bankId: props.reportInfo.bankId,
      dataDate: props.reportInfo.dataDate,
      pageNum: 1,
      pageSize: 50,
    });
    adjustReasonList.value = res.rows || res.data || [];
  } catch (error: any) {
    message.error(`加载调整原因失败: ${error.message}`);
  } finally {
    loading.value = false;
  }
}

async function handleSubmit() {
  if (!memo.value && fileList.value.length === 0) {
    message.warning('请输入原因或选择文件');
    return;
  }

  try {
    submitting.value = true;
    let ossId: string | undefined;
    let fileName: string | undefined;

    if (fileList.value.length > 0) {
      const file = fileList.value[0].originFileObj;
      const uploadRes: any = await ossUpload(file);
      if (uploadRes && uploadRes.data) {
        ossId = uploadRes.data.ossId;
        fileName = uploadRes.data.fileName;
      }
    }

    await insertAdjustmentReason({
      reportId: props.reportInfo.reportId,
      bankId: props.reportInfo.bankId,
      dataDate: props.reportInfo.dataDate,
      theMemo: memo.value,
      ossId,
      fileName,
    });

    message.success('添加成功');
    memo.value = '';
    fileList.value = [];
    loadAdjustReasons();
    emit('reasonAdded');
  } catch (error: any) {
    message.error(`提交失败: ${error.message}`);
  } finally {
    submitting.value = false;
  }
}

function handleDownload(row: any) {
  if (!row.ossId) return;
  // Use institutional download helper if available, or direct link
  window.open(`/api/resource/oss/download/${row.ossId}`);
}

function handleClose() {
  dialogVisible.value = false;
  emit('close');
}

watch(
  () => props.visible,
  (newVal) => {
    if (newVal) {
      loadAdjustReasons();
      memo.value = '';
      fileList.value = [];
    }
  },
);
</script>

<template>
  <Modal
    v-model:visible="dialogVisible"
    title="调整原因"
    width="800px"
    @cancel="handleClose"
  >
    <div class="flex flex-col gap-4">
      <Table
        :columns="columns"
        :data-source="adjustReasonList"
        :loading="loading"
        size="middle"
        :pagination="false"
        :scroll="{ y: 300 }"
      >
        <template #bodyCell="{ column, record }">
          <template v-if="column.key === 'action'">
            <Button
              v-if="record.ossId"
              type="link"
              size="small"
              @click="handleDownload(record)"
            >
              <template #icon><DownloadOutlined /></template>
            </Button>
          </template>
        </template>
      </Table>

      <div class="border-t pt-4">
        <Form layout="vertical">
          <Form.Item label="新增原因描述">
            <Input.TextArea
              v-model:value="memo"
              placeholder="请输入调整原因描述"
              :rows="3"
            />
          </Form.Item>
          <Form.Item label="附件上传">
            <div class="flex gap-2">
              <Upload
                v-model:file-list="fileList"
                :max-count="1"
                :before-upload="() => false"
                class="flex-1"
              >
                <Button>
                  <template #icon><UploadOutlined /></template>
                  选择文件
                </Button>
              </Upload>
              <Button
                type="primary"
                :loading="submitting"
                @click="handleSubmit"
              >
                <template #icon><PlusOutlined /></template>
                添加原因
              </Button>
            </div>
          </Form.Item>
        </Form>
      </div>
    </div>
    <template #footer>
      <Button @click="handleClose">关闭</Button>
    </template>
  </Modal>
</template>
