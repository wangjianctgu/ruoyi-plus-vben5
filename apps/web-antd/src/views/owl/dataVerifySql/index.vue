<script setup lang="ts">
import type { DataVerifySql } from '#/api/owl/dataVerifySql';
import type { RuleObject } from 'ant-design-vue/es/form';

import { computed, ref } from 'vue';

import { Page } from '@vben/common-ui';
import { cloneDeep } from '@vben/utils';
import { $t } from '@vben/locales';

import { Form, Input, InputNumber, Modal, Popconfirm, Radio, Space } from 'ant-design-vue';

import { useVbenVxeGrid, vxeCheckboxChecked } from '#/adapter/vxe-table';
import {
  addDataVerifySql,
  delDataVerifySql,
  exportDataVerifySql,
  getDataVerifySql,
  listDataVerifySql,
  updateDataVerifySql,
} from '#/api/owl/dataVerifySql';
import { commonDownloadExcel } from '#/utils/file/download';
import { getDictOptions } from '#/utils/dict';
import { renderDict } from '#/utils/render';

import { columns, querySchema } from './data';

const [BasicTable, tableApi] = useVbenVxeGrid({
  formOptions: {
    commonConfig: {
      componentProps: {
        allowClear: true,
      },
      labelWidth: 130,
    },
    schema: querySchema(),
    wrapperClass: 'grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4',
  },
  gridOptions: {
    checkboxConfig: {
      highlight: true,
      reserve: true,
    },
    columns,
    height: 'auto',
    keepSource: true,
    pagerConfig: {},
    proxyConfig: {
      ajax: {
        query: async ({ page }, formValues = {}) => {
          return await listDataVerifySql({
            pageNum: page.currentPage,
            pageSize: page.pageSize,
            ...formValues,
          });
        },
      },
    },
    rowConfig: {
      keyField: 'verifySqlId',
    },
    id: 'owl-dataVerifySql-index',
  },
});

// Modal 相关
const isUpdate = ref(false);
const modalVisible = ref(false);
const modalLoading = ref(false);
const title = computed(() => {
  return isUpdate.value ? $t('pages.common.edit') : $t('pages.common.add');
});

interface FormData {
  verifySqlId?: string;
  verifySqlNo?: string;
  verifySqlName?: string;
  verifySql?: string;
  verifySqlMessage?: string;
  verifySqlType?: string;
  ifVerifyParams?: string;
  sort?: number;
  remark?: string;
}

const defaultValues: FormData = {
  verifySqlId: undefined,
  verifySqlNo: '',
  verifySqlName: '',
  verifySql: '',
  verifySqlMessage: '',
  verifySqlType: '',
  ifVerifyParams: '',
  sort: 0,
  remark: '',
};

const formData = ref(defaultValues);

type AntdFormRules<T> = Partial<Record<keyof T, RuleObject[]>> & {
  [key: string]: RuleObject[];
};

const formRules = ref<AntdFormRules<FormData>>({
  verifySqlNo: [
    { required: true, message: $t('ui.formRules.required') },
  ],
  verifySqlName: [
    { required: true, message: $t('ui.formRules.required') },
  ],
  verifySql: [
    { required: true, message: $t('ui.formRules.required') },
  ],
  verifySqlMessage: [
    { required: true, message: $t('ui.formRules.required') },
  ],
});

const { validate, validateInfos, resetFields } = Form.useForm(
  formData,
  formRules,
);

// 获取字典选项
const verifySqlTypeOptions = getDictOptions('dict_verify_sql_type');
const ifVerifyParamsOptions = getDictOptions('dict_if_verify_params');

function handleAdd() {
  isUpdate.value = false;
  formData.value = cloneDeep(defaultValues);
  resetFields();
  modalVisible.value = true;
}

async function handleEdit(record: DataVerifySql) {
  isUpdate.value = true;
  modalLoading.value = true;
  modalVisible.value = true;
  try {
    const data = await getDataVerifySql(record.verifySqlId!);
    formData.value = data;
  } catch (error) {
    console.error(error);
  } finally {
    modalLoading.value = false;
  }
}

async function handleModalOk() {
  try {
    await validate();
    modalLoading.value = true;
    const data = cloneDeep(formData.value);
    await (isUpdate.value
      ? updateDataVerifySql(data)
      : addDataVerifySql(data));
    modalVisible.value = false;
    await tableApi.query();
  } catch (error) {
    console.error(error);
  } finally {
    modalLoading.value = false;
  }
}

function handleModalCancel() {
  modalVisible.value = false;
  formData.value = cloneDeep(defaultValues);
  resetFields();
}

async function handleDelete(row: DataVerifySql) {
  await delDataVerifySql([row.verifySqlId!]);
  await tableApi.query();
}

function handleMultiDelete() {
  const rows = tableApi.grid.getCheckboxRecords();
  const ids = rows
    .map((row: DataVerifySql) => row.verifySqlId)
    .filter((id): id is string => id !== undefined);

  Modal.confirm({
    title: '提示',
    okType: 'danger',
    content: `确认删除选中的${ids.length}条记录吗？`,
    onOk: async () => {
      await delDataVerifySql(ids);
      await tableApi.query();
    },
  });
}

function handleDownloadExcel() {
  commonDownloadExcel(
    exportDataVerifySql,
    '数据校验SQL规则',
    tableApi.formApi.form.values,
  );
}
</script>

<template>
  <Page auto-content-height>
    <BasicTable table-title="数据校验SQL规则列表">
      <template #toolbar-tools>
        <Space>
          <a-button type="primary" @click="handleAdd">新增</a-button>
          <a-button
            :disabled="!vxeCheckboxChecked(tableApi)"
            danger
            @click="handleMultiDelete"
          >
            删除
          </a-button>
          <a-button @click="handleDownloadExcel">导出</a-button>
        </Space>
      </template>
      <template #action="{ row }">
        <Space>
          <ghost-button @click="handleEdit(row)">修改</ghost-button>
          <Popconfirm
            :get-popup-container="getVxePopupContainer"
            placement="left"
            title="确认删除？"
            @confirm="handleDelete(row)"
          >
            <ghost-button danger @click.stop="">删除</ghost-button>
          </Popconfirm>
        </Space>
      </template>
    </BasicTable>

    <!-- 新增/编辑对话框 -->
    <Modal
      :title="title"
      :open="modalVisible"
      :confirm-loading="modalLoading"
      width="800px"
      @ok="handleModalOk"
      @cancel="handleModalCancel"
    >
      <Form layout="vertical">
        <Form.Item label="SQL规则编号" v-bind="validateInfos.verifySqlNo">
          <Input
            v-model:value="formData.verifySqlNo"
            placeholder="请输入SQL规则编号"
            :disabled="isUpdate"
          />
        </Form.Item>
        <Form.Item label="SQL规则名称" v-bind="validateInfos.verifySqlName">
          <Input
            v-model:value="formData.verifySqlName"
            placeholder="请输入SQL规则名称"
          />
        </Form.Item>
        <Form.Item label="SQL规则" v-bind="validateInfos.verifySql">
          <Input.TextArea
            v-model:value="formData.verifySql"
            placeholder="请输入SQL规则"
            :rows="3"
          />
        </Form.Item>
        <Form.Item label="SQL规则错误提示" v-bind="validateInfos.verifySqlMessage">
          <Input.TextArea
            v-model:value="formData.verifySqlMessage"
            placeholder="请输入SQL规则错误提示"
            :rows="2"
          />
        </Form.Item>
        <Form.Item label="校验类型">
          <Radio.Group v-model:value="formData.verifySqlType">
            <Radio
              v-for="option in verifySqlTypeOptions"
              :key="option.value"
              :value="option.value"
            >
              {{ option.label }}
            </Radio>
          </Radio.Group>
        </Form.Item>
        <Form.Item label="是否含有参数">
          <Radio.Group v-model:value="formData.ifVerifyParams">
            <Radio
              v-for="option in ifVerifyParamsOptions"
              :key="option.value"
              :value="option.value"
            >
              {{ option.label }}
            </Radio>
          </Radio.Group>
        </Form.Item>
        <Form.Item label="排序">
          <InputNumber
            v-model:value="formData.sort"
            :min="0"
            class="w-full"
          />
        </Form.Item>
        <Form.Item label="备注">
          <Input.TextArea
            v-model:value="formData.remark"
            placeholder="请输入备注"
            :rows="3"
          />
        </Form.Item>
      </Form>
    </Modal>
  </Page>
</template>