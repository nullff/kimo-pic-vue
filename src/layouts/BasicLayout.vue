<script setup lang="ts">
import GlobalHeader from '@/components/GlobalHeader.vue'
import GlobalSider from '@/components/GlobalSider.vue'

const theme = {
  token: {
    colorPrimary: '#2E6BE6',
    borderRadius: 10,
    fontFamily: "'PingFang SC', 'Microsoft YaHei', 'Inter', system-ui, sans-serif",
  },
}
</script>

<template>
  <a-config-provider :theme="theme">
    <a-layout id="basicLayout" class="layout">
      <a-layout-header class="header">
        <GlobalHeader />
      </a-layout-header>

      <a-layout class="body-layout">
        <GlobalSider />
        <a-layout-content class="content">
          <div class="content-inner">
            <router-view />
          </div>
        </a-layout-content>
      </a-layout>

      <a-layout-footer class="footer">
        <a href="https://github.com/nullff" target="_blank" rel="noopener noreferrer">KIMOJU</a>
        <span class="footer-divider">·</span>
        <span>云图库 © 2026</span>
      </a-layout-footer>
    </a-layout>
  </a-config-provider>
</template>

<style scoped>
.layout {
  min-height: 100vh;
  background: linear-gradient(to bottom, #eaf6ff 0%, #f8fbff 360px, #ffffff 100%);
}

.body-layout {
  background: transparent;
}

.header {
  position: sticky;
  top: 0;
  z-index: 100;
  height: auto;
  padding: 12px 20px 0;
  background: transparent;
  line-height: normal;
}

.content {
  padding: 24px 20px 48px;
}

.content-inner {
  max-width: 1200px;
  margin: 0 auto;
}

.footer {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  padding: 20px;
  color: #8aa3bf;
  background: transparent;
}

.footer a {
  color: #2e6be6;
  font-weight: 600;
  text-decoration: none;
}

.footer a:hover {
  text-decoration: underline;
}

.footer-divider {
  color: #b8cbe0;
}

@media (max-width: 768px) {
  .content {
    padding: 16px 12px 32px;
  }
}
</style>
