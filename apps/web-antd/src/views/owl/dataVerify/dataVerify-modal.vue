<script setup lang="ts">
import type { RuleObject } from 'ant-design-vue/es/form';

import { computed, ref } from 'vue';

import { useVbenModal } from '@vben/common-ui';
import { $t } from '@vben/locales';
import { cloneDeep } from '@vben/utils';

import {
  Checkbox,
  CheckboxGroup,
  Col,
  Divider,
  Form,
  FormItem,
  Input,
  InputNumber,
  message,
  Radio,
  Row,
  Select,
  Space,
} from 'ant-design-vue';

import {
  addDataVerify,
  getDataVerify,
  testSQL,
  updateDataVerify,
} from '#/api/owl/dataVerify';
import { queryDataTableList } from '#/api/owl/dataTable';
import {
  queryDataTableColumnList,
} from '#/api/owl/dataTableColumn';
import {
  queryDataVerifyPatternList,
} from '#/api/owl/dataVerifyPattern';
import {
  queryDataVerifySqlList,
} from '#/api/owl/dataVerifySql';
import { useBeforeCloseDiff } from '#/utils/popup';

const emit = defineEmits<{ reload: [] }>();

const isUpdate = ref(false);
const title = computed(() => {
  return isUpdate.value ? $t('pages.common.edit') : $t('pages.common.add');
});

interface FormData {
  verifyId?: string;
  tableName?: string;
  tableDes?: string;
  className?: string;
  fieldName?: string;
  fieldDes?: string;
  fieldType?: string;
  javaField?: string;
  javaType?: string;
  ifRequired?: string;
  verifyRequiredMessage?: string;
  fieldMin?: number;
  fieldMax?: number;
  verifyLenMessage?: string;
  verifyPatternNo?: string;
  verifyPatternName?: string;
  verifyPattern?: string;
  verifyPatternMessage?: string;
  verifySqlNo?: string;
  verifySqlName?: string;
  verifySql?: string;
  verifySqlMessage?: string;
  verifyOtherName?: string;
  verifyOther?: string;
  verifyOtherMessage?: string;
  paras?: string;
  businessType?: string;
  veriryType?: string;
  ruleType?: string;
  filterJava?: string;
  filterSql?: string;
  ifEnableVerify?: string[];
  processedSql?: string;
  sort?: number;
  remark?: string;
  createBy?: string;
  createTime?: string;
  updateBy?: string;
  updateTime?: string;
}

const defaultValues: FormData = {
  verifyId: undefined,
  tableName: '',
  tableDes: '',
  className: '',
  fieldName: '',
  fieldDes: '',
  fieldType: '',
  javaField: '',
  javaType: '',
  ifRequired: 'N',
  verifyRequiredMessage: '',
  fieldMin: undefined,
  fieldMax: undefined,
  verifyLenMessage: '',
  verifyPatternNo: '',
  verifyPatternName: '',
  verifyPattern: '',
  verifyPatternMessage: '',
  verifySqlNo: '',
  verifySqlName: '',
  verifySql: '',
  verifySqlMessage: '',
  verifyOtherName: '',
  verifyOther: '',
  verifyOtherMessage: '',
  paras: '',
  businessType: '',
  veriryType: '',
  ruleType: '',
  filterJava: '',
  filterSql: '',
  ifEnableVerify: [],
  processedSql: '',
  sort: 0,
  remark: '',
};

const formData = ref(defaultValues);

// 下拉选项数据
const tables = ref<any[]>([]);
const columns = ref<any[]>([]);
const verifyPatterns = ref<any[]>([]);
const verifySqls = ref<any[]>([]);

// 字段类型选项
const fieldTypeOptions = [
  { label: '字符串', value: 'String' },
  { label: '整数', value: 'Integer' },
  { label: '长整数', value: 'Long' },
  { label: '浮点数', value: 'Float' },
  { label: '双精度', value: 'Double' },
  { label: '布尔值', value: 'Boolean' },
  { label: '日期', value: 'Date' },
  { label: '时间', value: 'DateTime' },
  { label: '文本', value: 'Text' },
];

// JAVA类型选项
const javaTypeOptions = [
  { label: 'Long', value: 'Long' },
  { label: 'String', value: 'String' },
  { label: 'Date', value: 'Date' },
  { label: 'Map', value: 'Map' },
  { label: 'List', value: 'List' },
  { label: 'BigDecimal', value: 'BigDecimal' },
  { label: 'Integer', value: 'Integer' },
  { label: 'Boolean', value: 'Boolean' },
  { label: 'Double', value: 'Double' },
];

// 业务类型选项
const businessTypeOptions = [
  { label: '总账分户账校验', value: '总账分户账校验' },
  { label: '总账会计科目校验', value: '总账会计科目校验' },
];

// 校验类型选项
const veriryTypeOptions = [
  { label: '校验规则', value: 'VERIFY' },
  { label: '预警规则', value: 'WARN' },
];

// 规则类型选项
const ruleTypeOptions = [
  { label: '表间校验', value: '表间校验' },
  { label: '表内校验', value: '表内校验' },
];

// 是否启用校验选项
const ifEnableVerifyOptions = [
  { label: '前端VUE JS', value: '前端VUE JS' },
  { label: '后端JAVA', value: '后端JAVA' },
  { label: '前端正则', value: '前端正则' },
  { label: '后端正则', value: '后端正则' },
  { label: 'SQL规则', value: 'SQL规则' },
];

type AntdFormRules<T> = Partial<Record<keyof T, RuleObject[]>> & {
  [key: string]: RuleObject[];
};

const formRules = ref<AntdFormRules<FormData>>({
  tableName: [{ required: true, message: $t('ui.formRules.required') }],
  fieldName: [{ required: true, message: $t('ui.formRules.required') }],
  ifRequired: [{ required: true, message: $t('ui.formRules.required') }],
});

const { validate, validateInfos, resetFields } = Form.useForm(
  formData,
  formRules,
);

function customFormValueGetter() {
  return JSON.stringify(formData.value);
}

const { onBeforeClose, markInitialized, resetInitialized } = useBeforeCloseDiff(
  {
    initializedGetter: customFormValueGetter,
    currentGetter: customFormValueGetter,
  },
);

const [BasicModal, modalApi] = useVbenModal({
  class: 'w-[1200px]',
  fullscreenButton: true,
  onBeforeClose,
  onClosed: handleClosed,
  onConfirm: handleConfirm,
  onOpenChange: async (isOpen) => {
    if (!isOpen) {
      return null;
    }
    modalApi.modalLoading(true);

    // 加载下拉选项数据
    await loadDropdownData();

    const { id } = modalApi.getData() as { id?: string };
    isUpdate.value = !!id;
    if (isUpdate.value && id) {
      const record = await getDataVerify(id);
      formData.value = {
        ...record,
        ifEnableVerify: record.ifEnableVerify ? record.ifEnableVerify.split(',') : [],
      };
      // 如果有表名，加载字段列表
      if (record.tableName) {
        await tableInfo(record.tableName, true);
      }
    }
    await markInitialized();

    modalApi.modalLoading(false);
  },
});

async function loadDropdownData() {
  try {
    const [tablesRes, patternsRes, sqlsRes] = await Promise.all([
      queryDataTableList(),
      queryDataVerifyPatternList(),
      queryDataVerifySqlList(),
    ]);
    tables.value = tablesRes || [];
    verifyPatterns.value = patternsRes || [];
    verifySqls.value = sqlsRes || [];
  } catch (error) {
    console.error('加载下拉选项失败:', error);
  }
}

// 表名变化事件
async function tableInfo(tableName: string, isUpdateMode = false) {
  if (!tableName) {
    columns.value = [];
    return;
  }

  const table = tables.value.find((t) => t.tableName === tableName);
  if (table) {
    formData.value.className = table.className;
    formData.value.tableDes = table.tableDes;
  }

  if (!isUpdateMode) {
    formData.value.fieldName = '';
  }

  try {
    const columnsRes = await queryDataTableColumnList({ tableId: table?.tableId });
    columns.value = columnsRes || [];
  } catch (error) {
    console.error('加载字段列表失败:', error);
  }
}

// 字段名变化事件
function columnInfo(fieldName: string) {
  if (!fieldName) {
    return;
  }

  const column = columns.value.find((c) => c.fieldName === fieldName);
  if (column) {
    formData.value.fieldDes = column.fieldDes;
    formData.value.fieldType = column.fieldType;
    formData.value.javaField = column.javaField;
    formData.value.javaType = column.javaType;
  }
}

// 是否必填变化事件
function ifRequiredChange() {
  if (formData.value.ifRequired === 'Y') {
    formData.value.verifyRequiredMessage = `${formData.value.fieldDes}不可为空`;
  } else {
    formData.value.verifyRequiredMessage = '';
  }
}

// 长度变化事件
function fieldLenChange() {
  if (formData.value.fieldMax && formData.value.fieldMin) {
    if (formData.value.fieldMax < formData.value.fieldMin) {
      message.error('最大长度不能小于最小长度');
      formData.value.fieldMax = undefined;
      return;
    }
    formData.value.verifyLenMessage = `${formData.value.fieldDes}范围为${formData.value.fieldMin}-${formData.value.fieldMax}`;
  } else {
    formData.value.verifyLenMessage = '';
  }
}

// 正则编号变化事件
function verifyPatternInfo(verifyPatternNo: string) {
  if (!verifyPatternNo) {
    return;
  }

  const pattern = verifyPatterns.value.find((p) => p.verifyPatternNo === verifyPatternNo);
  if (pattern) {
    formData.value.verifyPatternName = pattern.verifyPatternName;
    formData.value.verifyPattern = pattern.verifyPattern;
    formData.value.verifyPatternMessage = pattern.verifyPatternMessage;
  }
}

// SQL规则编号变化事件
function verifySqlInfo(verifySqlNo: string) {
  if (!verifySqlNo) {
    return;
  }

  const sql = verifySqls.value.find((s) => s.verifySqlNo === verifySqlNo);
  if (sql) {
    formData.value.verifySqlName = sql.verifySqlName;
    formData.value.verifySql = sql.verifySql;
    formData.value.verifySqlMessage = sql.verifySqlMessage;
  }
}

// 处理SQL字符串，替换占位符
function processSql(sqlString: string): string {
  if (!sqlString) {
    return '';
  }

  let sql = sqlString;

  // 替换 ${COL_ID} 为字段名
  if (formData.value.fieldName) {
    sql = sql.replace(/\${COL_ID}/g, `b1.${formData.value.fieldName}`);
  }

  // 处理参数替换
  if (formData.value.paras) {
    const paraArray = formData.value.paras.split('\n').filter((item) => item.trim() !== '');
    for (let i = 0; i < paraArray.length; i++) {
      const placeholder = `\${PARA${i + 1}}`;
      sql = sql.replace(new RegExp(placeholder, 'g'), paraArray[i]);
    }
  }

  // 处理过滤SQL
  if (formData.value.filterSql) {
    sql = sql.replace(/\${FILTER_SQL}/g, formData.value.filterSql);
  }

  // 如果参数或过滤SQL为空，删除对应的占位符
  if (!formData.value.paras) {
    sql = sql.replace(/\${PARA\d+}/g, '');
  }

  if (!formData.value.filterSql) {
    sql = sql.replace(/\${FILTER_SQL}/g, '');
  }

  // 获取当前日期，格式为YYYY-MM-DD
  const today = new Date();
  const year = today.getFullYear();
  const month = String(today.getMonth() + 1).padStart(2, '0');
  const day = String(today.getDate()).padStart(2, '0');
  const currentDate = `${year}-${month}-${day}`;

  // 构建完整的SQL查询
  const selectSql = `SELECT
	'${formData.value.verifySqlMessage || ''}' AS ERROR_INFO,
	'${formData.value.veriryType || ''}' AS VERIRY_TYPE,
	'${formData.value.fieldName || ''}' AS COLUMN_ID,
	'${formData.value.tableName || ''}' AS DATA_TABLE,
	'${formData.value.verifyId || ''}' AS RULE_IMP_ID,
	b1.GB_DATA_DT AS DATA_DATE,
	b1.GB_ORGANKEY AS INST_ID,
	${formData.value.fieldName ? `b1.${formData.value.fieldName}` : ''} AS ERR_COL_VAL,
  b1.LOGIC_ID AS DATA_KEY

FROM
	${formData.value.tableName || ''} b1
WHERE
`;

  // 拼接完整SQL
  const fullSql = selectSql + sql;

  return fullSql;
}

// 查看SQL
function handleViewSQL() {
  if (!formData.value.verifySql) {
    message.error('SQL规则为空');
    return;
  }

  const processedSql = processSql(formData.value.verifySql);
  modalApi.openModal({
    title: 'SQL示例',
    content: processedSql,
    footer: null,
  });
}

// 测试SQL
async function handleTestSQL() {
  if (!formData.value.verifySql) {
    message.error('SQL规则为空');
    return;
  }

  const processedSql = processSql(formData.value.verifySql);

  try {
    modalApi.lock(true);
    modalApi.modalLoading(true);

    await testSQL({
      sql: processedSql,
      tableName: formData.value.tableName,
      verifySql: formData.value.verifySql,
      filterSql: formData.value.filterSql,
      paras: formData.value.paras,
    });

    message.success('SQL测试成功');
  } catch (error) {
    console.error('SQL测试失败:', error);
    message.error('SQL测试失败');
  } finally {
    modalApi.lock(false);
    modalApi.modalLoading(false);
  }
}

async function handleConfirm() {
  try {
    modalApi.lock(true);
    await validate();
    const data = cloneDeep(formData.value);

    // 处理ifEnableVerify为数组转字符串
    data.ifEnableVerify = data.ifEnableVerify?.join(',') || '';

    // 处理SQL并添加到表单中
    if (data.verifySql) {
      data.processedSql = processSql(data.verifySql);
    }

    await (isUpdate.value
      ? updateDataVerify(data)
      : addDataVerify(data));
    resetInitialized();
    emit('reload');
    modalApi.close();
  } catch (error) {
    console.error(error);
  } finally {
    modalApi.lock(false);
  }
}

async function handleClosed() {
  formData.value = defaultValues;
  columns.value = [];
  resetFields();
  resetInitialized();
}
</script>

<template>
  <BasicModal :title="title" class="w-[1200px]">
    <Form layout="horizontal" :label-col="{ style: { width: '130px' } }">
      <!-- 表/类信息 -->
      <Divider orientation="left">表/类信息</Divider>
      <Row :gutter="16">
        <Col :span="8">
          <FormItem label="表名" v-bind="validateInfos.tableName">
            <Select
              v-model:value="formData.tableName"
              placeholder="请选择表名"
              :allow-clear="true"
              :filter-option="(input: string, option: any) => option.label.toLowerCase().includes(input.toLowerCase())"
              :options="tables.map((item) => ({ label: item.tableName, value: item.tableName }))"
              show-search
              @change="tableInfo($event, false)"
            />
          </FormItem>
        </Col>
        <Col :span="8">
          <FormItem label="表描述">
            <Input.TextArea
              v-model:value="formData.tableDes"
              placeholder="请输入表描述"
              :rows="2"
            />
          </FormItem>
        </Col>
        <Col :span="8">
          <FormItem label="类名">
            <Input
              v-model:value="formData.className"
              placeholder="请输入类名"
            />
          </FormItem>
        </Col>
      </Row>

      <!-- 表字段/JAVA变量信息 -->
      <Divider orientation="left">表字段/JAVA变量信息</Divider>
      <Row :gutter="16">
        <Col :span="8">
          <FormItem label="字段名" v-bind="validateInfos.fieldName">
            <Select
              v-model:value="formData.fieldName"
              placeholder="请选择字段名"
              :allow-clear="true"
              :disabled="!formData.tableName"
              :filter-option="(input: string, option: any) => option.label.toLowerCase().includes(input.toLowerCase())"
              :options="columns.map((item) => ({ label: item.fieldName, value: item.fieldName }))"
              show-search
              @change="columnInfo"
            />
          </FormItem>
        </Col>
        <Col :span="8">
          <FormItem label="字段描述">
            <Input.TextArea
              v-model:value="formData.fieldDes"
              placeholder="请输入字段描述"
              :rows="2"
            />
          </FormItem>
        </Col>
        <Col :span="8">
          <FormItem label="字段数据类型">
            <Select
              v-model:value="formData.fieldType"
              placeholder="请选择字段数据类型"
              :allow-clear="true"
              :options="fieldTypeOptions"
              show-search
            />
          </FormItem>
        </Col>
      </Row>
      <Row :gutter="16">
        <Col :span="8">
          <FormItem label="JAVA变量名">
            <Input
              v-model:value="formData.javaField"
              placeholder="请输入JAVA变量名"
            />
          </FormItem>
        </Col>
        <Col :span="8">
          <FormItem label="JAVA变量类型">
            <Select
              v-model:value="formData.javaType"
              placeholder="请选择JAVA变量类型"
              :allow-clear="true"
              :options="javaTypeOptions"
              show-search
            />
          </FormItem>
        </Col>
      </Row>

      <!-- 前端VUE JS/后端JAVA校验规则 -->
      <Divider orientation="left">前端VUE JS/后端JAVA校验规则</Divider>
      <Row :gutter="16">
        <Col :span="8">
          <FormItem label="是否必填" v-bind="validateInfos.ifRequired">
            <Radio.Group v-model:value="formData.ifRequired" @change="ifRequiredChange">
              <Radio value="Y">是</Radio>
              <Radio value="N">否</Radio>
            </Radio.Group>
          </FormItem>
        </Col>
        <Col :span="8">
          <FormItem label="必填错误提示">
            <Input
              v-model:value="formData.verifyRequiredMessage"
              placeholder="请输入必填错误提示"
            />
          </FormItem>
        </Col>
      </Row>
      <Row :gutter="16">
        <Col :span="8">
          <FormItem label="最小长度/最小值">
            <InputNumber
              v-model:value="formData.fieldMin"
              placeholder="请输入最小长度/最小值"
              :min="0"
              class="w-full"
              @change="fieldLenChange"
            />
          </FormItem>
        </Col>
        <Col :span="8">
          <FormItem label="最大长度/最大值">
            <InputNumber
              v-model:value="formData.fieldMax"
              placeholder="请输入最大长度/最大值"
              :min="0"
              class="w-full"
              @change="fieldLenChange"
            />
          </FormItem>
        </Col>
        <Col :span="8">
          <FormItem label="长度/值错误提示">
            <Input.TextArea
              v-model:value="formData.verifyLenMessage"
              placeholder="请输入长度/值错误提示"
              :rows="2"
            />
          </FormItem>
        </Col>
      </Row>

      <!-- 正则 -->
      <Divider orientation="left">正则</Divider>
      <Row :gutter="16">
        <Col :span="8">
          <FormItem label="正则编号">
            <Select
              v-model:value="formData.verifyPatternNo"
              placeholder="请选择正则编号"
              :allow-clear="true"
              :filter-option="(input: string, option: any) => option.label.toLowerCase().includes(input.toLowerCase())"
              :options="verifyPatterns.map((item) => ({ label: item.verifyPatternNo, value: item.verifyPatternNo }))"
              show-search
              @change="verifyPatternInfo"
            />
          </FormItem>
        </Col>
        <Col :span="8">
          <FormItem label="正则名称">
            <Input
              v-model:value="formData.verifyPatternName"
              placeholder="请输入正则名称"
            />
          </FormItem>
        </Col>
      </Row>
      <Row :gutter="16">
        <Col :span="8">
          <FormItem label="正则规则">
            <Input.TextArea
              v-model:value="formData.verifyPattern"
              placeholder="请输入正则规则"
              :rows="3"
            />
          </FormItem>
        </Col>
        <Col :span="8">
          <FormItem label="正则错误提示">
            <Input.TextArea
              v-model:value="formData.verifyPatternMessage"
              placeholder="请输入正则错误提示"
              :rows="3"
            />
          </FormItem>
        </Col>
      </Row>

      <!-- SQL校验规则 -->
      <Divider orientation="left">SQL校验规则</Divider>
      <Row :gutter="16">
        <Col :span="8">
          <FormItem label="SQL规则编号">
            <Select
              v-model:value="formData.verifySqlNo"
              placeholder="请选择SQL规则编号"
              :allow-clear="true"
              :filter-option="(input: string, option: any) => option.label.toLowerCase().includes(input.toLowerCase())"
              :options="verifySqls.map((item) => ({ label: item.verifySqlNo, value: item.verifySqlNo }))"
              show-search
              @change="verifySqlInfo"
            />
          </FormItem>
        </Col>
        <Col :span="8">
          <FormItem label="SQL规则名称">
            <Input
              v-model:value="formData.verifySqlName"
              placeholder="请输入SQL规则名称"
            />
          </FormItem>
        </Col>
        <Col :span="8">
          <FormItem label="SQL规则错误提示">
            <Input
              v-model:value="formData.verifySqlMessage"
              placeholder="请输入SQL规则错误提示"
            />
          </FormItem>
        </Col>
      </Row>
      <Row :gutter="16">
        <Col :span="8">
          <FormItem label="业务类型">
            <Select
              v-model:value="formData.businessType"
              placeholder="请选择业务类型"
              :allow-clear="true"
              :options="businessTypeOptions"
            />
          </FormItem>
        </Col>
        <Col :span="8">
          <FormItem label="校验类型">
            <Select
              v-model:value="formData.veriryType"
              placeholder="请选择校验类型"
              :allow-clear="true"
              :options="veriryTypeOptions"
            />
          </FormItem>
        </Col>
        <Col :span="8">
          <FormItem label="规则类型">
            <Select
              v-model:value="formData.ruleType"
              placeholder="请选择规则类型"
              :allow-clear="true"
              :options="ruleTypeOptions"
            />
          </FormItem>
        </Col>
      </Row>
      <Row>
        <Col :span="18">
          <Row :gutter="4">
            <Col :span="24">
              <FormItem label="SQL规则">
                <Input.TextArea
                  v-model:value="formData.verifySql"
                  placeholder="请输入SQL规则，${COL_ID}代表当前字段"
                  :rows="3"
                />
              </FormItem>
            </Col>
          </Row>
          <Row>
            <Col :span="24">
              <FormItem label="SQL过滤条件">
                <Input.TextArea
                  v-model:value="formData.filterSql"
                  placeholder="请输入SQL过滤条件，在SQL规则中用${FILTER_SQL}代表过滤条件"
                  :rows="3"
                />
              </FormItem>
            </Col>
          </Row>
        </Col>
        <Col :span="6">
          <div style="font-size: 13px;color: #606266;margin: 5px 0 8px 0;font-weight: 600;">参数</div>
          <FormItem label-width="0" :wrapper-col="{ span: 24 }">
            <Input.TextArea
              v-model:value="formData.paras"
              placeholder="请输入参数，多个参数请用回车隔开，在SQL规则中用${PARA1}${PARA2}...代表参数"
              :rows="7"
              style="font-size: 12px;"
            />
          </FormItem>
        </Col>
      </Row>
      <Row>
        <Col :span="24" style="text-align: right;">
          <Space>
            <a-button type="primary" @click="handleViewSQL">查看SQL</a-button>
            <a-button type="primary" @click="handleTestSQL">测试</a-button>
          </Space>
        </Col>
      </Row>

      <!-- 是否启用校验 -->
      <Divider orientation="left"></Divider>
      <Row :gutter="16">
        <Col :span="24">
          <FormItem label="是否启用校验">
            <CheckboxGroup v-model:value="formData.ifEnableVerify">
              <Checkbox
                v-for="option in ifEnableVerifyOptions"
                :key="option.value"
                :value="option.value"
              >
                {{ option.label }}
              </Checkbox>
            </CheckboxGroup>
          </FormItem>
        </Col>
      </Row>
      <Row :gutter="16">
        <Col :span="8">
          <FormItem label="排序">
            <InputNumber
              v-model:value="formData.sort"
              :min="0"
              class="w-full"
            />
          </FormItem>
        </Col>
        <Col :span="8">
          <FormItem label="备注">
            <Input.TextArea
              v-model:value="formData.remark"
              placeholder="请输入备注"
              :rows="3"
            />
          </FormItem>
        </Col>
      </Row>
    </Form>
  </BasicModal>
</template>
