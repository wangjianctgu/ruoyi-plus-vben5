<script setup lang="ts">
import { computed, nextTick, ref } from 'vue';

import { useVbenModal } from '@vben/common-ui';

import {
  Button,
  ButtonGroup,
  Input,
  message,
  Select,
  Table,
} from 'ant-design-vue';

import { listReport } from '#/api/beehive/reportDesign';
import { jobList as jobListApi } from '#/api/owl/job';
import { listOwlTimedTaskAll } from '#/api/owl/timedTask';
import { listTaskTemplate } from '#/api/beehive/taskTemplate';
import {
  batchAddRoleJob,
  deleteAllRoleJob,
  listRoleJobByRoleId,
} from '#/api/system/roleJob';
import {
  batchAddRoleReport,
  deleteAllRoleReport,
  listRoleReportByRoleId,
} from '#/api/system/roleReport';
import {
  batchAddRoleTask,
  deleteAllRoleTask,
  listRoleTaskByRoleId,
} from '#/api/system/roleTask';
import {
  batchAddRoleTaskTemplate,
  deleteAllRoleTaskTemplate,
  listRoleTaskTemplateByRoleId,
} from '#/api/system/roleTaskTemplate';
import { getDictOptions } from '#/utils/dict';
import { renderDict } from '#/utils/render';

const AInputSearch = Input.Search;
const AButton = Button;
const AButtonGroup = ButtonGroup;
const ASelect = Select;
const ATable = Table;

// 字典选项
const runFreqOptions = ref(getDictOptions('owl_run_freq'));
const autoRegFlagOptions = ref(getDictOptions('owl_auto_reg_flag'));
const calendarFlagOptions = ref(getDictOptions('owl_calendar_flag'));
const serverNodeOptions = ref(getDictOptions('server_node'));
const taskTypeOptions = ref(getDictOptions('owl_task_type'));

// 定义资源类型
interface ResourceType {
  id: number;
  label: string;
  icon: string;
  hasPermi: string[];
}

// 定义定时任务
interface Task {
  taskId: string;
  taskName: string;
  runFreq: string;
  dayOffset?: number;
  timeOffset?: string;
  autoRegFlag?: string;
  calendarId?: string;
  calendarFlag?: string;
  serverNode?: string;
  taskType?: string;
  checkFlagType?: string;
  remark?: string;
}

/**
 * 获取字典标签
 * @param options 字典选项
 * @param value 字典值
 * @returns 字典标签
 */
function getDictLabel(options: any[], value: string | undefined): string {
  if (!value) return '';
  const option = options.find((item) => item.value === value);
  return option?.label || value;
}

// 定义定时流程
interface Job {
  jobId: string;
  jobName: string;
  runFreq: string;
}

// 定义报表
interface Report {
  reportId: string;
  reportName: string;
  reportFreqence: string;
}

// 定义报表任务模板
interface TaskTemplate {
  taskTemplateId: string;
  taskTemplateName: string;
  ssId: string;
}

// 资源类型列表
const resourceTypes = ref<ResourceType[]>([
  {
    id: 0,
    label: '定时任务',
    icon: 'clock-circle',
    hasPermi: ['system:role:task'],
  },
  { id: 1, label: '定时流程', icon: 'api', hasPermi: ['system:role:job'] },
  { id: 2, label: '报表', icon: 'file-text', hasPermi: ['system:role:report'] },
  {
    id: 3,
    label: '报表任务模板',
    icon: 'file',
    hasPermi: ['system:role:taskTemplate'],
  },
]);

const [BasicModal, modalApi] = useVbenModal({
  showConfirmButton: false,
  onCancel: handleClose,
  destroyOnClose: true,
  onOpenChange: async (isOpen) => {
    if (!isOpen) {
      return null;
    }
    const data = modalApi.getData() as {
      id: number;
      roleKey: string;
      roleName: string;
    };
    if (data) {
      roleInfo.value = {
        roleId: data.id,
        roleName: data.roleName || '',
        roleKey: data.roleKey || '',
      };
      // 加载资源权限数据
      loadResourcePermissions();
    }
  },
});

// 当前选中的资源类型
const selectedResourceId = ref<number>(0);

// 角色信息
const roleInfo = ref({
  roleId: 0,
  roleName: '',
  roleKey: '',
});

// 定时任务相关数据
const taskLoading = ref(false);
const taskShowSearch = ref(true);
const taskList = ref<Task[]>([]);
const taskIds = ref<string[]>([]);
const taskSingle = ref(true);
const taskMultiple = ref(true);
const taskQueryParams = ref({
  taskId: '',
  taskName: '',
  runFreq: undefined,
});
const assignedTaskIds = ref<string[]>([]);
const taskTableRef = ref();
const taskPagination = ref({
  current: 1,
  pageSize: 10,
  total: 0,
  showSizeChanger: true,
  showQuickJumper: true,
  showTotal: (total: number) => `共 ${total} 条`,
  pageSizeOptions: ['10', '20', '50', '100'],
});

// 定时流程相关数据
const jobLoading = ref(false);
const jobShowSearch = ref(true);
const jobList = ref<Job[]>([]);
const jobIds = ref<string[]>([]);
const jobSingle = ref(true);
const jobMultiple = ref(true);
const jobQueryParams = ref({
  jobId: '',
  jobName: '',
  runFreq: undefined,
});
const assignedJobIds = ref<string[]>([]);
const jobPagination = ref({
  current: 1,
  pageSize: 10,
  total: 0,
  showSizeChanger: true,
  showQuickJumper: true,
  showTotal: (total: number) => `共 ${total} 条`,
  pageSizeOptions: ['10', '20', '50', '100'],
});

// 报表相关数据
const reportLoading = ref(false);
const reportShowSearch = ref(true);
const reportList = ref<Report[]>([]);
const reportIds = ref<string[]>([]);
const reportSingle = ref(true);
const reportMultiple = ref(true);
const reportQueryParams = ref({
  reportId: '',
  reportName: '',
});
const assignedReportIds = ref<string[]>([]);
const reportPagination = ref({
  current: 1,
  pageSize: 10,
  total: 0,
  showSizeChanger: true,
  showQuickJumper: true,
  showTotal: (total: number) => `共 ${total} 条`,
  pageSizeOptions: ['10', '20', '50', '100'],
});

// 报表任务模板相关数据
const taskTemplateLoading = ref(false);
const taskTemplateShowSearch = ref(true);
const taskTemplateList = ref<TaskTemplate[]>([]);
const taskTemplateIds = ref<string[]>([]);
const taskTemplateSingle = ref(true);
const taskTemplateMultiple = ref(true);
const taskTemplateQueryParams = ref({
  taskTemplateId: '',
  taskTemplateName: '',
});
const assignedTaskTemplateIds = ref<string[]>([]);
const taskTemplatePagination = ref({
  current: 1,
  pageSize: 10,
  total: 0,
  showSizeChanger: true,
  showQuickJumper: true,
  showTotal: (total: number) => `共 ${total} 条`,
  pageSizeOptions: ['10', '20', '50', '100'],
});

// 加载资源权限数据
function loadResourcePermissions() {
  // 同时加载所有资源类型的数据和权限
  nextTick(() => {
    loadTaskListAndPermissions();
    loadJobListAndPermissions();
    loadReportListAndPermissions();
    loadTaskTemplateListAndPermissions();
  });
}

// 选择资源类型
function selectResource(id: number) {
  selectedResourceId.value = id;
}

// 过滤后的定时任务列表（现在直接使用 taskList，因为过滤在后端进行）
const filteredTaskList = computed(() => {
  return taskList.value || [];
});

// 定时任务相关方法
function getTaskList() {
  taskLoading.value = true;
  return listOwlTimedTaskAll({
    pageNum: taskPagination.value.current,
    pageSize: taskPagination.value.pageSize,
    taskId: taskQueryParams.value.taskId || undefined,
    taskName: taskQueryParams.value.taskName || undefined,
    runFreq: taskQueryParams.value.runFreq || undefined,
  })
    .then((response) => {
      taskList.value = response.rows || [];
      taskPagination.value.total = response.total || 0;
      taskLoading.value = false;
      return response;
    })
    .catch(() => {
      taskLoading.value = false;
      message.error('获取定时任务列表失败');
      throw new Error('获取定时任务列表失败');
    });
}

function handleTaskSelectionChange(
  selectedRowKeys: string[],
  selectedRows: Task[],
) {
  console.log('选中变化 - selectedRowKeys:', selectedRowKeys);
  console.log('选中变化 - selectedRows:', selectedRows);
  taskIds.value = selectedRowKeys;
  taskSingle.value = selectedRows.length !== 1;
  taskMultiple.value = selectedRows.length === 0;
}

function handleTaskTableChange(pagination: any) {
  taskPagination.value.current = pagination.current;
  taskPagination.value.pageSize = pagination.pageSize;
  getTaskList();
}

function handleTaskSearch() {
  taskPagination.value.current = 1;
  getTaskList();
}

function handleTaskReset() {
  taskQueryParams.value = {
    taskId: '',
    taskName: '',
    runFreq: undefined,
  };
  taskPagination.value.current = 1;
  getTaskList();
}

function handleTaskAuth() {
  // 如果未勾选任何任务，删除该角色的所有任务权限
  if (taskIds.value.length === 0) {
    deleteAllRoleTaskPermissions();
    return;
  }

  // 构建角色任务关联列表
  const roleTaskList = taskIds.value.map((taskId) => ({
    roleId: roleInfo.value.roleId,
    taskId,
  }));

  // 批量插入定时任务权限
  batchInsertRoleTask(roleTaskList);
}

/** 删除角色的所有定时任务权限 */
function deleteAllRoleTaskPermissions() {
  const hide = message.loading('正在删除定时任务权限...', 0);

  // 调用删除所有API
  deleteAllRoleTask(roleInfo.value.roleId)
    .then(() => {
      hide();
      message.success('定时任务权限删除成功');

      // 重新查询已分配的定时任务权限并更新选中状态
      loadRoleTaskList().then(() => {
        nextTick(() => {
          updateTaskTableSelection();
        });
      });
    })
    .catch(() => {
      hide();
      message.error('定时任务权限删除失败');
    });
}

/** 批量插入角色定时任务权限 */
function batchInsertRoleTask(
  roleTaskList: { roleId: number; taskId: string }[],
) {
  const hide = message.loading('正在分配定时任务权限...', 0);

  // 调用批量插入API
  batchAddRoleTask(roleTaskList)
    .then(() => {
      hide();
      message.success('定时任务权限分配成功');

      // 重新查询已分配的定时任务权限并更新选中状态
      loadRoleTaskList().then(() => {
        nextTick(() => {
          updateTaskTableSelection();
        });
      });
    })
    .catch(() => {
      hide();
      message.error('定时任务权限分配失败');
    });
}

function loadRoleTaskList() {
  if (!roleInfo.value.roleId) {
    return Promise.resolve();
  }

  return listRoleTaskByRoleId(roleInfo.value.roleId)
    .then((response) => {
      // 提取已分配的定时任务ID列表
      assignedTaskIds.value = response.map((item: any) => item.taskId);
      return response;
    })
    .catch(() => {
      assignedTaskIds.value = [];
      message.error('获取已分配定时任务权限失败');
      throw new Error('获取已分配定时任务权限失败');
    });
}

function updateTaskTableSelection() {
  // 根据已分配的定时任务ID设置选中状态
  const selectedKeys: string[] = [];
  taskList.value.forEach((row) => {
    if (assignedTaskIds.value.includes(row.taskId)) {
      selectedKeys.push(row.taskId);
    }
  });

  console.log('已分配的任务ID:', assignedTaskIds.value);
  console.log('任务列表:', taskList.value);
  console.log('选中的任务ID:', selectedKeys);

  // 更新选中状态
  taskIds.value = selectedKeys;
  taskSingle.value = selectedKeys.length !== 1;
  taskMultiple.value = selectedKeys.length === 0;
}

function loadTaskListAndPermissions() {
  // 重置分页
  taskPagination.value.current = 1;
  Promise.all([getTaskList(), loadRoleTaskList()])
    .then(() => {
      nextTick(() => {
        updateTaskTableSelection();
      });
    })
    .catch((error) => {
      console.error('加载定时任务数据失败:', error);
    });
}

// 定时流程相关方法
function getJobList() {
  jobLoading.value = true;
  return jobListApi({
    pageNum: jobPagination.value.current,
    pageSize: jobPagination.value.pageSize,
    jobId: jobQueryParams.value.jobId || undefined,
    jobName: jobQueryParams.value.jobName || undefined,
    runFreq: jobQueryParams.value.runFreq || undefined,
  })
    .then((response) => {
      jobList.value = response.rows || [];
      jobPagination.value.total = response.total || 0;
      jobLoading.value = false;
      return response;
    })
    .catch(() => {
      jobLoading.value = false;
      message.error('获取定时流程列表失败');
      throw new Error('获取定时流程列表失败');
    });
}

function handleJobSelectionChange(
  selectedRowKeys: string[],
  selectedRows: Job[],
) {
  jobIds.value = selectedRowKeys;
  jobSingle.value = selectedRows.length !== 1;
  jobMultiple.value = selectedRows.length === 0;
}

function handleJobTableChange(pagination: any) {
  jobPagination.value.current = pagination.current;
  jobPagination.value.pageSize = pagination.pageSize;
  getJobList();
}

function handleJobSearch() {
  jobPagination.value.current = 1;
  getJobList();
}

function handleJobReset() {
  jobQueryParams.value = {
    jobId: '',
    jobName: '',
    runFreq: undefined,
  };
  jobPagination.value.current = 1;
  getJobList();
}

function handleJobAuth() {
  // 如果未勾选任何流程，删除该角色的所有流程权限
  if (jobIds.value.length === 0) {
    deleteAllRoleJobPermissions();
    return;
  }

  // 构建角色流程关联列表
  const roleJobList = jobIds.value.map((jobId) => ({
    roleId: roleInfo.value.roleId,
    jobId,
  }));

  // 批量插入定时流程权限
  batchInsertRoleJob(roleJobList);
}

/** 删除角色的所有定时流程权限 */
function deleteAllRoleJobPermissions() {
  const hide = message.loading('正在删除定时流程权限...', 0);

  // 调用删除所有API
  deleteAllRoleJob(roleInfo.value.roleId)
    .then(() => {
      hide();
      message.success('定时流程权限删除成功');

      // 重新查询已分配的定时流程权限并更新选中状态
      loadRoleJobList().then(() => {
        nextTick(() => {
          updateJobTableSelection();
        });
      });
    })
    .catch(() => {
      hide();
      message.error('定时流程权限删除失败');
    });
}

/** 批量插入角色定时流程权限 */
function batchInsertRoleJob(roleJobList: { jobId: string; roleId: number }[]) {
  const hide = message.loading('正在分配定时流程权限...', 0);

  // 调用批量插入API
  batchAddRoleJob(roleJobList)
    .then(() => {
      hide();
      message.success('定时流程权限分配成功');

      // 重新查询已分配的定时流程权限并更新选中状态
      loadRoleJobList().then(() => {
        nextTick(() => {
          updateJobTableSelection();
        });
      });
    })
    .catch(() => {
      hide();
      message.error('定时流程权限分配失败');
    });
}

function loadRoleJobList() {
  if (!roleInfo.value.roleId) {
    return Promise.resolve();
  }

  return listRoleJobByRoleId(roleInfo.value.roleId)
    .then((response) => {
      // 提取已分配的定时流程ID列表
      assignedJobIds.value = response.map((item: any) => item.jobId);
      return response;
    })
    .catch(() => {
      assignedJobIds.value = [];
      message.error('获取已分配定时流程权限失败');
      throw new Error('获取已分配定时流程权限失败');
    });
}

function updateJobTableSelection() {
  // 根据已分配的定时流程ID设置选中状态
  const selectedKeys: string[] = [];
  jobList.value.forEach((row) => {
    if (assignedJobIds.value.includes(row.jobId!)) {
      selectedKeys.push(row.jobId!);
    }
  });

  // 更新选中状态
  jobIds.value = selectedKeys;
  jobSingle.value = selectedKeys.length !== 1;
  jobMultiple.value = selectedKeys.length === 0;
}

function loadJobListAndPermissions() {
  // 重置分页
  jobPagination.value.current = 1;
  Promise.all([getJobList(), loadRoleJobList()])
    .then(() => {
      nextTick(() => {
        updateJobTableSelection();
      });
    })
    .catch((error) => {
      console.error('加载定时流程数据失败:', error);
    });
}

// 报表相关方法
function getReportList() {
  reportLoading.value = true;
  return listReport({
    pageNum: reportPagination.value.current,
    pageSize: reportPagination.value.pageSize,
    ssId: '',
    reportId: reportQueryParams.value.reportId || undefined,
    reportName: reportQueryParams.value.reportName || undefined,
  })
    .then((response) => {
      // listReport 返回的数据可能直接是数组，也可能包含 rows 和 total
      if (Array.isArray(response)) {
        reportList.value = response || [];
        reportPagination.value.total = response?.length || 0;
      } else {
        reportList.value = response.rows || [];
        reportPagination.value.total = response.total || 0;
      }
      reportLoading.value = false;
      return response;
    })
    .catch(() => {
      reportLoading.value = false;
      message.error('获取报表列表失败');
      throw new Error('获取报表列表失败');
    });
}

function handleReportSelectionChange(
  selectedRowKeys: string[],
  selectedRows: Report[],
) {
  reportIds.value = selectedRowKeys;
  reportSingle.value = selectedRows.length !== 1;
  reportMultiple.value = selectedRows.length === 0;
}

function handleReportTableChange(pagination: any) {
  reportPagination.value.current = pagination.current;
  reportPagination.value.pageSize = pagination.pageSize;
  getReportList();
}

function handleReportSearch() {
  reportPagination.value.current = 1;
  getReportList();
}

function handleReportReset() {
  reportQueryParams.value = {
    reportId: '',
    reportName: '',
  };
  reportPagination.value.current = 1;
  getReportList();
}

function handleReportAuth() {
  // 如果未勾选任何报表，删除该角色的所有报表权限
  if (reportIds.value.length === 0) {
    deleteAllRoleReportPermissions();
    return;
  }

  // 构建角色报表关联列表
  const roleReportList = reportIds.value.map((reportId) => ({
    roleId: roleInfo.value.roleId,
    reportId,
  }));

  // 批量插入报表权限
  batchInsertRoleReport(roleReportList);
}

/** 删除角色的所有报表权限 */
function deleteAllRoleReportPermissions() {
  const hide = message.loading('正在删除报表权限...', 0);

  // 调用删除所有API
  deleteAllRoleReport(roleInfo.value.roleId)
    .then(() => {
      hide();
      message.success('报表权限删除成功');

      // 重新查询已分配的报表权限并更新选中状态
      loadRoleReportList().then(() => {
        nextTick(() => {
          updateReportTableSelection();
        });
      });
    })
    .catch(() => {
      hide();
      message.error('报表权限删除失败');
    });
}

/** 批量插入角色报表权限 */
function batchInsertRoleReport(
  roleReportList: { reportId: string; roleId: number }[],
) {
  const hide = message.loading('正在分配报表权限...', 0);

  // 调用批量插入API
  batchAddRoleReport(roleReportList)
    .then(() => {
      hide();
      message.success('报表权限分配成功');

      // 重新查询已分配的报表权限并更新选中状态
      loadRoleReportList().then(() => {
        nextTick(() => {
          updateReportTableSelection();
        });
      });
    })
    .catch(() => {
      hide();
      message.error('报表权限分配失败');
    });
}

function loadRoleReportList() {
  if (!roleInfo.value.roleId) {
    return Promise.resolve();
  }

  return listRoleReportByRoleId(roleInfo.value.roleId)
    .then((response) => {
      // 提取已分配的报表ID列表
      assignedReportIds.value = response.map((item: any) => item.reportId);
      return response;
    })
    .catch(() => {
      assignedReportIds.value = [];
      message.error('获取已分配报表权限失败');
      throw new Error('获取已分配报表权限失败');
    });
}

function updateReportTableSelection() {
  // 根据已分配的报表ID设置选中状态
  const selectedKeys: string[] = [];
  reportList.value.forEach((row) => {
    if (assignedReportIds.value.includes(row.reportId)) {
      selectedKeys.push(row.reportId);
    }
  });

  // 更新选中状态
  reportIds.value = selectedKeys;
  reportSingle.value = selectedKeys.length !== 1;
  reportMultiple.value = selectedKeys.length === 0;
}

function loadReportListAndPermissions() {
  // 重置分页
  reportPagination.value.current = 1;
  Promise.all([getReportList(), loadRoleReportList()])
    .then(() => {
      nextTick(() => {
        updateReportTableSelection();
      });
    })
    .catch((error) => {
      console.error('加载报表数据失败:', error);
    });
}

// 报表任务模板相关方法
function getTaskTemplateList() {
  taskTemplateLoading.value = true;
  return listTaskTemplate({
    pageNum: taskTemplatePagination.value.current,
    pageSize: taskTemplatePagination.value.pageSize,
    ssId: '',
    taskTemplateId: taskTemplateQueryParams.value.taskTemplateId || undefined,
    taskTemplateName: taskTemplateQueryParams.value.taskTemplateName || undefined,
  })
    .then((response) => {
      // listTaskTemplate 返回的数据可能直接是数组，也可能包含 rows 和 total
      if (Array.isArray(response)) {
        taskTemplateList.value = response || [];
        taskTemplatePagination.value.total = response?.length || 0;
      } else {
        taskTemplateList.value = response.rows || [];
        taskTemplatePagination.value.total = response.total || 0;
      }
      taskTemplateLoading.value = false;
      return response;
    })
    .catch(() => {
      taskTemplateLoading.value = false;
      message.error('获取报表任务模板列表失败');
      throw new Error('获取报表任务模板列表失败');
    });
}

function handleTaskTemplateSelectionChange(
  selectedRowKeys: string[],
  selectedRows: TaskTemplate[],
) {
  taskTemplateIds.value = selectedRowKeys;
  taskTemplateSingle.value = selectedRows.length !== 1;
  taskTemplateMultiple.value = selectedRows.length === 0;
}

function handleTaskTemplateTableChange(pagination: any) {
  taskTemplatePagination.value.current = pagination.current;
  taskTemplatePagination.value.pageSize = pagination.pageSize;
  getTaskTemplateList();
}

function handleTaskTemplateSearch() {
  taskTemplatePagination.value.current = 1;
  getTaskTemplateList();
}

function handleTaskTemplateReset() {
  taskTemplateQueryParams.value = {
    taskTemplateId: '',
    taskTemplateName: '',
  };
  taskTemplatePagination.value.current = 1;
  getTaskTemplateList();
}

function handleTaskTemplateAuth() {
  // 如果未勾选任何报表任务模板，删除该角色的所有报表任务模板权限
  if (taskTemplateIds.value.length === 0) {
    deleteAllRoleTaskTemplatePermissions();
    return;
  }

  // 构建角色报表任务模板关联列表
  const roleTaskTemplateList = taskTemplateIds.value.map((taskTemplateId) => ({
    roleId: roleInfo.value.roleId,
    taskTemplateId,
  }));

  // 批量插入报表任务模板权限
  batchInsertRoleTaskTemplate(roleTaskTemplateList);
}

/** 删除角色的所有报表任务模板权限 */
function deleteAllRoleTaskTemplatePermissions() {
  const hide = message.loading('正在删除报表任务模板权限...', 0);

  // 调用删除所有API
  deleteAllRoleTaskTemplate(roleInfo.value.roleId)
    .then(() => {
      hide();
      message.success('报表任务模板权限删除成功');

      // 重新查询已分配的报表任务模板权限并更新选中状态
      loadRoleTaskTemplateList().then(() => {
        nextTick(() => {
          updateTaskTemplateTableSelection();
        });
      });
    })
    .catch(() => {
      hide();
      message.error('报表任务模板权限删除失败');
    });
}

/** 批量插入角色报表任务模板权限 */
function batchInsertRoleTaskTemplate(
  roleTaskTemplateList: { roleId: number; taskTemplateId: string }[],
) {
  const hide = message.loading('正在分配报表任务模板权限...', 0);

  // 调用批量插入API
  batchAddRoleTaskTemplate(roleTaskTemplateList)
    .then(() => {
      hide();
      message.success('报表任务模板权限分配成功');

      // 重新查询已分配的报表任务模板权限并更新选中状态
      loadRoleTaskTemplateList().then(() => {
        nextTick(() => {
          updateTaskTemplateTableSelection();
        });
      });
    })
    .catch(() => {
      hide();
      message.error('报表任务模板权限分配失败');
    });
}

function loadRoleTaskTemplateList() {
  if (!roleInfo.value.roleId) {
    return Promise.resolve();
  }

  return listRoleTaskTemplateByRoleId(roleInfo.value.roleId)
    .then((response) => {
      // 提取已分配的报表任务模板ID列表
      assignedTaskTemplateIds.value = response.map((item: any) => item.taskTemplateId);
      return response;
    })
    .catch(() => {
      assignedTaskTemplateIds.value = [];
      message.error('获取已分配报表任务模板权限失败');
      throw new Error('获取已分配报表任务模板权限失败');
    });
}

function updateTaskTemplateTableSelection() {
  // 根据已分配的报表任务模板ID设置选中状态
  const selectedKeys: string[] = [];
  taskTemplateList.value.forEach((row) => {
    if (assignedTaskTemplateIds.value.includes(row.taskTemplateId)) {
      selectedKeys.push(row.taskTemplateId);
    }
  });

  // 更新选中状态
  taskTemplateIds.value = selectedKeys;
  taskTemplateSingle.value = selectedKeys.length !== 1;
  taskTemplateMultiple.value = selectedKeys.length === 0;
}

function loadTaskTemplateListAndPermissions() {
  // 重置分页
  taskTemplatePagination.value.current = 1;
  Promise.all([getTaskTemplateList(), loadRoleTaskTemplateList()])
    .then(() => {
      nextTick(() => {
        updateTaskTemplateTableSelection();
      });
    })
    .catch((error) => {
      console.error('加载报表任务模板数据失败:', error);
    });
}

// 处理关闭
function handleClose() {
  modalApi.close();
}
</script>

<template>
  <BasicModal class="w-[1000px]" title="分配资源权限">
    <div class="space-y-4">
      <!-- 角色信息 -->
      <div class="flex gap-4">
        <div class="flex-1">
          <label class="block text-sm font-medium text-gray-700">
            角色名称：
            <span class="text-[#333333]"> {{ roleInfo.roleName }} </span>
          </label>
        </div>
        <div class="flex-1">
          <label class="block text-sm font-medium text-gray-700"
            >权限字符：<span class="text-[#333333]">{{
              roleInfo.roleKey
            }}</span></label
          >
        </div>
      </div>

      <!-- 资源类型选择 -->
      <div>
        <label class="mb-2 block text-sm font-medium text-gray-700"
          >资源权限</label
        >
        <AButtonGroup>
          <AButton
            v-for="resource in resourceTypes"
            :key="resource.id"
            :type="selectedResourceId === resource.id ? 'primary' : 'default'"
            @click="selectResource(resource.id)"
            v-access:code="resource.hasPermi"
          >
            <template #icon>
              <component :is="resource.icon" />
            </template>
            {{ resource.label }}
          </AButton>
        </AButtonGroup>
      </div>

      <!-- 资源列表区域 -->
      <div class="min-h-[400px] rounded-lg border p-4">
        <!-- 定时任务 -->
        <template v-if="selectedResourceId === 0">
          <!-- 操作和查询 -->
          <div class="mb-4 flex items-center gap-2">
            <AButton type="primary" @click="handleTaskAuth">
              分配任务权限
            </AButton>
            <div class="flex-1">
              <template v-if="taskShowSearch">
                <AInputSearch
                  v-model:value="taskQueryParams.taskId"
                  placeholder="请输入任务编号"
                  style="width: 180px"
                />
                <AInputSearch
                  v-model:value="taskQueryParams.taskName"
                  placeholder="请输入任务名称"
                  style="width: 180px"
                />
                <ASelect
                  v-model:value="taskQueryParams.runFreq"
                  placeholder="请选择频度"
                  allow-clear
                  style="width: 180px"
                  :options="runFreqOptions"
                  :field-names="{ label: 'label', value: 'value' }"
                  show-search
                  :filter-option="
                    (input: string, option: any) => {
                      return option.label
                        .toLowerCase()
                        .includes(input.toLowerCase());
                    }
                  "
                  :not-found-content="
                    runFreqOptions.length === 0 ? '暂无数据' : undefined
                  "
                />
                <AButton
                  type="primary"
                  @click="handleTaskSearch"
                  style="margin-left: 5px"
                >
                  搜索
                </AButton>
                <AButton @click="handleTaskReset" style="margin-left: 5px">
                  重置
                </AButton>
                <AButton
                  @click="taskShowSearch = false"
                  style="margin-left: 5px"
                >
                  隐藏搜索
                </AButton>
              </template>
              <template v-else>
                <AButton @click="taskShowSearch = true">显示搜索</AButton>
              </template>
            </div>
          </div>

          <!-- 定时任务列表表格 -->
          <ATable
            ref="taskTableRef"
            :columns="[
              {
                title: '任务编号',
                dataIndex: 'taskId',
                key: 'taskId',
                width: 150,
              },
              {
                title: '任务名称',
                dataIndex: 'taskName',
                key: 'taskName',
                width: 200,
              },
              {
                title: '频度',
                dataIndex: 'runFreq',
                key: 'runFreq',
                width: 100,
                customRender: ({ record }) =>
                  getDictLabel(runFreqOptions, record.runFreq),
              },
              {
                title: '偏移天数',
                dataIndex: 'dayOffset',
                key: 'dayOffset',
                width: 100,
              },
              {
                title: '开始时间',
                dataIndex: 'timeOffset',
                key: 'timeOffset',
                width: 120,
              },
              {
                title: '自动运行',
                dataIndex: 'autoRegFlag',
                key: 'autoRegFlag',
                width: 100,
                customRender: ({ record }) =>
                  getDictLabel(autoRegFlagOptions, record.autoRegFlag),
              },
              {
                title: '任务类型',
                dataIndex: 'taskType',
                key: 'taskType',
                width: 120,
                customRender: ({ record }) =>
                  getDictLabel(taskTypeOptions, record.taskType),
              },
              {
                title: 'ok文件标识类型',
                dataIndex: 'checkFlagType',
                key: 'checkFlagType',
                width: 150,
              },
            ]"
            :data-source="taskList"
            :loading="taskLoading"
            :pagination="taskPagination"
            :row-selection="{
              selectedRowKeys: taskIds,
              onChange: handleTaskSelectionChange,
            }"
            :scroll="{ y: 400 }"
            row-key="taskId"
            size="small"
            @change="handleTaskTableChange"
          />
        </template>

        <!-- 定时流程 -->
        <template v-else-if="selectedResourceId === 1">
          <!-- 操作和查询 -->
          <div class="mb-4 flex items-center gap-2">
            <AButton type="primary" @click="handleJobAuth">
              分配流程权限
            </AButton>
            <div class="flex-1">
              <template v-if="jobShowSearch">
                <AInputSearch
                  v-model:value="jobQueryParams.jobId"
                  placeholder="请输入流程编号"
                  style="width: 180px"
                />
                <AInputSearch
                  v-model:value="jobQueryParams.jobName"
                  placeholder="请输入流程名称"
                  style="width: 180px"
                />
                <ASelect
                  v-model:value="jobQueryParams.runFreq"
                  placeholder="请选择频度"
                  style="width: 180px"
                  :options="runFreqOptions"
                  :field-names="{ label: 'label', value: 'value' }"
                  show-search
                  :filter-option="
                    (input: string, option: any) => {
                      return option.label
                        .toLowerCase()
                        .includes(input.toLowerCase());
                    }
                  "
                  :not-found-content="
                    runFreqOptions.length === 0 ? '暂无数据' : undefined
                  "
                />
                <AButton
                  type="primary"
                  @click="handleJobSearch"
                  style="margin-left: 5px"
                >
                  搜索
                </AButton>
                <AButton @click="handleJobReset" style="margin-left: 5px">
                  重置
                </AButton>
                <AButton
                  @click="jobShowSearch = false"
                  style="margin-left: 5px"
                >
                  隐藏搜索
                </AButton>
              </template>
              <template v-else>
                <AButton @click="jobShowSearch = true">显示搜索</AButton>
              </template>
            </div>
          </div>

          <!-- 定时流程列表表格 -->
          <ATable
            :columns="[
              {
                title: '流程编号',
                dataIndex: 'jobId',
                key: 'jobId',
                width: 150,
              },
              {
                title: '流程名称',
                dataIndex: 'jobName',
                key: 'jobName',
                width: 200,
              },
              {
                title: '频度',
                dataIndex: 'runFreq',
                key: 'runFreq',
                width: 100,
                customRender: ({ record }) =>
                  getDictLabel(runFreqOptions, record.runFreq),
              },
              {
                title: '偏移天数',
                dataIndex: 'dayOffset',
                key: 'dayOffset',
                width: 100,
              },
              {
                title: '开始时间',
                dataIndex: 'timeOffset',
                key: 'timeOffset',
                width: 120,
              },
              {
                title: '自动运行',
                dataIndex: 'autoRegFlag',
                key: 'autoRegFlag',
                width: 100,
                customRender: ({ record }) =>
                  getDictLabel(autoRegFlagOptions, record.autoRegFlag),
              },
              {
                title: '工作日历编号',
                dataIndex: 'calendarId',
                key: 'calendarId',
                width: 150,
              },
              {
                title: '节假日逻辑',
                dataIndex: 'calendarFlag',
                key: 'calendarFlag',
                width: 120,
                customRender: ({ record }) =>
                  getDictLabel(calendarFlagOptions, record.calendarFlag),
              },
              {
                title: '服务器节点',
                dataIndex: 'serverNode',
                key: 'serverNode',
                width: 120,
                customRender: ({ record }) =>
                  getDictLabel(serverNodeOptions, record.serverNode),
              },
            ]"
            :data-source="jobList"
            :loading="jobLoading"
            :pagination="jobPagination"
            :row-selection="{
              selectedRowKeys: jobIds,
              onChange: handleJobSelectionChange,
            }"
            :scroll="{ y: 400 }"
            row-key="jobId"
            size="small"
            @change="handleJobTableChange"
          />
        </template>

        <!-- 报表 -->
        <template v-else-if="selectedResourceId === 2">
          <!-- 操作和查询 -->
          <div class="mb-4 flex items-center gap-2">
            <AButton type="primary" @click="handleReportAuth">
              分配报表权限
            </AButton>
            <div class="flex-1">
              <template v-if="reportShowSearch">
                <AInputSearch
                  v-model:value="reportQueryParams.reportId"
                  placeholder="请输入报表编号"
                  style="width: 180px"
                />
                <AInputSearch
                  v-model:value="reportQueryParams.reportName"
                  placeholder="请输入报表名称"
                  style="width: 180px"
                />
                <AButton
                  type="primary"
                  @click="handleReportSearch"
                  style="margin-left: 5px"
                >
                  搜索
                </AButton>
                <AButton @click="handleReportReset" style="margin-left: 5px">
                  重置
                </AButton>
                <AButton
                  @click="reportShowSearch = false"
                  style="margin-left: 5px"
                >
                  隐藏搜索
                </AButton>
              </template>
              <template v-else>
                <AButton @click="reportShowSearch = true">显示搜索</AButton>
              </template>
            </div>
          </div>

          <!-- 报表列表表格 -->
          <ATable
            :columns="[
              {
                title: '报表编号',
                dataIndex: 'reportId',
                key: 'reportId',
                width: 150,
              },
              {
                title: '报表名称',
                dataIndex: 'reportName',
                key: 'reportName',
                width: 200,
              },
              {
                title: '频度',
                dataIndex: 'reportFreqence',
                key: 'reportFreqence',
                width: 100,
                customRender: ({ record }) => renderDict(record.reportFreqence, 'beehive_report_freqence'),
              },
              {
                title: '单位',
                dataIndex: 'baseUnit',
                key: 'baseUnit',
                width: 100,
                customRender: ({ record }) => renderDict(record.baseUnit, 'beehive_base_unit'),
              },
              {
                title: '精度',
                dataIndex: 'precisionNum',
                key: 'precisionNum',
                width: 80,
                align: 'center',
              },
              {
                title: '批次',
                dataIndex: 'reportBatch',
                key: 'reportBatch',
                width: 100,
                customRender: ({ record }) => renderDict(record.reportBatch, 'beehive_report_batch'),
              },
              {
                title: '衍生报表',
                dataIndex: 'isIncludeExtRp',
                key: 'isIncludeExtRp',
                width: 100,
                customRender: ({ record }) => renderDict(record.isIncludeExtRp, 'beehive_is_include_ext_rp'),
              },
            ]"
            :data-source="reportList"
            :loading="reportLoading"
            :pagination="reportPagination"
            :row-selection="{
              selectedRowKeys: reportIds,
              onChange: handleReportSelectionChange,
            }"
            :scroll="{ y: 400 }"
            row-key="reportId"
            size="small"
            @change="handleReportTableChange"
          />
        </template>

        <!-- 报表任务模板 -->
        <template v-else-if="selectedResourceId === 3">
          <!-- 操作和查询 -->
          <div class="mb-4 flex items-center gap-2">
            <AButton type="primary" @click="handleTaskTemplateAuth">
              分配任务模板权限
            </AButton>
            <div class="flex-1">
              <template v-if="taskTemplateShowSearch">
                <AInputSearch
                  v-model:value="taskTemplateQueryParams.taskTemplateId"
                  placeholder="请输入任务模板编号"
                  style="width: 180px"
                />
                <AInputSearch
                  v-model:value="taskTemplateQueryParams.taskTemplateName"
                  placeholder="请输入任务模板名称"
                  style="width: 180px"
                />
                <AButton
                  type="primary"
                  @click="handleTaskTemplateSearch"
                  style="margin-left: 5px"
                >
                  搜索
                </AButton>
                <AButton
                  @click="handleTaskTemplateReset"
                  style="margin-left: 5px"
                >
                  重置
                </AButton>
                <AButton
                  @click="taskTemplateShowSearch = false"
                  style="margin-left: 5px"
                >
                  隐藏搜索
                </AButton>
              </template>
              <template v-else>
                <AButton @click="taskTemplateShowSearch = true">
                  显示搜索
                </AButton>
              </template>
            </div>
          </div>

          <!-- 报表任务模板列表表格 -->
          <ATable
            :columns="[
              {
                title: '任务模板编号',
                dataIndex: 'taskTemplateId',
                key: 'taskTemplateId',
                width: 120,
              },
              {
                title: '任务模板名称',
                dataIndex: 'taskTemplateName',
                key: 'taskTemplateName',
                width: 150,
              },
              {
                title: '频度',
                dataIndex: 'taskFrequence',
                key: 'taskFrequence',
                width: 80,
                customRender: ({ record }) => renderDict(record.taskFrequence, 'beehive_task_freq_r1104'),
              },
              {
                title: '启动方式',
                dataIndex: 'startMode',
                key: 'startMode',
                width: 100,
                customRender: ({ record }) => renderDict(record.startMode, 'beehive_task_start_mode'),
              },
              {
                title: '偏移天数',
                dataIndex: 'offsetDays',
                key: 'offsetDays',
                width: 70,
              },
              {
                title: '下发时间',
                dataIndex: 'startTime',
                key: 'startTime',
                width: 70,
              },
              {
                title: '汇总关系',
                dataIndex: 'summaryTypeId',
                key: 'summaryTypeId',
                width: 70,
              },
            ]"
            :data-source="taskTemplateList"
            :loading="taskTemplateLoading"
            :pagination="taskTemplatePagination"
            :row-selection="{
              selectedRowKeys: taskTemplateIds,
              onChange: handleTaskTemplateSelectionChange,
            }"
            :scroll="{ y: 400 }"
            row-key="taskTemplateId"
            size="small"
            @change="handleTaskTemplateTableChange"
          />
        </template>
      </div>
    </div>
  </BasicModal>
</template>
