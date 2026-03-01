const fs = require('fs');
const path = require('path');

// 创建不同尺寸的图标
const sizes = [16, 48, 128];

// SVG 图标模板 - 缓存传输主题
function generateSVG(size) {
  const scale = size / 128;
  
  return `<svg width="${size}" height="${size}" viewBox="0 0 128 128" xmlns="http://www.w3.org/2000/svg">
  <defs>
    <!-- 渐变背景 -->
    <linearGradient id="bgGradient" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" style="stop-color:#667eea;stop-opacity:1" />
      <stop offset="100%" style="stop-color:#764ba2;stop-opacity:1" />
    </linearGradient>
    
    <!-- 箭头渐变 -->
    <linearGradient id="arrowGradient" x1="0%" y1="0%" x2="100%" y2="0%">
      <stop offset="0%" style="stop-color:#ffffff;stop-opacity:1" />
      <stop offset="100%" style="stop-color:#e0e0e0;stop-opacity:1" />
    </linearGradient>
    
    <!-- 阴影效果 -->
    <filter id="shadow" x="-20%" y="-20%" width="140%" height="140%">
      <feDropShadow dx="2" dy="2" stdDeviation="3" flood-opacity="0.3"/>
    </filter>
  </defs>
  
  <!-- 背景圆形 -->
  <rect x="4" y="4" width="120" height="120" rx="24" ry="24" fill="url(#bgGradient)" filter="url(#shadow)"/>
  
  <!-- 左侧存储图标 -->
  <rect x="20" y="35" width="35" height="58" rx="6" fill="rgba(255,255,255,0.2)" stroke="white" stroke-width="3"/>
  <rect x="26" y="45" width="23" height="4" rx="2" fill="white"/>
  <rect x="26" y="55" width="23" height="4" rx="2" fill="white"/>
  <rect x="26" y="65" width="23" height="4" rx="2" fill="white"/>
  <rect x="26" y="75" width="15" height="4" rx="2" fill="white"/>
  
  <!-- 传输箭头 -->
  <path d="M60 56 L75 56 L70 50 M75 56 L70 62" stroke="url(#arrowGradient)" stroke-width="4" stroke-linecap="round" stroke-linejoin="round" fill="none"/>
  <path d="M68 72 L83 72 L78 66 M83 72 L78 78" stroke="url(#arrowGradient)" stroke-width="4" stroke-linecap="round" stroke-linejoin="round" fill="none" opacity="0.7"/>
  
  <!-- 右侧存储图标 -->
  <rect x="73" y="35" width="35" height="58" rx="6" fill="rgba(255,255,255,0.15)" stroke="white" stroke-width="3"/>
  <rect x="79" y="45" width="23" height="4" rx="2" fill="white" opacity="0.8"/>
  <rect x="79" y="55" width="23" height="4" rx="2" fill="white" opacity="0.8"/>
  <rect x="79" y="65" width="23" height="4" rx="2" fill="white" opacity="0.8"/>
  <rect x="79" y="75" width="15" height="4" rx="2" fill="white" opacity="0.8"/>
</svg>`;
}

// 生成简单的 PNG 数据（使用 canvas 风格的像素数据）
// 注意：这是一个简化的实现，实际项目中可以使用 sharp 库
function generatePNGData(size) {
  // 创建简单的渐变背景图标
  const canvas = {
    width: size,
    height: size
  };
  
  // 返回一个占位符说明
  return `PNG icon ${size}x${size} - Please use the SVG file or install sharp library to generate PNG`;
}

// 主函数
function main() {
  const iconsDir = path.join(__dirname, 'icons');
  
  // 确保 icons 目录存在
  if (!fs.existsSync(iconsDir)) {
    fs.mkdirSync(iconsDir, { recursive: true });
  }
  
  console.log('🎨 生成缓存传输插件图标...\n');
  
  // 生成 SVG 图标（所有尺寸）
  sizes.forEach(size => {
    const svg = generateSVG(size);
    const svgPath = path.join(iconsDir, `icon${size}.svg`);
    fs.writeFileSync(svgPath, svg);
    console.log(`✅ 已生成: icon${size}.svg`);
  });
  
  console.log('\n📦 图标说明：');
  console.log('  - 使用紫色渐变背景，代表缓存传输');
  console.log('  - 左右两个存储图标表示源和目标');
  console.log('  - 中间箭头表示数据传输');
  console.log('  - 圆角矩形设计，现代简洁风格');
  
  console.log('\n💡 提示：');
  console.log('  已生成 SVG 格式的图标文件');
  console.log('  如需 PNG 格式，可以使用以下方法：');
  console.log('  1. 使用在线 SVG 转 PNG 工具');
  console.log('  2. 安装 sharp 库: npm install sharp');
  console.log('  3. 使用浏览器开发者工具截图');
  
  console.log('\n📝 更新 manifest.json...');
  
  // 读取并更新 manifest.json
  const manifestPath = path.join(__dirname, 'manifest.json');
  if (fs.existsSync(manifestPath)) {
    const manifest = JSON.parse(fs.readFileSync(manifestPath, 'utf8'));
    
    // 更新图标配置
    manifest.icons = {
      "16": "icons/icon16.svg",
      "48": "icons/icon48.svg",
      "128": "icons/icon128.svg"
    };
    
    // 同时保留 action 的图标
    if (manifest.action) {
      manifest.action.default_icon = {
        "16": "icons/icon16.svg",
        "48": "icons/icon48.svg"
      };
    }
    
    fs.writeFileSync(manifestPath, JSON.stringify(manifest, null, 2));
    console.log('✅ manifest.json 已更新');
  }
  
  console.log('\n✨ 图标生成完成！');
}

main();
