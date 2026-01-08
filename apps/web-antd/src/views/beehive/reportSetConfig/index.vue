<script setup lang="ts">
import type { VbenFormProps } from '@vben/common-ui';

import type { VxeGridProps } from '#/adapter/vxe-table';
import type { FitechRange } from '#/api/beehive/fitechRange/model';
import type { ReportSetConfig } from '#/api/beehive/reportSetConfig/model';

import { ref, watch } from 'vue';

import { Page } from '@vben/common-ui';
import { getVxePopupContainer } from '@vben/utils';

import {
  Button,
  Card,
  Col,
  Descriptions,
  Divider,
  message,
  Modal,
  Popconfirm,
  Row,
  Select,
  Space,
  Table,
} from 'ant-design-vue';

import { useVbenVxeGrid, vxeCheckboxChecked } from '#/adapter/vxe-table';
import { listAllFitechRange } from '#/api/beehive/fitechRange';
import { listReportAll } from '#/api/beehive/reportDesign';
import { listReportSet } from '#/api/beehive/reportSet';
import {
  batchAddReportSetConfig,
  delReportSetConfig,
  exportReportSetConfig,
  listAllReportSetConfig,
  listReportSetConfig,
} from '#/api/beehive/reportSetConfig';
import { lpInstList } from '#/api/system/dept';
import { getDictOptions } from '#/utils/dict';
import { commonDownloadExcel } from '#/utils/file/download';
import { renderDict } from '#/utils/render';

import { columns, querySchema } from './data';

// 头部筛选
const lpInstListOptions = ref<any[]>([]);
const reportSetListOptions = ref<any[]>([]);
const selectedLegalInstNo = ref<string | undefined>();
const selectedReportSetNo = ref<string | undefined>();
const rsForm = ref<any>({
  legalInstNo: undefined,
  legalInstName: undefined,
  reportSetNo: undefined,
  reportSetName: undefined,
  fitechRangeName: undefined,
  reportFreqence: [],
});

// 标签页
const selectedTab = ref<number>(1);
const tabs = [
  { id: 1, label: '机构组选' },
  { id: 2, label: '报表组选' },
  { id: 3, label: '报文集配置列表' },
];

// ============ Tab1: 机构组选 ============
const leftFrList = ref<FitechRange.RangeRecord[]>([]);
const leftFrLoading = ref(false);
const leftFrSelectRow = ref<FitechRange.RangeRecord | null>(null);
const rightRpList = ref<any[]>([]);
const rightRpLoading = ref(false);
const rightRpSelectKeys = ref<string[]>([]);

// ============ Tab2: 报表组选 ============
const leftRpList = ref<any[]>([]);
const leftRpLoading = ref(false);
const leftRpCurrentRow = ref<any>(null);
const rightFrList = ref<FitechRange.RangeRecord[]>([]);
const rightFrLoading = ref(false);
const rightFrSelectKeys = ref<string[]>([]);

// ============ Tab3: 报文集配置列表 ============
const formOptions: VbenFormProps = {
  commonConfig: {
    labelWidth: 100,
    componentProps: { allowClear: true },
  },
  schema: querySchema(),
  wrapperClass: 'grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4',
};

const gridOptions: VxeGridProps = {
  checkboxConfig: { highlight: true, reserve: true },
  columns,
  height: 'auto',
  keepSource: true,
  pagerConfig: {},
  proxyConfig: {
    ajax: {
      query: async ({ page }, formValues = {}) => {
        return await listReportSetConfig({
          pageNum: page.currentPage,
          pageSize: page.pageSize,
          ...formValues,
        });
      },
    },
  },
  rowConfig: { keyField: 'brscId' },
  id: 'beehive-report-set-config-index',
};

const [BasicTable, tableApi] = useVbenVxeGrid({ formOptions, gridOptions });

// ============ 初始化 ============
async function initLpInstList() {
  try {
    const data = await lpInstList();
    lpInstListOptions.value = data.map((item) => ({
      legalInstNo: item.deptNo,
      legalInstName: item.deptName,
    }));
  } catch (error) {
    console.error('获取法人机构列表失败', error);
  }
}

// ============ 头部筛选事件 ============
function handleLpInstChange(value: string) {
  selectedLegalInstNo.value = value;
  selectedReportSetNo.value = undefined;
  reportSetListOptions.value = [];
  clearRsForm();
  clearAllTabsData();

  if (value) {
    loadReportSetList(value);
  }
}

async function loadReportSetList(legalInstNo: string) {
  try {
    const data = await listReportSet({ legalInstNo });
    reportSetListOptions.value = data.rows || [];
  } catch (error) {
    console.error('获取报文集列表失败', error);
  }
}

async function handleReportSetChange(value: string) {
  selectedReportSetNo.value = value;
  clearRsForm();
  clearAllTabsData();

  if (selectedLegalInstNo.value && value) {
    try {
      const data = await listReportSet({
        legalInstNo: selectedLegalInstNo.value,
        reportSetNo: value,
      });
      if (data.rows && data.rows.length > 0) {
        const row = data.rows[0];
        rsForm.value = {
          ...row,
          reportFreqence: row.reportFreqence
            ? row.reportFreqence.split(',')
            : [],
        };
        // 加载左侧口径列表和报表列表
        loadLeftFrList();
        loadLeftRpList();
      }
    } catch (error) {
      console.error('获取报文集信息失败', error);
    }
  }
}

function clearRsForm() {
  rsForm.value = {
    legalInstNo: undefined,
    legalInstName: undefined,
    reportSetNo: undefined,
    reportSetName: undefined,
    fitechRangeName: undefined,
    reportFreqence: [],
  };
}

function clearAllTabsData() {
  leftFrList.value = [];
  leftFrSelectRow.value = null;
  rightRpList.value = [];
  rightRpSelectKeys.value = [];
  leftRpList.value = [];
  leftRpCurrentRow.value = null;
  rightFrList.value = [];
  rightFrSelectKeys.value = [];
}

// ============ Tab 切换 ============
function handleTabChange(id: number) {
  selectedTab.value = id;
  switch (id) {
    case 1: {
      leftRpCurrentRow.value = null;
      rightFrList.value = [];
      rightFrSelectKeys.value = [];

      break;
    }
    case 2: {
      leftFrSelectRow.value = null;
      rightRpList.value = [];
      rightRpSelectKeys.value = [];

      break;
    }
    case 3: {
      leftFrSelectRow.value = null;
      rightRpList.value = [];
      rightRpSelectKeys.value = [];
      leftRpCurrentRow.value = null;
      rightFrList.value = [];
      rightFrSelectKeys.value = [];

      break;
    }
    // No default
  }
}

// ============ Tab1: 机构组选 ============
async function loadLeftFrList() {
  if (!rsForm.value.legalInstNo) return;
  leftFrLoading.value = true;
  try {
    const data = await listAllFitechRange({
      legalInstNo: rsForm.value.legalInstNo,
      fitechRangeName: rsForm.value.fitechRangeName,
    });
    leftFrList.value = data || [];
  } catch (error) {
    console.error('获取口径列表失败', error);
  } finally {
    leftFrLoading.value = false;
  }
}

async function handleLeftFrRowClick(row: FitechRange.RangeRecord) {
  leftFrSelectRow.value = row;
  rightRpList.value = [];
  rightRpSelectKeys.value = [];
  await loadRightRpList();
}

async function loadRightRpList() {
  if (
    !rsForm.value.reportFreqence ||
    rsForm.value.reportFreqence.length === 0
  ) {
    message.error('频度不能为空，请增加频度');
    return;
  }
  if (!leftFrSelectRow.value) return;

  rightRpLoading.value = true;
  try {
    const data = await listReportAll({
      reportFreqence: rsForm.value.reportFreqence.join(','),
    });
    rightRpList.value = data || [];

    // 查询已配置的报表
    const configData = await listAllReportSetConfig({
      legalInstNo: leftFrSelectRow.value.legalInstNo,
      instNo: leftFrSelectRow.value.instNo,
      fitechRangeName: leftFrSelectRow.value.fitechRangeName,
    });
    const configReportNos = new Set(
      (configData || []).map((c: any) => c.reportNo),
    );
    rightRpSelectKeys.value = rightRpList.value
      .filter((r: any) => configReportNos.has(r.reportId))
      .map((r: any) => r.reportId);
  } catch (error) {
    console.error('获取报表列表失败', error);
  } finally {
    rightRpLoading.value = false;
  }
}

async function saveTab1() {
  if (!leftFrSelectRow.value) {
    message.error('请选择机构');
    return;
  }
  if (rightRpSelectKeys.value.length === 0) {
    message.error('请勾选报表');
    return;
  }

  const configList = rightRpSelectKeys.value.map((reportId) => ({
    legalInstNo: leftFrSelectRow.value!.legalInstNo,
    instNo: leftFrSelectRow.value!.instNo,
    fitechRangeName: leftFrSelectRow.value!.fitechRangeName,
    reportSetNo: rsForm.value.reportSetNo,
    reportNo: reportId,
  }));

  try {
    await batchAddReportSetConfig(configList, 'InstType');
    message.success('保存成功');
    tableApi.reload();
    loadRightRpList();
  } catch (error) {
    console.error('保存失败', error);
  }
}

// ============ Tab2: 报表组选 ============
async function loadLeftRpList() {
  if (
    !rsForm.value.reportFreqence ||
    rsForm.value.reportFreqence.length === 0
  ) {
    message.error('频度不能为空，请增加频度');
    return;
  }
  leftRpLoading.value = true;
  try {
    const data = await listReportAll({
      reportFreqence: rsForm.value.reportFreqence.join(','),
    });
    leftRpList.value = data || [];
  } catch (error) {
    console.error('获取报表列表失败', error);
  } finally {
    leftRpLoading.value = false;
  }
}

async function handleLeftRpRowClick(row: any) {
  leftRpCurrentRow.value = row;
  rightFrList.value = [];
  rightFrSelectKeys.value = [];
  await loadRightFrList();
}

async function loadRightFrList() {
  if (!rsForm.value.legalInstNo) return;
  rightFrLoading.value = true;
  try {
    const data = await listAllFitechRange({
      legalInstNo: rsForm.value.legalInstNo,
      fitechRangeName: rsForm.value.fitechRangeName,
    });
    rightFrList.value = data || [];

    // 查询已配置的机构
    const configData = await listAllReportSetConfig({
      reportSetNo: rsForm.value.reportSetNo,
      reportNo: leftRpCurrentRow.value?.reportId,
    });
    const configKeys = new Set(
      (configData || []).map(
        (c: any) => `${c.legalInstNo}_${c.instNo}_${c.fitechRangeName}`,
      ),
    );
    rightFrSelectKeys.value = rightFrList.value
      .filter((r) =>
        configKeys.has(`${r.legalInstNo}_${r.instNo}_${r.fitechRangeName}`),
      )
      .map((r) => `${r.legalInstNo}_${r.instNo}_${r.fitechRangeName}`);
  } catch (error) {
    console.error('获取口径列表失败', error);
  } finally {
    rightFrLoading.value = false;
  }
}

async function saveTab2() {
  if (!leftRpCurrentRow.value) {
    message.error('请选择报表');
    return;
  }
  if (rightFrSelectKeys.value.length === 0) {
    message.error('请勾选机构');
    return;
  }

  const selectedFrRows = rightFrList.value.filter((r) =>
    rightFrSelectKeys.value.includes(
      `${r.legalInstNo}_${r.instNo}_${r.fitechRangeName}`,
    ),
  );
  const configList = selectedFrRows.map((fr) => ({
    legalInstNo: fr.legalInstNo,
    instNo: fr.instNo,
    fitechRangeName: fr.fitechRangeName,
    reportSetNo: rsForm.value.reportSetNo,
    reportNo: leftRpCurrentRow.value.reportId,
  }));

  try {
    await batchAddReportSetConfig(configList, 'ReportType');
    message.success('保存成功');
    tableApi.reload();
    loadRightFrList();
  } catch (error) {
    console.error('保存失败', error);
  }
}

// ============ Tab3: 报文集配置列表 ============
async function handleDelete(row: ReportSetConfig.ConfigRecord) {
  await delReportSetConfig(String(row.brscId));
  await tableApi.query();
}

function handleMultiDelete() {
  const rows = tableApi.grid.getCheckboxRecords();
  const ids = rows.map((row: ReportSetConfig.ConfigRecord) =>
    String(row.brscId),
  );
  Modal.confirm({
    title: '提示',
    okType: 'danger',
    content: `确认删除选中的${ids.length}条记录吗？`,
    onOk: async () => {
      await delReportSetConfig(ids);
      await tableApi.query();
    },
  });
}

function handleDownloadExcel() {
  commonDownloadExcel(
    exportReportSetConfig,
    '报文集配置',
    tableApi.formApi.form.values,
  );
}

// 初始化
initLpInstList();

// 频度变化监听
watch(
  () => rsForm.value.reportFreqence,
  () => {
    if (selectedTab.value === 1 && leftFrSelectRow.value) {
      loadRightRpList();
    } else if (selectedTab.value === 2) {
      loadLeftRpList();
    }
  },
);
</script>

<template>
  <Page auto-content-height content-class="flex flex-col">
    <!-- 头部筛选 -->
    <Card class="mb-4">
      <Space>
        <span>法人机构：</span>
        <Select
          v-model:value="selectedLegalInstNo"
          :options="
            lpInstListOptions.map((item) => ({
              label: `${item.legalInstName}(${item.legalInstNo})`,
              value: item.legalInstNo,
            }))
          "
          class="w-[220px]"
          placeholder="请选择法人机构"
          allow-clear
          show-search
          :filter-option="
            (input: string, option: any) =>
              option.label.toLowerCase().includes(input.toLowerCase())
          "
          @change="handleLpInstChange"
        />
        <span>报文集：</span>
        <Select
          v-model:value="selectedReportSetNo"
          :options="
            reportSetListOptions.map((item: any) => ({
              label: `${item.reportSetName}(${item.reportSetNo})`,
              value: item.reportSetNo,
            }))
          "
          class="w-[220px]"
          placeholder="请选择报文集"
          allow-clear
          show-search
          :filter-option="
            (input: string, option: any) =>
              option.label.toLowerCase().includes(input.toLowerCase())
          "
          @change="handleReportSetChange"
        />
      </Space>
    </Card>

    <!-- 报文集信息 -->
    <Card v-if="rsForm.legalInstNo && rsForm.reportSetNo" class="mb-4">
      <Descriptions :column="4" size="small">
        <Descriptions.Item label="法人机构">
          {{ rsForm.legalInstName }}[{{ rsForm.legalInstNo }}]
        </Descriptions.Item>
        <Descriptions.Item label="报文集">
          {{ rsForm.reportSetName }}[{{ rsForm.reportSetNo }}]
        </Descriptions.Item>
        <Descriptions.Item label="统计口径名称">
          <component
            :is="
              renderDict(rsForm.fitechRangeName, 'beehive_fitech_range_name')
            "
          />
        </Descriptions.Item>
        <Descriptions.Item label="增加频度">
          <Select
            v-model:value="rsForm.reportFreqence"
            :options="getDictOptions('beehive_report_freqence')"
            mode="multiple"
            class="w-[280px]"
            placeholder="请增加频度"
            allow-clear
          />
        </Descriptions.Item>
      </Descriptions>
    </Card>

    <Divider />

    <!-- 标签页按钮组 -->
    <div class="mb-4">
      <Space>
        <Button
          v-for="tab in tabs"
          :key="tab.id"
          :type="selectedTab === tab.id ? 'primary' : 'default'"
          @click="handleTabChange(tab.id)"
        >
          {{ tab.label }}
        </Button>
      </Space>
    </div>

    <!-- Tab1: 机构组选 -->
    <div v-if="selectedTab === 1" class="flex-1 overflow-auto">
      <div class="mb-4 flex justify-end">
        <Button type="primary" @click="saveTab1">保存</Button>
      </div>
      <Row :gutter="16">
        <Col :span="12">
          <h4 class="mb-2">机构列表</h4>
          <Table
            :columns="[
              { title: '序号', dataIndex: 'index', key: 'index', width: 50 },
              {
                title: '法人机构名称[编号]',
                dataIndex: 'legalInstNo',
                key: 'legalInstNo',
                ellipsis: true,
                customRender: ({ record }: any) =>
                  `${record.legalInstName}[${record.legalInstNo}]`,
              },
              {
                title: '机构名称[编号]',
                dataIndex: 'instNo',
                key: 'instNo',
                ellipsis: true,
                customRender: ({ record }: any) =>
                  `${record.instName}[${record.instNo}]`,
              },
              {
                title: '统计口径名称',
                dataIndex: 'fitechRangeName',
                key: 'fitechRangeName',
                width: 120,
              },
            ]"
            :data-source="
              leftFrList.map((item, index) => ({ ...item, index: index + 1 }))
            "
            :loading="leftFrLoading"
            :pagination="false"
            :row-key="
              (record: any) =>
                `${record.legalInstNo}_${record.instNo}_${record.fitechRangeName}`
            "
            :row-class-name="
              (record: any) =>
                leftFrSelectRow &&
                record.legalInstNo === leftFrSelectRow.legalInstNo &&
                record.instNo === leftFrSelectRow.instNo
                  ? 'ant-table-row-selected'
                  : ''
            "
            :custom-row="
              (record: any) => ({
                onClick: () => handleLeftFrRowClick(record),
              })
            "
            size="small"
            bordered
            :scroll="{ y: 400 }"
          />
        </Col>
        <Col :span="12">
          <h4 class="mb-2">报表列表</h4>
          <Table
            :columns="[
              { title: '序号', dataIndex: 'index', key: 'index', width: 50 },
              {
                title: '报表编号',
                dataIndex: 'reportId',
                key: 'reportId',
                ellipsis: true,
              },
              {
                title: '报表名称',
                dataIndex: 'reportName',
                key: 'reportName',
                ellipsis: true,
              },
              {
                title: '频度',
                dataIndex: 'reportFreqence',
                key: 'reportFreqence',
                width: 80,
              },
            ]"
            :data-source="
              rightRpList.map((item, index) => ({ ...item, index: index + 1 }))
            "
            :loading="rightRpLoading"
            :pagination="false"
            :row-key="(record: any) => record.reportId"
            :row-selection="{
              selectedRowKeys: rightRpSelectKeys,
              onChange: (keys: string[]) => (rightRpSelectKeys = keys),
            }"
            size="small"
            bordered
            :scroll="{ y: 400 }"
          />
        </Col>
      </Row>
    </div>

    <!-- Tab2: 报表组选 -->
    <div v-else-if="selectedTab === 2" class="flex-1 overflow-auto">
      <div class="mb-4 flex justify-end">
        <Button type="primary" @click="saveTab2">保存</Button>
      </div>
      <Row :gutter="16">
        <Col :span="12">
          <h4 class="mb-2">报表列表</h4>
          <Table
            :columns="[
              { title: '序号', dataIndex: 'index', key: 'index', width: 50 },
              {
                title: '报表编号',
                dataIndex: 'reportId',
                key: 'reportId',
                ellipsis: true,
              },
              {
                title: '报表名称',
                dataIndex: 'reportName',
                key: 'reportName',
                ellipsis: true,
              },
              {
                title: '频度',
                dataIndex: 'reportFreqence',
                key: 'reportFreqence',
                width: 80,
              },
            ]"
            :data-source="
              leftRpList.map((item, index) => ({ ...item, index: index + 1 }))
            "
            :loading="leftRpLoading"
            :pagination="false"
            :row-key="(record: any) => record.reportId"
            :row-class-name="
              (record: any) =>
                leftRpCurrentRow &&
                record.reportId === leftRpCurrentRow.reportId
                  ? 'ant-table-row-selected'
                  : ''
            "
            :custom-row="
              (record: any) => ({
                onClick: () => handleLeftRpRowClick(record),
              })
            "
            size="small"
            bordered
            :scroll="{ y: 400 }"
          />
        </Col>
        <Col :span="12">
          <h4 class="mb-2">机构列表</h4>
          <Table
            :columns="[
              { title: '序号', dataIndex: 'index', key: 'index', width: 50 },
              {
                title: '法人机构名称[编号]',
                dataIndex: 'legalInstNo',
                key: 'legalInstNo',
                ellipsis: true,
                customRender: ({ record }: any) =>
                  `${record.legalInstName}[${record.legalInstNo}]`,
              },
              {
                title: '机构名称[编号]',
                dataIndex: 'instNo',
                key: 'instNo',
                ellipsis: true,
                customRender: ({ record }: any) =>
                  `${record.instName}[${record.instNo}]`,
              },
              {
                title: '统计口径名称',
                dataIndex: 'fitechRangeName',
                key: 'fitechRangeName',
                width: 120,
              },
            ]"
            :data-source="
              rightFrList.map((item, index) => ({ ...item, index: index + 1 }))
            "
            :loading="rightFrLoading"
            :pagination="false"
            :row-key="
              (record: any) =>
                `${record.legalInstNo}_${record.instNo}_${record.fitechRangeName}`
            "
            :row-selection="{
              selectedRowKeys: rightFrSelectKeys,
              onChange: (keys: string[]) => (rightFrSelectKeys = keys),
            }"
            size="small"
            bordered
            :scroll="{ y: 400 }"
          />
        </Col>
      </Row>
    </div>

    <!-- Tab3: 报文集配置列表 -->
    <div v-else class="flex-1 overflow-hidden">
      <BasicTable table-title="报文集配置列表">
        <template #toolbar-tools>
          <Space>
            <a-button
              v-access:code="['beehive:reportSetConfig:export']"
              @click="handleDownloadExcel"
            >
              导出
            </a-button>
            <a-button
              :disabled="!vxeCheckboxChecked(tableApi)"
              danger
              type="primary"
              v-access:code="['beehive:reportSetConfig:remove']"
              @click="handleMultiDelete"
            >
              删除
            </a-button>
          </Space>
        </template>
        <template #action="{ row }">
          <Popconfirm
            :get-popup-container="getVxePopupContainer"
            placement="left"
            title="确认删除？"
            @confirm="handleDelete(row)"
          >
            <GhostButton
              danger
              v-access:code="['beehive:reportSetConfig:remove']"
              @click.stop=""
            >
              删除
            </GhostButton>
          </Popconfirm>
        </template>
      </BasicTable>
    </div>
  </Page>
</template>

<style scoped>
:deep(.ant-table-row-selected) {
  background-color: #e6f7ff !important;
}
</style>
