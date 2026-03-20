import request from '@/utils/request'

// 查询数电发票明细列表
export function listBillItemInfo(query) {
  return request({
    url: '/output/billItemInfo/list',
    method: 'get',
    params: query
  })
}

// 查询数电发票明细详细
export function getBillItemInfo(billItemId) {
  return request({
    url: '/output/billItemInfo/' + billItemId,
    method: 'get'
  })
}

// 新增数电发票明细
export function addBillItemInfo(data) {
  return request({
    url: '/output/billItemInfo',
    method: 'post',
    data: data
  })
}

// 修改数电发票明细
export function updateBillItemInfo(data) {
  return request({
    url: '/output/billItemInfo',
    method: 'put',
    data: data
  })
}

// 删除数电发票明细
export function delBillItemInfo(billItemId) {
  return request({
    url: '/output/billItemInfo/' + billItemId,
    method: 'delete'
  })
}