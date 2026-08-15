<script setup lang="ts"></script>

<template>
  <section class="about">
    <p class="about-eyebrow">关于云图库</p>
    <h1 class="about-title">给图片一个安稳的云端之家</h1>
    <p class="about-text">
      云图库（KIMOJU）是一个图片托管与管理平台，帮助你集中保存、分类和分享图片。本项目当前处于初始化阶段，核心功能正在逐步上线。
    </p>

    <a-card class="about-card" :bordered="false">
      <h2 class="about-card-title">技术栈</h2>
      <div class="about-tags">
        <a-tag>Vue 3</a-tag>
        <a-tag>TypeScript</a-tag>
        <a-tag>Vite</a-tag>
        <a-tag>Ant Design Vue</a-tag>
        <a-tag>Pinia</a-tag>
        <a-tag>Vue Router</a-tag>
      </div>
    </a-card>

    <a-button
      class="about-action"
      type="primary"
      size="large"
      href="https://github.com/nullff"
      target="_blank"
      rel="noopener noreferrer"
    >
      访问 GitHub
    </a-button>
  </section>
</template>

<style scoped>
.about {
  max-width: 760px;
  margin: 0 auto;
  padding: 56px 0 24px;
  text-align: center;
}

.about-eyebrow {
  margin: 0 0 12px;
  color: #2e6be6;
  font-size: 14px;
  font-weight: 600;
  letter-spacing: 0.16em;
}

.about-title {
  margin: 0 0 16px;
  color: #0e2a47;
  font-size: clamp(28px, 4vw, 40px);
  font-weight: 800;
  letter-spacing: -0.02em;
  line-height: 1.25;
}

.about-text {
  margin: 0 auto 28px;
  color: #4d6480;
  font-size: 16px;
  line-height: 1.8;
  text-align: left;
}

.about-card {
  margin-bottom: 28px;
  border-radius: 20px;
  box-shadow: 0 8px 24px rgba(46, 107, 230, 0.06);
}

.about-card-title {
  margin: 0 0 16px;
  color: #0e2a47;
  font-size: 18px;
  font-weight: 700;
}

.about-tags {
  display: flex;
  justify-content: center;
  gap: 8px;
  flex-wrap: wrap;
}
</style>
