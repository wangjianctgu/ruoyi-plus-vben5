export interface InputRedInvoiceApply {
  billCode: string;
  billNo: string;
  paperBillNo: string;
  billDate: string;
  sellerTaxno: string;
  sellerName: string;
  buyerTaxno: string;
  buyerName: string;
  amountIncome: number;
  amountTax: number;
  taxRate: number;
  amountTotal: number;
  billType: string;
  accountStatus: string;
  chosenStatus: string;
  dataSource: string;
  createTime: string;
}
