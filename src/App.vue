<template>
  <div class="common-layout">
    <el-container>
      <SideMenu :activeIdx="activeMenu" @change-menu="handleMenuChange" />

      <el-container direction="vertical">
        <TopHeader :title="currentTitle" />

        <el-main style="background-color: #f0f2f5; padding: 20px;">
          <DiseaseList v-if="activeMenu === '1'" />
          <DroneStatus v-if="activeMenu === '2-1'" />
          <DroneMap v-if="activeMenu === '2-2'" />
          <VideoStream v-if="activeMenu === '2-3'" />
          <AlgorithmManage v-if="activeMenu === '3-1'" />
          <ReportList v-if="activeMenu === '4-1'" />
          <KnowledgeBase v-if="activeMenu === '5-1'" />
          <AIManager v-if="activeMenu === '6-1'" />
          <div v-if="activeMenu === '4-2'" class="empty-state">
              <el-empty description="功能正在开发中..." />
          </div>
        </el-main>
      </el-container>
    </el-container>
  </div>
</template>

<script setup>
import { ref, computed } from 'vue'

import SideMenu from './components/SideMenu.vue'
import TopHeader from './components/TopHeader.vue'
import DiseaseList from './components/DiseaseList.vue'
import DroneMap from './components/DroneMap.vue'
import DroneStatus from './components/DroneStatus.vue'
import AlgorithmManage from './components/AlgorithmManage.vue'
import ReportList from './components/ReportList.vue'
import VideoStream from './components/VideoStream.vue'
import KnowledgeBase from './components/KnowledgeBase.vue'
import AIManager from './components/AIManager.vue'

const activeMenu = ref('1')

const handleMenuChange = (index) => {
    activeMenu.value = index
}

const currentTitle = computed(() => {
    const map = {
        '1': '主页 / 裂缝检测',
        '2-1': '无人机 / 状态管理',
        '2-2': '无人机 / 航线规划',
        '2-3': '无人机 / 视频监控',
        '3-1': '算法 / 算法管理',
        '4-1': '报告 / 养护报告',
        '4-2': '报告 / 数据分析',
        '5-1': '知识库 / 知识管理',
        '6-1': 'AI助手 / 智能问答'
    }
    return map[activeMenu.value] || 'System'
})
</script>
