import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import { readFileSync } from 'node:fs'

// 版本号单一来源：package.json。
// 页脚渲染 __APP_VERSION__，线上核验只需 grep 该串（站群通行做法）。
const pkg = JSON.parse(readFileSync(new URL('./package.json', import.meta.url), 'utf-8')) as {
  version: string
}

// base 用相对路径，便于本地直接打开构建产物（file:// 或任意子目录部署）
// ⚠️ 不可改为 '/' —— 同一份 dist 要同时服务自有域名根路径与 Pages 子路径(/mag-integ/)
export default defineConfig({
  base: './',
  plugins: [react(), tailwindcss()],
  define: {
    __APP_VERSION__: JSON.stringify(pkg.version),
  },
  server: {
    port: 5199,
    host: '127.0.0.1',
    proxy: {
      // X-Site 是模拟 nginx 的行为：生产由 vhost 里的 `proxy_set_header X-Site mag-integ`
      // 注入，本地没有 nginx，就由 dev/preview 的代理层补上同样的头。
      // 不在后端做 Host 兜底 —— 那会让「站点归属由服务器配置决定」这条约束失守。
      // 需要本机也跑着 feedback-api（127.0.0.1:8792）才能生效；没跑时 /api/* 会 502，
      // 前端 feedbackApi 会给出「留言服务尚未就绪」的提示而不是静默空列表。
      '/api': {
        target: 'http://127.0.0.1:8792',
        changeOrigin: false,
        headers: { 'X-Site': 'mag-integ' },
      },
    },
  },
})
