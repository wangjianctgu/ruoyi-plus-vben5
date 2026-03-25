<script setup lang="ts">
import { useVbenModal } from '@vben/common-ui';
import { Modal, message } from 'ant-design-vue';

import { useVbenForm } from '#/adapter/form';
import {
  quotaManagementGetFaceImgRaw,
  quotaManagementGetFaceStateRaw,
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
  title: '\u626b\u7801\u4eba\u8138\u8ba4\u8bc1',
  width: 800,
  async onOpenChange(isOpen) {
    if (!isOpen) {
      return null;
    }
    modalApi.modalLoading(true);
    const data = modalApi.getData() as Record<string, any>;
    await formApi.setValues({
      ...data,
      rzresult: '',
      ewm: '',
      ewmly: '',
      ewmBase64: '',
    });
    await handleRefresh(false);
    modalApi.modalLoading(false);
  },
});

function showReloginTip(content = '\u767b\u5f55\u5df2\u8fc7\u671f\uff0c\u8bf7\u5148\u91cd\u65b0\u767b\u5f55\u3002') {
  Modal.warning({
    title: '\u63d0\u793a',
    content,
  });
}

function getStateResultText(slzt?: string) {
  if (slzt === '2') {
    return {
      kind: 'success' as const,
      text: '\u5df2\u8ba4\u8bc1\uff0c\u8bf7\u524d\u5f80\u5f00\u7968\uff01',
    };
  }
  if (slzt === '3') {
    return {
      kind: 'expired' as const,
      text: '\u4e8c\u7ef4\u7801\u8fc7\u671f\uff0c\u7cfb\u7edf\u5c06\u81ea\u52a8\u5237\u65b0\u4e8c\u7ef4\u7801',
    };
  }
  return {
    kind: 'error' as const,
    text: '\u672a\u8ba4\u8bc1\u3001\u8ba4\u8bc1\u5931\u8d25\u6216\u8ba4\u8bc1\u8fc7\u671f\uff0c\u8bf7\u91cd\u65b0\u626b\u7801\u8ba4\u8bc1\uff01',
  };
}

function isReloginMsg(msg?: string) {
  if (!msg) return false;
  const normalized = msg.toLowerCase();
  return normalized.includes('login') || normalized.includes('sms code') || msg.includes('\u767b\u5f55') || msg.includes('\u9a8c\u8bc1\u7801');
}

async function handleRefresh(isManual = true) {
  try {
    const values = await formApi.getValues();
    const response = await quotaManagementGetFaceImgRaw({
      nsrsbh: values.nsrsbh,
      username: values.username,
    });

    if (response?.code !== 200) {
      message.error(response?.msg || '\u83b7\u53d6\u4e8c\u7ef4\u7801\u5931\u8d25');
      return;
    }

    if (isReloginMsg(response?.msg)) {
      message.error(response?.msg || '\u767b\u5f55\u5df2\u8fc7\u671f');
      showReloginTip();
      return;
    }

    await formApi.setValues({
      rzid: response?.data?.rzid || '',
      ewm: response?.data?.ewm || '',
      ewmly: response?.data?.ewmly || '',
      ewmBase64: response?.data?.ewmBase64 || '',
      rzresult: '',
    });

    message.success(
      isManual
        ? '\u4e8c\u7ef4\u7801\u5237\u65b0\u6210\u529f\uff0c\u8bf7\u91cd\u65b0\u626b\u7801\u4eba\u8138\u8ba4\u8bc1\uff01'
        : '\u8bf7\u626b\u7801\u8fdb\u884c\u4eba\u8138\u8ba4\u8bc1\uff01',
    );
    emit('reload');
  } catch (error) {
    console.error(error);
    message.error('\u83b7\u53d6\u4e8c\u7ef4\u7801\u5931\u8d25');
  }
}

async function handleGetFaceState() {
  try {
    const values = await formApi.getValues();
    const response = await quotaManagementGetFaceStateRaw({
      nsrsbh: values.nsrsbh,
      username: values.username,
      rzid: values.rzid,
    });

    if (response?.code !== 200) {
      message.error(response?.msg || '\u67e5\u8be2\u8ba4\u8bc1\u72b6\u6001\u5931\u8d25');
      return;
    }

    if (isReloginMsg(response?.msg)) {
      message.error(response?.msg || '\u767b\u5f55\u5df2\u8fc7\u671f');
      showReloginTip();
      return;
    }

    const result = getStateResultText(response?.data?.slzt);
    await formApi.setValues({
      rzresult: result.text,
    });

    if (result.kind === 'success') {
      message.success(result.text);
      Modal.info({
        title: '\u8ba4\u8bc1\u6210\u529f',
        content: `\u7528\u6237\u540d(${values.username})\u7684\u7eb3\u7a0e\u4eba\u8bc6\u522b\u53f7(${values.nsrsbh})\u5df2\u5b8c\u6210\u626b\u7801\u4eba\u8138\u8ba4\u8bc1\uff01`,
      });
      emit('reload');
      return;
    }

    if (result.kind === 'expired') {
      message.warning(result.text);
      await handleRefresh(false);
      return;
    }

    message.error(result.text);
  } catch (error) {
    console.error(error);
    message.error('\u67e5\u8be2\u8ba4\u8bc1\u72b6\u6001\u5931\u8d25');
  }
}
</script>

<template>
  <BasicModal :show-confirm="false" @cancel="modalApi.close()">
    <BasicForm>
      <template #ewmBase64="slotProps">
        <div class="flex w-full flex-col items-center justify-center">
          <img
            v-if="slotProps.model.ewmBase64"
            :src="slotProps.model.ewmBase64"
            :alt="'\u4e8c\u7ef4\u7801'"
            class="h-[200px] w-[200px]"
          />
          <div class="mt-4 flex gap-2">
            <a-button type="default" @click="handleRefresh(true)">
              {{ '\u5237\u65b0\u4e8c\u7ef4\u7801' }}
            </a-button>
            <a-button type="primary" @click="handleGetFaceState">
              {{ '\u67e5\u8be2\u8ba4\u8bc1\u72b6\u6001' }}
            </a-button>
          </div>
        </div>
      </template>
    </BasicForm>
  </BasicModal>
</template>
