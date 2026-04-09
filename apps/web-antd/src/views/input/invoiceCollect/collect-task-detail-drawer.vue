<script setup lang="ts">
import { ref } from 'vue';

import { useVbenDrawer } from '@vben/common-ui';

import { Descriptions, DescriptionsItem, Tag } from 'ant-design-vue';

import type { CollectTaskDetailVo } from '#/api/input/collectTask/model';

import { collectTaskDetail } from '#/api/input/collectTask';
import { getDictLabel } from '#/utils/dict';
import { DictEnum } from '@vben/constants';

const detail = ref<CollectTaskDetailVo | null>(null);

const [BasicDrawer, drawerApi] = useVbenDrawer({
  async onOpenChange(isOpen) {
    if (!isOpen) {
      return null;
    }
    drawerApi.drawerLoading(true);
    try {
      const { taskNo } = drawerApi.getData() as { taskNo: string };
      detail.value = await collectTaskDetail(taskNo);
    } finally {
      drawerApi.drawerLoading(false);
    }
  },
});
</script>

<template>
  <BasicDrawer title="归集任务详情" class="w-[700px]" :footer="false">
    <template v-if="detail">
      <Descriptions title="基本信息" :column="2" bordered size="small">
        <DescriptionsItem label="任务编号">
          {{ detail.taskNo }}
        </DescriptionsItem>
        <DescriptionsItem label="请求编号">
          {{ detail.requestNo }}
        </DescriptionsItem>
        <DescriptionsItem label="纳税人识别号">
          {{ detail.taxpayerNo }}
        </DescriptionsItem>
        <DescriptionsItem label="纳税人名称">
          {{ detail.taxpayerName }}
        </DescriptionsItem>
        <DescriptionsItem label="归集类型">
          {{ getDictLabel(DictEnum.INPUT_COLLECT_TYPE, detail.collectType) }}
        </DescriptionsItem>
        <DescriptionsItem label="发票类型">
          {{ getDictLabel(DictEnum.INPUT_FPLX, detail.billType) }}
        </DescriptionsItem>
        <DescriptionsItem label="开始日期">
          {{ detail.startDate }}
        </DescriptionsItem>
        <DescriptionsItem label="结束日期">
          {{ detail.endDate }}
        </DescriptionsItem>
        <DescriptionsItem label="任务状态">
          <Tag
            :color="
              ['1'].includes(detail.taskStatus)
                ? 'success'
                : ['2'].includes(detail.taskStatus)
                  ? 'error'
                  : ['5', '6'].includes(detail.taskStatus)
                    ? 'warning'
                    : 'processing'
            "
          >
            {{ getDictLabel(DictEnum.INPUT_COLLECT_TASK_STATUS, detail.taskStatus) }}
          </Tag>
        </DescriptionsItem>
        <DescriptionsItem label="幂等键">
          {{ detail.idempotentKey }}
        </DescriptionsItem>
      </Descriptions>

      <Descriptions
        title="执行信息"
        :column="2"
        bordered
        size="small"
        class="mt-4"
      >
        <DescriptionsItem label="当前包序号 / 总包数">
          {{ detail.currentPackageNo ?? '-' }} /
          {{ detail.packageCount ?? '-' }}
        </DescriptionsItem>
        <DescriptionsItem label="总记录数">
          {{ detail.totalCount ?? '-' }}
        </DescriptionsItem>
        <DescriptionsItem label="成功数">
          <span class="text-green-600">{{ detail.successCount ?? 0 }}</span>
        </DescriptionsItem>
        <DescriptionsItem label="失败数">
          <span class="text-red-500">{{ detail.failCount ?? 0 }}</span>
        </DescriptionsItem>
        <DescriptionsItem label="轮询次数 / 最大次数">
          {{ detail.pollCount ?? '-' }} / {{ detail.maxPollCount ?? '-' }}
        </DescriptionsItem>
        <DescriptionsItem label="乐企流水号">
          {{ detail.lqLsh || '-' }}
        </DescriptionsItem>
        <DescriptionsItem label="失败原因" :span="2">
          {{ detail.failureReason || '-' }}
        </DescriptionsItem>
        <DescriptionsItem label="最后业务码">
          {{ detail.lastCode || '-' }}
        </DescriptionsItem>
        <DescriptionsItem label="最后响应消息">
          {{ detail.lastMessage || '-' }}
        </DescriptionsItem>
      </Descriptions>

      <Descriptions
        title="时间信息"
        :column="2"
        bordered
        size="small"
        class="mt-4"
      >
        <DescriptionsItem label="提交时间">
          {{ detail.submitTime || '-' }}
        </DescriptionsItem>
        <DescriptionsItem label="完成时间">
          {{ detail.finishTime || '-' }}
        </DescriptionsItem>
        <DescriptionsItem label="下次执行时间">
          {{ detail.nextExecuteTime || '-' }}
        </DescriptionsItem>
        <DescriptionsItem label="创建时间">
          {{ detail.createTime || '-' }}
        </DescriptionsItem>
        <DescriptionsItem label="更新时间">
          {{ detail.updateTime || '-' }}
        </DescriptionsItem>
      </Descriptions>

      <Descriptions
        title="报文信息"
        :column="1"
        bordered
        size="small"
        class="mt-4"
      >
        <DescriptionsItem label="请求报文">
          <div v-if="detail.requestJson" class="json-block">
            <pre>{{ detail.requestJson }}</pre>
          </div>
          <span v-else>-</span>
        </DescriptionsItem>
        <DescriptionsItem label="响应报文">
          <div v-if="detail.responseJson" class="json-block">
            <pre>{{ detail.responseJson }}</pre>
          </div>
          <span v-else>-</span>
        </DescriptionsItem>
      </Descriptions>
    </template>
  </BasicDrawer>
</template>

<style scoped>
.json-block {
  max-height: 300px;
  overflow: auto;
  background: var(--ant-color-fill-quaternary);
  border-radius: 6px;
  padding: 8px 12px;
}

.json-block pre {
  margin: 0;
  white-space: pre-wrap;
  word-break: break-all;
  font-size: 12px;
}
</style>
