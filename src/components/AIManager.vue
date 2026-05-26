<template>
  <div class="content-box">
    <el-card class="chat-container">
      <template #header>
        <div class="card-header">
          <span><el-icon><ChatDotRound /></el-icon> AI 道路养护助手</span>
          <el-tag type="success">千问大模型</el-tag>
        </div>
      </template>
      
      <div class="chat-messages" ref="chatContainer">
        <div v-for="(msg, index) in messages" :key="index" :class="['message', msg.role]">
          <div class="message-avatar">
            <el-icon v-if="msg.role === 'user'" :size="24"><User /></el-icon>
            <el-icon v-else :size="24"><MagicStick /></el-icon>
          </div>
          <div class="message-content">
            <div class="message-text" v-html="msg.role === 'assistant' ? renderMarkdown(msg.content) : escapeHtml(msg.content)"></div>
            <div class="message-time">{{ msg.time }}</div>
          </div>
        </div>
      </div>

      <div class="chat-input">
        <el-input
          v-model="inputMessage"
          type="textarea"
          :rows="3"
          placeholder="请输入您的问题，AI助手将为您解答道路养护相关问题..."
          @keydown.enter.ctrl="sendMessage"
        />
        <div class="input-actions">
          <el-button @click="clearChat">清空对话</el-button>
          <el-button type="primary" @click="sendMessage" :loading="loading">
            <el-icon><Promotion /></el-icon> 发送 (Ctrl+Enter)
          </el-button>
        </div>
      </div>
    </el-card>

    <el-row :gutter="20" style="margin-top: 20px;">
      <el-col :span="12">
        <el-card class="bottom-card">
          <template #header>
            <span><el-icon><Collection /></el-icon> 快速问答</span>
          </template>
          <div class="quick-questions">
            <el-tag
              v-for="(q, i) in quickQuestions"
              :key="i"
              class="question-tag"
              @click="askQuickQuestion(q)"
            >
              {{ q }}
            </el-tag>
          </div>
        </el-card>
      </el-col>
      
      <el-col :span="12">
        <el-card class="bottom-card">
          <template #header>
            <span><el-icon><Bell /></el-icon> 生成养护报告</span>
          </template>
          <el-form :model="reportForm" label-width="100px">
            <el-form-item label="裂缝ID">
              <el-input-number v-model="reportForm.crackId" :min="1" />
            </el-form-item>
            <el-form-item label="报告类型">
              <el-select v-model="reportForm.reportType" placeholder="请选择">
                <el-option label="详细报告" value="detailed" />
                <el-option label="简要报告" value="summary" />
                <el-option label="紧急报告" value="emergency" />
              </el-select>
            </el-form-item>
            <el-form-item>
              <el-button type="success" @click="generateReport" :loading="generating">
                <el-icon><Bell /></el-icon> 生成报告
              </el-button>
            </el-form-item>
          </el-form>
        </el-card>
      </el-col>
    </el-row>

  </div>
</template>

<script setup>
import { ref, reactive, nextTick, onMounted } from 'vue'
import { ElMessage } from 'element-plus'
import { ChatDotRound, User, MagicStick, Promotion, Collection, Bell } from '@element-plus/icons-vue'
import request from '@/utils/request'
import { messages, WELCOME_MSG } from '@/stores/chatStore'
const inputMessage = ref('')
const loading = ref(false)
const generating = ref(false)
const chatContainer = ref(null)

const reportForm = reactive({
  crackId: 1,
  reportType: 'detailed'
})

const quickQuestions = [
  '如何修复横向裂缝？',
  '路面坑槽的养护周期是多久？',
  '沥青混凝土道路养护标准',
  '裂缝宽度与危险等级的关系',
  '道路养护的成本估算方法'
]

const scrollToBottom = () => {
  nextTick(() => {
    if (chatContainer.value) {
      chatContainer.value.scrollTop = chatContainer.value.scrollHeight
    }
  })
}

const renderMarkdown = (text) => {
  if (!text) return ''
  let html = text
  html = html.replace(
    /(\*\*|__)(.*?)\1/g,
    '<strong>$2</strong>'
  )
  html = html.replace(
    /(\*|_)(.*?)\1/g,
    '<em>$2</em>'
  )
  html = html.replace(/^#{1,6}\s+(.*)$/gm, (_, h) => `<h4>${h}</h4>`)
  html = html.replace(/^\d+\.\s+(.*)$/gm, '<li>$1</li>')
  html = html.replace(/(<li>[\s\S]*?<\/li>)/g, (m) => `<ol>${m}</ol>`)
  html = html.replace(/^- (.*)$/gm, '<li>$1</li>')
  html = html.replace(/\n\n/g, '</p><p>')
  html = html.replace(/\n/g, '<br>')
  html = '<p>' + html + '</p>'
  html = html.replace(/<p><\/p>/g, '')
  return html
}

const escapeHtml = (text) => {
  return text.replace(/</g, '&lt;').replace(/>/g, '&gt;')
}

const sendMessage = async () => {
  if (!inputMessage.value.trim()) return
  
  const userMessage = inputMessage.value.trim()
  messages.value.push({
    role: 'user',
    content: userMessage,
    time: new Date().toLocaleTimeString()
  })
  
  inputMessage.value = ''
  loading.value = true
  scrollToBottom()

  messages.value.push({
    role: 'assistant',
    content: '',
    time: new Date().toLocaleTimeString()
  })
  const aiMsg = messages.value[messages.value.length - 1]
  scrollToBottom()
  
  try {
    const response = await fetch('http://localhost:8000/api/v1/knowledge/chat', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ message: userMessage })
    })

    const reader = response.body.getReader()
    const decoder = new TextDecoder()
    let buffer = ''

    while (true) {
      const { done, value } = await reader.read()
      if (done) break

      buffer += decoder.decode(value, { stream: true })
      const lines = buffer.split('\n')
      buffer = lines.pop() || ''

      for (const line of lines) {
        if (line.startsWith('data: ')) {
          const raw = line.slice(6)
          try {
            const parsed = JSON.parse(raw)
            if (parsed.t === '[DONE]') continue
            aiMsg.content += parsed.t
          } catch {}
          scrollToBottom()
        }
      }
    }
  } catch (e) {
    console.error('AI响应失败:', e)
    aiMsg.content = '抱歉，AI服务暂时不可用。请检查：\n1. 后端服务是否启动\n2. 是否配置了千问API密钥\n3. 网络连接是否正常'
  } finally {
    loading.value = false
    scrollToBottom()
  }
}

const askQuickQuestion = (question) => {
  inputMessage.value = question
  sendMessage()
}

const clearChat = () => {
  messages.value = [{
    role: 'assistant',
    content: WELCOME_MSG,
    time: new Date().toLocaleTimeString()
  }]
  ElMessage.success('对话已清空')
}

const generateReport = async () => {
  if (!reportForm.crackId) {
    ElMessage.warning('请输入裂缝ID')
    return
  }
  
  generating.value = true
  try {
    const res = await request.post(`/reports/generate/${reportForm.crackId}`)
    if (res && res.id) {
      ElMessage.success('养护报告已生成！')
      messages.value.push({
        role: 'assistant',
        content: `已为您生成裂缝 #${reportForm.crackId} 的养护报告！\n\n报告优先级：${res.priority}\n生成时间：${res.generated_at}\n\n请前往「养护报告」页面查看完整报告内容。`,
        time: new Date().toLocaleTimeString()
      })
    } else {
      ElMessage.error('生成报告失败：' + (res.message || '未知错误'))
    }
  } catch (e) {
    console.error('生成报告失败:', e)
    ElMessage.error('生成报告失败，请检查裂缝ID是否正确')
  } finally {
    generating.value = false
  }
}

onMounted(() => {
  if (messages.value.length === 0) {
    messages.value.push({
      role: 'assistant',
      content: WELCOME_MSG,
      time: new Date().toLocaleTimeString()
    })
  }
})
</script>

<style scoped>
.content-box { 
  padding: 0; 
  display: flex; 
  flex-direction: column; 
  height: calc(100vh - 90px); 
}

.chat-container { 
  flex: 1; 
  display: flex; 
  flex-direction: column; 
  min-height: 0; 
}

.chat-container :deep(.el-card__body) { flex: 1; display: flex; flex-direction: column; min-height: 0; overflow: hidden; }
.chat-messages { flex: 1; overflow-y: auto; padding: 15px; background: #f5f7fa; border-radius: 8px; margin-bottom: 15px; min-height: 0; }
.chat-input { flex-shrink: 0; }
.message { display: flex; margin-bottom: 15px; }
.message.user { flex-direction: row-reverse; }
.message-avatar { width: 40px; height: 40px; border-radius: 50%; display: flex; align-items: center; justify-content: center; background: #fff; box-shadow: 0 2px 8px rgba(0,0,0,0.1); flex-shrink: 0; }
.message.user .message-avatar { background: #409EFF; color: #fff; }
.message.assistant .message-avatar { background: #67C23A; color: #fff; }
.message-content { max-width: 70%; margin: 0 10px; }
.message.user .message-content { text-align: right; }
.message-text { background: #fff; padding: 12px 16px; border-radius: 12px; box-shadow: 0 2px 8px rgba(0,0,0,0.08); line-height: 1.8; }
.message.user .message-text { background: #409EFF; color: #fff; white-space: pre-wrap; }
.message.assistant .message-text { background: #fff; }
.message.assistant :deep(strong) { color: #303133; }
.message.assistant :deep(h4) { margin: 8px 0 4px; font-size: 15px; }
.message.assistant :deep(li) { margin-left: 18px; }
.message.assistant :deep(p) { margin: 6px 0; }
.message-time { font-size: 12px; color: #999; margin-top: 5px; }
.input-actions { display: flex; justify-content: space-between; margin-top: 10px; }
.card-header { display: flex; justify-content: space-between; align-items: center; }
.quick-questions { display: flex; flex-wrap: wrap; gap: 8px; }
.question-tag { cursor: pointer; }
.question-tag:hover { background: #409EFF; color: #fff; }
.bottom-card { height: 100%; }
</style>