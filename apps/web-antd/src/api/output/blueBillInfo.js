import request from '@/utils/request'

/********* [蓝票编辑]的数电蓝票信息 **********/
// 查询[蓝票编辑]的数电蓝票信息列表
export function listEditBillInfo(query) {
  return request({
    url: '/output/blueBillInfo/edit/list',
    method: 'get',
    params: query
  })
}

// 查询[蓝票编辑]的数电蓝票信息详细
export function getEditBillInfo(billId) {
  return request({
    url: '/output/blueBillInfo/edit/' + billId,
    method: 'get'
  })
}

// 修改[蓝票编辑]的数电蓝票信息
export function updateEditBillInfo(data) {
  return request({
    url: '/output/blueBillInfo/edit',
    method: 'put',
    data: data
  })
}

// 提交-[蓝票编辑]的数电蓝票信息
export function editCommitBillInfo(billId) {
  return request({
    url: '/output/blueBillInfo/edit/commit/' + billId,
    method: 'put'
  })
}

//蓝票编辑-撤销
export function editUndoBillInfo(billId) {
  return request({
    url: '/output/blueBillInfo/edit/undo/' + billId,
    method: 'put'
  })
}

/********* [蓝票审核]的数电蓝票信息 **********/

// 查询[蓝票审核]的数电蓝票信息列表
export function listCheckBillInfo(query) {
  return request({
    url: '/output/blueBillInfo/check/list',
    method: 'get',
    params: query
  })
}

// 查询[蓝票审核]的数电蓝票信息详细
export function getCheckBillInfo(billId) {
  return request({
    url: '/output/blueBillInfo/check/' + billId,
    method: 'get'
  })
}

// 审核通过-[蓝票审核]的数电蓝票信息
export function checkAgreeBillInfo(billId) {
  return request({
    url: '/output/blueBillInfo/check/checkAgree/' + billId,
    method: 'put'
  })
}

// 审核拒绝-[蓝票审核(新增待审核｜修改待审核)]的数电蓝票信息
export function checkRefuseBillInfo(query) {
  return request({
    url: '/output/blueBillInfo/check/checkRefuse',
    method: 'put',
    params: query
  })
}

/********* [待开票]的数电蓝票信息 **********/
// 查询[待开票]的数电蓝票信息列表
export function listInvoiceBillInfo(query) {
  return request({
    url: '/output/blueBillInfo/invoice/list',
    method: 'get',
    params: query
  })
}

// 查询[待开票]的数电蓝票信息详细
export function getInvoiceBillInfo(billId) {
  return request({
    url: '/output/blueBillInfo/invoice/' + billId,
    method: 'get'
  })
}

// 开票-[待开票]的数电蓝票信息
export function invoiceAgreeBillInfo(billId) {
  return request({
    url: '/output/blueBillInfo/invoice/invoiceAgree/' + billId,
    method: 'put',
    timeout: 60000
  })
}

// 撤销-[待开票]的数电蓝票信息
export function invoiceRefuseBillInfo(billId) {
  return request({
    url: '/output/blueBillInfo/invoice/invoiceRefuse/' + billId,
    method: 'put'
  })
}


/********* [开票完成]的数电蓝票信息 **********/
// 查询[开票完成]的数电蓝票信息列表
export function listCompleteBillInfo(query) {
  return request({
    url: '/output/blueBillInfo/complete/list',
    method: 'get',
    params: query
  })
}

// 查询[开票完成]的数电蓝票信息详细
export function getCompleteBillInfo(billId) {
  return request({
    url: '/output/blueBillInfo/complete/' + billId,
    method: 'get'
  })
}

// 重开-[开票完成]的数电蓝票信息
export function completeAgainBillInfo(billId) {
  return request({
    url: '/output/blueBillInfo/complete/completeAgain/' + billId,
    method: 'put'
  })
}

// 下载-[开票完成]的数电蓝票信息
export function completeDownloadBillInfo(getInvoicePdfOfdParams) {
  return request({
    url: '/output/blueBillInfo/complete/completeDownload',
    method: 'put',
    params: getInvoicePdfOfdParams,
    timeout: 60000
  })
}
