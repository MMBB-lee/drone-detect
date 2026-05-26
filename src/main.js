import { createApp } from 'vue'
import App from './App.vue'

// 引入配置好的 axios
import request from './utils/request'

// 1. 引入 Element Plus 的样式文件
import ElementPlus from 'element-plus'
import 'element-plus/dist/index.css'
// 引入中文包（让分页器、日期组件显示中文）
import zhCn from 'element-plus/es/locale/lang/zh-cn'

// 2. 引入图标库
import * as ElementPlusIconsVue from '@element-plus/icons-vue'

const app = createApp(App)

// 挂载到全局
app.config.globalProperties.$http = request
app.config.globalProperties.$axios = request

// 3. 注册所有图标 (让我们能直接用 <Search /> 这种标签)
for (const [key, component] of Object.entries(ElementPlusIconsVue)) {
  app.component(key, component)
}

// 4. 使用 Element Plus 并设置中文
app.use(ElementPlus, {
  locale: zhCn,
})

app.mount('#app')