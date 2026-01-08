<script setup lang="ts">
import type { ReportDesign } from '#/api/beehive/reportDesign/model';

import { computed, ref, watch } from 'vue';

import { useVbenModal } from '@vben/common-ui';

import {
  Form,
  FormItem,
  InputNumber,
  message,
  Select,
  SelectOption,
  Switch,
} from 'ant-design-vue';

import { getCell, setCell } from '#/api/beehive/reportDesign';

interface CellSettingsModalData {
  caliberId: string;
  selectedCells: Set<string>;
  allRows: ReportDesign.RowData[];
  allCols: ReportDesign.ColData[];
}

const emit = defineEmits<{
  saveSuccess: [];
}>();

// Modal hooks
const [Modal, modalApi] = useVbenModal({
  onOpenChange: async (isOpen) => {
    if (isOpen) {
      const data = modalApi.getData<CellSettingsModalData>();
      if (data) {
        caliberId.value = data.caliberId;
        selectedCells.value = data.selectedCells;
        allRows.value = data.allRows;
        allCols.value = data.allCols;
        await loadCellData();
      }
    }
  },
});

// Data
const loading = ref(false);
const caliberId = ref('');
const selectedCells = ref<Set<string>>(new Set());
const allRows = ref<ReportDesign.RowData[]>([]);
const allCols = ref<ReportDesign.ColData[]>([]);

// Form data
const formData = ref<ReportDesign.CellData>({
  caliberId: '',
  rowId: '',
  colId: '',
  dataType: 'N',
  viewFormat: '',
  precisionNum: -1,
  unit: -1,
  inReport: 'Y',
  readOnly: 'N',
});

// Options
const dataTypeOptions = [
  { value: 'N', label: '数值' },
  { value: 'S', label: '文本' },
];

const viewFormatOptions = [
  { value: '', label: '默认' },
  { value: 'T', label: '千分位' },
  { value: '%', label: '百分比' },
];

const unitOptions = [
  { value: -1, label: '默认' },
  { value: 0, label: '个' },
  { value: 1, label: '十' },
  { value: 2, label: '百' },
  { value: 3, label: '千' },
  { value: 4, label: '万' },
  { value: 5, label: '十万' },
  { value: 6, label: '百万' },
  { value: 7, label: '千万' },
  { value: 8, label: '亿' },
];

const inReportOptions = [
  { value: 'Y', label: '是' },
  { value: 'N', label: '否' },
];

// Computed
const selectedCellsCount = computed(() => selectedCells.value.size);

const modalTitle = computed(() => {
  if (selectedCellsCount.value === 1) {
    return '单元格设置';
  }
  return `单元格设置 (已选中 ${selectedCellsCount.value} 个单元格)`;
});

// Parse cell key to get row and col numbers
function parseCellKey(
  cellKey: string,
): undefined | { col: number; row: number } {
  const match = cellKey.match(/R(\d+)C(\d+)/);
  if (!match) return undefined;
  return {
    row: Number.parseInt(match[1]!, 10),
    col: Number.parseInt(match[2]!, 10),
  };
}

// Get rowId and colId from real row/col numbers
function getRowColIds(rowNum: number, colNum: number) {
  const rowSetting = allRows.value.find((item) => item.realRowNum === rowNum);
  const colSetting = allCols.value.find((item) => item.realColNum === colNum);
  return {
    rowId: rowSetting?.rowId,
    colId: colSetting?.colId,
  };
}

// Load cell data from first selected cell
async function loadCellData() {
  if (selectedCells.value.size === 0) return;

  const firstCellKey = [...selectedCells.value][0]!;
  const parsed = parseCellKey(firstCellKey);
  if (!parsed) {
    message.error('解析单元格ID失败');
    return;
  }

  const { colId, rowId } = getRowColIds(parsed.row, parsed.col);
  if (!rowId || !colId) {
    message.error('无法获取单元格行列信息');
    return;
  }

  loading.value = true;
  try {
    const data = await getCell(caliberId.value, rowId, colId);
    if (data) {
      formData.value = {
        caliberId: caliberId.value,
        rowId,
        colId,
        dataType: data.dataType || 'N',
        viewFormat: data.viewFormat || '',
        precisionNum: data.precisionNum ?? -1,
        unit: data.unit ?? -1,
        inReport: data.inReport || 'Y',
        readOnly: data.readOnly || 'N',
      };
    }
  } catch {
    message.error('获取单元格信息失败');
  } finally {
    loading.value = false;
  }
}

// Save cell settings
async function handleSave() {
  if (selectedCells.value.size === 0) {
    message.warning('请先选择单元格');
    return;
  }

  // Collect all row and col IDs from selected cells
  const rowIds = new Set<string>();
  const colIds = new Set<string>();

  for (const cellKey of selectedCells.value) {
    const parsed = parseCellKey(cellKey);
    if (!parsed) continue;

    const { colId, rowId } = getRowColIds(parsed.row, parsed.col);
    if (rowId && colId) {
      rowIds.add(rowId);
      colIds.add(colId);
    }
  }

  // Build cell data for save
  const cellData: ReportDesign.CellData = {
    ...formData.value,
    caliberId: caliberId.value,
    rowId: rowIds.size === 1 ? [...rowIds][0]! : [...rowIds].join('#'),
    colId: colIds.size === 1 ? [...colIds][0]! : [...colIds].join('#'),
  };

  loading.value = true;
  try {
    await setCell(cellData);
    message.success('保存成功');
    modalApi.close();
    emit('saveSuccess');
  } catch {
    message.error('保存失败');
  } finally {
    loading.value = false;
  }
}

// Reset form when close
watch(
  () => modalApi.getData(),
  () => {
    formData.value = {
      caliberId: '',
      rowId: '',
      colId: '',
      dataType: 'N',
      viewFormat: '',
      precisionNum: -1,
      unit: -1,
      inReport: 'Y',
      readOnly: 'N',
    };
  },
);
</script>

<template>
  <Modal :title="modalTitle">
    <Form :label-col="{ span: 6 }" :wrapper-col="{ span: 18 }" class="p-4">
      <FormItem label="数据类型">
        <Select v-model:value="formData.dataType" placeholder="请选择数据类型">
          <SelectOption
            v-for="opt in dataTypeOptions"
            :key="opt.value"
            :value="opt.value"
          >
            {{ opt.label }}
          </SelectOption>
        </Select>
      </FormItem>

      <FormItem label="显示格式">
        <Select
          v-model:value="formData.viewFormat"
          placeholder="请选择显示格式"
        >
          <SelectOption
            v-for="opt in viewFormatOptions"
            :key="opt.value"
            :value="opt.value"
          >
            {{ opt.label }}
          </SelectOption>
        </Select>
      </FormItem>

      <FormItem label="精度">
        <InputNumber
          v-model:value="formData.precisionNum"
          :max="6"
          :min="-1"
          style="width: 100%"
        />
        <div class="text-xs text-gray-400">-1 表示默认精度</div>
      </FormItem>

      <FormItem label="数据单位">
        <Select v-model:value="formData.unit" placeholder="请选择数据单位">
          <SelectOption
            v-for="opt in unitOptions"
            :key="opt.value"
            :value="opt.value"
          >
            {{ opt.label }}
          </SelectOption>
        </Select>
      </FormItem>

      <FormItem label="是否在报表里">
        <Select v-model:value="formData.inReport" placeholder="请选择">
          <SelectOption
            v-for="opt in inReportOptions"
            :key="opt.value"
            :value="opt.value"
          >
            {{ opt.label }}
          </SelectOption>
        </Select>
      </FormItem>

      <FormItem label="只读">
        <Switch
          v-model:checked="formData.readOnly"
          checked-children="是"
          checked-value="Y"
          un-checked-children="否"
          un-checked-value="N"
        />
      </FormItem>

      <div
        v-if="selectedCellsCount > 1"
        class="mt-3 rounded bg-blue-50 p-3 text-sm text-blue-600"
      >
        提示：批量设置 {{ selectedCellsCount }} 个单元格
      </div>
    </Form>

    <template #footer>
      <div class="flex justify-end gap-2">
        <a-button @click="modalApi.close()">取消</a-button>
        <a-button :loading="loading" type="primary" @click="handleSave">
          保存
        </a-button>
      </div>
    </template>
  </Modal>
</template>
