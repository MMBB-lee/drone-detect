<template>
  <div class="content-box">
    <div class="search-box">
      <el-form :inline="true" :model="searchForm">
        <el-form-item label="裂缝ID">
            <el-input v-model="searchForm.crack_id" type="number" placeholder="输入裂缝ID" style="width: 140px" />
        </el-form-item>
        <el-form-item label="审核状态">
            <el-select v-model="searchForm.reviewed" placeholder="全部" style="width: 120px" clearable>
                <el-option label="已审核" :value="true" />
                <el-option label="未审核" :value="false" />
            </el-select>
        </el-form-item>
        <el-form-item>
            <el-button type="primary" @click="fetchData(1)"><el-icon><Search /></el-icon> 查询</el-button>
            <el-button @click="resetSearch"><el-icon><Refresh /></el-icon> 重置</el-button>
        </el-form-item>
      </el-form>
    </div>

    <el-table :data="tableData" border stripe style="width: 100%" v-loading="loading">
       <el-table-column prop="id" label="报告ID" width="80" align="center" />
       <el-table-column prop="crack_id" label="裂缝ID" width="80" align="center" />
       <el-table-column prop="priority" label="优先级" width="100" align="center">
           <template #default="{row}"><el-tag :type="row.priority==='high'?'danger':(row.priority==='medium'?'warning':'success')">{{getPriorityLabel(row.priority)}}</el-tag></template>
       </el-table-column>
       <el-table-column prop="report_content" label="报告内容" min-width="300">
           <template #default="{row}">{{row.report_content.slice(0, 100)}}...</template>
       </el-table-column>
       <el-table-column prop="generated_at" label="生成时间" width="160" />
       <el-table-column prop="reviewed" label="审核状态" width="100" align="center">
           <template #default="{row}"><el-tag :type="row.reviewed?'success':'warning'">{{row.reviewed?'已审核':'未审核'}}</el-tag></template>
       </el-table-column>
       <el-table-column label="操作" width="200" fixed="right" align="center">
           <template #default="{row}">
               <el-button size="small" type="primary" link @click="handleView(row)">查看详情</el-button>
               <el-button v-if="!row.reviewed" size="small" type="success" link @click="handleReview(row.id)">审核通过</el-button>
           </template>
       </el-table-column>
    </el-table>
    
    <el-pagination class="pagination-box" background layout="total, prev, pager, next" :total="total" :page-size="pageSize" @current-change="fetchData"/>

    <el-dialog v-model="detailVisible" title="养护报告详情" width="700px">
        <div class="report-content">
            <el-form :model="detailForm" label-width="100px" disabled>
                <el-form-item label="报告ID">{{detailForm.id}}</el-form-item>
                <el-form-item label="裂缝ID">{{detailForm.crack_id}}</el-form-item>
                <el-form-item label="优先级"><el-tag :type="detailForm.priority==='high'?'danger':(detailForm.priority==='medium'?'warning':'success')">{{getPriorityLabel(detailForm.priority)}}</el-tag></el-form-item>
                <el-form-item label="生成时间">{{detailForm.generated_at}}</el-form-item>
                <el-form-item label="审核状态">{{detailForm.reviewed?'已审核':'未审核'}}</el-form-item>
                <el-form-item label="报告内容">
                    <div class="report-text">{{detailForm.report_content}}</div>
                </el-form-item>
            </el-form>
        </div>
        <template #footer>
            <el-button @click="detailVisible = false">关闭</el-button>
        </template>
    </el-dialog>
  </div>
</template>

<script setup>
import { ref, reactive, onMounted } from 'vue'
import { ElMessage } from 'element-plus'
import { Search, Refresh } from '@element-plus/icons-vue'
import request from '@/utils/request'
const loading = ref(false)
const tableData = ref([])
const total = ref(0)
const pageSize = ref(10)
const currentPage = ref(1)
const searchForm = reactive({ crack_id: '', reviewed: '' })
const detailVisible = ref(false)
const detailForm = reactive({
    id: '',
    crack_id: '',
    report_content: '',
    priority: '',
    generated_at: '',
    reviewed: false
})

const getPriorityLabel = (priority) => {
    const map = { 'high': '高', 'medium': '中', 'low': '低' }
    return map[priority] || priority
}

const fetchData = async (page) => {
    if(page) currentPage.value = page
    loading.value = true
    try {
        const params = {}
        if (searchForm.crack_id) params.crack_id = searchForm.crack_id
        if (searchForm.reviewed !== '') params.reviewed = searchForm.reviewed
        params.skip = (currentPage.value - 1) * pageSize.value
        params.limit = pageSize.value
        
        const res = await request.get('/reports', { params })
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
    searchForm.crack_id = ''
    searchForm.reviewed = ''
    fetchData(1) 
}

const handleView = async (row) => {
    try {
        const res = await request.get(`/reports/${row.id}`)
        detailForm.id = res.id
        detailForm.crack_id = res.crack_id
        detailForm.report_content = res.report_content
        detailForm.priority = res.priority
        detailForm.generated_at = res.generated_at
        detailForm.reviewed = res.reviewed
        detailVisible.value = true
    } catch (e) {
        console.error('获取报告失败:', e)
        ElMessage.error('获取报告失败')
    }
}

const handleReview = async (reportId) => {
    try {
        const res = await request.put(`/reports/${reportId}/review`)
        if (res.message === '养护报告已审核') {
            ElMessage.success('审核成功')
            fetchData(currentPage.value)
        } else {
            ElMessage.error('审核失败')
        }
    } catch (e) {
        console.error('审核失败:', e)
        ElMessage.error('审核失败')
    }
}

onMounted(() => fetchData(1))
</script>

<style scoped>
.content-box { background: #fff; padding: 24px; border-radius: 8px; }
.search-box { margin-bottom: 20px; border-bottom: 1px solid #eee; padding-bottom: 15px; }
.pagination-box { margin-top: 20px; display:flex; justify-content: flex-end; }
.report-content { max-height: 500px; overflow-y: auto; }
.report-text { white-space: pre-wrap; word-break: break-all; line-height: 1.8; }
</style>