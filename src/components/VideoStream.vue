<template>
  <div class="content-box">
    <div class="stream-controls">
      <el-button type="primary" @click="showSourceDialog = true" :disabled="isRunning">
          <el-icon><VideoPlay /></el-icon> 启动视频流
      </el-button>
      <el-button type="danger" @click="stopStream" :disabled="!isRunning">
          <el-icon><Connection /></el-icon> 停止视频流
      </el-button>
      <el-button type="success" @click="recordVideo" :disabled="!isRunning">
          <el-icon><VideoCameraFilled /></el-icon> 录制视频
      </el-button>

      <div class="model-selector" v-if="availableModels.length > 0">
        <el-select
          v-model="selectedModelId"
          placeholder="选择检测模型"
          clearable
          :disabled="!isRunning"
          @change="handleModelChange"
          style="width: 220px;"
        >
          <el-option
            v-for="m in availableModels"
            :key="m.id"
            :label="m.name"
            :value="m.id"
          >
            <span>{{ m.name }}</span>
            <el-tag size="small" style="margin-left:8px;" :type="m.category === '目标检测' ? 'success' : ''">{{ m.category }}</el-tag>
          </el-option>
        </el-select>
        <el-tag v-if="detectionActive" type="danger" effect="dark" class="detect-tag">
          检测中: {{ detectionStats.fps }} FPS
        </el-tag>
      </div>

      <el-tag :type="isRunning?'success':'warning'" class="status-tag">
          {{ isRunning ? videoSourceLabel : '视频流已停止' }}
      </el-tag>
    </div>

    <div class="video-container">
      <div v-if="isRunning" class="video-wrapper" ref="videoWrapper">
          <video
            ref="videoPlayer"
            class="video-player"
            controls
            autoplay
            playsinline
            :src="videoUrl"
            :key="videoUrl"
            @loadedmetadata="syncCanvasSize"
            @play="syncCanvasSize"
          >
          </video>
          <canvas
            ref="detectCanvas"
            class="detect-canvas"
            v-show="detectionActive"
          ></canvas>
      </div>
      <div v-else class="video-placeholder">
          <el-icon size="64" color="#ccc"><Monitor /></el-icon>
          <p>点击上方按钮启动视频流</p>
      </div>
    </div>

    <div class="stream-info">
      <el-card style="margin-top: 20px;">
          <el-descriptions :column="2" border>
              <el-descriptions-item label="视频来源">{{ videoSourceLabel }}</el-descriptions-item>
              <el-descriptions-item label="运行状态">{{ isRunning?'运行中':'已停止' }}</el-descriptions-item>
              <el-descriptions-item label="检测模型" v-if="detectionActive">{{ selectedModelName }}</el-descriptions-item>
              <el-descriptions-item label="检测目标数" v-if="detectionActive">{{ detectionStats.objCount }}</el-descriptions-item>
              <el-descriptions-item label="RTSP地址" v-if="videoSource === 'drone'">{{ streamInfo.rtsp_url || '演示模式' }}</el-descriptions-item>
              <el-descriptions-item label="文件名称" v-if="videoSource === 'local'">{{ localFileName }}</el-descriptions-item>
          </el-descriptions>
      </el-card>
    </div>

    <el-dialog v-model="showSourceDialog" title="选择视频来源" width="480px" center>
        <div class="source-options">
            <div class="source-card" @click="selectLocalVideo">
                <div class="source-icon">
                    <el-icon :size="48"><Folder /></el-icon>
                </div>
                <div class="source-title">上传本地视频</div>
                <div class="source-desc">选择电脑中的 .mp4 / .avi 视频文件</div>
                <input
                    ref="fileInput"
                    type="file"
                    accept=".mp4,.avi,.mov,.mkv,.webm"
                    style="display:none"
                    @change="handleFileSelected"
                />
            </div>

            <div class="source-card" @click="startDroneStream">
                <div class="source-icon drone-icon">
                    <el-icon :size="48"><Position /></el-icon>
                </div>
                <div class="source-title">无人机视频流</div>
                <div class="source-desc">连接无人机 RTSP 视频流（演示模式）</div>
            </div>
        </div>
        <template #footer>
            <el-button @click="showSourceDialog = false">取消</el-button>
        </template>
    </el-dialog>
  </div>
</template>

<script setup>
import { ref, reactive, computed, onMounted, onBeforeUnmount } from 'vue'
import { ElMessage } from 'element-plus'
import { VideoPlay, Connection, VideoCameraFilled, Monitor, Folder, Position } from '@element-plus/icons-vue'
import request from '@/utils/request'

const BACKEND = 'http://localhost:8000'
const WS_BASE = 'ws://localhost:8000'
const CAPTURE_MAX_WIDTH = 640
const CAPTURE_QUALITY = 0.5
const DETECT_INTERVAL = 100

const CLASS_COLORS = [
    '#FF6B35', '#FFD700', '#00E676', '#40C4FF', '#FF4081', '#7C4DFF',
    '#E040FB', '#00BCD4', '#FF5722', '#8BC34A'
]

const isRunning = ref(false)
const videoUrl = ref('')
const showSourceDialog = ref(false)
const videoSource = ref('')
const localFileName = ref('')
const videoPlayer = ref(null)
const fileInput = ref(null)
const videoWrapper = ref(null)
const detectCanvas = ref(null)

const selectedModelId = ref(null)
const selectedModelName = ref('')
const detectionActive = ref(false)
const wsConnected = ref(false)

const streamInfo = reactive({
    rtsp_url: '',
    hls_path: '',
    is_running: false
})

const videoSourceLabel = ref('')
const availableModels = ref([])

const detectionStats = reactive({
    fps: 0,
    objCount: 0,
    inferenceMs: 0
})

let ws = null
let captureTimer = null
let captureCanvas = null
let captureCtx = null
let frameCount = 0
let fpsTimer = 0

const loadModels = async () => {
    try {
        const res = await request.get('/detect/models')
        availableModels.value = (res.models || []).map((m, i) => ({
            id: m.name,
            name: m.name,
            filename: m.name,
            size_kb: m.size_kb,
            loaded: m.loaded,
            category: '目标检测'
        }))
    } catch (e) {
        ElMessage.warning('无法获取模型列表，请确认后端已启动')
    }
}

const handleModelChange = (val) => {
    stopDetection()
    selectedModelName.value = ''
    if (val) {
        const m = availableModels.value.find(a => a.id === val)
        if (m) selectedModelName.value = m.name
        if (isRunning.value) {
            startDetection()
        }
    }
}

const syncCanvasSize = () => {
    const video = videoPlayer.value
    const canvas = detectCanvas.value
    if (!video || !canvas) return
    const w = video.videoWidth || video.clientWidth
    const h = video.videoHeight || video.clientHeight
    if (w && h) {
        canvas.width = w
        canvas.height = h
    }
}

const startDetection = () => {
    if (!videoPlayer.value || !selectedModelId.value) return

    syncCanvasSize()
    const canvas = detectCanvas.value
    if (!canvas) return

    captureCanvas = document.createElement('canvas')
    const vw = videoPlayer.value.videoWidth || videoPlayer.value.clientWidth || 640
    const vh = videoPlayer.value.videoHeight || videoPlayer.value.clientHeight || 480
    const scale = Math.min(1, CAPTURE_MAX_WIDTH / vw)
    captureCanvas.width = Math.round(vw * scale)
    captureCanvas.height = Math.round(vh * scale)
    captureCtx = captureCanvas.getContext('2d')

    const modelNameStr = selectedModelId.value
    const wsUrl = `${WS_BASE}/api/v1/detect/ws/${encodeURIComponent(modelNameStr)}?conf=0.25`

    ws = new WebSocket(wsUrl)
    ws.binaryType = 'arraybuffer'

    ws.onopen = () => {
        wsConnected.value = true
        detectionActive.value = true
        frameCount = 0
        fpsTimer = performance.now()
        ElMessage.success(`已连接检测模型: ${modelNameStr}`)
        startFrameCapture()
    }

    ws.onmessage = (event) => {
        try {
            const data = JSON.parse(event.data)
            if (data.type === 'detection') {
                drawDetections(data)
                detectionStats.objCount = data.count || 0
                if (data.inference_time_ms) {
                    detectionStats.inferenceMs = data.inference_time_ms
                }
                frameCount++
            } else if (data.type === 'stats') {
                detectionStats.fps = Math.round(data.fps || frameCount)
            } else if (data.type === 'error') {
                ElMessage.error(data.message)
            }
        } catch {}
    }

    ws.onerror = () => {
        ElMessage.error('WebSocket 连接失败，请确认后端已启动')
        stopDetection()
    }

    ws.onclose = () => {
        wsConnected.value = false
        if (detectionActive.value) {
            ElMessage.info('检测连接已断开')
            stopDetection()
        }
    }
}

const startFrameCapture = () => {
    if (captureTimer) clearInterval(captureTimer)
    captureTimer = setInterval(() => {
        captureAndSend()
    }, DETECT_INTERVAL)
}

const captureAndSend = () => {
    if (!ws || ws.readyState !== WebSocket.OPEN) return
    if (!videoPlayer.value || !captureCtx) return

    const video = videoPlayer.value
    if (video.readyState < 2) return

    const cw = captureCanvas.width
    const ch = captureCanvas.height
    captureCtx.drawImage(video, 0, 0, cw, ch)

    captureCanvas.toBlob((blob) => {
        if (blob && ws && ws.readyState === WebSocket.OPEN) {
            ws.send(blob)
        }
    }, 'image/jpeg', CAPTURE_QUALITY)
}

const drawDetections = (data) => {
    const canvas = detectCanvas.value
    if (!canvas) return
    const ctx = canvas.getContext('2d')
    const cw = canvas.width
    const ch = canvas.height

    ctx.clearRect(0, 0, cw, ch)

    if (!data.detections || data.detections.length === 0) return

    const vw = videoPlayer.value.videoWidth || cw
    const vh = videoPlayer.value.videoHeight || ch
    const scaleX = cw / (data.image_width || vw)
    const scaleY = ch / (data.image_height || vh)

    const classColorMap = {}

    data.detections.forEach(det => {
        if (!classColorMap[det.class_id]) {
            classColorMap[det.class_id] = CLASS_COLORS[Object.keys(classColorMap).length % CLASS_COLORS.length]
        }
        const color = classColorMap[det.class_id]

        const x = det.x * scaleX
        const y = det.y * scaleY
        const w = det.w * scaleX
        const h = det.h * scaleY

        ctx.strokeStyle = color
        ctx.lineWidth = 2
        ctx.shadowColor = color
        ctx.shadowBlur = 8
        ctx.strokeRect(x, y, w, h)
        ctx.shadowBlur = 0

        const label = `${det.class_name} ${det.conf}`
        const fontSize = Math.max(12, Math.min(16, w * 0.25))
        ctx.font = `bold ${fontSize}px "Microsoft YaHei", sans-serif`
        const tm = ctx.measureText(label)
        const th = fontSize + 4
        const tp = 2
        ctx.fillStyle = color
        ctx.fillRect(x, Math.max(0, y - th - tp * 2), tm.width + tp * 2, th + tp * 2)
        ctx.fillStyle = '#fff'
        ctx.fillText(label, x + tp, Math.max(th, y - tp))
    })
}

const stopDetection = () => {
    detectionActive.value = false
    wsConnected.value = false
    if (captureTimer) {
        clearInterval(captureTimer)
        captureTimer = null
    }
    if (ws) {
        try { ws.send('__stop__') } catch {}
        ws.close()
        ws = null
    }
    detectionBoxesCleared = true
    detectionStats.objCount = 0
    detectionStats.fps = 0
    detectionStats.inferenceMs = 0
    const canvas = detectCanvas.value
    if (canvas) {
        const ctx = canvas.getContext('2d')
        if (ctx) ctx.clearRect(0, 0, canvas.width, canvas.height)
    }
}

let detectionBoxesCleared = true

const selectLocalVideo = () => {
    showSourceDialog.value = false
    stopDetection()
    selectedModelId.value = null
    selectedModelName.value = ''
    fileInput.value.click()
}

const handleFileSelected = (event) => {
    const file = event.target.files[0]
    if (!file) return

    stopDetection()
    selectedModelId.value = null
    selectedModelName.value = ''
    localFileName.value = file.name
    videoUrl.value = URL.createObjectURL(file)
    videoSource.value = 'local'
    videoSourceLabel.value = '本地视频: ' + file.name
    isRunning.value = true

    ElMessage.success('本地视频已加载')
    event.target.value = ''
}

const startDroneStream = () => {
    showSourceDialog.value = false

    stopDetection()
    selectedModelId.value = null
    selectedModelName.value = ''
    videoSource.value = 'drone'
    videoSourceLabel.value = '无人机视频流（演示）'
    videoUrl.value = 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/BigBuckBunny.mp4'
    isRunning.value = true

    ElMessage.success('无人机视频流已启动（演示模式）')
}

const stopStream = () => {
    stopDetection()
    selectedModelId.value = null
    selectedModelName.value = ''
    isRunning.value = false
    videoUrl.value = ''
    videoSource.value = ''
    videoSourceLabel.value = '视频流已停止'
    ElMessage.info('视频流已停止')
}

const recordVideo = () => {
    ElMessage.info('录像功能需要后端支持')
}

onMounted(() => {
    loadModels()
})

onBeforeUnmount(() => {
    stopDetection()
})

</script>

<style scoped>
.content-box { background: #fff; padding: 24px; border-radius: 8px; }
.stream-controls { display: flex; gap: 10px; align-items: center; margin-bottom: 20px; flex-wrap: wrap; }
.model-selector { display: flex; align-items: center; gap: 10px; }
.detect-tag { animation: pulse-tag 1.5s infinite; }
@keyframes pulse-tag { 0%, 100% { opacity: 1; } 50% { opacity: 0.6; } }
.status-tag { margin-left: auto; }
.video-container { background: #000; border-radius: 8px; overflow: hidden; }
.video-wrapper { position: relative; }
.video-player { width: 100%; height: 500px; object-fit: contain; background: #000; display: block; }
.detect-canvas {
    position: absolute; top: 0; left: 0;
    width: 100%; height: 100%;
    pointer-events: none;
    z-index: 10;
}
.video-placeholder { display: flex; flex-direction: column; align-items: center; justify-content: center; height: 500px; color: #999; }
.video-placeholder p { margin-top: 10px; }
.stream-info { margin-top: 20px; }

.source-options { display: flex; gap: 20px; justify-content: center; }
.source-card {
    width: 180px;
    padding: 24px 16px;
    border: 2px solid #ebeef5;
    border-radius: 12px;
    text-align: center;
    cursor: pointer;
    transition: all 0.3s;
}
.source-card:hover {
    border-color: #409EFF;
    background: #ecf5ff;
    transform: translateY(-4px);
    box-shadow: 0 4px 16px rgba(64,158,255,0.15);
}
.source-icon {
    width: 80px; height: 80px;
    background: #ecf5ff;
    border-radius: 50%;
    display: flex; align-items: center; justify-content: center;
    margin: 0 auto 12px;
    color: #409EFF;
}
.source-icon.drone-icon { color: #67C23A; background: #f0f9eb; }
.source-title { font-size: 15px; font-weight: bold; margin-bottom: 8px; color: #303133; }
.source-desc { font-size: 12px; color: #909399; line-height: 1.5; }
</style>