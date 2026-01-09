<script setup lang="ts">
import type { Dept } from '#/api/system/dept/model';

import { shallowRef } from 'vue';

import { useVbenModal } from '@vben/common-ui';
import { DictEnum } from '@vben/constants';

import { Descriptions, DescriptionsItem } from 'ant-design-vue';

import { deptInfo } from '#/api/system/dept';
import { renderDict } from '#/utils/render';

const currentDept = shallowRef<Dept | null>(null);

async function handleOpenChange(open: boolean) {
  if (!open) {
    return null;
  }
  modalApi.modalLoading(true);

  const { deptId } = modalApi.getData() as { deptId: number | string };
  const response = await deptInfo(deptId);
  currentDept.value = response;

  modalApi.modalLoading(false);
}

const [BasicModal, modalApi] = useVbenModal({
  onOpenChange: handleOpenChange,
  onClosed() {
    currentDept.value = null;
  },
});
</script>

<template>
  <BasicModal
    :footer="false"
    :fullscreen-button="false"
    title="机构信息"
    class="min-h-[880px] w-[860px]"
    centered
  >
    <Descriptions
      v-if="currentDept"
      size="small"
      :column="2"
      bordered
      :colon="false"
      class="mb-5"
      :label-style="{ width: '16.6%', minWidth: '150px' }"
      :content-style="{ width: '33.4%' }"
    >
      <DescriptionsItem
        v-if="currentDept.parentId && currentDept.parentId !== 0"
        label="上级机构"
        :span="2"
      >
        {{ currentDept.parentName || '-' }}
      </DescriptionsItem>
      <DescriptionsItem label="机构名称" :span="2">
        {{ currentDept.deptName }}
      </DescriptionsItem>
      <DescriptionsItem label="机构简称">
        {{ currentDept.deptSmpname || '-' }}
      </DescriptionsItem>
      <DescriptionsItem label="机构编号">
        {{ currentDept.deptNo || '-' }}
      </DescriptionsItem>
      <DescriptionsItem label="类别编码">
        <component
          :is="renderDict(currentDept.deptCategory, DictEnum.SYS_DEPT_CATEGORY)"
        />
      </DescriptionsItem>
      <DescriptionsItem label="负责人">
        {{ currentDept.leaderName || '-' }}
      </DescriptionsItem>
      <DescriptionsItem label="联系电话">
        {{ currentDept.phone || '-' }}
      </DescriptionsItem>
      <DescriptionsItem label="邮箱">
        {{ currentDept.email || '-' }}
      </DescriptionsItem>
      <DescriptionsItem label="地址" :span="2">
        {{ currentDept.deptAddress || '-' }}
      </DescriptionsItem>
      <DescriptionsItem label="描述" :span="2">
        {{ currentDept.deptDes || '-' }}
      </DescriptionsItem>
    </Descriptions>

    <Descriptions
      v-if="currentDept"
      size="small"
      :column="2"
      bordered
      :colon="false"
      class="mb-5"
      :label-style="{ width: '16.6%', minWidth: '150px' }"
      :content-style="{ width: '33.4%' }"
    >
      <DescriptionsItem label="纳税人识别号">
        {{ currentDept.deptTaxno || '-' }}
      </DescriptionsItem>
      <DescriptionsItem label="纳税人开户行">
        {{ currentDept.deptTaxbank || '-' }}
      </DescriptionsItem>
      <DescriptionsItem label="开户行账号">
        {{ currentDept.deptTaxaccount || '-' }}
      </DescriptionsItem>
      <DescriptionsItem label="收款人">
        {{ currentDept.payee || '-' }}
      </DescriptionsItem>
      <DescriptionsItem label="纳税人类型">
        <component
          :is="renderDict(currentDept.taxpayerType, DictEnum.SYS_TAXPAYER_TYPE)"
        />
      </DescriptionsItem>
      <DescriptionsItem label="交易认定规则">
        <component
          :is="renderDict(currentDept.taxpayerRule, DictEnum.SYS_TAXPAYER_RULE)"
        />
      </DescriptionsItem>
    </Descriptions>

    <Descriptions
      v-if="currentDept"
      size="small"
      :column="2"
      bordered
      :colon="false"
      class="mb-5"
      :label-style="{ width: '16.6%', minWidth: '150px' }"
      :content-style="{ width: '33.4%' }"
    >
      <DescriptionsItem label="法人名称">
        {{ currentDept.legalPersonName || '-' }}
      </DescriptionsItem>
      <DescriptionsItem label="法人号码">
        {{ currentDept.legalPersonCode || '-' }}
      </DescriptionsItem>
      <DescriptionsItem label="机构级别">
        <component
          :is="renderDict(currentDept.instLevel, DictEnum.SYS_INST_LEVEL)"
        />
      </DescriptionsItem>
      <DescriptionsItem label="所属性质">
        <component
          :is="renderDict(currentDept.instProperty, DictEnum.SYS_INST_PROPERTY)"
        />
      </DescriptionsItem>
      <DescriptionsItem label="制度类型">
        <component
          :is="renderDict(currentDept.systemType, DictEnum.SYS_SYSTEM_TYPE)"
        />
      </DescriptionsItem>
      <DescriptionsItem label="邮政编码">
        {{ currentDept.postalCode || '-' }}
      </DescriptionsItem>
      <DescriptionsItem label="传真号码">
        {{ currentDept.instFax || '-' }}
      </DescriptionsItem>
      <DescriptionsItem label="地区代码">
        {{ currentDept.areaCode || '-' }}
      </DescriptionsItem>
      <DescriptionsItem label="金融机构标识码">
        {{ currentDept.financeIdNo || '-' }}
      </DescriptionsItem>
      <DescriptionsItem label="金融机构标准化代码">
        {{ currentDept.standardCode || '-' }}
      </DescriptionsItem>
      <DescriptionsItem label="报告机构编码">
        {{ currentDept.reportInstNo || '-' }}
      </DescriptionsItem>
      <DescriptionsItem label="金融机构许可证号">
        {{ currentDept.financeLicenseNo || '-' }}
      </DescriptionsItem>
      <DescriptionsItem label="14位金融机构代码">
        {{ currentDept.financeCode || '-' }}
      </DescriptionsItem>
    </Descriptions>

    <Descriptions
      v-if="currentDept"
      size="small"
      :column="2"
      bordered
      :colon="false"
      class="mb-5"
      :label-style="{ width: '16.6%', minWidth: '150px' }"
      :content-style="{ width: '33.4%' }"
    >
      <DescriptionsItem label="是否总部特有部门">
        <component :is="renderDict(currentDept.ifHead, DictEnum.SYS_IF_HEAD)" />
      </DescriptionsItem>
      <DescriptionsItem label="是否管理机构特有部门">
        <component
          :is="renderDict(currentDept.ifManage, DictEnum.SYS_IF_MANAGE)"
        />
      </DescriptionsItem>
    </Descriptions>

    <Descriptions
      v-if="currentDept"
      size="small"
      :column="2"
      bordered
      :colon="false"
      :label-style="{ width: '16.6%', minWidth: '150px' }"
      :content-style="{ width: '33.4%' }"
    >
      <DescriptionsItem label="类型">
        <component
          :is="renderDict(currentDept.deptType, DictEnum.SYS_DEPT_TYPE)"
        />
      </DescriptionsItem>
      <DescriptionsItem label="排序">
        {{ currentDept.orderNum }}
      </DescriptionsItem>
      <DescriptionsItem label="状态">
        <component
          :is="renderDict(currentDept.status, DictEnum.SYS_NORMAL_DISABLE)"
        />
      </DescriptionsItem>
      <DescriptionsItem label="新增标志">
        <component
          :is="renderDict(currentDept.addFlag, DictEnum.SYS_ADD_FLAG)"
        />
      </DescriptionsItem>
      <DescriptionsItem label="创建时间">
        {{ currentDept.createTime }}
      </DescriptionsItem>
      <DescriptionsItem label="更新时间">
        {{ currentDept.updateTime || '-' }}
      </DescriptionsItem>
      <DescriptionsItem label="备注" :span="2">
        {{ currentDept.remark || '-' }}
      </DescriptionsItem>
    </Descriptions>
  </BasicModal>
</template>
