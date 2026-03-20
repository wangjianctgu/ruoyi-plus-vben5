<script setup lang="ts">
import { ref, reactive, computed, onMounted } from 'vue';
import { message, Modal, Space, Table, Form, Input, Select, Button, Row, Col, Drawer, Tag } from 'ant-design-vue';
import type { TableProps } from 'ant-design-vue';
import { listBillItemInfo, getBillItemInfo, delBillItemInfo, addBillItemInfo, updateBillItemInfo } from '#/api/output/billItemInfo';
import type { BillItemInfo, BillItemInfoQuery } from '#/api/output/billItemInfo/model';
import { getDictOptions } from '#/utils/dict';
import { download } from '#/utils/file/download';

// 查询参数
const queryFormRef = ref();
const queryParams = reactive<BillItemInfoQuery>({
  pageNum: 1,
  pageSize: 10,
});

const loading = ref(false);
const billItemInfoList = ref<BillItemInfo[]>([]);
const total = ref(0);
const selectedRowKeys = ref<string[]>([]);
const selectedRows = ref<BillItemInfo[]>([]);

// 对话框状态
const editModalVisible = ref(false);
const viewDrawerVisible = ref(false);
const editTitle = ref('');

// 表单数据
const editFormRef = ref();
const editForm = reactive<Partial<BillItemInfo>>({
  billItemId: '',
  billId: '',
  mxxh: '',
  spbm: '',
  zxbm: '',
  xmmc: '',
  ggxh: '',
  dw: '',
  spsm: '',
  xmsl: '',
  xmdj: '',
  xmje: '',
  se: '',
  sl: '',
  hsbz: '',
  fphxz: '',
  yhzcbs: '',
  lslbs: '',
  zzstsgl: '',
  kce: '',
  spfwjc: '',
  bz: '',
});

// 查看数据
const viewData = ref<Partial<BillItemInfo>>({});

// 表格列配置
const columns = computed(() => [
  {
    title: '操作',
    key: 'action',
    width: 100,
    fixed: 'left' as const,
  },
  {
    title: '票据编号',
    dataIndex: 'billId',
    key: 'billId',
    width: 150,
  },
  {
    title: '票据明细编号',
    dataIndex: 'billItemId',
    key: 'billItemId',
    width: 180,
  },
  {
    title: '商品编码',
    dataIndex: 'spbm',
    key: 'spbm',
    width: 120,
  },
  {
    title: '自行编码',
    dataIndex: 'zxbm',
    key: 'zxbm',
    width: 80,
  },
  {
    title: '项目名称',
    dataIndex: 'xmmc',
    key: 'xmmc',
    width: 150,
  },
  {
    title: '规格型号',
    dataIndex: 'ggxh',
    key: 'ggxh',
    width: 120,
  },
  {
    title: '计量单位',
    dataIndex: 'dw',
    key: 'dw',
    width: 80,
  },
  {
    title: '项目数量',
    dataIndex: 'xmsl',
    key: 'xmsl',
    width: 80,
  },
  {
    title: '项目单价',
    dataIndex: 'xmdj',
    key: 'xmdj',
    width: 100,
  },
  {
    title: '含税标志',
    dataIndex: 'hsbz',
    key: 'hsbz',
    width: 100,
  },
  {
    title: '税率',
    dataIndex: 'sl',
    key: 'sl',
    width: 80,
  },
  {
    title: '项目金额',
    dataIndex: 'xmje',
    key: 'xmje',
    width: 100,
  },
  {
    title: '税额',
    dataIndex: 'se',
    key: 'se',
    width: 100,
  },
  {
    title: '商品服务简称',
    dataIndex: 'spfwjc',
    key: 'spfwjc',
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
  onChange: (keys: string[], rows: BillItemInfo[]) => {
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
    const res = await listBillItemInfo(queryParams);
    billItemInfoList.value = res.rows || [];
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
  Object.assign(queryParams, {
    pageNum: 1,
    pageSize: 10,
    billItemId: undefined,
    billId: undefined,
    spbm: undefined,
    xmmc: undefined,
    ggxh: undefined,
    hsbz: undefined,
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
  editTitle.value = '添加数电发票明细';
  Object.assign(editForm, {
    billItemId: '',
    billId: '',
    mxxh: '',
    spbm: '',
    zxbm: '',
    xmmc: '',
    ggxh: '',
    dw: '',
    spsm: '',
    xmsl: '',
    xmdj: '',
    xmje: '',
    se: '',
    sl: '',
    hsbz: '',
    fphxz: '',
    yhzcbs: '',
    lslbs: '',
    zzstsgl: '',
    kce: '',
    spfwjc: '',
    bz: '',
  });
  editModalVisible.value = true;
}

// 打开修改对话框
async function handleEdit(record: BillItemInfo) {
  editTitle.value = '修改数电发票明细';
  loading.value = true;
  try {
    const res = await getBillItemInfo(record.billItemId!);
    Object.assign(editForm, res);
    editModalVisible.value = true;
  } catch (error) {
    message.error('加载数据失败');
  } finally {
    loading.value = false;
  }
}

// 打开查看抽屉
async function handleView(record: BillItemInfo) {
  loading.value = true;
  try {
    const res = await getBillItemInfo(record.billItemId!);
    viewData.value = res;
    viewDrawerVisible.value = true;
  } catch (error) {
    message.error('加载数据失败');
  } finally {
    loading.value = false;
  }
}

// 删除
function handleDelete(record: BillItemInfo) {
  Modal.confirm({
    title: '确认删除',
    content: `是否确认删除明细编号为"${record.billItemId}"的数据项？`,
    okText: '确定',
    cancelText: '取消',
    onOk: async () => {
      try {
        await delBillItemInfo(record.billItemId!);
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
          await delBillItemInfo(id);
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
    if (editForm.billItemId) {
      await updateBillItemInfo(editForm);
      message.success('修改成功');
    } else {
      await addBillItemInfo(editForm);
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
  download('output/billItemInfo/export', queryParams, `billItemInfo_${new Date().getTime()}.xlsx`);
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
      <Form.Item label="票据明细编号" name="billItemId">
        <Input v-model:value="queryParams.billItemId" placeholder="请输入票据明细编号" style="width: 200px" />
      </Form.Item>
      <Form.Item label="商品编码" name="spbm">
        <Input v-model:value="queryParams.spbm" placeholder="请输入商品编码" style="width: 200px" />
      </Form.Item>
      <Form.Item label="项目名称" name="xmmc">
        <Input v-model:value="queryParams.xmmc" placeholder="请输入项目名称" style="width: 200px" />
      </Form.Item>
      <Form.Item label="规格型号" name="ggxh">
        <Input v-model:value="queryParams.ggxh" placeholder="请输入规格型号" style="width: 200px" />
      </Form.Item>
      <Form.Item label="含税标志" name="hsbz">
        <Select v-model:value="queryParams.hsbz" placeholder="请选择含税标志" style="width: 150px" allow-clear>
          <Select.Option v-for="dict in getDictOptions('dic_hsbz')" :key="dict.value" :value="dict.value">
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
      :data-source="billItemInfoList"
      :loading="loading"
      :pagination="pagination"
      :row-selection="rowSelection"
      :scroll="{ x: 1800 }"
      @change="handleTableChange"
      row-key="billItemId"
    >
      <template #bodyCell="{ column, record }">
        <template v-if="column.key === 'action'">
          <Space>
            <Button type="link" size="small" @click="handleEdit(record)">修改</Button>
            <Button type="link" size="small" danger @click="handleDelete(record)">删除</Button>
            <Button type="link" size="small" @click="handleView(record)">查看</Button>
          </Space>
        </template>
        <template v-else-if="column.key === 'hsbz'">
          <Tag :color="record.hsbz === '1' ? 'success' : 'default'">
            {{ getDictLabel('dic_hsbz', record.hsbz) }}
          </Tag>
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
        <Divider orientation="center">发票明细信息</Divider>
        <Row :gutter="16">
          <Col :span="12">
            <Form.Item label="票据编号" name="billId" :rules="[{ required: true, message: '请输入票据编号' }]">
              <Input v-model:value="editForm.billId" placeholder="请输入票据编号" />
            </Form.Item>
          </Col>
          <Col :span="12">
            <Form.Item label="票据明细编号" name="billItemId" :rules="[{ required: true, message: '请输入票据明细编号' }]">
              <Input.TextArea v-model:value="editForm.billItemId" placeholder="请输入票据明细编号" />
            </Form.Item>
          </Col>
        </Row>
        <Row :gutter="16">
          <Col :span="12">
            <Form.Item label="商品编码" name="spbm" :rules="[{ required: true, message: '请输入商品编码' }]">
              <Input v-model:value="editForm.spbm" placeholder="请输入商品编码" />
            </Form.Item>
          </Col>
          <Col :span="12">
            <Form.Item label="自行编码" name="zxbm">
              <Input v-model:value="editForm.zxbm" placeholder="请输入自行编码" />
            </Form.Item>
          </Col>
        </Row>
        <Row :gutter="16">
          <Col :span="12">
            <Form.Item label="项目名称" name="xmmc" :rules="[{ required: true, message: '请输入项目名称' }]">
              <Input.TextArea v-model:value="editForm.xmmc" placeholder="请输入项目名称" />
            </Form.Item>
          </Col>
          <Col :span="12">
            <Form.Item label="规格型号" name="ggxh">
              <Input v-model:value="editForm.ggxh" placeholder="请输入规格型号" />
            </Form.Item>
          </Col>
        </Row>
        <Row :gutter="16">
          <Col :span="12">
            <Form.Item label="计量单位" name="dw">
              <Input v-model:value="editForm.dw" placeholder="请输入计量单位" />
            </Form.Item>
          </Col>
          <Col :span="12">
            <Form.Item label="项目数量" name="xmsl" :rules="[{ required: true, message: '请输入项目数量' }]">
              <Input v-model:value="editForm.xmsl" placeholder="请输入项目数量" />
            </Form.Item>
          </Col>
        </Row>
        <Row :gutter="16">
          <Col :span="12">
            <Form.Item label="项目单价" name="xmdj" :rules="[{ required: true, message: '请输入项目单价' }]">
              <Input v-model:value="editForm.xmdj" placeholder="请输入项目单价" />
            </Form.Item>
          </Col>
          <Col :span="12">
            <Form.Item label="项目金额" name="xmje" :rules="[{ required: true, message: '请输入项目金额' }]">
              <Input v-model:value="editForm.xmje" placeholder="请输入项目金额" />
            </Form.Item>
          </Col>
        </Row>
        <Row :gutter="16">
          <Col :span="12">
            <Form.Item label="税额" name="se" :rules="[{ required: true, message: '请输入税额' }]">
              <Input v-model:value="editForm.se" placeholder="请输入税额" />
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
            <Form.Item label="含税标志" name="hsbz" :rules="[{ required: true, message: '请输入含税标志' }]">
              <Select v-model:value="editForm.hsbz" placeholder="请选择含税标志" allow-clear>
                <Select.Option v-for="dict in getDictOptions('dic_hsbz')" :key="dict.value" :value="dict.value">
                  {{ dict.label }}
                </Select.Option>
              </Select>
            </Form.Item>
          </Col>
          <Col :span="12">
            <Form.Item label="商品税目" name="spsm">
              <Input v-model:value="editForm.spsm" placeholder="请输入商品税目" />
            </Form.Item>
          </Col>
        </Row>
        <Row :gutter="16">
          <Col :span="12">
            <Form.Item label="发票行性质" name="fphxz" :rules="[{ required: true, message: '请输入发票行性质' }]">
              <Select v-model:value="editForm.fphxz" placeholder="请选择发票行性质" allow-clear>
                <Select.Option v-for="dict in getDictOptions('dic_fphxz')" :key="dict.value" :value="dict.value">
                  {{ dict.label }}
                </Select.Option>
              </Select>
            </Form.Item>
          </Col>
          <Col :span="12">
            <Form.Item label="优惠政策标识" name="yhzcbs">
              <Input v-model:value="editForm.yhzcbs" placeholder="请输入优惠政策标识" />
            </Form.Item>
          </Col>
        </Row>
        <Row :gutter="16">
          <Col :span="12">
            <Form.Item label="零税率标识" name="lslbs">
              <Select v-model:value="editForm.lslbs" placeholder="请选择零税率标识" allow-clear>
                <Select.Option v-for="dict in getDictOptions('dic_lslbs')" :key="dict.value" :value="dict.value">
                  {{ dict.label }}
                </Select.Option>
              </Select>
            </Form.Item>
          </Col>
          <Col :span="12">
            <Form.Item label="增值税特殊管理" name="zzstsgl">
              <Input v-model:value="editForm.zzstsgl" placeholder="请输入增值税特殊管理" />
            </Form.Item>
          </Col>
        </Row>
        <Row :gutter="16">
          <Col :span="12">
            <Form.Item label="扣除额" name="kce">
              <Input v-model:value="editForm.kce" placeholder="请输入扣除额" />
            </Form.Item>
          </Col>
          <Col :span="12">
            <Form.Item label="商品服务简称" name="spfwjc" :rules="[{ required: true, message: '请输入商品服务简称' }]">
              <Input v-model:value="editForm.spfwjc" placeholder="请输入商品服务简称" />
            </Form.Item>
          </Col>
        </Row>
        <Row :gutter="16">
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
    <Drawer v-model:open="viewDrawerVisible" title="查看发票明细信息" width="1100px">
      <Divider orientation="center">发票明细信息</Divider>
      <Descriptions :column="2" bordered>
        <Descriptions.Item label="票据编号">{{ viewData.billId }}</Descriptions.Item>
        <Descriptions.Item label="票据明细编号">{{ viewData.billItemId }}</Descriptions.Item>
        <Descriptions.Item label="商品编码">{{ viewData.spbm }}</Descriptions.Item>
        <Descriptions.Item label="自行编码">{{ viewData.zxbm }}</Descriptions.Item>
        <Descriptions.Item label="项目名称">{{ viewData.xmmc }}</Descriptions.Item>
        <Descriptions.Item label="规格型号">{{ viewData.ggxh }}</Descriptions.Item>
        <Descriptions.Item label="计量单位">{{ viewData.dw }}</Descriptions.Item>
        <Descriptions.Item label="项目数量">{{ viewData.xmsl }}</Descriptions.Item>
        <Descriptions.Item label="项目单价">{{ viewData.xmdj }}</Descriptions.Item>
        <Descriptions.Item label="项目金额">{{ viewData.xmje }}</Descriptions.Item>
        <Descriptions.Item label="税额">{{ viewData.se }}</Descriptions.Item>
        <Descriptions.Item label="税率">{{ viewData.sl }}</Descriptions.Item>
        <Descriptions.Item label="含税标志">
          {{ getDictLabel('dic_hsbz', viewData.hsbz) }}
        </Descriptions.Item>
        <Descriptions.Item label="商品税目">{{ viewData.spsm }}</Descriptions.Item>
        <Descriptions.Item label="发票行性质">
          {{ getDictLabel('dic_fphxz', viewData.fphxz) }}
        </Descriptions.Item>
        <Descriptions.Item label="优惠政策标识">{{ viewData.yhzcbs }}</Descriptions.Item>
        <Descriptions.Item label="零税率标识">
          {{ getDictLabel('dic_lslbs', viewData.lslbs) }}
        </Descriptions.Item>
        <Descriptions.Item label="增值税特殊管理">{{ viewData.zzstsgl }}</Descriptions.Item>
        <Descriptions.Item label="扣除额">{{ viewData.kce }}</Descriptions.Item>
        <Descriptions.Item label="商品服务简称">{{ viewData.spfwjc }}</Descriptions.Item>
        <Descriptions.Item label="备注">{{ viewData.bz }}</Descriptions.Item>
      </Descriptions>
    </Drawer>
  </div>
</template>