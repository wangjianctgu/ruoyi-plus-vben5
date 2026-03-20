<script setup lang="ts">
import { computed } from 'vue';

interface Props {
  InvoiceInformation?: Record<string, any>;
  InitData?: any[];
}

const props = withDefaults(defineProps<Props>(), {
  InvoiceInformation: () => ({}),
  InitData: () => [],
});

// 格式化金额
const formatAmount = (amount: string | number) => {
  if (!amount) return '0.00';
  return Number(amount).toFixed(2);
};

// 格式化日期
const formatDate = (dateStr: string) => {
  if (!dateStr) return '';
  // 假设日期格式为 YYYY-MM-DD HH:mm:ss 或类似格式
  return dateStr.replace(/T/g, ' ').substring(0, 19);
};

// 计算总价税合计
const totalJshj = computed(() => {
  const hjje = Number(props.InvoiceInformation.amount || 0);
  const hjse = Number(props.InvoiceInformation.taxAmount || 0);
  return (hjje + hjse).toFixed(2);
});
</script>

<template>
  <div class="sd-invoice-container">
    <div class="invoice-header">
      <h3 class="invoice-title">{{ InvoiceInformation.provinceInvoiceTypeCode || '增值税普通发票' }}</h3>
      <div class="invoice-info">
        <div class="info-row">
          <span class="label">发票代码：</span>
          <span class="value">{{ InvoiceInformation.invoiceCode || '' }}</span>
        </div>
        <div class="info-row">
          <span class="label">发票号码：</span>
          <span class="value">{{ InvoiceInformation.invoiceNo || '' }}</span>
        </div>
        <div class="info-row">
          <span class="label">开票日期：</span>
          <span class="value">{{ formatDate(InvoiceInformation.invoiceIssueDate || '') }}</span>
        </div>
        <div class="info-row">
          <span class="label">校验码：</span>
          <span class="value">{{ InvoiceInformation.invoiceCheckCode || '' }}</span>
        </div>
      </div>
    </div>

    <div class="invoice-parties">
      <div class="party-section buyer">
        <h4>购买方</h4>
        <div class="info-row">
          <span class="label">名称：</span>
          <span class="value">{{ InvoiceInformation.buyerName || '' }}</span>
        </div>
        <div class="info-row">
          <span class="label">纳税人识别号：</span>
          <span class="value">{{ InvoiceInformation.buyerTaxId || '' }}</span>
        </div>
        <div class="info-row">
          <span class="label">地址、电话：</span>
          <span class="value">{{ InvoiceInformation.buyerAddrTel || '' }}</span>
        </div>
        <div class="info-row">
          <span class="label">开户行及账号：</span>
          <span class="value">{{ InvoiceInformation.buyerFinancialAccount || '' }}</span>
        </div>
      </div>

      <div class="party-section seller">
        <h4>销售方</h4>
        <div class="info-row">
          <span class="label">名称：</span>
          <span class="value">{{ InvoiceInformation.sellerName || '' }}</span>
        </div>
        <div class="info-row">
          <span class="label">纳税人识别号：</span>
          <span class="value">{{ InvoiceInformation.sellerTaxId || '' }}</span>
        </div>
        <div class="info-row">
          <span class="label">地址、电话：</span>
          <span class="value">{{ InvoiceInformation.sellerAddrTel || '' }}</span>
        </div>
        <div class="info-row">
          <span class="label">开户行及账号：</span>
          <span class="value">{{ InvoiceInformation.sellerFinancialAccount || '' }}</span>
        </div>
      </div>
    </div>

    <div class="invoice-table">
      <table>
        <thead>
          <tr>
            <th>货物或应税劳务、服务名称</th>
            <th>规格型号</th>
            <th>单位</th>
            <th>数量</th>
            <th>单价</th>
            <th>金额</th>
            <th>税率</th>
            <th>税额</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="(item, index) in InitData" :key="index">
            <td>{{ item.xmmc || item.name || '' }}</td>
            <td>{{ item.ggxh || item.guige || '' }}</td>
            <td>{{ item.dw || item.danwei || '' }}</td>
            <td>{{ item.xmsl || item.shuliang || '' }}</td>
            <td>{{ formatAmount(item.xmdj || item.danjia || 0) }}</td>
            <td>{{ formatAmount(item.xmje || item.jine || 0) }}</td>
            <td>{{ item.sl || item.shuilv || '' }}</td>
            <td>{{ formatAmount(item.se || item.shuie || 0) }}</td>
          </tr>
        </tbody>
      </table>
    </div>

    <div class="invoice-summary">
      <div class="summary-row">
        <span class="label">合计金额：</span>
        <span class="value">{{ formatAmount(InvoiceInformation.amount || 0) }}</span>
      </div>
      <div class="summary-row">
        <span class="label">合计税额：</span>
        <span class="value">{{ formatAmount(InvoiceInformation.taxAmount || 0) }}</span>
      </div>
      <div class="summary-row total">
        <span class="label">价税合计（大写）：</span>
        <span class="value">{{ InvoiceInformation.jiashuihejizhongwen || '' }}</span>
      </div>
      <div class="summary-row total">
        <span class="label">价税合计（小写）：</span>
        <span class="value">¥{{ totalJshj }}</span>
      </div>
    </div>

    <div class="invoice-footer">
      <div class="footer-row">
        <span class="label">备注：</span>
        <span class="value">{{ InvoiceInformation.note || '' }}</span>
      </div>
      <div class="footer-info">
        <div class="footer-item">
          <span class="label">收款人：</span>
          <span class="value">{{ InvoiceInformation.payee || '' }}</span>
        </div>
        <div class="footer-item">
          <span class="label">复核：</span>
          <span class="value">{{ InvoiceInformation.checker || '' }}</span>
        </div>
        <div class="footer-item">
          <span class="label">开票人：</span>
          <span class="value">{{ InvoiceInformation.invoiceClerk || '' }}</span>
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped>
.sd-invoice-container {
  padding: 20px;
  border: 1px solid #e8e8e8;
  border-radius: 4px;
  background: #fff;
}

.invoice-header {
  text-align: center;
  margin-bottom: 20px;
}

.invoice-title {
  font-size: 24px;
  font-weight: bold;
  color: #333;
  margin: 0 0 15px 0;
}

.invoice-info {
  display: flex;
  justify-content: space-between;
  flex-wrap: wrap;
  gap: 10px;
}

.info-row {
  display: flex;
  align-items: center;
  margin-bottom: 8px;
}

.label {
  color: #666;
  margin-right: 8px;
  font-weight: 500;
}

.value {
  color: #333;
  flex: 1;
}

.invoice-parties {
  display: flex;
  gap: 30px;
  margin-bottom: 20px;
}

.party-section {
  flex: 1;
  padding: 15px;
  border: 1px solid #e8e8e8;
  border-radius: 4px;
}

.party-section h4 {
  margin: 0 0 15px 0;
  color: #333;
  font-size: 16px;
  border-bottom: 2px solid #1890ff;
  padding-bottom: 8px;
}

.invoice-table {
  margin-bottom: 20px;
  overflow-x: auto;
}

.invoice-table table {
  width: 100%;
  border-collapse: collapse;
}

.invoice-table th,
.invoice-table td {
  border: 1px solid #e8e8e8;
  padding: 12px 8px;
  text-align: center;
}

.invoice-table th {
  background: #fafafa;
  font-weight: 600;
  color: #333;
}

.invoice-table tbody tr:hover {
  background: #f5f5f5;
}

.invoice-summary {
  margin-bottom: 20px;
  padding: 15px;
  background: #fafafa;
  border-radius: 4px;
}

.summary-row {
  display: flex;
  justify-content: space-between;
  margin-bottom: 10px;
  padding: 8px 0;
}

.summary-row.total {
  font-weight: bold;
  color: #333;
  border-top: 1px solid #e8e8e8;
  padding-top: 15px;
  margin-top: 15px;
}

.invoice-footer {
  padding: 15px;
  border: 1px solid #e8e8e8;
  border-radius: 4px;
}

.footer-row {
  margin-bottom: 15px;
}

.footer-info {
  display: flex;
  justify-content: space-around;
}

.footer-item {
  display: flex;
  align-items: center;
}
</style>