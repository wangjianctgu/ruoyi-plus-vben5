<script setup lang="ts">
import { computed, ref } from 'vue';

import { useVbenDrawer } from '@vben/common-ui';
import { cloneDeep } from '@vben/utils';

import { useVbenForm } from '#/adapter/form';
import {
  addReportUser,
  getReportUser,
  updateReportUser,
} from '#/api/beehive/reportUser';
import { defaultFormValueGetter, useBeforeCloseDiff } from '#/utils/popup';

import {
  drawerSchema,
  getLpInstOptions,
  getReportOptions,
  loadInstOptionsByDeptId,
} from './data';

const emit = defineEmits<{ reload: [] }>();

const isUpdate = ref(false);
const title = computed(() => {
  return isUpdate.value ? '修改填报人管理' : '添加填报人管理';
});

// 缓存当前加载的机构选项，用于 onChange 时查找名称
let currentInstOptions: any[] = [];

const [BasicForm, formApi] = useVbenForm({
  commonConfig: {
    formItemClass: 'col-span-2',
    componentProps: {
      class: 'w-full',
    },
    labelWidth: 100,
  },
  schema: drawerSchema(),
  showDefaultActions: false,
  wrapperClass: 'grid-cols-2',
});

const { onBeforeClose, markInitialized, resetInitialized } = useBeforeCloseDiff(
  {
    initializedGetter: defaultFormValueGetter(formApi),
    currentGetter: defaultFormValueGetter(formApi),
  },
);

/**
 * 根据 legalInstNo 加载对应的下级机构列表
 */
async function loadAndSetInstOptions(legalInstNo: string) {
  const lpInstOptions = await getLpInstOptions();
  const lpInst = lpInstOptions.find((item: any) => item.value === legalInstNo);
  if (lpInst?.deptId) {
    try {
      const instOptions = await loadInstOptionsByDeptId(lpInst.deptId);
      currentInstOptions = instOptions;
      formApi.updateSchema([
        {
          fieldName: 'instNo',
          componentProps: {
            options: instOptions,
            placeholder: '请选择机构',
          },
        },
      ]);
      return instOptions;
    } catch (error) {
      console.error('加载机构列表失败', error);
    }
  }
  return [];
}

/**
 * 法人机构选择变更 → 自动填充法人机构名称 + 加载机构列表
 */
async function handleLegalInstChange(value: string) {
  // 自动填充法人机构名称
  const lpInstOptions = await getLpInstOptions();
  const selected = lpInstOptions.find((item: any) => item.value === value);

  // 清空下级机构和旧名称
  await formApi.setValues({
    legalInstName: selected?.deptName || '',
    instNo: undefined,
    instName: '',
  });

  if (value) {
    await loadAndSetInstOptions(value);
  } else {
    currentInstOptions = [];
    formApi.updateSchema([
      {
        fieldName: 'instNo',
        componentProps: {
          options: [],
          placeholder: '请先选择法人机构',
        },
      },
    ]);
  }
}

/**
 * 机构选择变更 → 自动填充机构名称
 */
async function handleInstChange(value: string) {
  const selected = currentInstOptions.find(
    (item: any) => item.value === value,
  );
  if (selected) {
    await formApi.setValues({ instName: selected.deptName });
  }
}

/**
 * 报表选择变更 → 自动填充报表名称
 */
async function handleReportChange(value: string) {
  const reportOptions = await getReportOptions();
  const selected = reportOptions.find((item: any) => item.value === value);
  if (selected) {
    await formApi.setValues({ reportName: selected.reportName });
  }
}

const [BasicDrawer, drawerApi] = useVbenDrawer({
  onBeforeClose,
  onClosed: handleClosed,
  onConfirm: handleConfirm,
  async onOpenChange(isOpen) {
    if (!isOpen) {
      return null;
    }
    drawerApi.drawerLoading(true);
    const { id } = drawerApi.getData() as { id?: number | string };
    isUpdate.value = !!id;

    // 绑定联动事件（每次打开时设置，确保引用正确）
    formApi.updateSchema([
      {
        fieldName: 'legalInstNo',
        componentProps: {
          onChange: handleLegalInstChange,
        },
      },
      {
        fieldName: 'instNo',
        componentProps: {
          onChange: handleInstChange,
        },
      },
      {
        fieldName: 'reportNo',
        componentProps: {
          onChange: handleReportChange,
        },
      },
    ]);

    if (isUpdate.value && id) {
      const record = await getReportUser(id);

      // 编辑模式下，先加载对应法人机构的机构列表，再设置值
      if (record.legalInstNo) {
        await loadAndSetInstOptions(record.legalInstNo);
      }

      await formApi.setValues(record);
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
    const data = cloneDeep(await formApi.getValues());
    await (isUpdate.value ? updateReportUser(data) : addReportUser(data));
    resetInitialized();
    emit('reload');
    drawerApi.close();
  } catch (error) {
    console.error(error);
  } finally {
    drawerApi.lock(false);
  }
}

async function handleClosed() {
  await formApi.resetForm();
  currentInstOptions = [];
  // 重置机构下拉选项
  formApi.updateSchema([
    {
      fieldName: 'instNo',
      componentProps: {
        options: [],
        placeholder: '请先选择法人机构',
      },
    },
  ]);
  resetInitialized();
}
</script>

<template>
  <BasicDrawer :title="title" class="w-[800px]">
    <BasicForm />
  </BasicDrawer>
</template>
