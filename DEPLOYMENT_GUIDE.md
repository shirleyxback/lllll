# 文字模拟人生游戏 - 部署指南

## 1. 本地运行指南

### 1.1 环境要求

| 环境 | 版本要求 | 说明 |
|------|----------|------|
| Node.js | 14.0+ | 用于运行npm命令和构建工具 |
| npm | 6.0+ | 用于安装依赖包 |
| 现代浏览器 | Chrome 80+, Firefox 75+, Safari 13+, Edge 80+ | 用于运行游戏 |
| 操作系统 | Windows 10+, macOS 10.15+, Linux (Ubuntu 18.04+) | 支持的操作系统 |

### 1.2 启动步骤

#### 1.2.1 安装依赖

打开终端，进入项目根目录，执行以下命令安装依赖：

```bash
npm install
```

#### 1.2.2 启动开发服务器

执行以下命令启动开发服务器：

```bash
npm run dev
```

开发服务器将自动打开浏览器，默认访问地址为 `http://localhost:3000`。

#### 1.2.3 构建生产版本

执行以下命令构建生产版本：

```bash
npm run build
```

构建完成后，生成的文件将位于 `dist/` 目录。

#### 1.2.4 本地预览生产版本

你可以使用任何静态文件服务器预览生产版本，例如使用 `serve` 工具：

```bash
npx serve dist
```

### 1.3 常见问题解决

#### 1.3.1 端口被占用

如果端口 3000 被占用，你可以在 `webpack.config.js` 中修改端口：

```javascript
// 在 webpack.config.js 中修改 devServer.port
devServer: {
    // ...
    port: 3001, // 修改为其他端口
    // ...
}
```

#### 1.3.2 依赖安装失败

- 确保 Node.js 和 npm 版本符合要求
- 尝试清理 npm 缓存：`npm cache clean --force`
- 尝试使用 cnpm 或 yarn 安装依赖
- 检查网络连接是否正常

#### 1.3.3 构建失败

- 检查代码中是否有语法错误
- 检查依赖是否安装完整
- 尝试删除 `node_modules` 目录并重新安装依赖

#### 1.3.4 浏览器无法访问

- 检查防火墙设置，确保端口 3000 允许访问
- 检查本地网络设置
- 尝试使用不同的浏览器

## 2. Web服务器部署

### 2.1 静态文件部署

游戏构建完成后，`dist/` 目录包含了所有需要部署的静态文件。你可以将这些文件部署到任何支持静态文件的 Web 服务器上。

#### 2.1.1 使用 Nginx 部署

1. 安装 Nginx
2. 配置 Nginx 虚拟主机：

```nginx
server {
    listen 80;
    server_name your-domain.com;
    root /path/to/your/project/dist;
    index index.html;

    location / {
        try_files $uri $uri/ /index.html;
    }

    location ~* \.(js|css|png|jpg|jpeg|gif|ico|svg|woff|woff2|eot|ttf|otf)$ {
        expires 1y;
        add_header Cache-Control "public, immutable";
    }
}
```

3. 重启 Nginx 服务

#### 2.1.2 使用 Apache 部署

1. 安装 Apache
2. 配置 Apache 虚拟主机：

```apache
<VirtualHost *:80>
    ServerName your-domain.com
    DocumentRoot /path/to/your/project/dist
    <Directory /path/to/your/project/dist>
        AllowOverride All
        Require all granted
        FallbackResource /index.html
    </Directory>
</VirtualHost>
```

3. 重启 Apache 服务

#### 2.1.3 使用 GitHub Pages 部署

1. 创建一个 GitHub 仓库
2. 将构建后的文件推送到仓库的 `gh-pages` 分支
3. 在仓库设置中启用 GitHub Pages

#### 2.1.4 使用 Vercel / Netlify 部署

1. 连接你的 GitHub 仓库到 Vercel 或 Netlify
2. 配置构建命令：`npm run build`
3. 配置输出目录：`dist`
4. 部署项目

### 2.2 配置说明

#### 2.2.1 环境变量配置

你可以在项目根目录创建 `.env` 文件来配置环境变量：

```env
# 开发环境
NODE_ENV=development
API_BASE_URL=http://localhost:3001/api

# 生产环境
# NODE_ENV=production
# API_BASE_URL=https://api.your-domain.com
```

#### 2.2.2 Webpack 配置

主要配置文件：`webpack.config.js`

- 入口文件：`src/main.js`
- 输出目录：`dist/`
- 开发服务器端口：`3000`

#### 2.2.3 游戏配置

游戏配置文件：`src/config/config-manager.js`

- 主题设置
- 语言设置
- 性能设置
- 开发者选项

### 2.3 安全注意事项

#### 2.3.1 HTTPS 配置

- 建议使用 HTTPS 协议部署游戏
- 配置 SSL 证书（可使用 Let's Encrypt 获取免费证书）

#### 2.3.2 CORS 配置

如果 API 服务器与游戏部署在不同域名下，需要配置 CORS：

```nginx
add_header Access-Control-Allow-Origin *;
add_header Access-Control-Allow-Methods 'GET, POST, PUT, DELETE, OPTIONS';
add_header Access-Control-Allow-Headers 'DNT,X-Mx-ReqToken,Keep-Alive,User-Agent,X-Requested-With,If-Modified-Since,Cache-Control,Content-Type,Authorization';
```

#### 2.3.3 防止 XSS 攻击

- 游戏使用现代浏览器的安全特性
- 确保所有输入都经过验证和转义
- 使用 CSP (Content Security Policy) 头：

```nginx
add_header Content-Security-Policy "default-src 'self'; script-src 'self' 'unsafe-inline' 'unsafe-eval'; style-src 'self' 'unsafe-inline'; img-src 'self' data:;" always;
```

#### 2.3.4 防止 CSRF 攻击

- 游戏使用本地存储，不存在 CSRF 风险
- 如果你添加了服务器交互，建议实现 CSRF 保护

## 3. 浏览器兼容性

### 3.1 支持的浏览器列表

| 浏览器 | 最低版本 | 支持状态 |
|--------|----------|----------|
| Chrome | 80 | 完全支持 |
| Firefox | 75 | 完全支持 |
| Safari | 13 | 完全支持 |
| Edge | 80 | 完全支持 |
| IE | 不支持 | 不推荐使用 |

### 3.2 兼容性处理

#### 3.2.1 自动降级

游戏会自动检测浏览器特性并进行降级处理：
- 如果不支持 CSS Grid，会使用 Flexbox 布局
- 如果不支持 CSS 变量，会使用静态样式
- 如果不支持 Web Animations API，会使用 CSS 过渡
- 如果不支持 LocalStorage，会使用 Cookie 存储

#### 3.2.2 现代浏览器特性检测

游戏使用特性检测来确保兼容性：

```javascript
// 检测 CSS 变量支持
const supportsCSSVariables = window.CSS && window.CSS.supports && window.CSS.supports('--a', 0);

// 检测 Web Animations API 支持
const supportsWebAnimations = 'animate' in document.createElement('div');

// 检测 LocalStorage 支持
const supportsLocalStorage = typeof Storage !== 'undefined';
```

### 3.3 降级方案

#### 3.3.1 旧浏览器提示

如果用户使用不支持的浏览器，游戏会显示友好的提示信息：

```html
<div class="browser-not-supported">
    <h2>您的浏览器不支持此游戏</h2>
    <p>建议使用以下浏览器：</p>
    <ul>
        <li>Chrome 80+</li>
        <li>Firefox 75+</li>
        <li>Safari 13+</li>
        <li>Edge 80+</li>
    </ul>
</div>
```

#### 3.3.2 简化版游戏

对于不支持现代浏览器特性的用户，可以提供一个简化版游戏：
- 移除动画效果
- 使用基础 CSS 布局
- 简化交互逻辑

## 4. 更新和维护

### 4.1 数据迁移指南

#### 4.1.1 本地存储迁移

游戏使用 LocalStorage 存储用户数据。如果数据结构发生变化，需要进行迁移：

1. 在游戏启动时检查数据版本
2. 如果版本不匹配，执行迁移脚本
3. 迁移完成后更新版本号

示例迁移脚本：

```javascript
function migrateData() {
    const version = localStorage.getItem('gameDataVersion') || '0.0.0';
    
    if (version < '1.0.0') {
        // 从旧版本迁移
        const oldData = localStorage.getItem('oldGameData');
        if (oldData) {
            // 转换数据格式
            const newData = convertOldDataToNewFormat(JSON.parse(oldData));
            localStorage.setItem('gameData', JSON.stringify(newData));
            localStorage.removeItem('oldGameData');
        }
    }
    
    // 更新版本号
    localStorage.setItem('gameDataVersion', '1.0.0');
}
```

#### 4.1.2 服务器数据迁移

如果使用服务器存储，需要：
1. 创建数据库迁移脚本
2. 在部署时执行迁移
3. 备份原始数据

### 4.2 版本升级说明

#### 4.2.1 升级步骤

1. 备份当前项目和数据
2. 更新代码到新版本
3. 安装新的依赖：`npm install`
4. 构建项目：`npm run build`
5. 部署新的构建文件
6. 执行数据迁移（如果需要）
7. 验证游戏是否正常运行

#### 4.2.2 版本兼容性

- 主要版本升级（1.x.x → 2.x.x）：可能包含不兼容的变化
- 次要版本升级（1.0.x → 1.1.x）：向下兼容
- 补丁版本升级（1.0.0 → 1.0.1）：仅包含bug修复

### 4.3 备份策略

#### 4.3.1 数据备份

- 定期备份用户数据
- 备份频率：每天一次
- 备份方式：
  - 本地备份：`npm run backup`
  - 云备份：使用云存储服务
  - 自动备份：设置定时任务

#### 4.3.2 代码备份

- 使用 Git 进行版本控制
- 定期推送到远程仓库
- 为每个版本创建标签：`git tag v1.0.0`

#### 4.3.3 恢复流程

1. 停止当前服务
2. 恢复数据备份
3. 恢复代码到对应版本
4. 启动服务
5. 验证恢复是否成功

## 5. 监控和日志

### 5.1 性能监控

- 使用浏览器开发者工具监控性能
- 集成第三方监控工具（如 Google Analytics、Sentry）
- 监控关键指标：
  - 页面加载时间
  - 游戏启动时间
  - FPS 稳定度
  - 内存使用情况

### 5.2 错误日志

- 前端错误监控：使用 Sentry 或 Bugsnag
- 后端错误日志：记录到文件或日志服务
- 用户反馈：添加反馈表单收集问题

## 6. 常见问题

### 6.1 游戏无法启动

- 检查浏览器控制台是否有错误
- 清除浏览器缓存和 cookie
- 尝试使用无痕模式
- 更新浏览器到最新版本

### 6.2 游戏卡顿

- 关闭其他占用资源的程序
- 降低游戏画质设置
- 关闭浏览器扩展
- 检查网络连接

### 6.3 数据丢失

- 检查浏览器是否支持 LocalStorage
- 确保浏览器允许使用 LocalStorage
- 定期备份游戏数据

### 6.4 声音问题

- 检查浏览器声音设置
- 检查系统声音设置
- 尝试刷新页面

## 7. 联系支持

如果遇到其他问题，可以通过以下方式联系支持：

- 邮箱：support@your-game.com
- GitHub Issues：https://github.com/your-game/repo/issues
- 社区论坛：https://forum.your-game.com

## 8. 部署清单

### 8.1 部署前检查
- [ ] 环境变量配置正确
- [ ] 依赖已更新到最新版本
- [ ] 代码已通过测试
- [ ] 数据已备份
- [ ] 服务器资源充足

### 8.2 部署后验证
- [ ] 游戏可以正常访问
- [ ] 游戏可以正常启动
- [ ] 数据可以正常保存和加载
- [ ] 功能可以正常使用
- [ ] 性能符合要求

## 9. 附录

### 9.1 常用命令

| 命令 | 说明 |
|------|------|
| `npm install` | 安装依赖 |
| `npm run dev` | 启动开发服务器 |
| `npm run build` | 构建生产版本 |
| `npm run build:dev` | 构建开发版本 |
| `npm run lint` | 检查代码规范 |
| `npm run lint:fix` | 修复代码规范问题 |

### 9.2 配置文件

| 文件名 | 说明 |
|--------|------|
| `package.json` | 项目依赖和脚本 |
| `webpack.config.js` | Webpack 配置 |
| `.eslintrc.js` | ESLint 配置 |
| `.env` | 环境变量 |

### 9.3 目录结构

```
├── dist/                    # 构建输出目录
├── src/                     # 源代码目录
├── index.html               # HTML 模板
├── package.json             # 项目依赖
├── webpack.config.js        # Webpack 配置
├── README.md                # 项目说明
└── DEPLOYMENT_GUIDE.md       # 部署指南
```

---

**部署完成后，你的游戏就可以在互联网上访问了！祝你游戏开发顺利！** 🎮