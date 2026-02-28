<script setup lang="ts">
import type { VbenFormProps } from '@vben/common-ui';

import type { VxeGridProps } from '#/adapter/vxe-table';
import type { ReportUser } from '#/api/beehive/reportUser/model';

import { ref } from 'vue';

import { Page, useVbenDrawer } from '@vben/common-ui';
import { getVxePopupContainer } from '@vben/utils';

import {
  Button,
  Card,
  Col,
  Input,
  message,
  Modal,
  Popconfirm,
  Row,
  Select,
  Space,
  Table,
} from 'ant-design-vue';

import { useVbenVxeGrid, vxeCheckboxChecked } from '#/adapter/vxe-table';
import {
  addReportUserSilent,
  delReportUser,
  exportReportUser,
  listReportUser,
} from '#/api/beehive/reportUser';
import { listReportAll } from '#/api/beehive/reportDesign';
import { deptIncludeList, lpInstList } from '#/api/system/dept';
import { commonDownloadExcel } from '#/utils/file/download';

import { columns, querySchema } from './data';
import ReportUserDrawer from './report-user-drawer.vue';

// ============ 顶部法人机构选择 ============
const lpInstListOptions = ref<any[]>([]);
const selectedLegalInstNo = ref<string | undefined>();
const selectedLegalInstName = ref<string>('');
const selectedLegalInstDeptId = ref<number | undefined>();

// ============ 标签页 ============
const selectedTab = ref<number>(1);
const tabs = [
  { id: 1, label: '按机构批配' },
  { id: 2, label: '按报表批配' },
  { id: 3, label: '填报人列表' },
];

// ============ 共享数据 ============
const allInstList = ref<any[]>([]);
const allInstLoading = ref(false);
const allReportList = ref<any[]>([]);
const allReportLoading = ref(false);

// ============ Tab1: 按机构批配 ============
const tab1LeftSelectRow = ref<any>(null);
const tab1RightSelectKeys = ref<string[]>([]);
const tab1RightLoading = ref(false);
const tab1Filler = ref('');
const tab1Checker = ref('');
const tab1Principal = ref('');
const tab1Saving = ref(false);

// ============ Tab2: 按报表批配 ============
const tab2LeftSelectRow = ref<any>(null);
const tab2RightSelectKeys = ref<string[]>([]);
const tab2RightLoading = ref(false);
const tab2Filler = ref('');
const tab2Checker = ref('');
const tab2Principal = ref('');
const tab2Saving = ref(false);

// ============ Tab3: 填报人列表 ============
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
        return await listReportUser({
          pageNum: page.currentPage,
          pageSize: page.pageSize,
          ...formValues,
        });
      },
    },
  },
  rowConfig: { keyField: 'bruId' },
  id: 'beehive-report-user-index',
};

const [BasicTable, tableApi] = useVbenVxeGrid({ formOptions, gridOptions });

const [ReportUserDrawerInstance, drawerApi] = useVbenDrawer({
  connectedComponent: ReportUserDrawer,
});

// ============ 初始化 ============
async function initLpInstList() {
  try {
    const data = await lpInstList();
    const list = Array.isArray(data) ? data : (data as any)?.data || [];
    lpInstListOptions.value = list.map((item: any) => ({
      legalInstNo: item.deptNo,
      legalInstName: item.deptName,
      deptId: item.deptId,
    }));
  } catch (error) {
    console.error('获取法人机构列表失败', error);
  }
}

// ============ 法人机构切换 ============
function handleLpInstChange(value: string) {
  selectedLegalInstNo.value = value;
  const selected = lpInstListOptions.value.find(
    (item) => item.legalInstNo === value,
  );
  selectedLegalInstDeptId.value = selected?.deptId;
  selectedLegalInstName.value = selected?.legalInstName || '';

  clearAllTabsData();

  if (value && selected?.deptId) {
    loadInstList(selected.deptId);
    loadReportList();
  }
}

async function loadInstList(deptId: number) {
  allInstLoading.value = true;
  try {
    const data = await deptIncludeList(deptId);
    const list = Array.isArray(data) ? data : [];
    allInstList.value = list.map((item: any) => ({
      instNo: item.deptNo,
      instName: item.deptName,
      deptId: item.deptId,
    }));
  } catch (error) {
    console.error('获取机构列表失败', error);
  } finally {
    allInstLoading.value = false;
  }
}

async function loadReportList() {
  allReportLoading.value = true;
  try {
    const data = await listReportAll({});
    allReportList.value = Array.isArray(data) ? data : [];
  } catch (error) {
    console.error('获取报表列表失败', error);
  } finally {
    allReportLoading.value = false;
  }
}

function clearAllTabsData() {
  allInstList.value = [];
  allReportList.value = [];
  tab1LeftSelectRow.value = null;
  tab1RightSelectKeys.value = [];
  tab1Filler.value = '';
  tab1Checker.value = '';
  tab1Principal.value = '';
  tab2LeftSelectRow.value = null;
  tab2RightSelectKeys.value = [];
  tab2Filler.value = '';
  tab2Checker.value = '';
  tab2Principal.value = '';
}

// ============ Tab 切换 ============
function handleTabChange(id: number) {
  selectedTab.value = id;
  if (id === 1) {
    tab2LeftSelectRow.value = null;
    tab2RightSelectKeys.value = [];
  } else if (id === 2) {
    tab1LeftSelectRow.value = null;
    tab1RightSelectKeys.value = [];
  } else {
    tab1LeftSelectRow.value = null;
    tab1RightSelectKeys.value = [];
    tab2LeftSelectRow.value = null;
    tab2RightSelectKeys.value = [];
  }
}

// ============ Tab1: 按机构批配 ============
async function handleTab1InstClick(row: any) {
  tab1LeftSelectRow.value = row;
  tab1RightSelectKeys.value = [];
  tab1RightLoading.value = true;

  try {
    const res = await listReportUser({
      legalInstNo: selectedLegalInstNo.value,
      instNo: row.instNo,
      pageNum: 1,
      pageSize: 9999,
    });
    const records = (res as any)?.rows || res || [];
    // 预勾选已配置的报表
    tab1RightSelectKeys.value = records
      .map((r: any) => r.reportNo)
      .filter((no: string) =>
        allReportList.value.some((rp: any) => rp.reportId === no),
      );
    // 预填人员信息
    if (records.length > 0) {
      tab1Filler.value = records[0].fitechFiller || '';
      tab1Checker.value = records[0].fitechChecker || '';
      tab1Principal.value = records[0].fitechPrincipal || '';
    } else {
      tab1Filler.value = '';
      tab1Checker.value = '';
      tab1Principal.value = '';
    }
  } catch (error) {
    console.error('查询已有配置失败', error);
  } finally {
    tab1RightLoading.value = false;
  }
}

async function saveTab1() {
  if (!tab1LeftSelectRow.value) {
    message.error('请选择机构');
    return;
  }
  if (tab1RightSelectKeys.value.length === 0) {
    message.error('请勾选报表');
    return;
  }

  const records = tab1RightSelectKeys.value.map((reportId) => {
    const report = allReportList.value.find(
      (r: any) => r.reportId === reportId,
    );
    return {
      legalInstNo: selectedLegalInstNo.value!,
      legalInstName: selectedLegalInstName.value,
      instNo: tab1LeftSelectRow.value.instNo,
      instName: tab1LeftSelectRow.value.instName,
      reportNo: reportId,
      reportName: report?.reportName || '',
      fitechFiller: tab1Filler.value,
      fitechChecker: tab1Checker.value,
      fitechPrincipal: tab1Principal.value,
    };
  });

  tab1Saving.value = true;
  try {
    let succeeded = 0;
    let failed = 0;
    for (const record of records) {
      try {
        await addReportUserSilent(record);
        succeeded++;
      } catch {
        failed++;
      }
    }
    if (failed === 0) {
      message.success(`保存成功，共${succeeded}条`);
    } else {
      message.warning(`保存完成：成功${succeeded}条，失败${failed}条`);
    }
    // 刷新预勾选状态
    await handleTab1InstClick(tab1LeftSelectRow.value);
  } catch (error) {
    console.error('保存失败', error);
  } finally {
    tab1Saving.value = false;
  }
}

// ============ Tab2: 按报表批配 ============
async function handleTab2ReportClick(row: any) {
  tab2LeftSelectRow.value = row;
  tab2RightSelectKeys.value = [];
  tab2RightLoading.value = true;

  try {
    const res = await listReportUser({
      legalInstNo: selectedLegalInstNo.value,
      reportNo: row.reportId,
      pageNum: 1,
      pageSize: 9999,
    });
    const records = (res as any)?.rows || res || [];
    // 预勾选已配置的机构
    tab2RightSelectKeys.value = records
      .map((r: any) => r.instNo)
      .filter((no: string) =>
        allInstList.value.some((inst: any) => inst.instNo === no),
      );
    // 预填人员信息
    if (records.length > 0) {
      tab2Filler.value = records[0].fitechFiller || '';
      tab2Checker.value = records[0].fitechChecker || '';
      tab2Principal.value = records[0].fitechPrincipal || '';
    } else {
      tab2Filler.value = '';
      tab2Checker.value = '';
      tab2Principal.value = '';
    }
  } catch (error) {
    console.error('查询已有配置失败', error);
  } finally {
    tab2RightLoading.value = false;
  }
}

async function saveTab2() {
  if (!tab2LeftSelectRow.value) {
    message.error('请选择报表');
    return;
  }
  if (tab2RightSelectKeys.value.length === 0) {
    message.error('请勾选机构');
    return;
  }

  const records = tab2RightSelectKeys.value.map((instNo) => {
    const inst = allInstList.value.find((i: any) => i.instNo === instNo);
    return {
      legalInstNo: selectedLegalInstNo.value!,
      legalInstName: selectedLegalInstName.value,
      instNo,
      instName: inst?.instName || '',
      reportNo: tab2LeftSelectRow.value.reportId,
      reportName: tab2LeftSelectRow.value.reportName || '',
      fitechFiller: tab2Filler.value,
      fitechChecker: tab2Checker.value,
      fitechPrincipal: tab2Principal.value,
    };
  });

  tab2Saving.value = true;
  try {
    let succeeded = 0;
    let failed = 0;
    for (const record of records) {
      try {
        await addReportUserSilent(record);
        succeeded++;
      } catch {
        failed++;
      }
    }
    if (failed === 0) {
      message.success(`保存成功，共${succeeded}条`);
    } else {
      message.warning(`保存完成：成功${succeeded}条，失败${failed}条`);
    }
    await handleTab2ReportClick(tab2LeftSelectRow.value);
  } catch (error) {
    console.error('保存失败', error);
  } finally {
    tab2Saving.value = false;
  }
}

// ============ Tab3: 填报人列表 ============
function handleAdd() {
  drawerApi.setData({});
  drawerApi.open();
}

async function handleEdit(record: ReportUser.UserRecord) {
  drawerApi.setData({ id: record.bruId });
  drawerApi.open();
}

async function handleDelete(row: ReportUser.UserRecord) {
  await delReportUser(String(row.bruId));
  await tableApi.query();
}

function handleMultiDelete() {
  const rows = tableApi.grid.getCheckboxRecords();
  const ids = rows.map((row: ReportUser.UserRecord) => String(row.bruId));
  Modal.confirm({
    title: '提示',
    okType: 'danger',
    content: `确认删除选中的${ids.length}条记录吗？`,
    onOk: async () => {
      await delReportUser(ids);
      await tableApi.query();
    },
  });
}

function handleDownloadExcel() {
  commonDownloadExcel(
    exportReportUser,
    '填报人管理',
    tableApi.formApi.form.values,
  );
}

// 初始化
initLpInstList();
</script>

<template>
  <Page auto-content-height content-class="flex flex-col">
    <!-- 头部法人机构选择 -->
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
          class="w-[280px]"
          placeholder="请选择法人机构"
          allow-clear
          show-search
          :filter-option="
            (input: string, option: any) =>
              option.label.toLowerCase().includes(input.toLowerCase())
          "
          @change="handleLpInstChange"
        />
      </Space>
    </Card>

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

    <!-- Tab1: 按机构批配 -->
    <div v-if="selectedTab === 1" class="flex-1 overflow-auto">
      <Row :gutter="16">
        <Col :span="10">
          <Card title="机构列表" size="small">
            <Table
              :columns="[
                {
                  title: '序号',
                  dataIndex: 'index',
                  key: 'index',
                  width: 60,
                  align: 'center',
                },
                {
                  title: '机构名称[编号]',
                  dataIndex: 'instNo',
                  key: 'instNo',
                  ellipsis: true,
                  customRender: ({ record }: any) =>
                    `${record.instName}[${record.instNo}]`,
                },
              ]"
              :data-source="
                allInstList.map((item, index) => ({
                  ...item,
                  index: index + 1,
                }))
              "
              :loading="allInstLoading"
              :pagination="false"
              :row-key="(record: any) => record.instNo"
              :row-class-name="
                (record: any) =>
                  tab1LeftSelectRow &&
                  record.instNo === tab1LeftSelectRow.instNo
                    ? 'ant-table-row-selected'
                    : ''
              "
              :custom-row="
                (record: any) => ({
                  onClick: () => handleTab1InstClick(record),
                })
              "
              size="small"
              bordered
              :scroll="{ y: 400 }"
            />
          </Card>
        </Col>
        <Col :span="14">
          <Card title="报表列表（勾选需要分配的报表）" size="small">
            <Table
              :columns="[
                {
                  title: '序号',
                  dataIndex: 'index',
                  key: 'index',
                  width: 60,
                  align: 'center',
                },
                {
                  title: '报表编号',
                  dataIndex: 'reportId',
                  key: 'reportId',
                  width: 120,
                  ellipsis: true,
                },
                {
                  title: '报表名称',
                  dataIndex: 'reportName',
                  key: 'reportName',
                  ellipsis: true,
                },
              ]"
              :data-source="
                allReportList.map((item, index) => ({
                  ...item,
                  index: index + 1,
                }))
              "
              :loading="tab1RightLoading || allReportLoading"
              :pagination="false"
              :row-key="(record: any) => record.reportId"
              :row-selection="{
                selectedRowKeys: tab1RightSelectKeys,
                onChange: (keys: string[]) => (tab1RightSelectKeys = keys),
              }"
              size="small"
              bordered
              :scroll="{ y: 400 }"
            />
          </Card>
        </Col>
      </Row>
      <!-- 人员设置 + 保存 -->
      <Card class="mt-4">
        <Row :gutter="16" align="middle">
          <Col :span="6">
            <span class="mr-2">填表人：</span>
            <Input
              v-model:value="tab1Filler"
              class="w-[140px]"
              placeholder="请输入"
            />
          </Col>
          <Col :span="6">
            <span class="mr-2">复核人：</span>
            <Input
              v-model:value="tab1Checker"
              class="w-[140px]"
              placeholder="请输入"
            />
          </Col>
          <Col :span="6">
            <span class="mr-2">负责人：</span>
            <Input
              v-model:value="tab1Principal"
              class="w-[140px]"
              placeholder="请输入"
            />
          </Col>
          <Col :span="6" class="text-right">
            <Button
              type="primary"
              :loading="tab1Saving"
              :disabled="!tab1LeftSelectRow || tab1RightSelectKeys.length === 0"
              @click="saveTab1"
            >
              保存
            </Button>
          </Col>
        </Row>
      </Card>
    </div>

    <!-- Tab2: 按报表批配 -->
    <div v-else-if="selectedTab === 2" class="flex-1 overflow-auto">
      <Row :gutter="16">
        <Col :span="10">
          <Card title="报表列表" size="small">
            <Table
              :columns="[
                {
                  title: '序号',
                  dataIndex: 'index',
                  key: 'index',
                  width: 60,
                  align: 'center',
                },
                {
                  title: '报表编号',
                  dataIndex: 'reportId',
                  key: 'reportId',
                  width: 120,
                  ellipsis: true,
                },
                {
                  title: '报表名称',
                  dataIndex: 'reportName',
                  key: 'reportName',
                  ellipsis: true,
                },
              ]"
              :data-source="
                allReportList.map((item, index) => ({
                  ...item,
                  index: index + 1,
                }))
              "
              :loading="allReportLoading"
              :pagination="false"
              :row-key="(record: any) => record.reportId"
              :row-class-name="
                (record: any) =>
                  tab2LeftSelectRow &&
                  record.reportId === tab2LeftSelectRow.reportId
                    ? 'ant-table-row-selected'
                    : ''
              "
              :custom-row="
                (record: any) => ({
                  onClick: () => handleTab2ReportClick(record),
                })
              "
              size="small"
              bordered
              :scroll="{ y: 400 }"
            />
          </Card>
        </Col>
        <Col :span="14">
          <Card title="机构列表（勾选需要分配的机构）" size="small">
            <Table
              :columns="[
                {
                  title: '序号',
                  dataIndex: 'index',
                  key: 'index',
                  width: 60,
                  align: 'center',
                },
                {
                  title: '机构名称[编号]',
                  dataIndex: 'instNo',
                  key: 'instNo',
                  ellipsis: true,
                  customRender: ({ record }: any) =>
                    `${record.instName}[${record.instNo}]`,
                },
              ]"
              :data-source="
                allInstList.map((item, index) => ({
                  ...item,
                  index: index + 1,
                }))
              "
              :loading="tab2RightLoading || allInstLoading"
              :pagination="false"
              :row-key="(record: any) => record.instNo"
              :row-selection="{
                selectedRowKeys: tab2RightSelectKeys,
                onChange: (keys: string[]) => (tab2RightSelectKeys = keys),
              }"
              size="small"
              bordered
              :scroll="{ y: 400 }"
            />
          </Card>
        </Col>
      </Row>
      <!-- 人员设置 + 保存 -->
      <Card class="mt-4">
        <Row :gutter="16" align="middle">
          <Col :span="6">
            <span class="mr-2">填表人：</span>
            <Input
              v-model:value="tab2Filler"
              class="w-[140px]"
              placeholder="请输入"
            />
          </Col>
          <Col :span="6">
            <span class="mr-2">复核人：</span>
            <Input
              v-model:value="tab2Checker"
              class="w-[140px]"
              placeholder="请输入"
            />
          </Col>
          <Col :span="6">
            <span class="mr-2">负责人：</span>
            <Input
              v-model:value="tab2Principal"
              class="w-[140px]"
              placeholder="请输入"
            />
          </Col>
          <Col :span="6" class="text-right">
            <Button
              type="primary"
              :loading="tab2Saving"
              :disabled="
                !tab2LeftSelectRow || tab2RightSelectKeys.length === 0
              "
              @click="saveTab2"
            >
              保存
            </Button>
          </Col>
        </Row>
      </Card>
    </div>

    <!-- Tab3: 填报人列表 -->
    <div v-else class="flex-1 overflow-hidden">
      <BasicTable table-title="填报人管理">
        <template #toolbar-tools>
          <Space>
            <a-button
              v-access:code="['beehive:reportUsers:export']"
              @click="handleDownloadExcel"
            >
              导出
            </a-button>
            <a-button
              :disabled="!vxeCheckboxChecked(tableApi)"
              danger
              type="primary"
              v-access:code="['beehive:reportUsers:remove']"
              @click="handleMultiDelete"
            >
              删除
            </a-button>
            <a-button
              type="primary"
              v-access:code="['beehive:reportUsers:add']"
              @click="handleAdd"
            >
              新增
            </a-button>
          </Space>
        </template>
        <template #action="{ row }">
          <Space>
            <GhostButton
              v-access:code="['beehive:reportUsers:edit']"
              @click="handleEdit(row)"
            >
              修改
            </GhostButton>
            <Popconfirm
              :get-popup-container="getVxePopupContainer"
              placement="left"
              title="确认删除？"
              @confirm="handleDelete(row)"
            >
              <GhostButton
                danger
                v-access:code="['beehive:reportUsers:remove']"
                @click.stop=""
              >
                删除
              </GhostButton>
            </Popconfirm>
          </Space>
        </template>
      </BasicTable>
    </div>

    <ReportUserDrawerInstance @reload="tableApi.query()" />
  </Page>
</template>

<style scoped>
:deep(.ant-table-row-selected) td {
  background-color: var(--ant-primary-1, #e6f7ff) !important;
}

:deep(.ant-table-row) {
  cursor: pointer;
}
</style>
