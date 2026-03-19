<script setup lang="ts">
import { nextTick, ref } from 'vue';

import { useVbenModal } from '@vben/common-ui';

import { message, Table } from 'ant-design-vue';

import {
  listRoleTaskTemplateByTaskTemplateId,
  saveRolesByTaskTemplateId,
} from '#/api/beehive/taskTemplate';
import { roleOptionSelect } from '#/api/system/role';

const roles = ref<any[]>([]);
const assignedRoleIds = ref<string[]>([]);
const selectedRoleIds = ref<string[]>([]);
const loading = ref(false);
const currentTask = ref<any>(null);

const [BasicModal, modalApi] = useVbenModal({
  onCancel: () => modalApi.close(),
  onConfirm: async () => {
    if (!currentTask.value?.taskTemplateId) {
      message.error('当前任务模板信息为空');
      return;
    }
    modalApi.setState({ confirmLoading: true });
    try {
      const data = selectedRoleIds.value.map((roleId) => ({
        roleId,
        taskTemplateId: currentTask.value.taskTemplateId,
      }));
      await saveRolesByTaskTemplateId(currentTask.value.taskTemplateId, data);
      message.success('角色资源权限设置成功');
      modalApi.close();
      resetState();
    } catch {
      message.error('角色资源权限设置失败');
    } finally {
      modalApi.setState({ confirmLoading: false });
    }
  },
  onOpenChange: async (isOpen: boolean) => {
    if (!isOpen) {
      resetState();
      return;
    }

    resetState();
    const data = modalApi.getData();
    currentTask.value = data;
    const taskName = data?.taskTemplateName || '';
    if (taskName) {
      modalApi.setState({ title: `角色设置 - ${taskName}` });
    }

    loading.value = true;
    try {
      const [roleRes, assignedRes] = await Promise.all([
        roleOptionSelect(),
        listRoleTaskTemplateByTaskTemplateId(data.taskTemplateId),
      ]);
      roles.value = roleRes ?? [];
      assignedRoleIds.value = assignedRes.map((item: any) =>
        String(item.roleId),
      );
      await nextTick();
      setTimeout(() => {
        syncRoleTableSelection();
      }, 100);
    } catch {
      message.error('加载角色资源权限失败');
    } finally {
      loading.value = false;
    }
  },
  title: '角色设置',
});

const columns = [
  { title: '角色名称', dataIndex: 'roleName' },
  { title: '权限字符', dataIndex: 'roleKey' },
];

function onSelectChange(keys: any[]) {
  selectedRoleIds.value = keys.map(String);
}

function syncRoleTableSelection() {
  if (roles.value.length === 0) {
    selectedRoleIds.value = [];
    return;
  }

  const assignedIdSet = new Set(assignedRoleIds.value);
  selectedRoleIds.value = roles.value
    .map((role) => String(role.roleId))
    .filter((roleId) => assignedIdSet.has(roleId));
}

function getRoleRowKey(role: any) {
  return String(role.roleId);
}

function resetState() {
  roles.value = [];
  assignedRoleIds.value = [];
  selectedRoleIds.value = [];
  currentTask.value = null;
}
</script>

<template>
  <BasicModal class="w-[800px]">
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
      :row-key="getRoleRowKey"
      size="small"
      bordered
      :pagination="false"
      :scroll="{ y: 400 }"
    />
  </BasicModal>
</template>
