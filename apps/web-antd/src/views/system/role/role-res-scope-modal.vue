<script setup lang="ts">
import { ref, watch } from 'vue';
import { useVbenModal } from '@vben/common-ui';

// 定义资源类型
interface ResourceType {
  id: number;
  label: string;
  icon: string;
  hasPermi: string[];
}

// 资源类型列表
const resourceTypes = ref<ResourceType[]>([
  { id: 0, label: '定时任务', icon: 'clock-circle', hasPermi: ['system:role:task'] },
  { id: 1, label: '定时流程', icon: 'api', hasPermi: ['system:role:job'] },
  { id: 2, label: '报表', icon: 'file-text', hasPermi: ['system:role:report'] },
  { id: 3, label: '报表任务模板', icon: 'file', hasPermi: ['system:role:taskTemplate'] },
]);

const [BasicModal, modalApi] = useVbenModal({
  onConfirm: handleConfirm,
  onCancel: handleCancel,
  destroyOnClose: true,
});

// 当前选中的资源类型
const selectedResourceId = ref<number>(0);

// 角色信息
const roleInfo = ref({
  roleId: 0,
  roleName: '',
  roleKey: '',
});

// 监听模态框打开
watch(
  () => modalApi.state.data,
  (data) => {
    if (data) {
      roleInfo.value = {
        roleId: data.id,
        roleName: data.roleName || '',
        roleKey: data.roleKey || '',
      };
      // 加载资源权限数据
      loadResourcePermissions();
    }
  },
);

// 加载资源权限数据
function loadResourcePermissions() {
  // TODO: 根据角色ID加载已分配的资源权限
  console.log('加载角色资源权限:', roleInfo.value.roleId);
}

// 选择资源类型
function selectResource(id: number) {
  selectedResourceId.value = id;
}

// 处理确认
function handleConfirm() {
  // TODO: 保存资源权限
  modalApi.close();
}

// 处理取消
function handleCancel() {
  modalApi.close();
}
</script>

<template>
  <BasicModal class="w-[900px]" title="资源权限">
    <div class="space-y-4">
      <!-- 角色信息 -->
      <div class="flex gap-4">
        <div class="flex-1">
          <label class="block text-sm font-medium text-gray-700 mb-1">角色名称</label>
          <a-input v-model:value="roleInfo.roleName" disabled />
        </div>
        <div class="flex-1">
          <label class="block text-sm font-medium text-gray-700 mb-1">权限字符</label>
          <a-input v-model:value="roleInfo.roleKey" disabled />
        </div>
      </div>

      <!-- 资源类型选择 -->
      <div>
        <label class="block text-sm font-medium text-gray-700 mb-2">资源权限</label>
        <a-button-group>
          <a-button
            v-for="resource in resourceTypes"
            :key="resource.id"
            :type="selectedResourceId === resource.id ? 'primary' : 'default'"
            @click="selectResource(resource.id)"
            v-access:code="resource.hasPermi"
          >
            <template #icon>
              <component :is="resource.icon" />
            </template>
            {{ resource.label }}
          </a-button>
        </a-button-group>
      </div>

      <!-- 资源列表区域 -->
      <div class="min-h-[400px] border rounded-lg p-4">
        <!-- 定时任务 -->
        <div v-if="selectedResourceId === 0">
          <div class="text-center text-gray-500 py-8">
            定时任务资源权限列表
          </div>
        </div>

        <!-- 定时流程 -->
        <div v-else-if="selectedResourceId === 1">
          <div class="text-center text-gray-500 py-8">
            定时流程资源权限列表
          </div>
        </div>

        <!-- 报表 -->
        <div v-else-if="selectedResourceId === 2">
          <div class="text-center text-gray-500 py-8">
            报表资源权限列表
          </div>
        </div>

        <!-- 报表任务模板 -->
        <div v-else-if="selectedResourceId === 3">
          <div class="text-center text-gray-500 py-8">
            报表任务模板资源权限列表
          </div>
        </div>
      </div>
    </div>
  </BasicModal>
</template>