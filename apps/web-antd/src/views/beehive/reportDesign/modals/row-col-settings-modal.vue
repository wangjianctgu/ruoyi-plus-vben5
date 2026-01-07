<script setup lang="ts">
import { computed, h, ref } from 'vue';

import { useVbenModal } from '@vben/common-ui';

import { DeleteOutlined, PlusOutlined } from '@ant-design/icons-vue';
import {
  Button,
  Input,
  InputNumber,
  message,
  Modal,
  Select,
  SelectOption,
  Space,
  Switch,
  Table,
} from 'ant-design-vue';

import { getCols, getRows, setCols, setRows } from '#/api/beehive/reportDesign';

const emit = defineEmits<{
  saveSuccess: [];
}>();

const [ModalComponent, modalApi] = useVbenModal({
  async onOpenChange(isOpen) {
    if (isOpen) {
      const data = modalApi.getData<{
        caliberId: string;
        type: 'col' | 'row';
      }>();
      if (data) {
        settingsType.value = data.type;
        caliberId.value = data.caliberId;
        await loadSettings();
      }
    }
  },
});

const loading = ref(false);
const saveLoading = ref(false);
const settingsType = ref<'col' | 'row'>('row');
const caliberId = ref('');
const settingsData = ref<any[]>([]);

const modalTitle = computed(() => {
  return settingsType.value === 'row' ? '行设置' : '列设置';
});

const idField = computed(() => {
  return settingsType.value === 'row' ? 'rowId' : 'colId';
});

const nameField = computed(() => {
  return settingsType.value === 'row' ? 'rowName' : 'colName';
});

const numField = computed(() => {
  return settingsType.value === 'row' ? 'realRowNum' : 'realColNum';
});

// 表格列定义
const columns = computed(() => [
  {
    title: settingsType.value === 'row' ? '行号' : '列号',
    dataIndex: numField.value,
    width: 100,
    customRender: ({ record, index }: any) =>
      h(InputNumber, {
        value: record[numField.value],
        min: 1,
        size: 'small',
        class: 'w-full',
        onChange: (val: number) => {
          settingsData.value[index][numField.value] = val;
        },
      }),
  },
  {
    title: settingsType.value === 'row' ? '行编号' : '列编号',
    dataIndex: idField.value,
    width: 120,
    customRender: ({ record, index }: any) =>
      h(Input, {
        value: record[idField.value],
        size: 'small',
        onChange: (e: any) => {
          settingsData.value[index][idField.value] = e.target.value;
        },
      }),
  },
  {
    title: '名称',
    dataIndex: nameField.value,
    width: 200,
    customRender: ({ record, index }: any) =>
      h(Input, {
        value: record[nameField.value],
        size: 'small',
        onChange: (e: any) => {
          settingsData.value[index][nameField.value] = e.target.value;
        },
      }),
  },
  {
    title: '数据类型',
    dataIndex: 'dataType',
    width: 120,
    customRender: ({ record, index }: any) =>
      h(
        Select,
        {
          value: record.dataType,
          size: 'small',
          style: { width: '100%' },
          allowClear: true,
          onChange: (val: string) => {
            settingsData.value[index].dataType = val;
          },
        },
        () => [
          h(SelectOption, { value: '数值' }, () => '数值'),
          h(SelectOption, { value: '文本' }, () => '文本'),
        ],
      ),
  },
  {
    title: '精度',
    dataIndex: 'precisionNum',
    width: 100,
    customRender: ({ record, index }: any) =>
      h(InputNumber, {
        value: record.precisionNum,
        min: -1,
        max: 6,
        size: 'small',
        class: 'w-full',
        onChange: (val: number) => {
          settingsData.value[index].precisionNum = val;
        },
      }),
  },
  {
    title: '单位',
    dataIndex: 'unit',
    width: 100,
    customRender: ({ record, index }: any) =>
      h(
        Select,
        {
          value: String(record.unit ?? '-1'),
          size: 'small',
          style: { width: '100%' },
          allowClear: true,
          onChange: (val: string) => {
            settingsData.value[index].unit =
              val === '-1' ? -1 : Number.parseInt(val);
          },
        },
        () => [
          h(SelectOption, { value: '-1' }, () => '默认'),
          h(SelectOption, { value: '0' }, () => '个'),
          h(SelectOption, { value: '1' }, () => '十'),
          h(SelectOption, { value: '2' }, () => '百'),
          h(SelectOption, { value: '3' }, () => '千'),
          h(SelectOption, { value: '4' }, () => '万'),
          h(SelectOption, { value: '5' }, () => '十万'),
          h(SelectOption, { value: '6' }, () => '百万'),
          h(SelectOption, { value: '7' }, () => '千万'),
          h(SelectOption, { value: '8' }, () => '亿'),
        ],
      ),
  },
  {
    title: '只读',
    dataIndex: 'readOnly',
    width: 80,
    customRender: ({ record, index }: any) =>
      h(Switch, {
        checked: record.readOnly === 'Y',
        size: 'small',
        onChange: (val: boolean) => {
          settingsData.value[index].readOnly = val ? 'Y' : 'N';
        },
      }),
  },
  {
    title: '扩展',
    dataIndex: 'expendFlag',
    width: 80,
    customRender: ({ record, index }: any) =>
      h(Switch, {
        checked: record.expendFlag === 'Y',
        size: 'small',
        onChange: (val: boolean) => {
          settingsData.value[index].expendFlag = val ? 'Y' : 'N';
        },
      }),
  },
  {
    title: '操作',
    dataIndex: 'action',
    width: 80,
    fixed: 'right',
    customRender: ({ index }: any) =>
      h(
        Button,
        {
          type: 'text',
          danger: true,
          size: 'small',
          onClick: () => handleDelete(index),
        },
        () => h(DeleteOutlined),
      ),
  },
]);

// 加载设置数据
async function loadSettings() {
  loading.value = true;
  try {
    const apiCall = settingsType.value === 'row' ? getRows : getCols;
    const data = await apiCall(caliberId.value, -1);
    settingsData.value = (data || []).map((item: any, index: number) => ({
      ...item,
      [numField.value]: item[numField.value] || index + 1,
      precisionNum: item.precisionNum ?? -1,
      unit: item.unit ?? -1,
      readOnly: item.readOnly || 'N',
      expendFlag: item.expendFlag || 'N',
    }));
  } catch {
    message.error('加载数据失败');
  } finally {
    loading.value = false;
  }
}

// 添加行/列
function handleAdd() {
  const maxNum =
    settingsData.value.length > 0
      ? Math.max(...settingsData.value.map((item) => item[numField.value]))
      : 0;

  settingsData.value.push({
    [numField.value]: maxNum + 1,
    [idField.value]: `${settingsType.value === 'row' ? 'R' : 'C'}${maxNum + 1}`,
    [nameField.value]: '',
    caliberId: caliberId.value,
    dataType: '',
    precisionNum: -1,
    unit: -1,
    readOnly: 'N',
    expendFlag: 'N',
    viewFormat: '',
  });
}

// 删除行/列
function handleDelete(index: number) {
  Modal.confirm({
    title: '确认删除',
    content: `确定要删除这${settingsType.value === 'row' ? '行' : '列'}吗？`,
    okType: 'danger',
    onOk: () => {
      settingsData.value.splice(index, 1);
    },
  });
}

// 保存设置
async function handleSubmit() {
  saveLoading.value = true;
  try {
    const apiCall = settingsType.value === 'row' ? setRows : setCols;
    const formattedData = settingsData.value.map((item) => ({
      caliberId: caliberId.value,
      [numField.value]: item[numField.value],
      [idField.value]: item[idField.value],
      [nameField.value]: item[nameField.value],
      dataType: item.dataType || '',
      precisionNum: item.precisionNum,
      unit: item.unit,
      readOnly: item.readOnly || 'N',
      expendFlag: item.expendFlag || 'N',
      viewFormat: item.viewFormat || '',
    }));

    await apiCall(formattedData as any, caliberId.value);
    message.success('保存成功');
    emit('saveSuccess');
  } catch (error: any) {
    message.error(error.message || '保存失败');
  } finally {
    saveLoading.value = false;
  }
}
</script>

<template>
  <ModalComponent :title="modalTitle" class="w-[1200px]">
    <div class="p-4">
      <div class="mb-4">
        <Space>
          <Button type="primary" @click="handleAdd">
            <template #icon><PlusOutlined /></template>
            添加
          </Button>
          <Button type="primary" :loading="saveLoading" @click="handleSubmit">
            保存
          </Button>
        </Space>
      </div>

      <Table
        :columns="columns"
        :data-source="settingsData"
        :loading="loading"
        :pagination="false"
        :scroll="{ y: 500, x: 1100 }"
        row-key="rowId"
        size="small"
        bordered
      />
    </div>

    <template #footer>
      <Button @click="modalApi.close()">关闭</Button>
    </template>
  </ModalComponent>
</template>
