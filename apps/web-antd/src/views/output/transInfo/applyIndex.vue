<script setup lang="ts">
import { ref, h, computed } from 'vue';

import { useVbenVxeGrid } from '#/adapter/vxe-table';
import type { VbenFormProps } from '@vben/common-ui';
import type { VxeGridProps } from '#/adapter/vxe-table';
import { getVxePopupContainer } from '@vben/utils';
import { Modal, Space, message, Input, InputNumber, Select, Form, FormItem, Row, Col, Divider } from 'ant-design-vue';
import { Page, useVbenModal } from '@vben/common-ui';
import type { TransInfo, TransInfoApplyMergeParams, TransInfoApplySplitParams } from '#/api/output/transInfo/model';
import {
  transInfoApplyList,
  transInfoApplySingle,
  transInfoApplyMerge,
  transInfoApplySplit,
  transInfoExport,
} from '#/api/output/transInfo';

import { commonDownloadExcel } from '#/utils/file/download';
import { columns, querySchema } from './data';
import transInfoModal from './transInfo-modal.vue';

const formOptions: VbenFormProps = {
  commonConfig: {
    labelWidth: 100,
    componentProps: {
      allowClear: true,
    },
  },
  schema: querySchema().filter((item) =>
    ['jylsh', 'qqrqRange', 'jyrqRange', 'xsfmc', 'xsfnsrsbh', 'fkzh', 'gmfmc', 'gmfnsrsbh', 'khlx', 'spbm', 'xmmc', 'hsbz', 'kplx', 'fpzl', 'issueType', 'isReverse', 'dataSource'].includes(item.fieldName as string)
  ),
  wrapperClass: 'grid-cols-1 md:grid-cols-2 lg:grid-cols-4',
  handleReset: async () => {
    const { formApi, reload } = tableApi;
    await formApi.resetForm();
    const formValues = formApi.form.values;
    formApi.setLatestSubmissionValues(formValues);
    await reload(formValues);
  },
};

const gridOptions: VxeGridProps = {
  checkboxConfig: {
    highlight: true,
    reserve: true,
    trigger: 'cell',
  },
  columns,
  height: 'auto',
  keepSource: true,
  pagerConfig: {},
  proxyConfig: {
    ajax: {
      query: async ({ page }, formValues = {}) => {
        const params = { ...formValues };
        if (params.qqrqRange && Array.isArray(params.qqrqRange)) {
          params.qqrqBegin = params.qqrqRange[0];
          params.qqrqEnd = params.qqrqRange[1];
          delete params.qqrqRange;
        }
        if (params.jyrqRange && Array.isArray(params.jyrqRange)) {
          params.jyrqBegin = params.jyrqRange[0];
          params.jyrqEnd = params.jyrqRange[1];
          delete params.jyrqRange;
        }
        return await transInfoApplyList({
          pageNum: page.currentPage,
          pageSize: page.pageSize,
          ...params,
        });
      },
    },
  },
  rowConfig: {
    keyField: 'jylsh',
  },
  id: 'output-trans-info-apply',
};

const [BasicTable, tableApi] = useVbenVxeGrid({
  formOptions,
  gridOptions,
});
const [TransInfoViewModal, modalApi] = useVbenModal({
  connectedComponent: transInfoModal,
});

// 合并开票弹窗相关
const mergeOpen = ref(false);
const mergeFormRef = ref();
const mergeForm = ref<TransInfoApplyMergeParams>({
  jylshs: [],
  mergeType: '00',
});

// 拆分开票弹窗相关
const splitOpen = ref(false);
const splitFormRef = ref();
const splitForm = ref<TransInfoApplySplitParams>({
  jylsh: '',
  sumAmtTax: '0',
  splitType: '00',
  oneAmt: '100.00',
  twoAmt: '0',
  threeAmt: '',
  fourAmt: '',
  fiveAmt: '',
  sixAmt: '',
  sevenAmt: '',
  eightAmt: '',
});

// 单笔开票申请
async function handleApplySingle(row?: TransInfo) {
  let rows: TransInfo[] = [];
  
  // 检查 row 是否是有效的 TransInfo 对象（通过检查是否有 jylsh 属性）
  if (row && 'jylsh' in row) {
    rows = [row];
  } else {
    // 安全地获取选中的记录
    try {
      if (tableApi?.grid?.getCheckboxRecords) {
        rows = tableApi.grid.getCheckboxRecords();
      } else {
        message.error('表格未正确初始化，请刷新页面后重试');
        return;
      }
    } catch (error) {
      console.error('获取选中记录失败:', error);
      message.error('获取选中记录失败');
      return;
    }
  }
  
  if (rows.length === 0) {
    message.warning('请选择记录进行单笔开票申请');
    return;
  }
  const jylshs = rows.map((row: TransInfo) => row.jylsh);
  
  Modal.confirm({
    title: '提示',
    content: `是否确认单笔开票申请交易流水编号为"${jylshs.join(', ')}"的数据项？`,
    onOk: async () => {
      await transInfoApplySingle(jylshs);
      message.success('单笔开票申请成功');
      await tableApi.query();
    },
  });
}

// 合并开票申请
async function handleApplyMerge() {
  let rows: TransInfo[] = [];
  
  // 安全地获取选中的记录
  try {
    if (tableApi?.grid?.getCheckboxRecords) {
      rows = tableApi.grid.getCheckboxRecords();
    } else {
      message.error('表格未正确初始化，请刷新页面后重试');
      return;
    }
  } catch (error) {
    console.error('获取选中记录失败:', error);
    message.error('获取选中记录失败');
    return;
  }
  
  console.log('handleApplyMerge - 选中的记录数:', rows.length);
  console.log('handleApplyMerge - 选中的记录:', rows);
  
  if (rows.length < 2) {
    message.warning('请至少选择2条记录进行合并开票申请');
    return;
  }
  if (rows.length > 100) {
    message.warning('最多选择100条记录进行合并开票申请');
    return;
  }

  // 前端校验：检查是否符合合并条件
  const xmmcList = rows.map((r: TransInfo) => r.xmmc);
  const xmmcIsAllSame = xmmcList.every(val => val === xmmcList[0]);
  if (!xmmcIsAllSame) {
    message.warning('明细项目名称不是全部相同，不能合并开票申请！');
    return;
  }

  const gmfnsrsbhList = rows.map((r: TransInfo) => r.gmfnsrsbh);
  const gmfnsrsbhIsAllSame = gmfnsrsbhList.every(val => val === gmfnsrsbhList[0]);
  if (!gmfnsrsbhIsAllSame) {
    message.warning('购方客户纳税人识别号不是全部相同，不能合并开票申请！');
    return;
  }

  const xsfnsrsbhList = rows.map((r: TransInfo) => r.xsfnsrsbh);
  const xsfnsrsbhIsAllSame = xsfnsrsbhList.every(val => val === xsfnsrsbhList[0]);
  if (!xsfnsrsbhIsAllSame) {
    message.warning('销方机构不是全部相同，不能合并开票申请！');
    return;
  }

  const slList = rows.map((r: TransInfo) => r.sl);
  const slIsAllSame = slList.every(val => val === slList[0]);
  if (!slIsAllSame) {
    message.warning('税率不是全部相同，不能合并开票申请！');
    return;
  }

  const fpzlList = rows.map((r: TransInfo) => r.fpzl);
  const fpzlIsAllSame = fpzlList.every(val => val === fpzlList[0]);
  if (!fpzlIsAllSame) {
    message.warning('发票种类不是全部相同，不能合并开票申请！');
    return;
  }

  const isReverseList = rows.map((r: TransInfo) => r.isReverse);
  const isReverseIsAllSame = isReverseList.every(val => val === isReverseList[0]);
  if (!isReverseIsAllSame) {
    message.warning('不是红冲的交易流水和红冲的交易流水不能合并开票申请！');
    return;
  }

  const dataSourceList = rows.map((r: TransInfo) => r.dataSource);
  const dataSourceIsAllSame = dataSourceList.every(val => val === dataSourceList[0]);
  if (!dataSourceIsAllSame) {
    message.warning('数据来源不是全部相同，不能合并开票申请！');
    return;
  }

  mergeForm.value = {
    jylshs: rows.map((row: TransInfo) => row.jylsh),
    mergeType: '00',
  };
  mergeOpen.value = true;
}

async function submitMergeForm() {
  try {
    await mergeFormRef.value.validate();
    console.log('提交合并开票申请 - mergeForm:', mergeForm.value);
    await transInfoApplyMerge(mergeForm.value);
    message.success('合并开票申请成功');
    mergeOpen.value = false;
    await tableApi.query();
  } catch (error) {
    console.error('合并开票申请失败:', error);
  }
}

// 拆分开票申请
async function handleApplySplit(row?: TransInfo) {
  let rows: TransInfo[] = [];
  
  // 检查 row 是否是有效的 TransInfo 对象（通过检查是否有 jylsh 属性）
  if (row && 'jylsh' in row) {
    rows = [row];
  } else {
    // 安全地获取选中的记录
    try {
      if (tableApi?.grid?.getCheckboxRecords) {
        rows = tableApi.grid.getCheckboxRecords();
      } else {
        message.error('表格未正确初始化，请刷新页面后重试');
        return;
      }
    } catch (error) {
      console.error('获取选中记录失败:', error);
      message.error('获取选中记录失败');
      return;
    }
  }
  
  console.log('handleApplySplit - 选中的记录数:', rows.length);
  
  if (rows.length === 0) {
    message.warning('请选择单笔记录进行拆分开票申请');
    return;
  }
  if (rows.length > 1) {
    message.warning('拆分开票申请只能选择一条记录，请重新选择');
    return;
  }
  
  const record = rows[0];
  const jshj = Number(record.jshj || 0);
  
  // 在弹窗中显示流水号和总金额
  splitForm.value = {
    jylsh: record.jylsh,
    sumAmtTax: String(jshj),
    splitType: '00',
    oneAmt: jshj > 100 ? '100.00' : String(jshj),
    twoAmt: jshj > 100 ? String(jshj - 100) : '0',
    threeAmt: '',
    fourAmt: '',
    fiveAmt: '',
    sixAmt: '',
    sevenAmt: '',
    eightAmt: '',
  };
  splitOpen.value = true;
}

async function submitSplitForm() {
  try {
    await splitFormRef.value.validate();
    await transInfoApplySplit(splitForm.value);
    message.success('拆分开票申请成功');
    splitOpen.value = false;
    await tableApi.query();
  } catch (error) {
    console.error('拆分开票申请失败:', error);
  }
}

// 计算拆分金额总和
const splitTotal = computed(() => {
  let total = 0;
  for (let i = 1; i <= 8; i++) {
    const key = `oneAmt,twoAmt,threeAmt,fourAmt,fiveAmt,sixAmt,sevenAmt,eightAmt`.split(',')[i - 1] as keyof TransInfoApplySplitParams;
    total += Number(splitForm.value[key] || 0);
  }
  return total.toFixed(2);
});

// 查看详情
function handleView(record: TransInfo) {
  modalApi.setData({ id: record.jylsh, openType: 'view' });
  modalApi.open();
}

// 导出
function handleDownloadExcel() {
  commonDownloadExcel(transInfoExport, '开票申请', tableApi.formApi.form.values);
}
</script>

<template>
  <Page :auto-content-height="true" content-class="flex gap-[8px] w-full">
    <BasicTable class="flex-1 overflow-hidden" table-title="开票申请列表">
      <template #toolbar-tools>
        <Space>
          <a-button
            v-access:code="['output:transInfo:applyExport']"
            @click="handleDownloadExcel"
          >
            导出
          </a-button>
          <a-button
            type="primary"
            v-access:code="['output:transInfo:applyMerge']"
            @click="handleApplyMerge()"
          >
            合并开票申请
          </a-button>
          <a-button
            danger
            v-access:code="['output:transInfo:applySplit']"
            @click="handleApplySplit()"
          >
            拆分开票申请
          </a-button>
        </Space>
      </template>
      <template #action="{ row }">
        <Space>
          <GhostButton
            v-access:code="['output:transInfo:applySingle']"
            @click="handleApplySingle(row)"
          >
            单笔
          </GhostButton>
          <GhostButton
            v-access:code="['output:transInfo:applySplit']"
            @click="handleApplySplit(row)"
          >
            拆分
          </GhostButton>
          <GhostButton
            v-access:code="['output:transInfo:applyView']"
            @click="handleView(row)"
          >
            查看
          </GhostButton>
        </Space>
      </template>
    </BasicTable>
    <TransInfoViewModal @reload="tableApi.reload" />

    <!-- 合并开票申请对话框 -->
    <Modal
      v-model:open="mergeOpen"
      title="合并开票申请"
      width="700px"
      @ok="submitMergeForm"
    >
      <Divider orientation="center">合并开票信息</Divider>
      <Form ref="mergeFormRef" :model="mergeForm" :label-col="{ span: 6 }" :wrapper-col="{ span: 18 }">
        <FormItem label="流水号">
          <span>{{ mergeForm.jylshs.join(', ') }}</span>
        </FormItem>
        <FormItem label="合并类型" name="mergeType" :rules="[{ required: true, message: '请选择合并类型' }]">
          <Select v-model:value="mergeForm.mergeType">
            <Select.Option value="00">合并成一张发票多条明细</Select.Option>
            <Select.Option value="01">合并成一张发票一条明细</Select.Option>
          </Select>
        </FormItem>
      </Form>
    </Modal>

    <!-- 拆分开票申请对话框 -->
    <Modal
      v-model:open="splitOpen"
      title="拆分开票申请"
      width="700px"
      @ok="submitSplitForm"
    >
      <Divider orientation="center">拆分开票信息（至少拆分为2笔，最多拆分为8笔）</Divider>
      <Form ref="splitFormRef" :model="splitForm" :label-col="{ span: 8 }" :wrapper-col="{ span: 16 }">
        <FormItem label="交易流水号">
          <span style="font-weight: 500;">{{ splitForm.jylsh }}</span>
        </FormItem>
        <FormItem label="价税合计金额">
          <span style="font-weight: 500;">{{ splitForm.sumAmtTax }}</span>
        </FormItem>
        <FormItem label="拆分类型" name="splitType" :rules="[{ required: true, message: '请选择拆分类型' }]">
          <Select v-model:value="splitForm.splitType">
            <Select.Option value="00">拆分成多张发票一条明细</Select.Option>
            <Select.Option value="01">拆分成一张发票多条明细</Select.Option>
          </Select>
        </FormItem>
        <Divider orientation="center">拆分金额（金额之和必须等于价税合计金额）</Divider>
        <Row :gutter="16">
          <Col :span="12">
            <FormItem label="第一笔" name="oneAmt" :rules="[{ required: true, message: '第一笔拆分金额不能为空' }]">
              <InputNumber v-model:value="splitForm.oneAmt" :precision="2" :min="0" :max="99999999.99" style="width: 100%" />
            </FormItem>
          </Col>
          <Col :span="12">
            <FormItem label="第二笔" name="twoAmt" :rules="[{ required: true, message: '第二笔拆分金额不能为空' }]">
              <InputNumber v-model:value="splitForm.twoAmt" :precision="2" :min="0" :max="99999999.99" style="width: 100%" />
            </FormItem>
          </Col>
          <Col :span="12">
            <FormItem label="第三笔" name="threeAmt">
              <InputNumber v-model:value="splitForm.threeAmt" :precision="2" :min="0" :max="99999999.99" style="width: 100%" />
            </FormItem>
          </Col>
          <Col :span="12">
            <FormItem label="第四笔" name="fourAmt">
              <InputNumber v-model:value="splitForm.fourAmt" :precision="2" :min="0" :max="99999999.99" style="width: 100%" />
            </FormItem>
          </Col>
          <Col :span="12">
            <FormItem label="第五笔" name="fiveAmt">
              <InputNumber v-model:value="splitForm.fiveAmt" :precision="2" :min="0" :max="99999999.99" style="width: 100%" />
            </FormItem>
          </Col>
          <Col :span="12">
            <FormItem label="第六笔" name="sixAmt">
              <InputNumber v-model:value="splitForm.sixAmt" :precision="2" :min="0" :max="99999999.99" style="width: 100%" />
            </FormItem>
          </Col>
          <Col :span="12">
            <FormItem label="第七笔" name="sevenAmt">
              <InputNumber v-model:value="splitForm.sevenAmt" :precision="2" :min="0" :max="99999999.99" style="width: 100%" />
            </FormItem>
          </Col>
          <Col :span="12">
            <FormItem label="第八笔" name="eightAmt">
              <InputNumber v-model:value="splitForm.eightAmt" :precision="2" :min="0" :max="99999999.99" style="width: 100%" />
            </FormItem>
          </Col>
        </Row>
        <Row>
          <Col :span="24">
            <FormItem label="金额总和">
              <span :style="{ color: Number(splitTotal) === Number(splitForm.sumAmtTax) ? 'green' : 'red', fontWeight: 'bold' }">
                {{ splitTotal }} {{ Number(splitTotal) === Number(splitForm.sumAmtTax) ? '(正确)' : '(不等于价税合计金额)' }}
              </span>
            </FormItem>
          </Col>
        </Row>
      </Form>
    </Modal>
  </Page>
</template>
