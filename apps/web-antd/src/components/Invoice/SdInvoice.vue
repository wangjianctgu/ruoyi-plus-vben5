<script setup lang="ts">
import { computed, watch, ref } from 'vue';

interface Props {
  InvoiceInformation?: Record<string, any>;
  InitData?: any[];
}

const props = withDefaults(defineProps<Props>(), {
  InvoiceInformation: () => ({}),
  InitData: () => [],
});

// 内部状态
const billValueObj = ref<Record<string, any>>({});
const billDetailValueArr = ref<any[]>([]);

// 监听 props 变化
watch(
  () => props.InvoiceInformation,
  (val) => {
    billValueObj.value = val || {};
  },
  { deep: true, immediate: true }
);

watch(
  () => props.InitData,
  (val) => {
    billDetailValueArr.value = val || [];
  },
  { deep: true, immediate: true }
);

// 计算合计金额
const totalAmount = computed(() => {
  return billDetailValueArr.value
    .reduce((sum, item) => {
      const val = item.amount || item.xmje || '0';
      // 移除可能的货币符号（如¥符号）
      const numVal = String(val).replace(/[¥￥,]/g, '');
      return sum + (Number(numVal) || 0);
    }, 0)
    .toFixed(2);
});

// 计算合计税额
const totalTax = computed(() => {
  return billDetailValueArr.value
    .reduce((sum, item) => {
      const val = item.taxAmount || item.se || '0';
      // 移除可能的货币符号（如¥符号）
      const numVal = String(val).replace(/[¥￥,]/g, '');
      return sum + (Number(numVal) || 0);
    }, 0)
    .toFixed(2);
});

// 计算空行数量（保持表格至少7行）
const emptyRows = computed(() => {
  const count = Math.max(0, 7 - billDetailValueArr.value.length);
  return Array(count).fill(0);
});
</script>

<template>
  <div class="invoice">
    <!-- 头部信息：二维码 + 标题 + 发票信息 -->
    <div class="header-info">
      <div class="qrcode">
        <img v-if="billValueObj.erweimaCode" :src="billValueObj.erweimaCode" />
      </div>
      <div class="title">
        <h1 class="invoice-title">{{ billValueObj.provinceInvoiceTypeCode || '增值税普通发票' }}</h1>
      </div>
      <div class="issue-details">
        <p><span class="label">发票号码:</span> <span>{{ billValueObj.invoiceNo || billValueObj.billNo }}</span></p>
        <p><span class="label">开票日期:</span> <span>{{ billValueObj.invoiceIssueDate || billValueObj.billDate }}</span></p>
      </div>
    </div>

    <!-- 购买方/销售方信息 -->
    <div class="red-box">
      <div class="buyer-info">
        <div class="buyer">购买方信息</div>
        <div class="separator"></div>
        <div class="issue-info">
          <p><span class="label">名称:</span> <span>{{ billValueObj.buyerName || billValueObj.gmfmc }}</span></p>
          <p class="mt-4"><span class="label">统一社会信用代码/纳税人识别号:</span> <span>{{ billValueObj.buyerTaxId || billValueObj.gmfnsrsbh }}</span></p>
        </div>
        <div class="separator"></div>
        <div class="buyer seller-label">销售方信息</div>
        <div class="separator"></div>
        <div class="issue-info">
          <p><span class="label">名称:</span> <span>{{ billValueObj.sellerName || billValueObj.xsfmc }}</span></p>
          <p class="mt-4"><span class="label">统一社会信用代码/纳税人识别号:</span> <span>{{ billValueObj.sellerTaxId || billValueObj.xsfnsrsbh }}</span></p>
        </div>
      </div>
    </div>

    <!-- 明细表格 -->
    <div class="red-box table-box">
      <table class="invoice-table">
        <thead>
          <tr>
            <th>项目名称</th>
            <th>规格型号</th>
            <th>单位</th>
            <th>数量</th>
            <th>单价</th>
            <th>金额</th>
            <th>税率/征收率</th>
            <th>税额</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="(item, index) in billDetailValueArr" :key="index">
            <td>{{ item.itemName || item.xmmc || '' }}</td>
            <td>{{ item.specification || item.ggxh || '' }}</td>
            <td>{{ item.measurementDimension || item.dw || '' }}</td>
            <td>{{ item.quantity || item.xmsl || '' }}</td>
            <td>{{ item.price || item.xmdj || '' }}</td>
            <td>{{ item.amount || item.xmje || '' }}</td>
            <td>{{ item.taxScheme || item.sl || '' }}</td>
            <td>{{ item.taxAmount || item.se || '' }}</td>
          </tr>
          <!-- 空行填充 -->
          <tr v-for="(_, i) in emptyRows" :key="'empty-' + i">
            <td></td><td></td><td></td><td></td><td></td><td></td><td></td><td></td>
          </tr>
        </tbody>
        <tfoot>
          <tr>
            <td colspan="5" class="text-right">合 计</td>
            <td>¥{{ totalAmount }}</td>
            <td></td>
            <td>¥{{ totalTax }}</td>
          </tr>
        </tfoot>
      </table>
    </div>

    <!-- 价税合计 -->
    <div class="red-box">
      <div class="buyer-info total-row">
        <div class="total-tax">价税合计（大写）</div>
        <div class="separator"></div>
        <div class="total-tax-big">{{ billValueObj.jiashuihejizhongwen }}</div>
        <div class="total-tax-small">
          <span class="label">（小写）</span>
          <span class="amount">{{ billValueObj.jiashuiheji || billValueObj.jshj }}</span>
        </div>
      </div>
    </div>

    <!-- 备注 -->
    <div class="red-box">
      <div class="buyer-info remark-row">
        <div class="buyer remark-label">
          <p class="mt-2">备</p>
          <p class="mt-8">注</p>
        </div>
        <div class="separator"></div>
        <div class="remark-content">{{ billValueObj.note || billValueObj.bz }}</div>
      </div>
    </div>

    <!-- 开票人 -->
    <div class="footer">
      <span class="label">开票人:</span>
      <span class="value">{{ billValueObj.invoiceClerk || billValueObj.kpr }}</span>
    </div>
  </div>
</template>

<style scoped>
.invoice {
  padding: 20px;
  background: #fff;
}

.header-info {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.qrcode {
  width: 100px;
  flex-shrink: 0;
}

.qrcode img {
  width: 100px;
  height: 100px;
}

.title {
  flex: 1;
  text-align: center;
}

.issue-details {
  width: 200px;
  text-align: right;
  flex-shrink: 0;
}

.invoice-title {
  color: maroon;
  font-size: 24px;
  font-weight: bold;
  position: relative;
  display: inline-block;
  margin: 0;
  padding-bottom: 15px;
}

.invoice-title:after,
.invoice-title:before {
  content: "";
  display: block;
  width: 75%;
  margin-left: 12.5%;
  height: 2px;
  background: maroon;
  position: absolute;
  left: 0;
}

.invoice-title:after {
  bottom: 3px;
}

.invoice-title:before {
  bottom: -2px;
}

.issue-details {
  text-align: right;
}

.issue-details p {
  margin: 5px 0;
}

.label {
  color: maroon;
}

.red-box {
  display: flex;
  margin-top: 15px;
  border: 2px solid maroon;
  align-items: stretch;
}

.buyer-info {
  display: flex;
  width: 100%;
}

.buyer {
  color: maroon;
  width: 20px;
  writing-mode: vertical-rl;
  text-orientation: mixed;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 10px 0;
  font-size: 14px;
}

.seller-label {
  margin-left: -1px;
}

.separator {
  width: 2px;
  background-color: maroon;
  margin: 0 5px;
}

.issue-info {
  flex: 1;
  padding: 10px;
}

.issue-info p {
  margin: 5px 0;
}

.mt-2 {
  margin-top: 8px;
}

.mt-4 {
  margin-top: 37px;
}

.mt-8 {
  margin-top: 30px;
}

.table-box {
  min-height: 200px;
}

.invoice-table {
  width: 100%;
  border-collapse: collapse;
}

.invoice-table th,
.invoice-table td {
  padding: 8px;
  text-align: center;
  border: none;
}

.invoice-table th {
  color: maroon;
  font-weight: normal;
}

.invoice-table tfoot td {
  border-top: 1px solid maroon;
}

.text-right {
  text-align: right;
  padding-right: 8px;
}

.total-row {
  height: 50px;
}

.total-tax {
  width: 150px;
  display: flex;
  justify-content: center;
  align-items: center;
  color: maroon;
  font-size: 14px;
}

.total-tax-big {
  display: flex;
  align-items: center;
  justify-content: center;
  flex: 1;
  font-size: 18px;
}

.total-tax-small {
  display: flex;
  align-items: center;
  justify-content: flex-end;
  width: 200px;
  padding-right: 10px;
}

.total-tax-small .amount {
  font-size: 18px;
  margin-left: 5px;
}

.remark-row {
  min-height: 100px;
}

.remark-label {
  width: 20px;
}

.remark-content {
  flex: 1;
  padding: 10px;
}

.footer {
  margin: 20px 40px;
}

.footer .value {
  font-size: 15px;
  margin-left: 10px;
}
</style>
