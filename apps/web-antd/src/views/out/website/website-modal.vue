<script setup lang="ts">
import type { TableProps } from 'ant-design-vue';
import type { Webservice } from '#/api/out/webservice/model';
import type { Website } from '#/api/out/website/model';

import { computed, ref } from 'vue';

import { useVbenModal } from '@vben/common-ui';
import { $t } from '@vben/locales';
import { cloneDeep } from '@vben/utils';

import { useVbenForm } from '#/adapter/form';
import { websiteAdd, websiteDetail, websiteUpdate } from '#/api/out/website';
import { getDictOptions } from '#/utils/dict';

import { DeleteOutlined, PlusOutlined } from '@ant-design/icons-vue';
import { Button, Divider, Input, Select, Space, Table } from 'ant-design-vue';

import { modalSchema } from './data';

interface WebserviceRow extends Webservice {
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

const serviceIdOptions = computed(() => getDictOptions('dic_service_id'));
const serviceNameOptions = computed(() => getDictOptions('dic_service_name'));

let rowSeed = 0;
function createRow(data: Partial<Webservice> = {}): WebserviceRow {
  const key =
    data.twsId !== undefined && data.twsId !== null
      ? String(data.twsId)
      : `new_${Date.now()}_${rowSeed++}`;
  return {
    twsId: data.twsId,
    serviceId: data.serviceId || '',
    serviceName: data.serviceName || '',
    serviceDes: data.serviceDes || '',
    serviceRequestParams: data.serviceRequestParams || '',
    serviceResponseSuccess: data.serviceResponseSuccess || '',
    serviceResponseFail: data.serviceResponseFail || '',
    twId: data.twId,
    _rowKey: key,
  };
}

const thirdWebserviceList = ref<WebserviceRow[]>([]);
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
      const record = await websiteDetail(id);
      await formApi.setValues(record);
      thirdWebserviceList.value = (record.thirdWebserviceList || []).map((item) =>
        createRow(item),
      );
    } else {
      thirdWebserviceList.value = [];
    }
    selectedRowKeys.value = [];
    modalApi.modalLoading(false);
  },
});

function handleAddThirdWebservice() {
  thirdWebserviceList.value.push(createRow());
}

function handleDeleteThirdWebserviceByRow(row: WebserviceRow) {
  thirdWebserviceList.value = thirdWebserviceList.value.filter(
    (item) => item._rowKey !== row._rowKey,
  );
  selectedRowKeys.value = selectedRowKeys.value.filter((key) => key !== row._rowKey);
}

function handleDeleteThirdWebservice() {
  if (selectedRowKeys.value.length === 0) {
    return;
  }
  thirdWebserviceList.value = thirdWebserviceList.value.filter(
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
    const data = cloneDeep(await formApi.getValues()) as Website;
    data.thirdWebserviceList = thirdWebserviceList.value.map(({ _rowKey, ...item }) => item);

    if (isUpdate.value) {
      await websiteUpdate(data);
    } else {
      await websiteAdd(data);
    }
    emit('reload');
    modalApi.close();
  } finally {
    modalApi.lock(false);
  }
}

async function handleClosed() {
  await formApi.resetForm();
  thirdWebserviceList.value = [];
  selectedRowKeys.value = [];
  isUpdate.value = false;
}
</script>

<template>
  <BasicModal v-bind="$attrs" :title="title" class="w-[1300px]">
    <BasicForm />

    <Divider orientation="center">Webservice服务信息</Divider>

    <Space class="mb-3">
      <Button type="primary" @click="handleAddThirdWebservice">
        <template #icon><PlusOutlined /></template>
        添加
      </Button>
      <Button danger @click="handleDeleteThirdWebservice">
        <template #icon><DeleteOutlined /></template>
        删除
      </Button>
    </Space>

    <Table
      :columns="thirdColumns"
      :data-source="thirdWebserviceList"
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
          <a-button type="link" danger @click="handleDeleteThirdWebserviceByRow(record)">
            删除
          </a-button>
        </template>
      </template>
    </Table>
  </BasicModal>
</template>
