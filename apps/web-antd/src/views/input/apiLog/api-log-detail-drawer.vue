<script setup lang="ts">
import type { InputApiLogVo } from '#/api/input/apiLog/model';

import { ref } from 'vue';

import { useVbenDrawer } from '@vben/common-ui';

import { Descriptions, DescriptionsItem, Tag } from 'ant-design-vue';

import { apiLogDetail } from '#/api/input/apiLog';

const detail = ref<InputApiLogVo | null>(null);

const [BasicDrawer, drawerApi] = useVbenDrawer({
  async onOpenChange(isOpen) {
    if (!isOpen) {
      return null;
    }
    drawerApi.drawerLoading(true);
    try {
      const { id } = drawerApi.getData() as { id: number };
      detail.value = await apiLogDetail(id);
    } finally {
      drawerApi.drawerLoading(false);
    }
  },
});
</script>

<template>
  <BasicDrawer title="税局调用日志详情" class="w-[750px]" :footer="false">
    <template v-if="detail">
      <Descriptions title="基本信息" :column="2" bordered size="small">
        <DescriptionsItem label="ID">
          {{ detail.id }}
        </DescriptionsItem>
        <DescriptionsItem label="模块编码">
          {{ detail.moduleCode || '-' }}
        </DescriptionsItem>
        <DescriptionsItem label="服务提供方">
          {{ detail.requestServer || '-' }}
        </DescriptionsItem>
        <DescriptionsItem label="接口编码">
          {{ detail.requestType || '-' }}
        </DescriptionsItem>
        <DescriptionsItem label="请求地址" :span="2">
          {{ detail.requestAddr || '-' }}
        </DescriptionsItem>
        <DescriptionsItem label="纳税人识别号">
          {{ detail.taxpayerNo || '-' }}
        </DescriptionsItem>
        <DescriptionsItem label="机构ID">
          {{ detail.bankId || '-' }}
        </DescriptionsItem>
        <DescriptionsItem label="本机IP">
          {{ detail.localIp || '-' }}
        </DescriptionsItem>
        <DescriptionsItem label="数据日期">
          {{ detail.dataDate || '-' }}
        </DescriptionsItem>
      </Descriptions>

      <Descriptions
        title="请求信息"
        :column="2"
        bordered
        size="small"
        class="mt-4"
      >
        <DescriptionsItem label="请求状态">
          <Tag
            :color="
              detail.requestStatus === '200'
                ? 'success'
                : detail.requestStatus === '503'
                  ? 'warning'
                  : 'error'
            "
          >
            {{
              detail.requestStatus === '200'
                ? '成功'
                : detail.requestStatus === '503'
                  ? '不可用'
                  : '失败'
            }}
            ({{ detail.requestStatus }})
          </Tag>
        </DescriptionsItem>
        <DescriptionsItem label="耗时(ms)">
          <span
            :class="
              detail.requestCostMs > 3000
                ? 'text-red-500'
                : detail.requestCostMs > 1000
                  ? 'text-orange-500'
                  : 'text-green-600'
            "
          >
            {{ detail.requestCostMs ?? '-' }}
          </span>
        </DescriptionsItem>
        <DescriptionsItem label="请求时间">
          {{ detail.requestTime || '-' }}
        </DescriptionsItem>
        <DescriptionsItem label="响应时间">
          {{ detail.responseTime || '-' }}
        </DescriptionsItem>
        <DescriptionsItem label="请求描述" :span="2">
          {{ detail.requestDesc || '-' }}
        </DescriptionsItem>
        <DescriptionsItem label="备注" :span="2">
          {{ detail.remark || '-' }}
        </DescriptionsItem>
      </Descriptions>

      <Descriptions
        title="耗时日志"
        :column="1"
        bordered
        size="small"
        class="mt-4"
        v-if="detail.stopwatchLog"
      >
        <DescriptionsItem label="Stopwatch日志">
          <div class="json-block">
            <pre>{{ detail.stopwatchLog }}</pre>
          </div>
        </DescriptionsItem>
      </Descriptions>

      <Descriptions
        title="报文信息"
        :column="1"
        bordered
        size="small"
        class="mt-4"
      >
        <DescriptionsItem label="请求数据">
          <div v-if="detail.requestData" class="json-block">
            <pre>{{ detail.requestData }}</pre>
          </div>
          <span v-else>-</span>
        </DescriptionsItem>
        <DescriptionsItem label="响应数据">
          <div v-if="detail.responseData" class="json-block">
            <pre>{{ detail.responseData }}</pre>
          </div>
          <span v-else>-</span>
        </DescriptionsItem>
      </Descriptions>

      <Descriptions
        title="时间信息"
        :column="2"
        bordered
        size="small"
        class="mt-4"
      >
        <DescriptionsItem label="创建时间">
          {{ detail.createTime || '-' }}
        </DescriptionsItem>
        <DescriptionsItem label="更新时间">
          {{ detail.updateTime || '-' }}
        </DescriptionsItem>
      </Descriptions>
    </template>
  </BasicDrawer>
</template>

<style scoped>
.json-block {
  max-height: 300px;
  padding: 8px 12px;
  overflow: auto;
  background: var(--ant-color-fill-quaternary);
  border-radius: 6px;
}

.json-block pre {
  margin: 0;
  font-size: 12px;
  word-break: break-all;
  white-space: pre-wrap;
}
</style>
