// 文件抽取
const obj1 = {
  fileFlagName: 'hello${date1}.ok',
  fileName: 'hello${date1}.txt',
  clearDataSql: 'delete from OWL_TEST',
  targetTable: 'OWL_TEST',
  configInfo: `file.encoding=utf-8
file.type=S
file.skipRowCount=1
file.rowSeparator=\n
file.colSeparator=|
file.endSeparator=N
--file.csvFormat=udf|jes1|Default|Excel|InformixUnload|InformixUnloadCsv|MySQL|RFC4180|TDF
--file.offset=0C,20,40,50,80
file.esc=\\
verify.cols=5
tableName=OWL_TEST
col.1=company_Id
col.2=company_Name
col.3=company_Address
col.4=country
col.5=rigistnumber
/*为字段设置默认值，最多可设置一个字段*/
/*格式：col.defaultValue=字段名 defaultValue=默认值*/
col.defaultValue=country
defaultValue=China
col.dataDate=data_Date
col.dataDate.format=\${date}
userId=admin
file.maxInvalidRows=0`,
};
// 文件导出
const obj2 = {
  configInfo: `/*文件类型支持EXCEL、CSV、TXT格式*/
fileType=TXT
/*导出文件名*/
fileName=test\${date1}
/*导出文件路径*/
filePath=/jes/export
/*sql列表执行中配置sql列表(owl_sql_list中的LIST_ID值或者LIST_NAME值)*/
SQLlistId=1
/*限制最大导出行数，设置为-1（默认值）则不限制*/
maxRows=-1
/*需要按机构导出设置此行,SQL也需要包括\${bankid}条件*/
//bankSQL=select * from jes_inst
/*txt分割符和编码设置,默认为\t、\n、GB2312*/
colSeparator=\t
lineSeparator=\n
encoded=GB2312
/*默认为true,EXCEL是否按机构分目录*/
oneInstExcel=true
/*默认为true,生成文件打包为zip*/
zipFlag=true
/*默认为false,删除打包时的临时文件夹,zipFlag=true时生效*/
deleteFile=false
/*默认为false,设置为true表示不输出表头或者字段名*/
withoutHeader=true
`,
};
// 数据库抽取
const obj3 = {
  dbSql: 'select * from OWL_TEST',
  clearDataSql: 'delete from OWL_TEST2',
  targetTable: 'OWL_TEST2',
  configInfo: `db.target.dsName=
col.1=DB_COMPANY_ID
col.2=DB_COMPANY_NAME
col.3=DB_COMPANY_ADDRESS
col.4=DB_COUNTRY
col.5=DB_RIGISTNUMBER`,
};
// FTP取文件
const obj4 = {
  configInfo: `fromDir=/path... (FTP:filePath)
toDir=E:/text   (absolute path)
//fromFile=/path/fileName (FTP:filePath)
//toFile=E:/text    (absolute path)
`,
};
// 存储过程
const obj5 = {
  clearDataSql: "{call SP_OWL_TEST('','p2')}",
};
// 操作系统批处理脚本
const obj6 = {
  fileName: 'hello.bat',
  configInfo: `envp.shellName=shell
envp.shellHome=d
sys.encoding=GBK
`,
};

// 7 ORACLE SQLLOADER

// Excel抽取
const obj8 = {
  fileName: 'hello.txt',
  clearDataSql: 'delete from OWL_TEST',
  targetTable: 'OWL_TEST',
  configInfo: `file.skipRowCount=0
file.big2007ExcelFlag=N
col.1=company_Id
col.2=company_Name
col.3=company_Address
col.4=country
col.5=rigistnumber
col.6=data_date
col.6.format=\${date}
col.partFileName=inst_id`,
};
// java脚本
const obj9 = {
  targetTable: 'a=c:/;b=testHello;c=',
  configInfo: `System.out.println(b);
makeFile(a+"test.test");`,
};

// 11 KettleJob
// 12 djob-owlJob

const obj13 = {
  configInfo: `listId=1
dataDate=\${date}
`,
};

// 14 数据转换

export function getDefaultScript(taskType: string, checkFlagType: string) {
  if (taskType === '1') {
    return obj1;
  }
  if (taskType === '2') {
    return obj2;
  }
  if (taskType === '4' && checkFlagType === '数据库标识') {
    const data = { dbFlagSql: 'select * from OWL_TEST' };
    return { ...data, ...obj3 };
  }
  if (taskType === '4' && checkFlagType === '无检查') {
    return obj3;
  }
  if (taskType === '3') {
    return obj4;
  }
  if (taskType === '5' && checkFlagType === '本地标识文件') {
    const data = { fileFlagName: 'hello.ok' };
    return { ...data, ...obj5 };
  }
  if (taskType === '5' && checkFlagType === '无检查（本地）') {
    return obj5;
  }
  if (taskType === '6' && !checkFlagType === '本地标识文件') {
    return obj6;
  }
  if (taskType === '6' && checkFlagType === '本地标识文件') {
    const data = { fileFlagName: 'hello.ok' };
    return { ...data, ...obj6 };
  }
  // 7 ORACLE SQLLOADER

  if (
    taskType === '8' &&
    (checkFlagType === '远程标识文件' || checkFlagType === '本地标识文件')
  ) {
    const data = { fileFlagName: 'hello.ok' };
    return { ...data, ...obj8 };
  }
  if (
    taskType === '8' &&
    (checkFlagType === '无检查（远程）' || checkFlagType === '无检查（本地）')
  ) {
    return { ...data, ...obj8 };
  }
  if (
    (taskType === '9' || taskType === '10') &&
    (checkFlagType === '远程标识文件' || checkFlagType === '本地标识文件')
  ) {
    const data = { fileFlagName: 'hello.ok' };
    return { ...data, ...obj9 };
  }
  if (
    (taskType === '9' || taskType === '10') &&
    checkFlagType === '无检查（本地）'
  ) {
    return { ...data, ...obj9 };
  }
  if (taskType === '13' && checkFlagType === '本地标识文件') {
    const data = { fileFlagName: 'hello.ok' };
    return { ...data, ...obj13 };
  }
  if (taskType === '13' && checkFlagType === '无检查（本地）') {
    return obj13;
  }
}
