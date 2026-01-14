<script setup lang="ts">
import { ref } from 'vue';

import { useVbenModal } from '@vben/common-ui';
import { $t } from '@vben/locales';

import JobLogList from '../log/index.vue';

defineOptions({
  name: 'JobLogModal',
});

const [Modal, modalApi] = useVbenModal({
  onOpenChange: async (isOpen) => {
    if (!isOpen) {
      return null;
    }
    const { jobId: id } = modalApi.getData() as { jobId?: number };
    jobId.value = id;
  },
});

const jobId = ref<number>();
</script>

<template>
  <Modal title="调度日志" class="!w-[90%]">
    <JobLogList :job-id="jobId" />
    <template #footer>
      <div class="flex justify-end">
        <Button @click="modalApi.close()">
          {{ $t('pages.common.close') }}
        </Button>
      </div>
    </template>
  </Modal>
</template>
