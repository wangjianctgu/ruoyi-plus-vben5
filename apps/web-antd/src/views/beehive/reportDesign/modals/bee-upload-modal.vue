<script setup lang="ts">
import type { UploadProps } from 'ant-design-vue';

import { ref } from 'vue';

import { useVbenModal } from '@vben/common-ui';

import { UploadOutlined } from '@ant-design/icons-vue';
import {
  Alert,
  Button,
  Checkbox,
  Col,
  Collapse,
  CollapsePanel,
  Form,
  FormItem,
  InputNumber,
  message,
  Radio,
  RadioGroup,
  Row,
  Select,
  SelectOption,
  Upload,
} from 'ant-design-vue';

import { beeUpload } from '#/api/beehive/reportDesign';
import { getSsIdFromPath } from '#/utils/ssid';
import { getDictOptions } from '#/utils/dict';

const emit = defineEmits<{
  success: [threadId: string, type: string, name: string];
}>();

const [Modal, modalApi] = useVbenModal({
  onOpenChange(isOpen) {
    if (isOpen) {
      resetForm();
    }
  },
});

const loading = ref(false);
const formRef = ref();
const form = ref({
  file: null as File | null,
  fileName: '',
  initValue: false,
  precisionNum: 2,
  baseUnit: '0',
  coverOrskip: 'cover',
  copyFormula: true,
  copyReadOnly: false,
  copyPrecisionNum: false,
});

const fileList = ref<UploadProps['fileList']>([]);
const baseUnitOptions = getDictOptions('beehive_base_unit');

function resetForm() {
  form.value = {
    file: null,
    fileName: '',
    initValue: false,
    precisionNum: 2,
    baseUnit: '0',
    coverOrskip: 'cover',
    copyFormula: true,
    copyReadOnly: false,
    copyPrecisionNum: false,
  };
  fileList.value = [];
}

const beforeUpload: UploadProps['beforeUpload'] = (file) => {
  const fileName = file.name.toLowerCase();
  const isValid =
    fileName.endsWith('.bee') ||
    fileName.endsWith('.beehive') ||
    fileName.endsWith('.zip');
  if (!isValid) {
    message.error('请选择.bee、.beehive或.zip格式的文件');
    return Upload.LIST_IGNORE;
  }
  form.value.file = file;
  form.value.fileName = file.name;
  return false;
};

const handleRemove = () => {
  form.value.file = null;
  form.value.fileName = '';
};

async function handleSubmit() {
  if (!form.value.file) {
    message.error('请选择要上传的制度文件');
    return;
  }

  loading.value = true;

  try {
    const formData = new FormData();
    formData.append('file', form.value.file);
    formData.append('ssId', getSsIdFromPath());
    formData.append('initValue', String(form.value.initValue));
    formData.append('precisionNum', String(form.value.precisionNum));
    formData.append('baseUnit', form.value.baseUnit);
    formData.append('coverOrskip', form.value.coverOrskip);
    formData.append('copyFormula', String(form.value.copyFormula));
    formData.append('copyReadOnly', String(form.value.copyReadOnly));
    formData.append('copyPrecisionNum', String(form.value.copyPrecisionNum));

    const threadId = await beeUpload(formData);
    message.success('制度开始升级，请稍后查看日志');
    modalApi.close();

    if (threadId) {
      emit('success', threadId, 'upgrade', '制度升级');
    }
  } catch (error: any) {
    message.error(error.message || '升级失败');
  } finally {
    loading.value = false;
  }
}
</script>

<template>
  <Modal title="制度文件选择" class="w-[700px]">
    <div class="p-4">
      <div class="mb-6 text-center">
        <UploadOutlined class="mb-2 text-5xl text-primary" />
        <h3 class="text-lg font-bold">制度升级</h3>
        <p class="text-gray-500">请选择制度文件并设置相关参数</p>
      </div>

      <Form ref="formRef" :model="form" layout="vertical">
        <FormItem label="制度文件" required>
          <Upload
            v-model:file-list="fileList"
            :before-upload="beforeUpload"
            :max-count="1"
            accept=".bee,.beehive,.zip"
            @remove="handleRemove"
          >
            <Button>
              <template #icon><UploadOutlined /></template>
              选择文件
            </Button>
          </Upload>
        </FormItem>

        <Collapse>
          <CollapsePanel key="1" header="报表初始值">
            <Row :gutter="16">
              <Col :span="8">
                <Checkbox v-model:checked="form.initValue">
                  设置初始值
                </Checkbox>
              </Col>
              <Col :span="8">
                <FormItem label="精度" :label-col="{ span: 8 }">
                  <InputNumber
                    v-model:value="form.precisionNum"
                    :min="0"
                    :max="6"
                    :precision="0"
                    size="small"
                  />
                </FormItem>
              </Col>
              <Col :span="8">
                <FormItem label="单位" :label-col="{ span: 8 }">
                  <Select
                    v-model:value="form.baseUnit"
                    placeholder="选择单位"
                    size="small"
                    style="width: 100%"
                  >
                    <SelectOption
                      v-for="opt in baseUnitOptions"
                      :key="opt.value"
                      :value="opt.value"
                    >
                      {{ opt.label }}
                    </SelectOption>
                  </Select>
                </FormItem>
              </Col>
            </Row>
          </CollapsePanel>

          <CollapsePanel key="2" header="必选口径信息">
            <RadioGroup v-model:value="form.coverOrskip">
              <Radio value="cover">覆盖原有口径</Radio>
              <Radio value="update">更新原有口径</Radio>
              <Radio value="skip">跳过原有口径</Radio>
            </RadioGroup>
          </CollapsePanel>

          <CollapsePanel key="3" header="可选拷贝历史口径信息">
            <Row :gutter="10">
              <Col :span="8">
                <Checkbox v-model:checked="form.copyFormula">
                  自定义公式
                </Checkbox>
              </Col>
              <Col :span="8">
                <Checkbox v-model:checked="form.copyReadOnly">
                  单元格是否可编辑
                </Checkbox>
              </Col>
              <Col :span="8">
                <Checkbox v-model:checked="form.copyPrecisionNum">
                  单元格精度
                </Checkbox>
              </Col>
            </Row>
          </CollapsePanel>
        </Collapse>

        <Alert
          message="制度升级前请做好备份"
          description="覆盖原有口径:会覆盖已有口径的制度信息!"
          type="warning"
          show-icon
          class="mt-4"
        />
      </Form>
    </div>

    <template #footer>
      <Button @click="modalApi.close()">取消</Button>
      <Button type="primary" :loading="loading" @click="handleSubmit">
        <template #icon><UploadOutlined /></template>
        升级
      </Button>
    </template>
  </Modal>
</template>
