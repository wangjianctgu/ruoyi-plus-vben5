export interface InputRedInvoiceApply {
  billId: string;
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
  taxRate: string;
  billType: string;
  accountStatus: string;
  chosenStatus: string;
  dataSource: string;
  createTime: string;
}
