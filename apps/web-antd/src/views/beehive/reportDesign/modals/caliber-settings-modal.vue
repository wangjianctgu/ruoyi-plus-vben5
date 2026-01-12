<script setup lang="ts">
import type { ReportDesign } from '#/api/beehive/reportDesign/model';

import { computed, ref } from 'vue';

import { useVbenModal } from '@vben/common-ui';

import {
  DeleteOutlined,
  EditOutlined,
  PlusOutlined,
} from '@ant-design/icons-vue';
import {
  Modal as AntModal,
  Button,
  DatePicker,
  Form,
  FormItem,
  InputNumber,
  message,
  Radio,
  RadioGroup,
  Select,
  SelectOption,
  Space,
  Table,
  Tag,
} from 'ant-design-vue';
import dayjs from 'dayjs';

import {
  deleteCaliber,
  setCaliber,
} from '#/api/beehive/reportDesign';
import { getSsIdFromPath } from '#/utils/ssid';

const emit = defineEmits<{
  saveSuccess: [];
}>();

const [Modal, modalApi] = useVbenModal({
  onOpenChange(isOpen) {
    if (isOpen) {
      const data = modalApi.getData<{
        caliberId?: string;
        caliberList: ReportDesign.Caliber[];
        reportId: string;
      }>();
      if (data) {
        reportId.value = data.reportId;
        caliberList.value = data.caliberList || [];
        // 默认显示列表视图
        isEditing.value = false;
        resetForm();
      }
    }
  },
});

const loading = ref(false);
const isEditing = ref(false); // 是否在编辑模式
const isNew = ref(true); // 是否为新增
const reportId = ref('');
const caliberList = ref<ReportDesign.Caliber[]>([]);

const form = ref({
  caliberId: '',
  reportId: '',
  startDate: dayjs(),
  endDate: dayjs('2099-12-31'),
  fixRows: 1,
  fixCols: 1,
  maxRows: 100,
  maxCols: 100,
  copyCaliber: 'N',
  lastCaliberId: '',
});

const modalTitle = computed(() => {
  if (!isEditing.value) {
    return '口径设置';
  }
  return isNew.value ? '新增口径' : '编辑口径';
});

const lastCaliber = computed(() => {
  if (caliberList.value.length > 0) {
    return caliberList.value[0];
  }
  return null;
});

// 表格列定义
const columns = [
  {
    title: '生效日期',
    key: 'dateRange',
    width: 200,
  },
  {
    title: '状态',
    dataIndex: 'htmlTemplate',
    key: 'status',
    width: 100,
  },
  {
    title: '操作',
    key: 'action',
    width: 150,
  },
];

function resetForm() {
  form.value = {
    caliberId: '',
    reportId: reportId.value,
    startDate: dayjs(),
    endDate: dayjs('2099-12-31'),
    fixRows: 1,
    fixCols: 1,
    maxRows: 100,
    maxCols: 100,
    copyCaliber: 'N',
    lastCaliberId: lastCaliber.value?.caliberId || '',
  };
}

// 新增口径
function handleAdd() {
  isEditing.value = true;
  isNew.value = true;
  resetForm();
}

// 编辑口径
function handleEdit(record: ReportDesign.Caliber) {
  isEditing.value = true;
  isNew.value = false;
  form.value = {
    caliberId: record.caliberId,
    reportId: record.reportId,
    startDate: dayjs(record.startDate),
    endDate: dayjs(record.endDate),
    fixRows: record.fixRows || 1,
    fixCols: record.fixCols || 1,
    maxRows: record.maxRows || 100,
    maxCols: record.maxCols || 100,
    copyCaliber: 'N',
    lastCaliberId: '',
  };
}

// 删除口径
function handleDelete(record: ReportDesign.Caliber) {
  AntModal.confirm({
    title: '确认删除',
    content: `确定要删除口径 "${record.startDate} ~ ${record.endDate}" 吗？`,
    okType: 'danger',
    onOk: async () => {
      loading.value = true;
      try {
        // 获取除当前口径外最新的口径
        const latestCaliber = caliberList.value
          .filter((item) => item.caliberId !== record.caliberId)
          .toSorted(
            (a, b) =>
              new Date(b.startDate).getTime() - new Date(a.startDate).getTime(),
          )[0];

        await deleteCaliber({
          ssid: getSsIdFromPath(),
          caliberId: record.caliberId,
          lastCaliberId: latestCaliber?.caliberId || '',
          lastEndDate: latestCaliber?.endDate || '2099-12-31',
        });
        message.success('删除成功');
        emit('saveSuccess');
        modalApi.close();
      } catch (error: any) {
        message.error(error.message || '删除失败');
      } finally {
        loading.value = false;
      }
    },
  });
}

// 返回列表
function handleBack() {
  isEditing.value = false;
  resetForm();
}

// 提交表单
async function handleSubmit() {
  loading.value = true;
  try {
    const params: ReportDesign.CaliberParams = {
      caliberId: isNew.value ? undefined : form.value.caliberId,
      reportId: reportId.value,
      startDate: form.value.startDate?.format('YYYY-MM-DD') || '',
      endDate: form.value.endDate?.format('YYYY-MM-DD') || '2099-12-31',
      fixRows: form.value.fixRows,
      fixCols: form.value.fixCols,
      maxRows: form.value.maxRows,
      maxCols: form.value.maxCols,
      copyCaliber: form.value.copyCaliber,
      lastCaliberId: form.value.lastCaliberId,
    };

    await setCaliber(params);
    message.success('保存成功');
    modalApi.close();
    emit('saveSuccess');
  } catch (error: any) {
    message.error(error.message || '保存失败');
  } finally {
    loading.value = false;
  }
}
</script>

<template>
  <Modal :title="modalTitle" class="w-[600px]">
    <div class="p-4">
      <!-- 口径列表视图 -->
      <template v-if="!isEditing">
        <div class="mb-4 flex items-center justify-between">
          <h4 class="m-0 text-base font-medium">口径列表</h4>
          <Button type="primary" size="small" @click="handleAdd">
            <template #icon><PlusOutlined /></template>
            新增口径
          </Button>
        </div>

        <Table
          :columns="columns"
          :data-source="caliberList"
          :pagination="false"
          row-key="caliberId"
          size="small"
          bordered
        >
          <template #bodyCell="{ column, record }">
            <template v-if="column.key === 'dateRange'">
              {{ record.startDate }} ~ {{ record.endDate }}
            </template>
            <template v-if="column.key === 'status'">
              <Tag v-if="record.htmlTemplate" color="success">已生效</Tag>
              <Tag v-else color="default">未生效</Tag>
            </template>
            <template v-if="column.key === 'action'">
              <Space>
                <Button type="link" size="small" @click="handleEdit(record)">
                  <template #icon><EditOutlined /></template>
                  编辑
                </Button>
                <Button
                  type="link"
                  size="small"
                  danger
                  @click="handleDelete(record)"
                >
                  <template #icon><DeleteOutlined /></template>
                  删除
                </Button>
              </Space>
            </template>
          </template>
        </Table>

        <div
          v-if="caliberList.length === 0"
          class="py-10 text-center text-gray-400"
        >
          暂无口径，请点击"新增口径"按钮添加
        </div>
      </template>

      <!-- 口径编辑表单 -->
      <template v-else>
        <Form :model="form" layout="vertical">
          <FormItem label="开始日期" required>
            <DatePicker
              v-model:value="form.startDate"
              format="YYYY-MM-DD"
              style="width: 100%"
              :disabled="!isNew"
            />
          </FormItem>

          <FormItem label="结束日期">
            <DatePicker
              v-model:value="form.endDate"
              format="YYYY-MM-DD"
              style="width: 100%"
              disabled
            />
          </FormItem>

          <div class="grid grid-cols-2 gap-4">
            <FormItem label="固定行数">
              <InputNumber
                v-model:value="form.fixRows"
                :min="0"
                :max="99"
                style="width: 100%"
              />
            </FormItem>

            <FormItem label="固定列数">
              <InputNumber
                v-model:value="form.fixCols"
                :min="0"
                :max="99"
                style="width: 100%"
              />
            </FormItem>

            <FormItem label="最大行数">
              <InputNumber
                v-model:value="form.maxRows"
                :min="1"
                :max="999"
                style="width: 100%"
              />
            </FormItem>

            <FormItem label="最大列数">
              <InputNumber
                v-model:value="form.maxCols"
                :min="1"
                :max="999"
                style="width: 100%"
              />
            </FormItem>
          </div>

          <FormItem v-if="isNew && caliberList.length > 0" label="复制口径">
            <RadioGroup v-model:value="form.copyCaliber">
              <Radio value="N">创建新口径</Radio>
              <Radio value="Y">复制现有口径</Radio>
            </RadioGroup>
          </FormItem>

          <FormItem v-if="isNew && form.copyCaliber === 'Y'" label="选择源口径">
            <Select
              v-model:value="form.lastCaliberId"
              placeholder="请选择要复制的口径"
              style="width: 100%"
            >
              <SelectOption
                v-for="caliber in caliberList"
                :key="caliber.caliberId"
                :value="caliber.caliberId"
              >
                {{ caliber.startDate }} ~ {{ caliber.endDate }}
              </SelectOption>
            </Select>
          </FormItem>
        </Form>
      </template>
    </div>

    <template #footer>
      <div class="flex w-full justify-between">
        <div>
          <Button v-if="isEditing" @click="handleBack">返回列表</Button>
        </div>
        <div class="flex gap-2">
          <Button @click="modalApi.close()">
            {{ isEditing ? '取消' : '关闭' }}
          </Button>
          <Button
            v-if="isEditing"
            type="primary"
            :loading="loading"
            @click="handleSubmit"
          >
            {{ isNew ? '新增' : '保存' }}
          </Button>
        </div>
      </div>
    </template>
  </Modal>
</template>
