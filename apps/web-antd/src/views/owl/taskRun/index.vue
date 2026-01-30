<script setup lang="ts">
import { Page } from '@vben/common-ui';

import TaskRunPanel from './list/index.vue';
</script>

<template>
  <Page :auto-content-height="true" content-class="flex flex-col gap-4">
    <TaskRunPanel class="flex-1 overflow-hidden" />
  </Page>
</template>