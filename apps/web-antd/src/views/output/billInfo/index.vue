<script setup lang="ts">
import { ref, reactive, computed, onMounted } from 'vue';
import { message, Modal, Popconfirm, Space, Table, Form, Input, Select, DatePicker, Button, Row, Col, Drawer, Tag, Tooltip } from 'ant-design-vue';
import type { TableProps } from 'ant-design-vue';
import { listBillInfo, getBillInfo, delBillInfo, addBillInfo, updateBillInfo, getBillSample } from '#/api/output/billInfo';
import type { BillInfo, BillInfoQuery, BillSample } from '#/api/output/billInfo/model';
import { getDictOptions } from '#/utils/dict';
import { DictEnum } from '@vben/constants';
import { download } from '#/utils/file/download';
import dayjs, { Dayjs } from 'dayjs';

// 查询参数
const queryFormRef = ref();
const queryParams = reactive<BillInfoQuery>({
  pageNum: 1,
  pageSize: 10,
});

const loading = ref(false);
const billInfoList = ref<BillInfo[]>([]);
const total = ref(0);
const selectedRowKeys = ref<string[]>([]);
const selectedRows = ref<BillInfo[]>([]);

// 对话框状态
const editModalVisible = ref(false);
const viewDrawerVisible = ref(false);
const sampleModalVisible = ref(false);
const editTitle = ref('');

// 日期范围
const dateRangeApplyDate = ref<[Dayjs, Dayjs]>();
const dateRangeBillDate = ref<[Dayjs, Dayjs]>();

// 表单数据
const editFormRef = ref();
const editForm = reactive<Partial<BillInfo>>({
  billId: '',
  applyDate: '',
  billDate: '',
  billNo: '',
  gmfmc: '',
  gmfnsrsbh: '',
  khlx: '',
  gmfdzdh: '',
  gmfkhh: '',
  gmfyhzh: '',
  gmfxz: '',
  gmfsj: '',
  gmfemail: '',
  gmfsfzhm: '',
  collectionMethod: '',
  xsfmc: '',
  xsfnsrsbh: '',
  xsfdzdh: '',
  xsfyhzh: '',
  jshj: '',
  hjje: '',
  hjse: '',
  kpr: '',
  fhr: '',
  skr: '',
  fpzl: '',
  issueType: '',
  isReverse: '',
  bz: '',
  dataSource: '',
  verifyStatus: '',
  verifyMsg: '',
  datastatus: '',
  checkReason: '',
  pdfstatus: '',
  pdfmessg: '',
  pdfUrl: '',
  oriBillId: '',
  oriBillCode: '',
  oriBillNo: '',
  operatestatus: '',
  xxbbh: '',
  uuid: '',
  xxbzt: '',
  xxbztDm: '',
});

// 查看和票样数据
const viewData = ref<Partial<BillInfo>>({});
const sampleData = ref<Partial<BillSample>>({});

// 表格列配置
const columns = computed(() => [
  {
    title: '操作',
    key: 'action',
    width: 150,
    fixed: 'left' as const,
  },
  {
    title: '校验状态',
    dataIndex: 'verifyStatus',
    key: 'verifyStatus',
    width: 120,
  },
  {
    title: '票据状态',
    dataIndex: 'datastatus',
    key: 'datastatus',
    width: 120,
  },
  {
    title: '票据编号',
    dataIndex: 'billId',
    key: 'billId',
    width: 150,
  },
  {
    title: '申请日期',
    dataIndex: 'applyDate',
    key: 'applyDate',
    width: 120,
  },
  {
    title: '开票日期',
    dataIndex: 'billDate',
    key: 'billDate',
    width: 120,
  },
  {
    title: '发票号码',
    dataIndex: 'billNo',
    key: 'billNo',
    width: 120,
  },
  {
    title: '购方名称',
    dataIndex: 'gmfmc',
    key: 'gmfmc',
    width: 150,
  },
  {
    title: '购方税号',
    dataIndex: 'gmfnsrsbh',
    key: 'gmfnsrsbh',
    width: 150,
  },
  {
    title: '销方名称',
    dataIndex: 'xsfmc',
    key: 'xsfmc',
    width: 150,
  },
  {
    title: '销方税号',
    dataIndex: 'xsfnsrsbh',
    key: 'xsfnsrsbh',
    width: 150,
  },
  {
    title: '合计金额',
    dataIndex: 'hjje',
    key: 'hjje',
    width: 120,
  },
  {
    title: '合计税额',
    dataIndex: 'hjse',
    key: 'hjse',
    width: 120,
  },
  {
    title: '价税合计',
    dataIndex: 'jshj',
    key: 'jshj',
    width: 120,
  },
  {
    title: '发票种类',
    dataIndex: 'fpzl',
    key: 'fpzl',
    width: 120,
  },
  {
    title: '开具种类',
    dataIndex: 'issueType',
    key: 'issueType',
    width: 120,
  },
  {
    title: '数据来源',
    dataIndex: 'dataSource',
    key: 'dataSource',
    width: 120,
  },
  {
    title: 'PDF制版状态',
    dataIndex: 'pdfstatus',
    key: 'pdfstatus',
    width: 120,
  },
]);

// 分页配置
const pagination = computed(() => ({
  current: queryParams.pageNum,
  pageSize: queryParams.pageSize,
  total: total.value,
  showSizeChanger: true,
  showQuickJumper: true,
  showTotal: (total: number) => `共 ${total} 条`,
}));

// 表格选择配置
const rowSelection = computed(() => ({
  selectedRowKeys: selectedRowKeys.value,
  onChange: (keys: string[], rows: BillInfo[]) => {
    selectedRowKeys.value = keys;
    selectedRows.value = rows;
  },
}));

// 是否可以批量操作
const canBatchDelete = computed(() => selectedRowKeys.value.length > 0);
const canBatchEdit = computed(() => selectedRowKeys.value.length === 1);

// 初始化
onMounted(() => {
  getList();
});

// 查询列表
async function getList() {
  loading.value = true;
  try {
    const params = { ...queryParams };
    if (dateRangeApplyDate.value) {
      params.params = {
        beginApplyDate: dateRangeApplyDate.value[0].format('YYYY-MM-DD HH:mm:ss'),
        endApplyDate: dateRangeApplyDate.value[1].format('YYYY-MM-DD HH:mm:ss'),
      };
    }
    if (dateRangeBillDate.value) {
      if (!params.params) params.params = {};
      params.params.beginBillDate = dateRangeBillDate.value[0].format('YYYY-MM-DD HH:mm:ss');
      params.params.endBillDate = dateRangeBillDate.value[1].format('YYYY-MM-DD HH:mm:ss');
    }
    const res = await listBillInfo(params);
    billInfoList.value = res.rows || [];
    total.value = res.total || 0;
  } catch (error) {
    message.error('加载数据失败');
  } finally {
    loading.value = false;
  }
}

// 搜索
function handleQuery() {
  queryParams.pageNum = 1;
  getList();
}

// 重置
function handleReset() {
  queryFormRef.value?.resetFields();
  dateRangeApplyDate.value = undefined;
  dateRangeBillDate.value = undefined;
  Object.assign(queryParams, {
    pageNum: 1,
    pageSize: 10,
    billId: undefined,
    applyDate: undefined,
    billDate: undefined,
    billNo: undefined,
    gmfmc: undefined,
    gmfnsrsbh: undefined,
    xsfmc: undefined,
    xsfnsrsbh: undefined,
    fpzl: undefined,
    issueType: undefined,
    dataSource: undefined,
    verifyStatus: undefined,
    datastatus: undefined,
    pdfstatus: undefined,
  });
  handleQuery();
}

// 表格分页变化
function handleTableChange(pag: any) {
  queryParams.pageNum = pag.current;
  queryParams.pageSize = pag.pageSize;
  getList();
}

// 打开新增对话框
function handleAdd() {
  editTitle.value = '添加数电发票信息';
  Object.assign(editForm, {
    billId: '',
    applyDate: '',
    billDate: '',
    billNo: '',
    gmfmc: '',
    gmfnsrsbh: '',
    khlx: '',
    gmfdzdh: '',
    gmfkhh: '',
    gmfyhzh: '',
    gmfxz: '',
    gmfsj: '',
    gmfemail: '',
    gmfsfzhm: '',
    collectionMethod: '',
    xsfmc: '',
    xsfnsrsbh: '',
    xsfdzdh: '',
    xsfyhzh: '',
    jshj: '',
    hjje: '',
    hjse: '',
    kpr: '',
    fhr: '',
    skr: '',
    fpzl: '',
    issueType: '',
    isReverse: '',
    bz: '',
    dataSource: '',
    verifyStatus: '',
    verifyMsg: '',
    datastatus: '',
    checkReason: '',
    pdfstatus: '',
    pdfmessg: '',
    pdfUrl: '',
    oriBillId: '',
    oriBillCode: '',
    oriBillNo: '',
    operatestatus: '',
    xxbbh: '',
    uuid: '',
    xxbzt: '',
    xxbztDm: '',
  });
  editModalVisible.value = true;
}

// 打开修改对话框
async function handleEdit(record: BillInfo) {
  editTitle.value = '修改数电发票信息';
  loading.value = true;
  try {
    const res = await getBillInfo(record.billId!);
    Object.assign(editForm, res);
    editModalVisible.value = true;
  } catch (error) {
    message.error('加载数据失败');
  } finally {
    loading.value = false;
  }
}

// 打开查看抽屉
async function handleView(record: BillInfo) {
  loading.value = true;
  try {
    const res = await getBillInfo(record.billId!);
    viewData.value = res;
    viewDrawerVisible.value = true;
  } catch (error) {
    message.error('加载数据失败');
  } finally {
    loading.value = false;
  }
}

// 打开票样对话框
async function handleSample(record: BillInfo) {
  loading.value = true;
  try {
    const res = await getBillSample(record.billId!);
    sampleData.value = res;
    sampleModalVisible.value = true;
  } catch (error) {
    message.error('加载票样失败');
  } finally {
    loading.value = false;
  }
}

// 删除
function handleDelete(record: BillInfo) {
  Modal.confirm({
    title: '确认删除',
    content: `是否确认删除发票编号为"${record.billId}"的数据项？`,
    okText: '确定',
    cancelText: '取消',
    onOk: async () => {
      try {
        await delBillInfo(record.billId!);
        message.success('删除成功');
        getList();
      } catch (error) {
        message.error('删除失败');
      }
    },
  });
}

// 批量删除
function handleBatchDelete() {
  Modal.confirm({
    title: '确认删除',
    content: `是否确认删除选中的 ${selectedRowKeys.value.length} 条数据？`,
    okText: '确定',
    cancelText: '取消',
    onOk: async () => {
      try {
        for (const id of selectedRowKeys.value) {
          await delBillInfo(id);
        }
        message.success('删除成功');
        selectedRowKeys.value = [];
        selectedRows.value = [];
        getList();
      } catch (error) {
        message.error('删除失败');
      }
    },
  });
}

// 提交表单
async function handleSubmit() {
  try {
    await editFormRef.value.validate();
    loading.value = true;
    if (editForm.billId) {
      await updateBillInfo(editForm);
      message.success('修改成功');
    } else {
      await addBillInfo(editForm);
      message.success('新增成功');
    }
    editModalVisible.value = false;
    getList();
  } catch (error) {
    if (error !== false) {
      message.error('操作失败');
    }
  } finally {
    loading.value = false;
  }
}

// 取消
function handleCancel() {
  editModalVisible.value = false;
  editFormRef.value?.resetFields();
}

// 导出
function handleExport() {
  download('output/billInfo/export', queryParams, `billInfo_${new Date().getTime()}.xlsx`);
}

// 获取字典标签
function getDictLabel(dictType: string, value: string) {
  const options = getDictOptions(dictType);
  const option = options.find((opt: any) => opt.value === value);
  return option?.label || value;
}
</script>

<template>
  <div class="app-container">
    <!-- 搜索表单 -->
    <Form ref="queryFormRef" :model="queryParams" layout="inline">
      <Form.Item label="票据编号" name="billId">
        <Input v-model:value="queryParams.billId" placeholder="请输入票据编号" style="width: 200px" />
      </Form.Item>
      <Form.Item label="申请日期">
        <DatePicker.RangePicker
          v-model:value="dateRangeApplyDate"
          value-format="YYYY-MM-DD HH:mm:ss"
          style="width: 300px"
        />
      </Form.Item>
      <Form.Item label="开票日期">
        <DatePicker.RangePicker
          v-model:value="dateRangeBillDate"
          value-format="YYYY-MM-DD HH:mm:ss"
          style="width: 300px"
        />
      </Form.Item>
      <Form.Item label="发票号码" name="billNo">
        <Input v-model:value="queryParams.billNo" placeholder="请输入发票号码" style="width: 200px" />
      </Form.Item>
      <Form.Item label="购方名称" name="gmfmc">
        <Input v-model:value="queryParams.gmfmc" placeholder="请输入购方名称" style="width: 200px" />
      </Form.Item>
      <Form.Item label="购方税号" name="gmfnsrsbh">
        <Input v-model:value="queryParams.gmfnsrsbh" placeholder="请输入购方税号" style="width: 200px" />
      </Form.Item>
      <Form.Item label="销方名称" name="xsfmc">
        <Input v-model:value="queryParams.xsfmc" placeholder="请输入销方名称" style="width: 200px" />
      </Form.Item>
      <Form.Item label="销方税号" name="xsfnsrsbh">
        <Input v-model:value="queryParams.xsfnsrsbh" placeholder="请输入销方税号" style="width: 200px" />
      </Form.Item>
      <Form.Item label="发票种类" name="fpzl">
        <Select v-model:value="queryParams.fpzl" placeholder="请选择发票种类" style="width: 150px" allow-clear>
          <Select.Option v-for="dict in getDictOptions(DictEnum.OUTPUT_FPZL)" :key="dict.value" :value="dict.value">
            {{ dict.label }}
          </Select.Option>
        </Select>
      </Form.Item>
      <Form.Item label="开具种类" name="issueType">
        <Select v-model:value="queryParams.issueType" placeholder="请选择开具种类" style="width: 150px" allow-clear>
          <Select.Option v-for="dict in getDictOptions(DictEnum.OUTPUT_ISSUE_TYPE)" :key="dict.value" :value="dict.value">
            {{ dict.label }}
          </Select.Option>
        </Select>
      </Form.Item>
      <Form.Item label="数据来源" name="dataSource">
        <Select v-model:value="queryParams.dataSource" placeholder="请选择数据来源" style="width: 150px" allow-clear>
          <Select.Option v-for="dict in getDictOptions(DictEnum.OUTPUT_DATA_SOURCE_BILL)" :key="dict.value" :value="dict.value">
            {{ dict.label }}
          </Select.Option>
        </Select>
      </Form.Item>
      <Form.Item label="校验状态" name="verifyStatus">
        <Select v-model:value="queryParams.verifyStatus" placeholder="请选择校验状态" style="width: 150px" allow-clear>
          <Select.Option v-for="dict in getDictOptions(DictEnum.OUTPUT_VERIFY_STATUS)" :key="dict.value" :value="dict.value">
            {{ dict.label }}
          </Select.Option>
        </Select>
      </Form.Item>
      <Form.Item label="票据状态" name="datastatus">
        <Select v-model:value="queryParams.datastatus" placeholder="请选择票据状态" style="width: 150px" allow-clear>
          <Select.Option v-for="dict in getDictOptions(DictEnum.OUTPUT_DATASTATUS)" :key="dict.value" :value="dict.value">
            {{ dict.label }}
          </Select.Option>
        </Select>
      </Form.Item>
      <Form.Item label="PDF制版状态" name="pdfstatus">
        <Select v-model:value="queryParams.pdfstatus" placeholder="请选择PDF制版状态" style="width: 150px" allow-clear>
          <Select.Option v-for="dict in getDictOptions(DictEnum.OUTPUT_PDFSTATUS)" :key="dict.value" :value="dict.value">
            {{ dict.label }}
          </Select.Option>
        </Select>
      </Form.Item>
      <Form.Item>
        <Button type="primary" @click="handleQuery">搜索</Button>
        <Button style="margin-left: 8px" @click="handleReset">重置</Button>
      </Form.Item>
    </Form>

    <!-- 操作按钮 -->
    <div style="margin-bottom: 16px">
      <Space>
        <Button type="primary" icon="+" @click="handleAdd">新增</Button>
        <Button type="primary" :disabled="!canBatchEdit" @click="handleEdit(selectedRows[0])">修改</Button>
        <Button danger :disabled="!canBatchDelete" @click="handleBatchDelete">删除</Button>
        <Button @click="handleExport">导出</Button>
      </Space>
    </div>

    <!-- 数据表格 -->
    <Table
      :columns="columns"
      :data-source="billInfoList"
      :loading="loading"
      :pagination="pagination"
      :row-selection="rowSelection"
      :scroll="{ x: 2000 }"
      @change="handleTableChange"
      row-key="billId"
    >
      <template #bodyCell="{ column, record }">
        <template v-if="column.key === 'action'">
          <Space>
            <Button type="link" size="small" @click="handleEdit(record)">修改</Button>
            <Button type="link" size="small" danger @click="handleDelete(record)">删除</Button>
            <Button type="link" size="small" @click="handleView(record)">查看</Button>
            <Button type="link" size="small" @click="handleSample(record)">票样</Button>
          </Space>
        </template>
        <template v-else-if="column.key === 'verifyStatus'">
          <Tag :color="record.verifyStatus === '01' ? 'success' : 'error'">
            {{ getDictLabel(DictEnum.OUTPUT_VERIFY_STATUS, record.verifyStatus) }}
          </Tag>
        </template>
        <template v-else-if="column.key === 'datastatus'">
          <Tag :color="record.datastatus === '08' ? 'success' : 'warning'">
            {{ getDictLabel(DictEnum.OUTPUT_DATASTATUS, record.datastatus) }}
          </Tag>
        </template>
        <template v-else-if="column.key === 'fpzl'">
          {{ getDictLabel(DictEnum.OUTPUT_FPZL, record.fpzl) }}
        </template>
        <template v-else-if="column.key === 'issueType'">
          {{ getDictLabel(DictEnum.OUTPUT_ISSUE_TYPE, record.issueType) }}
        </template>
        <template v-else-if="column.key === 'dataSource'">
          {{ getDictLabel(DictEnum.OUTPUT_DATA_SOURCE_BILL, record.dataSource) }}
        </template>
        <template v-else-if="column.key === 'pdfstatus'">
          {{ getDictLabel(DictEnum.OUTPUT_PDFSTATUS, record.pdfstatus) }}
        </template>
      </template>
    </Table>

    <!-- 新增/修改对话框 -->
    <Modal
      v-model:open="editModalVisible"
      :title="editTitle"
      width="1100px"
      :footer-style="{ textAlign: 'right' }"
    >
      <Form ref="editFormRef" :model="editForm" :label-col="{ span: 4 }" :wrapper-col="{ span: 18 }">
        <Divider orientation="center">票面信息</Divider>
        <Row :gutter="16">
          <Col :span="12">
            <Form.Item label="票据编号" name="billId" :rules="[{ required: true, message: '请输入票据编号' }]">
              <Input v-model:value="editForm.billId" placeholder="请输入票据编号" :disabled="!!editForm.billId" />
            </Form.Item>
          </Col>
          <Col :span="12">
            <Form.Item label="申请日期" name="applyDate">
              <DatePicker v-model:value="editForm.applyDate" show-time style="width: 100%" format="YYYY-MM-DD HH:mm:ss" value-format="YYYY-MM-DD HH:mm:ss" :disabled="!!editForm.billId" />
            </Form.Item>
          </Col>
        </Row>
        <Row :gutter="16">
          <Col :span="12">
            <Form.Item label="开票日期" name="billDate">
              <DatePicker v-model:value="editForm.billDate" show-time style="width: 100%" format="YYYY-MM-DD HH:mm:ss" value-format="YYYY-MM-DD HH:mm:ss" :disabled="!!editForm.billId" />
            </Form.Item>
          </Col>
          <Col :span="12">
            <Form.Item label="发票号码" name="billNo">
              <Input v-model:value="editForm.billNo" placeholder="请输入发票号码" :disabled="!!editForm.billId" />
            </Form.Item>
          </Col>
        </Row>
        <Row :gutter="16">
          <Col :span="12">
            <Form.Item label="购方名称" name="gmfmc" :rules="[{ required: true, message: '请输入购方名称' }]">
              <Input v-model:value="editForm.gmfmc" placeholder="请输入购方名称" disabled />
            </Form.Item>
          </Col>
          <Col :span="12">
            <Form.Item label="购方税号" name="gmfnsrsbh" :rules="[{ required: true, message: '请输入购方税号' }]">
              <Input v-model:value="editForm.gmfnsrsbh" placeholder="请输入购方税号" disabled />
            </Form.Item>
          </Col>
        </Row>
        <Row :gutter="16">
          <Col :span="12">
            <Form.Item label="购方客户类型" name="khlx">
              <Select v-model:value="editForm.khlx" placeholder="请选择购方客户类型" allow-clear disabled>
                <Select.Option v-for="dict in getDictOptions(DictEnum.OUTPUT_KHLX)" :key="dict.value" :value="dict.value">
                  {{ dict.label }}
                </Select.Option>
              </Select>
            </Form.Item>
          </Col>
          <Col :span="12">
            <Form.Item label="购方地址电话" name="gmfdzdh">
              <Input.TextArea v-model:value="editForm.gmfdzdh" placeholder="请输入购方地址电话" disabled />
            </Form.Item>
          </Col>
        </Row>
        <Row :gutter="16">
          <Col :span="12">
            <Form.Item label="购方开户行" name="gmfkhh">
              <Input.TextArea v-model:value="editForm.gmfkhh" placeholder="请输入购方开户行" disabled />
            </Form.Item>
          </Col>
          <Col :span="12">
            <Form.Item label="购方银行账号" name="gmfyhzh">
              <Input.TextArea v-model:value="editForm.gmfyhzh" placeholder="请输入购方银行账号" disabled />
            </Form.Item>
          </Col>
        </Row>
        <Row :gutter="16">
          <Col :span="12">
            <Form.Item label="购方性质" name="gmfxz">
              <Select v-model:value="editForm.gmfxz" placeholder="请选择购方性质" allow-clear :disabled="!!editForm.billId">
                <Select.Option v-for="dict in getDictOptions(DictEnum.OUTPUT_GMFXZ)" :key="dict.value" :value="dict.value">
                  {{ dict.label }}
                </Select.Option>
              </Select>
            </Form.Item>
          </Col>
          <Col :span="12">
            <Form.Item label="购方手机" name="gmfsj">
              <Input v-model:value="editForm.gmfsj" placeholder="请输入购方手机" :disabled="!!editForm.billId" />
            </Form.Item>
          </Col>
        </Row>
        <Row :gutter="16">
          <Col :span="12">
            <Form.Item label="购方身份证号码" name="gmfsfzhm">
              <Input v-model:value="editForm.gmfsfzhm" placeholder="请输入购方身份证号码" :disabled="!!editForm.billId" />
            </Form.Item>
          </Col>
          <Col :span="12">
            <Form.Item label="购方邮箱" name="gmfemail">
              <Input v-model:value="editForm.gmfemail" placeholder="请输入购方邮箱" :disabled="!!editForm.billId" />
            </Form.Item>
          </Col>
        </Row>
        <Row :gutter="16">
          <Col :span="12">
            <Form.Item label="购方取票方式" name="collectionMethod">
              <Select v-model:value="editForm.collectionMethod" placeholder="请选择购方取票方式" allow-clear :disabled="!!editForm.billId">
                <Select.Option v-for="dict in getDictOptions(DictEnum.OUTPUT_COLLECTION_METHOD)" :key="dict.value" :value="dict.value">
                  {{ dict.label }}
                </Select.Option>
              </Select>
            </Form.Item>
          </Col>
        </Row>
        <Row :gutter="16">
          <Col :span="12">
            <Form.Item label="销方名称" name="xsfmc" :rules="[{ required: true, message: '请输入销方名称' }]">
              <Input.TextArea v-model:value="editForm.xsfmc" placeholder="请输入销方名称" :disabled="!!editForm.billId" />
            </Form.Item>
          </Col>
          <Col :span="12">
            <Form.Item label="销方税号" name="xsfnsrsbh" :rules="[{ required: true, message: '请输入销方税号' }]">
              <Input v-model:value="editForm.xsfnsrsbh" placeholder="请输入销方税号" :disabled="!!editForm.billId" />
            </Form.Item>
          </Col>
        </Row>
        <Row :gutter="16">
          <Col :span="12">
            <Form.Item label="销方地址电话" name="xsfdzdh" :rules="[{ required: true, message: '请输入销方地址电话' }]">
              <Input.TextArea v-model:value="editForm.xsfdzdh" placeholder="请输入销方地址电话" :disabled="!!editForm.billId" />
            </Form.Item>
          </Col>
          <Col :span="12">
            <Form.Item label="销方银行账号" name="xsfyhzh" :rules="[{ required: true, message: '请输入销方银行账号' }]">
              <Input.TextArea v-model:value="editForm.xsfyhzh" placeholder="请输入销方银行账号" :disabled="!!editForm.billId" />
            </Form.Item>
          </Col>
        </Row>
        <Row :gutter="16">
          <Col :span="12">
            <Form.Item label="合计金额" name="hjje" :rules="[{ required: true, message: '请输入合计金额' }]">
              <Input v-model:value="editForm.hjje" placeholder="请输入合计金额" :disabled="!!editForm.billId" />
            </Form.Item>
          </Col>
          <Col :span="12">
            <Form.Item label="合计税额" name="hjse" :rules="[{ required: true, message: '请输入合计税额' }]">
              <Input v-model:value="editForm.hjse" placeholder="请输入合计税额" :disabled="!!editForm.billId" />
            </Form.Item>
          </Col>
        </Row>
        <Row :gutter="16">
          <Col :span="12">
            <Form.Item label="价税合计" name="jshj" :rules="[{ required: true, message: '请输入价税合计' }]">
              <Input v-model:value="editForm.jshj" placeholder="请输入价税合计" :disabled="!!editForm.billId" />
            </Form.Item>
          </Col>
          <Col :span="12">
            <Form.Item label="开票人" name="kpr">
              <Input v-model:value="editForm.kpr" placeholder="请输入开票人" :disabled="!!editForm.billId" />
            </Form.Item>
          </Col>
        </Row>
        <Row :gutter="16">
          <Col :span="12">
            <Form.Item label="复核人" name="fhr">
              <Input v-model:value="editForm.fhr" placeholder="请输入复核人" :disabled="!!editForm.billId" />
            </Form.Item>
          </Col>
          <Col :span="12">
            <Form.Item label="收款人" name="skr">
              <Input v-model:value="editForm.skr" placeholder="请输入收款人" :disabled="!!editForm.billId" />
            </Form.Item>
          </Col>
        </Row>

        <Divider orientation="center">开票信息</Divider>
        <Row :gutter="16">
          <Col :span="12">
            <Form.Item label="发票种类" name="fpzl" :rules="[{ required: true, message: '请选择发票种类' }]">
              <Select v-model:value="editForm.fpzl" placeholder="请选择发票种类" allow-clear :disabled="!!editForm.billId">
                <Select.Option v-for="dict in getDictOptions(DictEnum.OUTPUT_FPZL)" :key="dict.value" :value="dict.value">
                  {{ dict.label }}
                </Select.Option>
              </Select>
            </Form.Item>
          </Col>
          <Col :span="12">
            <Form.Item label="开具种类" name="issueType">
              <Select v-model:value="editForm.issueType" placeholder="请选择开具种类" allow-clear :disabled="!!editForm.billId">
                <Select.Option v-for="dict in getDictOptions(DictEnum.OUTPUT_ISSUE_TYPE)" :key="dict.value" :value="dict.value">
                  {{ dict.label }}
                </Select.Option>
              </Select>
            </Form.Item>
          </Col>
        </Row>
        <Row :gutter="16">
          <Col :span="12">
            <Form.Item label="红冲状态" name="isReverse">
              <Select v-model:value="editForm.isReverse" placeholder="请选择红冲状态" allow-clear :disabled="!!editForm.billId">
                <Select.Option v-for="dict in getDictOptions(DictEnum.OUTPUT_IS_REVERSE)" :key="dict.value" :value="dict.value">
                  {{ dict.label }}
                </Select.Option>
              </Select>
            </Form.Item>
          </Col>
          <Col :span="12">
            <Form.Item label="备注" name="bz">
              <Input.TextArea v-model:value="editForm.bz" placeholder="请输入备注" />
            </Form.Item>
          </Col>
        </Row>

        <Divider orientation="center" v-if="editForm.billId">数据状态信息</Divider>
        <Row :gutter="16" v-if="editForm.billId">
          <Col :span="12">
            <Form.Item label="数据来源" name="dataSource">
              <Select v-model:value="editForm.dataSource" placeholder="请选择数据来源" allow-clear disabled>
                <Select.Option v-for="dict in getDictOptions(DictEnum.OUTPUT_DATA_SOURCE_BILL)" :key="dict.value" :value="dict.value">
                  {{ dict.label }}
                </Select.Option>
              </Select>
            </Form.Item>
          </Col>
          <Col :span="12">
            <Form.Item label="校验状态" name="verifyStatus">
              <Select v-model:value="editForm.verifyStatus" placeholder="请选择校验状态" allow-clear disabled>
                <Select.Option v-for="dict in getDictOptions(DictEnum.OUTPUT_VERIFY_STATUS)" :key="dict.value" :value="dict.value">
                  {{ dict.label }}
                </Select.Option>
              </Select>
            </Form.Item>
          </Col>
        </Row>
        <Row :gutter="16" v-if="editForm.billId">
          <Col :span="12">
            <Form.Item label="校验信息" name="verifyMsg">
              <Input.TextArea v-model:value="editForm.verifyMsg" disabled />
            </Form.Item>
          </Col>
          <Col :span="12">
            <Form.Item label="票据状态" name="datastatus">
              <Select v-model:value="editForm.datastatus" placeholder="请选择票据状态" allow-clear disabled>
                <Select.Option v-for="dict in getDictOptions(DictEnum.OUTPUT_DATASTATUS)" :key="dict.value" :value="dict.value">
                  {{ dict.label }}
                </Select.Option>
              </Select>
            </Form.Item>
          </Col>
        </Row>
        <Row :gutter="16" v-if="editForm.billId">
          <Col :span="12">
            <Form.Item :label="editForm.datastatus === '19' ? '红冲撤回原因' : '审核拒绝原因'" name="checkReason">
              <Input.TextArea v-model:value="editForm.checkReason" disabled />
            </Form.Item>
          </Col>
        </Row>

        <Divider orientation="center" v-if="editForm.billId">蓝票或红票PDF制版信息</Divider>
        <Row :gutter="16" v-if="editForm.billId">
          <Col :span="12">
            <Form.Item label="PDF制版状态" name="pdfstatus">
              <Select v-model:value="editForm.pdfstatus" placeholder="请选择PDF制版状态" allow-clear disabled>
                <Select.Option v-for="dict in getDictOptions(DictEnum.OUTPUT_PDFSTATUS)" :key="dict.value" :value="dict.value">
                  {{ dict.label }}
                </Select.Option>
              </Select>
            </Form.Item>
          </Col>
          <Col :span="12">
            <Form.Item label="PDF错误原因" name="pdfmessg">
              <Input.TextArea v-model:value="editForm.pdfmessg" disabled />
            </Form.Item>
          </Col>
        </Row>
        <Row :gutter="16" v-if="editForm.billId">
          <Col :span="24">
            <Form.Item label="PDF下载链接" name="pdfUrl">
              <Input.TextArea v-model:value="editForm.pdfUrl" disabled />
            </Form.Item>
          </Col>
        </Row>

        <Divider orientation="center" v-if="editForm.billId">原蓝票发票信息</Divider>
        <Row :gutter="16" v-if="editForm.billId">
          <Col :span="12">
            <Form.Item label="原蓝票票据编号" name="oriBillId">
              <Input v-model:value="editForm.oriBillId" disabled />
            </Form.Item>
          </Col>
          <Col :span="12">
            <Form.Item label="原蓝票发票代码" name="oriBillCode">
              <Input v-model:value="editForm.oriBillCode" disabled />
            </Form.Item>
          </Col>
        </Row>
        <Row :gutter="16" v-if="editForm.billId">
          <Col :span="12">
            <Form.Item label="原蓝票发票号码" name="oriBillNo">
              <Input v-model:value="editForm.oriBillNo" disabled />
            </Form.Item>
          </Col>
          <Col :span="12">
            <Form.Item label="原蓝票票据状态" name="operatestatus">
              <Select v-model:value="editForm.operatestatus" placeholder="请选择原蓝票票据状态" allow-clear disabled>
                <Select.Option v-for="dict in getDictOptions(DictEnum.OUTPUT_DATASTATUS)" :key="dict.value" :value="dict.value">
                  {{ dict.label }}
                </Select.Option>
              </Select>
            </Form.Item>
          </Col>
        </Row>

        <Divider orientation="center" v-if="editForm.billId">红冲信息</Divider>
        <Row :gutter="16" v-if="editForm.billId">
          <Col :span="12">
            <Form.Item label="红字信息表编号" name="xxbbh">
              <Input v-model:value="editForm.xxbbh" disabled />
            </Form.Item>
          </Col>
          <Col :span="12">
            <Form.Item label="红字信息表业务ID" name="uuid">
              <Input v-model:value="editForm.uuid" disabled />
            </Form.Item>
          </Col>
        </Row>
        <Row :gutter="16" v-if="editForm.billId">
          <Col :span="12">
            <Form.Item label="红字信息表状态" name="xxbzt">
              <Input v-model:value="editForm.xxbzt" disabled />
            </Form.Item>
          </Col>
          <Col :span="12">
            <Form.Item label="红字信息表状态代码" name="xxbztDm">
              <Select v-model:value="editForm.xxbztDm" placeholder="请选择红字信息表状态代码" allow-clear disabled>
                <Select.Option v-for="dict in getDictOptions(DictEnum.OUTPUT_XXBZT_DM)" :key="dict.value" :value="dict.value">
                  {{ dict.label }}
                </Select.Option>
              </Select>
            </Form.Item>
          </Col>
        </Row>
      </Form>

      <template #footer>
        <Button @click="handleCancel">取消</Button>
        <Button type="primary" :loading="loading" @click="handleSubmit">确定</Button>
      </template>
    </Modal>

    <!-- 查看抽屉 -->
    <Drawer v-model:open="viewDrawerVisible" title="查看发票信息" width="1100px">
      <Descriptions :column="2" bordered>
        <Descriptions.Item label="票据编号">{{ viewData.billId }}</Descriptions.Item>
        <Descriptions.Item label="申请日期">{{ viewData.applyDate }}</Descriptions.Item>
        <Descriptions.Item label="开票日期">{{ viewData.billDate }}</Descriptions.Item>
        <Descriptions.Item label="发票号码">{{ viewData.billNo }}</Descriptions.Item>
        <Descriptions.Item label="购方名称">{{ viewData.gmfmc }}</Descriptions.Item>
        <Descriptions.Item label="购方税号">{{ viewData.gmfnsrsbh }}</Descriptions.Item>
        <Descriptions.Item label="购方客户类型">
          {{ getDictLabel(DictEnum.OUTPUT_KHLX, viewData.khlx) }}
        </Descriptions.Item>
        <Descriptions.Item label="购方地址电话">{{ viewData.gmfdzdh }}</Descriptions.Item>
        <Descriptions.Item label="购方开户行">{{ viewData.gmfkhh }}</Descriptions.Item>
        <Descriptions.Item label="购方银行账号">{{ viewData.gmfyhzh }}</Descriptions.Item>
        <Descriptions.Item label="销方名称">{{ viewData.xsfmc }}</Descriptions.Item>
        <Descriptions.Item label="销方税号">{{ viewData.xsfnsrsbh }}</Descriptions.Item>
        <Descriptions.Item label="销方地址电话">{{ viewData.xsfdzdh }}</Descriptions.Item>
        <Descriptions.Item label="销方银行账号">{{ viewData.xsfyhzh }}</Descriptions.Item>
        <Descriptions.Item label="合计金额">{{ viewData.hjje }}</Descriptions.Item>
        <Descriptions.Item label="合计税额">{{ viewData.hjse }}</Descriptions.Item>
        <Descriptions.Item label="价税合计">{{ viewData.jshj }}</Descriptions.Item>
        <Descriptions.Item label="开票人">{{ viewData.kpr }}</Descriptions.Item>
        <Descriptions.Item label="复核人">{{ viewData.fhr }}</Descriptions.Item>
        <Descriptions.Item label="收款人">{{ viewData.skr }}</Descriptions.Item>
        <Descriptions.Item label="发票种类">
          {{ getDictLabel(DictEnum.OUTPUT_FPZL, viewData.fpzl) }}
        </Descriptions.Item>
        <Descriptions.Item label="开具种类">
          {{ getDictLabel(DictEnum.OUTPUT_ISSUE_TYPE, viewData.issueType) }}
        </Descriptions.Item>
        <Descriptions.Item label="备注">{{ viewData.bz }}</Descriptions.Item>
        <Descriptions.Item label="数据来源">
          {{ getDictLabel(DictEnum.OUTPUT_DATA_SOURCE_BILL, viewData.dataSource) }}
        </Descriptions.Item>
        <Descriptions.Item label="校验状态">
          {{ getDictLabel(DictEnum.OUTPUT_VERIFY_STATUS, viewData.verifyStatus) }}
        </Descriptions.Item>
        <Descriptions.Item label="校验信息">{{ viewData.verifyMsg }}</Descriptions.Item>
        <Descriptions.Item label="票据状态">
          {{ getDictLabel(DictEnum.OUTPUT_DATASTATUS, viewData.datastatus) }}
        </Descriptions.Item>
      </Descriptions>
    </Drawer>

    <!-- 票样对话框 -->
    <Modal v-model:open="sampleModalVisible" title="发票票样" width="1100px" :footer="null">
      <div style="padding: 20px; text-align: center">
        <Alert message="票样功能需要根据实际业务需求实现" type="info" show-icon />
        <div style="margin-top: 20px">
          <p>票据编号: {{ sampleData.billId }}</p>
          <p>发票代码: {{ sampleData.invoiceCode }}</p>
          <p>发票号码: {{ sampleData.invoiceNo }}</p>
          <p>开票日期: {{ sampleData.invoiceIssueDate }}</p>
          <p>购方名称: {{ sampleData.buyerName }}</p>
          <p>销方名称: {{ sampleData.sellerName }}</p>
          <p>金额: {{ sampleData.amount }}</p>
          <p>税额: {{ sampleData.taxAmount }}</p>
          <p>价税合计: {{ sampleData.jiashuiheji }}</p>
        </div>
      </div>
    </Modal>
  </div>
</template>