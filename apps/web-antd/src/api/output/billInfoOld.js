import request from '@/utils/request'

// 查询旧系统发票管理列表
export function listBillInfoOld(query) {
  return request({
    url: '/output/billInfoOld/list',
    method: 'get',
    params: query
  })
}

// 查询旧系统发票管理详细
export function getBillInfoOld(fpqqlsh) {
  return request({
    url: '/output/billInfoOld/' + fpqqlsh,
    method: 'get'
  })
}

// 新增旧系统发票管理
export function addBillInfoOld(data) {
  return request({
    url: '/output/billInfoOld',
    method: 'post',
    data: data
  })
}

// 修改旧系统发票管理
export function updateBillInfoOld(data) {
  return request({
    url: '/output/billInfoOld',
    method: 'put',
    data: data
  })
}

// 删除旧系统发票管理
export function delBillInfoOld(fpqqlsh) {
  return request({
    url: '/output/billInfoOld/' + fpqqlsh,
    method: 'delete'
  })
}