<script setup lang="ts">
import { ref, watch, computed } from 'vue';
import { Drawer, Form, FormItem, Input, InputNumber, Select, DatePicker, Button, Row, Col, Divider, message } from 'ant-design-vue';
import type { TransInfo } from '#/api/output/transInfo/model';
import { transInfoDetail, transInfoUpdate } from '#/api/output/transInfo';
import { getDictOptions } from '#/utils/dict';
import { DictEnum } from '@vben/constants';

interface Props {
  id?: string;
  bulkMode?: boolean;
  ids?: string[];
}

const props = defineProps<Props>();
const emit = defineEmits(['reload', 'openSelectCustomer']);

const visible = ref(false);
const loading = ref(false);
const title = computed(() => props.bulkMode ? '批量修改客户信息' : '修改交易流水信息');

const formRef = ref();
const form = ref<Partial<TransInfo>>({
  fkzh: '',
  fkmc: '',
  gmfmc: '',
  gmfnsrsbh: '',
  gmfdzdh: '',
  gmfyhzh: '',
  gmfkhh: '',
  gmfxz: '',
  gmfsj: '',
  khlx: '',
  gmfsfzhm: '',
  gmfemail: '',
  collectionMethod: '',
});

watch(() => props.id, async (newId) => {
  if (newId && !props.bulkMode) {
    await loadDetail(newId);
  }
});

async function loadDetail(id: string) {
  loading.value = true;
  try {
    const res = await transInfoDetail(id);
    form.value = res;
  } catch (error) {
    message.error('加载数据失败');
  } finally {
    loading.value = false;
  }
}

function open() {
  visible.value = true;
  if (props.bulkMode) {
    formRef.value?.resetFields();
  }
}

function close() {
  visible.value = false;
  formRef.value?.resetFields();
}

async function handleSubmit() {
  try {
    await formRef.value.validate();
    loading.value = true;
    if (props.bulkMode && props.ids) {
      // 批量修改模式 - 更新客户信息字段
      for (const id of props.ids) {
        await transInfoUpdate({
          jylsh: id,
          ...form.value,
        });
      }
      message.success('批量修改成功');
    } else {
      // 单个修改模式
      await transInfoUpdate(form.value);
      message.success('修改成功');
    }
    emit('reload');
    close();
  } catch (error) {
    if (error !== false) {
      message.error('操作失败');
    }
  } finally {
    loading.value = false;
  }
}

function handleCancel() {
  close();
}

defineExpose({
  open,
  close,
  form,
});
</script>

<template>
  <Drawer
    v-model:open="visible"
    :title="title"
    width="800px"
    :footer-style="{ textAlign: 'right' }"
  >
    <Form
      ref="formRef"
      :model="form"
      :label-col="{ span: 6 }"
      :wrapper-col="{ span: 16 }"
    >
      <Row>
        <Col :span="12">
          <FormItem label="购方名称" name="gmfmc">
            <Input v-model:value="form.gmfmc" />
          </FormItem>
        </Col>
        <Col :span="12">
          <FormItem label="购方识别号" name="gmfnsrsbh">
            <Input v-model:value="form.gmfnsrsbh" />
          </FormItem>
        </Col>
      </Row>
      <Row>
        <Col :span="12">
          <FormItem label="购方地址电话" name="gmfdzdh">
            <Input v-model:value="form.gmfdzdh" />
          </FormItem>
        </Col>
        <Col :span="12">
          <FormItem label="购方银行账号" name="gmfyhzh">
            <Input v-model:value="form.gmfyhzh" />
          </FormItem>
        </Col>
      </Row>
      <Row>
        <Col :span="12">
          <FormItem label="购方开户行" name="gmfkhh">
            <Input v-model:value="form.gmfkhh" />
          </FormItem>
        </Col>
        <Col :span="12">
          <FormItem label="购方性质" name="gmfxz">
            <Select
              v-model:value="form.gmfxz"
              :options="getDictOptions(DictEnum.OUTPUT_GMFXZ)"
            />
          </FormItem>
        </Col>
      </Row>
      <Row>
        <Col :span="12">
          <FormItem label="购方手机" name="gmfsj">
            <Input v-model:value="form.gmfsj" />
          </FormItem>
        </Col>
        <Col :span="12">
          <FormItem label="购方客户类型" name="khlx">
            <Select
              v-model:value="form.khlx"
              :options="getDictOptions(DictEnum.OUTPUT_KHLX)"
            />
          </FormItem>
        </Col>
      </Row>
      <Row>
        <Col :span="12">
          <FormItem label="购方身份证号码" name="gmfsfzhm">
            <Input v-model:value="form.gmfsfzhm" />
          </FormItem>
        </Col>
        <Col :span="12">
          <FormItem label="购方邮箱" name="gmfemail">
            <Input v-model:value="form.gmfemail" />
          </FormItem>
        </Col>
      </Row>
      <Row>
        <Col :span="12">
          <FormItem label="购方取票方式" name="collectionMethod">
            <Select
              v-model:value="form.collectionMethod"
              :options="getDictOptions(DictEnum.OUTPUT_COLLECTION_METHOD)"
            />
          </FormItem>
        </Col>
        <Col :span="12">
          <FormItem label="购方付款名称" name="fkmc">
            <Input v-model:value="form.fkmc" />
          </FormItem>
        </Col>
      </Row>
    </Form>

    <template #footer>
      <Button @click="handleCancel">取消</Button>
      <Button type="primary" :loading="loading" @click="handleSubmit">确定</Button>
    </template>
  </Drawer>
</template>