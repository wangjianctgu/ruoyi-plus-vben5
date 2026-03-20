<script setup lang="ts">
import { ref, watch, computed } from 'vue';
import { Drawer, Divider, Row, Col, message } from 'ant-design-vue';
import type { TransInfo } from '#/api/output/transInfo/model';
import { transInfoDetail } from '#/api/output/transInfo';
import { getDictOptions, getDictLabel } from '#/utils/dict';
import { DictEnum } from '@vben/constants';

interface Props {
  id?: string;
}

const props = defineProps<Props>();
const emit = defineEmits(['reload']);

const visible = ref(false);
const loading = ref(false);
const data = ref<TransInfo | null>(null);

watch(() => props.id, async (newId) => {
  if (newId) {
    await loadDetail(newId);
  }
});

async function loadDetail(id: string) {
  loading.value = true;
  try {
    const res = await transInfoDetail(id);
    data.value = res;
  } catch (error) {
    message.error('加载数据失败');
  } finally {
    loading.value = false;
  }
}

function open() {
  visible.value = true;
}

function close() {
  visible.value = false;
}

defineExpose({
  open,
  close,
});
</script>

<template>
  <Drawer
    v-model:open="visible"
    title="查看交易流水信息"
    width="1100px"
  >
    <div v-if="data" style="padding: 0 20px;">
      <Divider orientation="center">交易信息</Divider>
      <Row>
        <Col :span="12">
          <div><strong>系统来源ID:</strong> {{ data.xtly }}</div>
        </Col>
        <Col :span="12">
          <div><strong>单据请求流水号:</strong> {{ data.ddh }}</div>
        </Col>
      </Row>
      <Row>
        <Col :span="12">
          <div><strong>交易流水号:</strong> {{ data.jylsh }}</div>
        </Col>
        <Col :span="12">
          <div><strong>交易日期:</strong> {{ data.jyrq }}</div>
        </Col>
      </Row>
      <Row>
        <Col :span="12">
          <div><strong>交易类型:</strong> {{ data.jylx }}</div>
        </Col>
      </Row>

      <Divider orientation="center">销方信息</Divider>
      <Row>
        <Col :span="12">
          <div><strong>销方识别号:</strong> {{ data.xsfnsrsbh }}</div>
        </Col>
        <Col :span="12">
          <div><strong>销方名称:</strong> {{ data.xsfmc }}</div>
        </Col>
      </Row>
      <Row>
        <Col :span="12">
          <div><strong>销方地址电话:</strong> {{ data.xsfdzdh }}</div>
        </Col>
        <Col :span="12">
          <div><strong>销方银行账号:</strong> {{ data.xsfyhzh }}</div>
        </Col>
      </Row>

      <Divider orientation="center">购方信息</Divider>
      <Row>
        <Col :span="12">
          <div><strong>购方付款账号:</strong> {{ data.fkzh }}</div>
        </Col>
        <Col :span="12">
          <div><strong>购方付款名称:</strong> {{ data.fkmc }}</div>
        </Col>
      </Row>
      <Row>
        <Col :span="12">
          <div><strong>购方识别号:</strong> {{ data.gmfnsrsbh }}</div>
        </Col>
        <Col :span="12">
          <div><strong>购方名称:</strong> {{ data.gmfmc }}</div>
        </Col>
      </Row>
      <Row>
        <Col :span="12">
          <div><strong>购方地址电话:</strong> {{ data.gmfdzdh }}</div>
        </Col>
        <Col :span="12">
          <div><strong>购方银行账号:</strong> {{ data.gmfyhzh }}</div>
        </Col>
      </Row>
      <Row>
        <Col :span="12">
          <div><strong>购方开户行:</strong> {{ data.gmfkhh }}</div>
        </Col>
        <Col :span="12">
          <div><strong>购方性质:</strong> {{ getDictLabel(DictEnum.OUTPUT_GMFXZ, data.gmfxz) }}</div>
        </Col>
      </Row>
      <Row>
        <Col :span="12">
          <div><strong>购方手机:</strong> {{ data.gmfsj }}</div>
        </Col>
        <Col :span="12">
          <div><strong>购方客户类型:</strong> {{ getDictLabel(DictEnum.OUTPUT_KHLX, data.khlx) }}</div>
        </Col>
      </Row>
      <Row>
        <Col :span="12">
          <div><strong>购方身份证号码:</strong> {{ data.gmfsfzhm }}</div>
        </Col>
        <Col :span="12">
          <div><strong>购方邮箱:</strong> {{ data.gmfemail }}</div>
        </Col>
      </Row>
      <Row>
        <Col :span="12">
          <div><strong>购方取票方式:</strong> {{ getDictLabel(DictEnum.OUTPUT_COLLECTION_METHOD, data.collectionMethod) }}</div>
        </Col>
      </Row>

      <Divider orientation="center">交易明细信息</Divider>
      <Row>
        <Col :span="12">
          <div><strong>现转标志:</strong> {{ getDictLabel(DictEnum.OUTPUT_XZBZ, data.xzbz) }}</div>
        </Col>
        <Col :span="12">
          <div><strong>开票人:</strong> {{ data.kpr }}</div>
        </Col>
      </Row>
      <Row>
        <Col :span="12">
          <div><strong>收款人:</strong> {{ data.skr }}</div>
        </Col>
        <Col :span="12">
          <div><strong>复核人:</strong> {{ data.fhr }}</div>
        </Col>
      </Row>
      <Row>
        <Col :span="12">
          <div><strong>请求日期:</strong> {{ data.qqrq }}</div>
        </Col>
        <Col :span="12">
          <div><strong>开票类型:</strong> {{ getDictLabel(DictEnum.OUTPUT_KPLX, data.kplx) }}</div>
        </Col>
      </Row>
      <Row>
        <Col :span="12">
          <div><strong>发票种类:</strong> {{ getDictLabel(DictEnum.OUTPUT_FPZL, data.fpzl) }}</div>
        </Col>
        <Col :span="12">
          <div><strong>清单标志:</strong> {{ getDictLabel(DictEnum.OUTPUT_QDBZ, data.qdbz) }}</div>
        </Col>
      </Row>
      <Row>
        <Col :span="12">
          <div><strong>价税合计金额:</strong> {{ data.jshj }}</div>
        </Col>
        <Col :span="12">
          <div><strong>合计不含税金额:</strong> {{ data.hjje }}</div>
        </Col>
      </Row>
      <Row>
        <Col :span="12">
          <div><strong>合计税额:</strong> {{ data.hjse }}</div>
        </Col>
        <Col :span="12">
          <div><strong>含税标志:</strong> {{ getDictLabel(DictEnum.OUTPUT_HSBZ, data.hsbz) }}</div>
        </Col>
      </Row>
      <Row>
        <Col :span="12">
          <div><strong>已开票金额:</strong> {{ data.invoiceAmt }}</div>
        </Col>
        <Col :span="12">
          <div><strong>未开票金额:</strong> {{ data.balanceAmt }}</div>
        </Col>
      </Row>
      <Row>
        <Col :span="12">
          <div><strong>备注:</strong> {{ data.bz }}</div>
        </Col>
      </Row>

      <Divider orientation="center">商品项目信息</Divider>
      <Row>
        <Col :span="12">
          <div><strong>项目明细序号:</strong> {{ data.xmmxxh }}</div>
        </Col>
        <Col :span="12">
          <div><strong>商品编码:</strong> {{ data.spbm }}</div>
        </Col>
      </Row>
      <Row>
        <Col :span="12">
          <div><strong>自行编码:</strong> {{ data.zxbm }}</div>
        </Col>
        <Col :span="12">
          <div><strong>项目名称:</strong> {{ data.xmmc }}</div>
        </Col>
      </Row>
      <Row>
        <Col :span="12">
          <div><strong>计量单位:</strong> {{ data.dw }}</div>
        </Col>
        <Col :span="12">
          <div><strong>规格型号:</strong> {{ data.ggxh }}</div>
        </Col>
      </Row>
      <Row>
        <Col :span="12">
          <div><strong>项目数量:</strong> {{ data.xmsl }}</div>
        </Col>
        <Col :span="12">
          <div><strong>项目单价:</strong> {{ data.xmdj }}</div>
        </Col>
      </Row>
      <Row>
        <Col :span="12">
          <div><strong>项目金额:</strong> {{ data.xmje }}</div>
        </Col>
        <Col :span="12">
          <div><strong>税率:</strong> {{ data.sl }}</div>
        </Col>
      </Row>
      <Row>
        <Col :span="12">
          <div><strong>税额:</strong> {{ data.se }}</div>
        </Col>
        <Col :span="12">
          <div><strong>发票行性质:</strong> {{ getDictLabel(DictEnum.OUTPUT_FPHXZ, data.fphxz) }}</div>
        </Col>
      </Row>
      <Row>
        <Col :span="12">
          <div><strong>优惠政策标识:</strong> {{ data.yhzcbs }}</div>
        </Col>
        <Col :span="12">
          <div><strong>零税率标识:</strong> {{ getDictLabel(DictEnum.OUTPUT_LS_LBS, data.lslbs) }}</div>
        </Col>
      </Row>
      <Row>
        <Col :span="12">
          <div><strong>增值税特殊管理:</strong> {{ data.zzstsgl }}</div>
        </Col>
        <Col :span="12">
          <div><strong>扣除额:</strong> {{ data.kce }}</div>
        </Col>
      </Row>

      <Divider orientation="center">开票信息</Divider>
      <Row>
        <Col :span="12">
          <div><strong>开具种类:</strong> {{ getDictLabel(DictEnum.OUTPUT_ISSUE_TYPE, data.issueType) }}</div>
        </Col>
        <Col :span="12">
          <div><strong>红冲状态:</strong> {{ getDictLabel(DictEnum.OUTPUT_IS_REVERSE, data.isReverse) }}</div>
        </Col>
      </Row>

      <Divider orientation="center">数据状态信息</Divider>
      <Row>
        <Col :span="12">
          <div><strong>数据来源:</strong> {{ getDictLabel(DictEnum.OUTPUT_DATA_SOURCE, data.dataSource) }}</div>
        </Col>
        <Col :span="12">
          <div><strong>票据编号:</strong> {{ data.billId }}</div>
        </Col>
      </Row>
      <Row>
        <Col :span="12">
          <div><strong>校验状态:</strong> {{ getDictLabel(DictEnum.OUTPUT_VERIFY_STATUS, data.verifyStatus) }}</div>
        </Col>
        <Col :span="12">
          <div><strong>校验结果信息:</strong> {{ data.verifyMsg }}</div>
        </Col>
      </Row>
      <Row>
        <Col :span="12">
          <div><strong>数据状态:</strong> {{ getDictLabel(DictEnum.OUTPUT_DATASTATUS1, data.datastatus) }}</div>
        </Col>
        <Col :span="12">
          <div><strong>审核拒绝原因:</strong> {{ data.checkReason }}</div>
        </Col>
      </Row>
    </div>
  </Drawer>
</template>