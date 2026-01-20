/* 游戏UI优化JavaScript文件 */

// 工具函数
const Utils = {
  // 防抖函数
  debounce: (func, wait) => {
    let timeout;
    return function executedFunction(...args) {
      const later = () => {
        clearTimeout(timeout);
        func(...args);
      };
      clearTimeout(timeout);
      timeout = setTimeout(later, wait);
    };
  },

  // 节流函数
  throttle: (func, limit) => {
    let inThrottle;
    return function() {
      const args = arguments;
      const context = this;
      if (!inThrottle) {
        func.apply(context, args);
        inThrottle = true;
        setTimeout(() => inThrottle = false, limit);
      }
    };
  },

  // 本地存储工具
  storage: {
    get: (key, defaultValue = null) => {
      try {
        const item = localStorage.getItem(key);
        return item ? JSON.parse(item) : defaultValue;
      } catch (error) {
        console.error('Error reading from localStorage:', error);
        return defaultValue;
      }
    },
    set: (key, value) => {
      try {
        localStorage.setItem(key, JSON.stringify(value));
      } catch (error) {
        console.error('Error writing to localStorage:', error);
      }
    },
    remove: (key) => {
      try {
        localStorage.removeItem(key);
      } catch (error) {
        console.error('Error removing from localStorage:', error);
      }
    }
  },

  // 创建消息提示
  showToast: (message, type = 'info') => {
    const toast = document.createElement('div');
    toast.className = `toast ${type}`;
    toast.textContent = message;
    document.body.appendChild(toast);
    
    setTimeout(() => {
      toast.remove();
    }, 3000);
  },

  // 检测设备类型
  isMobile: () => {
    return /Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(navigator.userAgent);
  },

  // 检测触摸设备
  isTouchDevice: () => {
    return 'ontouchstart' in window || navigator.maxTouchPoints > 0;
  },

  // 获取屏幕方向
  getScreenOrientation: () => {
    return window.innerWidth > window.innerHeight ? 'landscape' : 'portrait';
  }
};

// 主题管理器
class ThemeManager {
  constructor() {
    this.currentTheme = Utils.storage.get('theme', 'light');
    this.fontSize = Utils.storage.get('fontSize', 'normal');
    this.init();
  }

  init() {
    // 应用保存的主题和字体大小
    this.applyTheme(this.currentTheme);
    this.applyFontSize(this.fontSize);
    
    // 创建主题切换按钮
    this.createThemeToggle();
    
    // 监听系统主题变化
    this.listenForSystemThemeChanges();
  }

  createThemeToggle() {
    // 创建主题切换按钮
    const themeToggle = document.createElement('button');
    themeToggle.className = 'theme-toggle';
    themeToggle.innerHTML = '🌙';
    themeToggle.title = '切换主题';
    document.body.appendChild(themeToggle);

    // 创建主题选择器
    const themeSelector = document.createElement('div');
    themeSelector.className = 'theme-selector';
    themeSelector.innerHTML = `
      <button class="theme-option" data-theme="light">浅色主题</button>
      <button class="theme-option" data-theme="dark">深色主题</button>
      <button class="theme-option" data-theme="high-contrast">高对比度主题</button>
      <div style="margin: 10px 0 5px;"><strong>字体大小</strong></div>
      <button class="font-size-option" data-size="small">小</button>
      <button class="font-size-option" data-size="normal">中</button>
      <button class="font-size-option" data-size="large">大</button>
      <button class="font-size-option" data-size="xlarge">超大</button>
    `;
    document.body.appendChild(themeSelector);

    // 主题切换按钮点击事件
    themeToggle.addEventListener('click', () => {
      themeSelector.classList.toggle('show');
    });

    // 点击页面其他地方关闭主题选择器
    document.addEventListener('click', (e) => {
      if (!themeToggle.contains(e.target) && !themeSelector.contains(e.target)) {
        themeSelector.classList.remove('show');
      }
    });

    // 主题选项点击事件
    themeSelector.querySelectorAll('.theme-option').forEach(option => {
      option.addEventListener('click', (e) => {
        const theme = e.target.dataset.theme;
        this.applyTheme(theme);
        themeSelector.classList.remove('show');
      });
    });

    // 字体大小选项点击事件
    themeSelector.querySelectorAll('.font-size-option').forEach(option => {
      option.addEventListener('click', (e) => {
        const size = e.target.dataset.size;
        this.applyFontSize(size);
        themeSelector.classList.remove('show');
      });
    });
  }

  applyTheme(theme) {
    this.currentTheme = theme;
    document.documentElement.setAttribute('data-theme', theme);
    
    // 更新主题切换按钮图标
    const themeToggle = document.querySelector('.theme-toggle');
    if (themeToggle) {
      themeToggle.innerHTML = theme === 'dark' ? '☀️' : '🌙';
    }
    
    // 保存主题设置
    Utils.storage.set('theme', theme);
    
    // 显示切换成功提示
    Utils.showToast(`已切换到${theme === 'light' ? '浅色' : theme === 'dark' ? '深色' : '高对比度'}主题`);
  }

  applyFontSize(size) {
    this.fontSize = size;
    
    // 移除所有字体大小类
    document.body.className = document.body.className.replace(/font-size-\w+/g, '');
    
    // 添加新的字体大小类
    if (size !== 'normal') {
      document.body.classList.add(`font-size-${size}`);
    }
    
    // 保存字体大小设置
    Utils.storage.set('fontSize', size);
    
    // 显示切换成功提示
    Utils.showToast(`已调整字体大小为${size === 'small' ? '小' : size === 'normal' ? '中' : size === 'large' ? '大' : '超大'}`);
  }

  listenForSystemThemeChanges() {
    // 监听系统主题变化
    window.matchMedia('(prefers-color-scheme: dark)').addEventListener('change', (e) => {
      // 只有在用户未手动设置主题时，才跟随系统主题变化
      if (Utils.storage.get('theme') === 'auto') {
        this.applyTheme(e.matches ? 'dark' : 'light');
      }
    });
  }
}

// 快捷键管理器
class ShortcutManager {
  constructor() {
    this.shortcuts = {
      // 默认快捷键
      'ArrowLeft': () => this.navigateTabs('prev'),
      'ArrowRight': () => this.navigateTabs('next'),
      'Enter': () => this.submitInput(),
      'Escape': () => this.closeModals(),
      'F1': () => this.showShortcutHelp(),
      'Ctrl+K': () => this.focusInput(),
      'Ctrl+Shift+T': () => this.toggleTheme(),
      'Ctrl+/': () => this.showShortcutHelp()
    };
    
    // 自定义快捷键
    this.customShortcuts = Utils.storage.get('customShortcuts', {});
    
    this.init();
  }

  init() {
    // 创建快捷键帮助面板
    this.createShortcutHelpPanel();
    
    // 监听键盘事件
    this.listenForKeyboardEvents();
  }

  createShortcutHelpPanel() {
    const shortcutHelp = document.createElement('div');
    shortcutHelp.className = 'shortcut-help-panel';
    shortcutHelp.innerHTML = `
      <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 20px;">
        <h2>快捷键帮助</h2>
        <button class="btn btn-secondary" id="close-shortcut-help" style="font-size: 14px; padding: 6px 12px;">关闭</button>
      </div>
      <div class="shortcut-grid">
        <div class="shortcut-category">
          <h3>导航</h3>
          <div class="shortcut-item"><span class="shortcut-key">←</span><span>上一个标签页</span></div>
          <div class="shortcut-item"><span class="shortcut-key">→</span><span>下一个标签页</span></div>
        </div>
        <div class="shortcut-category">
          <h3>输入</h3>
          <div class="shortcut-item"><span class="shortcut-key">Enter</span><span>提交输入</span></div>
          <div class="shortcut-item"><span class="shortcut-key">Ctrl+K</span><span>聚焦输入框</span></div>
        </div>
        <div class="shortcut-category">
          <h3>界面</h3>
          <div class="shortcut-item"><span class="shortcut-key">F1</span><span>显示快捷键帮助</span></div>
          <div class="shortcut-item"><span class="shortcut-key">Ctrl+/</span><span>显示快捷键帮助</span></div>
          <div class="shortcut-item"><span class="shortcut-key">Ctrl+Shift+T</span><span>切换主题</span></div>
          <div class="shortcut-item"><span class="shortcut-key">Escape</span><span>关闭弹窗</span></div>
        </div>
      </div>
    `;
    document.body.appendChild(shortcutHelp);

    // 关闭按钮事件
    document.getElementById('close-shortcut-help').addEventListener('click', () => {
      shortcutHelp.classList.remove('show');
    });

    // 点击外部关闭
    document.addEventListener('click', (e) => {
      if (!shortcutHelp.contains(e.target) && e.target.className !== 'shortcut-help-trigger') {
        shortcutHelp.classList.remove('show');
      }
    });
  }

  listenForKeyboardEvents() {
    document.addEventListener('keydown', (e) => {
      // 构建快捷键字符串
      let keyStr = '';
      if (e.ctrlKey) keyStr += 'Ctrl+';
      if (e.shiftKey) keyStr += 'Shift+';
      if (e.altKey) keyStr += 'Alt+';
      keyStr += e.key;
      
      // 查找并执行快捷键
      const handler = this.shortcuts[keyStr] || this.customShortcuts[keyStr];
      if (handler) {
        e.preventDefault();
        handler();
      }
      
      // 处理单个按键
      if (!e.ctrlKey && !e.shiftKey && !e.altKey) {
        const singleKeyHandler = this.shortcuts[e.key];
        if (singleKeyHandler) {
          e.preventDefault();
          singleKeyHandler();
        }
      }
    });
  }

  navigateTabs(direction) {
    const tabs = Array.from(document.querySelectorAll('.tab'));
    const activeTab = document.querySelector('.tab.active');
    const activeIndex = tabs.indexOf(activeTab);
    
    let newIndex;
    if (direction === 'prev') {
      newIndex = activeIndex > 0 ? activeIndex - 1 : tabs.length - 1;
    } else {
      newIndex = activeIndex < tabs.length - 1 ? activeIndex + 1 : 0;
    }
    
    tabs[newIndex].click();
  }

  submitInput() {
    const submitBtn = document.getElementById('submit-btn');
    if (submitBtn) {
      submitBtn.click();
    }
  }

  closeModals() {
    // 关闭所有模态框
    document.querySelectorAll('.modal.show').forEach(modal => {
      modal.classList.remove('show');
    });
    
    // 关闭快捷键帮助
    document.querySelector('.shortcut-help-panel').classList.remove('show');
  }

  showShortcutHelp() {
    document.querySelector('.shortcut-help-panel').classList.add('show');
  }

  focusInput() {
    const userInput = document.getElementById('user-input');
    if (userInput) {
      userInput.focus();
    }
  }

  toggleTheme() {
    const themeManager = window.gameUI?.themeManager;
    if (themeManager) {
      const currentTheme = document.documentElement.getAttribute('data-theme');
      const themes = ['light', 'dark', 'high-contrast'];
      const currentIndex = themes.indexOf(currentTheme);
      const nextIndex = (currentIndex + 1) % themes.length;
      themeManager.applyTheme(themes[nextIndex]);
    }
  }

  // 添加自定义快捷键
  addCustomShortcut(key, handler) {
    this.customShortcuts[key] = handler;
    Utils.storage.set('customShortcuts', this.customShortcuts);
  }

  // 移除自定义快捷键
  removeCustomShortcut(key) {
    delete this.customShortcuts[key];
    Utils.storage.set('customShortcuts', this.customShortcuts);
  }
}

// 动画管理器
class AnimationManager {
  constructor() {
    this.init();
  }

  init() {
    // 为现有元素添加动画
    this.addAnimationsToElements();
    
    // 监听页面切换事件
    this.listenForPageChanges();
    
    // 为新添加的元素添加动画
    this.observeForNewElements();
    
    // 添加滚动动画
    this.addScrollAnimations();
  }

  addAnimationsToElements() {
    // 为所有可交互元素添加悬停效果
    const interactiveElements = document.querySelectorAll(
      'button, .tab, .location-item, .news-item, .forum-post-item, .message-item, .notification-item, .category-btn, .layer-btn'
    );
    
    interactiveElements.forEach(element => {
      element.addEventListener('mouseenter', () => {
        element.style.transform = 'translateY(-2px)';
        element.style.boxShadow = 'var(--shadow-md)';
      });
      
      element.addEventListener('mouseleave', () => {
        element.style.transform = '';
        element.style.boxShadow = '';
      });
      
      // 触摸反馈
      if (Utils.isTouchDevice()) {
        element.addEventListener('touchstart', () => {
          element.style.transform = 'scale(0.95)';
        });
        
        element.addEventListener('touchend', () => {
          element.style.transform = '';
        });
      }
    });
  }

  listenForPageChanges() {
    // 监听标签页切换
    document.addEventListener('click', (e) => {
      if (e.target.classList.contains('tab')) {
        // 为内容切换添加动画
        const contentSections = document.querySelectorAll('.content-section');
        contentSections.forEach(section => {
          if (section.classList.contains('active')) {
            section.style.animation = 'fadeOut 0.3s ease';
            setTimeout(() => {
              section.style.animation = '';
            }, 300);
          }
        });
      }
    });
  }

  observeForNewElements() {
    // 使用MutationObserver监听新元素
    const observer = new MutationObserver((mutations) => {
      mutations.forEach(mutation => {
        mutation.addedNodes.forEach(node => {
          if (node.nodeType === 1) {
            // 为新添加的元素添加动画
            if (node.classList.contains('content-section') && node.classList.contains('active')) {
              node.style.animation = 'fadeIn 0.5s ease-in';
            }
            
            // 为新添加的可交互元素添加悬停效果
            const interactiveElements = node.querySelectorAll(
              'button, .tab, .location-item, .news-item, .forum-post-item, .message-item, .notification-item'
            );
            
            interactiveElements.forEach(element => {
              this.addHoverEffects(element);
            });
          }
        });
      });
    });
    
    observer.observe(document.body, { childList: true, subtree: true });
  }

  addHoverEffects(element) {
    element.addEventListener('mouseenter', () => {
      element.style.transform = 'translateY(-2px)';
      element.style.boxShadow = 'var(--shadow-md)';
    });
    
    element.addEventListener('mouseleave', () => {
      element.style.transform = '';
      element.style.boxShadow = '';
    });
    
    // 触摸反馈
    if (Utils.isTouchDevice()) {
      element.addEventListener('touchstart', () => {
        element.style.transform = 'scale(0.95)';
      });
      
      element.addEventListener('touchend', () => {
        element.style.transform = '';
      });
    }
  }

  addScrollAnimations() {
    // 使用IntersectionObserver为滚动元素添加动画
    const observer = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.style.animation = 'fadeIn 0.6s ease-in';
          observer.unobserve(entry.target);
        }
      });
    }, {
      threshold: 0.1
    });
    
    // 观察所有主要内容区块
    const contentElements = document.querySelectorAll(
      '.content-section > *, .world-left-panel > *, .world-middle-panel > *, .world-right-panel > *'
    );
    
    contentElements.forEach(element => {
      observer.observe(element);
    });
  }
}

// 响应式管理器
class ResponsiveManager {
  constructor() {
    this.init();
  }

  init() {
    // 监听窗口大小变化
    this.listenForResize();
    
    // 优化触摸操作
    this.optimizeTouchOperations();
    
    // 初始化响应式布局
    this.updateLayout();
    
    // 为移动设备添加特殊处理
    if (Utils.isMobile()) {
      this.addMobileSpecificFeatures();
    }
  }

  listenForResize() {
    window.addEventListener('resize', Utils.debounce(() => {
      this.updateLayout();
    }, 200));
  }

  updateLayout() {
    // 更新布局类
    const orientation = Utils.getScreenOrientation();
    document.body.className = document.body.className.replace(/(portrait|landscape)/g, '');
    document.body.classList.add(orientation);
    
    // 根据屏幕大小调整元素
    const width = window.innerWidth;
    
    // 调整地图容器高度
    const mapContainer = document.querySelector('.map-container');
    if (mapContainer) {
      if (width < 768) {
        mapContainer.style.height = '300px';
      } else {
        mapContainer.style.height = '';
      }
    }
    
    // 调整列表高度
    const locationList = document.querySelector('.location-list');
    if (locationList) {
      if (width < 768) {
        locationList.style.maxHeight = '150px';
      } else {
        locationList.style.maxHeight = '200px';
      }
    }
  }

  optimizeTouchOperations() {
    if (Utils.isTouchDevice()) {
      // 添加触摸反馈
      const touchElements = document.querySelectorAll(
        'button, .tab, .location-item, .news-item, .forum-post-item, .message-item, .notification-item'
      );
      
      touchElements.forEach(element => {
        // 添加触摸类
        element.classList.add('touch-enabled');
        
        // 长按事件
        let longPressTimer;
        element.addEventListener('touchstart', () => {
          longPressTimer = setTimeout(() => {
            element.dispatchEvent(new CustomEvent('longpress'));
          }, 500);
        });
        
        element.addEventListener('touchend', () => {
          clearTimeout(longPressTimer);
        });
        
        element.addEventListener('touchcancel', () => {
          clearTimeout(longPressTimer);
        });
      });
      
      // 禁用双指缩放
      document.addEventListener('touchmove', (e) => {
        if (e.touches.length > 1) {
          e.preventDefault();
        }
      }, { passive: false });
      
      // 禁用双击缩放
      let lastTap = 0;
      document.addEventListener('touchstart', (e) => {
        const currentTime = new Date().getTime();
        const tapLength = currentTime - lastTap;
        if (tapLength < 300 && tapLength > 0) {
          e.preventDefault();
        }
        lastTap = currentTime;
      }, { passive: false });
    }
  }

  addMobileSpecificFeatures() {
    // 为移动设备添加底部导航栏
    if (document.querySelector('#tab-nav')) {
      const tabNav = document.querySelector('#tab-nav');
      tabNav.style.order = '3';
      tabNav.style.borderTop = '1px solid var(--border-color)';
      tabNav.style.borderBottom = 'none';
      
      // 调整容器布局
      const container = document.querySelector('.container');
      if (container) {
        container.style.flexDirection = 'column';
      }
      
      // 调整主内容区域
      const mainContent = document.querySelector('#main-content');
      if (mainContent) {
        mainContent.style.order = '2';
      }
    }
    
    // 添加返回顶部按钮
    this.addBackToTopButton();
  }

  addBackToTopButton() {
    const backToTopBtn = document.createElement('button');
    backToTopBtn.className = 'theme-toggle';
    backToTopBtn.innerHTML = '↑';
    backToTopBtn.title = '返回顶部';
    backToTopBtn.style.bottom = '80px';
    backToTopBtn.style.right = '20px';
    backToTopBtn.style.display = 'none';
    document.body.appendChild(backToTopBtn);
    
    // 监听滚动事件
    window.addEventListener('scroll', () => {
      if (window.pageYOffset > 300) {
        backToTopBtn.style.display = 'flex';
      } else {
        backToTopBtn.style.display = 'none';
      }
    });
    
    // 返回顶部点击事件
    backToTopBtn.addEventListener('click', () => {
      window.scrollTo({
        top: 0,
        behavior: 'smooth'
      });
    });
  }
}

// 辅助功能管理器
class AccessibilityManager {
  constructor() {
    this.init();
  }

  init() {
    // 添加ARIA属性
    this.addAriaAttributes();
    
    // 优化键盘导航
    this.optimizeKeyboardNavigation();
    
    // 创建操作指引
    this.createOperationGuide();
    
    // 添加屏幕阅读器支持
    this.addScreenReaderSupport();
    
    // 监听辅助功能偏好变化
    this.listenForAccessibilityPrefs();
  }

  addAriaAttributes() {
    // 为所有标签页添加ARIA属性
    const tabs = document.querySelectorAll('.tab');
    tabs.forEach((tab, index) => {
      tab.setAttribute('role', 'tab');
      tab.setAttribute('aria-selected', tab.classList.contains('active') ? 'true' : 'false');
      tab.setAttribute('aria-controls', `tabpanel-${index}`);
    });
    
    // 为内容区域添加ARIA属性
    const contentSections = document.querySelectorAll('.content-section');
    contentSections.forEach((section, index) => {
      section.setAttribute('role', 'tabpanel');
      section.setAttribute('id', `tabpanel-${index}`);
      section.setAttribute('aria-labelledby', `tab-${index}`);
    });
    
    // 为按钮添加ARIA标签
    const buttons = document.querySelectorAll('button:not([aria-label])');
    buttons.forEach(button => {
      const title = button.title || button.textContent.trim();
      if (title) {
        button.setAttribute('aria-label', title);
      }
    });
  }

  optimizeKeyboardNavigation() {
    // 确保所有可交互元素都可通过键盘访问
    const interactiveElements = document.querySelectorAll(
      'button, a, input, select, textarea, .tab, .location-item'
    );
    
    interactiveElements.forEach(element => {
      if (!element.hasAttribute('tabindex')) {
        element.setAttribute('tabindex', '0');
      }
    });
    
    // 为标签页添加键盘导航
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Tab') {
        // 确保焦点在可见元素上
        setTimeout(() => {
          const focusedElement = document.activeElement;
          if (focusedElement && focusedElement.offsetParent === null) {
            // 焦点在不可见元素上，将其移到第一个可见元素
            const firstVisible = document.querySelector('button, [tabindex="0"]');
            if (firstVisible) {
              firstVisible.focus();
            }
          }
        }, 0);
      }
    });
  }

  createOperationGuide() {
    // 创建操作指引按钮
    const guideBtn = document.createElement('button');
    guideBtn.className = 'theme-toggle';
    guideBtn.innerHTML = '❓';
    guideBtn.title = '操作指引';
    guideBtn.style.bottom = '140px';
    guideBtn.style.right = '20px';
    document.body.appendChild(guideBtn);
    
    // 创建操作指引面板
    const guideOverlay = document.createElement('div');
    guideOverlay.className = 'guide-overlay';
    guideOverlay.innerHTML = `
      <div class="guide-content">
        <h2>游戏操作指引</h2>
        
        <div class="guide-step">
          <h3>1. 基本导航</h3>
          <p>使用顶部或底部的标签页切换不同的游戏界面。在移动设备上，标签页会显示在底部以便于触摸操作。</p>
        </div>
        
        <div class="guide-step">
          <h3>2. 输入与交互</h3>
          <p>在底部输入框中输入指令，然后按回车键或点击发送按钮与游戏互动。</p>
        </div>
        
        <div class="guide-step">
          <h3>3. 主题与字体</h3>
          <p>点击右下角的🌙按钮可以切换主题和调整字体大小。支持浅色、深色和高对比度主题。</p>
        </div>
        
        <div class="guide-step">
          <h3>4. 快捷键</h3>
          <p>按F1或Ctrl+/可以查看所有快捷键。使用键盘箭头键可以快速切换标签页。</p>
        </div>
        
        <div class="guide-step">
          <h3>5. 辅助功能</h3>
          <p>游戏支持屏幕阅读器和键盘导航。可以在主题设置中开启高对比度模式。</p>
        </div>
        
        <div class="guide-controls">
          <button class="btn btn-secondary" id="close-guide">关闭</button>
        </div>
      </div>
    `;
    document.body.appendChild(guideOverlay);
    
    // 显示/隐藏操作指引
    guideBtn.addEventListener('click', () => {
      guideOverlay.classList.add('show');
    });
    
    // 关闭操作指引
    document.getElementById('close-guide').addEventListener('click', () => {
      guideOverlay.classList.remove('show');
    });
    
    // 点击外部关闭
    guideOverlay.addEventListener('click', (e) => {
      if (e.target === guideOverlay) {
        guideOverlay.classList.remove('show');
      }
    });
  }

  addScreenReaderSupport() {
    // 添加屏幕阅读器专用文本
    const screenReaderTexts = {
      '#status-bar': '游戏状态栏，显示当前游戏状态信息',
      '#tab-nav': '标签导航栏，用于切换不同游戏界面',
      '#main-content': '游戏主内容区域',
      '#action-area': '操作区域，用于输入游戏指令'
    };
    
    Object.entries(screenReaderTexts).forEach(([selector, text]) => {
      const element = document.querySelector(selector);
      if (element) {
        const srText = document.createElement('div');
        srText.className = 'sr-only';
        srText.textContent = text;
        element.insertBefore(srText, element.firstChild);
      }
    });
    
    // 监听页面切换，向屏幕阅读器发送通知
    document.addEventListener('click', (e) => {
      if (e.target.classList.contains('tab')) {
        const tabText = e.target.textContent.trim();
        const srNotification = document.createElement('div');
        srNotification.className = 'sr-only';
        srNotification.setAttribute('aria-live', 'polite');
        srNotification.textContent = `已切换到${tabText}页面`;
        document.body.appendChild(srNotification);
        
        setTimeout(() => {
          srNotification.remove();
        }, 1000);
      }
    });
  }

  listenForAccessibilityPrefs() {
    // 监听减少动画偏好
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      document.body.classList.add('reduce-motion');
    }
    
    window.matchMedia('(prefers-reduced-motion: reduce)').addEventListener('change', (e) => {
      if (e.matches) {
        document.body.classList.add('reduce-motion');
      } else {
        document.body.classList.remove('reduce-motion');
      }
    });
    
    // 监听高对比度偏好
    if (window.matchMedia('(prefers-contrast: high)').matches) {
      // 自动切换到高对比度主题
      const themeManager = window.gameUI?.themeManager;
      if (themeManager && Utils.storage.get('theme') === 'light') {
        themeManager.applyTheme('high-contrast');
      }
    }
  }
}

// 主游戏UI优化类
class GameUI {
  constructor() {
    this.themeManager = new ThemeManager();
    this.shortcutManager = new ShortcutManager();
    this.animationManager = new AnimationManager();
    this.responsiveManager = new ResponsiveManager();
    this.accessibilityManager = new AccessibilityManager();
    
    // 初始化所有功能
    this.init();
  }

  init() {
    // 添加加载完成事件
    window.addEventListener('load', () => {
      // 页面加载完成后执行的操作
      Utils.showToast('游戏UI优化已加载完成！', 'success');
      
      // 为所有元素添加初始动画
      document.querySelectorAll('.content-section.active > *').forEach((element, index) => {
        setTimeout(() => {
          element.style.animation = 'fadeIn 0.5s ease-in';
        }, index * 100);
      });
    });
    
    // 添加错误处理
    this.addErrorHandling();
  }

  addErrorHandling() {
    // 全局错误处理
    window.addEventListener('error', (e) => {
      console.error('游戏UI错误:', e.error);
      Utils.showToast('发生了一个错误，部分功能可能无法正常工作', 'error');
    });
    
    // Promise错误处理
    window.addEventListener('unhandledrejection', (e) => {
      console.error('游戏UI Promise错误:', e.reason);
      Utils.showToast('发生了一个异步错误', 'error');
    });
  }
}

// 初始化游戏UI优化
if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', () => {
    window.gameUI = new GameUI();
  });
} else {
  window.gameUI = new GameUI();
}

// 导出GameUI类供外部使用
if (typeof module !== 'undefined' && module.exports) {
  module.exports = GameUI;
}