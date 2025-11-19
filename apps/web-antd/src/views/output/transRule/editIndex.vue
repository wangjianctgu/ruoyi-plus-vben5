<script setup lang="ts">
import type { VbenFormProps } from '@vben/common-ui';

import type { VxeGridProps } from '#/adapter/vxe-table';
import type { TransRule } from '#/api/output/transRule/model';

import { Page, useVbenModal } from '@vben/common-ui';
import { getVxePopupContainer } from '@vben/utils';

import { Modal, Popconfirm, Space } from 'ant-design-vue';

import { useVbenVxeGrid, vxeCheckboxChecked } from '#/adapter/vxe-table';
import {
  transRuleEditList,
  transRuleEditExport,
} from '#/api/output/transRule';
import { commonDownloadExcel } from '#/utils/file/download';

import transRuleModal from './transRule-modal.vue';
import { columns, querySchema } from './data';

const formOptions: VbenFormProps = {
  commonConfig: {
    labelWidth: 100,
    componentProps: {
      allowClear: true,
    },
  },
  schema: querySchema(),
  wrapperClass: 'grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4',
};

const gridOptions: VxeGridProps = {
  checkboxConfig: {
    highlight: true,
    reserve: true,
  },
  columns,
  height: 'auto',
  keepSource: true,
  pagerConfig: {},
  proxyConfig: {
    ajax: {
      query: async ({ page }, formValues = {}) => {
        return await transRuleEditList({
          pageNum: page.currentPage,
          pageSize: page.pageSize,
          ...formValues,
        });
      },
    },
  },
  rowConfig: {
    keyField: 'transRuleId',
  },
  id: 'output-transRule-edit',
};

const [BasicTable, tableApi] = useVbenVxeGrid({
  formOptions,
  gridOptions,
});
const [TransRuleModal, modalApi] = useVbenModal({
  connectedComponent: transRuleModal,
});

function handleEdit(record: TransRule) {
  modalApi.setData({ id: record.transRuleId, updataType: 'edit' });
  modalApi.open();
}

function handleDownloadExcel() {
  commonDownloadExcel(
    transRuleEditExport,
    '编辑中的交易规则',
    tableApi.formApi.form.values,
    {},
  );
}
</script>

<template>
  <Page :auto-content-height="true">
    <BasicTable table-title="编辑中的交易规则列表">
      <template #toolbar-tools>
        <Space>
          <a-button
            v-access:code="['output:transRule:editExport']"
            @click="handleDownloadExcel"
          >
            {{ $t('pages.common.export') }}
          </a-button>
        </Space>
      </template>
      <template #action="{ row }">
        <Space>
          <ghost-button
            v-access:code="['output:transRule:editEdit']"
            @click.stop="handleEdit(row)"
          >
            {{ $t('pages.common.edit') }}
          </ghost-button>
        </Space>
      </template>
    </BasicTable>
    <TransRuleModal @reload="tableApi.query()" />
  </Page>
</template>
