<script setup lang="ts">
import type { VbenFormProps } from '@vben/common-ui';

import type { VxeGridProps } from '#/adapter/vxe-table';
import type { Role } from '#/api/system/role/model';
import type { User } from '#/api/system/user/model';

import { ref } from 'vue';
import { useRoute } from 'vue-router';

import { Page } from '@vben/common-ui';

import { useVbenVxeGrid } from '#/adapter/vxe-table';
import { roleList } from '#/api/system/role';
import {
  findUserInfo,
  getUserAuthRole,
  userAuthRoleUpdate,
} from '#/api/system/user';

import { columns, querySchema } from './data';

const route = useRoute();
const userId = route.params.userId as string;

// 当前用户信息
const currentUser = ref<null | User>(null);

// 获取当前用户信息
async function loadUserInfo() {
  try {
    const userInfo = await findUserInfo(userId);
    currentUser.value = userInfo.user;
  } catch (error) {
    console.error('获取用户信息失败:', error);
  }
}

// 页面加载时获取用户信息
loadUserInfo();

const formOptions: VbenFormProps = {
  commonConfig: {
    labelWidth: 80,
    componentProps: {
      allowClear: true,
    },
  },
  schema: querySchema(),
  wrapperClass: 'grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4',
};

const gridOptions: VxeGridProps = {
  checkboxConfig: {
    // 高亮
    highlight: true,
    // 翻页时保留选中状态
    reserve: true,
    // 点击行选中
    trigger: 'row',
    // 禁用超级管理员角色的选中
    checkMethod: ({ row }) => {
      return !row.superAdmin;
    },
  },
  columns,
  height: 'auto',
  keepSource: true,
  pagerConfig: {},
  proxyConfig: {
    ajax: {
      query: async ({ page }, formValues = {}) => {
        // 动态获取当前路由的 userId
        const currentUserId = route.params.userId as string;

        console.log('查询角色列表，当前 userId:', currentUserId);

        // 查询所有角色列表
        return await roleList({
          pageNum: page.currentPage,
          pageSize: page.pageSize,
          ...formValues,
        });
      },
      querySuccess: async () => {
        // 动态获取当前路由的 userId
        const currentUserId = route.params.userId as string;

        console.log('设置选中状态，当前 userId:', currentUserId);

        // 查询该用户的所有角色（包含已分配和未分配的）
        const authRoles = await getUserAuthRole(currentUserId);

        console.log('用户userId的对象:', authRoles);

        // 从 authRoles.roles 中提取角色列表
        const rolesArray = authRoles.roles || [];

        console.log('用户的所有角色:', rolesArray);

        // 根据 role.flag 判断是否已分配，flag=true 表示已分配
        const authRoleIds = new Set(
          rolesArray
            .filter((role: Role) => role.flag === true)
            .map((role: Role) => role.roleId),
        );

        console.log('已分配的角色ID集合:', authRoleIds);

        // 清除所有选中状态
        tableApi.grid.clearCheckboxRow();

        // 设置已分配的角色为选中状态
        const tableData = tableApi.grid.getData();
        console.log('表格数据:', tableData);

        if (tableData && tableData.length > 0) {
          tableData.forEach((row: Role) => {
            if (authRoleIds.has(row.roleId)) {
              console.log(`勾选角色: ${row.roleName} (ID: ${row.roleId})`);
              tableApi.grid.setCheckboxRow(row, true);
            }
          });
        }
      },
    },
  },
  rowConfig: {
    keyField: 'roleId',
  },
  id: 'system-user-assign-index',
};

const [BasicTable, tableApi] = useVbenVxeGrid({
  formOptions,
  gridOptions,
});

/**
 * 保存用户角色分配
 */
async function handleSave() {
  // 动态获取当前路由的 userId
  const currentUserId = route.params.userId as string;

  // 获取所有勾选的角色
  const records = tableApi.grid.getCheckboxRecords();
  const roleIds = records.map((item: Role) => item.roleId);

  // 调用 API 保存用户角色分配
  // 后端接口接收 Long userId 和 Long[] roleIds
  await userAuthRoleUpdate(currentUserId, roleIds);

  // 刷新页面数据
  await tableApi.query();
}
</script>
<template>
  <Page :auto-content-height="true">
    <BasicTable
      :table-title="
        currentUser
          ? `分配角色列表 [用户名:${currentUser.userName} 昵称:${currentUser.nickName} 用户ID:${currentUser.userId}]`
          : '分配角色列表'
      "
    >
      <template #toolbar-tools>
        <a-button
          type="primary"
          v-access:code="['system:user:edit']"
          @click="handleSave"
        >
          分配角色
        </a-button>
      </template>
    </BasicTable>
  </Page>
</template>
