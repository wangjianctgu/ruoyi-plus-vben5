<script setup lang="ts">
import type { TableProps } from 'ant-design-vue';
import type { LqWebservice } from '#/api/output/lqWebservice/model';
import type { LqWebsite } from '#/api/output/lqWebsite/model';

import { computed, ref } from 'vue';

import { useVbenModal } from '@vben/common-ui';
import { $t } from '@vben/locales';
import { cloneDeep } from '@vben/utils';

import { useVbenForm } from '#/adapter/form';
import { lqWebsiteAdd, lqWebsiteDetail, lqWebsiteUpdate } from '#/api/output/lqWebsite';
import { getDictOptions } from '#/utils/dict';

import { DeleteOutlined, PlusOutlined } from '@ant-design/icons-vue';
import { Button, Divider, Input, Select, Space, Table } from 'ant-design-vue';

import { modalSchema } from './data';

interface LqWebserviceRow extends LqWebservice {
  _rowKey: string;
}

const emit = defineEmits<{ reload: [] }>();

const isUpdate = ref(false);
const title = computed(() =>
  isUpdate.value ? $t('pages.common.edit') : $t('pages.common.add'),
);

const [BasicForm, formApi] = useVbenForm({
  commonConfig: {
    labelWidth: 120,
    componentProps: {
      class: 'w-full',
    },
  },
  schema: modalSchema(),
  showDefaultActions: false,
  wrapperClass: 'grid-cols-1 md:grid-cols-2',
});

const serviceIdOptions = computed(() => getDictOptions('dic_lq_service_id'));
const serviceNameOptions = computed(() => getDictOptions('dic_lq_service_name'));

let rowSeed = 0;
function createRow(data: Partial<LqWebservice> = {}): LqWebserviceRow {
  const key =
    data.webserviceId !== undefined && data.webserviceId !== null
      ? String(data.webserviceId)
      : `new_${Date.now()}_${rowSeed++}`;
  return {
    webserviceId: data.webserviceId,
    serviceId: data.serviceId || '',
    serviceName: data.serviceName || '',
    serviceDes: data.serviceDes || '',
    serviceRequestParams: data.serviceRequestParams || '',
    serviceResponseSuccess: data.serviceResponseSuccess || '',
    serviceResponseFail: data.serviceResponseFail || '',
    logicId: data.logicId || '',
    websiteId: data.websiteId,
    _rowKey: key,
  };
}

const outputLqWebserviceList = ref<LqWebserviceRow[]>([]);
const selectedRowKeys = ref<string[]>([]);

const rowSelection = computed<TableProps['rowSelection']>(() => ({
  selectedRowKeys: selectedRowKeys.value,
  onChange: (keys) => {
    selectedRowKeys.value = (keys as Array<number | string>).map(String);
  },
}));

const thirdColumns: TableProps['columns'] = [
  { title: '接口ID', dataIndex: 'serviceId', width: 160 },
  { title: '接口名称', dataIndex: 'serviceName', width: 160 },
  { title: '接口描述', dataIndex: 'serviceDes', width: 220 },
  { title: '请求参数JSON案例', dataIndex: 'serviceRequestParams', width: 220 },
  { title: '响应成功JSON案例', dataIndex: 'serviceResponseSuccess', width: 220 },
  { title: '响应失败JSON案例', dataIndex: 'serviceResponseFail', width: 220 },
  { title: '操作', dataIndex: 'action', width: 80, fixed: 'right' },
];

const [BasicModal, modalApi] = useVbenModal({
  fullscreenButton: false,
  onClosed: handleClosed,
  onConfirm: handleConfirm,
  onOpenChange: async (isOpen) => {
    if (!isOpen) {
      return null;
    }
    modalApi.modalLoading(true);

    const { id } = modalApi.getData() as {
      id?: number | string;
    };

    isUpdate.value = !!id;

    if (id) {
      const record = await lqWebsiteDetail(id);
      await formApi.setValues(record);
      outputLqWebserviceList.value = (record.outputLqWebserviceList || []).map((item) =>
        createRow(item),
      );
    } else {
      outputLqWebserviceList.value = [];
    }
    selectedRowKeys.value = [];
    modalApi.modalLoading(false);
  },
});

function handleAddWebservice() {
  outputLqWebserviceList.value.push(createRow());
}

function handleDeleteWebserviceByRow(row: LqWebserviceRow) {
  outputLqWebserviceList.value = outputLqWebserviceList.value.filter(
    (item) => item._rowKey !== row._rowKey,
  );
  selectedRowKeys.value = selectedRowKeys.value.filter((key) => key !== row._rowKey);
}

function handleDeleteWebservice() {
  if (selectedRowKeys.value.length === 0) {
    return;
  }
  outputLqWebserviceList.value = outputLqWebserviceList.value.filter(
    (item) => !selectedRowKeys.value.includes(item._rowKey),
  );
  selectedRowKeys.value = [];
}

async function handleConfirm() {
  try {
    modalApi.lock(true);
    const { valid } = await formApi.validate();
    if (!valid) {
      return;
    }
    const data = cloneDeep(await formApi.getValues()) as LqWebsite;
    data.outputLqWebserviceList = outputLqWebserviceList.value.map(({ _rowKey, ...item }) => item);

    if (isUpdate.value) {
      await lqWebsiteUpdate(data);
    } else {
      await lqWebsiteAdd(data);
    }
    emit('reload');
    modalApi.close();
  } finally {
    modalApi.lock(false);
  }
}

async function handleClosed() {
  await formApi.resetForm();
  outputLqWebserviceList.value = [];
  selectedRowKeys.value = [];
  isUpdate.value = false;
}
</script>

<template>
  <BasicModal v-bind="$attrs" :title="title" class="w-[1300px]">
    <BasicForm />

    <Divider orientation="center">乐企服务信息</Divider>

    <Space class="mb-3">
      <Button type="primary" @click="handleAddWebservice">
        <template #icon><PlusOutlined /></template>
        添加
      </Button>
      <Button danger @click="handleDeleteWebservice">
        <template #icon><DeleteOutlined /></template>
        删除
      </Button>
    </Space>

    <Table
      :columns="thirdColumns"
      :data-source="outputLqWebserviceList"
      :pagination="false"
      :row-selection="rowSelection"
      row-key="_rowKey"
      size="small"
      bordered
      :scroll="{ x: 1500 }"
    >
      <template #bodyCell="{ column, record }">
        <template v-if="column.dataIndex === 'serviceId'">
          <Select
            v-model:value="record.serviceId"
            :options="serviceIdOptions"
            allow-clear
            style="width: 100%"
          />
        </template>
        <template v-else-if="column.dataIndex === 'serviceName'">
          <Select
            v-model:value="record.serviceName"
            :options="serviceNameOptions"
            allow-clear
            style="width: 100%"
          />
        </template>
        <template v-else-if="column.dataIndex === 'serviceDes'">
          <Input v-model:value="record.serviceDes" />
        </template>
        <template v-else-if="column.dataIndex === 'serviceRequestParams'">
          <Input v-model:value="record.serviceRequestParams" />
        </template>
        <template v-else-if="column.dataIndex === 'serviceResponseSuccess'">
          <Input v-model:value="record.serviceResponseSuccess" />
        </template>
        <template v-else-if="column.dataIndex === 'serviceResponseFail'">
          <Input v-model:value="record.serviceResponseFail" />
        </template>
        <template v-else-if="column.dataIndex === 'action'">
          <a-button type="link" danger @click="handleDeleteWebserviceByRow(record)">
            删除
          </a-button>
        </template>
      </template>
    </Table>
  </BasicModal>
</template>
