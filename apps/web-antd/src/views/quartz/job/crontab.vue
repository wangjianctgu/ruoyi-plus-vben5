<script setup lang="ts">
import { computed, ref, watch } from 'vue';

import {
  Button,
  Input,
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

const props = defineProps<{
  expression?: string;
}>();

const emit = defineEmits<{
  fill: [value: string];
  hide: [];
  'update:expression': [value: string];
}>();

const expression = ref<string>(props.expression || '* * * * * ?');

const activeKey = ref('second');

// 每个时间单位的类型
const secondType = ref('1');
const minuteType = ref('1');
const hourType = ref('1');
const dayType = ref('1');
const monthType = ref('1');
const weekType = ref('1');

// 自定义值
const secondValue = ref('');
const minuteValue = ref('');
const hourValue = ref('');
const dayValue = ref('');
const monthValue = ref('');
const weekValue = ref('');

// 周期值
const secondCycleStart = ref('0');
const secondCycleEnd = ref('59');
const minuteCycleStart = ref('0');
const minuteCycleEnd = ref('59');
const hourCycleStart = ref('0');
const hourCycleEnd = ref('23');
const dayCycleStart = ref('1');
const dayCycleEnd = ref('31');
const monthCycleStart = ref('1');
const monthCycleEnd = ref('12');

// 间隔值
const secondInterval = ref('5');
const minuteInterval = ref('5');
const hourInterval = ref('2');
const dayInterval = ref('7');
const monthInterval = ref('3');

// 常用预设
const presets = [
  { label: '每秒', value: '* * * * * ?' },
  { label: '每分钟', value: '0 * * * * ?' },
  { label: '每小时', value: '0 0 * * * ?' },
  { label: '每天0点', value: '0 0 0 * * ?' },
  { label: '每周一0点', value: '0 0 0 ? * 1' },
  { label: '每月1号0点', value: '0 0 0 1 * ?' },
  { label: '每天12点', value: '0 0 12 * * ?' },
  { label: '每天18点', value: '0 0 18 * * ?' },
];

// 计算每个时间单位的值
const second = computed(() => {
  switch (secondType.value) {
    case '1': {
      return '*';
    }
    case '2': {
      return '0';
    }
    case '3': {
      return `*/${secondInterval.value}`;
    }
    case '4': {
      return `${secondCycleStart.value}-${secondCycleEnd.value}`;
    }
    case '5': {
      return secondValue.value || '*';
    }
    default: {
      return '*';
    }
  }
});

const minute = computed(() => {
  switch (minuteType.value) {
    case '1': {
      return '*';
    }
    case '2': {
      return '0';
    }
    case '3': {
      return `*/${minuteInterval.value}`;
    }
    case '4': {
      return `${minuteCycleStart.value}-${minuteCycleEnd.value}`;
    }
    case '5': {
      return minuteValue.value || '*';
    }
    default: {
      return '*';
    }
  }
});

const hour = computed(() => {
  switch (hourType.value) {
    case '1': {
      return '*';
    }
    case '2': {
      return '0';
    }
    case '3': {
      return `*/${hourInterval.value}`;
    }
    case '4': {
      return `${hourCycleStart.value}-${hourCycleEnd.value}`;
    }
    case '5': {
      return hourValue.value || '*';
    }
    default: {
      return '*';
    }
  }
});

const day = computed(() => {
  switch (dayType.value) {
    case '1': {
      return '*';
    }
    case '2': {
      return '1';
    }
    case '3': {
      return `*/${dayInterval.value}`;
    }
    case '4': {
      return `${dayCycleStart.value}-${dayCycleEnd.value}`;
    }
    case '5': {
      return dayValue.value || '*';
    }
    default: {
      return '*';
    }
  }
});

const month = computed(() => {
  switch (monthType.value) {
    case '1': {
      return '*';
    }
    case '2': {
      return '1';
    }
    case '3': {
      return `*/${monthInterval.value}`;
    }
    case '4': {
      return `${monthCycleStart.value}-${monthCycleEnd.value}`;
    }
    case '5': {
      return monthValue.value || '*';
    }
    default: {
      return '*';
    }
  }
});

const week = computed(() => {
  switch (weekType.value) {
    case '1': {
      return '?';
    }
    case '2': {
      return '1';
    }
    case '3': {
      return '2';
    }
    case '4': {
      return '3';
    }
    case '5': {
      return '4';
    }
    case '6': {
      return '5';
    }
    case '7': {
      return '6';
    }
    case '8': {
      return '0';
    }
    case '9': {
      return weekValue.value || '?';
    }
    default: {
      return '?';
    }
  }
});

// 更新表达式
watch([second, minute, hour, day, month, week], () => {
  expression.value = `${second.value} ${minute.value} ${hour.value} ${day.value} ${month.value} ${week.value}`;
  emit('update:expression', expression.value);
});

// 解析表达式
function parseExpression(exp: string) {
  const parts = exp.split(' ');
  if (parts.length >= 6) {
    const parseValue = (
      val: string,
      typeRef: any,
      valueRef: any,
      intervalRef?: any,
    ) => {
      if (val === '*') {
        typeRef.value = '1';
      } else if (val === '0') {
        typeRef.value = '2';
      } else if (val.startsWith('*/')) {
        typeRef.value = '3';
        if (intervalRef) {
          intervalRef.value = val.replace('*/', '');
        }
      } else if (val.includes('-')) {
        typeRef.value = '4';
        const [start, end] = val.split('-');
        if (valueRef.start !== undefined && valueRef.end !== undefined) {
          valueRef.start.value = start;
          valueRef.end.value = end;
        }
      } else {
        typeRef.value = '5';
        valueRef.value = val;
      }
    };

    parseValue(parts[0] || '*', secondType, secondValue, secondInterval);
    parseValue(parts[1] || '*', minuteType, minuteValue, minuteInterval);
    parseValue(parts[2] || '*', hourType, hourValue, hourInterval);
    parseValue(parts[3] || '*', dayType, dayValue, dayInterval);
    parseValue(parts[4] || '*', monthType, monthValue, monthInterval);

    weekType.value = parts[5] === '?' ? '1' : parts[5] || '1';
  }
}

watch(
  () => props.expression,
  (val) => {
    if (val) {
      expression.value = val;
      parseExpression(val);
    }
  },
  { immediate: true },
);

// 选择预设
function handlePresetChange(value: number | string | undefined) {
  if (value) {
    expression.value = String(value);
    parseExpression(String(value));
  }
}

function handleConfirm() {
  emit('fill', expression.value);
  emit('hide');
}

function handleCancel() {
  emit('hide');
}
</script>

<template>
  <div class="p-4">
    <!-- 常用预设 -->
    <div class="mb-4">
      <div class="mb-2 text-sm font-medium text-gray-600">常用预设：</div>
      <Select
        :value="expression"
        placeholder="选择常用预设"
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

    <Tabs v-model:active-key="activeKey">
      <TabPane key="second" tab="秒">
        <RadioGroup v-model:value="secondType">
          <Space direction="vertical">
            <Radio value="1">每秒</Radio>
            <Radio value="2">第0秒</Radio>
            <Radio value="3">
              周期：每
              <Input
                v-model:value="secondInterval"
                style="width: 60px"
                placeholder="间隔"
              />
              秒
            </Radio>
            <Radio value="4">
              周期：
              <Input
                v-model:value="secondCycleStart"
                style="width: 80px"
                placeholder="开始"
              />
              -
              <Input
                v-model:value="secondCycleEnd"
                style="width: 80px"
                placeholder="结束"
              />
              秒
            </Radio>
            <Radio value="5">
              自定义：
              <Input
                v-model:value="secondValue"
                style="width: 200px"
                placeholder="例如：0,10,20,30,40,50"
              />
            </Radio>
          </Space>
        </RadioGroup>
      </TabPane>
      <TabPane key="minute" tab="分">
        <RadioGroup v-model:value="minuteType">
          <Space direction="vertical">
            <Radio value="1">每分</Radio>
            <Radio value="2">第0分</Radio>
            <Radio value="3">
              周期：每
              <Input
                v-model:value="minuteInterval"
                style="width: 60px"
                placeholder="间隔"
              />
              分
            </Radio>
            <Radio value="4">
              周期：
              <Input
                v-model:value="minuteCycleStart"
                style="width: 80px"
                placeholder="开始"
              />
              -
              <Input
                v-model:value="minuteCycleEnd"
                style="width: 80px"
                placeholder="结束"
              />
              分
            </Radio>
            <Radio value="5">
              自定义：
              <Input
                v-model:value="minuteValue"
                style="width: 200px"
                placeholder="例如：0,10,20,30,40,50"
              />
            </Radio>
          </Space>
        </RadioGroup>
      </TabPane>
      <TabPane key="hour" tab="时">
        <RadioGroup v-model:value="hourType">
          <Space direction="vertical">
            <Radio value="1">每小时</Radio>
            <Radio value="2">第0时</Radio>
            <Radio value="3">
              周期：每
              <Input
                v-model:value="hourInterval"
                style="width: 60px"
                placeholder="间隔"
              />
              小时
            </Radio>
            <Radio value="4">
              周期：
              <Input
                v-model:value="hourCycleStart"
                style="width: 80px"
                placeholder="开始"
              />
              -
              <Input
                v-model:value="hourCycleEnd"
                style="width: 80px"
                placeholder="结束"
              />
              时
            </Radio>
            <Radio value="5">
              自定义：
              <Input
                v-model:value="hourValue"
                style="width: 200px"
                placeholder="例如：0,6,12,18"
              />
            </Radio>
          </Space>
        </RadioGroup>
      </TabPane>
      <TabPane key="day" tab="日">
        <RadioGroup v-model:value="dayType">
          <Space direction="vertical">
            <Radio value="1">每天</Radio>
            <Radio value="2">第1天</Radio>
            <Radio value="3">
              周期：每
              <Input
                v-model:value="dayInterval"
                style="width: 60px"
                placeholder="间隔"
              />
              天
            </Radio>
            <Radio value="4">
              周期：
              <Input
                v-model:value="dayCycleStart"
                style="width: 80px"
                placeholder="开始"
              />
              -
              <Input
                v-model:value="dayCycleEnd"
                style="width: 80px"
                placeholder="结束"
              />
              天
            </Radio>
            <Radio value="5">
              自定义：
              <Input
                v-model:value="dayValue"
                style="width: 200px"
                placeholder="例如：1,15,30"
              />
            </Radio>
          </Space>
        </RadioGroup>
      </TabPane>
      <TabPane key="month" tab="月">
        <RadioGroup v-model:value="monthType">
          <Space direction="vertical">
            <Radio value="1">每月</Radio>
            <Radio value="2">第1月</Radio>
            <Radio value="3">
              周期：每
              <Input
                v-model:value="monthInterval"
                style="width: 60px"
                placeholder="间隔"
              />
              月
            </Radio>
            <Radio value="4">
              周期：
              <Input
                v-model:value="monthCycleStart"
                style="width: 80px"
                placeholder="开始"
              />
              -
              <Input
                v-model:value="monthCycleEnd"
                style="width: 80px"
                placeholder="结束"
              />
              月
            </Radio>
            <Radio value="5">
              自定义：
              <Input
                v-model:value="monthValue"
                style="width: 200px"
                placeholder="例如：1,3,6,9,12"
              />
            </Radio>
          </Space>
        </RadioGroup>
      </TabPane>
      <TabPane key="week" tab="周">
        <RadioGroup v-model:value="weekType">
          <Space direction="vertical">
            <Radio value="1">不指定</Radio>
            <Radio value="2">周一</Radio>
            <Radio value="3">周二</Radio>
            <Radio value="4">周三</Radio>
            <Radio value="5">周四</Radio>
            <Radio value="6">周五</Radio>
            <Radio value="7">周六</Radio>
            <Radio value="8">周日</Radio>
            <Radio value="9">
              自定义：
              <Input
                v-model:value="weekValue"
                style="width: 200px"
                placeholder="例如：1,2,3,4,5"
              />
            </Radio>
          </Space>
        </RadioGroup>
      </TabPane>
    </Tabs>

    <div class="mt-6 rounded bg-gray-50 p-4">
      <div class="mb-2 font-medium">Cron表达式：</div>
      <Input v-model:value="expression" readonly />
    </div>

    <div class="mt-6 flex justify-end gap-2">
      <Button @click="handleCancel">取消</Button>
      <Button type="primary" @click="handleConfirm">确定</Button>
    </div>
  </div>
</template>
