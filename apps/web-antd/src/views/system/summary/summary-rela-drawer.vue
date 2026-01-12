<script setup lang="ts">
import type { SummaryRela } from '#/api/system/summaryRela/model';

import { computed, ref, watch } from 'vue';

import { useVbenDrawer } from '@vben/common-ui';
import { addFullName, cloneDeep } from '@vben/utils';

import { message } from 'ant-design-vue';

import { useVbenForm } from '#/adapter/form';
import {
  summaryRelaAdd,
  summaryRelaInfo,
  summaryRelaUpdate,
} from '#/api/system/summaryRela';
import { defaultFormValueGetter, useBeforeCloseDiff } from '#/utils/popup';

const emit = defineEmits<{ reload: [] }>();

const isUpdate = ref(false);
const isReadonly = ref(false);
const title = computed(() => {
  if (isReadonly.value) {
    return '查看汇总关系';
  }
  return isUpdate.value ? '修改汇总关系' : '添加汇总关系';
});

const deptOptions = ref<any[]>([]);
const subordinateDeptOptions = ref<any[]>([]);
const deptIdToNoMap = ref<Record<string, string>>({});
const deptNoToIdMap = ref<Record<string, string>>({});

const [BasicForm, formApi] = useVbenForm({
  commonConfig: {
    formItemClass: 'col-span-2',
    componentProps: {
      class: 'w-full',
    },
    labelWidth: 100,
  },
  schema: [
    {
      component: 'Input',
      componentProps: {
        disabled: true,
      },
      fieldName: 'summaryTypeId',
      label: '汇总类型编码',
    },
    {
      component: 'TreeSelect',
      componentProps: {
        allowClear: true,
        showSearch: true,
        treeNodeFilterProp: 'label',
      },
      fieldName: 'superiorInstId',
      label: '上级机构',
      rules: 'selectRequired',
    },
    {
      component: 'TreeSelect',
      componentProps: {
        allowClear: true,
        showSearch: true,
        treeNodeFilterProp: 'label',
      },
      fieldName: 'subordinateInstId',
      label: '下级机构',
      rules: 'selectRequired',
    },
    {
      component: 'RadioGroup',
      componentProps: {
        buttonStyle: 'solid',
        options: [
          { label: '是', value: 'Y' },
          { label: '否', value: 'N' },
        ],
        optionType: 'button',
      },
      defaultValue: 'Y',
      fieldName: 'calcFlag',
      label: '是否参与计算',
      rules: 'required',
    },
    {
      component: 'RadioGroup',
      componentProps: {
        buttonStyle: 'solid',
        options: [
          { label: '加法 (+)', value: '+' },
          { label: '减法 (-)', value: '-' },
        ],
        optionType: 'button',
      },
      defaultValue: '+',
      fieldName: 'operatorFlag',
      label: '上级计算关系',
      rules: 'required',
    },
  ],
  showDefaultActions: false,
  wrapperClass: 'grid-cols-2',
});

// 监听上级机构变化 - 使用深度监听
watch(
  () => formApi.form.values?.superiorInstId,
  (newVal: any, oldVal: any) => {
    if (newVal !== undefined && newVal !== oldVal) {
      updateSubordinateOptions(newVal, false);
    }
  },
  { deep: true },
);

function findNodeInTree(tree: any[], nodeId: any): any {
  for (const node of tree) {
    // 使用规范化后的id字段
    if (node.id === nodeId || node.deptId === nodeId) {
      return node;
    }
    if (node.children && node.children.length > 0) {
      const found = findNodeInTree(node.children, nodeId);
      if (found) {
        return found;
      }
    }
  }
  return null;
}

function updateSubordinateOptions(superiorInstId: any, isInitialLoad = false) {
  if (superiorInstId) {
    const superiorNode = findNodeInTree(deptOptions.value, superiorInstId);
    subordinateDeptOptions.value = superiorNode?.children || [];

    // 为subordinate选项添加fullName
    if (subordinateDeptOptions.value.length > 0) {
      addFullName(subordinateDeptOptions.value, 'label', ' / ');
    }

    // 更新下级机构选项
    formApi.updateSchema([
      {
        componentProps: {
          disabled: isReadonly.value || !superiorInstId,
          fieldNames: { label: 'label', value: 'id' },
          placeholder: superiorInstId ? '请选择下级机构' : '请先选择上级机构',
          treeData: subordinateDeptOptions.value,
          treeDefaultExpandAll: true,
          treeLine: { showLeafIcon: false },
          treeNodeLabelProp: 'fullName',
        },
        fieldName: 'subordinateInstId',
      },
    ]);
  } else {
    subordinateDeptOptions.value = [];
    formApi.updateSchema([
      {
        componentProps: {
          disabled: true,
          fieldNames: { label: 'label', value: 'id' },
          placeholder: '请先选择上级机构',
          treeData: [],
        },
        fieldName: 'subordinateInstId',
      },
    ]);
  }

  // 如果不是初始加载，清空下级机构选择
  if (!isInitialLoad) {
    formApi.setFieldValue('subordinateInstId', undefined);
  }
}

function setupDeptSelect(options: any[]) {
  deptOptions.value = options;
  // 为树形选择器添加 fullName
  addFullName(deptOptions.value, 'label', ' / ');

  // 更新上级机构选项，并添加onChange回调
  formApi.updateSchema([
    {
      componentProps: {
        disabled: isReadonly.value,
        fieldNames: { label: 'label', value: 'id' },
        treeData: deptOptions.value,
        treeDefaultExpandAll: true,
        treeLine: { showLeafIcon: false },
        treeNodeLabelProp: 'fullName',
        // 添加onChange回调来处理上级机构变化
        onChange: (value: any) => {
          if (value) {
            updateSubordinateOptions(value, false);
          }
        },
      },
      fieldName: 'superiorInstId',
    },
  ]);
}

function normalizeTreeData(data: any[]): any[] {
  return data.map((item) => ({
    ...item,
    id: item.deptId,
    label: `[${item.deptNo}] ${item.deptName}`,
    children: item.children ? normalizeTreeData(item.children) : undefined,
  }));
}

const { markInitialized, onBeforeClose, resetInitialized } = useBeforeCloseDiff(
  {
    currentGetter: defaultFormValueGetter(formApi),
    initializedGetter: defaultFormValueGetter(formApi),
  },
);

const [BasicDrawer, drawerApi] = useVbenDrawer({
  onBeforeClose,
  onClosed: handleClosed,
  onConfirm: handleConfirm,
  async onOpenChange(isOpen) {
    if (!isOpen) {
      return null;
    }
    drawerApi.drawerLoading(true);

    const data = drawerApi.getData() as {
      deptIdToNoMap: Record<string, string>;
      deptNoToIdMap: Record<string, string>;
      deptOptions: any[];
      readonly?: boolean;
      subordinateInstId?: string;
      summaryTypeId: string;
      superiorInstId?: string;
    };

    isReadonly.value = data.readonly || false;
    isUpdate.value = !!(data.superiorInstId && data.subordinateInstId);

    // 保存映射关系
    deptIdToNoMap.value = data.deptIdToNoMap || {};
    deptNoToIdMap.value = data.deptNoToIdMap || {};

    // 规范化部门树数据
    const normalizedDeptOptions = normalizeTreeData(data.deptOptions || []);
    setupDeptSelect(normalizedDeptOptions);

    // 设置只读状态
    if (isReadonly.value) {
      formApi.updateSchema([
        {
          componentProps: { disabled: true },
          fieldName: 'calcFlag',
        },
        {
          componentProps: { disabled: true },
          fieldName: 'operatorFlag',
        },
      ]);
    } else {
      formApi.updateSchema([
        {
          componentProps: { disabled: false },
          fieldName: 'calcFlag',
        },
        {
          componentProps: { disabled: false },
          fieldName: 'operatorFlag',
        },
      ]);
    }

    // 如果是编辑或查看模式，加载数据
    if (
      isUpdate.value &&
      data.summaryTypeId &&
      data.superiorInstId &&
      data.subordinateInstId
    ) {
      try {
        const record = await summaryRelaInfo(
          data.summaryTypeId,
          data.superiorInstId,
          data.subordinateInstId,
        );

        // 将 deptNo 转换为 deptId 用于树形选择器
        const formData = {
          ...record,
          superiorInstId: deptNoToIdMap.value[record.superiorInstId],
          subordinateInstId: deptNoToIdMap.value[record.subordinateInstId],
        };

        await formApi.setValues(formData);
        // 更新下级机构选项（初始加载）
        updateSubordinateOptions(formData.superiorInstId, true);
      } catch (error) {
        console.error('获取汇总关系信息失败:', error);
        message.error('获取汇总关系信息失败');
      }
    } else {
      // 新增模式
      await formApi.setValues({
        summaryTypeId: data.summaryTypeId,
        superiorInstId: data.superiorInstId
          ? deptNoToIdMap.value[data.superiorInstId] || data.superiorInstId
          : undefined,
        subordinateInstId: undefined,
        calcFlag: 'Y',
        operatorFlag: '+',
      });

      // 如果有预设的上级机构，更新下级机构选项
      if (data.superiorInstId) {
        const superiorInstId =
          deptNoToIdMap.value[data.superiorInstId] || data.superiorInstId;
        updateSubordinateOptions(superiorInstId, true);
      }
    }

    await markInitialized();
    drawerApi.drawerLoading(false);
  },
});

async function handleConfirm() {
  if (isReadonly.value) {
    drawerApi.close();
    return;
  }

  try {
    drawerApi.lock(true);
    const { valid } = await formApi.validate();
    if (!valid) {
      return;
    }

    const formData = cloneDeep(await formApi.getValues()) as SummaryRela;

    // 检查上级机构和下级机构是否相同
    if (formData.superiorInstId === formData.subordinateInstId) {
      message.warning('上级机构和下级机构不能相同');
      return;
    }

    // 将 deptId 转换为 deptNo 提交
    const submitData = {
      ...formData,
      superiorInstId: deptIdToNoMap.value[formData.superiorInstId],
      subordinateInstId: deptIdToNoMap.value[formData.subordinateInstId],
    };

    await (isUpdate.value
      ? summaryRelaUpdate(submitData)
      : summaryRelaAdd(submitData));
    message.success(isUpdate.value ? '修改成功' : '新增成功');
    resetInitialized();
    emit('reload');
    drawerApi.close();
  } catch (error) {
    console.error('提交失败:', error);
  } finally {
    drawerApi.lock(false);
  }
}

async function handleClosed() {
  await formApi.resetForm();
  resetInitialized();
  subordinateDeptOptions.value = [];
}
</script>

<template>
  <BasicDrawer :title="title" class="w-[600px]">
    <BasicForm />
  </BasicDrawer>
</template>
