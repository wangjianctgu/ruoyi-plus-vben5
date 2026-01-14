<script setup lang="ts">
import type { JobLog } from '#/api/quartz/jobLog/model';

import { ref } from 'vue';

import { useVbenModal } from '@vben/common-ui';
import { $t } from '@vben/locales';

defineOptions({
  name: 'JobLogDetailModal',
});

const [Modal, modalApi] = useVbenModal({
  onOpenChange: async (isOpen) => {
    if (!isOpen) {
      return null;
    }
    const { jobLogId } = modalApi.getData() as { jobLogId?: number };
    if (jobLogId) {
      formData.value = { jobLogId } as JobLog;
    }
  },
});

const formData = ref<JobLog>({
  jobLogId: 0,
});

function parseTime(time?: string) {
  if (!time) return '-';
  return time;
}

function jobGroupFormat(jobGroup?: string) {
  const map: Record<string, string> = {
    DEFAULT: '默认',
    SYSTEM: '系统',
  };
  return map[jobGroup || ''] || jobGroup || '';
}
</script>

<template>
  <Modal title="调度日志详情" class="!w-[700px]">
    <div class="space-y-4">
      <div class="grid grid-cols-2 gap-4">
        <div>
          <span class="font-medium">日志序号：</span>
          <span>{{ formData.jobLogId }}</span>
        </div>
        <div>
          <span class="font-medium">任务名称：</span>
          <span>{{ formData.jobName }}</span>
        </div>
        <div>
          <span class="font-medium">任务分组：</span>
          <span>{{ jobGroupFormat(formData.jobGroup) }}</span>
        </div>
        <div>
          <span class="font-medium">执行时间：</span>
          <span>{{ parseTime(formData.createTime) }}</span>
        </div>
      </div>
      <div>
        <span class="font-medium">调用方法：</span>
        <div class="mt-1 rounded bg-gray-50 p-2">
          {{ formData.invokeTarget }}
        </div>
      </div>
      <div>
        <span class="font-medium">日志信息：</span>
        <div class="mt-1 rounded bg-gray-50 p-2">{{ formData.jobMessage }}</div>
      </div>
      <div>
        <span class="font-medium">执行状态：</span>
        <span>{{ formData.status === '0' ? '正常' : '失败' }}</span>
      </div>
      <div v-if="formData.status === '1'">
        <span class="font-medium">异常信息：</span>
        <div
          class="mt-1 whitespace-pre-wrap rounded bg-red-50 p-2 text-red-600"
        >
          {{ formData.exceptionInfo }}
        </div>
      </div>
    </div>
    <template #footer>
      <div class="flex justify-end">
        <Button @click="modalApi.close()">
          {{ $t('pages.common.close') }}
        </Button>
      </div>
    </template>
  </Modal>
</template>
