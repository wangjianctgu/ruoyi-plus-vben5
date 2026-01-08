<script setup lang="ts">
import { useRoute } from 'vue-router';

import { JsonPreview, Page } from '@vben/common-ui';

const route = useRoute();
const query = route.query;
</script>

<template>
  <Page>
    <div class="rounded-lg bg-background p-4">
      <span>当前参数:</span>
      <JsonPreview :data="query" />
    </div>
  </Page>
</template>
