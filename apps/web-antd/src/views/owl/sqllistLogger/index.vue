<script setup lang="ts">
import { Page } from '@vben/common-ui';

import SqllistLoggerPanel from './list/index.vue';
</script>

<template>
  <Page :auto-content-height="true" content-class="flex flex-col gap-4">
    <SqllistLoggerPanel class="flex-1 overflow-hidden" />
  </Page>
</template>