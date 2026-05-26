<template>
  <div class="content-box">
    <!-- 1. 筛选栏 -->
    <div class="search-box">
      <el-form :inline="true" :model="searchForm">
        <el-form-item label="严重程度">
            <el-select v-model="searchForm.severity" placeholder="全部" style="width: 140px" clearable>
                <el-option label="轻微" value="minor" /><el-option label="中等" value="moderate" /><el-option label="严重" value="severe" />
            </el-select>
        </el-form-item>
        <el-form-item label="状态">
            <el-select v-model="searchForm.status" placeholder="全部" style="width: 120px" clearable>
                <el-option label="待处理" value="pending" /><el-option label="已处理" value="processed" /><el-option label="已修复" value="fixed" />
            </el-select>
        </el-form-item>
        <el-form-item>
            <el-button type="primary" @click="fetchData(1)"><el-icon><Search /></el-icon> 查询</el-button>
            <el-button @click="resetSearch"><el-icon><Refresh /></el-icon> 重置</el-button>
        </el-form-item>
      </el-form>
    </div>

    <!-- 2. 工具栏 -->
    <div class="tool-box">
      <el-button type="primary" @click="openAddDialog"><el-icon style="margin-right:5px"><Plus /></el-icon> 添加裂缝</el-button>
      <el-button type="success" @click="generateReportBatch"><el-icon style="margin-right:5px"><Document /></el-icon> 生成养护报告</el-button>
    </div>

    <!-- 3. 表格 -->
    <el-table :data="tableData" border stripe style="width: 100%" v-loading="loading">
       <el-table-column prop="id" label="ID" width="60" align="center" />
       <el-table-column label="裂缝图像" width="140" align="center">
           <template #default="scope"><el-image style="width: 100px; height: 60px" :src="scope.row.image_path" fit="cover" /></template>
       </el-table-column>
       <el-table-column prop="severity" label="严重程度" width="120" align="center">
           <template #default="{row}"><el-tag :type="row.severity==='severe'?'danger':(row.severity==='moderate'?'warning':'success')">{{getSeverityLabel(row.severity)}}</el-tag></template>
       </el-table-column>
       <el-table-column prop="latitude" label="纬度" width="120" />
       <el-table-column prop="longitude" label="经度" width="120" />
       <el-table-column prop="length" label="长度(米)" width="120" />
       <el-table-column prop="width" label="宽度(mm)" width="120" />
       <el-table-column prop="area" label="面积(㎡)" width="120" />
       <el-table-column prop="confidence" label="置信度" width="100" />
       <el-table-column prop="status" label="状态" width="100" align="center">
           <template #default="{row}"><el-tag :type="row.status==='pending'?'warning':(row.status==='processed'?'primary':'success')">{{getStatusLabel(row.status)}}</el-tag></template>
       </el-table-column>
       <el-table-column prop="detected_at" label="检测时间" width="160" />
       <el-table-column label="操作" width="220" fixed="right" align="center">
           <template #default="{row}">
               <el-button size="small" type="primary" link @click="handleView(row)">详情</el-button>
               <el-button size="small" type="success" link @click="handleGenerateReport(row.id)">生成报告</el-button>
               <el-button size="small" type="warning" link @click="handleEdit(row)">编辑</el-button>
               <el-button size="small" type="danger" link @click="handleDelete(row.id)">删除</el-button>
           </template>
       </el-table-column>
    </el-table>
    
    <!-- 分页 -->
    <el-pagination class="pagination-box" background layout="total, prev, pager, next" :total="total" :page-size="pageSize" @current-change="fetchData"/>

    <!-- 添加弹窗 -->
    <el-dialog v-model="dialogVisible" title="添加裂缝检测" width="500px">
    <el-form :model="addForm" label-width="100px">
        <el-form-item label="图像路径">
            <el-input v-model="addForm.image_path" placeholder="请输入图像路径"/>
        </el-form-item>
        <el-form-item label="纬度">
            <el-input v-model="addForm.latitude" type="number" step="0.000001" placeholder="请输入纬度"/>
        </el-form-item>
        <el-form-item label="经度">
            <el-input v-model="addForm.longitude" type="number" step="0.000001" placeholder="请输入经度"/>
        </el-form-item>
        <el-form-item label="严重程度">
            <el-select v-model="addForm.severity" placeholder="请选择">
                <el-option label="轻微" value="minor"/>
                <el-option label="中等" value="moderate"/>
                <el-option label="严重" value="severe"/>
            </el-select>
        </el-form-item>
        <el-form-item label="长度(米)">
            <el-input v-model="addForm.length" type="number" step="0.01" placeholder="请输入长度"/>
        </el-form-item>
        <el-form-item label="宽度(毫米)">
            <el-input v-model="addForm.width" type="number" step="0.1" placeholder="请输入宽度"/>
        </el-form-item>
        <el-form-item label="置信度">
            <el-input v-model="addForm.confidence" type="number" step="1" placeholder="请输入置信度"/>
        </el-form-item>
    </el-form>
    <template #footer>
        <el-button @click="dialogVisible = false">取消</el-button>
        <el-button type="primary" @click="submitAdd">提交</el-button>
    </template>
</el-dialog>

<!-- 详情弹窗 -->
<el-dialog v-model="detailVisible" title="裂缝详情" width="600px">
    <el-form :model="detailForm" label-width="120px" disabled>
        <el-form-item label="ID">{{detailForm.id}}</el-form-item>
        <el-form-item label="图像">
            <el-image v-if="detailForm.image_path" style="width: 200px; height: 120px" :src="detailForm.image_path" fit="cover" />
            <span v-else>无图像</span>
        </el-form-item>
        <el-form-item label="严重程度"><el-tag :type="detailForm.severity==='severe'?'danger':(detailForm.severity==='moderate'?'warning':'success')">{{getSeverityLabel(detailForm.severity)}}</el-tag></el-form-item>
        <el-form-item label="坐标">{{detailForm.latitude}}, {{detailForm.longitude}}</el-form-item>
        <el-form-item label="长度">{{detailForm.length}} 米</el-form-item>
        <el-form-item label="宽度">{{detailForm.width}} 毫米</el-form-item>
        <el-form-item label="面积">{{detailForm.area}} 平方米</el-form-item>
        <el-form-item label="置信度">{{detailForm.confidence}}%</el-form-item>
        <el-form-item label="状态">{{getStatusLabel(detailForm.status)}}</el-form-item>
        <el-form-item label="检测时间">{{detailForm.detected_at}}</el-form-item>
        <el-form-item label="备注">{{detailForm.notes || '无'}}</el-form-item>
    </el-form>
    <template #footer>
        <el-button @click="detailVisible = false">关闭</el-button>
    </template>
</el-dialog>
  </div>
</template>

<script setup>
import { ref, reactive, onMounted } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import { Search, Refresh, Plus, Document } from '@element-plus/icons-vue'
import request from '@/utils/request'
const loading = ref(false)
const tableData = ref([])
const total = ref(0)
const pageSize = ref(10)
const currentPage = ref(1)
const searchForm = reactive({ severity: '', status: '' })
const dialogVisible = ref(false)
const detailVisible = ref(false)
const addForm = reactive({ 
    image_path: '',
    latitude: '',
    longitude: '',
    severity: '',
    length: '',
    width: '',
    confidence: ''
})
const detailForm = reactive({
    id: '',
    image_path: '',
    latitude: '',
    longitude: '',
    severity: '',
    length: '',
    width: '',
    area: '',
    confidence: '',
    status: '',
    detected_at: '',
    notes: ''
})

const getSeverityLabel = (severity) => {
    const map = { 'minor': '轻微', 'moderate': '中等', 'severe': '严重' }
    return map[severity] || severity
}

const getStatusLabel = (status) => {
    const map = { 'pending': '待处理', 'processed': '已处理', 'fixed': '已修复' }
    return map[status] || status
}

const fetchData = async (page) => {
    if(page) currentPage.value = page
    loading.value = true
    try {
        const params = {}
        if (searchForm.severity) params.severity = searchForm.severity
        if (searchForm.status) params.status = searchForm.status
        params.skip = (currentPage.value - 1) * pageSize.value
        params.limit = pageSize.value
        
        const res = await request.get('/cracks', { params })
        tableData.value = res || []
        total.value = res.length
    } catch(e) { 
        console.error('API 错误:', e)
        tableData.value = []
        total.value = 0
        ElMessage.error('网络错误，请检查后端服务')
    } finally {
        loading.value = false
    }
}

const resetSearch = () => { 
    searchForm.severity = ''
    searchForm.status = ''
    fetchData(1) 
}

const openAddDialog = () => {
    addForm.image_path = ''
    addForm.latitude = ''
    addForm.longitude = ''
    addForm.severity = ''
    addForm.length = ''
    addForm.width = ''
    addForm.confidence = ''
    dialogVisible.value = true
}

const submitAdd = async () => {
    if (!addForm.image_path || !addForm.latitude || !addForm.longitude || !addForm.severity) {
        ElMessage.warning('请填写必填项（图像路径、坐标、严重程度）')
        return
    }
    
    try {
        const res = await request.post('/cracks', {
            image_path: addForm.image_path,
            latitude: parseFloat(addForm.latitude),
            longitude: parseFloat(addForm.longitude),
            severity: addForm.severity,
            length: addForm.length ? parseFloat(addForm.length) : null,
            width: addForm.width ? parseFloat(addForm.width) : null,
            confidence: addForm.confidence ? parseFloat(addForm.confidence) : 0
        })
        if (res.id) {
            ElMessage.success('添加成功')
            dialogVisible.value = false
            addForm.image_path = ''
            addForm.latitude = ''
            addForm.longitude = ''
            addForm.severity = ''
            addForm.length = ''
            addForm.width = ''
            addForm.confidence = ''
            fetchData(1)
        } else {
            ElMessage.error(res.data.msg || '上报失败')
        }
    } catch (e) {
        console.error('上报失败:', e)
        ElMessage.error('上报失败，请检查网络')
    }
}

// const handleDelete = (id) => ElMessage.warning('点击删除 '+id)
const handleDelete = async (id) => {
    try {
        await ElMessageBox.confirm('确认删除该记录吗？', '提示', { type: 'warning' })
        const res = await request.delete(`/cracks/${id}`)
        if (res.message === '裂缝检测记录删除成功') {
            ElMessage.success('删除成功')
            fetchData(currentPage.value)
        } else {
            ElMessage.error(res.message || '删除失败')
        }
    } catch (e) {
        if (e !== 'cancel') {
            console.error('删除失败:', e)
            ElMessage.error('删除失败')
        }
    }
}

const handleEdit = async (row) => {
    try {
        const res = await request.put(`/cracks/${row.id}`, {
            status: 'processed'
        })
        if (res.message === '裂缝检测记录更新成功') {
            ElMessage.success('已标记为处理中')
            fetchData(currentPage.value)
        } else {
            ElMessage.error('更新失败')
        }
    } catch (e) {
        console.error('更新失败:', e)
        ElMessage.error('更新失败')
    }
}

const handleView = (row) => {
    detailForm.id = row.id
    detailForm.image_path = row.image_path
    detailForm.latitude = row.latitude
    detailForm.longitude = row.longitude
    detailForm.severity = row.severity
    detailForm.length = row.length
    detailForm.width = row.width
    detailForm.area = row.area
    detailForm.confidence = row.confidence
    detailForm.status = row.status
    detailForm.detected_at = row.detected_at
    detailForm.notes = row.notes
    detailVisible.value = true
}

const handleGenerateReport = async (crackId) => {
    loading.value = true
    try {
        const res = await request.post(`/reports/generate/${crackId}`)
        if (res.id) {
            ElMessage.success('养护报告已生成')
        } else {
            ElMessage.error('生成报告失败')
        }
    } catch (e) {
        console.error('生成报告失败:', e)
        ElMessage.error('生成报告失败，请检查后端服务')
    } finally {
        loading.value = false
    }
}

const generateReportBatch = () => {
    ElMessage.info('批量生成报告功能开发中')
}

onMounted(() => fetchData(1))
</script>

<style scoped>
.content-box { background: #fff; padding: 24px; border-radius: 8px; }
.search-box { margin-bottom: 20px; border-bottom: 1px solid #eee; padding-bottom: 15px; }
.pagination-box { margin-top: 20px; display:flex; justify-content: flex-end; }
</style>