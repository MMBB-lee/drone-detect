import { ref } from 'vue'

export const messages = ref([])

export const WELCOME_MSG = '您好！我是道路养护AI助手。\n\n我可以帮您：\n1. 解答道路养护相关问题\n2. 基于GraphRAG知识库检索答案\n3. 为裂缝检测生成专业养护报告\n\n请随时向我提问，或使用右侧的「快速问答」功能。'
