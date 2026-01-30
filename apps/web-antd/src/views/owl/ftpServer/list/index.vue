<script setup lang="ts">
import type { FtpServer } from '#/api/owl/ftpServer/model';

import { ref } from 'vue';

import { getVxePopupContainer } from '@vben/utils';

import { Button, Form, FormItem, Input, InputPassword, message, Modal, Popconfirm, Select, Space, Textarea } from 'ant-design-vue';

import { useVbenVxeGrid, vxeCheckboxChecked } from '#/adapter/vxe-table';
import {
  addFtpServer,
  delFtpServer,
  exportFtpServer,
  ftpServerInfo,
  ftpServerList,
  testFtpServer,
  updateFtpServer,
} from '#/api/owl/ftpServer';
import { commonDownloadExcel } from '#/utils/file/download';

import { columns } from './data';

const openType = ref<'add' | 'update'>('add');

const formOptions = {
  commonConfig: {
    labelWidth: 110,
    componentProps: {
      allowClear: true,
    },
  },
  schema: [
    {
      component: 'Input',
      fieldName: 'ftpServerId',
      label: 'FTP编号',
    },
    {
      component: 'Input',
      fieldName: 'ftpServerDesc',
      label: 'FTP说明',
    },
    {
      component: 'Input',
      fieldName: 'hostIp',
      label: '主机地址',
    },
    {
      component: 'Input',
      fieldName: 'hostPort',
      label: '端口号',
    },
    {
      component: 'Select',
      fieldName: 'ftpType',
      label: 'FTP类型',
      componentProps: {
        options: [
          { label: 'FTP', value: 'FTP' },
          { label: 'SFTP', value: 'SFTP' },
        ],
      },
    },
    {
      component: 'Input',
      fieldName: 'ftpDir',
      label: 'FTP路径',
    },
  ],
  wrapperClass: 'grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4',
};

const gridOptions = {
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
        return await ftpServerList({
          pageNum: page.currentPage,
          pageSize: page.pageSize,
          ...formValues,
        });
      },
    },
  },
  rowConfig: {
    keyField: 'ftpServerId',
    isCurrent: true,
  },
  id: 'owl-ftpServer-list',
};

const [BasicTable, tableApi] = useVbenVxeGrid({
  formOptions,
  gridOptions,
});

const open = ref(false);
const title = ref('');
const buttonLoading = ref(false);
const formRef = ref();
const formData = ref<Partial<FtpServer>>({});

function handleAdd() {
  resetForm();
  openType.value = 'add';
  open.value = true;
  title.value = '添加FTP服务器信息';
}

async function handleUpdate(row: FtpServer) {
  const ftpServerId = row.ftpServerId;
  const res = await ftpServerInfo(ftpServerId!);
  formData.value = res;
  openType.value = 'update';
  open.value = true;
  title.value = '修改FTP服务器信息';
}

async function handleDelete(row: FtpServer) {
  await delFtpServer([row.ftpServerId!]);
  message.success('删除成功');
  await tableApi.query();
}

function handleMultiDelete() {
  const rows = tableApi.grid.getCheckboxRecords();
  const ids = rows
    .map((row: FtpServer) => row.ftpServerId)
    .filter((id): id is string => id !== undefined);

  Modal.confirm({
    title: '提示',
    okType: 'danger',
    content: `确认删除选中的${ids.length}条记录吗？`,
    onOk: async () => {
      await delFtpServer(ids);
      message.success('删除成功');
      await tableApi.query();
    },
  });
}

function handleDownloadExcel() {
  commonDownloadExcel(exportFtpServer, 'FTP服务器信息', tableApi.formApi.form.values);
}

async function handleTestConnection() {
  try {
    buttonLoading.value = true;
    await testFtpServer(formData.value);
    message.success('连接测试成功');
  } catch (error) {
    message.error('连接测试失败');
  } finally {
    buttonLoading.value = false;
  }
}

function resetForm() {
  formData.value = {
    ftpServerId: undefined,
    ftpServerDesc: undefined,
    hostIp: undefined,
    hostPort: undefined,
    ftpType: undefined,
    ftpDir: undefined,
    ftpUser: undefined,
    ftpPwd: undefined,
    ftpCharset: undefined,
    ftpMode: undefined,
    remark: undefined,
  };
}

async function submitForm() {
  try {
    buttonLoading.value = true;
    if (formData.value.ftpServerId && openType.value === 'update') {
      await updateFtpServer(formData.value);
      message.success('修改成功');
    } else {
      await addFtpServer(formData.value);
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
  <div id="ftp-server">
    <BasicTable table-title="FTP服务器信息">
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
      <template #ftpPwd="{ row }">
        <span>********</span>
      </template>
      <template #action="{ row }">
        <Space>
          <Button type="link" size="small" @click="handleUpdate(row)">修改</Button>
          <Popconfirm
            :get-popup-container="
              (node) => getVxePopupContainer(node, 'ftp-server')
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

    <Modal v-model:open="open" :title="title" :confirm-loading="buttonLoading" width="700px" @ok="submitForm">
      <Form ref="formRef" :model="formData" layout="vertical" class="mt-4">
        <FormItem label="FTP编号" name="ftpServerId">
          <Input
            v-model:value="formData.ftpServerId"
            placeholder="请输入FTP编号"
            :disabled="openType === 'update'"
            :readonly="openType === 'update'"
          />
        </FormItem>
        <FormItem label="FTP说明" name="ftpServerDesc">
          <Input v-model:value="formData.ftpServerDesc" placeholder="请输入FTP说明" />
        </FormItem>
        <FormItem label="主机地址" name="hostIp">
          <Input v-model:value="formData.hostIp" placeholder="请输入主机地址" />
        </FormItem>
        <FormItem label="端口号" name="hostPort">
          <Input v-model:value="formData.hostPort" placeholder="请输入端口号" />
        </FormItem>
        <FormItem label="FTP类型" name="ftpType">
          <Select
            v-model:value="formData.ftpType"
            placeholder="请选择FTP类型"
            :options="[
              { label: 'FTP', value: 'FTP' },
              { label: 'SFTP', value: 'SFTP' },
            ]"
          />
        </FormItem>
        <FormItem label="FTP路径" name="ftpDir">
          <Input v-model:value="formData.ftpDir" placeholder="请输入FTP路径" />
        </FormItem>
        <FormItem label="用户名" name="ftpUser">
          <Input v-model:value="formData.ftpUser" placeholder="请输入用户名" />
        </FormItem>
        <FormItem label="密码" name="ftpPwd">
          <InputPassword
            v-model:value="formData.ftpPwd"
            placeholder="请输入密码"
            :visibility-toggle="openType === 'add'"
          />
        </FormItem>
        <FormItem label="备注" name="remark">
          <Textarea v-model:value="formData.remark" placeholder="请输入备注" :rows="3" />
        </FormItem>
      </Form>
      <template #footer>
        <Space>
          <Button :loading="buttonLoading" @click="handleTestConnection">测试</Button>
          <Button @click="cancel">取消</Button>
          <Button type="primary" :loading="buttonLoading" @click="submitForm">确定</Button>
        </Space>
      </template>
    </Modal>
  </div>
</template>

<style lang="scss" scoped></style>