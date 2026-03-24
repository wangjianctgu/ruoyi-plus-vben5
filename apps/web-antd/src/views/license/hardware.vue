<script setup lang="ts">
import { ref } from 'vue';

import { Page } from '@vben/common-ui';

import { Button, Card, Input, message } from 'ant-design-vue';

import { getOsInfo } from '#/api/license';

const modelJSON = ref(
  JSON.stringify(
    {
      cpuSerial: '',
      ipAddress: [''],
      macAddress: [''],
      mainBoardSerial: '',
    },
    null,
    2,
  ),
);

const loading = ref(false);

async function loadHardwareInfo() {
  loading.value = true;
  try {
    const data = await getOsInfo();
    modelJSON.value = JSON.stringify(data, null, 2);
    message.success('系统硬件信息加载成功');
  } catch {
    message.error('系统硬件信息加载失败');
  } finally {
    loading.value = false;
  }
}

async function copyToClipboard() {
  try {
    await navigator.clipboard.writeText(modelJSON.value);
    message.success('已复制到剪贴板');
  } catch {
    message.error('复制失败');
  }
}

void loadHardwareInfo();
</script>

<template>
  <Page :auto-content-height="true">
    <Card :loading="loading" title="系统硬件信息">
      <Input.TextArea v-model:value="modelJSON" :rows="12" />
      <div class="mt-3 flex gap-2">
        <Button type="primary" @click="copyToClipboard">复制 JSON</Button>
        <Button @click="loadHardwareInfo">重新读取</Button>
      </div>
    </Card>
  </Page>
</template>
