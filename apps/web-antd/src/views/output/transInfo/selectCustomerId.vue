<script setup lang="ts">
import { ref, watch } from 'vue';
import { Modal, Form, FormItem, Input, Button, Table, Pagination, message } from 'ant-design-vue';
import type { CustInfo } from '#/api/output/custInfo/model';
import { custInfoList } from '#/api/output/custInfo';

interface Props {
  visible?: boolean;
}

const props = defineProps<Props>();
const emit = defineEmits(['update:visible', 'select']);

const loading = ref(false);
const dataSource = ref<CustInfo[]>([]);
const total = ref(0);
const selectedRow = ref<CustInfo | null>(null);
const queryParams = ref({
  pageNum: 1,
  pageSize: 10,
  gmfmc: '',
});

const columns = [
  { title: '序号', width: 55, customRender: ({ index }: { index: number }) => index + 1 },
  { title: '购方付款账号', dataIndex: 'fkzh', width: 98, key: 'fkzh' },
  { title: '购方付款名称', dataIndex: 'fkmc', width: 133, key: 'fkmc' },
  { title: '购方名称', dataIndex: 'gmfmc', width: 133, key: 'gmfmc' },
  { title: '购方识别号', dataIndex: 'gmfnsrsbh', width: 110, key: 'gmfnsrsbh' },
  { title: '购方地址电话', dataIndex: 'gmfdzdh', width: 133, key: 'gmfdzdh' },
  { title: '购方开户行', dataIndex: 'gmfkhh', width: 110, key: 'gmfkhh' },
  { title: '购方银行账号', dataIndex: 'gmfyhzh', width: 110, key: 'gmfyhzh' },
  { title: '购方手机', dataIndex: 'gmfsj', width: 110, key: 'gmfsj' },
  { title: '购方邮箱', dataIndex: 'gmfemail', width: 110, key: 'gmfemail' },
];

const localVisible = ref(false);

watch(() => props.visible, (newVal) => {
  localVisible.value = newVal;
  if (newVal) {
    getList();
  }
});

watch(localVisible, (newVal) => {
  emit('update:visible', newVal);
});

async function getList() {
  loading.value = true;
  try {
    const res = await custInfoList(queryParams.value);
    dataSource.value = res;
    total.value = res.length; // 根据实际返回结构调整
  } catch (error) {
    message.error('加载数据失败');
  } finally {
    loading.value = false;
  }
}

function handleQuery() {
  queryParams.value.pageNum = 1;
  getList();
}

function handleReset() {
  queryParams.value.gmfmc = '';
  queryParams.value.pageNum = 1;
  getList();
}

function handlePageChange(page: number, pageSize: number) {
  queryParams.value.pageNum = page;
  queryParams.value.pageSize = pageSize;
  getList();
}

function handleRowClick(record: CustInfo) {
  selectedRow.value = record;
}

function handleSelect() {
  if (!selectedRow.value) {
    message.warning('请选择客户');
    return;
  }
  emit('select', selectedRow.value);
  localVisible.value = false;
}

function handleCancel() {
  localVisible.value = false;
  selectedRow.value = null;
}

defineExpose({
  show: () => {
    localVisible.value = true;
  },
});
</script>

<template>
  <Modal
    v-model:open="localVisible"
    title="购方客户信息"
    width="1100px"
    :footer-style="{ textAlign: 'right' }"
    @cancel="handleCancel"
  >
    <Form layout="inline">
      <FormItem label="购方名称">
        <Input
          v-model:value="queryParams.gmfmc"
          placeholder="请输入客户名称"
          allow-clear
          @press-enter="handleQuery"
        />
      </FormItem>
      <FormItem>
        <Button type="primary" @click="handleQuery">搜索</Button>
        <Button style="margin-left: 8px" @click="handleReset">重置</Button>
      </FormItem>
    </Form>

    <Table
      :columns="columns"
      :data-source="dataSource"
      :loading="loading"
      :pagination="false"
      :scroll="{ y: 410 }"
      row-key="fkzh"
      :row-selection="{
        type: 'radio',
        selectedRowKeys: selectedRow ? [selectedRow.fkzh] : [],
        onSelect: handleRowClick,
      }"
      bordered
      size="small"
    />

    <div style="margin-top: 16px; text-align: right">
      <Pagination
        v-model:current="queryParams.pageNum"
        v-model:page-size="queryParams.pageSize"
        :total="total"
        :page-size-options="['10', '20', '50', '100']"
        show-size-changer
        @change="handlePageChange"
      />
    </div>

    <template #footer>
      <Button @click="handleCancel">取消</Button>
      <Button type="primary" @click="handleSelect">确定</Button>
    </template>
  </Modal>
</template>