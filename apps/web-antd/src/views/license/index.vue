<script setup lang="ts">
import dayjs from 'dayjs';

import { reactive, ref } from 'vue';

import { Page } from '@vben/common-ui';

import {
  Button,
  Card,
  Col,
  DatePicker,
  Form,
  FormItem,
  Input,
  InputNumber,
  Row,
  message,
} from 'ant-design-vue';
import type { FormInstance } from 'ant-design-vue';
import type { Rule } from 'ant-design-vue/es/form';

import {
  generateLicense,
  getOsInfo,
  type LicenseCheckModel,
  type LicenseCreatorParam,
} from '#/api/license';

interface FormState {
  consumerAmount: number;
  consumerType: string;
  description: string;
  expiryTime: string;
  issuedTime: string;
  keyPass: string;
  licensePath: string;
  modelJSON: string;
  privateAlias: string;
  privateKeysStorePath: string;
  storePass: string;
  subject: string;
}

const formRef = ref<FormInstance>();
const loading = ref(false);

const formState = reactive<FormState>({
  consumerAmount: 1,
  consumerType: 'User',
  description: 'CJ-VatMs License Certificate',
  expiryTime: dayjs().add(1, 'year').format('YYYY-MM-DD HH:mm:ss'),
  issuedTime: dayjs().format('YYYY-MM-DD HH:mm:ss'),
  keyPass: 'private_password1234567890',
  licensePath: 'E:/work/shanghaihuajie/cert/license.lic',
  modelJSON: JSON.stringify(
    {
      cpuSerial: '',
      ipAddress: [''],
      macAddress: [''],
      mainBoardSerial: '',
    },
    null,
    2,
  ),
  privateAlias: 'privateKeys',
  privateKeysStorePath: 'E:/work/shanghaihuajie/cert/privateKeys.keystore',
  storePass: 'public_password9876543210',
  subject: 'ChinaJesLicenseCert',
});

const rules: Record<string, Rule[]> = {
  subject: [{ required: true, message: '请输入项目名称', trigger: 'blur' }],
  privateAlias: [
    { required: true, message: '请输入密钥别名', trigger: 'blur' },
  ],
  keyPass: [{ required: true, message: '请输入私钥密码', trigger: 'blur' }],
  storePass: [{ required: true, message: '请输入公钥密码', trigger: 'blur' }],
  licensePath: [{ required: true, message: '请输入证书生成路径', trigger: 'blur' }],
  privateKeysStorePath: [
    {
      required: true,
      message: '请输入密钥库存储路径',
      trigger: 'blur',
    },
  ],
  issuedTime: [
    { required: true, message: '请选择证书生效时间', trigger: 'change' },
  ],
  expiryTime: [
    { required: true, message: '请选择证书失效时间', trigger: 'change' },
  ],
  consumerType: [
    { required: true, message: '请输入用户类型', trigger: 'blur' },
  ],
  modelJSON: [
    { required: true, message: '请输入系统硬件信息', trigger: 'blur' },
  ],
};

async function loadHardwareInfo() {
  loading.value = true;
  try {
    const data = await getOsInfo();
    formState.modelJSON = JSON.stringify(data, null, 2);
    message.success('系统硬件信息加载成功');
  } catch {
    message.error('系统硬件信息加载失败');
  } finally {
    loading.value = false;
  }
}

async function handleSubmit() {
  await formRef.value?.validate();
  let model: LicenseCheckModel;
  try {
    model = JSON.parse(formState.modelJSON);
  } catch {
    message.error('系统硬件信息 JSON 格式不正确');
    return;
  }

  const payload: LicenseCreatorParam = {
    consumerAmount: formState.consumerAmount,
    consumerType: formState.consumerType,
    description: formState.description,
    expiryTime: formState.expiryTime,
    issuedTime: formState.issuedTime,
    keyPass: formState.keyPass,
    licenseCheckModel: model,
    licensePath: formState.licensePath,
    privateAlias: formState.privateAlias,
    privateKeysStorePath: formState.privateKeysStorePath,
    storePass: formState.storePass,
    subject: formState.subject,
  };
  await generateLicense(payload);
}

void loadHardwareInfo();
</script>

<template>
  <Page :auto-content-height="true">
    <Card :loading="loading" title="License 证书生成">
      <Form ref="formRef" :model="formState" :rules="rules" layout="vertical">
        <Row :gutter="16">
          <Col :span="12">
            <FormItem label="项目名称" name="subject">
              <Input v-model:value="formState.subject" />
            </FormItem>
          </Col>
          <Col :span="12">
            <FormItem label="密钥别名" name="privateAlias">
              <Input v-model:value="formState.privateAlias" />
            </FormItem>
          </Col>
          <Col :span="12">
            <FormItem label="私钥密码" name="keyPass">
              <Input v-model:value="formState.keyPass" />
            </FormItem>
          </Col>
          <Col :span="12">
            <FormItem label="公钥密码" name="storePass">
              <Input v-model:value="formState.storePass" />
            </FormItem>
          </Col>
          <Col :span="12">
            <FormItem label="证书生成路径" name="licensePath">
              <Input v-model:value="formState.licensePath" />
            </FormItem>
          </Col>
          <Col :span="12">
            <FormItem label="密钥库存储路径" name="privateKeysStorePath">
              <Input v-model:value="formState.privateKeysStorePath" />
            </FormItem>
          </Col>
          <Col :span="12">
            <FormItem label="证书生效时间" name="issuedTime">
              <DatePicker
                v-model:value="formState.issuedTime"
                class="w-full"
                show-time
                value-format="YYYY-MM-DD HH:mm:ss"
              />
            </FormItem>
          </Col>
          <Col :span="12">
            <FormItem label="证书失效时间" name="expiryTime">
              <DatePicker
                v-model:value="formState.expiryTime"
                class="w-full"
                show-time
                value-format="YYYY-MM-DD HH:mm:ss"
              />
            </FormItem>
          </Col>
          <Col :span="12">
            <FormItem label="用户类型" name="consumerType">
              <Input v-model:value="formState.consumerType" />
            </FormItem>
          </Col>
          <Col :span="12">
            <FormItem label="用户数量" name="consumerAmount">
              <InputNumber
                v-model:value="formState.consumerAmount"
                :min="1"
                class="w-full"
              />
            </FormItem>
          </Col>
          <Col :span="24">
            <FormItem label="描述信息" name="description">
              <Input v-model:value="formState.description" />
            </FormItem>
          </Col>
          <Col :span="24">
            <FormItem label="系统硬件信息" name="modelJSON">
              <Input.TextArea v-model:value="formState.modelJSON" :rows="8" />
            </FormItem>
          </Col>
        </Row>
        <div class="flex gap-2">
          <Button type="primary" @click="handleSubmit">生成 License 证书</Button>
          <Button @click="loadHardwareInfo">读取系统硬件信息</Button>
        </div>
      </Form>
    </Card>
  </Page>
</template>
