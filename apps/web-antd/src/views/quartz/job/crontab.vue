<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, reactive, ref, watch } from 'vue';

import dayjs from 'dayjs';
import { getPopupContainer } from '@vben/utils';

import {
  Button,
  Input,
  InputNumber,
  Radio,
  RadioGroup,
  Select,
  SelectOption,
  Space,
  TabPane,
  Tabs,
} from 'ant-design-vue';

defineOptions({
  name: 'Crontab',
});

type CommonMode = 'every' | 'point' | 'range' | 'step' | 'specific';
type DayMode = 'every' | 'unspecified' | 'range' | 'step' | 'weekday' | 'last' | 'specific';
type WeekMode = 'every' | 'unspecified' | 'range' | 'nth' | 'last' | 'specific';
type YearMode = 'empty' | 'every' | 'range' | 'step' | 'specific';

interface CommonState {
  mode: CommonMode;
  point: number;
  rangeStart: number;
  rangeEnd: number;
  stepStart: number;
  stepInterval: number;
  specific: number[];
}

interface DayState {
  mode: DayMode;
  rangeStart: number;
  rangeEnd: number;
  stepStart: number;
  stepInterval: number;
  weekdayDay: number;
  specific: number[];
}

interface WeekState {
  mode: WeekMode;
  rangeStart: number;
  rangeEnd: number;
  nthDay: number;
  nthIndex: number;
  lastDay: number;
  specific: number[];
}

interface YearState {
  mode: YearMode;
  rangeStart: number;
  rangeEnd: number;
  stepStart: number;
  stepInterval: number;
  specific: number[];
}

const props = defineProps<{
  expression?: string;
}>();

const emit = defineEmits<{
  fill: [value: string];
  hide: [];
  'update:expression': [value: string];
}>();

const nowYear = new Date().getFullYear();
const activeKey = ref('second');
const selectedPreset = ref<string>();
type SpecificKey = 'day' | 'hour' | 'minute' | 'month' | 'second' | 'week' | 'year';
const specificOpen = reactive<Record<SpecificKey, boolean>>({
  second: false,
  minute: false,
  hour: false,
  day: false,
  month: false,
  week: false,
  year: false,
});
const allowSpecificClose = ref(false);

const numberOptions = {
  secMin: Array.from({ length: 60 }, (_, i) => i),
  hour: Array.from({ length: 24 }, (_, i) => i),
  day: Array.from({ length: 31 }, (_, i) => i + 1),
  month: Array.from({ length: 12 }, (_, i) => i + 1),
  week: Array.from({ length: 7 }, (_, i) => i + 1),
  year: Array.from({ length: 100 }, (_, i) => nowYear + i),
};

const weekOptions = [
  { label: '星期一', value: 2 },
  { label: '星期二', value: 3 },
  { label: '星期三', value: 4 },
  { label: '星期四', value: 5 },
  { label: '星期五', value: 6 },
  { label: '星期六', value: 7 },
  { label: '星期日', value: 1 },
];

function closeAllSpecific(forceClose = false) {
  allowSpecificClose.value = forceClose;
  Object.keys(specificOpen).forEach((k) => {
    specificOpen[k as SpecificKey] = false;
  });
  if (forceClose) {
    setTimeout(() => {
      allowSpecificClose.value = false;
    }, 0);
  }
}

function openSpecific(key: SpecificKey) {
  closeAllSpecific();
  specificOpen[key] = true;
}

function enableSpecific(key: SpecificKey) {
  switch (key) {
    case 'second':
      secondState.mode = 'specific';
      break;
    case 'minute':
      minuteState.mode = 'specific';
      break;
    case 'hour':
      hourState.mode = 'specific';
      break;
    case 'day':
      dayState.mode = 'specific';
      break;
    case 'month':
      monthState.mode = 'specific';
      break;
    case 'week':
      weekState.mode = 'specific';
      break;
    case 'year':
      yearState.mode = 'specific';
      break;
  }
}

function stopSelectEvent(event: Event) {
  event.stopPropagation();
}

function handleSpecificChange(key: SpecificKey) {
  enableSpecific(key);
  openSpecific(key);
}

function handleSpecificVisibleChange(key: SpecificKey, open: boolean) {
  // Keep dropdown open after selecting options; close only on outside click.
  if (open) {
    openSpecific(key);
    enableSpecific(key);
  } else {
    specificOpen[key] = allowSpecificClose.value ? false : true;
  }
}

function isInSpecificArea(target: EventTarget | null) {
  const element = target as HTMLElement | null;
  return !!element?.closest('.cron-specific-select, .ant-select-dropdown');
}

function handleDocumentMouseDown(event: MouseEvent) {
  if (!isInSpecificArea(event.target)) {
    closeAllSpecific(true);
  }
}

function clamp(value: number, min: number, max: number) {
  return Math.min(max, Math.max(min, Math.floor(value)));
}

function createCommonState(min: number, max: number): CommonState {
  return reactive({
    mode: 'every',
    point: min,
    rangeStart: min,
    rangeEnd: min + 1,
    stepStart: min,
    stepInterval: 1,
    specific: [],
  });
}

const secondState = createCommonState(0, 59);
const minuteState = createCommonState(0, 59);
const hourState = createCommonState(0, 23);
const monthState = createCommonState(1, 12);

const dayState = reactive<DayState>({
  mode: 'every',
  rangeStart: 1,
  rangeEnd: 2,
  stepStart: 1,
  stepInterval: 1,
  weekdayDay: 1,
  specific: [],
});

const weekState = reactive<WeekState>({
  mode: 'unspecified',
  rangeStart: 2,
  rangeEnd: 3,
  nthDay: 2,
  nthIndex: 1,
  lastDay: 2,
  specific: [],
});

const yearState = reactive<YearState>({
  mode: 'empty',
  rangeStart: nowYear,
  rangeEnd: nowYear + 1,
  stepStart: nowYear,
  stepInterval: 1,
  specific: [],
});

const presets = [
  { label: '每秒', value: '* * * * * ?' },
  { label: '每分钟', value: '0 * * * * ?' },
  { label: '每小时', value: '0 0 * * * ?' },
  { label: '每天 00:00', value: '0 0 0 * * ?' },
  { label: '每周一 00:00', value: '0 0 0 ? * 2' },
  { label: '每月 1 号 00:00', value: '0 0 0 1 * ?' },
];

function joinSpecific(values: number[], fallback: string) {
  if (values.length === 0) {
    return fallback;
  }
  return [...new Set(values)].sort((a, b) => a - b).join(',');
}

function buildCommonToken(state: CommonState, min: number, max: number) {
  switch (state.mode) {
    case 'every':
      return '*';
    case 'point':
      return String(clamp(state.point, min, max));
    case 'range': {
      const start = clamp(state.rangeStart, min, max);
      const end = clamp(state.rangeEnd, min, max);
      return `${Math.min(start, end)}-${Math.max(start, end)}`;
    }
    case 'step':
      return `${clamp(state.stepStart, min, max)}/${clamp(state.stepInterval, 1, max - min + 1)}`;
    case 'specific':
      return joinSpecific(state.specific, '*');
    default:
      return '*';
  }
}

function buildDayToken() {
  switch (dayState.mode) {
    case 'every':
      return '*';
    case 'unspecified':
      return '?';
    case 'range': {
      const start = clamp(dayState.rangeStart, 1, 31);
      const end = clamp(dayState.rangeEnd, 1, 31);
      return `${Math.min(start, end)}-${Math.max(start, end)}`;
    }
    case 'step':
      return `${clamp(dayState.stepStart, 1, 31)}/${clamp(dayState.stepInterval, 1, 31)}`;
    case 'weekday':
      return `${clamp(dayState.weekdayDay, 1, 31)}W`;
    case 'last':
      return 'L';
    case 'specific':
      return joinSpecific(dayState.specific, '*');
    default:
      return '*';
  }
}

function buildWeekToken() {
  switch (weekState.mode) {
    case 'every':
      return '*';
    case 'unspecified':
      return '?';
    case 'range': {
      const start = clamp(weekState.rangeStart, 1, 7);
      const end = clamp(weekState.rangeEnd, 1, 7);
      return `${Math.min(start, end)}-${Math.max(start, end)}`;
    }
    case 'nth':
      return `${clamp(weekState.nthDay, 1, 7)}#${clamp(weekState.nthIndex, 1, 5)}`;
    case 'last':
      return `${clamp(weekState.lastDay, 1, 7)}L`;
    case 'specific':
      return joinSpecific(weekState.specific, '?');
    default:
      return '?';
  }
}

function buildYearToken() {
  switch (yearState.mode) {
    case 'empty':
      return '';
    case 'every':
      return '*';
    case 'range': {
      const start = clamp(yearState.rangeStart, nowYear, nowYear + 100);
      const end = clamp(yearState.rangeEnd, nowYear, nowYear + 100);
      return `${Math.min(start, end)}-${Math.max(start, end)}`;
    }
    case 'step':
      return `${clamp(yearState.stepStart, nowYear, nowYear + 100)}/${clamp(yearState.stepInterval, 1, 100)}`;
    case 'specific':
      return joinSpecific(yearState.specific, '*');
    default:
      return '';
  }
}

const cronExpression = computed(() => {
  const fields = [
    buildCommonToken(secondState, 0, 59),
    buildCommonToken(minuteState, 0, 59),
    buildCommonToken(hourState, 0, 23),
    buildDayToken(),
    buildCommonToken(monthState, 1, 12),
    buildWeekToken(),
    buildYearToken(),
  ];
  return fields.filter((v) => v !== '').join(' ');
});

function parseNumberList(token: string, min: number, max: number): number[] {
  const result = new Set<number>();
  token
    .split(',')
    .map((s) => s.trim())
    .filter(Boolean)
    .forEach((part) => {
      if (/^\d+$/.test(part)) {
        result.add(clamp(Number(part), min, max));
        return;
      }
      const rangeMatch = part.match(/^(\d+)-(\d+)$/);
      if (rangeMatch) {
        const start = clamp(Number(rangeMatch[1]), min, max);
        const end = clamp(Number(rangeMatch[2]), min, max);
        const from = Math.min(start, end);
        const to = Math.max(start, end);
        for (let i = from; i <= to; i++) {
          result.add(i);
        }
      }
    });
  return [...result].sort((a, b) => a - b);
}

function parseCommonToken(token: string, state: CommonState, min: number, max: number) {
  if (token === '*') {
    state.mode = 'every';
    return;
  }

  if (/^\d+$/.test(token)) {
    state.mode = 'point';
    state.point = clamp(Number(token), min, max);
    return;
  }

  const rangeMatch = token.match(/^(\d+)-(\d+)$/);
  if (rangeMatch) {
    state.mode = 'range';
    state.rangeStart = clamp(Number(rangeMatch[1]), min, max);
    state.rangeEnd = clamp(Number(rangeMatch[2]), min, max);
    return;
  }

  const stepMatch = token.match(/^(\*|\d+)\/(\d+)$/);
  if (stepMatch) {
    state.mode = 'step';
    state.stepStart = stepMatch[1] === '*' ? min : clamp(Number(stepMatch[1]), min, max);
    state.stepInterval = clamp(Number(stepMatch[2]), 1, max - min + 1);
    return;
  }

  state.mode = 'specific';
  state.specific = parseNumberList(token, min, max);
}

function parseDayToken(token: string) {
  if (token === '*') {
    dayState.mode = 'every';
    return;
  }
  if (token === '?') {
    dayState.mode = 'unspecified';
    return;
  }
  if (token === 'L') {
    dayState.mode = 'last';
    return;
  }

  const weekdayMatch = token.match(/^(\d+)W$/);
  if (weekdayMatch) {
    dayState.mode = 'weekday';
    dayState.weekdayDay = clamp(Number(weekdayMatch[1]), 1, 31);
    return;
  }

  const rangeMatch = token.match(/^(\d+)-(\d+)$/);
  if (rangeMatch) {
    dayState.mode = 'range';
    dayState.rangeStart = clamp(Number(rangeMatch[1]), 1, 31);
    dayState.rangeEnd = clamp(Number(rangeMatch[2]), 1, 31);
    return;
  }

  const stepMatch = token.match(/^(\*|\d+)\/(\d+)$/);
  if (stepMatch) {
    dayState.mode = 'step';
    dayState.stepStart = stepMatch[1] === '*' ? 1 : clamp(Number(stepMatch[1]), 1, 31);
    dayState.stepInterval = clamp(Number(stepMatch[2]), 1, 31);
    return;
  }

  dayState.mode = 'specific';
  dayState.specific = parseNumberList(token, 1, 31);
}

function parseWeekToken(token: string) {
  if (token === '*') {
    weekState.mode = 'every';
    return;
  }
  if (token === '?') {
    weekState.mode = 'unspecified';
    return;
  }

  const rangeMatch = token.match(/^(\d+)-(\d+)$/);
  if (rangeMatch) {
    weekState.mode = 'range';
    weekState.rangeStart = clamp(Number(rangeMatch[1]), 1, 7);
    weekState.rangeEnd = clamp(Number(rangeMatch[2]), 1, 7);
    return;
  }

  const nthMatch = token.match(/^(\d)#(\d)$/);
  if (nthMatch) {
    weekState.mode = 'nth';
    weekState.nthDay = clamp(Number(nthMatch[1]), 1, 7);
    weekState.nthIndex = clamp(Number(nthMatch[2]), 1, 5);
    return;
  }

  const lastMatch = token.match(/^(\d)L$/);
  if (lastMatch) {
    weekState.mode = 'last';
    weekState.lastDay = clamp(Number(lastMatch[1]), 1, 7);
    return;
  }

  weekState.mode = 'specific';
  weekState.specific = parseNumberList(token, 1, 7);
}

function parseYearToken(token?: string) {
  if (!token) {
    yearState.mode = 'empty';
    return;
  }
  if (token === '*') {
    yearState.mode = 'every';
    return;
  }

  const rangeMatch = token.match(/^(\d+)-(\d+)$/);
  if (rangeMatch) {
    yearState.mode = 'range';
    yearState.rangeStart = clamp(Number(rangeMatch[1]), nowYear, nowYear + 100);
    yearState.rangeEnd = clamp(Number(rangeMatch[2]), nowYear, nowYear + 100);
    return;
  }

  const stepMatch = token.match(/^(\*|\d+)\/(\d+)$/);
  if (stepMatch) {
    yearState.mode = 'step';
    yearState.stepStart =
      stepMatch[1] === '*' ? nowYear : clamp(Number(stepMatch[1]), nowYear, nowYear + 100);
    yearState.stepInterval = clamp(Number(stepMatch[2]), 1, 100);
    return;
  }

  yearState.mode = 'specific';
  yearState.specific = parseNumberList(token, nowYear, nowYear + 100);
}

function parseExpression(expression: string) {
  const fields = expression.trim().split(/\s+/);
  if (fields.length < 6) {
    return;
  }

  parseCommonToken(fields[0]!, secondState, 0, 59);
  parseCommonToken(fields[1]!, minuteState, 0, 59);
  parseCommonToken(fields[2]!, hourState, 0, 23);
  parseDayToken(fields[3]!);
  parseCommonToken(fields[4]!, monthState, 1, 12);
  parseWeekToken(fields[5]!);
  parseYearToken(fields[6]);
}

function findNearestWeekday(year: number, month: number, day: number) {
  const maxDay = new Date(year, month, 0).getDate();
  let target = Math.min(day, maxDay);
  const date = new Date(year, month - 1, target);
  const jsWeek = date.getDay();
  if (jsWeek === 6) {
    target = target === 1 ? target + 2 : target - 1;
  } else if (jsWeek === 0) {
    target = target === maxDay ? target - 2 : target + 1;
  }
  return target;
}

function getQuartzWeekday(date: Date) {
  const day = date.getDay();
  return day === 0 ? 1 : day + 1;
}

function matchTokenPart(part: string, value: number, min: number, max: number) {
  if (part === '*') {
    return true;
  }
  if (/^\d+$/.test(part)) {
    return value === clamp(Number(part), min, max);
  }
  const rangeMatch = part.match(/^(\d+)-(\d+)$/);
  if (rangeMatch) {
    const start = clamp(Number(rangeMatch[1]), min, max);
    const end = clamp(Number(rangeMatch[2]), min, max);
    return value >= Math.min(start, end) && value <= Math.max(start, end);
  }
  const stepMatch = part.match(/^(\*|\d+)\/(\d+)$/);
  if (stepMatch) {
    const start = stepMatch[1] === '*' ? min : clamp(Number(stepMatch[1]), min, max);
    const step = Math.max(1, Number(stepMatch[2]));
    return value >= start && (value - start) % step === 0;
  }
  return false;
}

function matchStandardToken(token: string, value: number, min: number, max: number) {
  return token.split(',').some((part) => matchTokenPart(part.trim(), value, min, max));
}

function matchDayToken(token: string, date: Date) {
  if (token === '*' || token === '?') {
    return true;
  }

  const day = date.getDate();
  const year = date.getFullYear();
  const month = date.getMonth() + 1;
  const maxDay = new Date(year, month, 0).getDate();

  return token.split(',').some((raw) => {
    const part = raw.trim();
    if (!part) {
      return false;
    }
    if (part === 'L') {
      return day === maxDay;
    }
    const weekdayMatch = part.match(/^(\d+)W$/);
    if (weekdayMatch) {
      return day === findNearestWeekday(year, month, Number(weekdayMatch[1]));
    }
    return matchTokenPart(part, day, 1, 31);
  });
}

function matchWeekToken(token: string, date: Date) {
  if (token === '*' || token === '?') {
    return true;
  }

  const quartzWeekday = getQuartzWeekday(date);
  const year = date.getFullYear();
  const month = date.getMonth();

  return token.split(',').some((raw) => {
    const part = raw.trim();
    if (!part) {
      return false;
    }

    const nthMatch = part.match(/^(\d)#(\d)$/);
    if (nthMatch) {
      const day = clamp(Number(nthMatch[1]), 1, 7);
      const nth = clamp(Number(nthMatch[2]), 1, 5);
      if (quartzWeekday !== day) {
        return false;
      }
      const count = Math.ceil(date.getDate() / 7);
      return count === nth;
    }

    const lastMatch = part.match(/^(\d)L$/);
    if (lastMatch) {
      const day = clamp(Number(lastMatch[1]), 1, 7);
      if (quartzWeekday !== day) {
        return false;
      }
      const lastDate = new Date(year, month + 1, 0);
      while (getQuartzWeekday(lastDate) !== day) {
        lastDate.setDate(lastDate.getDate() - 1);
      }
      return date.getDate() === lastDate.getDate();
    }

    return matchTokenPart(part, quartzWeekday, 1, 7);
  });
}

function isMatchCron(expression: string, date: Date) {
  const fields = expression.trim().split(/\s+/);
  if (fields.length < 6) {
    return false;
  }

  const second = matchStandardToken(fields[0]!, date.getSeconds(), 0, 59);
  const minute = matchStandardToken(fields[1]!, date.getMinutes(), 0, 59);
  const hour = matchStandardToken(fields[2]!, date.getHours(), 0, 23);
  const month = matchStandardToken(fields[4]!, date.getMonth() + 1, 1, 12);

  const year = fields[6]
    ? matchStandardToken(fields[6]!, date.getFullYear(), nowYear, nowYear + 100)
    : true;

  const dayField = fields[3]!;
  const weekField = fields[5]!;

  const dayMatch = matchDayToken(dayField, date);
  const weekMatch = matchWeekToken(weekField, date);

  const dayWeekMatch =
    dayField === '?'
      ? weekMatch
      : weekField === '?'
        ? dayMatch
        : dayMatch && weekMatch;

  return second && minute && hour && month && year && dayWeekMatch;
}

function getNextRunTimes(expression: string, count = 20) {
  const result: string[] = [];
  const maxYears = nowYear + 100;
  const date = new Date();
  date.setMilliseconds(0);
  date.setSeconds(date.getSeconds() + 1);

  let guard = 0;
  while (result.length < count && date.getFullYear() <= maxYears && guard < 8_000_000) {
    if (isMatchCron(expression, date)) {
      result.push(dayjs(date).format('YYYY-MM-DD HH:mm:ss'));
      date.setSeconds(date.getSeconds() + 1);
      guard += 1;
      continue;
    }

    date.setSeconds(date.getSeconds() + 1);
    guard += 1;
  }

  return result;
}

const previewList = ref<string[]>([]);
const previewLoading = ref(false);

function refreshPreview() {
  previewLoading.value = true;
  setTimeout(() => {
    try {
      previewList.value = getNextRunTimes(cronExpression.value, 20);
    } catch {
      previewList.value = [];
    } finally {
      previewLoading.value = false;
    }
  }, 0);
}

function handlePresetChange(value: number | string | undefined) {
  if (!value) {
    return;
  }
  selectedPreset.value = String(value);
  parseExpression(String(value));
}

function handleReset() {
  selectedPreset.value = undefined;
  parseExpression('* * * * * ?');
}

function handleConfirm() {
  emit('fill', cronExpression.value);
  emit('hide');
}

function handleCancel() {
  emit('hide');
}

watch(
  () => props.expression,
  (value) => {
    if (value) {
      parseExpression(value);
    }
  },
  { immediate: true },
);

watch(
  () => dayState.mode,
  (mode) => {
    if (mode !== 'unspecified' && weekState.mode !== 'unspecified') {
      weekState.mode = 'unspecified';
    }
  },
);

watch(
  () => weekState.mode,
  (mode) => {
    if (mode !== 'unspecified' && dayState.mode !== 'unspecified') {
      dayState.mode = 'unspecified';
    }
  },
);

watch(
  cronExpression,
  (value) => {
    emit('update:expression', value);
    refreshPreview();
  },
  { immediate: true },
);

watch(activeKey, () => {
  closeAllSpecific(true);
});

onMounted(() => {
  document.addEventListener('mousedown', handleDocumentMouseDown, true);
});

onBeforeUnmount(() => {
  document.removeEventListener('mousedown', handleDocumentMouseDown, true);
});
</script>

<template>
  <div class="p-4">
    <div class="mb-4">
      <div class="mb-2 text-sm font-medium text-gray-600">常用预设</div>
      <Select
        v-model:value="selectedPreset"
        :get-popup-container="getPopupContainer"
        placeholder="选择预设表达式"
        style="width: 100%"
        @change="handlePresetChange"
      >
        <SelectOption
          v-for="preset in presets"
          :key="preset.value"
          :value="preset.value"
        >
          {{ preset.label }} ({{ preset.value }})
        </SelectOption>
      </Select>
    </div>

    <Tabs v-model:activeKey="activeKey">
      <TabPane key="second" tab="秒">
        <RadioGroup v-model:value="secondState.mode">
          <Space direction="vertical">
            <Radio value="every">通配符 (*)</Radio>
            <Radio value="point">指定秒 <InputNumber v-model:value="secondState.point" :min="0" :max="59" /></Radio>
            <Radio value="range">周期 <InputNumber v-model:value="secondState.rangeStart" :min="0" :max="58" /> - <InputNumber v-model:value="secondState.rangeEnd" :min="1" :max="59" /></Radio>
            <Radio value="step">从 <InputNumber v-model:value="secondState.stepStart" :min="0" :max="59" /> 开始, 每 <InputNumber v-model:value="secondState.stepInterval" :min="1" :max="59" /> 秒</Radio>
            <Radio value="specific">指定
              <Select
                v-model:value="secondState.specific"
                :get-popup-container="getPopupContainer"
                class="cron-specific-select"
                :open="specificOpen.second"
                mode="multiple"
                style="width: 340px"
                :max-tag-count="8"
                show-search
                allow-clear
                placeholder="点选秒值"
                @mousedown="stopSelectEvent"
                @click="stopSelectEvent"
                @focus="openSpecific('second')"
                @change="handleSpecificChange('second')"
                @dropdownVisibleChange="(open) => handleSpecificVisibleChange('second', open)"
              >
                <SelectOption v-for="v in numberOptions.secMin" :key="`s-${v}`" :value="v">{{ v }}</SelectOption>
              </Select>
            </Radio>
          </Space>
        </RadioGroup>
      </TabPane>

      <TabPane key="minute" tab="分">
        <RadioGroup v-model:value="minuteState.mode">
          <Space direction="vertical">
            <Radio value="every">通配符 (*)</Radio>
            <Radio value="point">指定分 <InputNumber v-model:value="minuteState.point" :min="0" :max="59" /></Radio>
            <Radio value="range">周期 <InputNumber v-model:value="minuteState.rangeStart" :min="0" :max="58" /> - <InputNumber v-model:value="minuteState.rangeEnd" :min="1" :max="59" /></Radio>
            <Radio value="step">从 <InputNumber v-model:value="minuteState.stepStart" :min="0" :max="59" /> 开始, 每 <InputNumber v-model:value="minuteState.stepInterval" :min="1" :max="59" /> 分</Radio>
            <Radio value="specific">指定
              <Select
                v-model:value="minuteState.specific"
                :get-popup-container="getPopupContainer"
                class="cron-specific-select"
                :open="specificOpen.minute"
                mode="multiple"
                style="width: 340px"
                :max-tag-count="8"
                show-search
                allow-clear
                placeholder="点选分钟值"
                @mousedown="stopSelectEvent"
                @click="stopSelectEvent"
                @focus="openSpecific('minute')"
                @change="handleSpecificChange('minute')"
                @dropdownVisibleChange="(open) => handleSpecificVisibleChange('minute', open)"
              >
                <SelectOption v-for="v in numberOptions.secMin" :key="`m-${v}`" :value="v">{{ v }}</SelectOption>
              </Select>
            </Radio>
          </Space>
        </RadioGroup>
      </TabPane>

      <TabPane key="hour" tab="时">
        <RadioGroup v-model:value="hourState.mode">
          <Space direction="vertical">
            <Radio value="every">通配符 (*)</Radio>
            <Radio value="point">指定时 <InputNumber v-model:value="hourState.point" :min="0" :max="23" /></Radio>
            <Radio value="range">周期 <InputNumber v-model:value="hourState.rangeStart" :min="0" :max="22" /> - <InputNumber v-model:value="hourState.rangeEnd" :min="1" :max="23" /></Radio>
            <Radio value="step">从 <InputNumber v-model:value="hourState.stepStart" :min="0" :max="23" /> 开始, 每 <InputNumber v-model:value="hourState.stepInterval" :min="1" :max="23" /> 小时</Radio>
            <Radio value="specific">指定
              <Select
                v-model:value="hourState.specific"
                :get-popup-container="getPopupContainer"
                class="cron-specific-select"
                :open="specificOpen.hour"
                mode="multiple"
                style="width: 340px"
                :max-tag-count="8"
                show-search
                allow-clear
                placeholder="点选小时值"
                @mousedown="stopSelectEvent"
                @click="stopSelectEvent"
                @focus="openSpecific('hour')"
                @change="handleSpecificChange('hour')"
                @dropdownVisibleChange="(open) => handleSpecificVisibleChange('hour', open)"
              >
                <SelectOption v-for="v in numberOptions.hour" :key="`h-${v}`" :value="v">{{ v }}</SelectOption>
              </Select>
            </Radio>
          </Space>
        </RadioGroup>
      </TabPane>

      <TabPane key="day" tab="日">
        <RadioGroup v-model:value="dayState.mode">
          <Space direction="vertical">
            <Radio value="every">通配符 (*)</Radio>
            <Radio value="unspecified">不指定 (?)</Radio>
            <Radio value="range">周期 <InputNumber v-model:value="dayState.rangeStart" :min="1" :max="30" /> - <InputNumber v-model:value="dayState.rangeEnd" :min="2" :max="31" /></Radio>
            <Radio value="step">从 <InputNumber v-model:value="dayState.stepStart" :min="1" :max="31" /> 开始, 每 <InputNumber v-model:value="dayState.stepInterval" :min="1" :max="31" /> 天</Radio>
            <Radio value="weekday">每月 <InputNumber v-model:value="dayState.weekdayDay" :min="1" :max="31" /> 号最近工作日 (W)</Radio>
            <Radio value="last">月末最后一天 (L)</Radio>
            <Radio value="specific">指定
              <Select
                v-model:value="dayState.specific"
                :get-popup-container="getPopupContainer"
                class="cron-specific-select"
                :open="specificOpen.day"
                mode="multiple"
                style="width: 340px"
                :max-tag-count="8"
                show-search
                allow-clear
                placeholder="点选日期"
                @mousedown="stopSelectEvent"
                @click="stopSelectEvent"
                @focus="openSpecific('day')"
                @change="handleSpecificChange('day')"
                @dropdownVisibleChange="(open) => handleSpecificVisibleChange('day', open)"
              >
                <SelectOption v-for="v in numberOptions.day" :key="`d-${v}`" :value="v">{{ v }}</SelectOption>
              </Select>
            </Radio>
          </Space>
        </RadioGroup>
      </TabPane>

      <TabPane key="month" tab="月">
        <RadioGroup v-model:value="monthState.mode">
          <Space direction="vertical">
            <Radio value="every">通配符 (*)</Radio>
            <Radio value="point">指定月 <InputNumber v-model:value="monthState.point" :min="1" :max="12" /></Radio>
            <Radio value="range">周期 <InputNumber v-model:value="monthState.rangeStart" :min="1" :max="11" /> - <InputNumber v-model:value="monthState.rangeEnd" :min="2" :max="12" /></Radio>
            <Radio value="step">从 <InputNumber v-model:value="monthState.stepStart" :min="1" :max="12" /> 开始, 每 <InputNumber v-model:value="monthState.stepInterval" :min="1" :max="12" /> 月</Radio>
            <Radio value="specific">指定
              <Select
                v-model:value="monthState.specific"
                :get-popup-container="getPopupContainer"
                class="cron-specific-select"
                :open="specificOpen.month"
                mode="multiple"
                style="width: 340px"
                :max-tag-count="8"
                show-search
                allow-clear
                placeholder="点选月份"
                @mousedown="stopSelectEvent"
                @click="stopSelectEvent"
                @focus="openSpecific('month')"
                @change="handleSpecificChange('month')"
                @dropdownVisibleChange="(open) => handleSpecificVisibleChange('month', open)"
              >
                <SelectOption v-for="v in numberOptions.month" :key="`mo-${v}`" :value="v">{{ v }}</SelectOption>
              </Select>
            </Radio>
          </Space>
        </RadioGroup>
      </TabPane>

      <TabPane key="week" tab="周">
        <RadioGroup v-model:value="weekState.mode">
          <Space direction="vertical">
            <Radio value="every">通配符 (*)</Radio>
            <Radio value="unspecified">不指定 (?)</Radio>
            <Radio value="range">
              周期
              <Select
                v-model:value="weekState.rangeStart"
                :get-popup-container="getPopupContainer"
                style="width: 120px"
                @mousedown="stopSelectEvent"
                @click="stopSelectEvent"
                @focus="weekState.mode = 'range'"
              >
                <SelectOption v-for="item in weekOptions" :key="`rs-${item.value}`" :value="item.value">
                  {{ item.label }}
                </SelectOption>
              </Select>
              -
              <Select
                v-model:value="weekState.rangeEnd"
                :get-popup-container="getPopupContainer"
                style="width: 120px"
                @mousedown="stopSelectEvent"
                @click="stopSelectEvent"
                @focus="weekState.mode = 'range'"
              >
                <SelectOption v-for="item in weekOptions" :key="`re-${item.value}`" :value="item.value">
                  {{ item.label }}
                </SelectOption>
              </Select>
            </Radio>
            <Radio value="nth">
              第 <InputNumber v-model:value="weekState.nthIndex" :min="1" :max="5" /> 个星期
              <Select
                v-model:value="weekState.nthDay"
                :get-popup-container="getPopupContainer"
                style="width: 120px"
                @mousedown="stopSelectEvent"
                @click="stopSelectEvent"
                @focus="weekState.mode = 'nth'"
              >
                <SelectOption v-for="item in weekOptions" :key="`nth-${item.value}`" :value="item.value">
                  {{ item.label }}
                </SelectOption>
              </Select>
              (#)
            </Radio>
            <Radio value="last">
              每月最后一个
              <Select
                v-model:value="weekState.lastDay"
                :get-popup-container="getPopupContainer"
                style="width: 120px"
                @mousedown="stopSelectEvent"
                @click="stopSelectEvent"
                @focus="weekState.mode = 'last'"
              >
                <SelectOption v-for="item in weekOptions" :key="`last-${item.value}`" :value="item.value">
                  {{ item.label }}
                </SelectOption>
              </Select>
              (L)
            </Radio>
            <Radio value="specific">指定
              <Select
                v-model:value="weekState.specific"
                :get-popup-container="getPopupContainer"
                class="cron-specific-select"
                :open="specificOpen.week"
                mode="multiple"
                style="width: 340px"
                :max-tag-count="8"
                show-search
                allow-clear
                placeholder="点选星期"
                @mousedown="stopSelectEvent"
                @click="stopSelectEvent"
                @focus="openSpecific('week')"
                @change="handleSpecificChange('week')"
                @dropdownVisibleChange="(open) => handleSpecificVisibleChange('week', open)"
              >
                <SelectOption
                  v-for="item in weekOptions"
                  :key="`w-${item.value}`"
                  :value="item.value"
                >
                  {{ item.label }}
                </SelectOption>
              </Select>
            </Radio>
          </Space>
        </RadioGroup>
      </TabPane>

      <TabPane key="year" tab="年(可选)">
        <RadioGroup v-model:value="yearState.mode">
          <Space direction="vertical">
            <Radio value="empty">留空(6位表达式)</Radio>
            <Radio value="every">每年 (*)</Radio>
            <Radio value="range">周期 <InputNumber v-model:value="yearState.rangeStart" :min="nowYear" :max="nowYear + 99" /> - <InputNumber v-model:value="yearState.rangeEnd" :min="nowYear + 1" :max="nowYear + 100" /></Radio>
            <Radio value="step">从 <InputNumber v-model:value="yearState.stepStart" :min="nowYear" :max="nowYear + 100" /> 开始, 每 <InputNumber v-model:value="yearState.stepInterval" :min="1" :max="100" /> 年</Radio>
            <Radio value="specific">指定
              <Select
                v-model:value="yearState.specific"
                :get-popup-container="getPopupContainer"
                class="cron-specific-select"
                :open="specificOpen.year"
                mode="multiple"
                style="width: 340px"
                :max-tag-count="8"
                show-search
                allow-clear
                placeholder="点选年份"
                @mousedown="stopSelectEvent"
                @click="stopSelectEvent"
                @focus="openSpecific('year')"
                @change="handleSpecificChange('year')"
                @dropdownVisibleChange="(open) => handleSpecificVisibleChange('year', open)"
              >
                <SelectOption v-for="v in numberOptions.year" :key="`y-${v}`" :value="v">{{ v }}</SelectOption>
              </Select>
            </Radio>
          </Space>
        </RadioGroup>
      </TabPane>
    </Tabs>

    <div class="mt-4 rounded bg-gray-50 p-4">
      <div class="mb-2 font-medium">Cron 表达式</div>
      <Input :value="cronExpression" readonly />
    </div>

    <div class="mt-4 rounded bg-gray-50 p-4">
      <div class="mb-2 font-medium">最近执行时间预览</div>
      <div v-if="previewLoading" class="text-gray-500">计算中...</div>
      <ul v-else class="max-h-48 overflow-auto text-sm leading-6">
        <li v-for="item in previewList" :key="item">{{ item }}</li>
        <li v-if="previewList.length === 0" class="text-gray-500">暂无匹配结果</li>
      </ul>
    </div>

    <div class="mt-6 flex justify-end gap-2">
      <Button @click="handleReset">重置</Button>
      <Button @click="handleCancel">取消</Button>
      <Button type="primary" @click="handleConfirm">确定</Button>
    </div>
  </div>
</template>
