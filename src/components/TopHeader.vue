<template>
  <el-header class="top-header">
    <el-icon :size="18"><Histogram /></el-icon>
    <span class="current-crumb">{{ title }}</span>
  </el-header>
</template>

<script setup>
import { Histogram } from '@element-plus/icons-vue'
defineProps(['title'])
</script>

<style scoped>
.top-header {
  height: 50px;
  line-height: 50px;
  background: #fff;
  box-shadow: 0 1px 4px rgba(0,0,0,0.1);
  display: flex;
  align-items: center;
  padding: 0 20px;
  gap: 10px;
}
.current-crumb { color: #606266; display: flex; align-items: center; font-size: 14px; }
</style>