<template>
  <div class="content-box">
    <div class="search-box">
      <el-form :inline="true" :model="searchForm">
        <el-form-item label="分类">
            <el-select v-model="searchForm.category" placeholder="全部" style="width: 140px" clearable>
                <el-option label="通用" value="general" />
                <el-option label="养护" value="maintenance" />
            </el-select>
        </el-form-item>
        <el-form-item>
            <el-button type="primary" @click="fetchData(1)"><el-icon><Search /></el-icon> 查询</el-button>
            <el-button @click="resetSearch"><el-icon><Refresh /></el-icon> 重置</el-button>
        </el-form-item>
      </el-form>
    </div>

    <div class="tool-box">
      <el-button type="primary" @click="openAddDialog"><el-icon style="margin-right:5px"><Plus /></el-icon> 添加知识</el-button>
    </div>

    <el-table :data="tableData" border stripe style="width: 100%" v-loading="loading">
       <el-table-column prop="id" label="ID" width="60" align="center" />
       <el-table-column prop="title" label="标题" min-width="200" />
       <el-table-column prop="category" label="分类" width="100" align="center">
           <template #default="{row}"><el-tag type="info">{{getCategoryLabel(row.category)}}</el-tag></template>
       </el-table-column>
       <el-table-column prop="content" label="内容" min-width="300">
           <template #default="{row}">{{row.content.slice(0, 80)}}...</template>
       </el-table-column>
       <el-table-column prop="created_at" label="创建时间" width="160" />
       <el-table-column label="操作" width="180" fixed="right" align="center">
           <template #default="{row}">
               <el-button size="small" type="primary" link @click="handleView(row)">查看</el-button>
               <el-button size="small" type="warning" link @click="handleEdit(row)">编辑</el-button>
               <el-button size="small" type="danger" link @click="handleDelete(row.id)">删除</el-button>
           </template>
       </el-table-column>
    </el-table>
    
    <el-pagination class="pagination-box" background layout="total, prev, pager, next" :total="total" :page-size="pageSize" @current-change="fetchData"/>

    <el-dialog v-model="dialogVisible" title="添加知识" width="600px">
    <el-tabs v-model="addMode" class="add-tabs">
      <el-tab-pane label="手动输入" name="manual">
        <el-form :model="addForm" label-width="80px">
            <el-form-item label="标题">
                <el-input v-model="addForm.title" placeholder="请输入标题" />
            </el-form-item>
            <el-form-item label="分类">
                <el-select v-model="addForm.category" placeholder="请选择">
                    <el-option label="通用" value="general" />
                    <el-option label="养护" value="maintenance" />
                </el-select>
            </el-form-item>
            <el-form-item label="内容">
                <el-textarea v-model="addForm.content" :rows="6" placeholder="请输入知识内容" />
            </el-form-item>
            <el-form-item label="来源">
                <el-input v-model="addForm.source" placeholder="可选，知识来源" />
            </el-form-item>
        </el-form>
        <div style="text-align:right">
            <el-button @click="dialogVisible = false">取消</el-button>
            <el-button type="primary" @click="submitForm">提交</el-button>
        </div>
      </el-tab-pane>

      <el-tab-pane label="上传文件" name="file">
        <el-form label-width="80px">
            <el-form-item label="分类">
                <el-select v-model="addForm.category" placeholder="请选择">
                    <el-option label="通用" value="general" />
                    <el-option label="养护" value="maintenance" />
                </el-select>
            </el-form-item>
            <el-form-item label="选择文件">
                <el-upload
                    ref="uploadRef"
                    :auto-upload="false"
                    :limit="1"
                    :on-change="handleFileChange"
                    :on-remove="handleFileRemove"
                    accept=".txt"
                    drag
                >
                    <el-icon class="el-icon--upload"><UploadFilled /></el-icon>
                    <div class="el-upload__text">将 .txt 文件拖到此处，或<em>点击上传</em></div>
                </el-upload>
            </el-form-item>
        </el-form>
        <div style="text-align:right">
            <el-button @click="dialogVisible = false">取消</el-button>
            <el-button type="primary" @click="uploadFile" :loading="uploading">
                <el-icon><Upload /></el-icon> 上传并AI总结
            </el-button>
        </div>
      </el-tab-pane>

      <el-tab-pane label="导入链接" name="url">
        <el-form label-width="80px">
            <el-form-item label="分类">
                <el-select v-model="addForm.category" placeholder="请选择">
                    <el-option label="通用" value="general" />
                    <el-option label="养护" value="maintenance" />
                </el-select>
            </el-form-item>
            <el-form-item label="网页链接">
                <el-input v-model="urlInput" placeholder="请输入道路养护相关网页URL" />
            </el-form-item>
        </el-form>
        <div style="text-align:right">
            <el-button @click="dialogVisible = false">取消</el-button>
            <el-button type="primary" @click="importUrl" :loading="importing">
                <el-icon><Link /></el-icon> 导入并AI总结
            </el-button>
        </div>
      </el-tab-pane>
    </el-tabs>
</el-dialog>

<el-dialog v-model="detailVisible" title="知识详情" width="600px">
    <el-form :model="detailForm" label-width="100px" disabled>
        <el-form-item label="ID">{{detailForm.id}}</el-form-item>
        <el-form-item label="标题">{{detailForm.title}}</el-form-item>
        <el-form-item label="分类">{{getCategoryLabel(detailForm.category)}}</el-form-item>
        <el-form-item label="来源">{{detailForm.source || '无'}}</el-form-item>
        <el-form-item label="内容">
            <div class="detail-content">{{detailForm.content}}</div>
        </el-form-item>
        <el-form-item label="创建时间">{{detailForm.created_at}}</el-form-item>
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
import { Search, Refresh, Plus, Upload, Link, UploadFilled } from '@element-plus/icons-vue'
import request from '@/utils/request'

const loading = ref(false)
const tableData = ref([])
const total = ref(0)
const pageSize = ref(10)
const currentPage = ref(1)
const searchForm = reactive({ category: '' })
const dialogVisible = ref(false)
const detailVisible = ref(false)
const addMode = ref('manual')
const urlInput = ref('')
const uploading = ref(false)
const importing = ref(false)
const selectedFile = ref(null)
const uploadRef = ref(null)

const addForm = reactive({
    title: '',
    category: 'general',
    content: '',
    source: ''
})
const detailForm = reactive({
    id: '',
    title: '',
    category: '',
    content: '',
    source: '',
    created_at: ''
})

const getCategoryLabel = (category) => {
    const map = { 'general': '通用', 'maintenance': '养护' }
    return map[category] || category
}

const fetchData = async (page) => {
    if(page) currentPage.value = page
    loading.value = true
    try {
        const params = {}
        if (searchForm.category) params.category = searchForm.category
        params.skip = (currentPage.value - 1) * pageSize.value
        params.limit = pageSize.value
        
        const res = await request.get('/knowledge', { params })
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
    searchForm.category = ''
    fetchData(1) 
}

const openAddDialog = () => {
    addMode.value = 'manual'
    addForm.title = ''
    addForm.category = 'general'
    addForm.content = ''
    addForm.source = ''
    urlInput.value = ''
    selectedFile.value = null
    if (uploadRef.value) uploadRef.value.clearFiles()
    dialogVisible.value = true
}

const handleFileChange = (file) => {
    selectedFile.value = file.raw
}

const handleFileRemove = () => {
    selectedFile.value = null
}

const handleEdit = (row) => {
    addMode.value = 'manual'
    addForm.title = row.title
    addForm.category = row.category
    addForm.content = row.content
    addForm.source = row.source || ''
    urlInput.value = ''
    selectedFile.value = null
    if (uploadRef.value) uploadRef.value.clearFiles()
    dialogVisible.value = true
}

const submitForm = async () => {
    if (!addForm.title || !addForm.content) {
        ElMessage.warning('请填写标题和内容')
        return
    }
    
    try {
        const res = await request.post('/knowledge', {
            title: addForm.title,
            content: addForm.content,
            category: addForm.category,
            source: addForm.source
        })
        
        if (res.id) {
            ElMessage.success('添加成功')
        } else {
            ElMessage.error('添加失败')
            return
        }
        
        dialogVisible.value = false
        fetchData(1)
    } catch (e) {
        console.error('操作失败:', e)
        ElMessage.error('操作失败')
    }
}

const uploadFile = async () => {
    if (!selectedFile.value) {
        ElMessage.warning('请先选择 .txt 文件')
        return
    }
    uploading.value = true
    try {
        const formData = new FormData()
        formData.append('file', selectedFile.value)
        formData.append('category', addForm.category)
        const res = await request.post('/knowledge/upload-file', formData, {
            headers: { 'Content-Type': 'multipart/form-data' }
        })
        if (res.id) {
            ElMessage.success('文件已导入并AI总结完成')
            dialogVisible.value = false
            fetchData(1)
        } else {
            ElMessage.error('导入失败')
        }
    } catch (e) {
        console.error('上传失败:', e)
        ElMessage.error('上传失败')
    } finally {
        uploading.value = false
    }
}

const importUrl = async () => {
    if (!urlInput.value.trim()) {
        ElMessage.warning('请输入网页链接')
        return
    }
    importing.value = true
    try {
        const res = await request.post('/knowledge/import-url', {
            url: urlInput.value,
            category: addForm.category
        })
        if (res.id) {
            ElMessage.success('链接内容已导入并AI总结完成')
            dialogVisible.value = false
            fetchData(1)
        } else {
            ElMessage.error('导入失败')
        }
    } catch (e) {
        console.error('导入失败:', e)
        ElMessage.error('导入失败，请检查链接是否可访问')
    } finally {
        importing.value = false
    }
}

const handleView = (row) => {
    detailForm.id = row.id
    detailForm.title = row.title
    detailForm.category = row.category
    detailForm.content = row.content
    detailForm.source = row.source
    detailForm.created_at = row.created_at
    detailVisible.value = true
}

const handleDelete = async (id) => {
    try {
        await ElMessageBox.confirm('确认删除该知识吗？', '提示', { type: 'warning' })
        const res = await request.delete(`/knowledge/${id}`)
        if (res.message === '知识库条目删除成功') {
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

onMounted(() => fetchData(1))
</script>

<style scoped>
.content-box { background: #fff; padding: 24px; border-radius: 8px; }
.search-box { margin-bottom: 15px; border-bottom: 1px solid #eee; padding-bottom: 15px; }
.tool-box { margin-bottom: 15px; }
.pagination-box { margin-top: 20px; display:flex; justify-content: flex-end; }
.detail-content { white-space: pre-wrap; word-break: break-all; line-height: 1.8; }
.add-tabs { min-height: 280px; }
</style>