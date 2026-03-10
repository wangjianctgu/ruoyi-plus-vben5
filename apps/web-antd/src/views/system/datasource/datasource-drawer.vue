<script setup lang="ts">
import { computed, ref } from 'vue';

import { useVbenDrawer } from '@vben/common-ui';
import { cloneDeep } from '@vben/utils';

import { Button, Col, message, Row } from 'ant-design-vue';

import { useVbenForm } from '#/adapter/form';
import {
  datasourceAdd,
  datasourceInfo,
  datasourceUpdate,
  testDatabaseConnection,
} from '#/api/system/datasource';
import {
  defaultFormValueGetter,
  useBeforeCloseDiff,
} from '#/utils/popup';

import { drawerSchema } from './data';

const emit = defineEmits<{ reload: [] }>();

const isUpdate = ref(false);
const testLoading = ref(false);
const title = computed(() => {
  return isUpdate.value ? '修改数据源' : '新增数据源';
});

const [BasicForm, formApi] = useVbenForm({
  commonConfig: {
    formItemClass: 'col-span-2',
    componentProps: {
      class: 'w-full',
    },
  },
  layout: 'vertical',
  schema: drawerSchema(),
  showDefaultActions: false,
  wrapperClass: 'grid-cols-2 gap-x-4',
});

const { onBeforeClose, markInitialized, resetInitialized } = useBeforeCloseDiff(
  {
    initializedGetter: defaultFormValueGetter(formApi),
    currentGetter: defaultFormValueGetter(formApi),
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

    const { id } = drawerApi.getData() as { id?: number | string };
    isUpdate.value = !!id;

    if (isUpdate.value && id) {
      const record = await datasourceInfo(id);
      // 清空密码字段
      const formData = { ...record, jdbcPassword: '' };
      await formApi.setValues(formData);
    } else {
      await formApi.resetForm();
    }
    await markInitialized();

    drawerApi.drawerLoading(false);
  },
});

async function handleTestConnection() {
  try {
    testLoading.value = true;
    const { valid } = await formApi.validate();
    if (!valid) {
      return;
    }
    const data = await formApi.getValues();
    const params = {
      dsType: data.dsType,
      nameOrUrl: data.nameOrUrl,
      driverName: data.driverName,
      jdbcUsername: data.jdbcUsername,
      jdbcPassword: data.jdbcPassword,
    };
    await testDatabaseConnection(params);
    message.success('测试通过');
  } catch (error) {
    console.error('测试连接失败', error);
  } finally {
    testLoading.value = false;
  }
}

async function handleConfirm() {
  try {
    drawerApi.lock(true);
    const { valid } = await formApi.validate();
    if (!valid) {
      return;
    }
    const data = cloneDeep(await formApi.getValues());
    await (isUpdate.value ? datasourceUpdate(data) : datasourceAdd(data));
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
  resetInitialized();
}
</script>

<template>
  <BasicDrawer :title="title" class="w-[800px]">
    <BasicForm>
      <template #row1="slotProps">
        <Row :gutter="16" class="w-full">
          <Col :span="12">
            <slotProps.VbenFormItem fieldName="ssId" />
          </Col>
          <Col :span="12">
            <slotProps.VbenFormItem fieldName="dsType" />
          </Col>
        </Row>
      </template>
      <template #row2="slotProps">
        <Row :gutter="16" class="w-full">
          <Col :span="12">
            <slotProps.VbenFormItem fieldName="validTable" />
          </Col>
          <Col :span="12">
            <slotProps.VbenFormItem fieldName="initialSize" />
          </Col>
        </Row>
      </template>
      <template #row3="slotProps">
        <Row :gutter="16" class="w-full">
          <Col :span="12">
            <slotProps.VbenFormItem fieldName="maxActive" />
          </Col>
          <Col :span="12">
            <slotProps.VbenFormItem fieldName="maxWait" />
          </Col>
        </Row>
      </template>
      <template #testButton>
        <div class="flex justify-end gap-2">
          <Button type="primary" :loading="testLoading" @click="handleTestConnection">
            测试连接
          </Button>
        </div>
      </template>
    </BasicForm>
  </BasicDrawer>
</template>