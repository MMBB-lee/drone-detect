<template>
  <div class="status-dashboard">
    <el-row :gutter="20">
      
      <!-- ================= 左侧 (主控区域: 占 2/3 宽度) ================= -->
      <el-col :span="16">
        
        <!-- 1. 中央监控大屏 -->
        <div class="monitor-panel">
          <div class="monitor-header">
            <span class="status-dot"></span> 实时监控：DJI Matrice 300 RTK (在线)
            <el-tag type="success" size="small" style="margin-left:10px">信号极佳</el-tag>
          </div>
          
          <div class="drone-visual-area">
            <div class="grid-bg"></div>
            <div class="hud-circle"></div>
            <img :src="droneUrl" class="drone-img hover-animation" alt="Drone" />
            <div class="float-tag t-left">
                <div class="label">当前坐标</div>
                <div class="val">N 31.8291</div>
            </div>
            <div class="float-tag t-right">
                <div class="label">相对高度</div>
                <div class="val">124.5 m</div>
            </div>
          </div>
        </div>

        <!-- 2. 底部关键指标卡片 (一行4个) -->
        <el-row :gutter="15" style="margin-top: 20px;">
          <el-col :span="6">
            <div class="stat-card">
              <div class="icon-box blue"><el-icon><Lightning /></el-icon></div>
              <div class="info">
                <div class="label">剩余电量</div>
                <div class="value">82%</div>
              </div>
              <el-progress :percentage="82" :stroke-width="4" :show-text="false" color="#409eff"/>
            </div>
          </el-col>
          <el-col :span="6">
            <div class="stat-card">
              <div class="icon-box green"><el-icon><Top /></el-icon></div>
              <div class="info">
                <div class="label">飞行高度</div>
                <div class="value">124m</div>
              </div>
              <el-progress :percentage="40" :stroke-width="4" :show-text="false" status="success"/>
            </div>
          </el-col>
          <el-col :span="6">
            <div class="stat-card">
              <div class="icon-box orange"><el-icon><VideoPlay /></el-icon></div>
              <div class="info">
                <div class="label">水平速度</div>
                <div class="value">12.5m/s</div>
              </div>
              <el-progress :percentage="60" :stroke-width="4" :show-text="false" color="#e6a23c"/>
            </div>
          </el-col>
          <el-col :span="6">
            <div class="stat-card">
              <div class="icon-box purple"><el-icon><Connection /></el-icon></div>
              <div class="info">
                <div class="label">卫星信号</div>
                <div class="value">14 颗</div>
              </div>
              <el-progress :percentage="90" :stroke-width="4" :show-text="false" color="#722ed1"/>
            </div>
          </el-col>
        </el-row>
      </el-col>

      <!-- ================= 右侧 (侧栏: 占 1/3 宽度) ================= -->
      <el-col :span="8">
        
        <!-- 3. 飞行日志/报警列表 -->
        <el-card class="side-card" shadow="hover">
          <template #header>
            <div class="card-header">
              <span><el-icon><Bell /></el-icon> 系统报警 / 动态</span>
              <el-button link type="primary" size="small">全部</el-button>
            </div>
          </template>
          
          <el-timeline>
            <el-timeline-item
              v-for="(activity, index) in activities"
              :key="index"
              :type="activity.type"
              :color="activity.color"
              :timestamp="activity.timestamp"
            >
              {{ activity.content }}
            </el-timeline-item>
          </el-timeline>
        </el-card>

        <!-- 4. 电池状态/健康度图表模拟 -->
        <el-card class="side-card" shadow="hover" style="margin-top:20px">
           <template #header>
            <div class="card-header">
              <span><el-icon><Histogram /></el-icon> 电池电压监控</span>
            </div>
          </template>
          <div class="bar-chart-wrap">
             <div class="bar-group" v-for="i in 5" :key="i">
                 <div class="bar-fill" :style="{height: (40 + Math.random()*50) + '%'}"></div>
                 <div class="bar-label">{{10+i}}:00</div>
             </div>
          </div>
          <div style="text-align: center; font-size: 12px; color: #999; margin-top: 10px;">
              电压波动正常，电池健康度 98%
          </div>
        </el-card>

      </el-col>
    </el-row>
  </div>
</template>

<script setup>
import { ref } from 'vue'
import { Lightning, Top, VideoPlay, Connection, Bell, Histogram } from '@element-plus/icons-vue'
import droneUrl from '@/assets/drone.png'

const activities = [
  { content: '检测到路面纵向裂缝 (ID: 009)', timestamp: '14:20:05', type: 'danger', color: '#F56C6C' },
  { content: '任务路径点 P3 到达', timestamp: '14:18:22', type: 'primary', color: '#409EFF' },
  { content: '无人机起飞，开始巡检', timestamp: '14:10:00', type: 'success', color: '#67C23A' },
  { content: '系统自检完成，一切正常', timestamp: '14:05:00', color: '#bbbbbb' },
]
</script>

<style scoped>
.status-dashboard { padding: 0; min-height: 100%; }

.monitor-panel {
    background: #fff;
    border-radius: 12px;
    padding: 20px;
    box-shadow: 0 4px 16px rgba(0,0,0,0.05);
    height: 400px;
    display: flex;
    flex-direction: column;
}
.monitor-header { display: flex; align-items: center; font-weight: bold; font-size: 16px; margin-bottom: 15px; }
.status-dot { width: 8px; height: 8px; background: #67C23A; border-radius: 50%; display: inline-block; margin-right: 8px; box-shadow: 0 0 8px #67C23A; }

.drone-visual-area {
    flex: 1;
    position: relative;
    background: #f2f6fc;
    border-radius: 8px;
    overflow: hidden;
    display: flex;
    align-items: center;
    justify-content: center;
}

.grid-bg {
    position: absolute; width: 200%; height: 200%;
    background-image: 
        linear-gradient(rgba(64, 158, 255, 0.1) 1px, transparent 1px),
        linear-gradient(90deg, rgba(64, 158, 255, 0.1) 1px, transparent 1px);
    background-size: 40px 40px;
    transform: perspective(500px) rotateX(60deg) translateY(-100px) translateZ(-200px);
    animation: gridMove 20s linear infinite;
}
@keyframes gridMove { from { background-position: 0 0; } to { background-position: 0 400px; } }

.hud-circle {
    position: absolute; width: 200px; height: 200px;
    border: 1px dashed #409eff; border-radius: 50%; opacity: 0.3;
    animation: spin 10s linear infinite;
}
@keyframes spin { 100% { transform: rotate(360deg); } }

.drone-img { width: 260px; z-index: 10; filter: drop-shadow(0 20px 20px rgba(0,0,0,0.3)); }
.hover-animation { animation: hoverMove 3s ease-in-out infinite; }
@keyframes hoverMove { 0%, 100% { transform: translateY(0); } 50% { transform: translateY(-15px); } }

.float-tag { position: absolute; background: rgba(255,255,255,0.9); padding: 8px 12px; border-radius: 4px; box-shadow: 0 2px 12px rgba(0,0,0,0.1); border-left: 3px solid #409eff; z-index: 5; }
.float-tag .label { font-size: 12px; color: #909399; }
.float-tag .val { font-weight: bold; font-size: 14px; color: #303133; }
.t-left { left: 40px; top: 80px; }
.t-right { right: 40px; top: 140px; }

.stat-card {
    background: #fff; border-radius: 12px; padding: 20px;
    box-shadow: 0 2px 12px rgba(0,0,0,0.04);
    transition: all 0.3s;
}
.stat-card:hover { transform: translateY(-5px); box-shadow: 0 8px 20px rgba(0,0,0,0.08); }
.stat-card .icon-box {
    width: 40px; height: 40px; border-radius: 8px; display: flex; align-items: center; justify-content: center; font-size: 20px; margin-bottom: 10px;
}
.icon-box.blue { background: #ecf5ff; color: #409eff; }
.icon-box.green { background: #f0f9eb; color: #67c23a; }
.icon-box.orange { background: #fdf6ec; color: #e6a23c; }
.icon-box.purple { background: #f4f4f5; color: #722ed1; }

.stat-card .info { display: flex; justify-content: space-between; align-items: flex-end; margin-bottom: 8px; }
.stat-card .label { font-size: 12px; color: #909399; }
.stat-card .value { font-size: 18px; font-weight: bold; color: #303133; }

.side-card { border-radius: 12px; border: none; box-shadow: 0 2px 12px rgba(0,0,0,0.04); }
.card-header { display: flex; justify-content: space-between; align-items: center; font-weight: bold; }

.bar-chart-wrap { display: flex; justify-content: space-around; height: 120px; align-items: flex-end; border-bottom: 1px solid #ebeef5; padding-bottom: 5px; }
.bar-group { display: flex; flex-direction: column; align-items: center; width: 30px; height: 100%; justify-content: flex-end; }
.bar-fill { width: 12px; background: #409eff; border-radius: 4px 4px 0 0; transition: height 1s; opacity: 0.8; }
.bar-fill:hover { opacity: 1; }
.bar-label { font-size: 10px; color: #909399; margin-top: 5px; }
</style>