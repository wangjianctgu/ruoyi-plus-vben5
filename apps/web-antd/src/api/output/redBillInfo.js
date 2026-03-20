import request from '@/utils/request'

/********* 数电红冲申请-[已开票]的数电蓝票 **********/
// 数电红冲申请-查询-[已开票]的数电蓝票信息列表
export function listRedApplyBillInfo(query) {
  return request({
    url: '/output/redBillInfo/redApply/list',
    method: 'get',
    params: query
  })
}

// 数电红冲申请-查询-[已开票]的数电蓝票信息详细
export function getRedApplyBillInfo(billId) {
  return request({
    url: '/output/redBillInfo/redApply/' + billId,
    method: 'get'
  })
}

// 数电红冲申请-红冲申请-[已开票]的数电蓝票
export function redApplyBillInfo(billId) {
  return request({
    url: '/output/redBillInfo/redApply/' + billId,
    method: 'put'
  })
}

/********* 数电红冲审核-[红冲申请待审核]的数电红票 **********/
// 数电红冲审核-查询-[红冲申请待审核]的数电红票信息列表
export function listRedCheckBillInfo(query) {
  return request({
    url: '/output/redBillInfo/redCheck/list',
    method: 'get',
    params: query
  })
}

// 数电红冲审核-查询-[红冲申请待审核]的数电红票信息详细
export function getRedCheckBillInfo(billId) {
  return request({
    url: '/output/redBillInfo/redCheck/' + billId,
    method: 'get'
  })
}

// 数电红冲审核-审核通过-[红冲申请待审核]的数电红票信息
export function redCheckAgreeBillInfo(billId) {
  return request({
    url: '/output/redBillInfo/redCheck/redCheckAgree/' + billId,
    method: 'put'
  })
}

// 数电红冲审核-审核拒绝-[红冲申请待审核]的数电红票信息
export function redCheckRefuseBillInfo(query) {
  return request({
    url: '/output/redBillInfo/redCheck/redCheckRefuse',
    method: 'put',
    params: query
  })
}



/********* 数电红票红冲-[红冲申请已审核待红冲]的数电红票 **********/
// 数电红票红冲-查询[红冲申请已审核待红冲]的数电红票信息列表
export function listRedFlushBillInfo(query) {
  return request({
    url: '/output/redBillInfo/redFlush/list',
    method: 'get',
    params: query
  })
}

// 数电红票红冲-查询-[红冲申请已审核待红冲]的数电红票信息详细
export function getRedFlushBillInfo(billId) {
  return request({
    url: '/output/redBillInfo/redFlush/' + billId,
    method: 'get'
  })
}

//数电红票红冲-红字确认单查询
export function getVerifySheet(data) {
  return request({
    url: '/output/redBillInfo/redFlush/getVerifySheet',
    method: 'post',
    data: data
  })
}

// 数电红票红冲-红冲-[红冲申请已审核待红冲]的数电红票信息
export function redFlushAgreeBillInfo(billId) {
  return request({
    url: '/output/redBillInfo/redFlush/redFlushAgree/' + billId,
    method: 'put',
    timeout: 60000
  })
}

// 数电红票红冲-红字确认单确认-[红冲申请已审核待红冲]的数电红票信息
export function redFlushVerify(data) {
  return request({
    url: '/output/redBillInfo/redFlush/verify',
    method: 'put',
    data:data,
    timeout: 60000
  })
}

// 数电红票红冲-撤销-[红冲申请已审核待红冲]的数电红票信息
export function redFlushRefuseBillInfo(billId) {
  return request({
    url: '/output/redBillInfo/redFlush/redFlushRefuse/' + billId,
    method: 'put'
  })
}


/********* 数电红冲开票-[红冲待开票]的数电红票信息 **********/
// 数电红冲开票-查询[红冲待开票]的数电红票信息列表
export function listRedInvoiceBillInfo(query) {
  return request({
    url: '/output/redBillInfo/redInvoice/list',
    method: 'get',
    params: query
  })
}

// 数电红冲开票-查询[红冲待开票]的数电红票信息详细
export function getRedInvoiceBillInfo(billId) {
  return request({
    url: '/output/redBillInfo/redInvoice/' + billId,
    method: 'get'
  })
}

// 数电红冲开票-开票-[红冲待开票]的数电红票信息
export function redInvoiceAgreeBillInfo(billId) {
  return request({
    url: '/output/redBillInfo/redInvoice/redInvoiceAgree/' + billId,
    method: 'put',
    timeout: 60000
  })
}

// 数电红冲开票-撤回-[红冲待开票]的数电红票信息
export function redInvoiceRefuseBillInfo(redInvoiceRefuseParams) {
  return request({
    url: '/output/redBillInfo/redInvoice/redInvoiceRefuse',
    method: 'put',
    params: redInvoiceRefuseParams,
    timeout: 60000
  })
}


/********* 数电红票完成-[红冲开票完成]的数电红票 **********/
// 数电红冲开票完成-查询[开票完成]的数电红票信息列表
export function listRedCompleteBillInfo(query) {
  return request({
    url: '/output/redBillInfo/redComplete/list',
    method: 'get',
    params: query
  })
}

// 数电红票完成-查询[红冲开票完成]的数电红票信息详细
export function getRedCompleteBillInfo(billId) {
  return request({
    url: '/output/redBillInfo/redComplete/' + billId,
    method: 'get'
  })
}

// 数电红票完成-重开-[红冲开票完成]的数电红票信息
export function redCompleteAgainBillInfo(billId) {
  return request({
    url: '/output/redBillInfo/redComplete/redCompleteAgain/' + billId,
    method: 'put',
    timeout: 60000
  })
}

// 下载-[开票完成]的数电蓝票信息
export function redCompleteDownloadBillInfo(getInvoicePdfOfdParams) {
  return request({
    url: '/output/redBillInfo/redComplete/redCompleteDownload',
    method: 'put',
    params: getInvoicePdfOfdParams,
    timeout: 60000
  })
}





