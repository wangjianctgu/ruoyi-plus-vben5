<script setup lang="ts">
import { $t } from '@vben/locales';

import { Col, Row, Tooltip } from 'ant-design-vue';

import { accountBindList, handleAuthBinding } from '../oauth-common';

defineOptions({
  name: 'OAuthLogin',
});
</script>

<template>
  <div class="w-full sm:mx-auto md:max-w-md">
    <div class="my-4 flex items-center justify-between">
      <span class="w-[35%] border-b border-input dark:border-gray-600"></span>
      <span class="text-center text-xs uppercase text-muted-foreground">
        {{ $t('authentication.thirdPartyLogin') }}
      </span>
      <span class="w-[35%] border-b border-input dark:border-gray-600"></span>
    </div>
    <Row class="flex items-center justify-evenly enter-x">
      <!-- todo 这里在点击登录时要disabled -->
      <Col
        v-for="item in accountBindList"
        :key="item.source"
        :span="4"
        class="my-2"
      >
        <Tooltip :title="`${item.title}登录`">
          <span class="flex cursor-pointer items-center justify-center">
            <component
              v-if="item.avatar"
              :is="item.avatar"
              :style="item?.style ?? {}"
              class="size-[24px]"
              @click="handleAuthBinding(item.source)"
            />
          </span>
        </Tooltip>
      </Col>
    </Row>
  </div>
</template>
