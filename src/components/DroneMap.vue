<template>
  <div class="map-wrapper">
      <div class="map-controls">
        <h3>航线规划</h3>
        <el-input v-model="searchInput" placeholder="搜索坐标/城市" @keyup.enter="doSearch">
            <template #append><el-button @click="doSearch"><el-icon><Search/></el-icon></el-button></template>
        </el-input>
        <div style="margin-top:10px">
           <el-button type="primary" @click="startMission">生成航线</el-button>
           <el-button type="danger" plain @click="clearMission">清空</el-button>
        </div>
      </div>
      <div id="map" class="map-container"></div>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { ElMessage } from 'element-plus'
import { Search } from '@element-plus/icons-vue'
import 'leaflet/dist/leaflet.css'
import L from 'leaflet'

let map = null
const searchInput = ref('')
let markerLayers = []
let polylineLayer = null

onMounted(() => {
    initMap()
})

const initMap = () => {
    map = L.map('map').setView([31.82, 117.22], 12)
    L.tileLayer('https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}', {
        attribution: 'Esri'
    }).addTo(map)
    map.on('click', e => addMarker(e.latlng))
}

const addMarker = (latlng) => {
    const m = L.marker(latlng).addTo(map)
    m.bindPopup("航点").openPopup()
    markerLayers.push(m)
}
const startMission = () => ElMessage.success(`生成 ${markerLayers.length} 个点航线`)
const clearMission = () => { markerLayers.forEach(m => map.removeLayer(m)); markerLayers=[]; ElMessage.info('清空') }
const doSearch = () => { ElMessage.success('搜索模拟: ' + searchInput.value) }
</script>

<style scoped>
.map-wrapper { position: relative; height: 100%; border-radius: 8px; overflow: hidden; }
.map-container { width: 100%; height: calc(100vh - 100px); }
.map-controls { position: absolute; top: 20px; left: 50px; z-index: 999; background: white; padding: 15px; border-radius: 8px; width: 220px; }
</style>