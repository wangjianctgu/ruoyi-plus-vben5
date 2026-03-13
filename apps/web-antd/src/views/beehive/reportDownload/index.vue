<script setup lang="ts">
import type { RequestResponse } from '@vben/request';

import type { VbenFormProps } from '#/adapter/form';
import type { VxeGridProps } from '#/adapter/vxe-table';

import { onMounted, ref } from 'vue';

import { Page } from '@vben/common-ui';

import { message, Modal, Space } from 'ant-design-vue';
import dayjs from 'dayjs';

import { useVbenVxeGrid } from '#/adapter/vxe-table';
import {
  batchDownloadExcelReports,
  batchDownloadXmlReports,
  getReportGenerationDownloadPageList,
} from '#/api/beehive/reportDownload';
import { listReportSet } from '#/api/beehive/reportSet';
import { downloadByData } from '#/utils/file/download';
import { getSsIdFromPath } from '#/utils/ssid';

import { columns, searchFormSchema } from './data';

const formOptions: VbenFormProps = {
  schema: searchFormSchema,
  commonConfig: {
    labelWidth: 100,
    componentProps: {
      allowClear: true,
    },
  },
  wrapperClass: 'grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4',
};

const gridOptions: VxeGridProps = {
  checkboxConfig: {
    highlight: true,
    reserve: true,
    trigger: 'row',
  },
  columns,
  height: 'auto',
  keepSource: true,
  pagerConfig: {},
  proxyConfig: {
    ajax: {
      query: async ({ page }, formValues = {}) => {
        // 校验必填项
        if (!(formValues as any).reportSetNo || !(formValues as any).dataDate) {
          return { rows: [], total: 0 };
        }

        return await getReportGenerationDownloadPageList({
          pageNum: page.currentPage,
          pageSize: page.pageSize,
          ssId: getSsIdFromPath(), // 动态获取子系统ID
          ...formValues,
        });
      },
    },
  },
  rowConfig: {
    keyField: 'reportNo', // 使用reportNo作为唯一键
  },
  id: 'beehive-report-download-index',
};

const selectedRows = ref<any[]>([]);

function syncSelectedRows() {
  selectedRows.value = tableApi.grid.getCheckboxRecords();
}

const [BasicTable, tableApi] = useVbenVxeGrid({
  formOptions,
  gridOptions,
  gridEvents: {
    checkboxAll: syncSelectedRows,
    checkboxChange: syncSelectedRows,
  },
});

function decodeDownloadFilename(filename: string) {
  try {
    return decodeURIComponent(filename);
  } catch {
    return filename;
  }
}

function getFilenameFromContentDisposition(
  contentDisposition?: string | string[],
) {
  const header = Array.isArray(contentDisposition)
    ? contentDisposition[0]
    : contentDisposition;

  if (!header) {
    return '';
  }

  const matched = header.match(/filename\s*=\s*(?:"([^"]*)"|([^;]*))/i);
  const rawFilename = matched?.[1] ?? matched?.[2];

  if (!rawFilename) {
    return '';
  }

  return decodeDownloadFilename(rawFilename.trim());
}

function resolveDownloadResponse(response: Blob | RequestResponse<Blob>): {
  blob: Blob;
  contentDisposition?: string | string[];
} {
  if (response instanceof Blob) {
    return { blob: response };
  }

  return {
    blob: response.data,
    contentDisposition: response.headers?.['content-disposition'],
  };
}

function getLastMonthLastDay() {
  return dayjs().subtract(1, 'month').endOf('month').format('YYYY-MM-DD');
}

async function loadReportSetOptions() {
  try {
    const response = await listReportSet({});
    // Assuming response is { rows: [], ... } or []
    const rows = response.rows || response;

    // Note: Old project fetched dictionary for fitechRangeName.
    // Here we will use the raw value or just construct label without mapping for now.
    const options = rows.map((item: any) => {
      return {
        displayLabel: `[${item.legalInstNo}]${item.legalInstName}-${item.fitechRangeName}-${item.reportSetName}`,
        reportSetNo: item.reportSetNo,
      };
    });

    tableApi.formApi.updateSchema([
      {
        fieldName: 'reportSetNo',
        componentProps: {
          options,
        },
      },
    ]);

    // Set defaults
    if (options.length > 0) {
      const defaultReportSet = options[0].reportSetNo;
      const defaultDate = getLastMonthLastDay();

      await tableApi.formApi.setValues({
        reportSetNo: defaultReportSet,
        dataDate: defaultDate,
      });

      const formValues = await tableApi.formApi.getValues();
      await tableApi.reload(formValues);
    }
  } catch (error) {
    console.error('Failed to load report sets', error);
  }
}

onMounted(() => {
  loadReportSetOptions();
});

// -- Action Handlers --

async function handleDownloadCommon(
  apiFunc: (
    params: Record<string, any>,
  ) => Promise<Blob | RequestResponse<Blob>>,
  confirmMsg: string,
  isExcel = false,
  specificRows: any[] | null = null,
) {
  const formValues = await tableApi.formApi.getValues();
  if (!formValues.reportSetNo || !formValues.dataDate) {
    message.warning('请确保选择了报文集和数据日期');
    return;
  }

  // If specificRows is provided, we use those IDs. Otherwise we use all (no IDs passed).
  // 有指定行则只下载指定行，否则下载全部
  let reportIds = '';

  if (specificRows) {
    reportIds = specificRows.map((r) => r.reportNo).join(',');
  } else {
    // 针对"全部下载"，我们可以从tableApi获取总数
    // 但实际上如果没有指定行，意味着全部
    // 我们可以从grid proxy信息获取总数，或者只显示"当前条件"
    // API不传reportIds即代表下载当前条件下全部
  }

  Modal.confirm({
    title: '确认',
    content: confirmMsg,
    onOk: async () => {
      const hide = message.loading('正在下载...', 0);
      try {
        const params = {
          ssId: getSsIdFromPath(),
          reportSetNo: formValues.reportSetNo,
          dataDate: formValues.dataDate,
          reportIds: reportIds || undefined,
          // bankId4GF -> 旧代码中，单个下载传递了bankId4GF (instNo)。
          // 批量下载似乎没有传递，除了 handleDownloadXml (单个)。
          // 如果需要可以添加，但批量通常意味着标准分组。
        };

        const response = await apiFunc(params);
        const { blob, contentDisposition } = resolveDownloadResponse(response);

        // 校验文件大小，防止下载空文件
        if (blob.size < 100) {
          message.error('下载的文件无效');
          return;
        }

        // 逻辑：指定项 -> zip? 单个excel -> xlsx?
        // 旧代码：
        // 批量 XML -> zip
        // 单个 XML -> zip (row.reportNo_date.zip)
        // 批量 Excel -> zip
        // 单个 Excel -> xlsx

        let finalFilename = '';
        if (specificRows && specificRows.length === 1 && isExcel) {
          const row = specificRows[0];
          finalFilename = `${row.reportNo}_${row.reportName}_${formValues.dataDate}.xlsx`;
        } else {
          // 默认Zip文件名
          finalFilename = `${formValues.dataDate}_${formValues.reportSetNo}_${isExcel ? 'excel_' : ''}${reportIds ? 'batch' : 'all'}.zip`;
        }

        finalFilename =
          getFilenameFromContentDisposition(contentDisposition) ||
          finalFilename;

        downloadByData(blob, finalFilename);
        message.success('下载成功');
      } catch (error) {
        console.error(error);
        // Error handling for blob response is tricky as usually it just returns blob.
        message.error('下载失败');
      } finally {
        hide();
      }
    },
  });
}

function handleBatchDownloadXml() {
  const rows = tableApi.grid.getCheckboxRecords();
  selectedRows.value = rows;
  if (rows.length === 0) {
    message.warning('请选择要下载的报文');
    return;
  }
  handleDownloadCommon(
    batchDownloadXmlReports,
    `是否确认下载选中的 ${rows.length} 个报文的XML文件？`,
    false,
    rows,
  );
}

function handleDownloadAllXml() {
  // Check if we have data
  // Verify form
  handleDownloadCommon(
    batchDownloadXmlReports,
    `是否确认下载当前查询条件下的全部报文的XML文件？`,
    false,
    null,
  );
}

function handleBatchDownloadExcel() {
  const rows = tableApi.grid.getCheckboxRecords();
  selectedRows.value = rows;
  if (rows.length === 0) {
    message.warning('请选择要下载的报文');
    return;
  }
  handleDownloadCommon(
    batchDownloadExcelReports,
    `是否确认批量下载选中的 ${rows.length} 个报文的Excel文件？`,
    true,
    rows,
  );
}

// Single Row Actions
function handleRowDownloadXml(row: any) {
  handleDownloadCommon(
    batchDownloadXmlReports,
    '是否确认下载该报文的XML文件？',
    false,
    [row],
  );
}

function handleRowDownloadExcel(row: any) {
  handleDownloadCommon(
    batchDownloadExcelReports,
    '是否确认下载该报文的Excel文件？',
    true, // isExcel
    [row],
  );
}
</script>

<template>
  <Page :auto-content-height="true">
    <BasicTable table-title="报文生成下载列表">
      <template #toolbar-tools>
        <Space>
          <a-button
            type="primary"
            :disabled="selectedRows.length === 0"
            @click="handleBatchDownloadXml"
          >
            批量下载XML
          </a-button>
          <a-button
            type="primary"
            ghost
            :disabled="selectedRows.length === 0"
            @click="handleBatchDownloadExcel"
          >
            批量下载Excel
          </a-button>
          <a-button class="warning-btn" @click="handleDownloadAllXml">
            下载全部XML
          </a-button>
        </Space>
      </template>

      <template #reportFreqence="{ row }">
        {{ row.reportFreqence }}
      </template>
      <template #inputStatus="{ row }">
        {{ row.inputStatus }}
      </template>
      <!-- Row Actions -->
      <template #action="{ row }">
        <Space>
          <a-button
            type="link"
            size="small"
            @click.stop="handleRowDownloadXml(row)"
          >
            下载XML
          </a-button>
          <a-button
            type="link"
            size="small"
            @click.stop="handleRowDownloadExcel(row)"
          >
            下载Excel
          </a-button>
        </Space>
      </template>
    </BasicTable>
  </Page>
</template>

<style scoped>
.warning-btn {
  color: #fff;
  background-color: #faad14;
  border-color: #faad14;
}

.warning-btn:hover {
  background-color: #ffc53d;
  border-color: #ffc53d;
}
</style>
