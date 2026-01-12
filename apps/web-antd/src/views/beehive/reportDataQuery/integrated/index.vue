<script setup lang="ts">
import { onMounted, ref } from 'vue';

import { Page } from '@vben/common-ui';

import ReportDisplay from '#/components/beehive/ReportDisplay/index.vue';

import {
  ArrowDownOutlined,
  CheckOutlined,
  SearchOutlined,
  SyncOutlined,
} from '@ant-design/icons-vue';
import {
  Button,
  Card,
  Cascader,
  DatePicker,
  Dropdown,
  Empty,
  Form,
  Menu,
  message,
  Select,
} from 'ant-design-vue';

import { queryReportFill } from '#/api/beehive/dataFill';
import { listReportAll } from '#/api/beehive/reportDesign';
import { deptList } from '#/api/system/dept';
import { dictDataInfo } from '#/api/system/dict/dict-data';
import { listAllSummaryType } from '#/api/system/summaryType';
import { getSsIdFromPath } from '#/utils/ssid';

const ssId = ref(getSsIdFromPath());
const loading = ref(false);
const hasQueried = ref(false);
const queryResult = ref<null | string>(null);

const queryParams = ref({
  frequenceReport: [] as string[],
  summaryBank: [] as string[],
  dataDate: new Date().toISOString().split('T')[0],
  statisTerms: 'DATEDATA',
});

const frequenceOptions = ref<any[]>([]);
const summaryOptions = ref<any[]>([]);

const statisTermsOptions = [
  { label: '本期值', value: 'DATEDATA' },
  { label: '比上期(比)', value: 'S1B' },
  { label: '比上期(差)', value: 'S1C' },
  { label: '比同期(比)', value: 'T1B' },
  { label: '比同期(差)', value: 'T1C' },
  { label: '比年初(比)', value: 'C1B' },
  { label: '比年初(差)', value: 'C1C' },
];

async function loadFrequenceReportOptions() {
  try {
    const res = await dictDataInfo('beehive_report_freqence');
    frequenceOptions.value = res.map((d: any) => ({
      label: d.dictLabel,
      value: d.dictValue,
      isLeaf: false,
    }));
  } catch (error) {
    console.error('加载频度字典失败', error);
  }
}

async function loadSummaryBankOptions() {
  try {
    const res = await listAllSummaryType();
    console.log('Available summary types:', res);
    const filtered = res.filter(
      (item) => item.ssId?.toUpperCase() === ssId.value.toUpperCase(),
    );
    console.log(`Filtered summary types for ${ssId.value}:`, filtered);
    summaryOptions.value = filtered.map((item) => ({
      label: item.summaryTypeName,
      value: item.summaryTypeId,
      isLeaf: false,
    }));
  } catch (error) {
    console.error('加载汇总关系失败', error);
    message.error('加载汇总关系失败');
  }
}

async function handleLoadReports(selectedOptions: any[]) {
  const targetOption = selectedOptions[selectedOptions.length - 1];
  targetOption.loading = true;

  // Level 1: Frequency -> Load Reports
  try {
    const res = await listReportAll({
      reportFreqence: targetOption.value,
      ssId: ssId.value,
    });
    console.log(`Loaded reports for frequency ${targetOption.value}:`, res);
    targetOption.loading = false;
    targetOption.children =
      !res || res.length === 0
        ? [
            {
              label: '该频度下暂无可用报表',
              value: 'no-reports',
              isLeaf: true,
              disabled: true,
            },
          ]
        : res.map((r: any) => ({
            label: `${r.reportId} - ${r.reportName}`,
            value: r.reportId,
            isLeaf: true,
          }));
    frequenceOptions.value = [...frequenceOptions.value];
  } catch (error) {
    console.error('加载报表列表失败', error);
    targetOption.loading = false;
    targetOption.children = [
      {
        label: '加载失败，请重试',
        value: 'error',
        isLeaf: true,
        disabled: true,
      },
    ];
    frequenceOptions.value = [...frequenceOptions.value];
  }
}

async function handleLoadBanks(selectedOptions: any[]) {
  const targetOption = selectedOptions[selectedOptions.length - 1];
  targetOption.loading = true;

  // Level 1: SummaryType -> Load Banks
  try {
    const res = await deptList();
    targetOption.loading = false;
    const flattened = flattenDept(res || []);
    targetOption.children =
      flattened.length === 0
        ? [
            {
              label: '该汇总关系下暂无可用机构',
              value: 'no-banks',
              isLeaf: true,
              disabled: true,
            },
          ]
        : flattened.map((d: any) => ({
            label: `[${d.deptNo || d.deptId}] ${d.deptName}`,
            value: d.deptId.toString(), // Old project uses dept.id
            isLeaf: true,
          }));
    summaryOptions.value = [...summaryOptions.value];
  } catch (error) {
    console.error('加载机构列表失败', error);
    targetOption.loading = false;
    targetOption.children = [
      {
        label: '加载失败，请重试',
        value: 'error',
        isLeaf: true,
        disabled: true,
      },
    ];
    summaryOptions.value = [...summaryOptions.value];
  }
}

function flattenDept(depts: any[], result: any[] = []) {
  depts.forEach((d) => {
    result.push(d);
    if (d.children?.length) flattenDept(d.children, result);
  });
  return result;
}

async function handleQuery() {
  if (queryParams.value.frequenceReport.length !== 2) {
    message.warning('请选择频度和报表');
    return;
  }
  if (queryParams.value.summaryBank.length !== 2) {
    message.warning('请选择汇总关系和机构');
    return;
  }
  if (!queryParams.value.dataDate) {
    message.warning('请选择数据日期');
    return;
  }

  try {
    loading.value = true;
    hasQueried.value = true;
    const res = await queryReportFill({
      ssId: ssId.value,
      reportId: queryParams.value.frequenceReport[1],
      reportFreqence: queryParams.value.frequenceReport[0],
      bankId: queryParams.value.summaryBank[1],
      dataDate: queryParams.value.dataDate,
      statisTerms: queryParams.value.statisTerms,
    });
    queryResult.value = res || '';
  } catch (error) {
    console.error(error);
    message.error('查询失败');
    queryResult.value = null;
  } finally {
    loading.value = false;
  }
}

function resetQuery() {
  queryParams.value = {
    frequenceReport: [],
    summaryBank: [],
    dataDate: new Date().toISOString().split('T')[0],
    statisTerms: 'DATEDATA',
  };
  queryResult.value = null;
  hasQueried.value = false;
}

function handleExport(command: string) {
  message.info(`导出功能 [${command}] 正在开发中`);
}

onMounted(() => {
  loadFrequenceReportOptions();
  loadSummaryBankOptions();
});
</script>

<template>
  <Page auto-content-height>
    <div class="page-container">
      <Card class="query-card shadow-sm">
        <Form layout="inline" class="gap-y-4">
          <Form.Item label="频度报表">
            <Cascader
              v-model:value="queryParams.frequenceReport"
              :options="frequenceOptions"
              :load-data="handleLoadReports"
              placeholder="请选择频度和报表"
              style="width: 300px"
              expand-trigger="hover"
            />
          </Form.Item>
          <Form.Item label="汇总机构">
            <Cascader
              v-model:value="queryParams.summaryBank"
              :options="summaryOptions"
              :load-data="handleLoadBanks"
              placeholder="请选择汇总关系和机构"
              style="width: 300px"
              expand-trigger="hover"
            />
          </Form.Item>
          <Form.Item label="数据日期">
            <DatePicker
              v-model:value="queryParams.dataDate"
              value-format="YYYY-MM-DD"
              style="width: 150px"
            />
          </Form.Item>
          <Form.Item label="统计项">
            <Select
              v-model:value="queryParams.statisTerms"
              style="width: 150px"
              :options="statisTermsOptions"
            />
          </Form.Item>
          <Form.Item>
            <div class="flex gap-2">
              <Button type="primary" @click="handleQuery" :loading="loading">
                <template #icon><SearchOutlined /></template>
                查询
              </Button>
              <Button @click="resetQuery">
                <template #icon><SyncOutlined /></template>
                重置
              </Button>
            </div>
          </Form.Item>
        </Form>
      </Card>

      <!-- 结果展示 -->
      <Card v-if="queryResult" class="shadow-sm report-result-card">
        <template #title>
          <div class="flex items-center gap-4">
            <span>查询结果</span>
          </div>
        </template>

        <div class="report-display-wrapper">
          <ReportDisplay
            :report-html="queryResult"
            :loading="loading"
            :show-toolbar="true"
            :enable-zoom="true"
            :enable-resize="true"
          >
            <template #toolbar-right>
              <Dropdown>
                <Button size="small" type="text" class="toolbar-btn">
                  导出 <ArrowDownOutlined />
                </Button>
                <template #overlay>
                  <Menu>
                    <Menu.Item @click="handleExport('stats')">
                      导出报表及统计项
                    </Menu.Item>
                    <Menu.Item @click="handleExport('report')">
                      导出报表
                    </Menu.Item>
                  </Menu>
                </template>
              </Dropdown>
              <Button size="small" type="text" class="toolbar-btn">
                <template #icon><CheckOutlined /></template>
                校验
              </Button>
              <Button size="small" type="text" class="toolbar-btn">
                <template #icon><SearchOutlined /></template>
                数据追溯
              </Button>
            </template>
          </ReportDisplay>
        </div>
      </Card>

      <Card v-else-if="!hasQueried" class="result-placeholder-card py-20 text-center shadow-sm">
        <Empty description="请选择查询条件进行报表数据查询">
          <template #image>
            <SearchOutlined style="font-size: 64px; color: #bfbfbf" />
          </template>
        </Empty>
      </Card>

      <Card v-else class="result-placeholder-card py-20 shadow-sm">
        <Empty description="暂无查询结果" />
      </Card>
    </div>
  </Page>
</template>

<style scoped>
/* 页面容器 - 使用 flex 布局铺满整个页面 */
.page-container {
  display: flex;
  flex-direction: column;
  height: 100%;
  gap: 16px;
  padding: 16px;
}

/* 查询卡片 - 自适应高度 */
.query-card {
  flex-shrink: 0;
}

/* 查询结果 Card - 占据剩余空间 */
.report-result-card,
.result-placeholder-card {
  flex: 1;
  display: flex;
  flex-direction: column;
  overflow: hidden;
  min-height: 0; /* 重要：允许 flex 子元素缩小 */
}

/* 确保 Card 内容区域也使用 flex 布局 */
.report-result-card :deep(.ant-card-body),
.result-placeholder-card :deep(.ant-card-body) {
  flex: 1;
  overflow: hidden;
  padding: 0;
  display: flex;
  flex-direction: column;
}

/* 占位符卡片的内容居中 */
.result-placeholder-card :deep(.ant-card-body) {
  padding: 20px;
  justify-content: center;
  align-items: center;
}

/* 报表显示容器 - 填充剩余空间并可滚动 */
.report-display-wrapper {
  flex: 1;
  overflow: auto;
  min-height: 0; /* 重要：允许 flex 子元素缩小 */
}
</style>

