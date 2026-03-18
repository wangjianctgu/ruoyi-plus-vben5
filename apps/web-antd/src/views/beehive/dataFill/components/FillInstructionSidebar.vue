<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted } from 'vue';

import { CloseOutlined, InfoCircleOutlined } from '@ant-design/icons-vue';
import { Button, Empty, Spin } from 'ant-design-vue';

interface FillInstructionWindowState {
  height: number;
  left: number;
  top: number;
  width: number;
}

interface Props {
  visible: boolean;
  loading: boolean;
  currentCellInfo?: null | {
    colId: string;
    colName: string;
    rowId: string;
    rowName: string;
    value: string;
  };
  instructionContent: string;
  windowState: FillInstructionWindowState;
}

type ResizeDirection =
  | 'bottom'
  | 'bottom-left'
  | 'bottom-right'
  | 'left'
  | 'right'
  | 'top'
  | 'top-left'
  | 'top-right';

type InteractionState =
  | {
      direction: ResizeDirection;
      startHeight: number;
      startLeft: number;
      startTop: number;
      startWidth: number;
      startX: number;
      startY: number;
      type: 'resize';
    }
  | {
      startHeight: number;
      startLeft: number;
      startTop: number;
      startWidth: number;
      startX: number;
      startY: number;
      type: 'drag';
    };

const props = defineProps<Props>();

const emit = defineEmits<{
  close: [];
  'update:windowState': [value: FillInstructionWindowState];
}>();

const MIN_WINDOW_HEIGHT = 240;
const MIN_WINDOW_WIDTH = 280;
const VIEWPORT_MARGIN = 12;
const resizeDirections: ResizeDirection[] = [
  'top',
  'right',
  'bottom',
  'left',
  'top-left',
  'top-right',
  'bottom-left',
  'bottom-right',
];
const resizeCursorMap: Record<ResizeDirection, string> = {
  bottom: 'ns-resize',
  'bottom-left': 'nesw-resize',
  'bottom-right': 'nwse-resize',
  left: 'ew-resize',
  right: 'ew-resize',
  top: 'ns-resize',
  'top-left': 'nwse-resize',
  'top-right': 'nesw-resize',
};

let activeInteraction: InteractionState | null = null;
let previousBodyCursor = '';
let previousBodyUserSelect = '';

const windowStyle = computed(() => ({
  height: `${props.windowState.height}px`,
  left: `${props.windowState.left}px`,
  top: `${props.windowState.top}px`,
  width: `${props.windowState.width}px`,
}));

function clamp(value: number, min: number, max: number) {
  return Math.min(Math.max(value, min), max);
}

function clampWindowState(nextState: FillInstructionWindowState) {
  const viewportWidth = window.innerWidth;
  const viewportHeight = window.innerHeight;
  const maxWidth = Math.max(220, viewportWidth - VIEWPORT_MARGIN * 2);
  const maxHeight = Math.max(180, viewportHeight - VIEWPORT_MARGIN * 2);
  const minWidth = Math.min(MIN_WINDOW_WIDTH, maxWidth);
  const minHeight = Math.min(MIN_WINDOW_HEIGHT, maxHeight);
  const width = clamp(nextState.width, minWidth, maxWidth);
  const height = clamp(nextState.height, minHeight, maxHeight);
  const left = clamp(
    nextState.left,
    VIEWPORT_MARGIN,
    Math.max(VIEWPORT_MARGIN, viewportWidth - width - VIEWPORT_MARGIN),
  );
  const top = clamp(
    nextState.top,
    VIEWPORT_MARGIN,
    Math.max(VIEWPORT_MARGIN, viewportHeight - height - VIEWPORT_MARGIN),
  );

  return {
    height,
    left,
    top,
    width,
  };
}

function updateWindowState(nextState: FillInstructionWindowState) {
  emit('update:windowState', clampWindowState(nextState));
}

function setInteractionCursor(cursor: string) {
  previousBodyCursor = document.body.style.cursor;
  previousBodyUserSelect = document.body.style.userSelect;
  document.body.style.cursor = cursor;
  document.body.style.userSelect = 'none';
}

function clearInteractionCursor() {
  document.body.style.cursor = previousBodyCursor;
  document.body.style.userSelect = previousBodyUserSelect;
}

function stopInteraction() {
  activeInteraction = null;
  window.removeEventListener('pointermove', handlePointerMove);
  window.removeEventListener('pointerup', handlePointerUp);
  window.removeEventListener('pointercancel', handlePointerUp);
  clearInteractionCursor();
}

function beginInteraction(nextInteraction: InteractionState, cursor: string) {
  activeInteraction = nextInteraction;
  setInteractionCursor(cursor);
  window.addEventListener('pointermove', handlePointerMove);
  window.addEventListener('pointerup', handlePointerUp);
  window.addEventListener('pointercancel', handlePointerUp);
}

function getResizeCursor(direction: ResizeDirection) {
  return resizeCursorMap[direction];
}

function handleHeaderPointerDown(event: PointerEvent) {
  const target = event.target as HTMLElement | null;
  if (target?.closest('.fill-instruction-window__close')) {
    return;
  }

  event.preventDefault();
  beginInteraction(
    {
      startHeight: props.windowState.height,
      startLeft: props.windowState.left,
      startTop: props.windowState.top,
      startWidth: props.windowState.width,
      startX: event.clientX,
      startY: event.clientY,
      type: 'drag',
    },
    'grabbing',
  );
}

function handleResizePointerDown(
  direction: ResizeDirection,
  event: PointerEvent,
) {
  event.preventDefault();
  event.stopPropagation();
  beginInteraction(
    {
      direction,
      startHeight: props.windowState.height,
      startLeft: props.windowState.left,
      startTop: props.windowState.top,
      startWidth: props.windowState.width,
      startX: event.clientX,
      startY: event.clientY,
      type: 'resize',
    },
    getResizeCursor(direction),
  );
}

function handlePointerMove(event: PointerEvent) {
  if (!activeInteraction) return;

  const deltaX = event.clientX - activeInteraction.startX;
  const deltaY = event.clientY - activeInteraction.startY;

  if (activeInteraction.type === 'drag') {
    updateWindowState({
      height: activeInteraction.startHeight,
      left: activeInteraction.startLeft + deltaX,
      top: activeInteraction.startTop + deltaY,
      width: activeInteraction.startWidth,
    });
    return;
  }

  let nextHeight = activeInteraction.startHeight;
  let nextLeft = activeInteraction.startLeft;
  let nextTop = activeInteraction.startTop;
  let nextWidth = activeInteraction.startWidth;

  if (activeInteraction.direction.includes('right')) {
    nextWidth = activeInteraction.startWidth + deltaX;
  }
  if (activeInteraction.direction.includes('left')) {
    nextWidth = activeInteraction.startWidth - deltaX;
    nextLeft = activeInteraction.startLeft + deltaX;
  }
  if (activeInteraction.direction.includes('bottom')) {
    nextHeight = activeInteraction.startHeight + deltaY;
  }
  if (activeInteraction.direction.includes('top')) {
    nextHeight = activeInteraction.startHeight - deltaY;
    nextTop = activeInteraction.startTop + deltaY;
  }

  updateWindowState({
    height: nextHeight,
    left: nextLeft,
    top: nextTop,
    width: nextWidth,
  });
}

function handlePointerUp() {
  stopInteraction();
}

function handleViewportResize() {
  updateWindowState(props.windowState);
}

onMounted(() => {
  updateWindowState(props.windowState);
  window.addEventListener('resize', handleViewportResize);
});

onBeforeUnmount(() => {
  window.removeEventListener('resize', handleViewportResize);
  stopInteraction();
});
</script>

<template>
  <div
    v-if="visible"
    class="fill-instruction-window border border-gray-200 bg-white shadow-2xl dark:border-gray-700 dark:bg-[#1f1f1f]"
    :style="windowStyle"
  >
    <div
      class="fill-instruction-window__header flex cursor-grab items-center justify-between border-b border-gray-100 px-4 py-3 dark:border-gray-700"
      @pointerdown="handleHeaderPointerDown"
    >
      <div
        class="flex items-center gap-2 text-base font-bold text-gray-800 dark:text-gray-200"
      >
        <InfoCircleOutlined />
        填报说明
      </div>
      <Button
        type="text"
        shape="circle"
        class="fill-instruction-window__close"
        @click.stop="emit('close')"
      >
        <template #icon><CloseOutlined /></template>
      </Button>
    </div>

    <div class="flex min-h-0 flex-1 flex-col overflow-hidden p-4">
      <div
        v-if="currentCellInfo"
        class="mb-4 rounded-md bg-blue-50 p-3 dark:bg-blue-900/20"
      >
        <div
          class="grid grid-cols-2 gap-2 text-sm text-gray-600 dark:text-gray-400"
        >
          <div>
            <span class="font-medium">行:</span> {{ currentCellInfo.rowName }}
          </div>
          <div>
            <span class="font-medium">列:</span> {{ currentCellInfo.colName }}
          </div>
        </div>
      </div>

      <div class="min-h-0 flex-1 overflow-y-auto pr-1">
        <Spin :spinning="loading" class="block min-h-full">
          <!-- eslint-disable-next-line vue/no-v-html -->
          <div
            v-if="instructionContent"
            class="prose max-w-none break-words dark:prose-invert"
            v-html="instructionContent"
          ></div>
          <Empty v-else description="暂无说明" />
        </Spin>
      </div>
    </div>

    <div
      v-for="direction in resizeDirections"
      :key="direction"
      class="resize-handle"
      :class="`resize-handle--${direction}`"
      @pointerdown="handleResizePointerDown(direction, $event)"
    ></div>
  </div>
</template>

<style scoped>
.fill-instruction-window {
  position: fixed;
  z-index: 120;
  display: flex;
  flex-direction: column;
  overflow: hidden;
  border-radius: 16px;
}

.fill-instruction-window__header {
  flex-shrink: 0;
}

.fill-instruction-window__header:active {
  cursor: grabbing;
}

.resize-handle {
  position: absolute;
  z-index: 2;
}

.resize-handle--top,
.resize-handle--bottom {
  left: 14px;
  right: 14px;
  height: 10px;
}

.resize-handle--top {
  top: -5px;
  cursor: ns-resize;
}

.resize-handle--bottom {
  bottom: -5px;
  cursor: ns-resize;
}

.resize-handle--left,
.resize-handle--right {
  top: 14px;
  bottom: 14px;
  width: 10px;
}

.resize-handle--left {
  left: -5px;
  cursor: ew-resize;
}

.resize-handle--right {
  right: -5px;
  cursor: ew-resize;
}

.resize-handle--top-left,
.resize-handle--top-right,
.resize-handle--bottom-left,
.resize-handle--bottom-right {
  width: 14px;
  height: 14px;
}

.resize-handle--top-left {
  top: -6px;
  left: -6px;
  cursor: nwse-resize;
}

.resize-handle--top-right {
  top: -6px;
  right: -6px;
  cursor: nesw-resize;
}

.resize-handle--bottom-left {
  bottom: -6px;
  left: -6px;
  cursor: nesw-resize;
}

.resize-handle--bottom-right {
  right: -6px;
  bottom: -6px;
  cursor: nwse-resize;
}
</style>
