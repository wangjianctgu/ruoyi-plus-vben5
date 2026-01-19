<template>
  <div class="sql-editor-container">
    <div ref="editorContainer" class="editor-wrapper"></div>
  </div>
</template>

<script setup lang="ts">
import { onMounted, onUnmounted, ref, watch } from 'vue';

import { EditorView, basicSetup } from 'codemirror';
import { EditorState } from '@codemirror/state';
import { keymap } from '@codemirror/view';
import { defaultKeymap } from '@codemirror/commands';
import { sql } from '@codemirror/lang-sql';

interface Props {
  modelValue?: string;
  height?: string;
  readOnly?: boolean;
}

const props = withDefaults(defineProps<Props>(), {
  modelValue: '',
  height: '300px',
  readOnly: false,
});

const emit = defineEmits<{
  'update:modelValue': [value: string];
}>();

const editorContainer = ref<HTMLDivElement | null>(null);
let view: EditorView | null = null;

const value = ref(props.modelValue);

watch(
  () => props.modelValue,
  (newVal) => {
    if (view && newVal !== view.state.doc.toString()) {
      view.dispatch({
        changes: { from: 0, to: view.state.doc.length, insert: newVal || '' },
      });
    }
  },
);

onMounted(() => {
  if (editorContainer.value) {
    const state = EditorState.create({
      doc: props.modelValue || '',
      extensions: [
        basicSetup,
        sql(),
        keymap.of(defaultKeymap),
        EditorView.theme({
          '&': {
            height: props.height,
            fontSize: '14px',
          },
          '.cm-content': {
            fontFamily: 'monospace',
            minHeight: props.height,
          },
          '.cm-editor': {
            height: '100%',
          },
          '.cm-scroller': {
            overflow: 'auto',
          },
        }),
        EditorView.updateListener.of((update) => {
          if (update.docChanged) {
            const newValue = update.state.doc.toString();
            value.value = newValue;
            emit('update:modelValue', newValue);
          }
        }),
        EditorState.readOnly.of(props.readOnly),
      ],
    });

    view = new EditorView({
      state,
      parent: editorContainer.value,
    });
  }
});

onUnmounted(() => {
  if (view) {
    view.destroy();
    view = null;
  }
});
</script>

<style scoped>
.sql-editor-container {
  height: 100%;
  border: 1px solid #d9d9d9;
  border-radius: 4px;
}

.editor-wrapper {
  height: 100%;
  overflow: hidden;
}

:deep(.cm-editor) {
  height: 100%;
}

:deep(.cm-scroller) {
  overflow: auto;
}

:deep(.cm-content) {
  padding: 8px;
}

:deep(.cm-focused) {
  outline: none;
}
</style>