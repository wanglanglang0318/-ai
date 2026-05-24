<template>
  <section class="about-panel card">
    <h2>关于本工具</h2>
    <p class="desc">本工具用于 AI 文案生成与内容优化，帮助创作者快速产出带货标题、口播脚本与推广文案。</p>

    <div class="info-block">
      <h3>功能说明</h3>
      <ul>
        <li>输入商品信息，一键生成多风格文案</li>
        <li>支持标题、口播脚本、带货文案输出</li>
        <li>历史记录保存在本地，可随时查看</li>
      </ul>
    </div>

    <div class="info-block contact">
      <h3>联系与反馈</h3>
      <p>如需合作或反馈问题，可通过以下方式联系：</p>
      <p class="wechat">微信：Bob11_0</p>
    </div>
  </section>
</template>

<style scoped>
.about-panel {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.about-panel h2 {
  margin: 0;
  font-size: 16px;
  font-weight: 600;
  color: #1f2937;
}

.desc {
  margin: 0;
  font-size: 14px;
  color: #6b7280;
  line-height: 1.6;
}

.info-block h3 {
  margin: 0 0 8px;
  font-size: 14px;
  font-weight: 600;
  color: #374151;
}

.info-block p {
  margin: 0;
  font-size: 14px;
  color: #6b7280;
  line-height: 1.6;
}

.info-block ul {
  margin: 0;
  padding-left: 18px;
  color: #6b7280;
  font-size: 14px;
  line-height: 1.8;
}

.contact {
  padding-top: 4px;
  border-top: 1px solid #f3f4f6;
}

.wechat {
  margin-top: 6px !important;
  color: #4b5563 !important;
  font-size: 13px !important;
}
</style>
