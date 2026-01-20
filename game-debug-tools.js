/* 游戏测试和调试工具 */

// 调试工具主类
class GameDebugTools {
  constructor() {
    this.isDevMode = false;
    this.debugPanel = null;
    this.performanceData = {
      memory: [],
      responseTimes: [],
      errors: []
    };
    this.testScenarios = this.getTestScenarios();
    this.init();
  }

  init() {
    // 初始化开发者模式
    this.initDevMode();
    
    // 初始化测试工具
    this.initTestTools();
    
    // 初始化性能监控
    this.initPerformanceMonitoring();
    
    // 初始化数据检查工具
    this.initDataCheckTools();
    
    // 初始化导出工具
    this.initExportTools();
    
    // 创建调试面板
    this.createDebugPanel();
  }

  // 初始化开发者模式
  initDevMode() {
    // 特殊快捷键激活开发者模式 (Ctrl+Shift+D)
    document.addEventListener('keydown', (e) => {
      if (e.ctrlKey && e.shiftKey && e.key === 'D') {
        e.preventDefault();
        this.toggleDevMode();
      }
    });
  }

  // 切换开发者模式
  toggleDevMode() {
    this.isDevMode = !this.isDevMode;
    
    if (this.isDevMode) {
      this.showDebugPanel();
      this.startPerformanceMonitoring();
      Utils.showToast('开发者模式已激活', 'success');
    } else {
      this.hideDebugPanel();
      this.stopPerformanceMonitoring();
      Utils.showToast('开发者模式已关闭', 'info');
    }
  }

  // 创建调试面板
  createDebugPanel() {
    this.debugPanel = document.createElement('div');
    this.debugPanel.className = 'debug-panel';
    this.debugPanel.style.cssText = `
      position: fixed;
      top: 20px;
      right: 20px;
      width: 400px;
      max-height: 80vh;
      background-color: rgba(0, 0, 0, 0.9);
      color: #fff;
      border-radius: 8px;
      padding: 15px;
      box-shadow: 0 4px 20px rgba(0, 0, 0, 0.5);
      z-index: 10000;
      overflow-y: auto;
      display: none;
      font-family: monospace;
      font-size: 12px;
    `;
    
    // 调试面板内容
    this.debugPanel.innerHTML = `
      <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 15px;">
        <h2 style="margin: 0; font-size: 16px; color: #00ff00;">游戏调试工具</h2>
        <button id="close-debug-panel" style="background: #ff4444; color: white; border: none; padding: 5px 10px; border-radius: 4px; cursor: pointer;">关闭</button>
      </div>
      
      <!-- 开发者模式标签页 -->
      <div style="margin-bottom: 15px;">
        <div style="display: flex; gap: 5px; margin-bottom: 10px;">
          <button class="debug-tab active" data-tab="dev">开发者模式</button>
          <button class="debug-tab" data-tab="test">测试工具</button>
          <button class="debug-tab" data-tab="perf">性能监控</button>
          <button class="debug-tab" data-tab="data">数据检查</button>
          <button class="debug-tab" data-tab="export">导出工具</button>
        </div>
        
        <!-- 开发者模式内容 -->
        <div id="dev-tab" class="debug-tab-content active">
          <div style="margin-bottom: 15px;">
            <h3 style="margin: 0 0 10px 0; font-size: 14px;">调试信息</h3>
            <div id="debug-info" style="background: #1a1a1a; padding: 10px; border-radius: 4px; max-height: 200px; overflow-y: auto;">
              调试信息将显示在这里...
            </div>
          </div>
          
          <div style="margin-bottom: 15px;">
            <h3 style="margin: 0 0 10px 0; font-size: 14px;">状态修改工具</h3>
            <div style="display: flex; flex-direction: column; gap: 10px;">
              <div>
                <label style="display: block; margin-bottom: 5px;">游戏天数:</label>
                <input type="number" id="game-day" min="1" max="3650" style="width: 100%; padding: 5px; background: #1a1a1a; border: 1px solid #333; color: white; border-radius: 4px;">
              </div>
              <div>
                <label style="display: block; margin-bottom: 5px;">角色年龄:</label>
                <input type="number" id="char-age" min="1" max="120" style="width: 100%; padding: 5px; background: #1a1a1a; border: 1px solid #333; color: white; border-radius: 4px;">
              </div>
              <div>
                <label style="display: block; margin-bottom: 5px;">角色属性点:</label>
                <input type="number" id="char-points" min="0" max="100" style="width: 100%; padding: 5px; background: #1a1a1a; border: 1px solid #333; color: white; border-radius: 4px;">
              </div>
              <button id="apply-state-changes" style="background: #4CAF50; color: white; border: none; padding: 8px; border-radius: 4px; cursor: pointer;">应用修改</button>
            </div>
          </div>
        </div>
        
        <!-- 测试工具内容 -->
        <div id="test-tab" class="debug-tab-content" style="display: none;">
          <div style="margin-bottom: 15px;">
            <h3 style="margin: 0 0 10px 0; font-size: 14px;">模拟AI回复生成器</h3>
            <div style="display: flex; flex-direction: column; gap: 10px;">
              <textarea id="ai-response-text" placeholder="输入模拟AI回复内容" style="width: 100%; padding: 10px; background: #1a1a1a; border: 1px solid #333; color: white; border-radius: 4px; min-height: 100px;"></textarea>
              <button id="generate-ai-response" style="background: #2196F3; color: white; border: none; padding: 8px; border-radius: 4px; cursor: pointer;">生成模拟回复</button>
            </div>
          </div>
          
          <div style="margin-bottom: 15px;">
            <h3 style="margin: 0 0 10px 0; font-size: 14px;">事件触发器</h3>
            <div style="display: flex; flex-wrap: wrap; gap: 5px;">
              <button class="event-btn" data-event="random">随机事件</button>
              <button class="event-btn" data-event="meeting">遇见NPC</button>
              <button class="event-btn" data-event="gain">获得物品</button>
              <button class="event-btn" data-event="loss">失去物品</button>
              <button class="event-btn" data-event="skill">技能提升</button>
              <button class="event-btn" data-event="relationship">关系变化</button>
            </div>
          </div>
          
          <div>
            <h3 style="margin: 0 0 10px 0; font-size: 14px;">快速测试场景</h3>
            <select id="test-scenario" style="width: 100%; padding: 8px; background: #1a1a1a; border: 1px solid #333; color: white; border-radius: 4px;">
              ${this.testScenarios.map(scenario => `<option value="${scenario.id}">${scenario.name}</option>`).join('')}
            </select>
            <button id="run-test-scenario" style="margin-top: 10px; background: #FF9800; color: white; border: none; padding: 8px; border-radius: 4px; cursor: pointer;">运行测试场景</button>
          </div>
        </div>
        
        <!-- 性能监控内容 -->
        <div id="perf-tab" class="debug-tab-content" style="display: none;">
          <div style="margin-bottom: 15px;">
            <h3 style="margin: 0 0 10px 0; font-size: 14px;">内存使用</h3>
            <canvas id="memory-chart" width="350" height="150"></canvas>
          </div>
          
          <div style="margin-bottom: 15px;">
            <h3 style="margin: 0 0 10px 0; font-size: 14px;">响应时间</h3>
            <canvas id="response-time-chart" width="350" height="150"></canvas>
          </div>
          
          <div>
            <h3 style="margin: 0 0 10px 0; font-size: 14px;">错误日志</h3>
            <div id="error-log" style="background: #1a1a1a; padding: 10px; border-radius: 4px; max-height: 200px; overflow-y: auto;">
              暂无错误日志
            </div>
          </div>
        </div>
        
        <!-- 数据检查内容 -->
        <div id="data-tab" class="debug-tab-content" style="display: none;">
          <div style="margin-bottom: 15px;">
            <h3 style="margin: 0 0 10px 0; font-size: 14px;">数据结构验证</h3>
            <button id="validate-data-structure" style="background: #4CAF50; color: white; border: none; padding: 8px; border-radius: 4px; cursor: pointer;">验证数据结构</button>
            <div id="data-structure-result" style="margin-top: 10px; padding: 10px; background: #1a1a1a; border-radius: 4px;"></div>
          </div>
          
          <div style="margin-bottom: 15px;">
            <h3 style="margin: 0 0 10px 0; font-size: 14px;">一致性检查</h3>
            <button id="check-consistency" style="background: #2196F3; color: white; border: none; padding: 8px; border-radius: 4px; cursor: pointer;">检查一致性</button>
            <div id="consistency-result" style="margin-top: 10px; padding: 10px; background: #1a1a1a; border-radius: 4px;"></div>
          </div>
          
          <div>
            <h3 style="margin: 0 0 10px 0; font-size: 14px;">数据修复</h3>
            <button id="repair-data" style="background: #FF9800; color: white; border: none; padding: 8px; border-radius: 4px; cursor: pointer;">修复数据</button>
            <div id="repair-result" style="margin-top: 10px; padding: 10px; background: #1a1a1a; border-radius: 4px;"></div>
          </div>
        </div>
        
        <!-- 导出工具内容 -->
        <div id="export-tab" class="debug-tab-content" style="display: none;">
          <div style="display: flex; flex-direction: column; gap: 10px;">
            <button id="export-game-state" style="background: #4CAF50; color: white; border: none; padding: 10px; border-radius: 4px; cursor: pointer;">导出游戏状态</button>
            <button id="export-conversation" style="background: #2196F3; color: white; border: none; padding: 10px; border-radius: 4px; cursor: pointer;">导出对话历史</button>
            <button id="generate-stats" style="background: #FF9800; color: white; border: none; padding: 10px; border-radius: 4px; cursor: pointer;">生成统计报告</button>
            <button id="export-all" style="background: #9C27B0; color: white; border: none; padding: 10px; border-radius: 4px; cursor: pointer;">导出所有数据</button>
          </div>
        </div>
      </div>
    `;
    
    document.body.appendChild(this.debugPanel);
    
    // 添加样式
    const style = document.createElement('style');
    style.textContent = `
      .debug-tab {
        background: #333;
        color: white;
        border: none;
        padding: 5px 10px;
        border-radius: 4px;
        cursor: pointer;
        font-size: 12px;
      }
      
      .debug-tab.active {
        background: #00ff00;
        color: black;
      }
      
      .debug-tab-content {
        background: #1a1a1a;
        padding: 15px;
        border-radius: 4px;
      }
      
      .event-btn {
        background: #333;
        color: white;
        border: none;
        padding: 5px 10px;
        border-radius: 4px;
        cursor: pointer;
        font-size: 12px;
      }
      
      .event-btn:hover {
        background: #555;
      }
    `;
    document.head.appendChild(style);
    
    // 绑定事件
    this.bindEvents();
  }
  
  // 绑定事件
  bindEvents() {
    // 关闭调试面板
    document.getElementById('close-debug-panel').addEventListener('click', () => {
      this.hideDebugPanel();
    });
    
    // 标签页切换
    document.querySelectorAll('.debug-tab').forEach(tab => {
      tab.addEventListener('click', (e) => {
        // 移除所有active类
        document.querySelectorAll('.debug-tab').forEach(t => t.classList.remove('active'));
        document.querySelectorAll('.debug-tab-content').forEach(c => c.classList.remove('active'));
        document.querySelectorAll('.debug-tab-content').forEach(c => c.style.display = 'none');
        
        // 添加active类到当前标签页
        e.target.classList.add('active');
        const tabId = e.target.dataset.tab;
        const tabContent = document.getElementById(`${tabId}-tab`);
        tabContent.classList.add('active');
        tabContent.style.display = 'block';
        
        // 如果是性能监控标签，更新图表
        if (tabId === 'perf') {
          this.updatePerformanceCharts();
        }
      });
    });
    
    // 应用状态修改
    document.getElementById('apply-state-changes').addEventListener('click', () => {
      this.applyStateChanges();
    });
    
    // 生成模拟AI回复
    document.getElementById('generate-ai-response').addEventListener('click', () => {
      this.generateAIResponse();
    });
    
    // 事件触发器
    document.querySelectorAll('.event-btn').forEach(btn => {
      btn.addEventListener('click', (e) => {
        const eventType = e.target.dataset.event;
        this.triggerEvent(eventType);
      });
    });
    
    // 运行测试场景
    document.getElementById('run-test-scenario').addEventListener('click', () => {
      this.runTestScenario();
    });
    
    // 数据结构验证
    document.getElementById('validate-data-structure').addEventListener('click', () => {
      this.validateDataStructure();
    });
    
    // 一致性检查
    document.getElementById('check-consistency').addEventListener('click', () => {
      this.checkConsistency();
    });
    
    // 数据修复
    document.getElementById('repair-data').addEventListener('click', () => {
      this.repairData();
    });
    
    // 导出游戏状态
    document.getElementById('export-game-state').addEventListener('click', () => {
      this.exportGameState();
    });
    
    // 导出对话历史
    document.getElementById('export-conversation').addEventListener('click', () => {
      this.exportConversation();
    });
    
    // 生成统计报告
    document.getElementById('generate-stats').addEventListener('click', () => {
      this.generateStats();
    });
    
    // 导出所有数据
    document.getElementById('export-all').addEventListener('click', () => {
      this.exportAllData();
    });
  }
  
  // 显示调试面板
  showDebugPanel() {
    this.debugPanel.style.display = 'block';
    this.updateDebugInfo();
    setInterval(() => {
      this.updateDebugInfo();
    }, 1000);
  }
  
  // 隐藏调试面板
  hideDebugPanel() {
    this.debugPanel.style.display = 'none';
  }
  
  // 更新调试信息
  updateDebugInfo() {
    const debugInfo = document.getElementById('debug-info');
    if (!debugInfo) return;
    
    // 获取游戏状态
    const gameState = window.game ? window.game.gameState : {};
    
    debugInfo.innerHTML = `
      <div style="margin-bottom: 5px;"><strong>游戏状态:</strong></div>
      <div>天数: ${gameState.day || 1}</div>
      <div>年龄: ${gameState.age || 18}</div>
      <div>金钱: ${gameState.money || 0}</div>
      <div>健康: ${gameState.health || 100}</div>
      <div>体力: ${gameState.energy || 100}</div>
      <div>心情: ${gameState.mood || 100}</div>
      <div style="margin: 10px 0 5px 0;"><strong>系统信息:</strong></div>
      <div>当前时间: ${new Date().toLocaleString()}</div>
      <div>内存使用: ${Math.round(performance.memory.usedJSHeapSize / 1024 / 1024)} MB</div>
      <div>FPS: ${this.getFPS()}</div>
      <div>在线状态: ${navigator.onLine ? '在线' : '离线'}</div>
    `;
  }
  
  // 应用状态修改
  applyStateChanges() {
    const gameDay = document.getElementById('game-day').value;
    const charAge = document.getElementById('char-age').value;
    const charPoints = document.getElementById('char-points').value;
    
    if (window.game && window.game.gameState) {
      const gameState = window.game.gameState;
      
      if (gameDay) gameState.day = parseInt(gameDay);
      if (charAge) gameState.age = parseInt(charAge);
      if (charPoints) {
        // 假设属性点存储在某个位置
        if (gameState.attributes) {
          Object.keys(gameState.attributes).forEach(attr => {
            gameState.attributes[attr] = parseInt(charPoints);
          });
        }
      }
      
      Utils.showToast('状态已更新', 'success');
      this.updateDebugInfo();
    }
  }
  
  // 初始化测试工具
  initTestTools() {
    // 这里可以添加测试工具的初始化代码
  }
  
  // 生成模拟AI回复
  generateAIResponse() {
    const responseText = document.getElementById('ai-response-text').value;
    if (!responseText) {
      Utils.showToast('请输入模拟AI回复内容', 'error');
      return;
    }
    
    // 假设游戏中有处理AI回复的函数
    if (window.game && window.game.handleAIResponse) {
      window.game.handleAIResponse(responseText);
      Utils.showToast('模拟AI回复已生成', 'success');
    } else {
      Utils.showToast('游戏中未找到处理AI回复的函数', 'error');
    }
  }
  
  // 触发事件
  triggerEvent(eventType) {
    // 假设游戏中有事件系统
    if (window.game && window.game.triggerEvent) {
      window.game.triggerEvent(eventType);
      Utils.showToast(`事件已触发: ${eventType}`, 'success');
    } else {
      // 模拟事件触发
      const events = {
        random: '发生了一个随机事件',
        meeting: '你遇到了一个陌生人',
        gain: '你获得了一件物品',
        loss: '你失去了一件物品',
        skill: '你的技能得到了提升',
        relationship: '你的人际关系发生了变化'
      };
      
      Utils.showToast(events[eventType] || '事件已触发', 'success');
    }
  }
  
  // 获取测试场景
  getTestScenarios() {
    return [
      { id: 'start', name: '游戏开始场景' },
      { id: 'random_events', name: '随机事件测试' },
      { id: 'npc_interaction', name: 'NPC交互测试' },
      { id: 'skill_gain', name: '技能提升测试' },
      { id: 'relationship', name: '人际关系测试' },
      { id: 'financial', name: '财务系统测试' },
      { id: 'health', name: '健康系统测试' },
      { id: 'energy', name: '体力系统测试' }
    ];
  }
  
  // 运行测试场景
  runTestScenario() {
    const scenarioId = document.getElementById('test-scenario').value;
    const scenario = this.testScenarios.find(s => s.id === scenarioId);
    
    if (window.game && window.game.runTestScenario) {
      window.game.runTestScenario(scenarioId);
      Utils.showToast(`测试场景已运行: ${scenario.name}`, 'success');
    } else {
      // 模拟测试场景运行
      Utils.showToast(`模拟运行测试场景: ${scenario.name}`, 'success');
    }
  }
  
  // 初始化性能监控
  initPerformanceMonitoring() {
    // 监听错误
    window.addEventListener('error', (e) => {
      this.logError(e.error, e.filename, e.lineno, e.colno);
    });
    
    // 监听未捕获的Promise拒绝
    window.addEventListener('unhandledrejection', (e) => {
      this.logError(e.reason, 'Promise', 0, 0);
    });
  }
  
  // 开始性能监控
  startPerformanceMonitoring() {
    // 每5秒记录一次内存使用
    this.performanceInterval = setInterval(() => {
      this.recordMemoryUsage();
    }, 5000);
  }
  
  // 停止性能监控
  stopPerformanceMonitoring() {
    if (this.performanceInterval) {
      clearInterval(this.performanceInterval);
    }
  }
  
  // 记录内存使用
  recordMemoryUsage() {
    if (performance.memory) {
      const memoryData = {
        timestamp: Date.now(),
        used: performance.memory.usedJSHeapSize,
        total: performance.memory.totalJSHeapSize,
        limit: performance.memory.jsHeapSizeLimit
      };
      
      this.performanceData.memory.push(memoryData);
      
      // 只保留最近100条记录
      if (this.performanceData.memory.length > 100) {
        this.performanceData.memory.shift();
      }
    }
  }
  
  // 记录响应时间
  recordResponseTime(operation, time) {
    const responseData = {
      timestamp: Date.now(),
      operation: operation,
      time: time
    };
    
    this.performanceData.responseTimes.push(responseData);
    
    // 只保留最近100条记录
    if (this.performanceData.responseTimes.length > 100) {
      this.performanceData.responseTimes.shift();
    }
  }
  
  // 记录错误日志
  logError(error, filename, lineno, colno) {
    const errorData = {
      timestamp: Date.now(),
      error: error.toString(),
      stack: error.stack,
      filename: filename,
      lineno: lineno,
      colno: colno
    };
    
    this.performanceData.errors.push(errorData);
    
    // 只保留最近50条记录
    if (this.performanceData.errors.length > 50) {
      this.performanceData.errors.shift();
    }
    
    // 更新错误日志显示
    this.updateErrorLog();
  }
  
  // 更新错误日志显示
  updateErrorLog() {
    const errorLog = document.getElementById('error-log');
    if (!errorLog) return;
    
    if (this.performanceData.errors.length === 0) {
      errorLog.innerHTML = '暂无错误日志';
      return;
    }
    
    errorLog.innerHTML = this.performanceData.errors.map(error => {
      const time = new Date(error.timestamp).toLocaleTimeString();
      return `
        <div style="margin-bottom: 10px; padding-bottom: 10px; border-bottom: 1px solid #333;">
          <div style="color: #ff4444;">${time} - ${error.error}</div>
          <div style="font-size: 10px; margin-top: 5px;">${error.filename || '未知文件'}:${error.lineno || 0}:${error.colno || 0}</div>
          <div style="font-size: 10px; margin-top: 5px; color: #888;">${error.stack || '无堆栈信息'}</div>
        </div>
      `;
    }).join('');
    
    // 滚动到底部
    errorLog.scrollTop = errorLog.scrollHeight;
  }
  
  // 更新性能图表
  updatePerformanceCharts() {
    this.updateMemoryChart();
    this.updateResponseTimeChart();
  }
  
  // 更新内存图表
  updateMemoryChart() {
    const canvas = document.getElementById('memory-chart');
    if (!canvas) return;
    
    const ctx = canvas.getContext('2d');
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    
    if (this.performanceData.memory.length < 2) return;
    
    // 绘制内存使用图表
    ctx.strokeStyle = '#00ff00';
    ctx.lineWidth = 2;
    
    // 计算比例
    const maxMemory = Math.max(...this.performanceData.memory.map(m => m.used)) * 1.1;
    const minMemory = Math.min(...this.performanceData.memory.map(m => m.used)) * 0.9;
    const memoryRange = maxMemory - minMemory;
    
    // 绘制线条
    ctx.beginPath();
    this.performanceData.memory.forEach((memory, index) => {
      const x = (index / (this.performanceData.memory.length - 1)) * (canvas.width - 40) + 20;
      const y = canvas.height - 20 - ((memory.used - minMemory) / memoryRange) * (canvas.height - 40);
      
      if (index === 0) {
        ctx.moveTo(x, y);
      } else {
        ctx.lineTo(x, y);
      }
    });
    ctx.stroke();
    
    // 绘制坐标轴
    ctx.strokeStyle = '#555';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(20, 10);
    ctx.lineTo(20, canvas.height - 10);
    ctx.lineTo(canvas.width - 10, canvas.height - 10);
    ctx.stroke();
    
    // 绘制文字
    ctx.fillStyle = '#00ff00';
    ctx.font = '10px monospace';
    ctx.fillText('内存使用 (MB)', 10, 10);
  }
  
  // 更新响应时间图表
  updateResponseTimeChart() {
    const canvas = document.getElementById('response-time-chart');
    if (!canvas) return;
    
    const ctx = canvas.getContext('2d');
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    
    if (this.performanceData.responseTimes.length < 2) return;
    
    // 绘制响应时间图表
    ctx.strokeStyle = '#00aaff';
    ctx.lineWidth = 2;
    
    // 计算比例
    const maxTime = Math.max(...this.performanceData.responseTimes.map(r => r.time)) * 1.1;
    const minTime = Math.min(...this.performanceData.responseTimes.map(r => r.time)) * 0.9;
    const timeRange = maxTime - minTime;
    
    // 绘制线条
    ctx.beginPath();
    this.performanceData.responseTimes.forEach((response, index) => {
      const x = (index / (this.performanceData.responseTimes.length - 1)) * (canvas.width - 40) + 20;
      const y = canvas.height - 20 - ((response.time - minTime) / timeRange) * (canvas.height - 40);
      
      if (index === 0) {
        ctx.moveTo(x, y);
      } else {
        ctx.lineTo(x, y);
      }
    });
    ctx.stroke();
    
    // 绘制坐标轴
    ctx.strokeStyle = '#555';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(20, 10);
    ctx.lineTo(20, canvas.height - 10);
    ctx.lineTo(canvas.width - 10, canvas.height - 10);
    ctx.stroke();
    
    // 绘制文字
    ctx.fillStyle = '#00aaff';
    ctx.font = '10px monospace';
    ctx.fillText('响应时间 (ms)', 10, 10);
  }
  
  // 获取FPS
  getFPS() {
    // 简单的FPS计算
    if (!this.lastTime) this.lastTime = Date.now();
    if (!this.frameCount) this.frameCount = 0;
    
    this.frameCount++;
    const currentTime = Date.now();
    if (currentTime - this.lastTime >= 1000) {
      this.fps = this.frameCount;
      this.frameCount = 0;
      this.lastTime = currentTime;
    }
    
    return this.fps || 0;
  }
  
  // 初始化数据检查工具
  initDataCheckTools() {
    // 这里可以添加数据检查工具的初始化代码
  }
  
  // 验证数据结构
  validateDataStructure() {
    const resultDiv = document.getElementById('data-structure-result');
    if (!resultDiv) return;
    
    const gameState = window.game ? window.game.gameState : {};
    
    // 简单的数据结构验证
    const requiredFields = ['day', 'age', 'health', 'energy', 'mood', 'money'];
    const missingFields = [];
    
    requiredFields.forEach(field => {
      if (gameState[field] === undefined) {
        missingFields.push(field);
      }
    });
    
    if (missingFields.length === 0) {
      resultDiv.innerHTML = '<div style="color: #00ff00;">数据结构验证通过</div>';
      Utils.showToast('数据结构验证通过', 'success');
    } else {
      resultDiv.innerHTML = `<div style="color: #ff4444;">缺少必要字段: ${missingFields.join(', ')}</div>`;
      Utils.showToast('数据结构验证失败', 'error');
    }
  }
  
  // 检查数据一致性
  checkConsistency() {
    const resultDiv = document.getElementById('consistency-result');
    if (!resultDiv) return;
    
    const gameState = window.game ? window.game.gameState : {};
    const inconsistencies = [];
    
    // 检查数值范围
    const ranges = {
      health: [0, 100],
      energy: [0, 100],
      mood: [0, 100],
      age: [1, 120],
      day: [1, Infinity]
    };
    
    Object.keys(ranges).forEach(field => {
      if (gameState[field] !== undefined) {
        const [min, max] = ranges[field];
        if (gameState[field] < min || gameState[field] > max) {
          inconsistencies.push(`${field}: ${gameState[field]} (范围: ${min}-${max})`);
        }
      }
    });
    
    if (inconsistencies.length === 0) {
      resultDiv.innerHTML = '<div style="color: #00ff00;">数据一致性检查通过</div>';
      Utils.showToast('数据一致性检查通过', 'success');
    } else {
      resultDiv.innerHTML = `<div style="color: #ff4444;">数据不一致: ${inconsistencies.join('<br>')}</div>`;
      Utils.showToast('数据一致性检查失败', 'error');
    }
  }
  
  // 修复数据
  repairData() {
    const resultDiv = document.getElementById('repair-result');
    if (!resultDiv) return;
    
    if (window.game && window.game.gameState) {
      const gameState = window.game.gameState;
      let fixedCount = 0;
      
      // 修复数值范围
      const ranges = {
        health: [0, 100],
        energy: [0, 100],
        mood: [0, 100],
        age: [1, 120],
        day: [1, Infinity]
      };
      
      Object.keys(ranges).forEach(field => {
        if (gameState[field] !== undefined) {
          const [min, max] = ranges[field];
          if (gameState[field] < min) {
            gameState[field] = min;
            fixedCount++;
          } else if (gameState[field] > max && max !== Infinity) {
            gameState[field] = max;
            fixedCount++;
          }
        }
      });
      
      // 添加缺失的必要字段
      const requiredFields = ['day', 'age', 'health', 'energy', 'mood', 'money'];
      requiredFields.forEach(field => {
        if (gameState[field] === undefined) {
          const defaults = {
            day: 1,
            age: 18,
            health: 100,
            energy: 100,
            mood: 100,
            money: 0
          };
          gameState[field] = defaults[field];
          fixedCount++;
        }
      });
      
      resultDiv.innerHTML = `<div style="color: #00ff00;">数据修复完成，修复了 ${fixedCount} 个问题</div>`;
      Utils.showToast(`数据修复完成，修复了 ${fixedCount} 个问题`, 'success');
    } else {
      resultDiv.innerHTML = '<div style="color: #ff4444;">无法访问游戏状态</div>';
      Utils.showToast('无法访问游戏状态', 'error');
    }
  }
  
  // 初始化导出工具
  initExportTools() {
    // 这里可以添加导出工具的初始化代码
  }
  
  // 导出游戏状态
  exportGameState() {
    const gameState = window.game ? window.game.gameState : {};
    this.downloadJSON(gameState, 'game-state.json');
    Utils.showToast('游戏状态已导出', 'success');
  }
  
  // 导出对话历史
  exportConversation() {
    // 假设对话历史存储在某个位置
    const conversation = window.game ? (window.game.conversationHistory || []) : [];
    this.downloadJSON(conversation, 'conversation-history.json');
    Utils.showToast('对话历史已导出', 'success');
  }
  
  // 生成统计报告
  generateStats() {
    const gameState = window.game ? window.game.gameState : {};
    
    // 生成统计报告
    const stats = {
      游戏基本信息: {
        总天数: gameState.day || 1,
        当前年龄: gameState.age || 18,
        游戏时长: '未知',
        总交互次数: '未知'
      },
      角色属性: {
        健康值: gameState.health || 100,
        体力值: gameState.energy || 100,
        心情值: gameState.mood || 100,
        金钱: gameState.money || 0
      },
      系统信息: {
        浏览器: navigator.userAgent,
        设备: navigator.platform,
        屏幕分辨率: `${window.screen.width}x${window.screen.height}`,
        内存使用: `${Math.round(performance.memory.usedJSHeapSize / 1024 / 1024)} MB`,
        FPS: this.getFPS()
      }
    };
    
    this.downloadJSON(stats, 'game-stats.json');
    Utils.showToast('统计报告已生成', 'success');
  }
  
  // 导出所有数据
  exportAllData() {
    const gameState = window.game ? window.game.gameState : {};
    const conversation = window.game ? (window.game.conversationHistory || []) : [];
    const stats = {
      gameState: gameState,
      conversation: conversation,
      performance: this.performanceData,
      exportTime: new Date().toISOString()
    };
    
    this.downloadJSON(stats, 'game-all-data.json');
    Utils.showToast('所有数据已导出', 'success');
  }
  
  // 下载JSON文件
  downloadJSON(data, filename) {
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  }
}

// 初始化调试工具
if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', () => {
    window.gameDebugTools = new GameDebugTools();
    console.log('游戏调试工具已加载，按 Ctrl+Shift+D 激活开发者模式');
  });
} else {
  window.gameDebugTools = new GameDebugTools();
  console.log('游戏调试工具已加载，按 Ctrl+Shift+D 激活开发者模式');
}