<script setup lang="ts">
import {
  nextTick,
  onBeforeUnmount,
  onMounted,
  ref,
  useSlots,
  watch,
} from 'vue';

import {
  FullscreenExitOutlined,
  FullscreenOutlined,
  HolderOutlined,
  MinusOutlined,
  PlusOutlined,
} from '@ant-design/icons-vue';
import { Button, Spin } from 'ant-design-vue';

// Props
interface Props {
  /** 报表 HTML 内容 */
  reportHtml?: string;
  /** 是否显示加载状态 */
  loading?: boolean;
  /** 加载提示文本 */
  loadingText?: string;
  /** 是否显示工具栏 */
  showToolbar?: boolean;
  /** 是否启用缩放功能 */
  enableZoom?: boolean;
  /** 初始缩放级别 */
  initialZoom?: number;
  /** 最小缩放级别 */
  minZoom?: number;
  /** 最大缩放级别 */
  maxZoom?: number;
  /** 缩放步长 */
  zoomStep?: number;
  /** 是否启用行列调节 */
  enableResize?: boolean;
}

const props = withDefaults(defineProps<Props>(), {
  reportHtml: '',
  loading: false,
  loadingText: '报表渲染中...',
  showToolbar: true,
  enableZoom: true,
  initialZoom: 100,
  minZoom: 50,
  maxZoom: 200,
  zoomStep: 10,
  enableResize: true,
});

// Emits
const emit = defineEmits<{
  /** 单元格点击 */
  cellClick: [data: { cell: HTMLTableCellElement; col: number; row: number }];
  /** 单元格双击 */
  cellDblClick: [
    data: { cell: HTMLTableCellElement; col: number; row: number },
  ];
  /** 容器点击事件 */
  containerClick: [event: MouseEvent];
  /** 输入框值变化 */
  inputChange: [
    data: {
      cell: HTMLTableCellElement;
      currentValue: string;
      input: HTMLInputElement;
      isChanged: boolean;
      originalValue: string;
    },
  ];
  /** 输入框初始化完成 */
  inputsAttached: [inputs: NodeListOf<HTMLInputElement>];
  /** 报表内容初始化完成 */
  reportInitialized: [container: HTMLElement];
  /** 调节完成 */
  resizeComplete: [];
  /** 工具栏切换 */
  toolbarToggle: [visible: boolean];
  /** 缩放级别变化 */
  zoomChange: [level: number];
}>();

// Slots
const slots = useSlots();

// Refs
const reportContainer = ref<HTMLElement | null>(null);
const zoomLevel = ref(props.initialZoom);
const toolbarVisible = ref(true);

// 拖动相关
const isDragging = ref(false);
const hasMoved = ref(false);
const toolbarX = ref(20);
const toolbarY = ref(20);
const dragStartX = ref(0);
const dragStartY = ref(0);
const initialMouseX = ref(0);
const initialMouseY = ref(0);

// 调节相关
const isResizing = ref(false);
const resizeType = ref<'' | 'col' | 'row'>('');
const resizeIndex = ref(-1);
const resizeStartPos = ref(0);
const resizeStartSize = ref(0);

// 计算属性
const hasCustomTools = (): boolean => {
  return !!(slots['toolbar-left'] || slots['toolbar-right']);
};

const toolbarStyle = (): Record<string, string> => {
  return {
    right: `${toolbarX.value}px`,
    bottom: `${toolbarY.value}px`,
  };
};

// 初始化报表内容
function initializeReportContent(): void {
  if (reportContainer.value) {
    emit('reportInitialized', reportContainer.value);
    attachInputListeners();
    if (props.enableResize) {
      setTimeout(() => {
        initTableResize();
      }, 0);
    }
  }
}

// 添加输入框监听器
function attachInputListeners(): void {
  if (!reportContainer.value) return;

  const inputs =
    reportContainer.value.querySelectorAll<HTMLInputElement>(
      'input[type="text"]',
    );
  for (const input of inputs) {
    input.removeEventListener('input', handleInputChange);
    input.removeEventListener('change', handleInputChange);
    input.addEventListener('input', handleInputChange);
    input.addEventListener('change', handleInputChange);
  }

  emit('inputsAttached', inputs);
}

// 处理输入变化
function handleInputChange(event: Event): void {
  const input = event.target as HTMLInputElement;
  if (!input || input.tagName !== 'INPUT') return;

  const cell = input.closest('td') as HTMLTableCellElement | null;
  if (!cell) return;

  const originalValue = input.dataset.original || '0';
  const currentValue = input.value || '0';

  emit('inputChange', {
    input,
    cell,
    originalValue,
    currentValue,
    isChanged: originalValue !== currentValue,
  });
}

// 缩放功能
function zoomIn(): void {
  if (zoomLevel.value < props.maxZoom) {
    zoomLevel.value += props.zoomStep;
    emit('zoomChange', zoomLevel.value);
  }
}

function zoomOut(): void {
  if (zoomLevel.value > props.minZoom) {
    zoomLevel.value -= props.zoomStep;
    emit('zoomChange', zoomLevel.value);
  }
}

function resetZoom(): void {
  zoomLevel.value = props.initialZoom;
  emit('zoomChange', zoomLevel.value);
}

function setZoom(level: number): void {
  if (level >= props.minZoom && level <= props.maxZoom) {
    zoomLevel.value = level;
    emit('zoomChange', zoomLevel.value);
  }
}

// 获取报表容器
function getReportContainer(): HTMLElement | null {
  return reportContainer.value;
}

// 获取所有输入框
function getAllInputs(): NodeListOf<HTMLInputElement> | null {
  if (!reportContainer.value) return null;
  return reportContainer.value.querySelectorAll<HTMLInputElement>(
    'input[type="text"]',
  );
}

// 高亮单元格
function highlightCell(
  selector: string,
  type: 'changed' | 'error' | 'warning' = 'warning',
): void {
  if (!reportContainer.value) return;

  const cell = reportContainer.value.querySelector(selector);
  if (cell) {
    cell.classList.remove('cell-changed', 'cell-error', 'cell-warning');
    cell.classList.add(`cell-${type}`);
  }
}

// 清除单元格高亮
function clearCellHighlight(selector: string): void {
  if (!reportContainer.value) return;

  const cell = reportContainer.value.querySelector(selector);
  if (cell) {
    cell.classList.remove('cell-changed', 'cell-error', 'cell-warning');
  }
}

// 清除所有高亮
function clearAllHighlights(): void {
  if (!reportContainer.value) return;

  const cells = reportContainer.value.querySelectorAll(
    '.cell-changed, .cell-error, .cell-warning',
  );
  for (const cell of cells) {
    cell.classList.remove('cell-changed', 'cell-error', 'cell-warning');
  }
}

// 处理容器点击
function handleContainerClick(event: MouseEvent): void {
  emit('containerClick', event);

  // 处理单元格点击
  const target = event.target as HTMLElement;
  const cell =
    target.tagName === 'TD'
      ? (target as HTMLTableCellElement)
      : (target.closest('td') as HTMLTableCellElement | null);

  if (cell) {
    const rowElement = cell.parentNode as HTMLTableRowElement | null;
    const row = rowElement?.rowIndex ?? 0;
    const colAttr = cell.getAttribute('c');
    const col = colAttr ? Number.parseInt(colAttr, 10) : cell.cellIndex;

    emit('cellClick', { cell, row, col });
  }
}

// 处理容器双击
function handleContainerDblClick(event: MouseEvent): void {
  const target = event.target as HTMLElement;
  const cell =
    target.tagName === 'TD'
      ? (target as HTMLTableCellElement)
      : (target.closest('td') as HTMLTableCellElement | null);

  if (cell) {
    const rowElement = cell.parentNode as HTMLTableRowElement | null;
    const row = rowElement?.rowIndex ?? 0;
    const colAttr = cell.getAttribute('c');
    const col = colAttr ? Number.parseInt(colAttr, 10) : cell.cellIndex;

    emit('cellDblClick', { cell, row, col });
  }
}

// 切换工具栏
function toggleToolbar(): void {
  toolbarVisible.value = !toolbarVisible.value;
  localStorage.setItem(
    'reportDisplayToolbarExpanded',
    toolbarVisible.value.toString(),
  );
  emit('toolbarToggle', toolbarVisible.value);
}

// 拖动功能
function startDrag(event: MouseEvent | TouchEvent): void {
  const target = event.target as HTMLElement;
  // 如果点击的是所有按钮，不触发拖动
  if (target.closest('button') || target.closest('.toolbar-btn')) {
    return;
  }

  event.preventDefault();
  isDragging.value = true;
  hasMoved.value = false;

  const clientX =
    'clientX' in event ? event.clientX : (event.touches[0]?.clientX ?? 0);
  const clientY =
    'clientY' in event ? event.clientY : (event.touches[0]?.clientY ?? 0);

  initialMouseX.value = clientX;
  initialMouseY.value = clientY;
  dragStartX.value = toolbarX.value;
  dragStartY.value = toolbarY.value;

  document.addEventListener('mousemove', handleDrag);
  document.addEventListener('mouseup', stopDrag);
  document.addEventListener('touchmove', handleDrag);
  document.addEventListener('touchend', stopDrag);

  document.body.style.userSelect = 'none';
  document.body.style.cursor = 'grabbing';
}

function handleDrag(event: MouseEvent | TouchEvent): void {
  if (!isDragging.value) return;

  event.preventDefault();

  const clientX =
    'clientX' in event ? event.clientX : (event.touches[0]?.clientX ?? 0);
  const clientY =
    'clientY' in event ? event.clientY : (event.touches[0]?.clientY ?? 0);

  const deltaX = initialMouseX.value - clientX;
  const deltaY = initialMouseY.value - clientY;

  const moveDistance = Math.hypot(deltaX, deltaY);
  if (moveDistance > 5) {
    hasMoved.value = true;
  }

  toolbarX.value = Math.max(
    10,
    Math.min(window.innerWidth - 60, dragStartX.value + deltaX),
  );
  toolbarY.value = Math.max(
    10,
    Math.min(window.innerHeight - 60, dragStartY.value + deltaY),
  );
}

function stopDrag(): void {
  if (!isDragging.value) return;

  isDragging.value = false;

  document.removeEventListener('mousemove', handleDrag);
  document.removeEventListener('mouseup', stopDrag);
  document.removeEventListener('touchmove', handleDrag);
  document.removeEventListener('touchend', stopDrag);

  document.body.style.userSelect = '';
  document.body.style.cursor = '';

  localStorage.setItem(
    'reportDisplayToolbarPosition',
    JSON.stringify({ x: toolbarX.value, y: toolbarY.value }),
  );
}

// 恢复工具栏位置和状态
function restoreToolbarPosition(): void {
  try {
    const savedPosition = localStorage.getItem('reportDisplayToolbarPosition');
    if (savedPosition) {
      const position = JSON.parse(savedPosition);
      toolbarX.value = Math.max(
        10,
        Math.min(window.innerWidth - 60, position.x),
      );
      toolbarY.value = Math.max(
        10,
        Math.min(window.innerHeight - 60, position.y),
      );
    }

    const savedExpanded = localStorage.getItem('reportDisplayToolbarExpanded');
    if (savedExpanded !== null) {
      toolbarVisible.value = savedExpanded === 'true';
    }
  } catch {
    console.warn('恢复工具栏状态失败');
  }
}

// 监听 reportHtml 变化
watch(
  () => props.reportHtml,
  (newVal) => {
    // 当 reportHtml 被清空时（切换报表的清理阶段），不需要初始化
    if (!newVal) return;
    // 使用 nextTick 确保 v-html 的 DOM 更新完成后再初始化
    nextTick(() => {
      initializeReportContent();
    });
  },
  { immediate: true },
);

// 生命周期
onMounted(() => {
  restoreToolbarPosition();
});

onBeforeUnmount(() => {
  document.removeEventListener('mousemove', handleDrag);
  document.removeEventListener('mouseup', stopDrag);
  document.removeEventListener('touchmove', handleDrag);
  document.removeEventListener('touchend', stopDrag);
  // 清理调节相关事件
  document.removeEventListener('mousemove', handleTableResize);
  document.removeEventListener('mouseup', stopTableResize);
});

// ==================== Excel风格表格调节功能 ====================

// 初始化表格调节功能
function initTableResize() {
  const table = reportContainer.value?.querySelector('table');
  if (!table) return;

  // 为表格添加调节样式类
  table.classList.add('excel-resizable');

  // 设置表格为自动宽度，避免列之间相互影响
  table.style.width = 'auto';
  table.style.tableLayout = 'auto';

  // 记录初始列宽
  recordInitialColumnWidths(table);
  // 增强表头，添加列调节功能
  enhanceTableHeader(table);
  // 增强表格行，添加行调节功能
  enhanceTableRows(table);
}

// 记录初始列宽
function recordInitialColumnWidths(table: HTMLTableElement) {
  const firstRow = table.querySelector('tr');
  if (!firstRow) return;

  const cells = firstRow.querySelectorAll('th, td');
  cells.forEach((cell) => {
    const el = cell as HTMLElement;
    const currentWidth = el.getBoundingClientRect().width;
    el.style.width = `${currentWidth}px`;
    el.style.minWidth = `${currentWidth}px`;
  });

  // 设置表格总宽度为当前宽度
  const tableWidth = table.getBoundingClientRect().width;
  table.style.width = `${tableWidth}px`;
  table.style.tableLayout = 'fixed';
}

// 增强表头，添加列调节功能
function enhanceTableHeader(table: HTMLTableElement) {
  const firstRow = table.querySelector('tr');
  if (!firstRow) return;

  const headerCells = firstRow.querySelectorAll('th, td');
  headerCells.forEach((cell, index) => {
    // 跳过第一个单元格（行号列）
    if (index === 0) return;
    addColumnResizeHandle(cell as HTMLElement, index - 1);
  });
}

// 增强表格行，添加行调节功能
function enhanceTableRows(table: HTMLTableElement) {
  const rows = table.querySelectorAll('tr');
  rows.forEach((row, index) => {
    // 跳过第一行（表头）
    if (index === 0) return;
    const firstCell = row.querySelector('th, td');
    if (firstCell) {
      addRowResizeHandle(firstCell as HTMLElement, index - 1);
    }
  });
}

// 添加列调节手柄
function addColumnResizeHandle(cell: HTMLElement, colIndex: number) {
  const handle = document.createElement('div');
  handle.className = 'col-resize-handle';
  handle.title = '拖拽调节列宽';

  Object.assign(handle.style, {
    position: 'absolute',
    right: '-3px',
    top: '0',
    width: '6px',
    height: '100%',
    background: 'transparent',
    cursor: 'col-resize',
    zIndex: '10',
    borderRight: '2px solid transparent',
  });

  handle.addEventListener('mouseenter', () => {
    handle.style.borderRight = '2px solid #409eff';
    handle.style.background = 'rgba(64, 158, 255, 0.1)';
  });

  handle.addEventListener('mouseleave', () => {
    if (!isResizing.value) {
      handle.style.borderRight = '2px solid transparent';
      handle.style.background = 'transparent';
    }
  });

  handle.addEventListener('mousedown', (e) => startColumnResize(e, colIndex));

  if (getComputedStyle(cell).position === 'static') {
    cell.style.position = 'relative';
  }
  cell.append(handle);
}

// 添加行调节手柄
function addRowResizeHandle(cell: HTMLElement, rowIndex: number) {
  const handle = document.createElement('div');
  handle.className = 'row-resize-handle';
  handle.title = '拖拽调节行高';

  Object.assign(handle.style, {
    position: 'absolute',
    bottom: '-3px',
    left: '0',
    width: '100%',
    height: '6px',
    background: 'transparent',
    cursor: 'row-resize',
    zIndex: '10',
    borderBottom: '2px solid transparent',
  });

  handle.addEventListener('mouseenter', () => {
    handle.style.borderBottom = '2px solid #409eff';
    handle.style.background = 'rgba(64, 158, 255, 0.1)';
  });

  handle.addEventListener('mouseleave', () => {
    if (!isResizing.value) {
      handle.style.borderBottom = '2px solid transparent';
      handle.style.background = 'transparent';
    }
  });

  handle.addEventListener('mousedown', (e) => startRowResize(e, rowIndex));

  if (getComputedStyle(cell).position === 'static') {
    cell.style.position = 'relative';
  }
  cell.append(handle);
}

// 开始列调节
function startColumnResize(event: MouseEvent, colIndex: number) {
  event.preventDefault();
  event.stopPropagation();

  isResizing.value = true;
  resizeType.value = 'col';
  resizeIndex.value = colIndex;
  resizeStartPos.value = event.clientX;
  resizeStartSize.value = getColumnWidth(colIndex);

  const table = reportContainer.value?.querySelector('table');
  if (table) table.classList.add('resizing');

  document.addEventListener('mousemove', handleTableResize);
  document.addEventListener('mouseup', stopTableResize);
  document.body.style.cursor = 'col-resize';
  document.body.style.userSelect = 'none';
}

// 开始行调节
function startRowResize(event: MouseEvent, rowIndex: number) {
  event.preventDefault();
  event.stopPropagation();

  isResizing.value = true;
  resizeType.value = 'row';
  resizeIndex.value = rowIndex;
  resizeStartPos.value = event.clientY;
  resizeStartSize.value = getRowHeight(rowIndex);

  const table = reportContainer.value?.querySelector('table');
  if (table) table.classList.add('resizing');

  document.addEventListener('mousemove', handleTableResize);
  document.addEventListener('mouseup', stopTableResize);
  document.body.style.cursor = 'row-resize';
  document.body.style.userSelect = 'none';
}

// 处理调节移动
function handleTableResize(event: MouseEvent) {
  if (!isResizing.value) return;
  event.preventDefault();

  if (resizeType.value === 'col') {
    const deltaX = event.clientX - resizeStartPos.value;
    const newWidth = Math.max(30, resizeStartSize.value + deltaX);
    setColumnWidth(resizeIndex.value, newWidth);
  } else {
    const deltaY = event.clientY - resizeStartPos.value;
    const newHeight = Math.max(16, resizeStartSize.value + deltaY);
    setRowHeight(resizeIndex.value, newHeight);
  }
}

// 停止调节
function stopTableResize() {
  if (!isResizing.value) return;

  isResizing.value = false;
  resizeType.value = '';
  resizeIndex.value = -1;

  const table = reportContainer.value?.querySelector('table');
  if (table) table.classList.remove('resizing');

  document.removeEventListener('mousemove', handleTableResize);
  document.removeEventListener('mouseup', stopTableResize);
  document.body.style.cursor = '';
  document.body.style.userSelect = '';

  // 清除手柄悬停样式
  const handles = reportContainer.value?.querySelectorAll(
    '.col-resize-handle, .row-resize-handle',
  );
  handles?.forEach((el: Element) => {
    const handle = el as HTMLElement;
    handle.style.borderRight = '2px solid transparent';
    handle.style.borderBottom = '2px solid transparent';
    handle.style.background = 'transparent';
  });

  emit('resizeComplete');
}

// 获取列宽
function getColumnWidth(colIndex: number): number {
  const table = reportContainer.value?.querySelector('table');
  if (!table) return 100;
  const firstRow = table.querySelector('tr');
  if (!firstRow) return 100;
  // +1 因为第一列是行号
  const cell = firstRow.children[colIndex + 1] as HTMLElement;
  return cell?.getBoundingClientRect().width || 100;
}

// 设置列宽
function setColumnWidth(colIndex: number, width: number) {
  const table = reportContainer.value?.querySelector('table');
  if (!table) return;

  const oldWidth = getColumnWidth(colIndex);
  const widthDelta = width - oldWidth;

  const rows = table.querySelectorAll('tr');
  rows.forEach((row: Element) => {
    const cell = row.children[colIndex + 1] as HTMLElement;
    if (cell) {
      cell.style.width = `${width}px`;
      cell.style.minWidth = `${width}px`;
      cell.style.maxWidth = `${width}px`;
    }
  });

  const currentTableWidth =
    Number.parseFloat(table.style.width) || table.getBoundingClientRect().width;
  table.style.width = `${currentTableWidth + widthDelta}px`;
}

// 获取行高
function getRowHeight(rowIndex: number): number {
  const table = reportContainer.value?.querySelector('table');
  if (!table) return 20;
  // +1 因为第一行是表头
  const row = table.querySelectorAll('tr')[rowIndex + 1];
  return row?.getBoundingClientRect().height || 20;
}

// 设置行高
function setRowHeight(rowIndex: number, height: number) {
  const table = reportContainer.value?.querySelector('table');
  if (!table) return;

  const row = table.querySelectorAll('tr')[rowIndex + 1] as HTMLElement;
  if (row) {
    row.style.minHeight = `${height}px`;
    row.style.height = `${height}px`;

    const cells = row.querySelectorAll('td, th');
    cells.forEach((c) => {
      const cell = c as HTMLElement;
      cell.style.height = `${height}px`;
      cell.style.minHeight = `${height}px`;
      cell.style.verticalAlign = 'middle';

      const input = cell.querySelector('input');
      if (input) {
        const inputHeight = Math.max(height - 6, 12);
        input.style.height = `${inputHeight}px`;
        input.style.lineHeight = `${inputHeight}px`;
      }
    });
  }
}

// 暴露方法给父组件
defineExpose({
  getReportContainer,
  getAllInputs,
  highlightCell,
  clearCellHighlight,
  clearAllHighlights,
  zoomIn,
  zoomOut,
  resetZoom,
  setZoom,
});
</script>

<template>
  <div class="report-display-container">
    <div class="report-body">
      <!-- 悬浮工具栏 (全新设计) -->
      <div
        v-if="showToolbar"
        class="floating-toolbar-wrapper"
        :style="toolbarStyle()"
      >
        <div
          class="floating-toolbar glass-effect"
          :class="{
            collapsed: !toolbarVisible,
            dragging: isDragging,
          }"
          @mousedown="startDrag"
          @touchstart="startDrag"
        >
          <!-- 展开/收起 Toggle (左侧) -->
          <div
            class="toolbar-toggle"
            @click.stop="toggleToolbar"
            :title="toolbarVisible ? '收起' : '展开'"
          >
            <FullscreenExitOutlined v-if="toolbarVisible" />
            <FullscreenOutlined v-else />
          </div>

          <!-- 拖动手柄 (仅展开时显示) -->
          <div v-if="toolbarVisible" class="drag-handle">
            <HolderOutlined />
          </div>

          <Transition name="fade-slide">
            <div v-if="toolbarVisible" class="toolbar-inner">
              <!-- 左侧自定义工具区 -->
              <div v-if="hasCustomTools()" class="toolbar-section custom-tools">
                <slot name="toolbar-left"></slot>
                <!-- 分割线 -->
                <div class="toolbar-divider"></div>
              </div>

              <!-- 缩放控制区 -->
              <div v-if="enableZoom" class="toolbar-section zoom-control">
                <Button
                  type="text"
                  class="toolbar-btn"
                  @click="zoomOut"
                  title="缩小"
                >
                  <template #icon><MinusOutlined /></template>
                </Button>
                <span
                  class="zoom-text"
                  @dblclick="resetZoom"
                  title="双击重置">{{ zoomLevel }}%</span>
                <Button
                  type="text"
                  class="toolbar-btn"
                  @click="zoomIn"
                  title="放大"
                >
                  <template #icon><PlusOutlined /></template>
                </Button>
              </div>

              <!-- 右侧自定义工具区 -->
              <div
                v-if="$slots['toolbar-right']"
                class="toolbar-section custom-tools-right"
              >
                <div class="toolbar-divider"></div>
                <slot name="toolbar-right"></slot>
              </div>
            </div>
          </Transition>
        </div>
      </div>

      <!-- 报表展示区域 -->
      <Spin :spinning="loading" :tip="loadingText" class="report-spin">
        <div class="report-content enhanced-report-display">
          <!-- eslint-disable-next-line vue/no-v-html -->
          <div
            ref="reportContainer"
            class="report-content-inner"
            :style="{
              transform: `scale(${zoomLevel / 100})`,
            }"
            v-html="reportHtml"
            @click="handleContainerClick"
            @dblclick="handleContainerDblClick"
          ></div>
        </div>
      </Spin>
    </div>
  </div>
</template>

<style scoped>
@keyframes fade-in {
  from {
    opacity: 0;
    transform: translateY(20px);
  }

  to {
    opacity: 1;
    transform: translateY(0);
  }
}

.report-display-container {
  position: relative;
  width: 100%;
  height: 100%;
}

.report-body {
  position: relative;
  width: 100%;
  height: 100%;
}

.report-spin {
  min-height: 200px;
}

.report-content {
  display: flex;
  min-height: 200px;
  padding: 40px;
  overflow: auto;

  /* 现代渐变背景 - 提供玻璃质感的底色 */
  background-color: #f0f4f8;
  background-image:
    radial-gradient(
      circle at 0% 0%,
      rgb(200 220 255 / 40%) 0%,
      transparent 50%
    ),
    radial-gradient(
      circle at 100% 100%,
      rgb(220 240 255 / 40%) 0%,
      transparent 50%
    );
}

.report-content-inner {
  padding: 24px;
  margin: auto;

  /* 亚克力/毛玻璃效果 */
  background: rgb(255 255 255 / 75%);

  /* 细腻的边框和阴影 */
  border: 1px solid rgb(255 255 255 / 60%);
  border-radius: 12px;
  box-shadow:
    0 20px 40px -10px rgb(0 50 100 / 10%),
    0 5px 15px -5px rgb(0 0 0 / 5%),
    inset 0 0 0 1px rgb(255 255 255 / 50%);
  backdrop-filter: blur(20px) saturate(120%);

  /* 确保缩放时以中心点为基准，改为 top center 配合 flex 居中更自然 */
  transform-origin: top center !important;
  animation: fade-in 0.6s cubic-bezier(0.2, 0.8, 0.2, 1);
}

/* ================== 全新悬浮工具栏样式 ================== */

/* 包装器 */
.floating-toolbar-wrapper {
  position: fixed;
  z-index: 1000;
  display: flex;
  align-items: center;
  justify-content: flex-end;
  pointer-events: none; /* 允许点击穿透到下面的内容 */
}

/* 玻璃拟态效果 */
.glass-effect {
  background: rgb(255 255 255 / 75%);
  border: 1px solid rgb(255 255 255 / 30%);
  box-shadow:
    0 4px 6px -1px rgb(0 0 0 / 10%),
    0 2px 4px -1px rgb(0 0 0 / 6%),
    0 10px 15px -3px rgb(0 0 0 / 10%);
  backdrop-filter: blur(16px) saturate(180%);
}

/* 工具栏主体 */
.floating-toolbar {
  display: flex;
  align-items: center;
  height: 44px;
  padding: 0 6px;
  overflow: hidden;
  pointer-events: auto; /* 恢复自身点击 */
  user-select: none;
  border-radius: 22px; /* 完全圆角 */
  transition: all 0.4s cubic-bezier(0.25, 0.8, 0.25, 1);
}

/* 收起状态 */
.floating-toolbar.collapsed {
  justify-content: center;
  width: 44px; /* 圆形 */
  padding: 0;
  border-radius: 50%;
}

/* 拖动状态 */
.floating-toolbar.dragging {
  cursor: grabbing;
  box-shadow:
    0 20px 25px -5px rgb(0 0 0 / 10%),
    0 10px 10px -5px rgb(0 0 0 / 4%);
  transform: scale(1.02);
}

/* Toggle 按钮 */
.toolbar-toggle {
  display: flex;
  flex-shrink: 0;
  align-items: center;
  justify-content: center;
  width: 32px;
  height: 32px;
  margin-right: 2px;
  color: #666;
  cursor: pointer;
  border-radius: 50%;
  transition: all 0.2s;
}

.toolbar-toggle:hover {
  color: #333;
  background: rgb(0 0 0 / 5%);
}

.collapsed .toolbar-toggle {
  width: 100%;
  height: 100%;
  margin-right: 0;
  border-radius: 0;
}

/* 拖动手柄 */
.drag-handle {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 16px;
  height: 100%;
  margin-right: 4px;
  color: #c1c1c1;
  cursor: grab;
}

.drag-handle:active {
  cursor: grabbing;
}

/* 内部内容区域 */
.toolbar-inner {
  display: flex;
  align-items: center;
  height: 100%;
}

/* 功能区 */
.toolbar-section {
  display: flex;
  gap: 4px;
  align-items: center;
}

/* 分割线 */
.toolbar-divider {
  width: 1px;
  height: 16px;
  margin: 0 8px;
  background-color: rgb(0 0 0 / 10%);
}

/* 按钮样式复写 */
.toolbar-btn {
  display: flex !important;
  align-items: center !important;
  justify-content: center !important;
  width: 28px !important;
  height: 28px !important;
  padding: 0 !important;
  color: #555 !important;
  border-radius: 6px !important;
  transition: all 0.2s !important;
}

.toolbar-btn:hover {
  color: #000 !important;
  background-color: rgb(0 0 0 / 5%) !important;
}

/* 缩放文字 */
.zoom-text {
  min-width: 36px;
  padding: 0 4px;
  font-size: 13px;
  font-weight: 500;
  font-variant-numeric: tabular-nums;
  color: #444;
  text-align: center;
  cursor: default;
}

/* 过渡动画 */
.fade-slide-enter-active,
.fade-slide-leave-active {
  max-width: 300px; /* 超出预期宽度 */
  overflow: hidden;
  opacity: 1;
  transition: all 0.3s ease;
}

.fade-slide-enter-from,
.fade-slide-leave-to {
  max-width: 0;
  margin-left: 0;
  opacity: 0;
}

/* 报表内容样式 */

/* 报表内容样式 - 美化版 */
:deep(table) {
  width: 100%;
  font-variant-numeric: tabular-nums;
  border-collapse: collapse;
  background-color: transparent;
}

:deep(td),
:deep(th) {
  box-sizing: border-box;
  height: 32px;
  padding: 0;
  border: 1px solid #e5e7eb; /* Gray-200 */
}

/* 文本单元格（无input）增加padding */
:deep(td:not(:has(input))),
:deep(th) {
  padding: 6px 12px;
  vertical-align: middle;
}

:deep(th) {
  font-weight: 600;
  color: #374151; /* Gray-700 */
  text-align: center;
  background-color: #f1f5f9; /* Slate-100 */
}

/* 带有input的单元格 */
:deep(td:has(input)) {
  background-color: #fff;
  transition: background-color 0.2s;
}

:deep(input) {
  display: block;
  width: 100%;
  height: 100%;
  min-height: 30px;
  padding: 4px 8px;
  font-family: inherit;
  font-size: 14px;
  color: #1f2937;
  text-align: right;
  outline: none;
  background: transparent;
  border: 2px solid transparent; /* 预留边框位置 */
  border-radius: 0;
  transition: all 0.2s;
}

/* 输入框悬停效果 */
:deep(td:has(input):hover input) {
  background-color: #f9fafb;
}

/* 输入框聚焦效果 */
:deep(input:focus) {
  z-index: 2;
  background-color: #fff;
  border-color: #3b82f6; /* Blue-500 */
  box-shadow: 0 0 0 2px rgb(59 130 246 / 10%);
}

:deep(.selected-cell) {
  background-color: #e0f2fe !important;
}

:deep(.cell-changed) {
  position: relative;
  background-color: #fff !important; /* 保持白色背景，只用角标提示 */
}

/* 修改标记 - 右上角红色小三角 */
:deep(.cell-changed)::after {
  position: absolute;
  top: 0;
  right: 0;
  width: 0;
  height: 0;
  pointer-events: none;
  content: '';
  border-top: 6px solid #ef4444;
  border-left: 6px solid transparent;
}

:deep(.cell-error) {
  background-color: #fef2f2 !important;
}

:deep(.cell-error input) {
  color: #dc2626;
}

:deep(.cell-warning) {
  background-color: #fffbeb !important;
}

/* 表格调节样式适配 */
:deep(table.excel-resizable td),
:deep(table.excel-resizable th) {
  position: relative;
}

:deep(table.excel-resizable.resizing td),
:deep(table.excel-resizable.resizing th) {
  transition: none;
}

/* 覆盖报表HTML可能存在的背景色 */
:deep(table) {
  background-color: transparent !important;
}
</style>

<style>
/* ======== 暗黑模式适配 (全局样式覆盖) ======== */

html.dark .glass-effect {
  background: rgb(30 30 30 / 75%);
  border: 1px solid rgb(255 255 255 / 10%);
  box-shadow: 0 4px 20px rgb(0 0 0 / 40%);
}

html.dark .toolbar-toggle,
html.dark .drag-handle,
html.dark .toolbar-btn,
html.dark .zoom-text {
  color: rgb(255 255 255 / 85%) !important;
}

html.dark .toolbar-toggle:hover,
html.dark .toolbar-btn:hover {
  color: #fff !important;
  background-color: rgb(255 255 255 / 10%) !important;
}

html.dark .toolbar-divider {
  background-color: rgb(255 255 255 / 15%);
}

html.dark .report-display-container table td,
html.dark .report-display-container table th,
html.dark .report-display-container table tr {
  color: rgb(255 255 255 / 85%);
  background-color: #1f1f1f !important;
  border-color: #424242;
}

html.dark .report-display-container table input {
  color: rgb(255 255 255 / 85%) !important;
}

html.dark .report-display-container table input:focus {
  background-color: rgb(24 144 255 / 20%);
}

html.dark .report-display-container .selected-cell {
  background-color: rgb(24 144 255 / 30%) !important;
}

html.dark .report-content {
  background-color: #141414;
}

html.dark .report-content-inner {
  background-color: #1f1f1f;
  box-shadow: 0 8px 20px rgb(0 0 0 / 60%);
}
</style>
