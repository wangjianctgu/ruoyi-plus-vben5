<script setup lang="ts">
import type { SubSystem, SummaryType } from '#/api/system/summaryType/model';

import { computed, ref } from 'vue';

import { useVbenDrawer } from '@vben/common-ui';
import { cloneDeep } from '@vben/utils';

import { message } from 'ant-design-vue';

import { useVbenForm } from '#/adapter/form';
import {
  listSubSystem,
  summaryTypeAdd,
  summaryTypeInfo,
  summaryTypeUpdate,
} from '#/api/system/summaryType';
import { defaultFormValueGetter, useBeforeCloseDiff } from '#/utils/popup';

const emit = defineEmits<{ reload: [] }>();

const isUpdate = ref(false);
const title = computed(() => {
  return isUpdate.value ? '修改汇总类型' : '添加汇总类型';
});

const subSystemOptions = ref<SubSystem[]>([]);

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
      fieldName: 'summaryTypeId',
      label: '汇总类型编码',
      rules: 'required',
    },
    {
      component: 'Input',
      fieldName: 'summaryTypeName',
      label: '汇总类型名称',
      rules: 'required',
    },
    {
      component: 'Select',
      componentProps: {
        allowClear: true,
        showSearch: true,
        filterOption: (input: string, option: any) => {
          return (
            option.label?.toLowerCase().includes(input.toLowerCase()) ?? false
          );
        },
      },
      fieldName: 'ssId',
      label: '子系统',
      rules: 'selectRequired',
    },
  ],
  showDefaultActions: false,
  wrapperClass: 'grid-cols-2',
});

async function setupSubSystemSelect() {
  try {
    subSystemOptions.value = await listSubSystem();
    formApi.updateSchema([
      {
        componentProps: {
          options: subSystemOptions.value.map((item) => ({
            label: item.ssName,
            value: item.ssId,
          })),
        },
        fieldName: 'ssId',
      },
    ]);
  } catch (error) {
    console.error('获取子系统列表失败:', error);
  }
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
    const { summaryTypeId } = drawerApi.getData() as {
      summaryTypeId?: string;
    };
    isUpdate.value = !!summaryTypeId;

    // 初始化子系统选项
    await setupSubSystemSelect();

    // 如果是编辑模式，加载数据
    if (isUpdate.value && summaryTypeId) {
      try {
        const record = await summaryTypeInfo(summaryTypeId);
        await formApi.setValues(record);
        // 编辑模式下，汇总类型编码不可修改
        formApi.updateSchema([
          {
            componentProps: {
              disabled: true,
            },
            fieldName: 'summaryTypeId',
          },
        ]);
      } catch (error) {
        console.error('获取汇总类型信息失败:', error);
        message.error('获取汇总类型信息失败');
      }
    } else {
      // 新增模式下，汇总类型编码可修改
      formApi.updateSchema([
        {
          componentProps: {
            disabled: false,
          },
          fieldName: 'summaryTypeId',
        },
      ]);
    }

    await markInitialized();
    drawerApi.drawerLoading(false);
  },
});

async function handleConfirm() {
  try {
    drawerApi.lock(true);
    const { valid } = await formApi.validate();
    if (!valid) {
      return;
    }
    const data = cloneDeep(await formApi.getValues()) as SummaryType;
    await (isUpdate.value ? summaryTypeUpdate(data) : summaryTypeAdd(data));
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
}
</script>

<template>
  <BasicDrawer :title="title" class="w-[600px]">
    <BasicForm />
  </BasicDrawer>
</template>
