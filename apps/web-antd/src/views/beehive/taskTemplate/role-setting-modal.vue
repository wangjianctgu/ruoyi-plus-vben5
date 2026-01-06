<script setup lang="ts">
import { ref } from 'vue';

import { useVbenModal } from '@vben/common-ui';

import { Table } from 'ant-design-vue';

import {
  listRoleTaskTemplateByTaskTemplateId,
  saveRolesByTaskTemplateId,
} from '#/api/beehive/taskTemplate';
import { roleList } from '#/api/system/role';

const roles = ref<any[]>([]);
const selectedRoleIds = ref<string[]>([]);
const loading = ref(false);
const currentTask = ref<any>(null);

const [BasicModal, modalApi] = useVbenModal({
  onCancel: () => modalApi.close(),
  onConfirm: async () => {
    modalApi.setState({ confirmLoading: true });
    try {
      const data = selectedRoleIds.value.map((roleId) => ({
        roleId,
        taskTemplateId: currentTask.value.taskTemplateId,
      }));
      await saveRolesByTaskTemplateId(currentTask.value.taskTemplateId, data);
      modalApi.close();
    } finally {
      modalApi.setState({ confirmLoading: false });
    }
  },
  title: '角色设置',
});

async function onOpenChange(isOpen: boolean) {
  if (isOpen) {
    const data = modalApi.getData();
    currentTask.value = data;
    loading.value = true;
    try {
      const [roleRes, assignedRes] = await Promise.all([
        roleList({ pageNum: 1, pageSize: 1000 }),
        listRoleTaskTemplateByTaskTemplateId(data.taskTemplateId),
      ]);
      roles.value = roleRes.rows;
      selectedRoleIds.value = assignedRes.map((item: any) =>
        String(item.roleId),
      );
    } finally {
      loading.value = false;
    }
  }
}

const columns = [
  { title: '角色名称', dataIndex: 'roleName' },
  { title: '权限字符', dataIndex: 'roleKey' },
];

function onSelectChange(keys: any[]) {
  selectedRoleIds.value = keys;
}
</script>

<template>
  <BasicModal @open-change="onOpenChange" class="w-[800px]">
    <div
      v-if="currentTask"
      class="mb-4 grid grid-cols-2 gap-4 rounded border bg-gray-50 p-4"
    >
      <div>
        <span class="font-bold">任务模板ID:</span>
        {{ currentTask.taskTemplateId }}
      </div>
      <div>
        <span class="font-bold">任务模板名称:</span>
        {{ currentTask.taskTemplateName }}
      </div>
    </div>
    <Table
      :columns="columns"
      :data-source="roles"
      :loading="loading"
      :row-selection="{
        selectedRowKeys: selectedRoleIds,
        onChange: onSelectChange,
      }"
      row-key="roleId"
      size="small"
      bordered
      :pagination="false"
      :scroll="{ y: 400 }"
    />
  </BasicModal>
</template>
