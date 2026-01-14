<script setup lang="ts">
import type { Job } from '#/api/quartz/job/model';

import { ref } from 'vue';

import { useVbenModal } from '@vben/common-ui';
import { $t } from '@vben/locales';

import { getJob } from '#/api/quartz/job';

defineOptions({
  name: 'JobInfoModal',
});

const [Modal, modalApi] = useVbenModal({
  onOpenChange: async (isOpen) => {
    if (!isOpen) {
      return null;
    }
    const { jobId } = modalApi.getData() as { jobId?: number };
    if (jobId) {
      formData.value = await getJob(jobId);
    }
  },
});

const formData = ref<Job>({
  jobId: 0,
});

function jobGroupFormat(jobGroup?: string) {
  const map: Record<string, string> = {
    DEFAULT: '默认',
    SYSTEM: '系统',
  };
  return map[jobGroup || ''] || jobGroup || '';
}

function parseTime(time?: string) {
  if (!time) return '-';
  return time;
}
</script>

<template>
  <Modal title="定时任务详情" class="!w-[700px]">
    <div class="space-y-4">
      <div class="grid grid-cols-2 gap-4">
        <div>
          <span class="font-medium">任务流程编号：</span>
          <span>{{ formData.jobId }}</span>
        </div>
        <div>
          <span class="font-medium">任务流程名称：</span>
          <span>{{ formData.jobName }}</span>
        </div>
        <div>
          <span class="font-medium">任务流程分组：</span>
          <span>{{ jobGroupFormat(formData.jobGroup) }}</span>
        </div>
        <div>
          <span class="font-medium">创建时间：</span>
          <span>{{ parseTime(formData.createTime) }}</span>
        </div>
        <div>
          <span class="font-medium">cron表达式：</span>
          <span>{{ formData.cronExpression }}</span>
        </div>
        <div>
          <span class="font-medium">下次执行时间：</span>
          <span>{{ parseTime(formData.nextValidTime) }}</span>
        </div>
      </div>
      <div>
        <span class="font-medium">调用目标方法：</span>
        <div class="mt-1 rounded bg-gray-50 p-2">
          {{ formData.invokeTarget }}
        </div>
      </div>
      <div class="grid grid-cols-2 gap-4">
        <div>
          <span class="font-medium">任务流程状态：</span>
          <span>{{ formData.status === '0' ? '正常' : '失败' }}</span>
        </div>
        <div>
          <span class="font-medium">是否并发：</span>
          <span>{{ formData.concurrent === '0' ? '允许' : '禁止' }}</span>
        </div>
        <div>
          <span class="font-medium">执行策略：</span>
          <span>
            {{
              formData.misfirePolicy === '1'
                ? '立即执行'
                : formData.misfirePolicy === '2'
                  ? '执行一次'
                  : formData.misfirePolicy === '3'
                    ? '放弃执行'
                    : '默认策略'
            }}
          </span>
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
