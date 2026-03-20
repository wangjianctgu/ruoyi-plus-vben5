<script setup lang="ts">
import { ref, h } from 'vue';

import { useVbenModal } from '@vben/common-ui';
import { message } from 'ant-design-vue';

import { useVbenForm } from '#/adapter/form';
import {
  quotaManagementGetFaceImg,
  quotaManagementGetFaceState,
} from '#/api/output/quotaManagement';

import { faceAuthSchema } from './data';

const emit = defineEmits<{ reload: [] }>();

const [BasicForm, formApi] = useVbenForm({
  commonConfig: {
    labelWidth: 120,
  },
  schema: faceAuthSchema(),
  showDefaultActions: false,
  wrapperClass: 'grid-cols-1 md:grid-cols-2',
});

const [BasicModal, modalApi] = useVbenModal({
  fullscreenButton: false,
  title: '扫码人脸认证',
  width: 800,
  async onOpenChange(isOpen) {
    if (!isOpen) {
      return null;
    }
    modalApi.modalLoading(true);

    const data = modalApi.getData() as any;
    await formApi.setValues(data);

    // 获取人脸二维码
    try {
      await quotaManagementGetFaceImg(data);
    } catch (error) {
      console.error(error);
    }

    modalApi.modalLoading(false);
  },
});

async function handleGetFaceState() {
  try {
    const formValues = await formApi.getValues();
    await quotaManagementGetFaceState({
      nsrsbh: formValues.nsrsbh,
      username: formValues.username,
      rzid: formValues.rzid,
    });
    message.success('认证状态查询成功');
  } catch (error) {
    console.error(error);
  }
}
</script>

<template>
  <BasicModal :show-confirm="false" @cancel="modalApi.close()">
    <BasicForm>
      <template #ewmBase64="slotProps">
        <div class="flex flex-col items-center justify-center w-full">
          <img
            v-if="slotProps.model.ewmBase64"
            :src="slotProps.model.ewmBase64"
            alt="二维码"
            class="w-[200px] h-[200px]"
          />
          <a-button type="primary" class="mt-4" @click="handleGetFaceState">
            点击查询认证状态
          </a-button>
        </div>
      </template>
    </BasicForm>
  </BasicModal>
</template>