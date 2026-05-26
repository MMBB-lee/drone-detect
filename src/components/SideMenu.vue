<template>
  <el-aside width="240px" class="side-menu">
    <div class="logo">
      <el-icon :size="24" color="#409EFF" style="margin-right:10px"><MapLocation /></el-icon>
      <span style="font-weight: bold; font-size: 16px;">DroneSystem 面板</span>
    </div>
    
    <el-menu
      active-text-color="#409EFF"
      background-color="#1f2d3d"
      text-color="#bfcbd9"
      :default-active="activeIdx"
      class="el-menu-vertical-demo"
      unique-opened
      @select="handleSelect"
    >
      <el-menu-item index="1">
        <el-icon><Histogram /></el-icon><span>主页：裂缝检测</span>
      </el-menu-item>

      <el-sub-menu index="2">
        <template #title>
          <el-icon><MapLocation /></el-icon><span>无人机</span>
        </template>
        <el-menu-item index="2-1"><el-icon><Top /></el-icon>无人机状态管理</el-menu-item>
        <el-menu-item index="2-2"><el-icon><MapLocation /></el-icon>无人机航线规划</el-menu-item>
        <el-menu-item index="2-3"><el-icon><VideoCameraFilled /></el-icon>视频监控</el-menu-item>
      </el-sub-menu>

      <el-sub-menu index="3">
        <template #title><el-icon><Cpu /></el-icon><span>算法</span></template>
        <el-menu-item index="3-1">算法管理页面</el-menu-item>
      </el-sub-menu>

      <el-sub-menu index="4">
        <template #title><el-icon><Monitor /></el-icon><span>养护报告</span></template>
        <el-menu-item index="4-1"><el-icon><Bell /></el-icon>报告管理</el-menu-item>
        <el-menu-item index="4-2"><el-icon><DataAnalysis /></el-icon>数据分析</el-menu-item>
      </el-sub-menu>

      <el-sub-menu index="5">
        <template #title><el-icon><FolderOpened /></el-icon><span>知识库</span></template>
        <el-menu-item index="5-1"><el-icon><FolderOpened /></el-icon>知识管理</el-menu-item>
      </el-sub-menu>

      <el-menu-item index="6-1">
        <el-icon><ChatDotRound /></el-icon><span>AI助手</span>
      </el-menu-item>
    </el-menu>
  </el-aside>
</template>

<script setup>
import { Histogram, MapLocation, Top, Cpu, DataAnalysis, Monitor, VideoCameraFilled, Bell, FolderOpened, ChatDotRound } from '@element-plus/icons-vue'

defineProps(['activeIdx'])

const emit = defineEmits(['change-menu'])

const handleSelect = (index) => {
    emit('change-menu', index)
}
</script>

<style scoped>
.side-menu { background: #1f2d3d; color: #fff; height: 100vh; }
.logo { height: 60px; display: flex; align-items: center; justify-content: center; background: #182430; border-bottom: 1px solid #304156; }
.el-menu { border: none; }
:deep(.el-sub-menu__title) { color: #bfcbd9 !important; }
:deep(.el-sub-menu__title:hover), :deep(.el-menu-item:hover) { background-color: #263445 !important; }
</style>