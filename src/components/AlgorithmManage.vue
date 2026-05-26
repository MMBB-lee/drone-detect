<template>
  <div class="algo-dashboard">
    
    <el-row :gutter="20" class="resource-bar">
        <el-col :span="6">
            <div class="res-card">
                <div class="res-icon bg-blue"><el-icon><Cpu /></el-icon></div>
                <div>
                    <div class="res-val">{{ uploadedAlgos.length }}</div>
                    <div class="res-lbl">已部署模型</div>
                </div>
            </div>
        </el-col>
        <el-col :span="6">
            <div class="res-card">
                <div class="res-icon bg-green"><el-icon><VideoCameraFilled /></el-icon></div>
                <div>
                    <div class="res-val">{{ activeCount }}</div>
                    <div class="res-lbl">运行中模型</div>
                </div>
            </div>
        </el-col>
        <el-col :span="6">
            <div class="res-card">
                <div class="res-icon bg-purple"><el-icon><Operation /></el-icon></div>
                <div>
                    <div class="res-val">{{ totalSize }}</div>
                    <div class="res-lbl">模型总大小</div>
                </div>
            </div>
        </el-col>
        <el-col :span="6">
            <div class="res-button">
                 <el-button type="primary" size="large" style="width:100%" @click="showUploadDialog = true">部署新算法</el-button>
            </div>
        </el-col>
    </el-row>

    <el-row :gutter="20" style="margin-top:20px; height: calc(100% - 100px);">
      
      <el-col :span="16">
        <div class="grid-container">
            <!--
            <el-card v-for="algo in algoList" :key="algo.id" class="algo-card" shadow="hover" :body-style="{padding: '15px'}">
                <div class="algo-header">
                    <el-tag :type="algo.tagType" effect="dark" size="small">{{ algo.category }}</el-tag>
                    <el-switch 
                        v-model="algo.status" 
                        inline-prompt 
                        active-text="ON" 
                        inactive-text="OFF"
                        @change="handleSwitch(algo)"
                        style="--el-switch-on-color: #13ce66;"
                    />
                </div>
                <div class="algo-content">
                    <div class="algo-icon">
                        <el-icon :size="32" :color="algo.status ? '#409EFF' : '#909399'"><component :is="algo.icon" /></el-icon>
                    </div>
                    <div class="algo-info">
                        <h3>{{ algo.name }}</h3>
                        <p>Ver: {{ algo.version }}</p>
                    </div>
                </div>
                <div class="algo-footer">
                     <div class="metric">
                         <span>置信度(mAP)</span>
                         <el-progress :percentage="algo.accuracy" :color="customColors" :stroke-width="6" />
                     </div>
                     <div class="actions">
                         <el-button circle size="small"><el-icon><Setting /></el-icon></el-button>
                     </div>
                </div>
                <div v-if="algo.status" class="status-light"></div>
            </el-card>
            -->

            <el-card v-for="algo in uploadedAlgos" :key="algo.id" class="algo-card" shadow="hover" :body-style="{padding: '15px'}">
                <div class="algo-header">
                    <el-tag :type="algo.tagType" effect="dark" size="small">{{ algo.category }}</el-tag>
                    <el-switch 
                        v-model="algo.status" 
                        inline-prompt 
                        active-text="ON" 
                        inactive-text="OFF"
                        @change="handleSwitch(algo)"
                        style="--el-switch-on-color: #13ce66;"
                    />
                </div>
                <div class="algo-content">
                    <div class="algo-icon">
                        <el-icon :size="32" :color="algo.status ? '#409EFF' : '#909399'"><Cpu /></el-icon>
                    </div>
                    <div class="algo-info">
                        <h3>{{ algo.name }}</h3>
                        <p>{{ algo.fileSize }} · {{ algo.uploadTime }}</p>
                    </div>
                </div>
                <div class="algo-footer">
                    <div class="metric">
                        <span>检测类别</span>
                        <div style="font-size:13px;color:#606266;margin-top:4px;">{{ algo.categories || '道路裂缝' }}</div>
                    </div>
                    <div class="actions">
                        <el-button circle size="small" @click="handleDelete(algo.id)"><el-icon><Delete /></el-icon></el-button>
                    </div>
                </div>
                <div v-if="algo.status" class="status-light"></div>
            </el-card>

            <div class="add-card" @click="triggerUpload">
                <el-icon><Plus /></el-icon>
                <span>添加模型 (.pt)</span>
            </div>
        </div>
      </el-col>

      <el-col :span="8">
          <el-card class="detail-panel" shadow="never">
              <template #header>
                  <div class="panel-header"><el-icon><DataAnalysis /></el-icon> <span>实时计算日志</span></div>
              </template>
              <div class="log-window">
                  <div v-for="(log, i) in realtimeLogs" :key="i" class="log-item">
                      <span class="log-time">[{{log.time}}]</span>
                      <span :class="'log-type ' + log.type">{{log.tag}}</span>
                      <span class="log-msg">{{log.msg}}</span>
                  </div>
              </div>
          </el-card>

          <el-card class="detail-panel" shadow="never" style="margin-top: 20px">
              <template #header>
                  <div class="panel-header"><el-icon><Monitor /></el-icon> <span>模型信息</span></div>
              </template>
              <div class="model-info" v-if="uploadedAlgos.length > 0">
                  <div v-for="algo in uploadedAlgos" :key="algo.id" class="model-row">
                      <span class="model-name">{{ algo.name }}</span>
                      <el-tag size="small" :type="algo.status ? 'success' : 'info'">{{ algo.status ? '运行中' : '已停止' }}</el-tag>
                  </div>
              </div>
              <div v-else style="text-align:center;padding:20px;color:#909399">
                  暂无模型，请上传 .pt 文件
              </div>
          </el-card>
      </el-col>
    </el-row>

    <el-dialog v-model="showUploadDialog" title="部署新算法模型" width="450px" center>
        <el-form label-width="80px">
            <el-form-item label="分类">
                <el-select v-model="uploadCategory" placeholder="请选择">
                    <el-option label="目标检测" value="目标检测" />
                    <el-option label="视觉" value="视觉" />
                    <el-option label="分割" value="分割" />
                    <el-option label="分类" value="分类" />
                </el-select>
            </el-form-item>
            <el-form-item label="选择模型">
                <el-upload
                    ref="modelUploadRef"
                    :auto-upload="false"
                    :limit="1"
                    :on-change="handleModelChange"
                    :on-remove="handleModelRemove"
                    accept=".pt,.pth,.onnx"
                    drag
                >
                    <el-icon class="el-icon--upload"><UploadFilled /></el-icon>
                    <div class="el-upload__text">将 .pt 模型文件拖到此处，或<em>点击上传</em></div>
                </el-upload>
            </el-form-item>
        </el-form>
        <template #footer>
            <el-button @click="showUploadDialog = false">取消</el-button>
            <el-button type="primary" @click="confirmUpload" :loading="uploading">部署模型</el-button>
        </template>
    </el-dialog>

  </div>
</template>

<script setup>
import { ref, reactive, computed, onMounted } from 'vue'
import { Cpu, VideoCameraFilled, Operation, Plus, Setting, DataAnalysis, Monitor, UploadFilled, Delete } from '@element-plus/icons-vue'
import { ElMessage } from 'element-plus'
import request from '@/utils/request'

const customColors = [
  { color: '#f56c6c', percentage: 40 },
  { color: '#e6a23c', percentage: 70 },
  { color: '#5cb87a', percentage: 100 },
]

const staticAlgos = reactive([
    { id: 1, name: '路面裂缝识别', version: 'v2.4.1', category: '视觉', tagType: '', icon: 'View', accuracy: 92, status: true },
    { id: 2, name: '车辆违停检测', version: 'v1.0.5', category: '目标检测', tagType: 'success', icon: 'Van', accuracy: 88, status: true },
    { id: 3, name: '行人密度分析', version: 'v3.2.0', category: '人群', tagType: 'warning', icon: 'Avatar', accuracy: 76, status: false },
    { id: 4, name: '异物抛洒识别', version: 'v0.9.beta', category: '异常', tagType: 'danger', icon: 'Aim', accuracy: 65, status: false },
    { id: 5, name: '车牌识别Pro', version: 'v4.1.0', category: 'OCR', tagType: 'info', icon: 'VideoCameraFilled', accuracy: 98, status: true },
])

const uploadedAlgos = reactive([])
const showUploadDialog = ref(false)
const uploadCategory = ref('目标检测')
const selectedModelFile = ref(null)
const uploading = ref(false)
const modelUploadRef = ref(null)

const realtimeLogs = ref([
    { time: '14:22:01', type: 'info', tag: 'INFO', msg: 'Road_Crack_Model 处理完成 (24ms)' },
    { time: '14:22:00', type: 'info', tag: 'INFO', msg: '接收到关键帧 KeyFrame_0921' },
    { time: '14:21:58', type: 'warn', tag: 'WARN', msg: 'GPU 温度略有上升 (45°C)' },
    { time: '14:21:55', type: 'success', tag: 'OK', msg: 'Vehicle_Det 模型加载成功' },
    { time: '14:21:40', type: 'info', tag: 'INFO', msg: '任务下发: 区域 A-3 巡检' },
])

const activeCount = computed(() => uploadedAlgos.filter(a => a.status).length)
const totalSize = computed(() => {
    let total = 0
    uploadedAlgos.forEach(a => { total += a.fileSizeBytes || 0 })
    if (total < 1024 * 1024) return (total / 1024).toFixed(0) + ' KB'
    return (total / (1024 * 1024)).toFixed(1) + ' MB'
})

const loadFromBackend = async () => {
    try {
        const res = await request.get('/detect/models')
        const models = res.models || []
        uploadedAlgos.splice(0, uploadedAlgos.length)
        models.forEach((m, i) => {
            uploadedAlgos.push({
                id: m.name,
                name: m.name,
                filename: m.name,
                category: '目标检测',
                tagType: '',
                fileSize: (m.size_kb >= 1024 ? (m.size_kb / 1024).toFixed(1) + ' MB' : m.size_kb.toFixed(0) + ' KB'),
                fileSizeBytes: m.size_bytes,
                uploadTime: '',
                status: true,
                categories: '道路裂缝'
            })
        })
    } catch (e) {
        ElMessage.warning('无法连接后端获取模型列表')
    }
}

const triggerUpload = () => {
    uploadCategory.value = '目标检测'
    selectedModelFile.value = null
    if (modelUploadRef.value) modelUploadRef.value.clearFiles()
    showUploadDialog.value = true
}

const handleModelChange = (file) => {
    selectedModelFile.value = file.raw
}

const handleModelRemove = () => {
    selectedModelFile.value = null
}

const confirmUpload = async () => {
    if (!selectedModelFile.value) {
        ElMessage.warning('请选择 .pt 模型文件')
        return
    }

    const file = selectedModelFile.value
    uploading.value = true

    try {
        const formData = new FormData()
        formData.append('file', file)

        const res = await request.post('/detect/models/upload', formData)

        const nowTime = new Date().toLocaleTimeString()
        realtimeLogs.value.unshift({
            time: nowTime,
            type: 'success',
            tag: 'OK',
            msg: `模型 ${file.name} 已上传至后端 (${res.size_kb} KB)`
        })

        ElMessage.success(`模型 ${file.name} 已上传至后端并部署成功`)

        showUploadDialog.value = false
        selectedModelFile.value = null
        if (modelUploadRef.value) modelUploadRef.value.clearFiles()

        await loadFromBackend()
    } catch (e) {
        ElMessage.error('模型上传失败: ' + (e.message || '请确认后端已启动'))
    } finally {
        uploading.value = false
    }
}

const handleSwitch = (algo) => {
    if (algo.status) {
        ElMessage.success(`已启动模型：${algo.name}`)
    } else {
        ElMessage.info(`已停止模型：${algo.name}`)
    }
}

const handleDelete = async (id) => {
    const idx = uploadedAlgos.findIndex(a => a.id === id)
    if (idx < 0) return
    const name = uploadedAlgos[idx].name
    try {
        await request.delete(`/detect/models/${encodeURIComponent(name)}`)
        ElMessage.success(`模型 ${name} 已删除`)
        await loadFromBackend()
    } catch (e) {
        ElMessage.error('删除失败: ' + (e.message || '请确认后端已启动'))
    }
}

onMounted(() => {
    loadFromBackend()
})
</script>

<style scoped>
.algo-dashboard { min-height: 100%; }
.res-card { background: white; border-radius: 8px; padding: 15px; display: flex; align-items: center; box-shadow: 0 2px 12px rgba(0,0,0,0.05); }
.res-icon { width: 48px; height: 48px; border-radius: 8px; display: flex; align-items: center; justify-content: center; color: white; font-size: 24px; margin-right: 15px; }
.bg-blue { background: #409EFF; } .bg-green { background: #67C23A; } .bg-purple { background: #722ed1; }
.res-val { font-size: 20px; font-weight: bold; color: #303133; }
.res-lbl { font-size: 12px; color: #909399; }
.res-button { height: 100%; display: flex; align-items: center; }

.grid-container { display: grid; grid-template-columns: repeat(3, 1fr); gap: 20px; }
.algo-card { position: relative; border-radius: 12px; border: none; transition: transform 0.3s; overflow: visible; }
.algo-card:hover { transform: translateY(-5px); box-shadow: 0 8px 24px rgba(0,0,0,0.1); }
.algo-header { display: flex; justify-content: space-between; align-items: center; margin-bottom: 15px; }
.algo-content { display: flex; align-items: center; margin-bottom: 20px; }
.algo-icon { width: 50px; height: 50px; background: #f5f7fa; border-radius: 50%; display: flex; align-items: center; justify-content: center; margin-right: 15px; }
.algo-info h3 { margin: 0; font-size: 16px; color: #303133; word-break: break-all; }
.algo-info p { margin: 5px 0 0; font-size: 12px; color: #909399; }
.algo-footer { display: flex; align-items: flex-end; justify-content: space-between; }
.metric { flex: 1; margin-right: 15px; }
.metric span { font-size: 12px; color: #909399; display: block; margin-bottom: 5px; }
.status-light {
    position: absolute; top: 0; right: 0; width: 100%; height: 100%; pointer-events: none;
    border-radius: 12px;
    box-shadow: inset 0 0 15px rgba(64, 158, 255, 0.2);
    animation: breathe 3s infinite ease-in-out;
    border: 1px solid rgba(64,158,255,0.3);
}
@keyframes breathe { 0%, 100% { opacity: 0.5; } 50% { opacity: 1; box-shadow: inset 0 0 25px rgba(64, 158, 255, 0.4); } }
.add-card {
    border: 2px dashed #dcdfe6; border-radius: 12px; display: flex; flex-direction: column; align-items: center; justify-content: center;
    color: #909399; cursor: pointer; height: 180px; transition: all 0.3s;
}
.add-card:hover { border-color: #409EFF; color: #409EFF; background: rgba(64,158,255,0.05); }

.detail-panel { border-radius: 12px; border: none; margin-bottom: 15px; }
.panel-header { font-weight: bold; display: flex; align-items: center; gap: 8px; }
.log-window { background: #1e1e1e; color: #fff; padding: 10px; border-radius: 4px; font-family: 'Consolas', monospace; font-size: 12px; height: 300px; overflow-y: auto; }
.log-item { margin-bottom: 6px; border-bottom: 1px solid #333; padding-bottom: 4px; }
.log-time { color: #666; margin-right: 8px; }
.log-type { margin-right: 8px; font-weight: bold; }
.log-type.info { color: #409EFF; } .log-type.warn { color: #E6A23C; } .log-type.success { color: #67C23A; }
.log-msg { color: #ccc; }
.model-info { padding: 5px 0; }
.model-row { display: flex; justify-content: space-between; align-items: center; padding: 8px 0; border-bottom: 1px solid #f0f0f0; }
.model-name { font-size: 13px; color: #303133; flex: 1; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; margin-right: 10px; }
</style>