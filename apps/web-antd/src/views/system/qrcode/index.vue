<script setup lang="ts">
import type { UploadChangeParam, UploadFile } from 'ant-design-vue';

import type { QrcodeGenerateResponse } from '#/api/system/qrcode/model';

import { ref } from 'vue';

import { Page } from '@vben/common-ui';

import {
  Alert,
  Button,
  Card,
  Descriptions,
  DescriptionsItem,
  InputNumber,
  message,
  Radio,
  RadioGroup,
  Space,
  Textarea,
  Upload,
} from 'ant-design-vue';

import {
  downloadQrcode,
  generateFileQrcode,
  generateTextQrcode,
} from '#/api/system/qrcode';

// 表单数据
const generateType = ref<'file' | 'text'>('text');
const textContent = ref('');
const width = ref(400);
const height = ref(400);

// 文件列表
const fileList = ref<UploadFile[]>([]);

// 是否正在生成
const generating = ref(false);

// 二维码图片
const qrcodeImage = ref('');

// 二维码信息
const qrcodeInfo = ref<Partial<QrcodeGenerateResponse>>({});

/** 生成二维码 */
async function handleGenerate() {
  await (generateType.value === 'text'
    ? generateTextQrcodeHandler()
    : generateFileQrcodeHandler());
}

/** 生成文本二维码 */
async function generateTextQrcodeHandler() {
  // 校验文本内容
  if (!textContent.value) {
    message.warning('请输入文本内容');
    return;
  }

  generating.value = true;
  try {
    const response = await generateTextQrcode({
      content: textContent.value,
      width: width.value,
      height: height.value,
    });

    qrcodeImage.value = response.image;
    qrcodeInfo.value = {
      width: response.width,
      height: response.height,
      contentSize: response.contentSize,
    };
    message.success('二维码生成成功');
  } catch {
    message.error('二维码生成失败');
  } finally {
    generating.value = false;
  }
}

/** 生成文件二维码 */
async function generateFileQrcodeHandler() {
  // 校验文件
  if (fileList.value.length === 0) {
    message.warning('请选择文件');
    return;
  }

  const file = fileList.value[0].originFileObj;
  if (!file) {
    message.error('文件读取失败');
    return;
  }

  // 检查文件大小（二维码最大容量：2953 字节）
  const maxSize = 2953;
  if (file.size > maxSize) {
    const actualSize = file.size;
    const exceeded = actualSize - maxSize;
    const errorMessage = `文件大小超过限制！\n您上传的文件为 ${actualSize} 字节（约 ${(actualSize / 1024).toFixed(2)} KB），\n超出了 ${exceeded} 字节（约 ${(exceeded / 1024).toFixed(2)} KB）。\n最大支持 ${maxSize} 字节（约 ${(maxSize / 1024).toFixed(1)} KB），这是二维码的理论最大容量。\n请使用更小的文件或删减内容后重试。`;
    message.error(errorMessage);
    return;
  }

  generating.value = true;
  try {
    const formData = new FormData();
    formData.append('file', file);
    formData.append('width', String(width.value));
    formData.append('height', String(height.value));

    const response = await generateFileQrcode(formData);

    qrcodeImage.value = response.image;
    qrcodeInfo.value = {
      width: response.width,
      height: response.height,
      fileName: response.fileName,
      fileSize: response.fileSize,
    };
    message.success('二维码生成成功');
  } catch {
    message.error('二维码生成失败');
  } finally {
    generating.value = false;
  }
}

/** 下载二维码 */
async function handleDownload() {
  if (!qrcodeImage.value) {
    message.warning('请先生成二维码');
    return;
  }

  try {
    let content = '';

    if (generateType.value === 'text') {
      content = textContent.value;
    } else if (fileList.value.length > 0) {
      // 文件模式下需要重新读取文件内容
      const file = fileList.value[0].originFileObj;
      if (!file) {
        message.error('文件读取失败');
        return;
      }
      content = await file.text();
    }

    const blob = await downloadQrcode({
      content,
      width: width.value,
      height: height.value,
    });

    const url = window.URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `qrcode_${Date.now()}.png`;
    link.click();
    window.URL.revokeObjectURL(url);
    message.success('下载成功');
  } catch {
    message.error('下载失败');
  }
}

/** 重置表单 */
function handleReset() {
  generateType.value = 'text';
  textContent.value = '';
  width.value = 400;
  height.value = 400;
  fileList.value = [];
  qrcodeImage.value = '';
  qrcodeInfo.value = {};
}

/** 生成方式改变 */
function handleTypeChange() {
  qrcodeImage.value = '';
  qrcodeInfo.value = {};
}

/** 文件上传前的检查 */
function beforeUpload(file: File) {
  const allowedTypes = ['.txt', '.json', '.xml', '.csv'];
  const fileName = file.name.toLowerCase();
  const isAllowed = allowedTypes.some((type) => fileName.endsWith(type));

  if (!isAllowed) {
    message.error('仅支持 .txt、.json、.xml、.csv 等文本文件');
    return false;
  }

  const maxSize = 2953;
  if (file.size > maxSize) {
    message.error(
      `文件大小不能超过 ${maxSize} 字节（约 ${(maxSize / 1024).toFixed(1)} KB）`,
    );
    return false;
  }

  return false; // 阻止自动上传
}

/** 文件改变 */
function handleFileChange(info: UploadChangeParam) {
  fileList.value = info.fileList.slice(-1); // 只保留最后一个文件
}

/** 文件移除 */
function handleFileRemove() {
  fileList.value = [];
}

/** 格式化字节 */
function formatBytes(bytes: number | undefined): string {
  if (!bytes || bytes === 0) return '0 Bytes';
  const k = 1024;
  const sizes = ['Bytes', 'KB', 'MB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return `${Math.round((bytes / k ** i) * 100) / 100} ${sizes[i]}`;
}
</script>

<template>
  <Page :auto-content-height="true">
    <Card class="mb-4" title="二维码生成器">
      <div class="space-y-4">
        <!-- 生成方式 -->
        <div class="flex items-center">
          <span class="mr-4 w-32 text-right">生成方式:</span>
          <RadioGroup
            :value="generateType"
            @update:value="
              (val) => {
                generateType = val;
                handleTypeChange();
              }
            "
          >
            <Radio value="text">文本内容</Radio>
            <Radio value="file">文件内容</Radio>
          </RadioGroup>
        </div>

        <!-- 文本输入区域 -->
        <div v-if="generateType === 'text'" class="flex items-start">
          <span class="mr-4 w-32 pt-1 text-right">文本内容:</span>
          <div class="flex-1">
            <Textarea
              :value="textContent"
              :rows="6"
              placeholder="请输入要生成二维码的文本内容"
              :maxlength="2953"
              show-count
              @update:value="(val) => (textContent = val)"
            />
            <Alert
              class="mt-2"
              message="文本内容最大支持 2953 字节（约 2.9 KB），这是二维码的理论最大容量（QR Version 40 + L级纠错）"
              type="info"
              show-icon
            />
          </div>
        </div>

        <!-- 文件上传区域 -->
        <div v-if="generateType === 'file'" class="flex items-start">
          <span class="mr-4 w-32 pt-1 text-right">上传文件:</span>
          <div class="flex-1">
            <Upload
              :file-list="fileList"
              :before-upload="beforeUpload"
              :max-count="1"
              accept=".txt,.json,.xml,.csv"
              @change="handleFileChange"
              @remove="handleFileRemove"
            >
              <Button type="primary">选择文件</Button>
            </Upload>
            <Alert
              class="mt-2"
              message="支持 .txt、.json、.xml、.csv 等文本文件，最大支持 2953 字节（约 2.9 KB），这是二维码的理论最大容量"
              type="info"
              show-icon
            />
          </div>
        </div>

        <!-- 二维码尺寸设置 -->
        <div class="flex items-start">
          <span class="mr-4 w-32 pt-1 text-right">二维码尺寸:</span>
          <div class="flex-1">
            <Space :size="20">
              <div>
                <InputNumber
                  :value="width"
                  :min="100"
                  :max="1000"
                  :step="50"
                  placeholder="宽度"
                  @update:value="(val) => (width = val || 400)"
                />
                <span class="ml-2">px (宽度)</span>
              </div>
              <div>
                <InputNumber
                  :value="height"
                  :min="100"
                  :max="1000"
                  :step="50"
                  placeholder="高度"
                  @update:value="(val) => (height = val || 400)"
                />
                <span class="ml-2">px (高度)</span>
              </div>
            </Space>
            <Alert
              class="mt-2"
              message="尺寸范围：100-1000 像素，默认 400x400。大数据量建议使用 400 像素以上以确保可扫描性"
              type="info"
              show-icon
            />
          </div>
        </div>

        <!-- 操作按钮 -->
        <div class="flex">
          <span class="mr-4 w-32 text-right"></span>
          <Space>
            <Button
              type="primary"
              :loading="generating"
              @click="handleGenerate"
            >
              生成二维码
            </Button>
            <Button @click="handleReset">重置</Button>
          </Space>
        </div>
      </div>
    </Card>

    <!-- 二维码展示区域 -->
    <Card v-if="qrcodeImage" title="生成结果">
      <template #extra>
        <Button type="link" @click="handleDownload">下载二维码</Button>
      </template>

      <div class="flex flex-col items-center">
        <div class="mb-6 rounded bg-gray-50 p-5">
          <img
            :src="qrcodeImage"
            alt="二维码"
            class="rounded border border-gray-300"
          />
        </div>

        <Descriptions :column="2" bordered class="w-full max-w-2xl">
          <DescriptionsItem label="尺寸">
            {{ qrcodeInfo.width }} x {{ qrcodeInfo.height }} px
          </DescriptionsItem>
          <DescriptionsItem v-if="qrcodeInfo.contentSize" label="内容大小">
            {{ formatBytes(qrcodeInfo.contentSize) }}
          </DescriptionsItem>
          <DescriptionsItem v-if="qrcodeInfo.fileName" label="文件名">
            {{ qrcodeInfo.fileName }}
          </DescriptionsItem>
          <DescriptionsItem v-if="qrcodeInfo.fileSize" label="文件大小">
            {{ formatBytes(qrcodeInfo.fileSize) }}
          </DescriptionsItem>
        </Descriptions>
      </div>
    </Card>
  </Page>
</template>

<style scoped>
/* 自定义样式 */
</style>
