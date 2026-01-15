<script setup lang="ts">
import type { Dayjs } from 'dayjs';

import type { SysWorkDays } from '#/api/system/workDays/model';

import { computed, h, ref, watch } from 'vue';

import { Calendar } from 'ant-design-vue';
import dayjs from 'dayjs';

interface Props {
  workDays: SysWorkDays[];
  swcId: String;
}

const props = defineProps<Props>();

// const emit = defineEmits<{
//   reload: [];
// }>();

const selectedDate = ref<Dayjs>(dayjs());
const selectedDates = ref<string[]>([]);

// 将工作日数据转换为日期映射
const workDaysMap = computed(() => {
  const map = new Map<string, SysWorkDays>();
  props.workDays.forEach((item) => {
    if (item.dateValue) {
      map.set(item.dateValue, item);
    }
  });
  return map;
});

// 获取日期的自定义内容
const getDateCellContent = (value: Dayjs) => {
  const dateStr = value.format('YYYY-MM-DD');
  const workDay = workDaysMap.value.get(dateStr);

  if (!workDay) {
    return null;
  }

  const isWorkDay = workDay.isWorkDay === 'Y';

  return {
    isWorkDay,
    dayInfo: workDay.dayInfo,
  };
};

// 日历单元格渲染
const dateCellRender = (value: Dayjs) => {
  const content = getDateCellContent(value);
  if (!content) return null;

  const { isWorkDay, dayInfo } = content;

  return h('div', { class: 'calendar-cell-content' }, [
    h(
      'div',
      { class: `workday-badge ${isWorkDay ? 'workday' : 'holiday'}` },
      isWorkDay ? '工作日' : '休息日',
    ),
    dayInfo ? h('div', { class: 'day-info' }, dayInfo) : null,
  ]);
};

// 选择日期
const onSelect = (value: Dayjs) => {
  selectedDate.value = value;
};

// 监听工作日数据变化，更新日历
watch(
  () => props.workDays,
  (newWorkDays) => {
    selectedDates.value = newWorkDays
      .map((item) => item.dateValue)
      .filter(Boolean) as string[];
  },
  { immediate: true, deep: true },
);
</script>

<template>
  <div class="work-days-calendar">
    <Calendar
      v-model:value="selectedDate"
      :fullscreen="true"
      @select="onSelect"
    >
      <template #dateCellRender="{ current }">
        <component :is="dateCellRender(current)" />
      </template>
    </Calendar>
  </div>
</template>

<style scoped>
.work-days-calendar {
  padding: 16px;
  background: #fff;
  border-radius: 8px;
}

.calendar-cell-content {
  display: flex;
  flex-direction: column;
  gap: 4px;
  align-items: center;
  height: 100%;
  padding: 4px;
}

.workday-badge {
  padding: 2px 6px;
  font-size: 12px;
  font-weight: 500;
  border-radius: 4px;
}

.workday-badge.workday {
  color: #1890ff;
}

.workday-badge.holiday {
  color: #ff4d4f;
}

.day-info {
  width: 100%;
  overflow: hidden;
  text-overflow: ellipsis;
  font-size: 10px;
  color: #666;
  text-align: center;
  white-space: nowrap;
  white-space: pre-wrap;
}

:deep(.ant-picker-calendar-date-content) {
  height: 100%;
}

:deep(.ant-picker-calendar-date) {
  height: 100px;
}
</style>
