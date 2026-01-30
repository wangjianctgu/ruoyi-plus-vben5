<script setup lang="ts">
import type { VbenFormProps } from '@vben/common-ui';

import type { VxeGridProps } from '#/adapter/vxe-table';
import type { PageQuery } from '#/api/common';
import type { SqlDetails } from '#/api/owl/sqlDetails/model';

import { onUnmounted, ref } from 'vue';

import { Space, Card, Spin, Empty, Form, FormItem, Textarea } from 'ant-design-vue';

import {
  addSqlDetails,
  delSqlDetails,
  getSqlDetailsByListId,
  updateSqlDetails,
} from '#/api/owl/sqlDetails';

import { emitter } from '../mitt';

const listId = ref('');
const sqlDetailsList = ref<SqlDetails[]>([]);
const loading = ref(false);

function getNextSortValue(): string {
  if (!sqlDetailsList.value || sqlDetailsList.value.length === 0) {
    return '10';
  }
  const maxSort = Math.max(
    ...sqlDetailsList.value.map((item) => parseInt(item.sort || '0')),
  );
  return (maxSort + 10).toString();
}

async function fetchSqlDetails() {
  if (!listId.value) return;

  loading.value = true;
  try {
    const response = await getSqlDetailsByListId(listId.value);
    sqlDetailsList.value = response || [];
  } catch {
    sqlDetailsList.value = [];
  } finally {
    loading.value = false;
  }
}

async function handleAddSqlBlock() {
  if (!listId.value) return;

  const newSql: Partial<SqlDetails> = {
    sqlContent: '',
    sort: getNextSortValue(),
    listId: listId.value,
  };

  try {
    await addSqlDetails(newSql);
    await fetchSqlDetails();
  } catch {}
}

async function handleSaveSqlBlocks() {
  if (!sqlDetailsList.value || sqlDetailsList.value.length === 0) return;

  try {
    const promises = sqlDetailsList.value.map((item) => updateSqlDetails(item));
    await Promise.all(promises);
    await fetchSqlDetails();
  } catch {}
}

async function handleDeleteSqlBlock(sqlId: string) {
  try {
    await delSqlDetails(sqlId);
    await fetchSqlDetails();
  } catch {}
}

function handleMoveUpSqlBlock(index: number) {
  if (index <= 0) return;

  const current = sqlDetailsList.value[index];
  const prev = sqlDetailsList.value[index - 1];

  const tempSort = current.sort;
  current.sort = prev.sort;
  prev.sort = tempSort;

  sqlDetailsList.value.splice(index - 1, 2, current, prev);
}

function handleMoveDownSqlBlock(index: number) {
  if (index >= sqlDetailsList.value.length - 1) return;

  const current = sqlDetailsList.value[index];
  const next = sqlDetailsList.value[index + 1];

  const tempSort = current.sort;
  current.sort = next.sort;
  next.sort = tempSort;

  sqlDetailsList.value.splice(index, 2, next, current);
}

function handleSqlContentChange(e: Event, sqlId: string) {
  const target = e.target as HTMLTextAreaElement;
  const content = target.value;
  const index = sqlDetailsList.value.findIndex((item) => item.sqlId === sqlId);
  if (index !== -1) {
    sqlDetailsList.value[index].sqlContent = content;
  }
}

emitter.on('rowClick', async (value) => {
  listId.value = value;
  await fetchSqlDetails();
});

onUnmounted(() => emitter.off('rowClick'));
</script>

<template>
  <div id="sql-details">
    <Card title="SQL块管理" :bordered="true">
      <template #extra>
        <Space>
          <a-button
            type="primary"
            size="small"
            :disabled="!listId"
            @click="handleAddSqlBlock"
          >
            增加sql块
          </a-button>
          <a-button
            type="primary"
            size="small"
            :disabled="!listId || sqlDetailsList.length === 0"
            @click="handleSaveSqlBlocks"
          >
            保存sql
          </a-button>
        </Space>
      </template>

      <Spin :spinning="loading">
        <Empty v-if="!listId" description="请点击左侧列表选择SQL列表" />
        <Empty
          v-else-if="sqlDetailsList.length === 0"
          description="暂无SQL块，请点击增加sql块按钮添加"
        />

        <Card
          v-for="(item, index) in sqlDetailsList"
          v-show="listId && sqlDetailsList.length > 0"
          :key="item.sqlId"
          class="sql-block-card"
          size="small"
        >
          <template #title>
            <span>SQL块 {{ index + 1 }}</span>
          </template>
          <template #extra>
            <Space>
              <a-button
                type="link"
                size="small"
                danger
                @click="handleDeleteSqlBlock(item.sqlId!)"
              >
                删除
              </a-button>
              <a-button
                type="link"
                size="small"
                :disabled="index === 0"
                @click="handleMoveUpSqlBlock(index)"
              >
                上移
              </a-button>
              <a-button
                type="link"
                size="small"
                :disabled="index === sqlDetailsList.length - 1"
                @click="handleMoveDownSqlBlock(index)"
              >
                下移
              </a-button>
            </Space>
          </template>
          <Form layout="vertical">
            <FormItem label="SQL内容">
              <Textarea
                v-model:value="item.sqlContent"
                :rows="5"
                placeholder="请输入SQL内容"
                @input="(e) => handleSqlContentChange(e, item.sqlId!)"
              />
            </FormItem>
          </Form>
        </Card>
      </Spin>
    </Card>
  </div>
</template>

<style scoped>
.sql-block-card {
  margin-bottom: 16px;
}

.sql-block-card:last-child {
  margin-bottom: 0;
}
</style>