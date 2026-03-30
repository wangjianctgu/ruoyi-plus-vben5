<script setup lang="ts">
import { onMounted, ref, computed } from 'vue';

import { Page } from '@vben/common-ui';

import {
  Alert,
  Button,
  Card,
  Col,
  Input,
  InputNumber,
  message,
  Row,
  Table,
  Tree,
} from 'ant-design-vue';

import { useTabs } from '@vben/hooks';

import { useRoute, useRouter } from 'vue-router';

import {
  exportSqlData,
  exportTableDdl,
  getUserTableTree,
  sqlQuery,
} from '#/api/system/datasource';
import { SqlEditor } from '#/components/sql-editor';
import { downloadExcelFile } from '#/utils/file/download';

import type { TableTreeNode, QueryResult } from '#/api/system/datasource/model';

const { closeCurrentTab } = useTabs();
const router = useRouter();
const route = useRoute();

// 路由参数
const logicId = ref<string>();
const dsName = ref<string>();

// 表名搜索
const searchText = ref('');
const tableTreeData = ref<TableTreeNode[]>([]);
const selectedKeys = ref<string[]>([]);
const checkedKeys = ref<string[]>([]);
const treeRef = ref();

// SQL查询
const maxTotal = ref(10);
const sql = ref('');
const resultLoading = ref(false);
const queryResult = ref<QueryResult>({});

// 导出DDL loading
const exportDdlLoading = ref(false);

onMounted(() => {
  // 获取路由参数
  logicId.value = route.params.logicId as string;
  dsName.value = route.query.dsName as string;

  // 加载表名树
  loadTableTree();
});

// 加载表名树
async function loadTableTree() {
  if (!logicId.value) {
    message.warning('数据源ID不存在');
    return;
  }
  try {
    const response = await getUserTableTree(logicId.value, searchText.value);
    tableTreeData.value = response || [];
    if (!tableTreeData.value || tableTreeData.value.length === 0) {
      message.info('未找到相关表数据');
    }
  } catch (error) {
    console.error('加载表名树失败:', error);
    message.error('加载表名树失败');
    tableTreeData.value = [];
  }
}

// 点击树节点
function handleNodeClick(selectedKeys: string[], info: { node: TableTreeNode }) {
  // 当点击表名节点时，自动填充SQL
  const node = info.node;
  if (node.id && !node.children) {
    sql.value = `SELECT * FROM ${node.id}`;
  }
}

// 执行SQL查询
async function executeQuery() {
  if (!sql.value) {
    message.warning('请输入SQL语句');
    return;
  }
  if (!dsName.value) {
    message.warning('数据源名称不存在');
    return;
  }

  resultLoading.value = true;
  queryResult.value = {};

  try {
    queryResult.value = await sqlQuery(
      sql.value,
      '',
      dsName.value,
      maxTotal.value,
    );
  } catch (error) {
    console.error('查询失败:', error);
  } finally {
    resultLoading.value = false;
  }
}

// 导出数据
async function handleExportData() {
  if (!sql.value) {
    message.warning('请输入SQL语句');
    return;
  }
  if (!logicId.value) {
    message.warning('数据源ID不存在');
    return;
  }

  try {
    const blob = await exportSqlData(sql.value, logicId.value);
    const fileName = 'export_data.sql';
    downloadExcelFile(blob, fileName, false);
    message.success('导出成功');
  } catch (error) {
    message.error('导出失败');
    console.error(error);
  }
}

// 表格列格式化
function columnFormatter(row: any, column: any, cellValue: any) {
  if (typeof cellValue === 'object' && cellValue !== null) {
    return JSON.stringify(cellValue);
  }
  return cellValue;
}

// 动态生成 a-table 列配置
const tableColumns = computed(() => {
  if (!queryResult.value.fieldheader) {
    return [];
  }
  return queryResult.value.fieldheader.map((h) => ({
    title: h.text,
    dataIndex: h.dataIndex,
    key: h.dataIndex,
    width: 150,
    ellipsis: true,
  }));
});

// 返回数据源列表页面
function goBack() {
  closeCurrentTab();
}

// 导出DDL
async function handleExportDDL() {
  if (!logicId.value) {
    message.warning('数据源ID不存在');
    return;
  }
  if (!checkedKeys.value || checkedKeys.value.length === 0) {
    message.warning('请至少选择一个表');
    return;
  }

  const formData = new FormData();
  formData.append('logicId', String(logicId.value));
  formData.append('tableNames', checkedKeys.value.join(','));

  exportDdlLoading.value = true;

  try {
    const blob = await exportTableDdl(formData);
    let fileName = 'table_ddl.sql';
    if (checkedKeys.value.length > 1) {
      fileName = `${checkedKeys.value[0]}等${checkedKeys.value.length}个_create.sql`;
    } else {
      fileName = `${checkedKeys.value[0]}_create.sql`;
    }
    downloadExcelFile(blob, fileName, false);
    message.success('导出成功');
  } catch (error) {
    message.error('导出失败');
    console.error(error);
  } finally {
    exportDdlLoading.value = false;
  }
}
</script>

<template>
  <Page auto-content-height title="数据库查询">
    <Row :gutter="20">
      <!-- 左侧表名树 -->
      <Col :span="6">
        <Card title="表名列表" class="h-full">
          <div class="mb-4">
            <Input
              v-model:value="searchText"
              placeholder="请输入表名搜索"
              allow-clear
              class="w-full"
            >
              <template #suffix>
                <Button type="link" size="small" @click="loadTableTree">
                  搜索
                </Button>
              </template>
            </Input>
          </div>
          <div class="tree-content" style="max-height: calc(100vh - 300px); overflow-y: auto">
            <Tree
              ref="treeRef"
              v-model:selectedKeys="selectedKeys"
              v-model:checkedKeys="checkedKeys"
              :tree-data="tableTreeData"
              :field-names="{ key: 'id', title: 'text', children: 'children' }"
              checkable
              @select="handleNodeClick"
            />
          </div>
          <div class="mt-4 text-center">
            <Button
              type="primary"
              size="small"
              :loading="exportDdlLoading"
              @click="handleExportDDL"
            >
              导出表结构
            </Button>
          </div>
        </Card>
      </Col>

      <!-- 右侧SQL查询区域 -->
      <Col :span="18">
        <Card title="SQL查询" class="h-full">
          <div class="mb-4">
            <Row :gutter="16">
              <Col :span="6">
                <InputNumber
                  v-model:value="maxTotal"
                  :min="1"
                  :max="50000"
                  placeholder="最大记录数"
                  class="w-full"
                />
              </Col>
              <Col :span="18">
                <Button type="primary" @click="executeQuery">查询</Button>
                <Button type="primary" class="ml-2" @click="handleExportData">
                  导出数据
                </Button>
                <Button class="ml-2" @click="goBack">返回</Button>
              </Col>
            </Row>
          </div>
          <div class="mb-4">
            <SqlEditor v-model="sql" height="300px" />
          </div>

          <div v-loading="resultLoading" class="query-result">
            <!-- 错误信息显示 -->
            <div v-if="queryResult.error" class="mb-4">
              <Alert :message="queryResult.error" type="error" show-icon />
            </div>

            <!-- 非查询语句结果 -->
            <div v-if="queryResult.nonQueryTable" class="mb-4">
              <Alert
                :message="`受影响的行数: ${queryResult.nonQueryTable}`"
                type="success"
                show-icon
              />
            </div>

            <!-- 查询结果表格 -->
            <div v-if="queryResult.listTable" class="mb-4">
              <Table
                :columns="tableColumns"
                :data-source="queryResult.listTable"
                :scroll="{ y: 400 }"
                :pagination="false"
                bordered
                size="small"
              >
                <template #bodyCell="{ column, record }">
                  <span>{{ columnFormatter(record, column, record[column.dataIndex]) }}</span>
                </template>
              </Table>
              <div class="text-right mt-2 text-gray-500 text-sm">
                共 {{ queryResult.listTable.length }} 条记录
              </div>
            </div>
          </div>
        </Card>
      </Col>
    </Row>
  </Page>
</template>

<style scoped>
.tree-content {
  min-height: 400px;
}
</style>
