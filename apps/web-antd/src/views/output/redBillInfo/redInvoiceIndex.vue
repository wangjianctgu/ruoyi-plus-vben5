<template>
  <div class="app-container">
    <!-- 联合搜索 -->
    <el-form
      :model="queryParams"
      ref="queryForm"
      size="small"
      :inline="true"
      v-show="showSearch"
      label-width="110px"
    >
      <el-form-item label="票据编号" prop="billId">
        <el-input
          v-model="queryParams.billId"
          placeholder="请输入票据编号"
          clearable
          @keyup.enter.native="handleQuery"
        />
      </el-form-item>
      <el-form-item label="申请日期">
        <el-date-picker
          v-model="daterangeApplyDate"
          style="width: 240px"
          value-format="yyyy-MM-dd HH:mm:ss"
          type="daterange"
          range-separator="-"
          start-placeholder="开始日期"
          end-placeholder="结束日期"
          :default-time="['00:00:00', '23:59:59']"
        ></el-date-picker>
      </el-form-item>

      <el-form-item label="购方名称" prop="gmfmc">
        <el-input
          v-model="queryParams.gmfmc"
          placeholder="请输入购方名称"
          clearable
          @keyup.enter.native="handleQuery"
        />
      </el-form-item>
      <el-form-item label="购方税号" prop="gmfnsrsbh">
        <el-input
          v-model="queryParams.gmfnsrsbh"
          placeholder="请输入购方纳税人识别号"
          clearable
          @keyup.enter.native="handleQuery"
        />
      </el-form-item>

      <el-form-item label="销方名称" prop="xsfmc">
        <el-input
          v-model="queryParams.xsfmc"
          placeholder="请输入销方名称"
          clearable
          @keyup.enter.native="handleQuery"
        />
      </el-form-item>

      <el-form-item label="销方税号" prop="xsfnsrsbh">
        <el-input
          v-model="queryParams.xsfnsrsbh"
          placeholder="请输入销方纳税人识别号"
          clearable
          @keyup.enter.native="handleQuery"
        />
      </el-form-item>

      <el-form-item label="发票种类" prop="fpzl">
        <el-select
          v-model="queryParams.fpzl"
          placeholder="请选择发票种类"
          filterable
          clearable
        >
          <el-option
            v-for="dict in dict.type.dic_fpzl"
            :key="dict.value"
            :label="dict.label"
            :value="dict.value"
          />
        </el-select>
      </el-form-item>

      <el-form-item label="开具种类" prop="issueType">
        <el-select
          v-model="queryParams.issueType"
          placeholder="请选择开具种类"
          filterable
          clearable
        >
          <el-option
            v-for="dict in dict.type.dic_issue_type"
            :key="dict.value"
            :label="dict.label"
            :value="dict.value"
          />
        </el-select>
      </el-form-item>

      <el-form-item label="数据来源" prop="dataSource">
        <el-select
          v-model="queryParams.dataSource"
          placeholder="请选择数据来源"
          filterable
          clearable
        >
          <el-option
            v-for="dict in dict.type.dic_data_source_bill"
            :key="dict.value"
            :label="dict.label"
            :value="dict.value"
          />
        </el-select>
      </el-form-item>

      <el-form-item label="校验状态" prop="verifyStatus">
        <el-select
          v-model="queryParams.verifyStatus"
          placeholder="请选择校验状态"
          filterable
          clearable
        >
          <el-option
            v-for="dict in dict.type.dic_verify_status"
            :key="dict.value"
            :label="dict.label"
            :value="dict.value"
          />
        </el-select>
      </el-form-item>

      <el-form-item label="票据状态" prop="datastatus">
        <el-select
          v-model="queryParams.datastatus"
          placeholder="请选择票据状态"
          filterable
          clearable
        >
          <el-option
            v-for="dict in dict.type.dic_datastatus"
            :key="dict.value"
            :label="dict.label"
            :value="dict.value"
          />
        </el-select>
      </el-form-item>

      <el-form-item>
        <el-button type="primary" icon="el-icon-search" size="mini" @click="handleQuery"
          >搜索</el-button
        >
        <el-button icon="el-icon-refresh" size="mini" @click="resetQuery">重置</el-button>
      </el-form-item>
    </el-form>

    <el-row :gutter="10" class="mb8">
      <el-col :span="1.5">
        <el-button
          type="warning"
          plain
          icon="el-icon-download"
          size="mini"
          @click="handleExport"
          v-hasPermi="['output:redBillInfo:redInvoiceExport']"
          >导出</el-button
        >
      </el-col>

      <el-col :span="1.5">
        <el-button
          round
          plain
          type="primary"
          icon="el-icon-tickets"
          size="mini"
          :disabled="single"
          @click="handleRedInvoiceAgree"
          v-hasPermi="['output:redBillInfo:redInvoiceAgree']"
          >红冲开票</el-button
        >
      </el-col>

      <el-col :span="1.5">
        <el-button
          round
          plain
          type="danger"
          icon="el-icon-top-left"
          size="mini"
          :disabled="single"
          @click="handleRedInvoiceRefuse"
          v-hasPermi="['output:redBillInfo:redInvoiceRefuse']"
          >红冲撤回</el-button
        >
      </el-col>

      <right-toolbar
        :showSearch.sync="showSearch"
        @queryTable="getList"
        :columns="columns"
      ></right-toolbar>
    </el-row>

    <el-table
      v-loading="loading"
      :data="billInfoList"
      @selection-change="handleSelectionChange"
      :default-sort="defaultSort"
      @sort-change="handleSortChange"
      border
    >
      <el-table-column type="selection" width="55" align="center" />
      <el-table-column
        label="操作"
        align="center"
        class-name="small-padding fixed-width"
        width="110"
      >
        <template slot-scope="scope">
          <el-row :gutter="10" class="mb8">
            <el-col :span="1.5">
              <el-button
                size="mini"
                type="text"
                icon="el-icon-tickets"
                @click="handleRedInvoiceAgree(scope.row)"
                v-hasPermi="['output:redBillInfo:redInvoiceAgree']"
                >开票</el-button
              >
            </el-col>

            <el-col :span="1.5">
              <el-button
                size="mini"
                type="text"
                color="red"
                icon="el-icon-top-left"
                @click="handleRedInvoiceRefuse(scope.row)"
                v-hasPermi="['output:redBillInfo:redInvoiceRefuse']"
                >撤回</el-button
              >
            </el-col>
          </el-row>

          <el-row :gutter="10" class="mb8">
            <el-col :span="1.5">
              <el-button
                size="mini"
                type="text"
                icon="el-icon-view"
                @click="handleView(scope.row)"
                v-hasPermi="['output:redBillInfo:redInvoiceView']"
                >查看</el-button
              >
            </el-col>

            <el-col :span="1.5">
              <el-button
                size="mini"
                type="text"
                icon="el-icon-s-ticket"
                @click="handleSample(scope.row)"
                v-hasPermi="['output:redBillInfo:redInvoiceSample']"
                >票样</el-button
              >
            </el-col>
          </el-row>
        </template>
      </el-table-column>

      <el-table-column
        label="校验状态"
        align="center"
        prop="verifyStatus"
        v-if="columns[0].visible"
        width="108"
      >
        <template slot-scope="scope">
          <el-row>
            <el-col>
              <dict-tag
                :options="dict.type.dic_verify_status"
                :value="scope.row.verifyStatus"
              />
            </el-col>
          </el-row>
          <el-row v-if="scope.row.verifyStatus == '02'">
            <div
              v-if="
                showOverPopover.isOpen && isTextTooLong(scope.column, scope.row.verifyMsg)
              "
            >
              <el-popover
                :width="showOverPopover.width"
                placement="bottom"
                popper-class="el-popover_tableFilter"
                trigger="hover"
              >
                <!-- 弹出框文字 -->
                <div
                  class="content"
                  :style="{ 'max-height': showOverPopover.maxHeight + 'px' }"
                >
                  {{ scope.row.verifyMsg }}
                </div>
                <!-- 底部文字 -->
                <div slot="reference" class="redTextOver">
                  <span style="width: 100%; height: 100%; color: red">
                    {{ scope.row.verifyMsg }}
                  </span>
                </div>
              </el-popover>
            </div>
            <div v-else>{{ scope.row.verifyMsg }}</div>
          </el-row>
        </template>
      </el-table-column>

      <el-table-column
        label="票据状态"
        align="center"
        prop="datastatus"
        v-if="columns[1].visible"
        width="144"
      >
        <template slot-scope="scope">
          <el-row>
            <el-col>
              <dict-tag
                :options="dict.type.dic_datastatus"
                :value="scope.row.datastatus"
              />
            </el-col>
          </el-row>
          <el-row
            v-if="
              scope.row.datastatus == '03' ||
              scope.row.datastatus == '06' ||
              scope.row.datastatus == '12' ||
              scope.row.datastatus == '19'
            "
          >
            <div
              v-if="
                showOverPopover.isOpen &&
                isTextTooLong(scope.column, scope.row.checkReason)
              "
            >
              <el-popover
                :width="showOverPopover.width"
                placement="bottom"
                popper-class="el-popover_tableFilter"
                trigger="hover"
              >
                <!-- 弹出框文字 -->
                <div
                  class="content"
                  :style="{ 'max-height': showOverPopover.maxHeight + 'px' }"
                >
                  {{ scope.row.checkReason }}
                </div>
                <!-- 底部文字 -->
                <div slot="reference" class="redTextOver">
                  <span style="width: 100%; height: 100%; color: red">
                    {{ scope.row.checkReason }}
                  </span>
                </div>
              </el-popover>
            </div>
            <div v-else>{{ scope.row.checkReason }}</div>
          </el-row>
        </template>
      </el-table-column>

      <el-table-column
        label="红冲票据编号"
        align="center"
        prop="billId"
        v-if="columns[2].visible"
        width="150"
      />
      <el-table-column
        label="红冲申请日期"
        align="center"
        prop="applyDate"
        v-if="columns[3].visible"
        width="97"
        sortable="custom"
        :sort-orders="['descending', 'ascending']"
      />

      <el-table-column
        label="购方名称"
        align="center"
        prop="gmfmc"
        v-if="columns[4].visible"
        width="100"
      />
      <el-table-column
        label="购方税号"
        align="center"
        prop="gmfnsrsbh"
        v-if="columns[5].visible"
        width="100"
      />
      <el-table-column
        label="购方地址电话"
        align="center"
        prop="gmfdzdh"
        v-if="columns[6].visible"
        width="112"
      >
        <template slot-scope="scope">
          <div
            v-if="
              showOverPopover.isOpen && isTextTooLong(scope.column, scope.row.gmfdzdh)
            "
            class="textOver"
          >
            <el-popover
              :width="showOverPopover.width"
              placement="bottom"
              popper-class="el-popover_tableFilter"
              trigger="hover"
            >
              <!-- 弹出框文字 -->
              <div
                class="content"
                :style="{ 'max-height': showOverPopover.maxHeight + 'px' }"
              >
                {{ scope.row.gmfdzdh }}
              </div>
              <!-- 底部文字 -->
              <div slot="reference" class="textOver">
                <span style="width: 100%; height: 100%">
                  {{ scope.row.gmfdzdh }}
                </span>
              </div>
            </el-popover>
          </div>
          <div v-else>{{ scope.row.gmfdzdh }}</div>
        </template>
      </el-table-column>
      <el-table-column
        label="购方开户行"
        align="center"
        prop="gmfkhh"
        v-if="columns[7].visible"
        width="100"
      >
        <template slot-scope="scope">
          <div
            v-if="showOverPopover.isOpen && isTextTooLong(scope.column, scope.row.gmfkhh)"
            class="textOver"
          >
            <el-popover
              :width="showOverPopover.width"
              placement="bottom"
              popper-class="el-popover_tableFilter"
              trigger="hover"
            >
              <!-- 弹出框文字 -->
              <div
                class="content"
                :style="{ 'max-height': showOverPopover.maxHeight + 'px' }"
              >
                {{ scope.row.gmfkhh }}
              </div>
              <!-- 底部文字 -->
              <div slot="reference" class="textOver">
                <span style="width: 100%; height: 100%">
                  {{ scope.row.gmfkhh }}
                </span>
              </div>
            </el-popover>
          </div>
          <div v-else>{{ scope.row.gmfkhh }}</div>
        </template>
      </el-table-column>
      <el-table-column
        label="购方银行账号"
        align="center"
        prop="gmfyhzh"
        v-if="columns[8].visible"
        width="100"
      >
        <template slot-scope="scope">
          <div
            v-if="
              showOverPopover.isOpen && isTextTooLong(scope.column, scope.row.gmfyhzh)
            "
            class="textOver"
          >
            <el-popover
              :width="showOverPopover.width"
              placement="bottom"
              popper-class="el-popover_tableFilter"
              trigger="hover"
            >
              <!-- 弹出框文字 -->
              <div
                class="content"
                :style="{ 'max-height': showOverPopover.maxHeight + 'px' }"
              >
                {{ scope.row.gmfyhzh }}
              </div>
              <!-- 底部文字 -->
              <div slot="reference" class="textOver">
                <span style="width: 100%; height: 100%">
                  {{ scope.row.gmfyhzh }}
                </span>
              </div>
            </el-popover>
          </div>
          <div v-else>{{ scope.row.gmfyhzh }}</div>
        </template>
      </el-table-column>
      <el-table-column
        label="购方购方客户类型"
        align="center"
        prop="khlx"
        v-if="columns[9].visible"
      >
        <template slot-scope="scope">
          <dict-tag :options="dict.type.dic_khlx" :value="scope.row.khlx" />
        </template>
      </el-table-column>

      <el-table-column
        label="销方名称"
        align="center"
        prop="xsfmc"
        v-if="columns[10].visible"
        width="120"
      />
      <el-table-column
        label="销方税号"
        align="center"
        prop="xsfnsrsbh"
        v-if="columns[11].visible"
        width="100"
      />
      <el-table-column
        label="销方地址电话"
        align="center"
        prop="xsfdzdh"
        v-if="columns[12].visible"
        width="112"
      >
        <template slot-scope="scope">
          <div
            v-if="
              showOverPopover.isOpen && isTextTooLong(scope.column, scope.row.xsfdzdh)
            "
            class="textOver"
          >
            <el-popover
              :width="showOverPopover.width"
              placement="bottom"
              popper-class="el-popover_tableFilter"
              trigger="hover"
            >
              <!-- 弹出框文字 -->
              <div
                class="content"
                :style="{ 'max-height': showOverPopover.maxHeight + 'px' }"
              >
                {{ scope.row.xsfdzdh }}
              </div>
              <!-- 底部文字 -->
              <div slot="reference" class="textOver">
                <span style="width: 100%; height: 100%">
                  {{ scope.row.xsfdzdh }}
                </span>
              </div>
            </el-popover>
          </div>
          <div v-else>{{ scope.row.xsfdzdh }}</div>
        </template>
      </el-table-column>
      <el-table-column
        label="销方银行账号"
        align="center"
        prop="xsfyhzh"
        v-if="columns[13].visible"
        width="125"
      >
        <template slot-scope="scope">
          <div
            v-if="
              showOverPopover.isOpen && isTextTooLong(scope.column, scope.row.xsfyhzh)
            "
            class="textOver"
          >
            <el-popover
              :width="showOverPopover.width"
              placement="bottom"
              popper-class="el-popover_tableFilter"
              trigger="hover"
            >
              <!-- 弹出框文字 -->
              <div
                class="content"
                :style="{ 'max-height': showOverPopover.maxHeight + 'px' }"
              >
                {{ scope.row.xsfyhzh }}
              </div>
              <!-- 底部文字 -->
              <div slot="reference" class="textOver">
                <span style="width: 100%; height: 100%">
                  {{ scope.row.xsfyhzh }}
                </span>
              </div>
            </el-popover>
          </div>
          <div v-else>{{ scope.row.xsfyhzh }}</div>
        </template>
      </el-table-column>

      <el-table-column
        label="合计金额"
        align="center"
        prop="hjje"
        v-if="columns[14].visible"
      />
      <el-table-column
        label="合计税额"
        align="center"
        prop="hjse"
        v-if="columns[15].visible"
      />
      <el-table-column
        label="价税合计"
        align="center"
        prop="jshj"
        v-if="columns[16].visible"
      />
      <el-table-column
        label="开票人"
        align="center"
        prop="kpr"
        v-if="columns[17].visible"
        width="70"
      />
      <el-table-column
        label="复核人"
        align="center"
        prop="fhr"
        v-if="columns[18].visible"
        width="70"
      />
      <el-table-column
        label="收款人"
        align="center"
        prop="skr"
        v-if="columns[19].visible"
        width="70"
      />
      <el-table-column
        label="发票种类"
        align="center"
        prop="fpzl"
        v-if="columns[20].visible"
      >
        <template slot-scope="scope">
          <dict-tag :options="dict.type.dic_fpzl" :value="scope.row.fpzl" />
        </template>
      </el-table-column>

      <el-table-column
        label="开具种类"
        align="center"
        prop="issueType"
        v-if="columns[21].visible"
      >
        <template slot-scope="scope">
          <dict-tag :options="dict.type.dic_issue_type" :value="scope.row.issueType" />
        </template>
      </el-table-column>
      <el-table-column
        label="数据来源"
        align="center"
        prop="dataSource"
        v-if="columns[22].visible"
      >
        <template slot-scope="scope">
          <dict-tag
            :options="dict.type.dic_data_source_bill"
            :value="scope.row.dataSource"
          />
        </template>
      </el-table-column>
      <el-table-column
        label="原蓝票票据编号"
        align="center"
        prop="oriBillId"
        v-if="columns[23].visible"
        width="150"
      />
      <el-table-column
        label="原蓝票发票号码"
        align="center"
        prop="oriBillNo"
        v-if="columns[24].visible"
        width="100"
      />
      <el-table-column
        label="原蓝票票据状态"
        align="center"
        prop="operatestatus"
        v-if="columns[25].visible"
        width="100"
      >
        <template slot-scope="scope">
          <dict-tag
            :options="dict.type.dic_datastatus"
            :value="scope.row.operatestatus"
          />
        </template>
      </el-table-column>

      <el-table-column
        label="红字信息表编号"
        align="center"
        prop="xxbbh"
        v-if="columns[26].visible"
        width="150"
      />
      <el-table-column
        label="红字信息表业务ID"
        align="center"
        prop="uuid"
        v-if="columns[27].visible"
        width="150"
      />
      <el-table-column
        label="红字信息表状态"
        align="center"
        prop="xxbzt"
        v-if="columns[28].visible"
        width="100"
      />
      <el-table-column
        label="红字信息表状态代码"
        align="center"
        prop="xxbztDm"
        v-if="columns[29].visible"
        width="100"
      >
        <template slot-scope="scope">
          <dict-tag :options="dict.type.dic_xxbzt_dm" :value="scope.row.xxbztDm" />
        </template>
      </el-table-column>
    </el-table>

    <pagination
      v-show="total > 0"
      :total="total"
      :page.sync="queryParams.pageNum"
      :limit.sync="queryParams.pageSize"
      @pagination="getList"
    />

    <!-- 查看[红冲待开票]的数电红票对话框 -->
    <el-dialog :title="viewTitle" :visible.sync="viewOpen" width="1100px" append-to-body>
      <el-form ref="form" :model="form" :rules="rules" label-width="135px">
        <el-divider content-position="center">发票信息</el-divider>
        <el-row>
          <el-col :span="12">
            <el-form-item label="票据编号" prop="billId">
              <div>{{ form.billId }}</div>
            </el-form-item>
          </el-col>

          <el-col :span="12">
            <el-form-item label="申请日期" prop="applyDate">
              <div>{{ parseTime(form.applyDate) }}</div>
            </el-form-item>
          </el-col>
        </el-row>

        <el-row>
          <el-col :span="12">
            <el-form-item label="开票日期" prop="billDate">
              <div>{{ parseTime(form.billDate) }}</div>
            </el-form-item>
          </el-col>

          <el-col :span="12">
            <el-form-item label="发票号码" prop="billNo">
              <div>{{ form.billNo }}</div>
            </el-form-item>
          </el-col>
        </el-row>

        <el-row>
          <el-col :span="12">
            <el-form-item label="购方名称" prop="gmfmc">
              <div>{{ form.gmfmc }}</div>
            </el-form-item>
          </el-col>

          <el-col :span="12">
            <el-form-item label="购方税号" prop="gmfnsrsbh">
              <div>{{ form.gmfnsrsbh }}</div>
            </el-form-item>
          </el-col>
        </el-row>

        <el-row>
          <el-col :span="12">
            <el-form-item label="购方购方客户类型" prop="khlx">
              <div v-for="dict in dict.type.dic_khlx">
                <div v-if="dict.value === form.khlx">{{ dict.label }}</div>
              </div>
            </el-form-item>
          </el-col>

          <el-col :span="12">
            <el-form-item label="购方地址电话" prop="gmfdzdh">
              <div>{{ form.gmfdzdh }}</div>
            </el-form-item>
          </el-col>
        </el-row>

        <el-row>
          <el-col :span="12">
            <el-form-item label="购方开户行" prop="gmfkhh">
              <div>{{ form.gmfkhh }}</div>
            </el-form-item>
          </el-col>

          <el-col :span="12">
            <el-form-item label="购方银行账号" prop="gmfyhzh">
              <div>{{ form.gmfyhzh }}</div>
            </el-form-item>
          </el-col>
        </el-row>

        <el-row>
          <el-col :span="12">
            <el-form-item label="购方性质" prop="gmfxz">
              <div v-for="dict in dict.type.dic_gmfxz">
                <div v-if="dict.value === form.gmfxz">{{ dict.label }}</div>
              </div>
            </el-form-item>
          </el-col>

          <el-col :span="12">
            <el-form-item label="购方手机" prop="gmfsj">
              <div>{{ form.gmfsj }}</div>
            </el-form-item>
          </el-col>
        </el-row>

        <el-row>
          <el-col :span="12">
            <el-form-item label="购方身份证号码" prop="gmfsfzhm">
              <div>{{ form.gmfsfzhm }}</div>
            </el-form-item>
          </el-col>

          <el-col :span="12">
            <el-form-item label="购方邮箱" prop="gmfemail">
              <div>{{ form.gmfemail }}</div>
            </el-form-item>
          </el-col>
        </el-row>

        <el-row>
          <el-col :span="12">
            <el-form-item label="购方取票方式" prop="collectionMethod">
              <div v-for="dict in dict.type.dic_collection_method">
                <div v-if="dict.value === form.collectionMethod">{{ dict.label }}</div>
              </div>
            </el-form-item>
          </el-col>
        </el-row>

        <el-row>
          <el-col :span="12">
            <el-form-item label="销方名称" prop="xsfmc">
              <div>{{ form.xsfmc }}</div>
            </el-form-item>
          </el-col>

          <el-col :span="12">
            <el-form-item label="销方税号" prop="xsfnsrsbh">
              <div>{{ form.xsfnsrsbh }}</div>
            </el-form-item>
          </el-col>
        </el-row>

        <el-row>
          <el-col :span="12">
            <el-form-item label="销方地址电话" prop="xsfdzdh">
              <div>{{ form.xsfdzdh }}</div>
            </el-form-item>
          </el-col>

          <el-col :span="12">
            <el-form-item label="销方银行账号" prop="xsfyhzh">
              <div>{{ form.xsfyhzh }}</div>
            </el-form-item>
          </el-col>
        </el-row>

        <el-row>
          <el-col :span="12">
            <el-form-item label="合计金额" prop="hjje">
              <div>{{ form.hjje }}</div>
            </el-form-item>
          </el-col>

          <el-col :span="12">
            <el-form-item label="合计税额" prop="hjse">
              <div>{{ form.hjse }}</div>
            </el-form-item>
          </el-col>
        </el-row>

        <el-row>
          <el-col :span="12">
            <el-form-item label="价税合计" prop="jshj">
              <div>{{ form.jshj }}</div>
            </el-form-item>
          </el-col>

          <el-col :span="12">
            <el-form-item label="开票人" prop="kpr">
              <div>{{ form.kpr }}</div>
            </el-form-item>
          </el-col>
        </el-row>

        <el-row>
          <el-col :span="12">
            <el-form-item label="复核人" prop="fhr">
              <div>{{ form.fhr }}</div>
            </el-form-item>
          </el-col>

          <el-col :span="12">
            <el-form-item label="收款人" prop="skr">
              <div>{{ form.skr }}</div>
            </el-form-item>
          </el-col>
        </el-row>

        <el-divider content-position="center">开票信息</el-divider>

        <el-row>
          <el-col :span="12">
            <el-form-item label="发票种类" prop="fpzl">
              <div v-for="dict in dict.type.dic_fpzl">
                <div v-if="dict.value === form.fpzl">{{ dict.label }}</div>
              </div>
            </el-form-item>
          </el-col>

          <el-col :span="12">
            <el-form-item label="开具种类" prop="issueType">
              <div v-for="dict in dict.type.dic_issue_type">
                <div v-if="dict.value === form.issueType">{{ dict.label }}</div>
              </div>
            </el-form-item>
          </el-col>
        </el-row>

        <el-row>
          <el-col :span="12">
            <el-form-item label="红冲状态" prop="isReverse">
              <div v-for="dict in dict.type.dic_is_reverse">
                <div v-if="dict.value === form.isReverse">{{ dict.label }}</div>
              </div>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="备注" prop="bz">
              <div>{{ form.bz }}</div>
            </el-form-item>
          </el-col>
        </el-row>

        <el-divider content-position="center">数据状态信息</el-divider>

        <el-row>
          <el-col :span="12">
            <el-form-item label="数据来源" prop="dataSource">
              <div v-for="dict in dict.type.dic_data_source_bill">
                <div v-if="dict.value === form.dataSource">{{ dict.label }}</div>
              </div>
            </el-form-item>
          </el-col>

          <el-col :span="12"> </el-col>
        </el-row>

        <el-row>
          <el-col :span="12">
            <el-form-item label="校验状态" prop="verifyStatus">
              <div v-for="dict in dict.type.dic_verify_status">
                <div v-if="dict.value === form.verifyStatus">{{ dict.label }}</div>
              </div>
            </el-form-item>
          </el-col>

          <el-col :span="12">
            <el-form-item label="校验信息" prop="verifyMsg">
              <div>{{ form.verifyMsg }}</div>
            </el-form-item>
          </el-col>
        </el-row>

        <el-row>
          <el-col :span="12">
            <el-form-item label="票据状态" prop="datastatus">
              <div v-for="dict in dict.type.dic_datastatus">
                <div v-if="dict.value === form.datastatus">{{ dict.label }}</div>
              </div>
            </el-form-item>
          </el-col>

          <el-col :span="12">
            <el-form-item label="审核拒绝原因" prop="checkReason">
              <div>{{ form.checkReason }}</div>
            </el-form-item>
          </el-col>
        </el-row>

        <el-divider content-position="center">原蓝票信息</el-divider>

        <el-row>
          <el-col :span="12">
            <el-form-item label="原蓝票票据编号" prop="oriBillId">
              <div>{{ form.oriBillId }}</div>
            </el-form-item>
          </el-col>

          <el-col :span="12">
            <el-form-item label="原蓝票发票号码" prop="oriBillNo">
              <div>{{ form.oriBillNo }}</div>
            </el-form-item>
          </el-col>
        </el-row>

        <el-row>
          <el-col :span="12">
            <el-form-item label="原蓝票票据状态" prop="operatestatus">
              <div v-for="dict in dict.type.dic_datastatus">
                <div v-if="dict.value === form.operatestatus">{{ dict.label }}</div>
              </div>
            </el-form-item>
          </el-col>
        </el-row>

        <el-divider content-position="center">红冲信息</el-divider>

        <el-row>
          <el-col :span="12">
            <el-form-item label="红字信息表编号" prop="xxbbh">
              <div>{{ form.xxbbh }}</div>
            </el-form-item>
          </el-col>

          <el-col :span="12">
            <el-form-item label="红字信息表业务ID" prop="uuid">
              <div>{{ form.uuid }}</div>
            </el-form-item>
          </el-col>
        </el-row>

        <el-row>
          <el-col :span="12">
            <el-form-item label="红字信息表状态" prop="xxbzt">
              <div>{{ form.xxbzt }}</div>
            </el-form-item>
          </el-col>

          <el-col :span="12">
            <el-form-item label="红字信息表状态代码" prop="xxbztDm">
              <div v-for="dict in dict.type.dic_xxbzt_dm">
                <div v-if="dict.value === form.xxbztDm">{{ dict.label }}</div>
              </div>
            </el-form-item>
          </el-col>
        </el-row>

        <el-divider content-position="center">数电发票明细信息</el-divider>

        <!--        <el-row :gutter="10" class="mb8">-->
        <!--          <el-col :span="1.5">-->
        <!--            <el-button type="primary" icon="el-icon-plus" size="mini" @click="handleAddOutputBillItemInfo">查看</el-button>-->
        <!--          </el-col>-->
        <!--        </el-row>-->

        <el-table
          :data="outputBillItemInfoList"
          :row-class-name="rowOutputBillItemInfoIndex"
          @selection-change="handleOutputBillItemInfoSelectionChange"
          ref="outputBillItemInfo"
          border
        >
          <!--          <el-table-column type="selection" width="50" align="center"/>-->
          <el-table-column label="序号" align="center" prop="index" width="35" />
          <el-table-column label="票据明细编号" prop="billItemId" width="150">
            <template slot-scope="scope">
              <div>{{ scope.row.billItemId }}</div>
            </template>
          </el-table-column>
          <el-table-column label="商品编码" prop="spbm" width="150">
            <template slot-scope="scope">
              <div>{{ scope.row.spbm }}</div>
            </template>
          </el-table-column>
          <el-table-column label="自行编码" prop="zxbm" width="50">
            <template slot-scope="scope">
              <div>{{ scope.row.zxbm }}</div>
            </template>
          </el-table-column>
          <el-table-column label="项目名称" prop="xmmc" width="150">
            <template slot-scope="scope">
              <div>{{ scope.row.xmmc }}</div>
            </template>
          </el-table-column>
          <el-table-column label="规格型号" prop="ggxh" width="50">
            <template slot-scope="scope">
              <div>{{ scope.row.ggxh }}</div>
            </template>
          </el-table-column>
          <el-table-column label="计量单位" prop="dw" width="50">
            <template slot-scope="scope">
              <div>{{ scope.row.dw }}</div>
            </template>
          </el-table-column>
          <el-table-column label="项目数量" prop="xmsl" width="50">
            <template slot-scope="scope">
              <div>{{ scope.row.xmsl }}</div>
            </template>
          </el-table-column>
          <el-table-column label="项目单价" prop="xmdj" width="100">
            <template slot-scope="scope">
              <div>{{ scope.row.xmdj }}</div>
            </template>
          </el-table-column>
          <el-table-column label="项目金额" prop="xmje" width="100">
            <template slot-scope="scope">
              <div>{{ scope.row.xmje }}</div>
            </template>
          </el-table-column>
          <el-table-column label="税额" prop="se" width="100">
            <template slot-scope="scope">
              <div>{{ scope.row.se }}</div>
            </template>
          </el-table-column>
          <el-table-column label="税率" prop="sl" width="60">
            <template slot-scope="scope">
              <div>{{ scope.row.sl }}</div>
            </template>
          </el-table-column>
          <el-table-column label="含税标志" prop="hsbz" width="50">
            <template slot-scope="scope">
              <div v-for="dict in dict.type.dic_hsbz">
                <div v-if="dict.value === scope.row.hsbz">{{ dict.label }}</div>
              </div>
            </template>
          </el-table-column>
          <el-table-column label="商品税目" prop="spsm" width="75">
            <template slot-scope="scope">
              <div>{{ scope.row.spsm }}</div>
            </template>
          </el-table-column>
          <el-table-column label="发票行性质" prop="fphxz" width="100">
            <template slot-scope="scope">
              <div v-for="dict in dict.type.dic_fphxz">
                <div v-if="dict.value === scope.row.fphxz">{{ dict.label }}</div>
              </div>
            </template>
          </el-table-column>
          <el-table-column label="优惠政策标识" prop="yhzcbs" width="100">
            <template slot-scope="scope">
              <div>{{ scope.row.yhzcbs }}</div>
            </template>
          </el-table-column>
          <el-table-column label="零税率标识" prop="lslbs" width="100">
            <template slot-scope="scope">
              <div v-for="dict in dict.type.dic_lslbs">
                <div v-if="dict.value === scope.row.lslbs">{{ dict.label }}</div>
              </div>
            </template>
          </el-table-column>
          <el-table-column label="增值税特殊管理" prop="zzstsgl" width="100">
            <template slot-scope="scope">
              <div>{{ scope.row.zzstsgl }}</div>
            </template>
          </el-table-column>
          <el-table-column label="扣除额" prop="kce" width="100">
            <template slot-scope="scope">
              <div>{{ scope.row.kce }}</div>
            </template>
          </el-table-column>
          <el-table-column label="商品服务简称" prop="spfwjc" width="80">
            <template slot-scope="scope">
              <div>{{ scope.row.spfwjc }}</div>
            </template>
          </el-table-column>
          <el-table-column label="备注" prop="bz" width="150">
            <template slot-scope="scope">
              <div>{{ scope.row.bz }}</div>
            </template>
          </el-table-column>
        </el-table>
      </el-form>
      <div slot="footer" class="dialog-footer">
        <el-button @click="cancel">取 消</el-button>
      </div>
    </el-dialog>

    <!-- 发票样票对话框 -->
    <el-dialog
      :title="sampleDialogTitle"
      :visible.sync="sampleDialogOpen"
      width="1100px"
      append-to-body
    >
      <!-- 发票组件 -->
      <!-- <InvoiceMessage
        :preinstallLocation= "billKeyArr"
        :InvoiceInformation = "billValueObj"
        :columns="billDetailKeyArr"
        :InitData="billDetailValueArr"
        :key="billValueObj.billId">
      </InvoiceMessage> -->
      <SdInvoice
        :InvoiceInformation="billValueObj"
        :InitData="billDetailValueArr"
      ></SdInvoice>
      <div slot="footer" class="dialog-footer">
        <el-button @click="cancel">取 消</el-button>
      </div>
    </el-dialog>

    <!-- 登录对话框 -->
    <el-dialog
      :title="loginDpptTitle"
      :visible.sync="loginDpptOpen"
      width="550px"
      append-to-body
    >
      <el-form
        ref="loginDpptForm"
        :model="loginDpptForm"
        :rules="loginDpptRules"
        label-width="120px"
      >
        <el-divider content-position="center">机构登录信息</el-divider>

        <el-row>
          <el-col :span="21">
            <el-form-item label="机构号" prop="deptNo">
              {{ loginDpptForm.deptNo }}
            </el-form-item>
          </el-col>
        </el-row>

        <el-row>
          <el-col :span="21">
            <el-form-item label="机构名称" prop="deptName">
              {{ loginDpptForm.deptName }}
            </el-form-item>
          </el-col>
        </el-row>

        <el-row>
          <el-col :span="21">
            <el-form-item label="纳税人识别号" prop="nsrsbh">
              {{ loginDpptForm.nsrsbh }}
            </el-form-item>
          </el-col>
        </el-row>

        <el-row>
          <el-col :span="21">
            <el-form-item label="用户名" prop="username">
              <el-input
                v-model="loginDpptForm.username"
                placeholder="请输入用户名"
                clearable
                readonly
              />
            </el-form-item>
          </el-col>
        </el-row>

        <el-row>
          <el-col :span="21">
            <el-form-item label="密码" prop="password">
              <el-input
                v-model="loginDpptForm.password"
                type="password"
                placeholder="请输入密码"
                clearable
                show-password
              />
            </el-form-item>
          </el-col>
        </el-row>

        <el-row :gutter="30" class="mb8">
          <el-col :span="15">
            <el-form-item label="短信验证码" prop="sms">
              <el-input
                v-model="loginDpptForm.sms"
                placeholder="请输入短信验证码"
                clearable
              />
            </el-form-item>
          </el-col>

          <el-col :span="9">
            <el-button :disabled="countdown > 0" type="primary" @click="handleSendSms">{{
              countdown > 0 ? countdown + "秒" : sendSmsTitle
            }}</el-button>
          </el-col>
        </el-row>
      </el-form>

      <div slot="footer" class="dialog-footer">
        <el-button :loading="buttonLoading" type="primary" @click="submitLoginDpptForm"
          >登录</el-button
        >
        <el-button @click="cancel">取 消</el-button>
      </div>
    </el-dialog>

    <!-- 扫码人脸认证对话框 -->
    <el-dialog
      :title="faceAuthTitle"
      :visible.sync="faceAuthOpen"
      width="800px"
      append-to-body
    >
      <el-form ref="faceAuthForm" :model="faceAuthForm" label-width="120px">
        <el-divider content-position="center">机构信息</el-divider>

        <el-row>
          <el-col :span="12">
            <el-form-item label="机构号" prop="deptNo">
              {{ faceAuthForm.deptNo }}
            </el-form-item>
          </el-col>

          <el-col :span="12">
            <el-form-item label="机构名称" prop="deptName">
              {{ faceAuthForm.deptName }}
            </el-form-item>
          </el-col>
        </el-row>

        <el-row>
          <el-col :span="12">
            <el-form-item label="纳税人识别号" prop="nsrsbh">
              {{ faceAuthForm.nsrsbh }}
            </el-form-item>
          </el-col>

          <el-col :span="12">
            <el-form-item label="用户名" prop="username">
              {{ faceAuthForm.username }}
            </el-form-item>
          </el-col>
        </el-row>

        <el-divider content-position="center">请打开税局APP进行扫码人脸认证</el-divider>

        <!--        <el-row>-->
        <!--          <el-col :span="12">-->
        <!--            <el-form-item label="认证ID" prop="rzid">-->
        <!--              {{faceAuthForm.rzid}}-->
        <!--            </el-form-item>-->
        <!--          </el-col>-->

        <!--          <el-col :span="12">-->
        <!--            <el-form-item label="二维码" prop="ewm">-->
        <!--              {{faceAuthForm.ewm}}-->
        <!--            </el-form-item>-->
        <!--          </el-col>-->
        <!--        </el-row>-->

        <el-row>
          <!--          <el-col :span="12">-->
          <!--            <el-form-item label="二维码来源" prop="ewmly">-->
          <!--              {{faceAuthForm.ewmly}}-->
          <!--            </el-form-item>-->
          <!--          </el-col>-->

          <el-col :span="24" align="center">
            <img :src="faceAuthForm.ewmBase64" alt="Base64 Image" />
          </el-col>
        </el-row>

        <el-row>
          <el-col :span="24" align="center">
            <el-button :loading="buttonLoading" type="primary" @click="handleGetFaceState"
              >点击查询认证状态</el-button
            >
          </el-col>
        </el-row>

        <el-row>
          <el-col :span="24" align="center">
            <div v-if="this.faceAuthForm.rzresult != ''">
              {{ faceAuthForm.rzresult }}
            </div>
          </el-col>
        </el-row>
      </el-form>

      <div slot="footer" class="dialog-footer">
        <el-button @click="cancel">取 消</el-button>
      </div>
    </el-dialog>
  </div>
</template>

<script>
import { preinstallLocation } from "@/components/Invoice/PropsJson.js";
import { InvoiceInformation } from "@/components/Invoice/defaultData";
import { columnsArr, InitData } from "@/components/Invoice/columns.js";

import {
  listRedInvoiceBillInfo,
  getRedInvoiceBillInfo,
  redInvoiceAgreeBillInfo,
  redInvoiceRefuseBillInfo,
  redCheckRefuseBillInfo,
  redFlushVerify,
  getVerifySheet,
} from "@/api/output/redBillInfo";
import { getBillSample } from "@/api/output/billInfo";
import {
  sendSms,
  loginDppt,
  getFaceImg,
  getFaceState,
} from "@/api/output/quotaManagement";

export default {
  name: "BillInfo",
  dicts: [
    "dic_is_reverse",
    "dic_verify_status",
    "dic_issue_type",
    "dic_data_source_bill",
    "dic_fpzl",
    "dic_zzstsgl",
    "dic_datastatus",
    "dic_tax_flag",
    "dic_yhzcbs",
    "dic_xxbzt_dm",
    "dic_pdfstatus",
    "dic_khlx",
    "dic_fphxz",
    "dic_hsbz",
    "dic_lslbs",
  ],
  data() {
    return {
      // 按钮loading
      buttonLoading: false,
      // 遮罩层
      loading: true,
      // 选中数组
      ids: [],
      // 子表选中数据
      checkedOutputBillItemInfo: [],
      // 非单个禁用
      single: true,
      // 非多个禁用
      multiple: true,
      // 显示搜索条件
      showSearch: true,
      // 默认排序
      defaultSort: { prop: "applyDate", order: "descending" },
      // 总条数
      total: 0,
      // [红冲待开票]的数电红票表格数据
      billInfoList: [],
      // [红冲待开票]的数电红票明细表格数据
      outputBillItemInfoList: [],
      // 弹出层标题
      viewTitle: "查看数电红票信息",
      // 是否显示查看弹出层
      viewOpen: false,
      sampleDialogTitle: "数电红票票样",
      // 是否显示票样弹出层
      sampleDialogOpen: false,
      // 申请日期范围
      daterangeApplyDate: [],
      // 开票日期范围
      daterangeBillDate: [],
      //红冲撤回参数
      redInvoiceRefuseParams: {},
      // 查询参数
      queryParams: {
        pageNum: 1,
        pageSize: 10,
        billId: undefined,
        applyDate: undefined,
        billDate: undefined,
        billCode: undefined,
        billNo: undefined,
        gmfmc: undefined,
        gmfnsrsbh: undefined,
        xsfmc: undefined,
        xsfnsrsbh: undefined,
        fpzl: undefined,
        issueType: undefined,
        isReverse: undefined,
        dataSource: undefined,
        verifyStatus: undefined,
        verifyMsg: undefined,
        datastatus: undefined,
        checkReason: undefined,
        kprq: undefined,
        pdfstatus: undefined,
        pdfmessg: undefined,
        pdfUrl: undefined,
        ofdUrl: undefined,
        xmlUrl: undefined,
        oriBillId: undefined,
        oriBillCode: undefined,
        oriBillNo: undefined,
        operatestatus: undefined,
        xxbbh: undefined,
        uuid: undefined,
        xxbzt: undefined,
        xxbztDm: undefined,
      },
      // 列信息
      columns: [
        { key: 0, label: `校验状态`, visible: true },
        { key: 1, label: `票据状态`, visible: true },
        { key: 2, label: `票据编号`, visible: true },
        { key: 3, label: `申请日期`, visible: true },
        { key: 4, label: `购方名称`, visible: true },
        { key: 5, label: `购方税号`, visible: true },
        { key: 6, label: `购方地址电话`, visible: true },
        { key: 7, label: `购方开户行`, visible: true },
        { key: 8, label: `购方银行账号`, visible: true },
        { key: 9, label: `购方购方客户类型`, visible: true },
        { key: 10, label: `销方名称`, visible: true },
        { key: 11, label: `销方税号`, visible: true },
        { key: 12, label: `销方地址电话`, visible: true },
        { key: 13, label: `销方银行账号`, visible: true },
        { key: 14, label: `合计金额`, visible: true },
        { key: 15, label: `合计税额`, visible: true },
        { key: 16, label: `价税合计`, visible: true },
        { key: 17, label: `开票人`, visible: true },
        { key: 18, label: `复核人`, visible: true },
        { key: 19, label: `收款人`, visible: true },
        { key: 20, label: `发票种类`, visible: true },
        { key: 21, label: `开具种类`, visible: true },
        { key: 22, label: `数据来源`, visible: true },
        { key: 23, label: `原蓝票票据编号`, visible: true },
        { key: 24, label: `原蓝票发票号码`, visible: true },
        { key: 25, label: `原蓝票票据状态`, visible: true },
        { key: 26, label: `红字信息表编号`, visible: true },
        { key: 27, label: `红字信息表业务ID`, visible: true },
        { key: 28, label: `红字信息表状态`, visible: true },
        { key: 29, label: `红字信息表状态代码`, visible: true },
      ],
      // 表单参数
      form: {},
      // 表单校验
      rules: {
        billId: [{ required: true, message: "票据编号不能为空", trigger: "blur" }],
        gmfmc: [{ required: true, message: "购方名称不能为空", trigger: "blur" }],
        gmfnsrsbh: [{ required: true, message: "购方税号不能为空", trigger: "blur" }],
        hjje: [{ required: true, message: "合计金额不能为空", trigger: "blur" }],
        hjse: [{ required: true, message: "合计税额不能为空", trigger: "blur" }],
        jshj: [{ required: true, message: "价税合计不能为空", trigger: "blur" }],
        xsfmc: [{ required: true, message: "销方名称不能为空", trigger: "blur" }],
        xsfnsrsbh: [
          { required: true, message: "销方纳税人识别号不能为空", trigger: "blur" },
        ],
        xsfdzdh: [{ required: true, message: "销方地址电话不能为空", trigger: "blur" }],
        xsfyhzh: [{ required: true, message: "销方银行账号不能为空", trigger: "blur" }],
        fpzl: [{ required: true, message: "发票种类不能为空", trigger: "change" }],
      },
      showOverPopover: {
        isOpen: true, //true表示开启，默认false
        width: 300, //宽度
        maxHeight: 300, //最大高度
      },
      billKeyArr: [
        // 二维码地址
        {
          index: 0,
          key: "erweimaCode",
          disable: false,
        },
        // 机器编号
        {
          index: 1,
          key: "virtualDevSerialnum",
          disable: false,
        },
        // 发票标题
        {
          index: 2,
          key: "provinceInvoiceTypeCode",
          disable: false,
        },
        // 发票代码
        {
          index: 3,
          key: "invoiceCode",
          disable: false,
        },
        // 发票号码
        {
          index: 4,
          key: "invoiceNo",
          disable: false,
        },
        // 开票日期
        {
          index: 5,
          key: "invoiceIssueDate",
          disable: false,
        },
        // 校验码
        {
          index: 6,
          key: "invoiceCheckCode",
          disable: false,
        },
        // 购方名称
        {
          index: 7,
          key: "buyerName",
          disable: false,
        },
        // 购方税号
        {
          index: 8,
          key: "buyerTaxId",
          disable: false,
        },
        // 地址电话
        {
          index: 9,
          key: "buyerAddrTel",
          disable: false,
        },
        // 开户行及账号
        {
          index: 10,
          key: "buyerFinancialAccount",
          disable: false,
        },
        // 密码区
        {
          index: 11,
          key: "codePassWord",
          disable: false,
        },
        // 商品信息
        //  {
        //     index: 12,
        //     key: 'goodsList',
        //     disable: false
        // },
        // 金额
        {
          index: 12,
          key: "amount",
          disable: false,
        },
        // 税额
        {
          index: 13,
          key: "taxAmount",
          disable: false,
        },
        // 价税合计中文
        {
          index: 14,
          key: "jiashuihejizhongwen",
          disable: false,
        },
        // 价税合计
        {
          index: 15,
          key: "jiashuiheji",
          disable: false,
        },
        // 销方名称
        {
          index: 16,
          key: "sellerName",
          disable: false,
        },
        // 销方税号
        {
          index: 17,
          key: "sellerTaxId",
          disable: false,
        },
        // 销方地址电话
        {
          index: 18,
          key: "sellerAddrTel",
          disable: false,
        },
        // 销方开户行及账号
        {
          index: 19,
          key: "sellerFinancialAccount",
          disable: false,
        },
        // 备注
        {
          index: 20,
          key: "note",
          disable: false,
        },
        // 收款人
        {
          index: 21,
          key: "payee",
          disable: false,
        },
        // 复核人
        {
          index: 22,
          key: "checker",
          disable: false,
        },
        // 开票人
        {
          index: 23,
          key: "invoiceClerk",
          disable: false,
        },
        // 销方
        {
          index: 24,
          key: "sellgaizhang",
          disable: false,
        },
      ],
      billValueObj: {},
      billDetailKeyArr: [
        {
          title: "项目名称",
          width: "24%",
          dataIndex: "itemName",
          key: "itemName",
        },
        {
          title: "规格型号",
          width: "9%",
          dataIndex: "specification",
        },
        {
          title: "单 位",
          width: "6%",
          dataIndex: "measurementDimension",
        },
        {
          title: "数 量",
          width: "10%",
          dataIndex: "quantity",
        },
        {
          title: "单 价",
          width: "10%",
          dataIndex: "price",
        },
        {
          title: "金 额",
          width: "16%",
          dataIndex: "amount",
          key: "amount",
        },
        {
          title: "税率/征收率",
          width: "9%",
          dataIndex: "taxScheme",
          key: "taxScheme",
        },
        {
          title: "税 额",
          width: "16%",
          dataIndex: "taxAmount",
          key: "taxAmount",
        },
      ],
      billDetailValueArr: [],
      // 登录弹出层标题
      loginDpptTitle: "电子税局登录",
      // 是否显示登录弹出层
      loginDpptOpen: false,
      // 登录表单参数
      loginDpptForm: {},
      // 登录表单校验
      loginDpptRules: {
        password: [{ required: true, message: "密码不能为空", trigger: "blur" }],
        sms: [{ required: true, message: "短信验证码不能为空", trigger: "blur" }],
      },
      // 发送验证码标题
      sendSmsTitle: "发送验证码",
      // 发送验证码倒计时
      countdown: 0,
      // 定时器
      timer: null,
      // 扫码人脸认证弹出层标题
      faceAuthTitle: "扫码人脸认证",
      // 是否显示扫码人脸认证弹出层
      faceAuthOpen: false,
      // 扫码人脸认证表单参数
      faceAuthForm: {},
      // 获取人脸认证状态参数
      faceStateParams: {
        nsrsbh: undefined,
        username: undefined,
        rzid: undefined,
      },
    };
  },
  created() {
    this.getList();
  },
  methods: {
    /** 查询[红冲待开票]的数电红票列表 */
    getList() {
      this.loading = true;
      this.queryParams.params = {};
      if (null != this.daterangeApplyDate && "" != this.daterangeApplyDate) {
        this.queryParams.params["beginApplyDate"] = this.daterangeApplyDate[0];
        this.queryParams.params["endApplyDate"] = this.daterangeApplyDate[1];
      }

      if (null != this.daterangeBillDate && "" != this.daterangeBillDate) {
        this.queryParams.params["beginBillDate"] = this.daterangeBillDate[0];
        this.queryParams.params["endBillDate"] = this.daterangeBillDate[1];
      }
      listRedInvoiceBillInfo(this.queryParams).then((response) => {
        this.billInfoList = response.rows;
        this.total = response.total;
        this.loading = false;
      });
    },
    // 取消按钮
    cancel() {
      this.viewOpen = false;
      this.sampleDialogOpen = false;
      this.loginDpptOpen = false;
      this.faceAuthOpen = false;
      this.reset();
      this.billSampleReset();
      this.loginDpptFormReset();
      this.faceAuthFormReset();
    },
    // 表单重置
    reset() {
      this.form = {
        billId: undefined,
        applyDate: undefined,
        billDate: undefined,
        billCode: undefined,
        billNo: undefined,
        gmfmc: undefined,
        gmfnsrsbh: undefined,
        khlx: undefined,
        gmfdzdh: undefined,
        gmfkhh: undefined,
        gmfyhzh: undefined,
        gmfxz: undefined,
        gmfsj: undefined,
        gmfemail: undefined,
        gmfsfzhm: undefined,
        collectionMethod: undefined,
        xsfmc: undefined,
        xsfnsrsbh: undefined,
        xsfdzdh: undefined,
        xsfyhzh: undefined,
        jshj: undefined,
        hjje: undefined,
        hjse: undefined,
        kpr: undefined,
        fhr: undefined,
        skr: undefined,
        fpzl: undefined,
        issueType: undefined,
        isReverse: undefined,
        bz: undefined,
        dataSource: undefined,
        verifyStatus: undefined,
        verifyMsg: undefined,
        datastatus: undefined,
        checkReason: undefined,
        kprq: undefined,
        pdfstatus: undefined,
        pdfmessg: undefined,
        pdfUrl: undefined,
        ofdUrl: undefined,
        xmlUrl: undefined,
        oriBillId: undefined,
        oriBillCode: undefined,
        oriBillNo: undefined,
        operatestatus: undefined,
        xxbbh: undefined,
        uuid: undefined,
        xxbzt: undefined,
        xxbztDm: undefined,
        createBy: undefined,
        createTime: undefined,
        updateBy: undefined,
        updateTime: undefined,
      };
      this.outputBillItemInfoList = [];
      this.resetForm("form");
    },
    // 表单重置
    billSampleReset() {
      this.billValueObj = {
        //票据编号
        billId: "",
        //二维码地址
        erweimaCode: "",
        // 机器编号
        virtualDevSerialnum: "123456",
        // 发票名称
        provinceInvoiceTypeCode: "",
        // 发票代码
        invoiceCode: "",
        // 发票号码
        invoiceNo: "",
        // 开票日期
        invoiceIssueDate: "",
        // 校验码
        invoiceCheckCode: "",
        // 购方名称
        buyerName: "",
        // 购方税号
        buyerTaxId: "",
        // 地址电话
        buyerAddrTel: "",
        // 开户行及账号
        buyerFinancialAccount: "",
        // 密码区
        codePassWord: "",
        // 金额
        amount: "",
        // 税额
        taxAmount: "",
        // 价税合计中文
        jiashuihejizhongwen: "",
        // 价税合计
        jiashuiheji: "",
        // 销方名称
        sellerName: "",
        // 销方税号
        sellerTaxId: "",
        // 销方地址电话
        sellerAddrTel: "",
        // 销方开户行及账号
        sellerFinancialAccount: "",
        // 备注
        note: "",
        // 收款人
        payee: "",
        // 复核人
        checker: "",
        // 开票人
        invoiceClerk: "",
        // 销方
        sellgaizhang: "",
      };

      this.billDetailValueArr = [
        // 商品信息
        {
          itemName: "",
          specification: "",
          measurementDimension: "",
          quantity: "",
          price: "",
          amount: "",
          taxScheme: "",
          taxAmount: "",
        },
      ];
    },
    // 登录表单重置
    loginDpptFormReset() {
      this.loginDpptForm = {
        deptNo: undefined,
        deptName: undefined,
        nsrsbh: undefined,
        username: undefined,
        password: undefined,
        sms: undefined,
      };
      this.resetForm("loginDpptForm");
    },
    faceAuthFormReset() {
      this.faceAuthForm = {
        deptNo: undefined,
        deptName: undefined,
        nsrsbh: undefined,
        username: undefined,
        rzid: undefined,
        ewm: undefined,
        ewmly: undefined,
        ewmBase64: undefined,
        rzresult: undefined,
      };
      this.resetForm("faceAuthForm");
    },
    /** 搜索按钮操作 */
    handleQuery() {
      this.queryParams.pageNum = 1;
      this.getList();
    },
    /** 重置按钮操作 */
    resetQuery() {
      this.daterangeApplyDate = [];
      this.daterangeBillDate = [];
      this.resetForm("queryForm");
      this.handleQuery();
      this.$refs.tables.sort(this.defaultSort.prop, this.defaultSort.order);
    },
    /** 排序触发事件 */
    handleSortChange(column, prop, order) {
      this.queryParams.orderByColumn = column.prop;
      this.queryParams.isAsc = column.order;
      this.getList();
    },
    // 多选框选中数据
    handleSelectionChange(selection) {
      this.ids = selection.map((item) => item.billId);
      this.single = selection.length !== 1;
      this.multiple = !selection.length;
    },
    /** 红冲开票按钮操作 */
    handleRedInvoiceAgree(row) {
      const billId = row.billId || this.ids[0];
      let data = {
        uuid: row.uuid,
        // yhjslx:"0",
        xsfnsrsbh: row.xsfnsrsbh,
        xsfmc: row.xsfmc,
        gmfnsrsbh: row.gmfnsrsbh,
        gmfmc: row.gmfmc,
        lrfsf: "0",
        pageNumber: "1",
        pageSize: "1",
        uuid: row.uuid,
      };
      this.loading = true;
      getVerifySheet(data).then((res) => {
        console.log(res.data.hzqrxxList,"ews*************");
        let xxbztDm = res.data.hzqrxxList.list[0].hzqrxxztDm;
        if (xxbztDm == "01" || xxbztDm == "04") {
          this.loading = false;
          this.continueWithRedInvoice(billId);
        } else if (xxbztDm == "02") {
          this.loading = false;
          return this.$modal.msgError("待客户确认");
        } else if (xxbztDm == "03") {
          this.$confirm(
            `是否同意数电红票编号为 "${billId}" 的数据项的红冲申请单并开票？`,
            "同意申请并开票",
            {
              confirmButtonText: "同意",
              cancelButtonText: "不同意",
              type: "warning",
            }
          )
            .then(() => {
              //同意申请
              let data = {
                xsfnsrsbh: row.xsfnsrsbh,
                uuid: row.uuid,
                hzqrdbh: row.xxbbh,
                qrlx: "Y",
              };
              redFlushVerify(data)
                .then((res) => {
                  //开票
                  redInvoiceAgreeBillInfo(billId)
                    .then((res) => {
                      this.getList();
                      this.$modal.msgSuccess("开票成功！");
                    })
                    .finally(() => {
                      this.loading = false;
                    });
                })
                .catch(() => {
                  this.$modal.msgError("开票失败！");
                });
            })
            .catch(() => {
              // this.$modal.msgError("开票失败！")
              return;
            });
        }else{
          this.$modal.msgError("发票状态作废，请撤销后重新申请！");
        }
      });

    },

    continueWithRedInvoice(billId) {
      this.$modal
        .confirm(`是否确认红冲开票数电红票编号为 "${billId}" 的数据项？`)
        .then(() => {
          this.loading = true;
          redInvoiceAgreeBillInfo(billId)
            .then((response) => {
              //code=200
              this.loading = false;
              var code = response.code;
              var msg = response.msg;
              if (code == 200) {
                if ("请您获取验证码重新登录" == msg) {
                  this.$modal.msgError(msg);
                  this.$confirm("登录已过期，是否前往登录？", msg).then(() => {
                    this.cancel();
                    this.handleLoginDppt(response.data);
                  });
                } else if ("请您进行扫码人脸认证后开票" == msg) {
                  this.$modal.msgError(msg);
                  this.cancel();
                  this.handleGetFaceImg(response.data);
                } else {
                  this.getList();
                  this.$modal.msgSuccess("红冲开票成功!");
                }
              }
            })
            .catch(() => {
              //code=500
              this.$modal.msgError("红冲开票失败，请稍后再试。");
            })
            .finally(() => {
              this.loading = false;
            });
        })
        .catch(() => {});
    },
    /** 红冲撤回按钮操作 */
    handleRedInvoiceRefuse(row) {
      const billId = row.billId || this.ids[0];
      this.$prompt(
        '是否确认红冲撤回数电红票编号为"' + billId + '"的数据项？请填写撤回原因：',
        "红冲撤回",
        {
          confirmButtonText: "确定",
          cancelButtonText: "取消",
          closeOnClickModal: false,
          inputPattern: /^.{3,50}$/,
          inputErrorMessage: "撤回原因长度必须介于 3 和  50 之间",
        }
      )
        .then(({ value }) => {
          this.loading = true;
          this.redInvoiceRefuseParams["billId"] = billId;
          this.redInvoiceRefuseParams["redInvoiceRefuseReason"] = value;
          return redInvoiceRefuseBillInfo(this.redInvoiceRefuseParams).then(
            (response) => {
              this.loading = false;
              var code = response.code;
              var msg = response.msg;
              if (code == 200) {
                if ("请您获取验证码重新登录" == msg) {
                  this.$modal.msgError(msg);
                  this.$confirm("登录已过期，是否前往登录？", msg).then(() => {
                    this.cancel();
                    this.handleLoginDppt(response.data);
                  });
                } else if ("请您进行扫码人脸认证后开票" == msg) {
                  this.$modal.msgError(msg);
                  this.cancel();
                  this.handleGetFaceImg(response.data);
                } else if ("失败" == msg) {
                  this.$modal.msgSuccess("红冲撤回失败！");
                } else {
                  this.getList();
                  this.$modal.msgSuccess("红冲撤回成功！撤回原因是：" + value);
                }
              }
            }
          );
        })
        .then(() => {
          this.loading = false;
          this.getList();
        })
        .catch(() => {})
        .finally(() => {
          this.loading = false;
        });
    },
    /** 查看按钮操作 */
    handleView(row) {
      this.loading = true;
      this.reset();
      const billId = row.billId;
      getRedInvoiceBillInfo(billId).then((response) => {
        this.loading = false;
        this.form = response.data;
        this.outputBillItemInfoList = response.data.outputBillItemInfoList;
        this.viewOpen = true;
        this.viewTitle = "查看数电红票信息";
      });
    },
    /** 票样按钮操作 */
    handleSample(row) {
      this.loading = true;
      this.billSampleReset();
      const billId = row.billId || this.ids;
      getBillSample(billId).then((response) => {
        this.loading = false;
        this.billValueObj = response.data;
        this.billDetailValueArr = response.data.vmsBillItemSampleVoList;
        this.sampleDialogOpen = true;
        this.sampleDialogTitle = "红票票样";
      });
    },
    /** 数电红票明细序号 */
    rowOutputBillItemInfoIndex({ row, rowIndex }) {
      row.index = rowIndex + 1;
    },
    /** 复选框选中数据 */
    handleOutputBillItemInfoSelectionChange(selection) {
      this.checkedOutputBillItemInfo = selection.map((item) => item.index);
    },
    /** 导出按钮操作 */
    handleExport() {
      this.download(
        "output/redBillInfo/redInvoice/export",
        {
          ...this.queryParams,
        },
        `红冲待开票的数电红票信息列表_${new Date().getTime()}.xlsx`
      );
    },
    /** 电子税局登录按钮操作 */
    handleLoginDppt(row) {
      this.loginDpptFormReset();
      this.loginDpptForm = {
        deptNo: row.deptNo,
        deptName: row.deptName,
        nsrsbh: row.nsrsbh,
        username: row.username,
        password: row.password,
        sms: "",
      };
      this.loginDpptOpen = true;
      this.loginDpptTitle = "电子税局登录";
      this.sendSmsTitle = "发送验证码";
    },
    submitLoginDpptForm() {
      this.$refs["loginDpptForm"].validate((valid) => {
        if (valid) {
          this.buttonLoading = true;
          loginDppt(this.loginDpptForm)
            .then((response) => {
              //code=200
              this.loginDpptOpen = false;
              var code = response.code;
              var msg = response.msg;
              if (code == 200) {
                this.$modal.msgSuccess(msg);
              } else {
                this.$modal.msgError(msg);
              }
            })
            .finally(() => {
              this.buttonLoading = false;
            });
        }
      });
    },
    handleSendSms() {
      this.countdown = 59;
      this.timer = setInterval(() => {
        if (this.countdown > 0) {
          this.countdown--;
        } else {
          clearInterval(this.timer);
          this.timer = null;
        }
      }, 1000);

      sendSms(this.loginDpptForm)
        .then((response) => {
          //code=200
          var code = response.code;
          var msg = response.msg;
          if (code == 200) {
            this.$modal.msgSuccess(msg);
          } else {
            this.$modal.msgError(msg);
          }
        })
        .finally(() => {});
      this.sendSmsTitle = "重发验证码";
    },
    beforeDestroy() {
      if (this.timer) {
        clearInterval(this.timer);
        this.timer = null;
      }
    },
    watch: {
      countdown: {
        handler(newVal) {
          this.countdown = newVal;
        },
      },
    },
    /** 显示获取的人脸二维码 */
    handleGetFaceImg(row) {
      this.faceAuthFormReset();
      this.faceAuthForm = {
        deptNo: row.deptNo,
        deptName: row.deptName,
        nsrsbh: row.nsrsbh,
        username: row.username,
        rzid: row.rzid,
        ewm: row.ewm,
        ewmly: row.ewmly,
        ewmBase64: row.ewmBase64,
        rzresult: "",
      };

      this.$modal.msgSuccess("请扫码人脸认证！");
      this.faceAuthOpen = true;
      this.faceAuthTitle = "扫码人脸认证";
    },
    handleGetFaceState() {
      this.faceStateParams.nsrsbh = this.faceAuthForm.nsrsbh;
      this.faceStateParams.username = this.faceAuthForm.username;
      this.faceStateParams.rzid = this.faceAuthForm.rzid;

      this.buttonLoading = true;
      getFaceState(this.faceStateParams)
        .then((response) => {
          //code=200
          this.buttonLoading = false;
          var code = response.code;
          var msg = response.msg;
          if (code == 200) {
            if ("请您获取验证码重新登录" == msg) {
              this.$modal.msgError(msg);
              this.$alert("登录已过期，请重新登录！", msg).then(() => {
                this.cancel();
              });
            } else {
              var slzt = response.data.slzt;
              var rzresult = "";
              if ("1" == slzt) {
                rzresult = "未认证、认证失败或认证过期，请重新扫码人脸认证！";
                this.$modal.msgError(rzresult);
              } else if ("2" == slzt) {
                rzresult = "已认证，请前往开票！";
                this.$modal.msgSuccess(rzresult);
                this.$alert(
                  "用户名(" +
                    this.faceStateParams.username +
                    ")的纳税人识别号(" +
                    this.faceStateParams.nsrsbh +
                    ")已进行扫码人脸认证！",
                  rzresult
                ).then(() => {
                  this.cancel();
                });
              } else {
                //3二维码过期
                rzresult = "二维码过期，自动刷新二维码，请重新扫码人脸认证！";
                this.$modal.msgError(rzresult);
                this.handleRefresh();
              }
              this.faceAuthForm.rzresult = rzresult;
            }
          }
        })
        .catch(() => {
          //code=500
        })
        .finally(() => {
          this.buttonLoading = false;
        });
    },
    handleRefresh() {
      this.loading = true;
      getFaceImg(this.faceAuthForm)
        .then((response) => {
          //code=200
          this.loading = false;
          var code = response.code;
          var msg = response.msg;
          if (code == 200) {
            if ("请您获取验证码重新登录" == msg) {
              this.$modal.msgError(msg);
              this.$alert("登录已过期，请重新登录！", msg).then(() => {
                this.cancel();
              });
            } else {
              this.$modal.msgSuccess("二维码刷新成功，请重新扫码人脸认证！");
              this.faceAuthForm.rzid = response.data.rzid;
              this.faceAuthForm.ewm = response.data.ewm;
              this.faceAuthForm.ewmly = response.data.ewmly;
              this.faceAuthForm.ewmBase64 = response.data.ewmBase64;
            }
          }
        })
        .catch(() => {
          //code=500
        })
        .finally(() => {
          this.loading = false;
        });
    },
    //判断字段是否超出表头宽度
    isTextTooLong({ realWidth, width }, name) {
      if (realWidth) {
        return realWidth < this.getTextWidth(name);
      } else {
        return width < this.getTextWidth(name);
      }
    },
    //获取单元格字段宽度
    getTextWidth(str) {
      var width = 0;
      var html = document.createElement("span");
      html.innerText = str;
      html.className = "getTextWidth";
      document.querySelector("body").appendChild(html);
      width = document.querySelector(".getTextWidth").offsetWidth;
      if (isIE() || isIE11()) {
        document.querySelector(".getTextWidth").removeNode(this);
      } else {
        document.querySelector(".getTextWidth").remove();
      }
      function isIE() {
        if (!!window.ActiveXObject || "ActiveXObject" in window) {
          return true;
        } else {
          return false;
        }
      }
      function isIE11() {
        if (/Trident\/7\./.test(navigator.userAgent)) {
          return true;
        } else {
          return false;
        }
      }
      return width;
    },
  },
};
</script>

<style scoped>
.redTextOver {
  display: inline-block;
  width: 100%;
  overflow: hidden;
  white-space: nowrap;
  text-overflow: ellipsis;
  line-height: 1;
  vertical-align: middle;
  color: red;
}

.textOver {
  display: inline-block;
  width: 100%;
  overflow: hidden;
  white-space: nowrap;
  text-overflow: ellipsis;
  line-height: 1;
  vertical-align: middle;
}
</style>
