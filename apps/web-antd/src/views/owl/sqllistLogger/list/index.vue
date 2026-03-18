<script setup lang="ts">
import type { VbenFormProps } from '@vben/common-ui';

import type { VxeGridProps } from '#/adapter/vxe-table';
import type { SqllistLogger } from '#/api/owl/sqllistLogger/model';

import { ref } from 'vue';

import { getVxePopupContainer } from '@vben/utils';

import { Button, Form, FormItem, Input, message, Modal, Popconfirm, Space, Textarea } from 'ant-design-vue';

import { useVbenVxeGrid, vxeCheckboxChecked } from '#/adapter/vxe-table';
import {
  addSqllistLogger,
  delSqllistLogger,
  exportSqllistLogger,
  sqllistLoggerList,
  sqllistLoggerInfo,
  updateSqllistLogger,
} from '#/api/owl/sqllistLogger';
import { commonDownloadExcel } from '#/utils/file/download';

import { columns, querySchema } from './data';

const formOptions: VbenFormProps = {
  commonConfig: {
    labelWidth: 110,
    componentProps: {
      allowClear: true,
    },
  },
  schema: querySchema(),
  wrapperClass: 'grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4',
};

const gridOptions: VxeGridProps = {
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
        return await sqllistLoggerList({
          pageNum: page.currentPage,
          pageSize: page.pageSize,
          ...formValues,
        });
      },
    },
  },
  rowConfig: {
    keyField: 'listId|sqlId|DATADATE',
    isCurrent: true,
  },
  id: 'owl-sqllistLogger-list-index',
};

const [BasicTable, tableApi] = useVbenVxeGrid({
  formOptions,
  gridOptions,
});

const open = ref(false);
const title = ref('');
const buttonLoading = ref(false);
const formRef = ref();
const formData = ref<Partial<SqllistLogger>>({});

function handleAdd() {
  resetForm();
  open.value = true;
  title.value = '添加SQL列执行日志';
}

async function handleUpdate(row: SqllistLogger) {
  const listId = row.listId;
  const sqlId = row.sqlId;
  const dataDate = row.DATADATE;
  const res = await sqllistLoggerInfo(listId!, sqlId!, dataDate!);
  formData.value = res;
  open.value = true;
  title.value = '修改SQL列执行日志';
}

async function handleDelete(row: SqllistLogger) {
  await delSqllistLogger([row.listId!, row.sqlId!, row.DATADATE!]);
  message.success('删除成功');
  await tableApi.query();
}

function handleMultiDelete() {
  const rows = tableApi.grid.getCheckboxRecords();
  const ids = rows.flatMap((row: SqllistLogger) => {
    const listId = row.listId;
    const sqlId = row.sqlId;
    const dataDate = row.DATADATE;
    if (listId && sqlId && dataDate) {
      return [listId, sqlId, dataDate];
    }
    return [];
  });

  if (ids.length === 0) {
    message.warning('请至少选择一条数据');
    return;
  }

  Modal.confirm({
    title: '提示',
    okType: 'danger',
    content: `确认删除选中的${ids.length / 3}条记录吗？`,
    onOk: async () => {
      await delSqllistLogger(ids);
      message.success('删除成功');
      await tableApi.query();
    },
  });
}

function handleDownloadExcel() {
  commonDownloadExcel(exportSqllistLogger, 'SQL列执行日志', tableApi.formApi.form.values);
}

function resetForm() {
  formData.value = {
    listId: undefined,
    sqlId: undefined,
    actionDate: undefined,
    MESSAGE: undefined,
    sqlResult: undefined,
    DATADATE: undefined,
    endDate: undefined,
    remark: undefined,
  };
}

async function submitForm() {
  try {
    buttonLoading.value = true;
    if (formData.value.listId) {
      await updateSqllistLogger(formData.value);
      message.success('修改成功');
    } else {
      await addSqllistLogger(formData.value);
      message.success('新增成功');
    }
    open.value = false;
    await tableApi.query();
  } finally {
    buttonLoading.value = false;
  }
}

function cancel() {
  open.value = false;
  resetForm();
}
</script>

<template>
  <div id="sqllist-logger">
    <BasicTable table-title="SQL列执行日志">
      <template #toolbar-tools>
        <Space>
          <Button type="primary" @click="handleAdd">新增</Button>
          <Button
            :disabled="!vxeCheckboxChecked(tableApi)"
            danger
            @click="handleMultiDelete"
          >
            删除
          </Button>
          <Button @click="handleDownloadExcel">导出</Button>
        </Space>
      </template>
      <template #action="{ row }">
        <Space>
          <Button type="link" size="small" @click="handleUpdate(row)">修改</Button>
          <Popconfirm
            :get-popup-container="
              (node) => getVxePopupContainer(node, 'sqllist-logger')
            "
            placement="left"
            title="确认删除？"
            @confirm="handleDelete(row)"
          >
            <Button type="link" danger size="small" @click.stop="">删除</Button>
          </Popconfirm>
        </Space>
      </template>
    </BasicTable>

    <Modal v-model:open="open" :title="title" :confirm-loading="buttonLoading" @ok="submitForm">
      <Form ref="formRef" :model="formData" layout="vertical" class="mt-4">
        <FormItem label="执行开始时间" name="actionDate">
          <Input v-model:value="formData.actionDate" placeholder="请输入执行开始时间" />
        </FormItem>
        <FormItem label="错误信息" name="MESSAGE">
          <Textarea v-model:value="formData.MESSAGE" placeholder="请输入错误信息" :rows="3" />
        </FormItem>
        <FormItem label="执行结果" name="sqlResult">
          <Input v-model:value="formData.sqlResult" placeholder="请输入执行结果" />
        </FormItem>
        <FormItem label="结束时间" name="endDate">
          <Input v-model:value="formData.endDate" placeholder="请输入结束时间" />
        </FormItem>
        <FormItem label="备注" name="remark">
          <Textarea v-model:value="formData.remark" placeholder="请输入备注" :rows="3" />
        </FormItem>
      </Form>
      <template #footer>
        <Space>
          <Button @click="cancel">取消</Button>
          <Button type="primary" :loading="buttonLoading" @click="submitForm">确定</Button>
        </Space>
      </template>
    </Modal>
  </div>
</template>

<style lang="scss" scoped></style>