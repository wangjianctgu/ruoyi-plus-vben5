<script setup lang="ts">
import type { ReportDesign } from '#/api/beehive/reportDesign/model';

import { computed, ref, watch } from 'vue';

import { useVbenModal } from '@vben/common-ui';

import {
  DeleteOutlined,
  PlusOutlined,
  SearchOutlined,
} from '@ant-design/icons-vue';
import {
  Button,
  ButtonGroup,
  Card,
  Col,
  Input,
  message,
  Row,
  Select,
  SelectOption,
  Spin,
  Switch,
  Table,
  TabPane,
  Tabs,
  Tag,
  Textarea,
  Tooltip,
} from 'ant-design-vue';

import {
  getFormula,
  getFunctions,
  getOperationList,
  setFormula,
  testFormula,
} from '#/api/beehive/reportDesign';

interface FormulaModalData {
  caliberId: string;
  rowId: string;
  colId: string;
  rowName?: string;
  colName?: string;
}

interface FormulaItem {
  calcType: string;
  groupId: number;
  content: string;
  contentDesc: string;
  enabled: string;
  systemFlag: string;
}

interface FunctionItem {
  name: string;
  type: string;
  description: string;
  usage: string;
}

interface OperationType {
  operId: string;
  operName: string;
  operType: string;
  maxGroup: number;
  startGroup: number;
}

const emit = defineEmits<{
  saveSuccess: [];
}>();

// Modal hooks
const [Modal, modalApi] = useVbenModal({
  onOpenChange: async (isOpen) => {
    if (isOpen) {
      const data = modalApi.getData<FormulaModalData>();
      if (data) {
        caliberId.value = data.caliberId;
        rowId.value = data.rowId;
        colId.value = data.colId;
        rowName.value = data.rowName || '';
        colName.value = data.colName || '';
        await init();
      }
    }
  },
});

// Data
const loading = ref(false);
const caliberId = ref('');
const rowId = ref('');
const colId = ref('');
const rowName = ref('');
const colName = ref('');

// Tabs
const activeTab = ref<'cell' | 'col' | 'row'>('cell');

// Formulas
const formulas = ref<{
  cell: FormulaItem[];
  col: FormulaItem[];
  row: FormulaItem[];
}>({
  cell: [],
  row: [],
  col: [],
});

// Formula types (from operation list)
const formulaTypes = ref<
  Record<string, { max: number; text: string; type: string; zd: number }>
>({});

// Functions
const functions = ref<FunctionItem[]>([]);
const functionFilter = ref('');
const selectedFunction = ref<FunctionItem | null>(null);

// Current editing formula index
const currentEditIdx = ref<null | number>(null);

// Bottom form
const bottomForm = ref({
  summaryType: '本行',
  org: '本行',
  dataDate: '本期',
});

// Symbols
const symbolList = ['+', '-', '*', '/', '(', ')', '>', '<', '=', '"', '%'];

// Computed
const dialogTitle = computed(() => {
  switch (activeTab.value) {
    case 'cell': {
      return `公式编辑 - 单元格（${rowName.value}${rowName.value && colName.value ? '-' : ''}${colName.value}）`;
    }
    case 'col': {
      return `公式编辑 - 列（${colName.value}）`;
    }
    case 'row': {
      return `公式编辑 - 行（${rowName.value}）`;
    }
    // No default
  }
  return '公式编辑';
});

const filteredFunctions = computed(() => {
  if (!functionFilter.value) return functions.value;
  const filter = functionFilter.value.toLowerCase();
  return functions.value.filter(
    (f: FunctionItem) =>
      f.name.toLowerCase().includes(filter) ||
      f.description.toLowerCase().includes(filter),
  );
});

// Function table columns
const functionColumns = [
  { title: '公式', dataIndex: 'name', width: 80 },
  {
    title: '类型',
    dataIndex: 'type',
    width: 60,
  },
  { title: '说明', dataIndex: 'description', ellipsis: true },
];

// Methods
async function init() {
  loading.value = true;
  try {
    const [operationRes, functionsRes] = await Promise.all([
      getOperationList(),
      getFunctions(),
    ]);

    // Convert operation list to formula types
    const types: Record<
      string,
      { max: number; text: string; type: string; zd: number }
    > = {};
    for (const curr of (operationRes || []) as OperationType[]) {
      types[curr.operId] = {
        text: curr.operName,
        type: curr.operType,
        max: curr.maxGroup,
        zd: curr.startGroup,
      };
    }
    formulaTypes.value = types;

    functions.value = (functionsRes || []).map((f: any) => ({
      name: f.name,
      type: f.type || '',
      description: f.description || '',
      usage: f.usage || f.name,
    }));

    await loadFormulas();
  } catch (error) {
    console.error('Error loading data:', error);
    message.error('加载公式和函数失败！');
  } finally {
    loading.value = false;
  }
}

async function loadFormulas() {
  const res = await getFormula(caliberId.value, rowId.value, colId.value);
  const formulasData: typeof formulas.value = { cell: [], row: [], col: [] };

  (res || []).forEach((f: any) => {
    const groupIdNum = Number(f.groupId);
    const item: FormulaItem = {
      calcType: f.calcType || '',
      groupId: f.groupId,
      content: f.content || '',
      contentDesc: f.contentDesc || f.remark || '',
      enabled: f.enabled || 'Y',
      systemFlag: f.systemFlag || 'N',
    };

    if (groupIdNum >= 0 && groupIdNum <= 999) {
      formulasData.cell.push(item);
    } else if (groupIdNum >= 1000 && groupIdNum <= 1999) {
      formulasData.row.push(item);
    } else if (groupIdNum >= 2000) {
      formulasData.col.push(item);
    }
  });

  formulas.value = formulasData;
}

function addFormula(type: 'cell' | 'col' | 'row') {
  let groupId = 0;
  switch (type) {
    case 'cell': {
      groupId = 1;

      break;
    }
    case 'col': {
      groupId = 2001;

      break;
    }
    case 'row': {
      groupId = 1001;

      break;
    }
    // No default
  }

  formulas.value[type].push({
    calcType: '',
    groupId,
    content: '',
    contentDesc: '',
    enabled: 'Y',
    systemFlag: 'N',
  });
}

function deleteFormula(type: 'cell' | 'col' | 'row', idx: number) {
  formulas.value[type].splice(idx, 1);
}

function handleFunctionClick(record: FunctionItem) {
  selectedFunction.value = record;
}

function handleFunctionDoubleClick(record: FunctionItem) {
  insertFunction(record);
}

function insertFunction(func: FunctionItem) {
  const idx = currentEditIdx.value ?? 0;
  const currentFormulas = formulas.value[activeTab.value];
  if (currentFormulas[idx]) {
    currentFormulas[idx].content += func.usage;
  }
  selectedFunction.value = func;
}

function insertSymbol(symbol: string) {
  const idx = currentEditIdx.value ?? 0;
  const currentFormulas = formulas.value[activeTab.value];
  if (currentFormulas[idx]) {
    currentFormulas[idx].content += symbol;
  }
}

function toHalfWidth() {
  const idx = currentEditIdx.value ?? 0;
  const formula = formulas.value[activeTab.value][idx];
  if (formula?.content) {
    // Convert full-width characters to half-width
    formula.content = formula.content.replaceAll(
      /[！＂＃＄％＆＇（）＊＋，－．／：；＜＝＞＠［＼］＾＿｀｛｜｝～]/g,
      (s: string) => String.fromCodePoint((s.codePointAt(0) ?? 0) - 0xFEE0),
    );
  }
}

async function handleTest() {
  const allFormulas = [
    ...formulas.value.cell,
    ...formulas.value.row,
    ...formulas.value.col,
  ].map((f) => ({
    ...f,
    caliberId: caliberId.value,
    rowId: rowId.value,
    colId: colId.value,
  }));

  try {
    const res = await testFormula(
      allFormulas as ReportDesign.Formula[],
      caliberId.value,
      rowId.value,
      colId.value,
    );
    message.success(res === 'true' ? '公式定义正确！' : res);
  } catch {
    message.error('公式测试失败');
  }
}

async function handleSave() {
  const allFormulas = [
    ...formulas.value.cell,
    ...formulas.value.row,
    ...formulas.value.col,
  ].map((f) => ({
    ...f,
    caliberId: caliberId.value,
    rowId: rowId.value,
    colId: colId.value,
  }));

  // Validate that all formulas have a type selected
  const incompleteFormula = allFormulas.find((formula) => !formula.calcType);
  if (incompleteFormula) {
    message.warning('请为所有公式选择公式类型！');
    return;
  }

  loading.value = true;
  try {
    await setFormula(
      allFormulas as ReportDesign.Formula[],
      caliberId.value,
      rowId.value,
      colId.value,
    );
    message.success('保存成功');
    emit('saveSuccess');
  } catch {
    message.error('保存失败');
  } finally {
    loading.value = false;
  }
}

function getFormulaGroupType(groupId: number): string {
  if (groupId >= 1000 && groupId <= 1999) {
    return '行公式';
  } else if (groupId >= 2000) {
    return '列公式';
  }
  return '';
}

function getTagColor(type: string): string {
  const typeMap: Record<string, string> = {
    calc: 'processing',
    total: 'success',
    verify: 'warning',
    IF: 'processing',
    abnormity: 'error',
    yz: 'error',
  };
  return typeMap[type] || 'default';
}

// Reset when modal closes
watch(
  () => modalApi.getData(),
  () => {
    formulas.value = { cell: [], row: [], col: [] };
    activeTab.value = 'cell';
    currentEditIdx.value = null;
    selectedFunction.value = null;
    functionFilter.value = '';
  },
);
</script>

<template>
  <Modal :title="dialogTitle" class="w-[1300px]">
    <Spin :spinning="loading">
      <div
        class="formula-main flex gap-6"
        style="height: calc(80vh - 200px); max-height: 600px"
      >
        <!-- Left: Formula Editor -->
        <div class="formula-left flex min-w-[400px] flex-[2] flex-col">
          <Tabs v-model:active-key="activeTab">
            <TabPane key="cell" tab="单元格公式" />
            <TabPane key="row" tab="行公式" />
            <TabPane key="col" tab="列公式" />
          </Tabs>

          <div class="mb-3">
            <Button type="primary" @click="addFormula(activeTab)">
              <template #icon><PlusOutlined /></template>
              添加公式
            </Button>
          </div>

          <div class="formula-card-list flex-1 space-y-3 overflow-y-auto">
            <Card
              v-for="(formula, idx) in formulas[activeTab]"
              :key="idx"
              size="small"
              class="formula-card"
            >
              <div
                class="formula-header mb-3 flex flex-wrap items-center gap-3"
              >
                <Switch
                  v-model:checked="formula.enabled"
                  checked-children="启用"
                  checked-value="Y"
                  un-checked-children="禁用"
                  un-checked-value="N"
                />

                <div class="flex items-center gap-1">
                  <Switch
                    v-model:checked="formula.systemFlag"
                    checked-children="制度公式"
                    checked-value="Y"
                    un-checked-children="普通公式"
                    un-checked-value="N"
                  />
                  <Tooltip title="制度公式在制度升级时不会被拷贝到新口径!">
                    <WarningOutlined class="cursor-help text-yellow-500" />
                  </Tooltip>
                </div>

                <Tag v-if="getFormulaGroupType(formula.groupId)" color="blue">
                  {{ getFormulaGroupType(formula.groupId) }}
                </Tag>

                <Select
                  v-model:value="formula.calcType"
                  placeholder="公式类型"
                  style="width: 140px"
                  allow-clear
                >
                  <SelectOption
                    v-for="(v, k) in formulaTypes"
                    :key="k"
                    :value="k"
                  >
                    {{ v.text }}
                  </SelectOption>
                </Select>

                <Button
                  danger
                  type="primary"
                  size="small"
                  @click="deleteFormula(activeTab, idx)"
                >
                  <template #icon><DeleteOutlined /></template>
                  删除
                </Button>
              </div>

              <Textarea
                v-model:value="formula.content"
                :rows="2"
                placeholder="请输入公式"
                class="mb-2"
                @focus="currentEditIdx = idx"
              />

              <Textarea
                v-model:value="formula.contentDesc"
                :rows="1"
                placeholder="请输入公式描述"
              />
            </Card>

            <div
              v-if="formulas[activeTab].length === 0"
              class="py-10 text-center text-gray-400"
            >
              请通过上方按钮添加公式！
            </div>
          </div>
        </div>

        <!-- Right: Functions -->
        <div
          class="formula-right flex min-w-[380px] max-w-[450px] flex-1 flex-col"
        >
          <Input
            v-model:value="functionFilter"
            placeholder="筛选函数"
            class="mb-3"
            allow-clear
          >
            <template #prefix>
              <SearchOutlined />
            </template>
          </Input>

          <Table
            :columns="functionColumns"
            :data-source="filteredFunctions"
            :pagination="{ pageSize: 10, size: 'small' }"
            :scroll="{ y: 350 }"
            size="small"
            row-key="name"
            :row-class-name="
              (record) =>
                selectedFunction?.name === record.name
                  ? 'ant-table-row-selected'
                  : ''
            "
            @row-click="handleFunctionClick"
            @row-dblclick="handleFunctionDoubleClick"
          >
            <template #bodyCell="{ column, text }">
              <template v-if="column.dataIndex === 'type'">
                <Tag :color="getTagColor(text)">{{ text }}</Tag>
              </template>
            </template>
          </Table>

          <div
            v-if="selectedFunction"
            class="mt-4 rounded border-l-4 border-blue-500 bg-blue-50 p-4"
          >
            <div class="mb-1 font-bold text-blue-600">
              用法：
              <code class="rounded bg-blue-100 px-2 py-1 text-lg">
                {{ selectedFunction.usage }}
              </code>
            </div>
            <div class="text-sm text-gray-600">
              {{ selectedFunction.description }}
            </div>
          </div>
        </div>
      </div>

      <!-- Bottom Bar -->
      <div class="formula-bottom mt-4 border-t pt-4">
        <Row :gutter="12" class="mb-3">
          <Col :span="5">
            <Select
              v-model:value="bottomForm.summaryType"
              placeholder="汇总关系"
              style="width: 100%"
            >
              <SelectOption value="本行">本行</SelectOption>
              <SelectOption value="全部">全部</SelectOption>
            </Select>
          </Col>
          <Col :span="5">
            <Select
              v-model:value="bottomForm.org"
              placeholder="机构"
              style="width: 100%"
            >
              <SelectOption value="本行">本行</SelectOption>
              <SelectOption value="全部">全部</SelectOption>
            </Select>
          </Col>
          <Col :span="5">
            <Select
              v-model:value="bottomForm.dataDate"
              placeholder="数据时间"
              style="width: 100%"
            >
              <SelectOption value="本期">本期</SelectOption>
              <SelectOption value="全部">全部</SelectOption>
            </Select>
          </Col>
          <Col :span="9">
            <ButtonGroup>
              <Button
                v-for="s in symbolList"
                :key="s"
                size="small"
                @click="insertSymbol(s)"
              >
                {{ s }}
              </Button>
            </ButtonGroup>
          </Col>
        </Row>

        <div class="flex justify-center gap-4">
          <Button @click="toHalfWidth">全角转半角</Button>
          <Button type="primary" @click="handleTest">测试</Button>
          <Button type="primary" @click="handleSave">保存</Button>
          <Button @click="modalApi.close()">关闭</Button>
        </div>
      </div>
    </Spin>

    <template #footer>
      <span></span>
    </template>
  </Modal>
</template>

<style scoped>
.formula-card {
  background: linear-gradient(135deg, #fafcff 0%, #f0f5ff 100%);
  border: 1px solid #e6f0fa;
  border-radius: 8px;
}

.formula-card:hover {
  box-shadow: 0 2px 8px rgb(64 158 255 / 10%);
}

:deep(.ant-table-row-selected) {
  background-color: #e6f7ff !important;
}

:deep(.ant-table-row:hover) {
  cursor: pointer;
}
</style>

<style>
/* 暗黑模式适配 */
html.dark .formula-card {
  background: linear-gradient(135deg, #1f1f1f 0%, #262626 100%);
  border-color: #424242;
}

html.dark .formula-card:hover {
  box-shadow: 0 2px 8px rgb(24 144 255 / 20%);
}

/* 函数用法提示区域暗黑模式 */
html.dark .bg-blue-50 {
  background-color: rgb(24 144 255 / 10%) !important;
}

html.dark .bg-blue-100 {
  background-color: rgb(24 144 255 / 20%) !important;
}

html.dark .text-blue-600 {
  color: #69b1ff !important;
}

html.dark .text-gray-600 {
  color: rgb(255 255 255 / 65%) !important;
}

html.dark .text-gray-400 {
  color: rgb(255 255 255 / 45%) !important;
}

html.dark .border-blue-500 {
  border-color: #1890ff !important;
}

/* 表格选中行暗黑模式 */
html.dark .ant-table-row-selected {
  background-color: rgb(24 144 255 / 20%) !important;
}
</style>
