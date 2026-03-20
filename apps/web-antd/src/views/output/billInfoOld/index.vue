<script setup lang="ts">
import { ref, reactive, computed, onMounted } from 'vue';
import { message, Modal, Popconfirm, Space, Table, Form, Input, Select, DatePicker, Button, Row, Col, Drawer, Tag } from 'ant-design-vue';
import type { TableProps } from 'ant-design-vue';
import { listBillInfoOld, getBillInfoOld, delBillInfoOld, addBillInfoOld, updateBillInfoOld } from '#/api/output/billInfoOld';
import type { BillInfoOld, BillInfoOldQuery } from '#/api/output/billInfoOld/model';
import { getDictOptions } from '#/utils/dict';
import { download } from '#/utils/file/download';
import dayjs, { Dayjs } from 'dayjs';

// 查询参数
const queryFormRef = ref();
const queryParams = reactive<BillInfoOldQuery>({
  pageNum: 1,
  pageSize: 10,
});

const loading = ref(false);
const billInfoOldList = ref<BillInfoOld[]>([]);
const total = ref(0);
const selectedRowKeys = ref<string[]>([]);
const selectedRows = ref<BillInfoOld[]>([]);

// 对话框状态
const editModalVisible = ref(false);
const viewDrawerVisible = ref(false);
const editTitle = ref('');

// 日期范围
const dateRangeQqrq = ref<[Dayjs, Dayjs]>();
const dateRangeKprq = ref<[Dayjs, Dayjs]>();

// 表单数据
const editFormRef = ref();
const editForm = reactive<Partial<BillInfoOld>>({
  cguid: '',
  fpqqlsh: '',
  ddh: '',
  fkzh: '',
  dsptbm: '',
  qqrq: '',
  flbmbbh: '',
  fpdm: '',
  fphm: '',
  kprq: '',
  jshj: '',
  hjje: '',
  hjse: '',
  sl: '',
  hcbz: '',
  yfpDm: '',
  yfpHm: '',
  swjgDm: '',
  czdm: '',
  kpr: '',
  fhr: '',
  skr: '',
  bz: '',
  ghfMc: '',
  ghfNsrsbh: '',
  ghfGddh: '',
  ghfDh: '',
  ghfYhzh: '',
  ghfSj: '',
  ghfEmail: '',
  xhfMc: '',
  xhfNsrsbh: '',
  xhfDz: '',
  xhfDh: '',
  xhfYhzh: '',
  kpbz: '',
  invCode: '',
  invMsg: '',
  invTime: '',
  signCode: '',
  signMsg: '',
  signTime: '',
  emailCount: '',
  cancelFlag: '',
  printFlag: '',
  redFlag: '',
  infoMonth: '',
  listName: '',
  pdfFile: '',
  fpbj: '',
  bjbz: '',
});

// 查看数据
const viewData = ref<Partial<BillInfoOld>>({});

// 表格列配置
const columns = computed(() => [
  {
    title: '操作',
    key: 'action',
    width: 150,
    fixed: 'left' as const,
  },
  {
    title: '发票流水号',
    dataIndex: 'fpqqlsh',
    key: 'fpqqlsh',
    width: 150,
  },
  {
    title: '付款账号',
    dataIndex: 'fkzh',
    key: 'fkzh',
    width: 120,
  },
  {
    title: '渠道号',
    dataIndex: 'dsptbm',
    key: 'dsptbm',
    width: 100,
  },
  {
    title: '受理时间',
    dataIndex: 'qqrq',
    key: 'qqrq',
    width: 150,
  },
  {
    title: '发票代码',
    dataIndex: 'fpdm',
    key: 'fpdm',
    width: 120,
  },
  {
    title: '发票号码',
    dataIndex: 'fphm',
    key: 'fphm',
    width: 120,
  },
  {
    title: '开票日期',
    dataIndex: 'kprq',
    key: 'kprq',
    width: 120,
  },
  {
    title: '价税合计金额',
    dataIndex: 'jshj',
    key: 'jshj',
    width: 130,
  },
  {
    title: '合计不含税金额',
    dataIndex: 'hjje',
    key: 'hjje',
    width: 150,
  },
  {
    title: '合计税额',
    dataIndex: 'hjse',
    key: 'hjse',
    width: 100,
  },
  {
    title: '税率',
    dataIndex: 'sl',
    key: 'sl',
    width: 80,
  },
  {
    title: '被红冲标志',
    dataIndex: 'hcbz',
    key: 'hcbz',
    width: 120,
  },
  {
    title: '原发票代码',
    dataIndex: 'yfpDm',
    key: 'yfpDm',
    width: 120,
  },
  {
    title: '原发票号码',
    dataIndex: 'yfpHm',
    key: 'yfpHm',
    width: 120,
  },
  {
    title: '发票类型',
    dataIndex: 'swjgDm',
    key: 'swjgDm',
    width: 120,
  },
  {
    title: '红蓝票',
    dataIndex: 'czdm',
    key: 'czdm',
    width: 100,
  },
  {
    title: '开票人',
    dataIndex: 'kpr',
    key: 'kpr',
    width: 80,
  },
  {
    title: '复核人',
    dataIndex: 'fhr',
    key: 'fhr',
    width: 80,
  },
  {
    title: '收款人',
    dataIndex: 'skr',
    key: 'skr',
    width: 80,
  },
  {
    title: '购方名称',
    dataIndex: 'ghfMc',
    key: 'ghfMc',
    width: 150,
  },
  {
    title: '购方税号',
    dataIndex: 'ghfNsrsbh',
    key: 'ghfNsrsbh',
    width: 150,
  },
  {
    title: '销方名称',
    dataIndex: 'xhfMc',
    key: 'xhfMc',
    width: 150,
  },
  {
    title: '销方税号',
    dataIndex: 'xhfNsrsbh',
    key: 'xhfNsrsbh',
    width: 150,
  },
  {
    title: '开票标志',
    dataIndex: 'kpbz',
    key: 'kpbz',
    width: 120,
  },
  {
    title: '作废标记',
    dataIndex: 'cancelFlag',
    key: 'cancelFlag',
    width: 120,
  },
  {
    title: '打印标记',
    dataIndex: 'printFlag',
    key: 'printFlag',
    width: 120,
  },
  {
    title: '已开红字',
    dataIndex: 'redFlag',
    key: 'redFlag',
    width: 120,
  },
  {
    title: '标记字段',
    dataIndex: 'fpbj',
    key: 'fpbj',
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
  onChange: (keys: string[], rows: BillInfoOld[]) => {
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
    if (dateRangeQqrq.value) {
      params.params = {
        beginQqrq: dateRangeQqrq.value[0].format('YYYY-MM-DD HH:mm:ss'),
        endQqrq: dateRangeQqrq.value[1].format('YYYY-MM-DD HH:mm:ss'),
      };
    }
    if (dateRangeKprq.value) {
      if (!params.params) params.params = {};
      params.params.beginKprq = dateRangeKprq.value[0].format('YYYY-MM-DD HH:mm:ss');
      params.params.endKprq = dateRangeKprq.value[1].format('YYYY-MM-DD HH:mm:ss');
    }
    const res = await listBillInfoOld(params);
    billInfoOldList.value = res.rows || [];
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
  dateRangeQqrq.value = undefined;
  dateRangeKprq.value = undefined;
  Object.assign(queryParams, {
    pageNum: 1,
    pageSize: 10,
    fpqqlsh: undefined,
    fkzh: undefined,
    dsptbm: undefined,
    fpdm: undefined,
    fphm: undefined,
    hcbz: undefined,
    yfpDm: undefined,
    yfpHm: undefined,
    swjgDm: undefined,
    czdm: undefined,
    ghfMc: undefined,
    ghfNsrsbh: undefined,
    xhfMc: undefined,
    xhfNsrsbh: undefined,
    kpbz: undefined,
    cancelFlag: undefined,
    printFlag: undefined,
    redFlag: undefined,
    fpbj: undefined,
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
  editTitle.value = '添加旧系统发票管理';
  Object.assign(editForm, {
    cguid: '',
    fpqqlsh: '',
    ddh: '',
    fkzh: '',
    dsptbm: '',
    qqrq: '',
    flbmbbh: '',
    fpdm: '',
    fphm: '',
    kprq: '',
    jshj: '',
    hjje: '',
    hjse: '',
    sl: '',
    hcbz: '',
    yfpDm: '',
    yfpHm: '',
    swjgDm: '',
    czdm: '',
    kpr: '',
    fhr: '',
    skr: '',
    bz: '',
    ghfMc: '',
    ghfNsrsbh: '',
    ghfGddh: '',
    ghfDh: '',
    ghfYhzh: '',
    ghfSj: '',
    ghfEmail: '',
    xhfMc: '',
    xhfNsrsbh: '',
    xhfDz: '',
    xhfDh: '',
    xhfYhzh: '',
    kpbz: '',
    invCode: '',
    invMsg: '',
    invTime: '',
    signCode: '',
    signMsg: '',
    signTime: '',
    emailCount: '',
    cancelFlag: '',
    printFlag: '',
    redFlag: '',
    infoMonth: '',
    listName: '',
    pdfFile: '',
    fpbj: '',
    bjbz: '',
  });
  editModalVisible.value = true;
}

// 打开修改对话框
async function handleEdit(record: BillInfoOld) {
  editTitle.value = '修改旧系统发票管理';
  loading.value = true;
  try {
    const res = await getBillInfoOld(record.fpqqlsh!);
    Object.assign(editForm, res);
    editModalVisible.value = true;
  } catch (error) {
    message.error('加载数据失败');
  } finally {
    loading.value = false;
  }
}

// 打开查看抽屉
async function handleView(record: BillInfoOld) {
  loading.value = true;
  try {
    const res = await getBillInfoOld(record.fpqqlsh!);
    viewData.value = res;
    viewDrawerVisible.value = true;
  } catch (error) {
    message.error('加载数据失败');
  } finally {
    loading.value = false;
  }
}

// 删除
function handleDelete(record: BillInfoOld) {
  Modal.confirm({
    title: '确认删除',
    content: `是否确认删除发票流水号为"${record.fpqqlsh}"的数据项？`,
    okText: '确定',
    cancelText: '取消',
    onOk: async () => {
      try {
        await delBillInfoOld(record.fpqqlsh!);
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
          await delBillInfoOld(id);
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
    if (editForm.fpqqlsh) {
      await updateBillInfoOld(editForm);
      message.success('修改成功');
    } else {
      await addBillInfoOld(editForm);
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
  download('output/billInfoOld/export', queryParams, `billInfoOld_${new Date().getTime()}.xlsx`);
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
      <Form.Item label="发票流水号" name="fpqqlsh">
        <Input v-model:value="queryParams.fpqqlsh" placeholder="请输入发票流水号" style="width: 200px" />
      </Form.Item>
      <Form.Item label="付款账号" name="fkzh">
        <Input v-model:value="queryParams.fkzh" placeholder="请输入付款账号" style="width: 200px" />
      </Form.Item>
      <Form.Item label="渠道号" name="dsptbm">
        <Input v-model:value="queryParams.dsptbm" placeholder="请输入渠道号" style="width: 150px" />
      </Form.Item>
      <Form.Item label="受理时间">
        <DatePicker.RangePicker
          v-model:value="dateRangeQqrq"
          value-format="YYYY-MM-DD HH:mm:ss"
          style="width: 300px"
        />
      </Form.Item>
      <Form.Item label="发票代码" name="fpdm">
        <Input v-model:value="queryParams.fpdm" placeholder="请输入发票代码" style="width: 200px" />
      </Form.Item>
      <Form.Item label="发票号码" name="fphm">
        <Input v-model:value="queryParams.fphm" placeholder="请输入发票号码" style="width: 200px" />
      </Form.Item>
      <Form.Item label="开票日期">
        <DatePicker.RangePicker
          v-model:value="dateRangeKprq"
          value-format="YYYY-MM-DD HH:mm:ss"
          style="width: 300px"
        />
      </Form.Item>
      <Form.Item label="被红冲标志" name="hcbz">
        <Select v-model:value="queryParams.hcbz" placeholder="请选择被红冲标志" style="width: 150px" allow-clear>
          <Select.Option v-for="dict in getDictOptions('dic_hcbz_old')" :key="dict.value" :value="dict.value">
            {{ dict.label }}
          </Select.Option>
        </Select>
      </Form.Item>
      <Form.Item label="原发票代码" name="yfpDm">
        <Input v-model:value="queryParams.yfpDm" placeholder="请输入原发票代码" style="width: 200px" />
      </Form.Item>
      <Form.Item label="原发票号码" name="yfpHm">
        <Input v-model:value="queryParams.yfpHm" placeholder="请输入原发票号码" style="width: 200px" />
      </Form.Item>
      <Form.Item label="发票类型" name="swjgDm">
        <Select v-model:value="queryParams.swjgDm" placeholder="请选择发票类型" style="width: 150px" allow-clear>
          <Select.Option v-for="dict in getDictOptions('dic_swjg_dm_old')" :key="dict.value" :value="dict.value">
            {{ dict.label }}
          </Select.Option>
        </Select>
      </Form.Item>
      <Form.Item label="红蓝票" name="czdm">
        <Select v-model:value="queryParams.czdm" placeholder="请选择红蓝票" style="width: 150px" allow-clear>
          <Select.Option v-for="dict in getDictOptions('dic_czdm_old')" :key="dict.value" :value="dict.value">
            {{ dict.label }}
          </Select.Option>
        </Select>
      </Form.Item>
      <Form.Item label="购方名称" name="ghfMc">
        <Input v-model:value="queryParams.ghfMc" placeholder="请输入购方名称" style="width: 200px" />
      </Form.Item>
      <Form.Item label="购方税号" name="ghfNsrsbh">
        <Input v-model:value="queryParams.ghfNsrsbh" placeholder="请输入购方税号" style="width: 200px" />
      </Form.Item>
      <Form.Item label="销方名称" name="xhfMc">
        <Input v-model:value="queryParams.xhfMc" placeholder="请输入销方名称" style="width: 200px" />
      </Form.Item>
      <Form.Item label="销方税号" name="xhfNsrsbh">
        <Input v-model:value="queryParams.xhfNsrsbh" placeholder="请输入销方税号" style="width: 200px" />
      </Form.Item>
      <Form.Item label="开票标志" name="kpbz">
        <Select v-model:value="queryParams.kpbz" placeholder="请选择开票标志" style="width: 150px" allow-clear>
          <Select.Option v-for="dict in getDictOptions('dic_kpbz_old')" :key="dict.value" :value="dict.value">
            {{ dict.label }}
          </Select.Option>
        </Select>
      </Form.Item>
      <Form.Item label="作废标记" name="cancelFlag">
        <Select v-model:value="queryParams.cancelFlag" placeholder="请选择作废标记" style="width: 150px" allow-clear>
          <Select.Option v-for="dict in getDictOptions('dic_cancel_flag_old')" :key="dict.value" :value="dict.value">
            {{ dict.label }}
          </Select.Option>
        </Select>
      </Form.Item>
      <Form.Item label="打印标记" name="printFlag">
        <Select v-model:value="queryParams.printFlag" placeholder="请选择打印标记" style="width: 150px" allow-clear>
          <Select.Option v-for="dict in getDictOptions('dic_print_flag_old')" :key="dict.value" :value="dict.value">
            {{ dict.label }}
          </Select.Option>
        </Select>
      </Form.Item>
      <Form.Item label="已开红字" name="redFlag">
        <Select v-model:value="queryParams.redFlag" placeholder="请选择已开红字" style="width: 150px" allow-clear>
          <Select.Option v-for="dict in getDictOptions('dic_red_flag_old')" :key="dict.value" :value="dict.value">
            {{ dict.label }}
          </Select.Option>
        </Select>
      </Form.Item>
      <Form.Item label="标记字段" name="fpbj">
        <Select v-model:value="queryParams.fpbj" placeholder="请选择标记字段" style="width: 150px" allow-clear>
          <Select.Option v-for="dict in getDictOptions('dic_fpbj_old')" :key="dict.value" :value="dict.value">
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
      :data-source="billInfoOldList"
      :loading="loading"
      :pagination="pagination"
      :row-selection="rowSelection"
      :scroll="{ x: 3000 }"
      @change="handleTableChange"
      row-key="fpqqlsh"
    >
      <template #bodyCell="{ column, record }">
        <template v-if="column.key === 'action'">
          <Space>
            <Button type="link" size="small" @click="handleEdit(record)">修改</Button>
            <Button type="link" size="small" danger @click="handleDelete(record)">删除</Button>
            <Button type="link" size="small" @click="handleView(record)">查看</Button>
          </Space>
        </template>
        <template v-else-if="column.key === 'hcbz'">
          <Tag :color="record.hcbz === '1' ? 'success' : 'default'">
            {{ getDictLabel('dic_hcbz_old', record.hcbz) }}
          </Tag>
        </template>
        <template v-else-if="column.key === 'swjgDm'">
          {{ getDictLabel('dic_swjg_dm_old', record.swjgDm) }}
        </template>
        <template v-else-if="column.key === 'czdm'">
          {{ getDictLabel('dic_czdm_old', record.czdm) }}
        </template>
        <template v-else-if="column.key === 'kpbz'">
          {{ getDictLabel('dic_kpbz_old', record.kpbz) }}
        </template>
        <template v-else-if="column.key === 'cancelFlag'">
          {{ getDictLabel('dic_cancel_flag_old', record.cancelFlag) }}
        </template>
        <template v-else-if="column.key === 'printFlag'">
          {{ getDictLabel('dic_print_flag_old', record.printFlag) }}
        </template>
        <template v-else-if="column.key === 'redFlag'">
          {{ getDictLabel('dic_red_flag_old', record.redFlag) }}
        </template>
        <template v-else-if="column.key === 'fpbj'">
          {{ getDictLabel('dic_fpbj_old', record.fpbj) }}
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
      <Form ref="editFormRef" :model="editForm" :label-col="{ span: 6 }" :wrapper-col="{ span: 16 }">
        <Row :gutter="16">
          <Col :span="12">
            <Form.Item label="GUID" name="cguid">
              <Input v-model:value="editForm.cguid" placeholder="请输入GUID" />
            </Form.Item>
          </Col>
          <Col :span="12">
            <Form.Item label="发票流水号" name="fpqqlsh" :rules="[{ required: true, message: '请输入发票流水号' }]">
              <Input v-model:value="editForm.fpqqlsh" placeholder="请输入发票流水号" />
            </Form.Item>
          </Col>
        </Row>
        <Row :gutter="16">
          <Col :span="12">
            <Form.Item label="订单号" name="ddh">
              <Input v-model:value="editForm.ddh" placeholder="请输入订单号" />
            </Form.Item>
          </Col>
          <Col :span="12">
            <Form.Item label="付款账号" name="fkzh">
              <Input v-model:value="editForm.fkzh" placeholder="请输入付款账号" />
            </Form.Item>
          </Col>
        </Row>
        <Row :gutter="16">
          <Col :span="12">
            <Form.Item label="渠道号" name="dsptbm">
              <Input v-model:value="editForm.dsptbm" placeholder="请输入渠道号" />
            </Form.Item>
          </Col>
          <Col :span="12">
            <Form.Item label="受理时间" name="qqrq">
              <DatePicker v-model:value="editForm.qqrq" show-time style="width: 100%" format="YYYY-MM-DD HH:mm:ss" value-format="YYYY-MM-DD HH:mm:ss" />
            </Form.Item>
          </Col>
        </Row>
        <Row :gutter="16">
          <Col :span="12">
            <Form.Item label="分类编码版本号" name="flbmbbh">
              <Input v-model:value="editForm.flbmbbh" placeholder="请输入分类编码版本号" />
            </Form.Item>
          </Col>
          <Col :span="12">
            <Form.Item label="发票代码" name="fpdm">
              <Input v-model:value="editForm.fpdm" placeholder="请输入发票代码" />
            </Form.Item>
          </Col>
        </Row>
        <Row :gutter="16">
          <Col :span="12">
            <Form.Item label="发票号码" name="fphm">
              <Input v-model:value="editForm.fphm" placeholder="请输入发票号码" />
            </Form.Item>
          </Col>
          <Col :span="12">
            <Form.Item label="开票日期" name="kprq">
              <DatePicker v-model:value="editForm.kprq" show-time style="width: 100%" format="YYYY-MM-DD HH:mm:ss" value-format="YYYY-MM-DD HH:mm:ss" />
            </Form.Item>
          </Col>
        </Row>
        <Row :gutter="16">
          <Col :span="12">
            <Form.Item label="价税合计金额" name="jshj" :rules="[{ required: true, message: '请输入价税合计金额' }]">
              <Input v-model:value="editForm.jshj" placeholder="请输入价税合计金额" />
            </Form.Item>
          </Col>
          <Col :span="12">
            <Form.Item label="合计不含税金额" name="hjje" :rules="[{ required: true, message: '请输入合计不含税金额' }]">
              <Input v-model:value="editForm.hjje" placeholder="请输入合计不含税金额" />
            </Form.Item>
          </Col>
        </Row>
        <Row :gutter="16">
          <Col :span="12">
            <Form.Item label="合计税额" name="hjse" :rules="[{ required: true, message: '请输入合计税额' }]">
              <Input v-model:value="editForm.hjse" placeholder="请输入合计税额" />
            </Form.Item>
          </Col>
          <Col :span="12">
            <Form.Item label="税率" name="sl" :rules="[{ required: true, message: '请输入税率' }]">
              <Input v-model:value="editForm.sl" placeholder="请输入税率" />
            </Form.Item>
          </Col>
        </Row>
        <Row :gutter="16">
          <Col :span="12">
            <Form.Item label="被红冲标志" name="hcbz">
              <Select v-model:value="editForm.hcbz" placeholder="请选择被红冲标志" allow-clear>
                <Select.Option v-for="dict in getDictOptions('dic_hcbz_old')" :key="dict.value" :value="dict.value">
                  {{ dict.label }}
                </Select.Option>
              </Select>
            </Form.Item>
          </Col>
          <Col :span="12">
            <Form.Item label="原发票代码" name="yfpDm">
              <Input v-model:value="editForm.yfpDm" placeholder="请输入原发票代码" />
            </Form.Item>
          </Col>
        </Row>
        <Row :gutter="16">
          <Col :span="12">
            <Form.Item label="原发票号码" name="yfpHm">
              <Input v-model:value="editForm.yfpHm" placeholder="请输入原发票号码" />
            </Form.Item>
          </Col>
          <Col :span="12">
            <Form.Item label="发票类型" name="swjgDm">
              <Select v-model:value="editForm.swjgDm" placeholder="请选择发票类型" allow-clear>
                <Select.Option v-for="dict in getDictOptions('dic_swjg_dm_old')" :key="dict.value" :value="dict.value">
                  {{ dict.label }}
                </Select.Option>
              </Select>
            </Form.Item>
          </Col>
        </Row>
        <Row :gutter="16">
          <Col :span="12">
            <Form.Item label="红蓝票" name="czdm">
              <Select v-model:value="editForm.czdm" placeholder="请选择红蓝票" allow-clear>
                <Select.Option v-for="dict in getDictOptions('dic_czdm_old')" :key="dict.value" :value="dict.value">
                  {{ dict.label }}
                </Select.Option>
              </Select>
            </Form.Item>
          </Col>
          <Col :span="12">
            <Form.Item label="开票人" name="kpr">
              <Input v-model:value="editForm.kpr" placeholder="请输入开票人" />
            </Form.Item>
          </Col>
        </Row>
        <Row :gutter="16">
          <Col :span="12">
            <Form.Item label="复核人" name="fhr">
              <Input v-model:value="editForm.fhr" placeholder="请输入复核人" />
            </Form.Item>
          </Col>
          <Col :span="12">
            <Form.Item label="收款人" name="skr">
              <Input v-model:value="editForm.skr" placeholder="请输入收款人" />
            </Form.Item>
          </Col>
        </Row>
        <Row :gutter="16">
          <Col :span="12">
            <Form.Item label="购方名称" name="ghfMc" :rules="[{ required: true, message: '请输入购方名称' }]">
              <Input v-model:value="editForm.ghfMc" placeholder="请输入购方名称" />
            </Form.Item>
          </Col>
          <Col :span="12">
            <Form.Item label="购方税号" name="ghfNsrsbh" :rules="[{ required: true, message: '请输入购方税号' }]">
              <Input v-model:value="editForm.ghfNsrsbh" placeholder="请输入购方税号" />
            </Form.Item>
          </Col>
        </Row>
        <Row :gutter="16">
          <Col :span="12">
            <Form.Item label="购方地址" name="ghfGddh">
              <Input.TextArea v-model:value="editForm.ghfGddh" placeholder="请输入购方地址" />
            </Form.Item>
          </Col>
          <Col :span="12">
            <Form.Item label="购方电话" name="ghfDh">
              <Input v-model:value="editForm.ghfDh" placeholder="请输入购方电话" />
            </Form.Item>
          </Col>
        </Row>
        <Row :gutter="16">
          <Col :span="12">
            <Form.Item label="购方银行账号" name="ghfYhzh">
              <Input v-model:value="editForm.ghfYhzh" placeholder="请输入购方银行账号" />
            </Form.Item>
          </Col>
          <Col :span="12">
            <Form.Item label="购方手机号码" name="ghfSj">
              <Input v-model:value="editForm.ghfSj" placeholder="请输入购方手机号码" />
            </Form.Item>
          </Col>
        </Row>
        <Row :gutter="16">
          <Col :span="12">
            <Form.Item label="购方邮箱" name="ghfEmail">
              <Input v-model:value="editForm.ghfEmail" placeholder="请输入购方邮箱" />
            </Form.Item>
          </Col>
        </Row>
        <Row :gutter="16">
          <Col :span="12">
            <Form.Item label="销方名称" name="xhfMc" :rules="[{ required: true, message: '请输入销方名称' }]">
              <Input v-model:value="editForm.xhfMc" placeholder="请输入销方名称" />
            </Form.Item>
          </Col>
          <Col :span="12">
            <Form.Item label="销方税号" name="xhfNsrsbh" :rules="[{ required: true, message: '请输入销方税号' }]">
              <Input v-model:value="editForm.xhfNsrsbh" placeholder="请输入销方税号" />
            </Form.Item>
          </Col>
        </Row>
        <Row :gutter="16">
          <Col :span="12">
            <Form.Item label="销方地址" name="xhfDz">
              <Input.TextArea v-model:value="editForm.xhfDz" placeholder="请输入销方地址" />
            </Form.Item>
          </Col>
          <Col :span="12">
            <Form.Item label="销方电话" name="xhfDh">
              <Input v-model:value="editForm.xhfDh" placeholder="请输入销方电话" />
            </Form.Item>
          </Col>
        </Row>
        <Row :gutter="16">
          <Col :span="12">
            <Form.Item label="销方银行账号" name="xhfYhzh">
              <Input v-model:value="editForm.xhfYhzh" placeholder="请输入销方银行账号" />
            </Form.Item>
          </Col>
          <Col :span="12">
            <Form.Item label="开票标志" name="kpbz">
              <Select v-model:value="editForm.kpbz" placeholder="请选择开票标志" allow-clear>
                <Select.Option v-for="dict in getDictOptions('dic_kpbz_old')" :key="dict.value" :value="dict.value">
                  {{ dict.label }}
                </Select.Option>
              </Select>
            </Form.Item>
          </Col>
        </Row>
        <Row :gutter="16">
          <Col :span="12">
            <Form.Item label="开票返回代码" name="invCode">
              <Input v-model:value="editForm.invCode" placeholder="请输入开票返回代码" />
            </Form.Item>
          </Col>
          <Col :span="12">
            <Form.Item label="开票返回信息" name="invMsg">
              <Input.TextArea v-model:value="editForm.invMsg" placeholder="请输入开票返回信息" />
            </Form.Item>
          </Col>
        </Row>
        <Row :gutter="16">
          <Col :span="12">
            <Form.Item label="尝试开票次数" name="invTime">
              <Input v-model:value="editForm.invTime" placeholder="请输入尝试开票次数" />
            </Form.Item>
          </Col>
          <Col :span="12">
            <Form.Item label="签章返回代码" name="signCode">
              <Input v-model:value="editForm.signCode" placeholder="请输入签章返回代码" />
            </Form.Item>
          </Col>
        </Row>
        <Row :gutter="16">
          <Col :span="12">
            <Form.Item label="签章返回信息" name="signMsg">
              <Input.TextArea v-model:value="editForm.signMsg" placeholder="请输入签章返回信息" />
            </Form.Item>
          </Col>
          <Col :span="12">
            <Form.Item label="尝试签章次数" name="signTime">
              <Input v-model:value="editForm.signTime" placeholder="请输入尝试签章次数" />
            </Form.Item>
          </Col>
        </Row>
        <Row :gutter="16">
          <Col :span="12">
            <Form.Item label="成功发送邮件次数" name="emailCount">
              <Input v-model:value="editForm.emailCount" placeholder="请输入成功发送邮件次数" />
            </Form.Item>
          </Col>
          <Col :span="12">
            <Form.Item label="作废标记" name="cancelFlag">
              <Select v-model:value="editForm.cancelFlag" placeholder="请选择作废标记" allow-clear>
                <Select.Option v-for="dict in getDictOptions('dic_cancel_flag_old')" :key="dict.value" :value="dict.value">
                  {{ dict.label }}
                </Select.Option>
              </Select>
            </Form.Item>
          </Col>
        </Row>
        <Row :gutter="16">
          <Col :span="12">
            <Form.Item label="打印标记" name="printFlag">
              <Select v-model:value="editForm.printFlag" placeholder="请选择打印标记" allow-clear>
                <Select.Option v-for="dict in getDictOptions('dic_print_flag_old')" :key="dict.value" :value="dict.value">
                  {{ dict.label }}
                </Select.Option>
              </Select>
            </Form.Item>
          </Col>
          <Col :span="12">
            <Form.Item label="已开红字" name="redFlag">
              <Select v-model:value="editForm.redFlag" placeholder="请选择已开红字" allow-clear>
                <Select.Option v-for="dict in getDictOptions('dic_red_flag_old')" :key="dict.value" :value="dict.value">
                  {{ dict.label }}
                </Select.Option>
              </Select>
            </Form.Item>
          </Col>
        </Row>
        <Row :gutter="16">
          <Col :span="12">
            <Form.Item label="所属月份" name="infoMonth">
              <Input v-model:value="editForm.infoMonth" placeholder="请输入所属月份" />
            </Form.Item>
          </Col>
          <Col :span="12">
            <Form.Item label="清单名称" name="listName">
              <Input v-model:value="editForm.listName" placeholder="请输入清单名称" />
            </Form.Item>
          </Col>
        </Row>
        <Row :gutter="16">
          <Col :span="12">
            <Form.Item label="pdf文件" name="pdfFile">
              <Input.TextArea v-model:value="editForm.pdfFile" placeholder="请输入pdf文件" />
            </Form.Item>
          </Col>
          <Col :span="12">
            <Form.Item label="标记字段" name="fpbj">
              <Select v-model:value="editForm.fpbj" placeholder="请选择标记字段" allow-clear>
                <Select.Option v-for="dict in getDictOptions('dic_fpbj_old')" :key="dict.value" :value="dict.value">
                  {{ dict.label }}
                </Select.Option>
              </Select>
            </Form.Item>
          </Col>
        </Row>
        <Row :gutter="16">
          <Col :span="12">
            <Form.Item label="标记备注" name="bjbz">
              <Input v-model:value="editForm.bjbz" placeholder="请输入标记备注" />
            </Form.Item>
          </Col>
          <Col :span="12">
            <Form.Item label="备注" name="bz">
              <Input.TextArea v-model:value="editForm.bz" placeholder="请输入备注" />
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
        <Descriptions.Item label="GUID">{{ viewData.cguid }}</Descriptions.Item>
        <Descriptions.Item label="发票流水号">{{ viewData.fpqqlsh }}</Descriptions.Item>
        <Descriptions.Item label="订单号">{{ viewData.ddh }}</Descriptions.Item>
        <Descriptions.Item label="付款账号">{{ viewData.fkzh }}</Descriptions.Item>
        <Descriptions.Item label="渠道号">{{ viewData.dsptbm }}</Descriptions.Item>
        <Descriptions.Item label="受理时间">{{ viewData.qqrq }}</Descriptions.Item>
        <Descriptions.Item label="分类编码版本号">{{ viewData.flbmbbh }}</Descriptions.Item>
        <Descriptions.Item label="发票代码">{{ viewData.fpdm }}</Descriptions.Item>
        <Descriptions.Item label="发票号码">{{ viewData.fphm }}</Descriptions.Item>
        <Descriptions.Item label="开票日期">{{ viewData.kprq }}</Descriptions.Item>
        <Descriptions.Item label="价税合计金额">{{ viewData.jshj }}</Descriptions.Item>
        <Descriptions.Item label="合计不含税金额">{{ viewData.hjje }}</Descriptions.Item>
        <Descriptions.Item label="合计税额">{{ viewData.hjse }}</Descriptions.Item>
        <Descriptions.Item label="税率">{{ viewData.sl }}</Descriptions.Item>
        <Descriptions.Item label="被红冲标志">
          {{ getDictLabel('dic_hcbz_old', viewData.hcbz) }}
        </Descriptions.Item>
        <Descriptions.Item label="原发票代码">{{ viewData.yfpDm }}</Descriptions.Item>
        <Descriptions.Item label="原发票号码">{{ viewData.yfpHm }}</Descriptions.Item>
        <Descriptions.Item label="发票类型">
          {{ getDictLabel('dic_swjg_dm_old', viewData.swjgDm) }}
        </Descriptions.Item>
        <Descriptions.Item label="红蓝票">
          {{ getDictLabel('dic_czdm_old', viewData.czdm) }}
        </Descriptions.Item>
        <Descriptions.Item label="开票人">{{ viewData.kpr }}</Descriptions.Item>
        <Descriptions.Item label="复核人">{{ viewData.fhr }}</Descriptions.Item>
        <Descriptions.Item label="收款人">{{ viewData.skr }}</Descriptions.Item>
        <Descriptions.Item label="购方名称">{{ viewData.ghfMc }}</Descriptions.Item>
        <Descriptions.Item label="购方税号">{{ viewData.ghfNsrsbh }}</Descriptions.Item>
        <Descriptions.Item label="购方地址">{{ viewData.ghfGddh }}</Descriptions.Item>
        <Descriptions.Item label="购方电话">{{ viewData.ghfDh }}</Descriptions.Item>
        <Descriptions.Item label="购方银行账号">{{ viewData.ghfYhzh }}</Descriptions.Item>
        <Descriptions.Item label="购方手机号码">{{ viewData.ghfSj }}</Descriptions.Item>
        <Descriptions.Item label="购方邮箱">{{ viewData.ghfEmail }}</Descriptions.Item>
        <Descriptions.Item label="销方名称">{{ viewData.xhfMc }}</Descriptions.Item>
        <Descriptions.Item label="销方税号">{{ viewData.xhfNsrsbh }}</Descriptions.Item>
        <Descriptions.Item label="销方地址">{{ viewData.xhfDz }}</Descriptions.Item>
        <Descriptions.Item label="销方电话">{{ viewData.xhfDh }}</Descriptions.Item>
        <Descriptions.Item label="销方银行账号">{{ viewData.xhfYhzh }}</Descriptions.Item>
        <Descriptions.Item label="开票标志">
          {{ getDictLabel('dic_kpbz_old', viewData.kpbz) }}
        </Descriptions.Item>
        <Descriptions.Item label="开票返回代码">{{ viewData.invCode }}</Descriptions.Item>
        <Descriptions.Item label="开票返回信息">{{ viewData.invMsg }}</Descriptions.Item>
        <Descriptions.Item label="尝试开票次数">{{ viewData.invTime }}</Descriptions.Item>
        <Descriptions.Item label="签章返回代码">{{ viewData.signCode }}</Descriptions.Item>
        <Descriptions.Item label="签章返回信息">{{ viewData.signMsg }}</Descriptions.Item>
        <Descriptions.Item label="尝试签章次数">{{ viewData.signTime }}</Descriptions.Item>
        <Descriptions.Item label="成功发送邮件次数">{{ viewData.emailCount }}</Descriptions.Item>
        <Descriptions.Item label="作废标记">
          {{ getDictLabel('dic_cancel_flag_old', viewData.cancelFlag) }}
        </Descriptions.Item>
        <Descriptions.Item label="打印标记">
          {{ getDictLabel('dic_print_flag_old', viewData.printFlag) }}
        </Descriptions.Item>
        <Descriptions.Item label="已开红字">
          {{ getDictLabel('dic_red_flag_old', viewData.redFlag) }}
        </Descriptions.Item>
        <Descriptions.Item label="所属月份">{{ viewData.infoMonth }}</Descriptions.Item>
        <Descriptions.Item label="清单名称">{{ viewData.listName }}</Descriptions.Item>
        <Descriptions.Item label="pdf文件">{{ viewData.pdfFile }}</Descriptions.Item>
        <Descriptions.Item label="标记字段">
          {{ getDictLabel('dic_fpbj_old', viewData.fpbj) }}
        </Descriptions.Item>
        <Descriptions.Item label="标记备注">{{ viewData.bjbz }}</Descriptions.Item>
        <Descriptions.Item label="备注">{{ viewData.bz }}</Descriptions.Item>
      </Descriptions>
    </Drawer>
  </div>
</template>