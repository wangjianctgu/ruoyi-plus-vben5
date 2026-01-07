<script setup lang="ts">
import type { ReportDesign } from '#/api/beehive/reportDesign/model';

import { computed, ref } from 'vue';

import { useVbenModal } from '@vben/common-ui';

import {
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
} from 'ant-design-vue';
import dayjs from 'dayjs';

import {
  deleteCaliber,
  setCaliber,
  SUBSYSTEM_ID,
} from '#/api/beehive/reportDesign';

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

        if (data.caliberId) {
          // 编辑模式
          isNew.value = false;
          const caliber = caliberList.value.find(
            (c) => c.caliberId === data.caliberId,
          );
          if (caliber) {
            form.value = {
              caliberId: caliber.caliberId,
              reportId: caliber.reportId,
              startDate: dayjs(caliber.startDate),
              endDate: dayjs(caliber.endDate),
              fixRows: caliber.fixRows || 1,
              fixCols: caliber.fixCols || 1,
              maxRows: caliber.maxRows || 100,
              maxCols: caliber.maxCols || 100,
              copyCaliber: 'N',
              lastCaliberId: '',
            };
          }
        } else {
          // 新增模式
          isNew.value = true;
          resetForm();
        }
      }
    }
  },
});

const loading = ref(false);
const isNew = ref(true);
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

const lastCaliber = computed(() => {
  if (caliberList.value.length > 0) {
    return caliberList.value[0];
  }
  return null;
});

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

async function handleDelete() {
  if (!form.value.caliberId) {
    message.warning('请先选择要删除的口径');
    return;
  }

  loading.value = true;
  try {
    await deleteCaliber({
      ssid: SUBSYSTEM_ID,
      caliberId: form.value.caliberId,
      lastCaliberId: lastCaliber.value?.caliberId || '',
      lastEndDate: lastCaliber.value?.endDate || '2099-12-31',
    });
    message.success('删除成功');
    modalApi.close();
    emit('saveSuccess');
  } catch (error: any) {
    message.error(error.message || '删除失败');
  } finally {
    loading.value = false;
  }
}
</script>

<template>
  <Modal title="口径设置" class="w-[600px]">
    <div class="p-4">
      <Form :model="form" layout="vertical">
        <FormItem label="开始日期">
          <DatePicker
            v-model:value="form.startDate"
            format="YYYY-MM-DD"
            style="width: 100%"
          />
        </FormItem>

        <FormItem label="结束日期">
          <DatePicker
            v-model:value="form.endDate"
            format="YYYY-MM-DD"
            style="width: 100%"
          />
        </FormItem>

        <div class="grid grid-cols-2 gap-4">
          <FormItem label="固定行数">
            <InputNumber
              v-model:value="form.fixRows"
              :min="0"
              style="width: 100%"
            />
          </FormItem>

          <FormItem label="固定列数">
            <InputNumber
              v-model:value="form.fixCols"
              :min="0"
              style="width: 100%"
            />
          </FormItem>

          <FormItem label="最大行数">
            <InputNumber
              v-model:value="form.maxRows"
              :min="1"
              style="width: 100%"
            />
          </FormItem>

          <FormItem label="最大列数">
            <InputNumber
              v-model:value="form.maxCols"
              :min="1"
              style="width: 100%"
            />
          </FormItem>
        </div>

        <FormItem v-if="isNew && caliberList.length > 0" label="复制口径">
          <RadioGroup v-model:value="form.copyCaliber">
            <Radio value="Y">复制现有口径</Radio>
            <Radio value="N">创建新口径</Radio>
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
    </div>

    <template #footer>
      <div class="flex w-full justify-between">
        <Button v-if="!isNew" danger :loading="loading" @click="handleDelete">
          删除口径
        </Button>
        <div class="flex-1"></div>
        <Button @click="modalApi.close()">取消</Button>
        <Button
          type="primary"
          :loading="loading"
          @click="handleSubmit"
          class="ml-2"
        >
          保存
        </Button>
      </div>
    </template>
  </Modal>
</template>
