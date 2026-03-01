# 缓存传输工具 - Chrome浏览器扩展

一个功能强大的Chrome浏览器扩展，用于复制当前域名的缓存（LocalStorage、SessionStorage、Cookies）并写入到目标域名。

## ✨ 功能特性

- ✅ **复制缓存** - 一键复制当前页面的所有缓存数据
- ✅ **粘贴缓存** - 将复制的缓存写入到指定的目标域名
- ✅ **清除缓存** - 快速清除当前页面的所有缓存
- ✅ **支持多种缓存类型** - LocalStorage、SessionStorage、Cookies
- ✅ **跨域名传输** - 支持在不同域名之间传输缓存数据
- ✅ **现代化UI** - 美观的用户界面，带有动画效果
- ✅ **实时反馈** - 操作状态实时显示，成功/失败一目了然

## 📁 项目结构

```
cache-transfer-extension/
├── manifest.json          # 扩展配置文件
├── popup.html            # 弹出窗口界面
├── popup.js              # 弹出窗口逻辑
├── content.js            # 内容脚本（处理LocalStorage/SessionStorage）
├── background.js         # 后台脚本（处理Cookies）
├── icons/                # 图标文件夹
│   ├── icon16.png        # 16x16 图标
│   ├── icon48.png        # 48x48 图标
│   └── icon128.png       # 128x128 图标
└── README.md             # 说明文档
```

## 🚀 安装方法

### 方法一：开发者模式安装（推荐）

1. **打开Chrome扩展管理页面**
   - 在Chrome地址栏输入：`chrome://extensions/`
   - 或者点击菜单 → 更多工具 → 扩展程序

2. **开启开发者模式**
   - 在页面右上角找到「开发者模式」开关
   - 将其打开

3. **加载扩展**
   - 点击左上角的「加载已解压的扩展程序」按钮
   - 选择本项目所在的文件夹 `/Users/makshi/公司项目/demo/cache`
   - 扩展会自动加载并显示在扩展列表中

4. **固定扩展图标**（可选）
   - 点击Chrome工具栏的扩展图标（拼图图标）
   - 找到「缓存传输工具」
   - 点击图钉图标将其固定到工具栏

### 方法二：打包安装

1. 在 `chrome://extensions/` 页面
2. 点击「打包扩展程序」
3. 选择扩展文件夹
4. 生成 `.crx` 文件后拖拽到扩展页面安装

## 📖 使用指南

### 1. 复制缓存

1. 在浏览器中打开想要复制缓存的网站
2. 点击工具栏中的扩展图标（缓存传输工具）
3. 在弹出窗口中查看当前域名
4. 点击「复制缓存」按钮
5. 等待提示「成功复制 X 个缓存项」

**复制的缓存包括：**
- LocalStorage 数据
- SessionStorage 数据
- Cookies

### 2. 粘贴缓存

1. 在「目标域名」输入框中输入目标域名
   - 例如：`example.com` 或 `https://example.com`
2. 点击「粘贴缓存」按钮
3. 扩展会自动打开或切换到目标域名页面
4. 等待页面加载完成
5. 缓存会自动写入目标页面
6. 等待提示「成功写入 X 个缓存项到 [域名]」

### 3. 清除缓存

1. 在浏览器中打开想要清除缓存的网站
2. 点击扩展图标
3. 点击「清除缓存」按钮
4. 等待提示「成功清除所有缓存」

## ⚠️ 注意事项

### 安全与隐私

1. **敏感信息** - 缓存可能包含登录凭证、个人数据等敏感信息，请谨慎使用
2. **可信域名** - 只在可信的域名之间传输缓存，避免信息泄露
3. **HTTPS优先** - 建议只在HTTPS网站之间传输缓存，确保数据安全
4. **及时清除** - 使用完成后，建议清除复制的缓存数据

### 技术限制

1. **HttpOnly Cookies** - 标记为HttpOnly的Cookie无法通过JavaScript访问，因此无法复制
2. **Secure Cookies** - 标记为Secure的Cookie只能在HTTPS连接中传输
3. **SameSite限制** - 某些Cookie可能有SameSite限制，跨域传输可能失败
4. **特殊页面** - 无法在Chrome内部页面（chrome://）、扩展页面等特殊页面使用
5. **跨域策略** - 浏览器的安全策略可能限制某些跨域操作

### 使用建议

1. **刷新页面** - 如果在使用过程中遇到问题，尝试刷新页面后重试
2. **等待加载** - 粘贴缓存时，确保目标页面已完全加载
3. **检查域名** - 确保输入的目标域名正确无误
4. **查看日志** - 可以打开开发者工具（F12）查看控制台日志，了解详细操作信息

## 🔧 故障排除

### 常见问题

#### Q: 点击按钮没有反应？
**A:** 
- 确保当前页面不是Chrome内部页面（如chrome://settings）
- 尝试刷新页面后重试
- 检查扩展是否有错误：在 `chrome://extensions/` 页面查看扩展详情

#### Q: 复制缓存后粘贴失败？
**A:**
- 确保目标域名输入正确
- 确保目标页面已经完全加载
- 某些网站的Cookie可能有安全限制，无法跨域复制

#### Q: Cookies没有完全复制？
**A:**
- HttpOnly标记的Cookie无法通过扩展访问
- Secure标记的Cookie只能在HTTPS网站之间传输
- 某些Cookie可能有SameSite=Strict限制

#### Q: 扩展图标不显示？
**A:**
- 点击Chrome工具栏的扩展图标（拼图图标）
- 找到「缓存传输工具」并点击图钉图标固定

#### Q: 如何查看详细日志？
**A:**
1. 在 `chrome://extensions/` 页面
2. 找到「缓存传输工具」
3. 点击「背景页」链接（如果有）
4. 在开发者工具中查看Console日志

### 错误代码

| 错误信息 | 可能原因 | 解决方案 |
|---------|---------|---------|
| 无法获取当前标签页 | 扩展权限问题 | 重新加载扩展 |
| 请刷新页面后重试 | Content Script未加载 | 刷新页面 |
| 页面不支持此操作 | 特殊页面限制 | 切换到普通网页 |
| 设置Cookie失败 | 安全策略限制 | 检查Cookie属性 |

## 🛠️ 开发说明

### 技术栈

- **Manifest V3** - Chrome扩展最新版本
- **Chrome APIs**:
  - `chrome.storage` - 数据存储
  - `chrome.tabs` - 标签页管理
  - `chrome.cookies` - Cookie操作
  - `chrome.scripting` - 脚本注入
- **原生JavaScript** - 无外部依赖

### 核心逻辑

1. **Popup** (`popup.js`)
   - 用户界面交互
   - 调用Chrome APIs
   - 状态管理

2. **Content Script** (`content.js`)
   - 在网页上下文中运行
   - 操作LocalStorage和SessionStorage
   - 与Background通信

3. **Background** (`background.js`)
   - Service Worker
   - 处理Cookie操作
   - 跨标签页通信

### 扩展权限说明

```json
{
  "permissions": [
    "storage",      // 存储复制的缓存
    "activeTab",    // 访问当前标签页
    "scripting",    // 注入脚本
    "tabs",         // 管理标签页
    "cookies"       // 操作Cookies
  ],
  "host_permissions": [
    "<all_urls>"    // 访问所有网站
  ]
}
```

## 📄 许可证

MIT License

## 📝 更新日志

### v1.0.0 (2024)
- ✨ 初始版本发布
- ✨ 支持LocalStorage、SessionStorage、Cookies的复制和传输
- ✨ 支持清除缓存功能
- ✨ 现代化UI设计
- ✨ 完整的错误处理和状态反馈

## 🤝 贡献

欢迎提交Issue和Pull Request！

## 📧 联系方式

如有问题或建议，请通过以下方式联系：
- 提交GitHub Issue
- 发送邮件

---

**注意：** 使用本扩展时请遵守相关网站的服务条款和隐私政策。开发者不对因使用本扩展造成的任何损失负责。