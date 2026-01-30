<script setup lang="ts">
import { onUnmounted } from 'vue';

import { Page } from '@vben/common-ui';

import SqlListPanel from './list/index.vue';
import { emitter } from './mitt';
import SqlDetailsPanel from './details/index.vue';

onUnmounted(() => emitter.off('rowClick'));
</script>

<template>
  <Page
    :auto-content-height="true"
    content-class="flex flex-col lg:flex-row gap-4"
  >
    <SqlListPanel class="flex-1 overflow-hidden" />
    <SqlDetailsPanel class="flex-1 overflow-hidden" />
  </Page>
</template>