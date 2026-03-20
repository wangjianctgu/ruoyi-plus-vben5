import request from '@/utils/request'

/********* [全部]的数电蓝票信息 **********/
// 查询数电发票信息列表
export function listBillInfo(query) {
  return request({
    url: '/output/billInfo/list',
    method: 'get',
    params: query
  })
}

// 查询数电发票信息详细
export function getBillInfo(billId) {
  return request({
    url: '/output/billInfo/' + billId,
    method: 'get'
  })
}

// 新增数电发票信息
export function addBillInfo(data) {
  return request({
    url: '/output/billInfo',
    method: 'post',
    data: data
  })
}

// 修改数电发票信息
export function updateBillInfo(data) {
  return request({
    url: '/output/billInfo',
    method: 'put',
    data: data
  })
}

// 删除数电发票信息
export function delBillInfo(billId) {
  return request({
    url: '/output/billInfo/' + billId,
    method: 'delete'
  })
}

// 查询数电发票票样信息详细
export function getBillSample(billId) {
  return request({
    url: '/output/billInfo/sample/' + billId,
    method: 'get'
  })
}
