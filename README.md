# 文字模拟人生游戏

一个基于浏览器的文字模拟人生游戏，具有完整的游戏系统、UI优化、调试工具和帮助系统。

## 项目结构

```
├── dist/                    # 构建输出目录
├── src/                     # 源代码目录
│   ├── core/                # 核心游戏系统
│   │   ├── game-manager.js      # 游戏核心管理器
│   │   ├── character-manager.js  # 角色管理
│   │   ├── world-manager.js      # 世界管理
│   │   ├── story-manager.js      # 故事管理
│   │   └── event-manager.js      # 事件管理
│   ├── config/              # 配置系统
│   │   └── config-manager.js     # 配置管理器
│   ├── ui/                  # UI系统
│   │   ├── ui-manager.js         # UI管理器
│   │   ├── managers/             # UI子管理器
│   │   │   ├── theme-manager.js      # 主题管理
│   │   │   ├── responsive-manager.js # 响应式设计
│   │   │   ├── animation-manager.js  # 动画管理
│   │   │   ├── shortcut-manager.js    # 快捷键管理
│   │   │   └── accessibility-manager.js # 辅助功能
│   │   ├── components/           # UI组件
│   │   └── utils/                # UI工具
│   ├── debug/               # 调试工具
│   │   ├── debug-tools.js        # 调试工具主入口
│   │   ├── components/           # 调试组件
│   │   └── utils/                # 调试工具
│   ├── docs/                # 帮助系统
│   │   ├── help-system.js        # 帮助系统主入口
│   │   ├── components/           # 帮助组件
│   │   └── utils/                # 帮助工具
│   └── main.js              # 主入口文件
├── index.html               # HTML模板
├── package.json             # 项目依赖
├── webpack.config.js        # Webpack配置
└── README.md                # 项目说明文档
```

## 功能特性

### 1. 游戏核心系统
- 完整的角色创建和属性系统
- 动态世界生成和管理
- 故事生成和发展
- 事件系统和随机遭遇
- 游戏存档和加载

### 2. UI优化
- 响应式设计，适配各种设备
- 主题系统（浅色/深色/自动）
- 流畅的动画和过渡效果
- 完整的快捷键系统
- 辅助功能支持

### 3. 调试工具
- 开发者模式和调试面板
- 性能监控和FPS显示
- 数据检查和修复工具
- 游戏状态导出和导入
- 自动化测试工具

### 4. 帮助系统
- 游戏内帮助面板
- 新手引导教程
- 常见问题解答
- 游戏指南和攻略
- 快捷键帮助

## 技术栈

- **前端框架**: 原生JavaScript (ES6+)
- **构建工具**: Webpack 5
- **样式**: CSS3 (自定义属性、Flexbox、Grid)
- **存储**: LocalStorage, LocalForage
- **开发工具**: ESLint

## 快速开始

### 安装依赖

```bash
npm install
```

### 开发模式

```bash
npm run dev
```

这将启动开发服务器，默认在 http://localhost:3000 打开游戏。

### 构建生产版本

```bash
npm run build
```

构建后的文件将输出到 `dist/` 目录。

### 构建开发版本

```bash
npm run build:dev
```

### 代码检查

```bash
npm run lint
```

### 代码修复

```bash
npm run lint:fix
```

## 游戏控制

### 键盘快捷键

| 快捷键 | 功能 |
|--------|------|
| F1 / Ctrl+Shift+H | 显示/隐藏帮助面板 |
| F12 / Ctrl+Shift+D | 显示/隐藏调试面板 |
| F3 | 显示/隐藏FPS计数器 |
| Ctrl+Shift+M | 切换开发者模式 |
| Ctrl+Shift+T | 切换教程显示 |
| N | 下一个教程步骤 |
| P | 上一个教程步骤 |
| Escape | 跳过当前教程/关闭模态框 |

### 调试命令

在开发者模式下，可以使用控制台执行调试命令：

```javascript
// 显示帮助
window.gameApp.getDebugTools().executeCommand('help');

// 保存游戏
window.gameApp.getDebugTools().executeCommand('save', ['quick_save']);

// 加载游戏
window.gameApp.getDebugTools().executeCommand('load', ['quick_save']);

// 跳转到指定场景
window.gameApp.getDebugTools().executeCommand('goto', ['world-map']);

// 推进时间
window.gameApp.getDebugTools().executeCommand('time', ['1', '0', '0']); // 推进1年

// 显示性能报告
window.gameApp.getDebugTools().executeCommand('performance');

// 检查游戏数据
window.gameApp.getDebugTools().executeCommand('datacheck');

// 导出游戏数据
window.gameApp.getDebugTools().executeCommand('export', ['all']);

// 运行测试
window.gameApp.getDebugTools().executeCommand('test', ['all']);
```

## 开发指南

### 代码规范

- 使用ES6+语法
- 遵循ESLint规则
- 使用模块化设计
- 代码注释清晰

### 调试工具使用

1. 按 `Ctrl+Shift+M` 启用开发者模式
2. 按 `F12` 或 `Ctrl+Shift+D` 显示调试面板
3. 在调试面板中可以查看和修改游戏状态
4. 使用性能监控查看FPS和资源使用情况
5. 使用数据检查工具验证游戏数据完整性

### 主题系统

游戏支持三种主题模式：

- 浅色主题
- 深色主题
- 自动（根据系统设置）

可以在游戏设置中切换主题，或使用代码：

```javascript
// 设置主题
window.gameApp.getUIManager().setTheme('dark');

// 切换主题
window.gameApp.getUIManager().toggleTheme();
```

### 响应式设计

游戏使用CSS媒体查询和JavaScript检测来实现响应式设计：

- 移动端 (< 768px)
- 平板设备 (768px - 1200px)
- 桌面设备 (> 1200px)

### 辅助功能

游戏支持多种辅助功能：

- 键盘导航
- 屏幕阅读器支持
- 高对比度模式
- 减少动画选项
- 字体大小调整

## 配置管理

游戏配置分为三级：

1. **默认配置**：内置在代码中的默认值
2. **环境配置**：根据运行环境自动调整
3. **用户配置**：用户在游戏中设置的偏好

配置可以通过代码访问：

```javascript
// 获取配置
const theme = window.gameApp.getConfigManager().getConfig('ui.theme');

// 设置配置
window.gameApp.getConfigManager().setConfig('ui.theme', 'dark');

// 获取完整配置
const allConfig = window.gameApp.getConfigManager().getConfig();
```

## 帮助系统

游戏包含完整的帮助系统：

1. **新手教程**：首次游戏时自动显示
2. **帮助面板**：包含游戏指南、FAQ和快捷键说明
3. **上下文帮助**：根据当前场景显示相关帮助
4. **游戏内提示**：关键操作的提示信息

## 性能优化

- 懒加载资源
- 事件委托
- 节流和防抖
- Webpack代码分割
- 资源压缩和优化

## 浏览器兼容性

- Chrome 80+
- Firefox 75+
- Safari 13+
- Edge 80+

## 许可证

MIT License

## 贡献

欢迎提交Issue和Pull Request！

## 开发团队

- 游戏设计：XXX
- 前端开发：XXX
- UI设计：XXX
- 测试：XXX

## 联系方式

如有问题或建议，请通过以下方式联系：

- Email: xxx@example.com
- GitHub: https://github.com/xxx/xxx

## 更新日志

### v1.0.0
- 初始版本发布
- 完整的游戏核心系统
- UI优化和响应式设计
- 调试工具集
- 帮助系统

---

**开始你的人生之旅！** 🚀
