<script setup lang="ts">
import type { DataTable, DataTableColumn } from '#/api/owl/dataTable';

import { computed, ref } from 'vue';

import { Page, useVbenModal } from '@vben/common-ui';
import { getVxePopupContainer } from '@vben/utils';
import { $t } from '@vben/locales';
import { cloneDeep } from '@vben/utils';

import { Modal, Popconfirm, Space, Divider } from 'ant-design-vue';
import {
  Button,
  Form,
  FormItem,
  Input,
  InputNumber,
  Select,
  message,
} from 'ant-design-vue';

import { useVbenVxeGrid, vxeCheckboxChecked } from '#/adapter/vxe-table';
import { useBeforeCloseDiff } from '#/utils/popup';
import {
  delDataTable,
  exportDataTable,
  getDataTable,
  listDataTable,
  addDataTable,
  updateDataTable,
} from '#/api/owl/dataTable';
import { commonDownloadExcel } from '#/utils/file/download';
import { getDictOptions } from '#/utils/dict';

import { columns, querySchema } from './data';
import importTableModal from './importTable-modal.vue';

// 主表格配置
const [BasicTable, tableApi] = useVbenVxeGrid({
  formOptions: {
    commonConfig: {
      componentProps: {
        allowClear: true,
      },
      labelWidth: 110,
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
          return await listDataTable({
            pageNum: page.currentPage,
            pageSize: page.pageSize,
            ...formValues,
          });
        },
      },
    },
    rowConfig: {
      keyField: 'tableId',
    },
    id: 'owl-dataTable-index',
  },
});

// 导入表单modal
const [ImportTableModal, importModalApi] = useVbenModal({
  connectedComponent: importTableModal,
});

// 编辑modal
const isUpdate = ref(false);
const title = computed(() => {
  return isUpdate.value ? $t('pages.common.edit') : $t('pages.common.add');
});

interface FormData {
  tableId?: string;
  tableName?: string;
  tableDes?: string;
  className?: string;
  sort?: number;
  dataTableColumnList?: DataTableColumn[];
}

const defaultValues: FormData = {
  tableId: undefined,
  tableName: '',
  tableDes: '',
  className: '',
  sort: 0,
  dataTableColumnList: [],
};

const formData = ref(defaultValues);
const dataTableColumnList = ref<DataTableColumn[]>([]);

// 获取字典数据
const fieldTypeOptions = getDictOptions('dict_field_type');
const javaTypeOptions = getDictOptions('dict_java_type');

// 子表配置 - 使用简单表单方式
const editingColumn = ref<DataTableColumn | null>(null);

function handleEditColumn(row: DataTableColumn) {
  editingColumn.value = { ...row };
}

function handleSaveColumn() {
  if (editingColumn.value) {
    const index = dataTableColumnList.value.findIndex(
      (item) => item.index === editingColumn.value?.index
    );
    if (index !== -1) {
      dataTableColumnList.value[index] = editingColumn.value;
    }
    editingColumn.value = null;
  }
}

function handleCancelColumn() {
  editingColumn.value = null;
}

function handleDeleteColumn(record: DataTableColumn) {
  const index = dataTableColumnList.value.findIndex(
    (item) => item.index === record.index
  );
  if (index !== -1) {
    dataTableColumnList.value.splice(index, 1);
    // 重新排序
    dataTableColumnList.value.forEach((item, idx) => {
      item.sort = idx + 1;
    });
  }
}

// 主表格操作
type AntdFormRules<T> = Partial<Record<keyof T, any[]>> & {
  [key: string]: any[];
};

const formRules = ref<AntdFormRules<FormData>>({
  tableName: [{ required: true, message: $t('ui.formRules.required') }],
  tableDes: [{ required: true, message: $t('ui.formRules.required') }],
  className: [{ required: true, message: $t('ui.formRules.required') }],
});

const { validate, validateInfos, resetFields } = Form.useForm(
  formData,
  formRules,
);

function customFormValueGetter() {
  return JSON.stringify(formData.value);
}

const { onBeforeClose, markInitialized, resetInitialized } = useBeforeCloseDiff(
  {
    initializedGetter: customFormValueGetter,
    currentGetter: customFormValueGetter,
  },
);

const [BasicModal, modalApi] = useVbenModal({
  class: 'w-[1200px]',
  fullscreenButton: true,
  onBeforeClose,
  onClosed: handleClosed,
  onConfirm: handleConfirm,
  onOpenChange: async (isOpen) => {
    if (!isOpen) {
      return null;
    }
    modalApi.modalLoading(true);

    const { id } = modalApi.getData() as { id?: string };
    isUpdate.value = !!id;
    if (isUpdate.value && id) {
      const record = await getDataTable(id);
      formData.value = record;
      dataTableColumnList.value = record.dataTableColumnList || [];
    } else {
      formData.value = defaultValues;
      dataTableColumnList.value = [];
    }
    await markInitialized();

    modalApi.modalLoading(false);
  },
});

async function handleConfirm() {
  try {
    modalApi.lock(true);
    await validate();

    const data = cloneDeep(formData.value);
    data.dataTableColumnList = dataTableColumnList.value;

    await (isUpdate.value
      ? updateDataTable(data)
      : addDataTable(data));
    resetInitialized();
    await tableApi.query();
    modalApi.close();
  } catch (error) {
    console.error(error);
  } finally {
    modalApi.lock(false);
  }
}

async function handleClosed() {
  formData.value = defaultValues;
  dataTableColumnList.value = [];
  resetFields();
  resetInitialized();
}

// 主表格操作
function handleAdd() {
  modalApi.setData({});
  modalApi.open();
}

async function handleEdit(record: DataTable) {
  modalApi.setData({ id: record.tableId });
  modalApi.open();
}

async function handleDelete(row: DataTable) {
  await delDataTable([row.tableId!]);
  await tableApi.query();
}

function handleMultiDelete() {
  const rows = tableApi.grid.getCheckboxRecords();
  const ids = rows
    .map((row: DataTable) => row.tableId)
    .filter((id): id is string => id !== undefined);

  Modal.confirm({
    title: '提示',
    okType: 'danger',
    content: `确认删除选中的${ids.length}条记录吗？`,
    onOk: async () => {
      await delDataTable(ids);
      await tableApi.query();
    },
  });
}

function handleDownloadExcel() {
  commonDownloadExcel(
    exportDataTable,
    '数据表管理',
    tableApi.formApi.form.values,
  );
}

function handleOpenImport() {
  importModalApi.open();
}

function handleImportSuccess() {
  tableApi.query();
}

// 子表操作
async function handleAddColumn() {
  const record: DataTableColumn = {
    fieldName: '',
    fieldDes: '',
    fieldType: '',
    javaField: '',
    javaType: '',
    sort: dataTableColumnList.value.length + 1,
  };
  dataTableColumnList.value.push(record);
}

</script>

<template>
  <Page auto-content-height>
    <BasicTable table-title="数据表管理列表">
      <template #toolbar-tools>
        <Space class="vxe-table--ignore-clear">
          <a-button type="primary" @click="handleAdd">新增</a-button>
          <a-button
            :disabled="!vxeCheckboxChecked(tableApi)"
            danger
            @click="handleMultiDelete"
          >
            删除
          </a-button>
          <a-button @click="handleOpenImport">导入</a-button>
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

    <!-- 编辑/新增Modal -->
    <BasicModal :title="title">
      <Form layout="vertical">
        <FormItem label="表名" v-bind="validateInfos.tableName">
          <Input
            v-model:value="formData.tableName"
            :placeholder="$t('ui.formRules.required')"
            :disabled="isUpdate"
          />
        </FormItem>
        <FormItem label="表描述" v-bind="validateInfos.tableDes">
          <Input.TextArea
            v-model:value="formData.tableDes"
            :placeholder="$t('ui.formRules.required')"
            :rows="2"
          />
        </FormItem>
        <FormItem label="类名" v-bind="validateInfos.className">
          <Input
            v-model:value="formData.className"
            :placeholder="$t('ui.formRules.required')"
          />
        </FormItem>
        <FormItem label="排序">
          <InputNumber v-model:value="formData.sort" :min="0" class="w-full" />
        </FormItem>

        <Divider>数据表字段信息</Divider>

        <Space class="vxe-table--ignore-clear mb-4">
          <a-button type="primary" size="small" @click="handleAddColumn">
            添加字段
          </a-button>
        </Space>

        <!-- 简单的字段列表展示 -->
        <div v-if="dataTableColumnList.length > 0" style="border: 1px solid #d9d9d9; border-radius: 4px;">
          <div
            v-for="(item, index) in dataTableColumnList"
            :key="index"
            style="display: grid; grid-template-columns: 50px 150px 150px 120px 120px 80px 80px 100px; gap: 8px; padding: 12px; border-bottom: 1px solid #f0f0f0; align-items: center;"
          >
            <div style="text-align: center; color: #999;">{{ index + 1 }}</div>
            <Input
              v-model:value="item.fieldName"
              placeholder="字段名"
              size="small"
            />
            <Input
              v-model:value="item.fieldDes"
              placeholder="字段描述"
              size="small"
            />
            <Select
              v-model:value="item.fieldType"
              :options="fieldTypeOptions"
              placeholder="字段数据类型"
              size="small"
            />
            <Input
              v-model:value="item.javaField"
              placeholder="JAVA变量名"
              size="small"
            />
            <InputNumber
              v-model:value="item.sort"
              :min="0"
              placeholder="排序"
              size="small"
              class="w-full"
            />
            <Space>
              <Button danger size="small" @click="handleDeleteColumn(item)">删除</Button>
            </Space>
          </div>
        </div>
        <div v-else style="text-align: center; padding: 40px; color: #999; border: 1px dashed #d9d9d9; border-radius: 4px;">
          暂无字段数据，点击"添加字段"按钮添加
        </div>
      </Form>
    </BasicModal>

    <!-- 导入表Modal -->
    <ImportTableModal @reload="handleImportSuccess" />
  </Page>
</template>