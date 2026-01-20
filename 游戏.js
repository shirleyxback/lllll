// 游戏.js - 文字模拟人生游戏基础架构

// 工具函数模块
const Utils = {
    /**
     * 格式化时间
     * @param {Date} date - 日期对象
     * @param {string} format - 格式化字符串
     * @returns {string} 格式化后的时间字符串
     */
    formatTime(date = new Date(), format = 'HH:mm:ss') {
        const year = date.getFullYear();
        const month = String(date.getMonth() + 1).padStart(2, '0');
        const day = String(date.getDate()).padStart(2, '0');
        const hours = String(date.getHours()).padStart(2, '0');
        const minutes = String(date.getMinutes()).padStart(2, '0');
        const seconds = String(date.getSeconds()).padStart(2, '0');
        
        return format
            .replace('YYYY', year)
            .replace('MM', month)
            .replace('DD', day)
            .replace('HH', hours)
            .replace('mm', minutes)
            .replace('ss', seconds);
    },
    
    /**
     * 字符串处理 - 截断字符串
     * @param {string} str - 原始字符串
     * @param {number} maxLength - 最大长度
     * @param {string} suffix - 后缀
     * @returns {string} 处理后的字符串
     */
    truncateString(str, maxLength = 50, suffix = '...') {
        if (typeof str !== 'string') return '';
        return str.length > maxLength ? str.substring(0, maxLength) + suffix : str;
    },
    
    /**
     * 数据验证 - 检查是否为空
     * @param {*} value - 要检查的值
     * @returns {boolean} 是否为空
     */
    isEmpty(value) {
        if (value === null || value === undefined) return true;
        if (typeof value === 'string') return value.trim() === '';
        if (Array.isArray(value)) return value.length === 0;
        if (typeof value === 'object') return Object.keys(value).length === 0;
        return false;
    },
    
    /**
     * 生成唯一ID
     * @returns {string} 唯一ID
     */
    generateId() {
        return Date.now().toString(36) + Math.random().toString(36).substr(2);
    },
    
    /**
     * 错误处理 - 安全执行函数
     * @param {Function} fn - 要执行的函数
     * @param {*} defaultVal - 默认返回值
     * @returns {*} 函数执行结果或默认值
     */
    safeExecute(fn, defaultVal = null) {
        try {
            return fn();
        } catch (error) {
            console.error('执行错误:', error);
            return defaultVal;
        }
    },
    
    /**
     * 防抖函数
     * @param {Function} fn - 要防抖的函数
     * @param {number} delay - 延迟时间（毫秒）
     * @returns {Function} 防抖后的函数
     */
    debounce(fn, delay = 300) {
        let timeoutId;
        return function(...args) {
            clearTimeout(timeoutId);
            timeoutId = setTimeout(() => fn.apply(this, args), delay);
        };
    },
    
    /**
     * 节流函数
     * @param {Function} fn - 要节流的函数
     * @param {number} limit - 时间限制（毫秒）
     * @returns {Function} 节流后的函数
     */
    throttle(fn, limit = 300) {
        let inThrottle;
        return function(...args) {
            if (!inThrottle) {
                fn.apply(this, args);
                inThrottle = true;
                setTimeout(() => inThrottle = false, limit);
            }
        };
    }
};

// 事件系统
class EventEmitter {
    constructor() {
        this.events = {};
    }
    
    /**
     * 监听事件
     * @param {string} eventName - 事件名称
     * @param {Function} callback - 回调函数
     */
    on(eventName, callback) {
        if (!this.events[eventName]) {
            this.events[eventName] = [];
        }
        this.events[eventName].push(callback);
    }
    
    /**
     * 移除事件监听
     * @param {string} eventName - 事件名称
     * @param {Function} callback - 回调函数
     */
    off(eventName, callback) {
        if (this.events[eventName]) {
            this.events[eventName] = this.events[eventName].filter(cb => cb !== callback);
        }
    }
    
    /**
     * 触发事件
     * @param {string} eventName - 事件名称
     * @param  {...any} args - 事件参数
     */
    emit(eventName, ...args) {
        if (this.events[eventName]) {
            this.events[eventName].forEach(callback => {
                try {
                    callback(...args);
                } catch (error) {
                    console.error(`事件 ${eventName} 执行错误:`, error);
                }
            });
        }
    }
    
    /**
     * 只监听一次事件
     * @param {string} eventName - 事件名称
     * @param {Function} callback - 回调函数
     */
    once(eventName, callback) {
        const onceCallback = (...args) => {
            callback(...args);
            this.off(eventName, onceCallback);
        };
        this.on(eventName, onceCallback);
    }
}

// 数据存储结构定义
const GameDataStructures = {
    // 游戏状态对象结构
    gameState: {
        currentTime: Date.now(),
        currentLocation: 'home',
        gamePhase: 'start',
        day: 1,
        timeOfDay: 'morning', // morning, afternoon, evening, night
        isPaused: false
    },
    
    // 角色信息结构
    character: {
        id: '',
        name: '默认角色',
        age: 18,
        gender: 'male',
        stats: {
            health: 100,
            energy: 100,
            happiness: 100,
            intelligence: 50,
            charisma: 50,
            strength: 50
        },
        skills: [],
        inventory: [],
        relationships: []
    },
    
    // 对话历史结构
    conversation: {
        id: '',
        messages: [
            {
                id: '',
                sender: 'ai', // ai or player
                content: '',
                timestamp: Date.now(),
                options: [],
                isRead: true
            }
        ],
        currentStep: 0,
        isCompleted: false
    },
    
    // 设置信息结构
    settings: {
        theme: 'light', // light or dark
        fontSize: 16,
        soundEnabled: true,
        autoSave: true,
        language: 'zh-CN'
    }
};

// 数据管理类
class DataManager {
    constructor() {
        this.storage = localStorage;
        this.eventEmitter = new EventEmitter();
        this.memoryCache = new Map(); // 添加内存缓存，减少localStorage操作
        this.initData();
    }
    
    /**
     * 初始化数据
     */
    initData() {
        // 检查是否有初始数据，没有则创建
        if (!this.getGameData('gameState')) {
            this.setGameData('gameState', { ...GameDataStructures.gameState });
        }
        
        if (!this.getGameData('character')) {
            this.setGameData('character', { ...GameDataStructures.character, id: Utils.generateId() });
        }
        
        if (!this.getGameData('settings')) {
            this.setGameData('settings', { ...GameDataStructures.settings });
        }
    }
    
    /**
     * 获取游戏数据
     * @param {string} key - 数据键名
     * @param {*} defaultValue - 默认值
     * @returns {*} 存储的数据
     */
    getGameData(key, defaultValue = null) {
        try {
            // 先从内存缓存获取
            if (this.memoryCache.has(key)) {
                return this.memoryCache.get(key);
            }
            
            // 缓存中没有，从localStorage获取
            const data = this.storage.getItem(`life_game_${key}`);
            const result = data ? JSON.parse(data) : defaultValue;
            
            // 将结果存入缓存
            this.memoryCache.set(key, result);
            
            return result;
        } catch (error) {
            console.error('获取数据错误:', error);
            return defaultValue;
        }
    }
    
    /**
     * 设置游戏数据
     * @param {string} key - 数据键名
     * @param {*} value - 要存储的数据
     */
    setGameData(key, value) {
        try {
            // 先更新内存缓存
            this.memoryCache.set(key, value);
            
            // 异步更新localStorage，减少阻塞
            setTimeout(() => {
                try {
                    this.storage.setItem(`life_game_${key}`, JSON.stringify(value));
                } catch (storageError) {
                    console.error('设置localStorage数据错误:', storageError);
                }
            }, 0);
            
            this.eventEmitter.emit('dataUpdated', key, value);
        } catch (error) {
            console.error('设置数据错误:', error);
        }
    }
    
    /**
     * 删除游戏数据
     * @param {string} key - 数据键名
     */
    deleteGameData(key) {
        try {
            // 删除内存缓存
            this.memoryCache.delete(key);
            
            // 异步删除localStorage数据
            setTimeout(() => {
                try {
                    this.storage.removeItem(`life_game_${key}`);
                } catch (storageError) {
                    console.error('删除localStorage数据错误:', storageError);
                }
            }, 0);
            
            this.eventEmitter.emit('dataDeleted', key);
        } catch (error) {
            console.error('删除数据错误:', error);
        }
    }
    
    /**
     * 清除所有游戏数据
     */
    clearAllData() {
        try {
            // 清除内存缓存
            this.memoryCache.clear();
            
            // 异步清除所有相关的localStorage数据
            setTimeout(() => {
                try {
                    // 清除所有相关的localStorage数据
                    for (let i = 0; i < this.storage.length; i++) {
                        const key = this.storage.key(i);
                        if (key && key.startsWith('life_game_')) {
                            this.storage.removeItem(key);
                            // 由于修改了localStorage，需要重新获取下一个键
                            i--;
                        }
                    }
                } catch (storageError) {
                    console.error('清除localStorage数据错误:', storageError);
                }
            }, 0);
            
            this.eventEmitter.emit('allDataCleared');
        } catch (error) {
            console.error('清除数据错误:', error);
        }
    }
    
    /**
     * 保存对话历史
     * @param {Object} message - 消息对象
     */
    saveMessage(message) {
        const conversation = this.getGameData('conversation', { ...GameDataStructures.conversation });
        conversation.messages.push(message);
        
        // 限制对话历史长度，避免数据过大
        const maxMessageHistory = 1000;
        if (conversation.messages.length > maxMessageHistory) {
            conversation.messages = conversation.messages.slice(-maxMessageHistory);
        }
        
        this.setGameData('conversation', conversation);
    }
    
    /**
     * 获取对话历史
     * @returns {Array} 对话消息数组
     */
    getConversation() {
        return this.getGameData('conversation', { ...GameDataStructures.conversation }).messages;
    }
    
    /**
     * 更新角色信息
     * @param {Object} characterData - 角色数据
     */
    updateCharacter(characterData) {
        const currentCharacter = this.getGameData('character');
        const updatedCharacter = { ...currentCharacter, ...characterData };
        this.setGameData('character', updatedCharacter);
    }
    
    /**
     * 监听数据更新事件
     * @param {Function} callback - 回调函数
     */
    onDataUpdated(callback) {
        this.eventEmitter.on('dataUpdated', callback);
    }
}

// 状态管理类
class StateManager {
    constructor(dataManager) {
        this.dataManager = dataManager;
        this.currentState = this.dataManager.getGameData('gameState');
        this.eventEmitter = new EventEmitter();
    }
    
    /**
     * 获取当前状态
     * @returns {Object} 当前游戏状态
     */
    getState() {
        return { ...this.currentState };
    }
    
    /**
     * 更新状态
     * @param {Object} newState - 新的状态数据
     */
    updateState(newState) {
        this.currentState = { ...this.currentState, ...newState };
        this.dataManager.setGameData('gameState', this.currentState);
        this.eventEmitter.emit('stateChanged', this.currentState);
    }
    
    /**
     * 设置游戏时间
     * @param {number} time - 时间戳
     */
    setGameTime(time) {
        this.updateState({ currentTime: time });
    }
    
    /**
     * 设置游戏位置
     * @param {string} location - 位置名称
     */
    setLocation(location) {
        this.updateState({ currentLocation: location });
    }
    
    /**
     * 设置游戏阶段
     * @param {string} phase - 游戏阶段
     */
    setGamePhase(phase) {
        this.updateState({ gamePhase: phase });
    }
    
    /**
     * 推进游戏时间
     * @param {number} seconds - 秒数
     */
    advanceTime(seconds) {
        const newTime = this.currentState.currentTime + (seconds * 1000);
        this.setGameTime(newTime);
        // 可以在这里添加时间变化的逻辑
    }
    
    /**
     * 监听状态变化
     * @param {Function} callback - 回调函数
     */
    onStateChanged(callback) {
        this.eventEmitter.on('stateChanged', callback);
    }
}

// 记忆管理系统
class MemoryManager {
    constructor() {
        this.eventHistory = [];
        this.importantEvents = [];
        this.maxHistorySize = 100;
        this.maxImportantEvents = 20;
        this.summaryThreshold = 50;
    }
    
    /**
     * 添加事件到历史记录
     * @param {Object} event - 事件对象
     */
    addEvent(event) {
        this.eventHistory.unshift(event);
        
        // 限制历史记录大小
        if (this.eventHistory.length > this.maxHistorySize) {
            this.eventHistory.pop();
        }
        
        // 检查是否为重要事件
        if (event.isImportant) {
            this.addImportantEvent(event);
        }
    }
    
    /**
     * 添加重要事件
     * @param {Object} event - 事件对象
     */
    addImportantEvent(event) {
        this.importantEvents.unshift(event);
        
        // 限制重要事件大小
        if (this.importantEvents.length > this.maxImportantEvents) {
            this.importantEvents.pop();
        }
    }
    
    /**
     * 生成记忆摘要
     * @returns {string} 记忆摘要
     */
    generateMemorySummary() {
        if (this.importantEvents.length === 0) {
            return "暂无重要记忆";
        }
        
        let summary = "重要事件记忆：\n";
        this.importantEvents.slice(0, 10).forEach((event, index) => {
            summary += `${index + 1}. ${event.content} (${Utils.formatTime(new Date(event.timestamp))})\n`;
        });
        
        return summary;
    }
    
    /**
     * 获取上下文窗口
     * @param {number} windowSize - 窗口大小
     * @returns {Array} 上下文窗口
     */
    getContextWindow(windowSize = 20) {
        return this.eventHistory.slice(0, windowSize);
    }
    
    /**
     * 提取重要事件
     * @param {string} content - 文本内容
     * @returns {boolean} 是否为重要事件
     */
    isImportantEvent(content) {
        // 简单的重要事件检测逻辑，可以根据实际需求扩展
        const importantKeywords = ['获得', '失去', '遇到', '决定', '改变', '发现', '完成', '失败', '成功'];
        return importantKeywords.some(keyword => content.includes(keyword));
    }
    
    /**
     * 清理旧记忆
     */
    cleanupOldMemories() {
        // 删除超过30天的记忆
        const thirtyDaysAgo = Date.now() - 30 * 24 * 60 * 60 * 1000;
        this.importantEvents = this.importantEvents.filter(event => event.timestamp > thirtyDaysAgo);
    }
}

// AI响应解析器
class AIResponseParser {
    constructor() {
        this.responsePatterns = {
            timePattern: /\[时间: ([^\]]+)\]/g,
            statusPattern: /\[状态: ([^\]]+)\]/g,
            optionPattern: /\[选项: ([^\]]+)\]/g,
            hiddenInfoPattern: /\[隐藏信息: ([^\]]+)\]/g
        };
    }
    
    /**
     * 解析AI响应
     * @param {string} text - AI响应文本
     * @returns {Object} 解析后的响应对象
     */
    parseResponse(text) {
        const result = {
            rawText: text,
            processedText: text,
            timeInfo: this.extractTimeInfo(text),
            sceneDescription: this.extractSceneDescription(text),
            statusUpdates: this.extractStatusUpdates(text),
            options: this.extractOptions(text),
            hiddenInfo: this.extractHiddenInfo(text)
        };
        
        // 移除特殊标记，保留纯净的场景描述
        result.sceneDescription = this.cleanText(result.sceneDescription);
        
        return result;
    }
    
    /**
     * 提取时间信息
     * @param {string} text - AI响应文本
     * @returns {string|null} 时间信息
     */
    extractTimeInfo(text) {
        const match = text.match(this.responsePatterns.timePattern);
        if (match) {
            return match[0].replace('[时间: ', '').replace(']', '');
        }
        return null;
    }
    
    /**
     * 提取场景描述
     * @param {string} text - AI响应文本
     * @returns {string} 场景描述
     */
    extractSceneDescription(text) {
        // 简单实现，实际可以更复杂
        return text;
    }
    
    /**
     * 提取状态更新
     * @param {string} text - AI响应文本
     * @returns {Array} 状态更新列表
     */
    extractStatusUpdates(text) {
        const matches = text.match(this.responsePatterns.statusPattern);
        if (matches) {
            return matches.map(match => {
                const statusText = match.replace('[状态: ', '').replace(']', '');
                // 解析状态键值对，如 "health: 90, energy: 80"
                const statusUpdates = {};
                statusText.split(',').forEach(pair => {
                    const [key, value] = pair.split(':').map(s => s.trim());
                    statusUpdates[key] = parseInt(value) || value;
                });
                return statusUpdates;
            });
        }
        return [];
    }
    
    /**
     * 提取选项列表
     * @param {string} text - AI响应文本
     * @returns {Array} 选项列表
     */
    extractOptions(text) {
        const matches = text.match(this.responsePatterns.optionPattern);
        if (matches) {
            return matches.map((match, index) => {
                const optionText = match.replace('[选项: ', '').replace(']', '');
                return {
                    id: index + 1,
                    text: optionText,
                    value: optionText.toLowerCase().replace(/\s+/g, '_')
                };
            });
        }
        
        // 如果没有显式选项，尝试从文本中提取
        return this.extractImplicitOptions(text);
    }
    
    /**
     * 提取隐式选项
     * @param {string} text - AI响应文本
     * @returns {Array} 选项列表
     */
    extractImplicitOptions(text) {
        // 简单实现，实际可以更复杂
        const options = [
            { id: 1, text: '继续对话', value: 'continue' },
            { id: 2, text: '查看角色', value: 'character' },
            { id: 3, text: '结束对话', value: 'end' }
        ];
        return options;
    }
    
    /**
     * 提取隐藏信息
     * @param {string} text - AI响应文本
     * @returns {Object|null} 隐藏信息
     */
    extractHiddenInfo(text) {
        const match = text.match(this.responsePatterns.hiddenInfoPattern);
        if (match) {
            try {
                const hiddenText = match[0].replace('[隐藏信息: ', '').replace(']', '');
                return JSON.parse(hiddenText);
            } catch (error) {
                console.error('解析隐藏信息失败:', error);
                return null;
            }
        }
        return null;
    }
    
    /**
     * 清理文本，移除特殊标记
     * @param {string} text - 原始文本
     * @returns {string} 清理后的文本
     */
    cleanText(text) {
        let cleaned = text;
        for (const pattern of Object.values(this.responsePatterns)) {
            cleaned = cleaned.replace(pattern, '');
        }
        return cleaned.trim();
    }
}

// AI交互处理类
class AIClient {
    constructor(apiConfig) {
        this.apiConfig = apiConfig;
        this.isProcessing = false;
        this.eventEmitter = new EventEmitter();
        this.memoryManager = new MemoryManager();
        this.responseParser = new AIResponseParser();
        this.retryCount = 0;
        this.maxRetries = 3;
        this.retryDelay = 1000;
    }
    
    /**
     * 发送消息给AI
     * @param {string} message - 消息内容
     * @param {Object} context - 上下文信息
     * @returns {Promise<Object>} AI响应
     */
    async sendMessage(message, context = {}) {
        if (this.isProcessing) {
            console.warn('AI正在处理中，请稍后再试');
            return null;
        }
        
        this.isProcessing = true;
        this.eventEmitter.emit('processingStart');
        
        try {
            // 构建请求数据
            const requestData = this.buildRequestData(message, context);
            
            // 发送请求
            const response = await this.sendRequest(requestData);
            
            // 处理响应
            const processedResponse = this.handleResponse(response, message);
            
            this.eventEmitter.emit('responseReceived', processedResponse);
            this.retryCount = 0; // 重置重试计数
            
            return processedResponse;
        } catch (error) {
            console.error('AI请求错误:', error);
            this.eventEmitter.emit('error', error);
            
            // 处理重试
            if (this.retryCount < this.maxRetries) {
                this.retryCount++;
                console.log(`正在重试... (${this.retryCount}/${this.maxRetries})`);
                await new Promise(resolve => setTimeout(resolve, this.retryDelay * this.retryCount));
                return this.sendMessage(message, context); // 递归重试
            }
            
            // 降级方案：使用本地回复
            return this.getFallbackResponse(message);
        } finally {
            this.isProcessing = false;
            this.eventEmitter.emit('processingEnd');
        }
    }
    
    /**
     * 构建请求数据
     * @param {string} message - 消息内容
     * @param {Object} context - 上下文信息
     * @returns {Object} 请求数据
     */
    buildRequestData(message, context) {
        // 获取上下文窗口
        const contextWindow = this.memoryManager.getContextWindow();
        
        // 生成记忆摘要
        const memorySummary = this.memoryManager.generateMemorySummary();
        
        // 获取玩家信息
        const playerInfo = this.getPlayerInfo();
        
        // 系统提示词模板
        const systemPrompt = this.buildSystemPrompt(playerInfo, memorySummary);
        
        // 构建对话历史
        const conversationHistory = contextWindow.map(event => ({
            role: event.sender === 'player' ? 'user' : 'assistant',
            content: event.content
        }));
        
        // 添加当前玩家消息
        conversationHistory.push({ role: 'user', content: message });
        
        return {
            model: this.apiConfig.model,
            messages: [
                { role: 'system', content: systemPrompt },
                ...conversationHistory
            ],
            temperature: this.apiConfig.temperature || 0.7,
            max_tokens: this.apiConfig.maxTokens || 1000,
            top_p: this.apiConfig.topP || 1.0,
            frequency_penalty: this.apiConfig.frequencyPenalty || 0.0,
            presence_penalty: this.apiConfig.presencePenalty || 0.0,
            stream: false
        };
    }
    
    /**
     * 构建系统提示词
     * @param {Object} playerInfo - 玩家信息
     * @param {string} memorySummary - 记忆摘要
     * @returns {string} 系统提示词
     */
    buildSystemPrompt(playerInfo, memorySummary) {
        let prompt = this.apiConfig.systemPrompt || '';
        
        // 如果没有系统提示词，使用默认模板
        if (!prompt) {
            prompt = `你是一个文本冒险游戏的AI叙述者，负责生成引人入胜的故事。

`;
            prompt += `角色信息：
`;
            prompt += `- 姓名：${playerInfo.name}
`;
            prompt += `- 年龄：${playerInfo.age}
`;
            prompt += `- 性别：${playerInfo.gender}
`;
            prompt += `- 种族：${playerInfo.race}
`;
            prompt += `- 家庭背景：${playerInfo.background.family}
`;
            prompt += `- 成长经历：${playerInfo.background.upbringing}
`;
            prompt += `- 教育背景：${playerInfo.background.education}
`;
            prompt += `- 人生目标：${playerInfo.goals.lifeGoal}
`;
            prompt += `- 短期目标：${playerInfo.goals.shortGoal || '未设定'}

`;
            prompt += `属性值：
`;
            for (const [attr, value] of Object.entries(playerInfo.stats)) {
                if (attr !== 'health' && attr !== 'energy' && attr !== 'happiness') {
                    prompt += `- ${this.getAttributeLabel(attr)}：${value}/10
`;
                }
            }
            prompt += `
`;
            prompt += `世界观：
`;
            prompt += `- 时代背景：${playerInfo.world.era}
`;
            prompt += `- 世界基调：${playerInfo.world.tone}
`;
            prompt += `- 超自然元素：${playerInfo.world.supernatural ? '是' : '否'}

`;
        }
        
        // 添加记忆摘要
        prompt += `\n${memorySummary}\n\n`;
        
        // 添加格式要求
        prompt += `游戏规则：
`;
        prompt += `- 每次回复保持在200字左右，生动有趣
`;
        prompt += `- 提供2-5个选项，引导玩家选择
`;
        prompt += `- 考虑角色属性和背景，影响故事发展
`;
        prompt += `- 保持沉浸式体验，避免出戏
`;
        prompt += `- 支持HTML模块，如[module:note]纸条内容[/module:note]
`;
        prompt += `- 支持时间跳跃，当玩家选择结束今日/本周/今年时，生成相应的总结
`;
        prompt += `- 可以使用[时间: ]标记当前时间
`;
        prompt += `- 可以使用[状态: ]标记角色状态变化
`;
        prompt += `- 可以使用[选项: ]标记可选择的选项
`;
        prompt += `- 可以使用[隐藏信息: {}]标记JSON格式的隐藏信息

`;
        
        return prompt;
    }
    
    /**
     * 获取玩家信息
     * @returns {Object} 玩家信息
     */
    getPlayerInfo() {
        // 从本地存储获取玩家信息
        const character = localStorage.getItem('life_game_character');
        return character ? JSON.parse(character) : {
            name: '默认角色',
            age: 18,
            gender: 'male',
            race: 'human',
            background: {
                family: '普通家庭',
                upbringing: '正常',
                education: '高中'
            },
            stats: {
                intelligence: 5,
                charisma: 5,
                physique: 5,
                emotional: 5,
                luck: 5,
                willpower: 5,
                creativity: 5,
                adaptability: 5,
                health: 100,
                energy: 100,
                happiness: 100
            },
            goals: {
                lifeGoal: '探索世界',
                shortGoal: '开始冒险'
            },
            world: {
                era: '现代',
                tone: '现实',
                supernatural: false
            }
        };
    }
    
    /**
     * 获取属性标签
     * @param {string} attr - 属性名
     * @returns {string} 属性标签
     */
    getAttributeLabel(attr) {
        const labels = {
            intelligence: '智力',
            charisma: '魅力',
            physique: '体魄',
            emotional: '情商',
            luck: '运气',
            willpower: '意志',
            creativity: '创造力',
            adaptability: '适应力'
        };
        return labels[attr] || attr;
    }
    
    /**
     * 发送请求到AI API
     * @param {Object} requestData - 请求数据
     * @returns {Promise<Object>} AI响应
     */
    async sendRequest(requestData) {
        try {
            // 实际项目中应该调用真实的AI API
            // 这里使用模拟响应
            await new Promise(resolve => setTimeout(resolve, 1000));
            
            // 模拟不同类型的响应
            const responses = [
                {
                    id: Utils.generateId(),
                    content: `你站在一个十字路口，面前有三条路可以选择。左边是一片茂密的森林，中间是一条通往城镇的道路，右边是一座古老的山脉。[时间: 上午10点][选项: 进入森林][选项: 前往城镇][选项: 攀登山脉]`,
                    timestamp: Date.now()
                },
                {
                    id: Utils.generateId(),
                    content: `你决定前往城镇。走了大约一个小时后，你来到了一个热闹的集市，这里有各种商贩和行人。你看到一个老人正在出售奇怪的物品。[状态: 能量: 90][选项: 查看老人的物品][选项: 逛逛其他摊位][选项: 找个地方休息]`,
                    timestamp: Date.now()
                },
                {
                    id: Utils.generateId(),
                    content: `你靠近老人的摊位，他抬起头看着你，眼中闪烁着智慧的光芒。"年轻人，我看你骨骼惊奇，是个练武奇才。我这里有一本秘籍，只要10个金币，你有没有兴趣？"[隐藏信息: {"item": "武林秘籍", "price": 10, "rarity": "rare"}][选项: 购买秘籍][选项: 询问更多信息][选项: 离开摊位]`,
                    timestamp: Date.now()
                }
            ];
            
            // 随机选择一个响应
            const randomResponse = responses[Math.floor(Math.random() * responses.length)];
            
            return {
                choices: [{
                    message: {
                        content: randomResponse.content
                    }
                }]
            };
        } catch (error) {
            console.error('网络请求错误:', error);
            throw error;
        }
    }
    
    /**
     * 处理AI响应
     * @param {Object} response - AI响应
     * @param {string} originalMessage - 原始消息
     * @returns {Object} 处理后的响应
     */
    handleResponse(response, originalMessage) {
        // 提取AI回复内容
        const aiContent = response.choices[0].message.content;
        
        // 解析响应
        const parsedResponse = this.responseParser.parseResponse(aiContent);
        
        // 构建最终响应对象
        const finalResponse = {
            id: Utils.generateId(),
            sender: 'ai',
            content: parsedResponse.sceneDescription,
            timestamp: Date.now(),
            options: parsedResponse.options,
            isRead: false,
            metadata: {
                timeInfo: parsedResponse.timeInfo,
                statusUpdates: parsedResponse.statusUpdates,
                hiddenInfo: parsedResponse.hiddenInfo
            }
        };
        
        // 更新记忆
        this.updateMemory(originalMessage, finalResponse);
        
        // 更新游戏状态
        this.updateGameState(finalResponse);
        
        return finalResponse;
    }
    
    /**
     * 更新记忆
     * @param {string} userMessage - 用户消息
     * @param {Object} aiResponse - AI响应
     */
    updateMemory(userMessage, aiResponse) {
        // 添加用户消息到记忆
        this.memoryManager.addEvent({
            id: Utils.generateId(),
            sender: 'player',
            content: userMessage,
            timestamp: Date.now(),
            isImportant: this.memoryManager.isImportantEvent(userMessage)
        });
        
        // 添加AI响应到记忆
        this.memoryManager.addEvent({
            id: aiResponse.id,
            sender: 'ai',
            content: aiResponse.content,
            timestamp: aiResponse.timestamp,
            isImportant: this.memoryManager.isImportantEvent(aiResponse.content)
        });
    }
    
    /**
     * 更新游戏状态
     * @param {Object} response - AI响应
     */
    updateGameState(response) {
        if (response.metadata && response.metadata.statusUpdates && response.metadata.statusUpdates.length > 0) {
            // 这里可以添加更新游戏状态的逻辑
            console.log('更新游戏状态:', response.metadata.statusUpdates);
            this.eventEmitter.emit('gameStateUpdate', response.metadata.statusUpdates);
        }
        
        if (response.metadata && response.metadata.timeInfo) {
            console.log('更新时间信息:', response.metadata.timeInfo);
            this.eventEmitter.emit('timeUpdate', response.metadata.timeInfo);
        }
    }
    
    /**
     * 生成初始对话
     * @returns {Promise<Object>} 初始对话
     */
    async generateInitialDialogue() {
        return this.sendMessage('开始游戏', { type: 'initial' });
    }
    
    /**
     * 发送时间跳跃请求
     * @param {string} jumpType - 跳跃类型：day, week, year
     * @returns {Promise<Object>} AI响应
     */
    async sendTimeJumpRequest(jumpType) {
        return this.sendMessage(`时间跳跃：${jumpType}`, { type: 'timeJump' });
    }
    
    /**
     * 处理流式响应
     * @param {Function} callback - 回调函数
     */
    streamResponse(callback) {
        // 实际项目中应该实现流式响应处理
        console.log('流式响应功能已初始化');
    }
    
    /**
     * 获取降级响应
     * @param {string} message - 用户消息
     * @returns {Object} 降级响应
     */
    getFallbackResponse(message) {
        console.log('使用降级响应');
        
        const fallbackResponses = [
            {
                content: '抱歉，我暂时无法连接到AI服务。让我们继续游戏吧。你现在需要做出选择：[选项: 继续探索][选项: 查看角色状态][选项: 休息一下]',
                options: [
                    { id: 1, text: '继续探索', value: 'continue_exploring' },
                    { id: 2, text: '查看角色状态', value: 'check_status' },
                    { id: 3, text: '休息一下', value: 'rest' }
                ]
            },
            {
                content: 'AI服务暂时不可用。你可以尝试：[选项: 重新连接][选项: 使用本地模式][选项: 保存游戏]',
                options: [
                    { id: 1, text: '重新连接', value: 'reconnect' },
                    { id: 2, text: '使用本地模式', value: 'local_mode' },
                    { id: 3, text: '保存游戏', value: 'save_game' }
                ]
            }
        ];
        
        const randomResponse = fallbackResponses[Math.floor(Math.random() * fallbackResponses.length)];
        
        return {
            id: Utils.generateId(),
            sender: 'ai',
            content: randomResponse.content,
            timestamp: Date.now(),
            options: randomResponse.options,
            isRead: false,
            metadata: {
                isFallback: true
            }
        };
    }
    
    /**
     * 监听AI响应
     * @param {Function} callback - 回调函数
     */
    onResponse(callback) {
        this.eventEmitter.on('responseReceived', callback);
    }
    
    /**
     * 监听处理状态变化
     * @param {Function} callback - 回调函数
     */
    onProcessingChange(callback) {
        this.eventEmitter.on('processingStart', () => callback(true));
        this.eventEmitter.on('processingEnd', () => callback(false));
    }
    
    /**
     * 监听游戏状态更新
     * @param {Function} callback - 回调函数
     */
    onGameStateUpdate(callback) {
        this.eventEmitter.on('gameStateUpdate', callback);
    }
    
    /**
     * 监听时间更新
     * @param {Function} callback - 回调函数
     */
    onTimeUpdate(callback) {
        this.eventEmitter.on('timeUpdate', callback);
    }
}

// 界面管理类
class UIManager {
    constructor(dataManager = null) {
        this.eventEmitter = new EventEmitter();
        this.inputHistory = [];
        this.maxHistoryItems = 20;
        this.currentHistoryIndex = -1;
        this.dataManager = dataManager;
        this.initElements();
        this.bindEvents();
    }
    
    /**
     * 初始化DOM元素
     */
    initElements() {
        this.elements = {
            // 顶部状态栏
            statusBar: document.getElementById('status-bar'),
            gameTime: document.getElementById('game-time'),
            gameLocation: document.getElementById('game-location'),
            
            // 选项卡导航
            tabNav: document.getElementById('tab-nav'),
            tabs: document.querySelectorAll('.tab'),
            
            // 内容区域
            mainContent: document.getElementById('main-content'),
            contentSections: document.querySelectorAll('.content-section'),
            
            // 剧情区域
            storyContent: document.getElementById('story-content'),
            conversationHistory: document.getElementById('conversation-history'),
            
            // 时间跳跃按钮
            endDayBtn: document.getElementById('end-day-btn'),
            endWeekBtn: document.getElementById('end-week-btn'),
            endYearBtn: document.getElementById('end-year-btn'),
            
            // 底部操作区域
            actionArea: document.getElementById('action-area'),
            actionForm: document.getElementById('action-form'),
            userInput: document.getElementById('user-input'),
            submitBtn: document.getElementById('submit-btn'),
            
            // 输入工具栏
            inputToolbar: document.querySelector('.input-toolbar'),
            inputHistoryBtn: document.querySelector('.input-history-btn'),
            inputHistory: document.querySelector('.input-history'),
            markdownShortcuts: document.querySelector('.markdown-shortcuts'),
            shortcutBtns: document.querySelectorAll('.shortcut-btn')
        };
    }
    
    /**
     * 绑定事件
     */
    bindEvents() {
        // 选项卡切换
        this.elements.tabs.forEach(tab => {
            tab.addEventListener('click', (e) => {
                const tabName = e.target.dataset.tab;
                this.switchTab(tabName);
            });
        });
        
        // 表单提交
        this.elements.actionForm.addEventListener('submit', (e) => {
            e.preventDefault();
            this.handleSubmit();
        });
        
        // 输入框键盘事件
        this.elements.userInput.addEventListener('keydown', (e) => {
            if (e.key === 'Enter' && e.ctrlKey) {
                e.preventDefault();
                this.handleSubmit();
            } else if (e.key === 'ArrowUp' && e.ctrlKey) {
                e.preventDefault();
                this.navigateHistory(-1);
            } else if (e.key === 'ArrowDown' && e.ctrlKey) {
                e.preventDefault();
                this.navigateHistory(1);
            } else if (e.key === 'b' && e.ctrlKey) {
                e.preventDefault();
                this.applyMarkdown('bold');
            } else if (e.key === 'i' && e.ctrlKey) {
                e.preventDefault();
                this.applyMarkdown('italic');
            }
        });
        
        // 输入框输入事件
        this.elements.userInput.addEventListener('input', () => {
            this.currentHistoryIndex = -1;
        });
        
        // 输入历史按钮点击
        this.elements.inputHistoryBtn.addEventListener('click', () => {
            this.elements.inputHistoryBtn.classList.toggle('active');
            this.updateInputHistory();
        });
        
        // 点击外部关闭输入历史
        document.addEventListener('click', (e) => {
            if (!this.elements.inputHistoryBtn.contains(e.target)) {
                this.elements.inputHistoryBtn.classList.remove('active');
            }
        });
        
        // Markdown快捷按钮
        this.elements.shortcutBtns.forEach(btn => {
            btn.addEventListener('click', (e) => {
                e.preventDefault();
                const format = e.target.dataset.format;
                this.applyMarkdown(format);
            });
        });
        
        // 时间跳跃按钮
        this.elements.endDayBtn.addEventListener('click', () => {
            this.eventEmitter.emit('timeJump', { type: 'day' });
        });
        
        this.elements.endWeekBtn.addEventListener('click', () => {
            this.eventEmitter.emit('timeJump', { type: 'week' });
        });
        
        this.elements.endYearBtn.addEventListener('click', () => {
            this.eventEmitter.emit('timeJump', { type: 'year' });
        });
    }
    
    /**
     * 切换选项卡
     * @param {string} tabName - 选项卡名称
     */
    switchTab(tabName) {
        // 移除所有选项卡的active类
        this.elements.tabs.forEach(tab => tab.classList.remove('active'));
        
        // 移除所有内容区域的active类
        this.elements.contentSections.forEach(section => section.classList.remove('active'));
        
        // 添加当前选项卡和内容区域的active类
        const currentTab = document.querySelector(`[data-tab="${tabName}"]`);
        const currentSection = document.getElementById(`${tabName}-content`);
        
        if (currentTab) currentTab.classList.add('active');
        if (currentSection) {
            currentSection.classList.add('active');
            this.eventEmitter.emit('tabChanged', tabName);
        }
    }
    
    /**
     * 处理表单提交
     */
    handleSubmit() {
        const input = this.elements.userInput;
        const content = input.value.trim();
        
        if (content) {
            // 添加到输入历史
            this.addToInputHistory(content);
            
            this.eventEmitter.emit('messageSent', content);
            input.value = '';
        }
    }
    
    /**
     * 添加到输入历史
     * @param {string} content - 输入内容
     */
    addToInputHistory(content) {
        // 移除重复项
        const existingIndex = this.inputHistory.indexOf(content);
        if (existingIndex > -1) {
            this.inputHistory.splice(existingIndex, 1);
        }
        
        // 添加到历史记录开头
        this.inputHistory.unshift(content);
        
        // 限制历史记录数量
        if (this.inputHistory.length > this.maxHistoryItems) {
            this.inputHistory.pop();
        }
        
        // 更新历史记录显示
        this.updateInputHistory();
    }
    
    /**
     * 更新输入历史显示
     */
    updateInputHistory() {
        const historyContainer = this.elements.inputHistory;
        historyContainer.innerHTML = '';
        
        this.inputHistory.forEach(item => {
            const historyItem = document.createElement('div');
            historyItem.className = 'history-item';
            historyItem.textContent = item;
            
            historyItem.addEventListener('click', () => {
                this.elements.userInput.value = item;
                this.elements.inputHistoryBtn.classList.remove('active');
                this.elements.userInput.focus();
            });
            
            historyContainer.appendChild(historyItem);
        });
    }
    
    /**
     * 导航历史记录
     * @param {number} direction - 方向，-1向上，1向下
     */
    navigateHistory(direction) {
        if (this.inputHistory.length === 0) return;
        
        // 保存当前输入
        if (this.currentHistoryIndex === -1) {
            this.tempInput = this.elements.userInput.value;
        }
        
        // 更新索引
        this.currentHistoryIndex += direction;
        
        // 边界检查
        if (this.currentHistoryIndex < 0) {
            this.currentHistoryIndex = 0;
        } else if (this.currentHistoryIndex >= this.inputHistory.length) {
            this.currentHistoryIndex = this.inputHistory.length - 1;
        }
        
        // 设置输入框内容
        this.elements.userInput.value = this.inputHistory[this.currentHistoryIndex];
        this.elements.userInput.focus();
    }
    
    /**
     * 应用Markdown格式
     * @param {string} format - 格式类型
     */
    applyMarkdown(format) {
        const input = this.elements.userInput;
        const start = input.selectionStart;
        const end = input.selectionEnd;
        const selectedText = input.value.substring(start, end);
        let newText = '';
        let newSelectionStart = start;
        let newSelectionEnd = end;
        
        switch (format) {
            case 'bold':
                newText = `**${selectedText}**`;
                newSelectionStart = start + 2;
                newSelectionEnd = end + 2;
                break;
            case 'italic':
                newText = `*${selectedText}*`;
                newSelectionStart = start + 1;
                newSelectionEnd = end + 1;
                break;
            case 'list':
                newText = `- ${selectedText}`;
                newSelectionStart = start + 2;
                newSelectionEnd = end + 2;
                break;
        }
        
        // 替换选中内容
        const newInputValue = input.value.substring(0, start) + newText + input.value.substring(end);
        input.value = newInputValue;
        
        // 设置光标位置
        input.focus();
        input.setSelectionRange(newSelectionStart, newSelectionEnd);
    }
    
    /**
     * 添加对话气泡
     * @param {Object} message - 消息对象
     */
    addMessageBubble(message) {
        const messageElement = this.createMessageElement(message);
        this.elements.conversationHistory.appendChild(messageElement);
        this.scrollToBottom();
        
        // 添加动画效果
        setTimeout(() => {
            messageElement.classList.add('message-enter');
        }, 10);
    }
    
    /**
     * 创建消息元素
     * @param {Object} message - 消息对象
     * @returns {HTMLElement} 消息元素
     */
    createMessageElement(message) {
        const messageDiv = document.createElement('div');
        messageDiv.className = `message ${message.sender}`;
        messageDiv.dataset.messageId = message.id;
        
        const messageBubble = document.createElement('div');
        messageBubble.className = 'message-bubble';
        
        // 渲染消息内容（支持HTML模块）
        const renderedContent = this.renderContentWithModules(message.content);
        messageBubble.innerHTML = `
            <div class="message-content">${renderedContent}</div>
            <div class="message-time">${Utils.formatTime(new Date(message.timestamp), 'HH:mm:ss')}</div>
        `;
        
        messageDiv.appendChild(messageBubble);
        
        // 如果有选项，添加选项区域
        if (message.options && message.options.length > 0) {
            const optionsContainer = this.createOptionsContainer(message.options);
            messageDiv.appendChild(optionsContainer);
        }
        
        return messageDiv;
    }
    
    /**
     * 渲染带HTML模块的内容
     * @param {string} content - 消息内容
     * @returns {string} 渲染后的内容
     */
    renderContentWithModules(content) {
        // 查找HTML模块标记
        const moduleRegex = /\[module:(\w+)\]([\s\S]*?)\[\/module:\1\]/g;
        let renderedContent = content;
        
        let match;
        while ((match = moduleRegex.exec(content)) !== null) {
            const [fullMatch, moduleType, moduleContent] = match;
            let moduleHtml = '';
            
            // 根据模块类型渲染不同的HTML
            switch (moduleType) {
                case 'note':
                    moduleHtml = `<div class="html-module module-note">${moduleContent}</div>`;
                    break;
                case 'phone':
                    moduleHtml = `
                        <div class="html-module module-phone">
                            <div class="phone-header">
                                <span>手机</span>
                                <span>${Utils.formatTime(new Date(), 'HH:mm')}</span>
                            </div>
                            <div class="phone-content">${moduleContent}</div>
                        </div>
                    `;
                    break;
                case 'interactive':
                    moduleHtml = `
                        <div class="html-module interactive-module">
                            ${moduleContent}
                            <div class="module-actions">
                                <button class="module-action-btn" onclick="game.handleModuleAction('confirm')">确认</button>
                                <button class="module-action-btn" onclick="game.handleModuleAction('cancel')">取消</button>
                            </div>
                        </div>
                    `;
                    break;
                default:
                    moduleHtml = `<div class="html-module">${moduleContent}</div>`;
            }
            
            renderedContent = renderedContent.replace(fullMatch, moduleHtml);
        }
        
        return renderedContent;
    }
    
    /**
     * 创建选项容器
     * @param {Array} options - 选项数组
     * @returns {HTMLElement} 选项容器元素
     */
    createOptionsContainer(options) {
        const container = document.createElement('div');
        container.className = 'message-options';
        
        // 创建选项列表
        const optionsList = document.createElement('div');
        optionsList.className = 'options-list';
        
        options.forEach(option => {
            const optionBtn = document.createElement('button');
            optionBtn.className = 'option-btn';
            optionBtn.textContent = option.text;
            optionBtn.dataset.optionId = option.id;
            optionBtn.dataset.value = option.value;
            
            optionBtn.addEventListener('click', () => {
                this.eventEmitter.emit('optionSelected', option);
            });
            
            optionsList.appendChild(optionBtn);
        });
        
        container.appendChild(optionsList);
        
        // 创建选项折叠按钮（如果选项超过3个）
        if (options.length > 3) {
            const toggleBtn = document.createElement('button');
            toggleBtn.className = 'option-toggle collapsed';
            toggleBtn.innerHTML = '▼ 显示更多选项';
            
            toggleBtn.addEventListener('click', () => {
                toggleBtn.classList.toggle('collapsed');
                if (toggleBtn.classList.contains('collapsed')) {
                    optionsList.style.maxHeight = '120px';
                    optionsList.style.overflow = 'hidden';
                    toggleBtn.innerHTML = '▼ 显示更多选项';
                } else {
                    optionsList.style.maxHeight = 'none';
                    optionsList.style.overflow = 'visible';
                    toggleBtn.innerHTML = '▲ 收起选项';
                }
            });
            
            optionsList.style.maxHeight = '120px';
            optionsList.style.overflow = 'hidden';
            container.appendChild(toggleBtn);
        }
        
        return container;
    }
    
    /**
     * 更新状态栏
     * @param {Object} statusData - 状态栏数据
     */
    updateStatusBar(statusData) {
        if (statusData.time) {
            this.elements.gameTime.textContent = `时间：${Utils.formatTime(new Date(statusData.time))}`;
        }
        
        if (statusData.location) {
            this.elements.gameLocation.textContent = `位置：${statusData.location}`;
        }
    }
    
    /**
     * 初始化信息页面
     */
    initInfoPage() {
        this.initInfoNav();
        this.initNewsSystem();
        this.initForumSystem();
        this.initMessagesSystem();
        this.initNotificationsSystem();
        this.initCreatePostModal();
    }
    
    /**
     * 初始化信息页面导航
     */
    initInfoNav() {
        const infoNavBtns = document.querySelectorAll('.info-nav-btn');
        const infoContentSections = document.querySelectorAll('.info-content-section');
        
        infoNavBtns.forEach(btn => {
            btn.addEventListener('click', () => {
                const infoType = btn.dataset.infoType;
                
                // 更新导航状态
                infoNavBtns.forEach(b => b.classList.remove('active'));
                btn.classList.add('active');
                
                // 更新内容显示
                infoContentSections.forEach(section => {
                    section.classList.remove('active');
                });
                document.getElementById(`${infoType}-content`).classList.add('active');
            });
        });
    }
    
    /**
     * 初始化新闻系统
     */
    initNewsSystem() {
        // 模拟新闻数据
        this.newsData = [
            {
                id: 'news1',
                title: '全球经济复苏加速',
                category: 'world',
                timestamp: Date.now() - 3600000,
                content: '据最新数据显示，全球经济正在加速复苏，多个主要经济体的GDP增长率超出预期。专家预测，这一趋势将持续到明年。',
                impact: '游戏内经济系统将受到积极影响，商品价格可能上涨，就业机会增加。'
            },
            {
                id: 'news2',
                title: '本地科技园区正式开园',
                category: 'local',
                timestamp: Date.now() - 7200000,
                content: '我市新科技园区今日正式开园，将吸引大量科技企业入驻，预计提供超过1000个就业岗位。',
                impact: '游戏内将新增科技园区地图，提供更多就业和学习机会。'
            },
            {
                id: 'news3',
                title: '人工智能行业迎来重大突破',
                category: 'industry',
                timestamp: Date.now() - 10800000,
                content: '最新研究显示，人工智能在自然语言处理领域取得重大突破，将推动相关行业快速发展。',
                impact: '游戏内AI相关技能将变得更加重要，相关职业薪资可能上涨。'
            },
            {
                id: 'news4',
                title: '国际气候大会达成重要协议',
                category: 'world',
                timestamp: Date.now() - 14400000,
                content: '各国代表在国际气候大会上达成重要协议，承诺共同减少碳排放，推动可再生能源发展。',
                impact: '游戏内环保相关任务和事件将增加，可持续发展成为重要主题。'
            },
            {
                id: 'news5',
                title: '本地教育系统改革启动',
                category: 'local',
                timestamp: Date.now() - 18000000,
                content: '我市教育系统改革正式启动，将引入更多实践课程和技能培训，培养适应未来社会需求的人才。',
                impact: '游戏内教育系统将更新，提供更多技能学习机会，教育路径更加多样化。'
            }
        ];
        
        // 渲染新闻列表
        this.renderNewsList(this.newsData);
        
        // 绑定新闻分类导航事件
        const newsCategoryBtns = document.querySelectorAll('.news-category-btn');
        newsCategoryBtns.forEach(btn => {
            btn.addEventListener('click', () => {
                const category = btn.dataset.category;
                
                // 更新分类状态
                newsCategoryBtns.forEach(b => b.classList.remove('active'));
                btn.classList.add('active');
                
                // 过滤新闻
                const filteredNews = category === 'all' 
                    ? this.newsData 
                    : this.newsData.filter(news => news.category === category);
                
                // 重新渲染新闻列表
                this.renderNewsList(filteredNews);
            });
        });
    }
    
    /**
     * 渲染新闻列表
     * @param {Array} newsList - 新闻列表数据
     */
    renderNewsList(newsList) {
        const newsTimeline = document.querySelector('.news-timeline');
        newsTimeline.innerHTML = '';
        
        newsList.forEach(news => {
            const newsItem = document.createElement('div');
            newsItem.className = 'news-item';
            newsItem.dataset.newsId = news.id;
            
            newsItem.innerHTML = `
                <div class="news-item-header">
                    <h4>${news.title}</h4>
                    <span class="news-category-badge">${this.getNewsCategoryLabel(news.category)}</span>
                </div>
                <div class="news-item-meta">
                    <span>${Utils.formatTime(new Date(news.timestamp), 'YYYY-MM-DD HH:mm')}</span>
                </div>
                <div class="news-item-preview">${Utils.truncateString(news.content, 100)}</div>
            `;
            
            // 绑定点击事件
            newsItem.addEventListener('click', () => {
                this.showNewsDetail(news.id);
            });
            
            newsTimeline.appendChild(newsItem);
        });
    }
    
    /**
     * 获取新闻分类标签
     * @param {string} category - 分类名称
     * @returns {string} 分类标签
     */
    getNewsCategoryLabel(category) {
        const labels = {
            world: '世界',
            local: '本地',
            industry: '行业'
        };
        return labels[category] || category;
    }
    
    /**
     * 显示新闻详情
     * @param {string} newsId - 新闻ID
     */
    showNewsDetail(newsId) {
        const news = this.newsData.find(news => news.id === newsId);
        if (!news) return;
        
        const newsDetail = document.getElementById('news-detail');
        newsDetail.innerHTML = `
            <h3>${news.title}</h3>
            <div class="news-detail-meta">
                <span class="news-category-badge">${this.getNewsCategoryLabel(news.category)}</span>
                <span>${Utils.formatTime(new Date(news.timestamp), 'YYYY-MM-DD HH:mm')}</span>
            </div>
            <div class="news-detail-content">${news.content}</div>
            <div class="news-impact">
                <h4>对游戏的影响</h4>
                <p>${news.impact}</p>
            </div>
            <div class="news-actions">
                <button class="btn btn-secondary" onclick="document.getElementById('news-detail').style.display = 'none'">返回</button>
            </div>
        `;
        
        newsDetail.style.display = 'block';
        newsDetail.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
    
    /**
     * 初始化论坛系统
     */
    initForumSystem() {
        // 模拟论坛帖子数据
        this.forumPosts = [
            {
                id: 'post1',
                title: '分享一下我的游戏心得',
                category: 'game',
                author: '玩家123',
                timestamp: Date.now() - 3600000,
                content: '玩了这个游戏一段时间，感觉非常不错。特别是角色成长系统，很有深度。分享一些我的心得...',
                replies: [
                    {
                        id: 'reply1',
                        author: '玩家456',
                        timestamp: Date.now() - 1800000,
                        content: '感谢分享，很有用！'
                    },
                    {
                        id: 'reply2',
                        author: '玩家789',
                        timestamp: Date.now() - 900000,
                        content: '我也有类似的感受，游戏确实很有趣。'
                    }
                ]
            },
            {
                id: 'post2',
                title: '大家的角色都选了什么职业？',
                category: 'general',
                author: '新手玩家',
                timestamp: Date.now() - 7200000,
                content: '刚玩这个游戏，不知道选什么职业好。大家有什么推荐吗？',
                replies: [
                    {
                        id: 'reply3',
                        author: '老玩家',
                        timestamp: Date.now() - 5400000,
                        content: '建议根据你的角色属性来选择，智力高的话可以选学者。'
                    }
                ]
            },
            {
                id: 'post3',
                title: '分享我的现实生活与游戏的联系',
                category: 'life',
                author: '生活玩家',
                timestamp: Date.now() - 10800000,
                content: '我发现游戏中的很多决策和现实生活很像，比如职业选择、时间管理等。分享一下我的感悟...',
                replies: []
            }
        ];
        
        // 渲染论坛帖子列表
        this.renderForumPosts(this.forumPosts);
        
        // 绑定论坛分类导航事件
        const forumCategoryBtns = document.querySelectorAll('.forum-category-btn');
        forumCategoryBtns.forEach(btn => {
            btn.addEventListener('click', () => {
                const category = btn.dataset.category;
                
                // 更新分类状态
                forumCategoryBtns.forEach(b => b.classList.remove('active'));
                btn.classList.add('active');
                
                // 过滤帖子
                const filteredPosts = category === 'all' 
                    ? this.forumPosts 
                    : this.forumPosts.filter(post => post.category === category);
                
                // 重新渲染帖子列表
                this.renderForumPosts(filteredPosts);
            });
        });
        
        // 绑定发帖按钮事件
        document.getElementById('create-post-btn').addEventListener('click', () => {
            document.getElementById('create-post-modal').style.display = 'block';
        });
    }
    
    /**
     * 渲染论坛帖子列表
     * @param {Array} postsList - 帖子列表数据
     */
    renderForumPosts(postsList) {
        const forumPostsList = document.querySelector('.forum-posts-list');
        forumPostsList.innerHTML = '';
        
        postsList.forEach(post => {
            const postItem = document.createElement('div');
            postItem.className = 'forum-post-item';
            postItem.dataset.postId = post.id;
            
            postItem.innerHTML = `
                <div class="forum-post-header">
                    <h4>${post.title}</h4>
                    <span class="forum-category-badge">${this.getForumCategoryLabel(post.category)}</span>
                </div>
                <div class="forum-post-meta">
                    <span>作者：${post.author}</span>
                    <span>${Utils.formatTime(new Date(post.timestamp), 'YYYY-MM-DD HH:mm')}</span>
                    <span>回复：${post.replies.length}</span>
                </div>
                <div class="forum-post-preview">${Utils.truncateString(post.content, 100)}</div>
            `;
            
            // 绑定点击事件
            postItem.addEventListener('click', () => {
                this.showForumPostDetail(post.id);
            });
            
            forumPostsList.appendChild(postItem);
        });
    }
    
    /**
     * 获取论坛分类标签
     * @param {string} category - 分类名称
     * @returns {string} 分类标签
     */
    getForumCategoryLabel(category) {
        const labels = {
            general: '综合讨论',
            game: '游戏攻略',
            life: '生活分享'
        };
        return labels[category] || category;
    }
    
    /**
     * 显示论坛帖子详情
     * @param {string} postId - 帖子ID
     */
    showForumPostDetail(postId) {
        const post = this.forumPosts.find(post => post.id === postId);
        if (!post) return;
        
        const forumPostDetail = document.getElementById('forum-post-detail');
        
        // 渲染回复
        let repliesHtml = '';
        if (post.replies.length > 0) {
            repliesHtml = `
                <div class="forum-post-replies">
                    <h4>回复 (${post.replies.length})</h4>
                    ${post.replies.map(reply => `
                        <div class="forum-post-reply">
                            <div class="reply-header">
                                <span class="reply-author">${reply.author}</span>
                                <span class="reply-date">${Utils.formatTime(new Date(reply.timestamp), 'YYYY-MM-DD HH:mm')}</span>
                            </div>
                            <div class="reply-content">${reply.content}</div>
                        </div>
                    `).join('')}
                </div>
            `;
        }
        
        forumPostDetail.innerHTML = `
            <h3>${post.title}</h3>
            <div class="forum-post-detail-meta">
                <span class="forum-category-badge">${this.getForumCategoryLabel(post.category)}</span>
                <span>作者：${post.author}</span>
                <span>${Utils.formatTime(new Date(post.timestamp), 'YYYY-MM-DD HH:mm')}</span>
            </div>
            <div class="forum-post-detail-content">${post.content}</div>
            ${repliesHtml}
            <div class="forum-post-actions">
                <button class="btn btn-secondary" onclick="document.getElementById('forum-post-detail').style.display = 'none'">返回</button>
            </div>
        `;
        
        forumPostDetail.style.display = 'block';
        forumPostDetail.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
    
    /**
     * 初始化通讯记录系统
     */
    initMessagesSystem() {
        // 模拟通讯数据
        this.messagesData = {
            sms: [
                {
                    id: 'sms1',
                    sender: '朋友',
                    content: '明天一起去看电影吗？',
                    timestamp: Date.now() - 3600000,
                    isRead: false,
                    conversation: [
                        { id: 'conv1', sender: '朋友', content: '最近有什么好看的电影？', timestamp: Date.now() - 7200000, type: 'received' },
                        { id: 'conv2', sender: '我', content: '听说有一部新的科幻片很不错', timestamp: Date.now() - 5400000, type: 'sent' },
                        { id: 'conv3', sender: '朋友', content: '明天一起去看电影吗？', timestamp: Date.now() - 3600000, type: 'received' }
                    ]
                },
                {
                    id: 'sms2',
                    sender: '家人',
                    content: '记得周末回家吃饭',
                    timestamp: Date.now() - 7200000,
                    isRead: true,
                    conversation: [
                        { id: 'conv4', sender: '家人', content: '周末有空吗？', timestamp: Date.now() - 10800000, type: 'received' },
                        { id: 'conv5', sender: '我', content: '有的，怎么了？', timestamp: Date.now() - 9000000, type: 'sent' },
                        { id: 'conv6', sender: '家人', content: '记得周末回家吃饭', timestamp: Date.now() - 7200000, type: 'received' }
                    ]
                }
            ],
            email: [
                {
                    id: 'email1',
                    sender: '公司',
                    subject: '关于下周会议的通知',
                    content: '亲爱的员工，下周将召开季度总结会议，请准时参加。',
                    timestamp: Date.now() - 10800000,
                    isRead: false
                },
                {
                    id: 'email2',
                    sender: '学校',
                    subject: '新学期课程安排',
                    content: '新学期课程安排已发布，请登录系统查看。',
                    timestamp: Date.now() - 14400000,
                    isRead: true
                }
            ],
            social: [
                {
                    id: 'social1',
                    sender: '同事',
                    content: '今天完成了一个重要项目，很有成就感！',
                    timestamp: Date.now() - 1800000,
                    isRead: false,
                    likes: 12,
                    comments: 3
                },
                {
                    id: 'social2',
                    sender: '同学',
                    content: '分享一张旅行照片，风景很美！',
                    timestamp: Date.now() - 3600000,
                    isRead: true,
                    likes: 25,
                    comments: 8
                }
            ]
        };
        
        // 渲染通讯列表
        this.renderMessagesList('sms');
        
        // 绑定通讯类型切换事件
        const messagesTabBtns = document.querySelectorAll('.messages-tab-btn');
        messagesTabBtns.forEach(btn => {
            btn.addEventListener('click', () => {
                const messagesType = btn.dataset.messagesType;
                
                // 更新标签页状态
                messagesTabBtns.forEach(b => b.classList.remove('active'));
                btn.classList.add('active');
                
                // 重新渲染通讯列表
                this.renderMessagesList(messagesType);
            });
        });
        
        // 绑定搜索事件
        const searchInput = document.getElementById('messages-search');
        searchInput.addEventListener('input', Utils.debounce((e) => {
            const searchTerm = e.target.value.trim();
            const currentType = document.querySelector('.messages-tab-btn.active').dataset.messagesType;
            this.searchMessages(currentType, searchTerm);
        }, 300));
    }
    
    /**
     * 渲染通讯列表
     * @param {string} messagesType - 通讯类型
     */
    renderMessagesList(messagesType) {
        const messagesList = document.querySelector('.messages-list');
        const messages = this.messagesData[messagesType] || [];
        
        messagesList.innerHTML = '';
        
        messages.forEach(message => {
            const messageItem = document.createElement('div');
            messageItem.className = `message-item ${message.isRead ? '' : 'unread'}`;
            messageItem.dataset.messageId = message.id;
            messageItem.dataset.messageType = messagesType;
            
            let itemHtml = '';
            if (messagesType === 'sms') {
                itemHtml = `
                    <div class="message-item-header">
                        <span class="message-sender">${message.sender}</span>
                    </div>
                    <div class="message-item-content">${Utils.truncateString(message.content, 100)}</div>
                    <div class="message-item-meta">
                        <span>${Utils.formatTime(new Date(message.timestamp), 'HH:mm')}</span>
                    </div>
                `;
            } else if (messagesType === 'email') {
                itemHtml = `
                    <div class="message-item-header">
                        <span class="message-sender">${message.sender}</span>
                    </div>
                    <div class="message-subject">${message.subject}</div>
                    <div class="message-item-content">${Utils.truncateString(message.content, 100)}</div>
                    <div class="message-item-meta">
                        <span>${Utils.formatTime(new Date(message.timestamp), 'YYYY-MM-DD HH:mm')}</span>
                    </div>
                `;
            } else if (messagesType === 'social') {
                itemHtml = `
                    <div class="message-item-header">
                        <span class="message-sender">${message.sender}</span>
                    </div>
                    <div class="message-item-content">${message.content}</div>
                    <div class="message-item-meta">
                        <span>${Utils.formatTime(new Date(message.timestamp), 'YYYY-MM-DD HH:mm')}</span>
                        <span>❤️ ${message.likes} 💬 ${message.comments}</span>
                    </div>
                `;
            }
            
            messageItem.innerHTML = itemHtml;
            
            // 绑定点击事件
            messageItem.addEventListener('click', () => {
                this.showMessageDetail(messagesType, message.id);
            });
            
            messagesList.appendChild(messageItem);
        });
    }
    
    /**
     * 显示通讯详情
     * @param {string} messagesType - 通讯类型
     * @param {string} messageId - 通讯ID
     */
    showMessageDetail(messagesType, messageId) {
        const messages = this.messagesData[messagesType] || [];
        const message = messages.find(msg => msg.id === messageId);
        if (!message) return;
        
        // 标记为已读
        message.isRead = true;
        
        const messageDetail = document.getElementById('message-detail');
        let detailHtml = '';
        
        if (messagesType === 'sms') {
            // 渲染聊天记录
            const conversationHtml = message.conversation.map(conv => `
                <div class="message-conversation-item ${conv.type}">
                    <div class="message-content">${conv.content}</div>
                    <div class="message-time">${Utils.formatTime(new Date(conv.timestamp), 'HH:mm')}</div>
                </div>
            `).join('');
            
            detailHtml = `
                <div class="message-detail-header">
                    <h3>${message.sender}</h3>
                    <span class="message-type-badge">短信</span>
                </div>
                <div class="message-conversation">
                    ${conversationHtml}
                </div>
                <div class="message-actions">
                    <button class="btn btn-secondary" onclick="document.getElementById('message-detail').style.display = 'none'">返回</button>
                </div>
            `;
        } else if (messagesType === 'email') {
            detailHtml = `
                <div class="message-detail-header">
                    <h3>${message.subject}</h3>
                    <span class="message-type-badge">邮件</span>
                </div>
                <div class="message-meta">
                    <span>发件人：${message.sender}</span>
                    <span>${Utils.formatTime(new Date(message.timestamp), 'YYYY-MM-DD HH:mm')}</span>
                </div>
                <div class="message-content">${message.content}</div>
                <div class="message-actions">
                    <button class="btn btn-secondary" onclick="document.getElementById('message-detail').style.display = 'none'">返回</button>
                </div>
            `;
        } else if (messagesType === 'social') {
            detailHtml = `
                <div class="message-detail-header">
                    <h3>${message.sender}</h3>
                    <span class="message-type-badge">社交媒体</span>
                </div>
                <div class="message-meta">
                    <span>${Utils.formatTime(new Date(message.timestamp), 'YYYY-MM-DD HH:mm')}</span>
                    <span>❤️ ${message.likes} 💬 ${message.comments}</span>
                </div>
                <div class="message-content">${message.content}</div>
                <div class="message-actions">
                    <button class="btn btn-secondary" onclick="document.getElementById('message-detail').style.display = 'none'">返回</button>
                </div>
            `;
        }
        
        messageDetail.innerHTML = detailHtml;
        messageDetail.style.display = 'block';
        messageDetail.scrollIntoView({ behavior: 'smooth', block: 'start' });
        
        // 更新列表中对应的消息状态
        this.renderMessagesList(messagesType);
    }
    
    /**
     * 搜索通讯
     * @param {string} messagesType - 通讯类型
     * @param {string} searchTerm - 搜索关键词
     */
    searchMessages(messagesType, searchTerm) {
        const messages = this.messagesData[messagesType] || [];
        let filteredMessages = messages;
        
        if (searchTerm) {
            filteredMessages = messages.filter(message => {
                if (messagesType === 'sms') {
                    return message.sender.includes(searchTerm) || message.content.includes(searchTerm);
                } else if (messagesType === 'email') {
                    return message.sender.includes(searchTerm) || message.subject.includes(searchTerm) || message.content.includes(searchTerm);
                } else if (messagesType === 'social') {
                    return message.sender.includes(searchTerm) || message.content.includes(searchTerm);
                }
                return false;
            });
        }
        
        // 渲染过滤后的列表
        const messagesList = document.querySelector('.messages-list');
        messagesList.innerHTML = '';
        
        filteredMessages.forEach(message => {
            const messageItem = document.createElement('div');
            messageItem.className = `message-item ${message.isRead ? '' : 'unread'}`;
            messageItem.dataset.messageId = message.id;
            messageItem.dataset.messageType = messagesType;
            
            // 这里可以复用之前的渲染逻辑
            let itemHtml = '';
            if (messagesType === 'sms') {
                itemHtml = `
                    <div class="message-item-header">
                        <span class="message-sender">${message.sender}</span>
                    </div>
                    <div class="message-item-content">${Utils.truncateString(message.content, 100)}</div>
                    <div class="message-item-meta">
                        <span>${Utils.formatTime(new Date(message.timestamp), 'HH:mm')}</span>
                    </div>
                `;
            } else if (messagesType === 'email') {
                itemHtml = `
                    <div class="message-item-header">
                        <span class="message-sender">${message.sender}</span>
                    </div>
                    <div class="message-subject">${message.subject}</div>
                    <div class="message-item-content">${Utils.truncateString(message.content, 100)}</div>
                    <div class="message-item-meta">
                        <span>${Utils.formatTime(new Date(message.timestamp), 'YYYY-MM-DD HH:mm')}</span>
                    </div>
                `;
            } else if (messagesType === 'social') {
                itemHtml = `
                    <div class="message-item-header">
                        <span class="message-sender">${message.sender}</span>
                    </div>
                    <div class="message-item-content">${message.content}</div>
                    <div class="message-item-meta">
                        <span>${Utils.formatTime(new Date(message.timestamp), 'YYYY-MM-DD HH:mm')}</span>
                        <span>❤️ ${message.likes} 💬 ${message.comments}</span>
                    </div>
                `;
            }
            
            messageItem.innerHTML = itemHtml;
            
            // 绑定点击事件
            messageItem.addEventListener('click', () => {
                this.showMessageDetail(messagesType, message.id);
            });
            
            messagesList.appendChild(messageItem);
        });
    }
    
    /**
     * 初始化通知中心系统
     */
    initNotificationsSystem() {
        // 模拟通知数据
        this.notificationsData = [
            {
                id: 'notif1',
                title: '任务完成',
                content: '你已完成"学习新技能"任务，获得100经验值',
                type: 'task',
                timestamp: Date.now() - 3600000,
                isRead: false
            },
            {
                id: 'notif2',
                title: 'NPC消息',
                content: '商店老板有新的商品上架了，快去看看吧',
                type: 'npc',
                timestamp: Date.now() - 7200000,
                isRead: false
            },
            {
                id: 'notif3',
                title: '游戏事件',
                content: '城市举办一年一度的节日庆典，有丰富的活动等着你',
                type: 'event',
                timestamp: Date.now() - 10800000,
                isRead: true
            },
            {
                id: 'notif4',
                title: '系统通知',
                content: '游戏已更新到最新版本，新增了多项功能',
                type: 'system',
                timestamp: Date.now() - 14400000,
                isRead: true
            },
            {
                id: 'notif5',
                title: '任务提醒',
                content: '你的"探索城市"任务即将到期，请尽快完成',
                type: 'reminder',
                timestamp: Date.now() - 1800000,
                isRead: false
            }
        ];
        
        // 渲染通知列表
        this.renderNotificationsList();
        
        // 绑定通知操作事件
        document.getElementById('mark-all-read-btn').addEventListener('click', () => {
            this.markAllNotificationsAsRead();
        });
        
        document.getElementById('clear-notifications-btn').addEventListener('click', () => {
            this.clearAllNotifications();
        });
    }
    
    /**
     * 渲染通知列表
     */
    renderNotificationsList() {
        const notificationsList = document.querySelector('.notifications-list');
        notificationsList.innerHTML = '';
        
        if (this.notificationsData.length === 0) {
            notificationsList.innerHTML = '<p style="text-align: center; color: #666; padding: 20px;">暂无通知</p>';
            return;
        }
        
        this.notificationsData.forEach(notification => {
            const notificationItem = document.createElement('div');
            notificationItem.className = `notification-item ${notification.isRead ? '' : 'unread'}`;
            notificationItem.dataset.notificationId = notification.id;
            
            notificationItem.innerHTML = `
                <div class="notification-icon">${this.getNotificationIcon(notification.type)}</div>
                <div class="notification-content">
                    <h4>${notification.title}</h4>
                    <p>${notification.content}</p>
                    <div class="notification-time">${Utils.formatTime(new Date(notification.timestamp), 'YYYY-MM-DD HH:mm')}</div>
                </div>
            `;
            
            // 绑定点击事件
            notificationItem.addEventListener('click', () => {
                this.markNotificationAsRead(notification.id);
            });
            
            notificationsList.appendChild(notificationItem);
        });
    }
    
    /**
     * 获取通知图标
     * @param {string} type - 通知类型
     * @returns {string} 通知图标
     */
    getNotificationIcon(type) {
        const icons = {
            task: '✅',
            npc: '👤',
            event: '🎉',
            system: '📢',
            reminder: '⏰'
        };
        return icons[type] || '📌';
    }
    
    /**
     * 将通知标记为已读
     * @param {string} notificationId - 通知ID
     */
    markNotificationAsRead(notificationId) {
        const notification = this.notificationsData.find(notif => notif.id === notificationId);
        if (notification) {
            notification.isRead = true;
            this.renderNotificationsList();
        }
    }
    
    /**
     * 将所有通知标记为已读
     */
    markAllNotificationsAsRead() {
        this.notificationsData.forEach(notification => {
            notification.isRead = true;
        });
        this.renderNotificationsList();
    }
    
    /**
     * 清空所有通知
     */
    clearAllNotifications() {
        this.notificationsData = [];
        this.renderNotificationsList();
    }
    
    /**
     * 初始化发帖模态框
     */
    initCreatePostModal() {
        const modal = document.getElementById('create-post-modal');
        const closeBtn = modal.querySelector('.close');
        const cancelBtn = document.getElementById('cancel-post-btn');
        const form = document.getElementById('create-post-form');
        
        // 关闭模态框
        closeBtn.addEventListener('click', () => {
            modal.style.display = 'none';
        });
        
        cancelBtn.addEventListener('click', () => {
            modal.style.display = 'none';
        });
        
        // 点击模态框外部关闭
        window.addEventListener('click', (e) => {
            if (e.target === modal) {
                modal.style.display = 'none';
            }
        });
        
        // 表单提交
        form.addEventListener('submit', (e) => {
            e.preventDefault();
            this.handleCreatePost(form);
        });
    }
    
    /**
     * 处理发帖
     * @param {HTMLFormElement} form - 发帖表单
     */
    handleCreatePost(form) {
        const formData = new FormData(form);
        const postData = {
            id: Utils.generateId(),
            title: formData.get('title'),
            category: formData.get('category'),
            author: '我',
            timestamp: Date.now(),
            content: formData.get('content'),
            replies: []
        };
        
        // 添加到帖子列表
        this.forumPosts.unshift(postData);
        
        // 重新渲染帖子列表
        this.renderForumPosts(this.forumPosts);
        
        // 关闭模态框
        document.getElementById('create-post-modal').style.display = 'none';
        form.reset();
    }
    
    /**
     * 初始化设置页面
     */
    initSettingsPage() {
        this.initSettingsNav();
        this.initAIConfigSystem();
        this.initGameSettingsSystem();
        this.initSaveSystem();
        this.initPresetManagementSystem();
        this.initDataManagementSystem();
    }
    
    /**
     * 初始化设置页面导航
     */
    initSettingsNav() {
        const settingsTabBtns = document.querySelectorAll('.settings-tab-btn');
        const settingsTabContents = document.querySelectorAll('.settings-tab-content');
        
        settingsTabBtns.forEach(btn => {
            btn.addEventListener('click', () => {
                const tabName = btn.dataset.tab;
                
                // 更新导航状态
                settingsTabBtns.forEach(b => b.classList.remove('active'));
                btn.classList.add('active');
                
                // 更新内容显示
                settingsTabContents.forEach(content => {
                    content.classList.remove('active');
                });
                document.getElementById(`${tabName}-content`).classList.add('active');
            });
        });
    }
    
    /**
     * 初始化AI配置管理系统
     */
    initAIConfigSystem() {
        // 加载保存的API设置
        this.loadAPISettings();
        
        // 绑定API设置表单提交事件
        document.getElementById('api-settings-form').addEventListener('submit', (e) => {
            e.preventDefault();
            this.saveAPISettings();
        });
        
        // 绑定模型参数表单提交事件
        document.getElementById('model-params-form').addEventListener('submit', (e) => {
            e.preventDefault();
            this.saveModelParams();
        });
        
        // 绑定API密钥显示/隐藏切换
        document.getElementById('toggle-api-key').addEventListener('click', () => {
            this.toggleAPIKeyVisibility();
        });
        
        // 绑定API连接测试按钮事件
        document.getElementById('test-api-connection').addEventListener('click', () => {
            this.testAPIConnection();
        });
        
        // 绑定模型参数滑块事件
        this.bindModelParamsEvents();
        
        // 绑定提示词相关事件
        this.bindPromptEvents();
    }
    
    /**
     * 加载API设置
     */
    loadAPISettings() {
        const apiSettings = this.dataManager.getGameData('apiSettings', {});
        
        // 填充表单
        document.getElementById('api-provider').value = apiSettings.apiProvider || 'openai';
        document.getElementById('api-key').value = apiSettings.apiKey || '';
        document.getElementById('api-base-url').value = apiSettings.apiBaseUrl || 'https://api.openai.com/v1';
        document.getElementById('api-model').value = apiSettings.apiModel || 'gpt-3.5-turbo';
    }
    
    /**
     * 保存API设置
     */
    saveAPISettings() {
        const formData = new FormData(document.getElementById('api-settings-form'));
        const apiSettings = {
            apiProvider: formData.get('apiProvider'),
            apiKey: formData.get('apiKey'),
            apiBaseUrl: formData.get('apiBaseUrl'),
            apiModel: formData.get('apiModel')
        };
        
        // 保存到本地存储
        this.dataManager.setGameData('apiSettings', apiSettings);
        
        // 显示保存成功提示
        this.showNotification('API设置保存成功！');
    }
    
    /**
     * 保存模型参数
     */
    saveModelParams() {
        const formData = new FormData(document.getElementById('model-params-form'));
        const modelParams = {
            temperature: parseFloat(formData.get('temperature')),
            maxTokens: parseInt(formData.get('maxTokens')),
            topP: parseFloat(formData.get('topP')),
            frequencyPenalty: parseFloat(formData.get('frequencyPenalty')),
            presencePenalty: parseFloat(formData.get('presencePenalty'))
        };
        
        // 保存到本地存储
        this.dataManager.setGameData('modelParams', modelParams);
        
        // 显示保存成功提示
        this.showNotification('模型参数保存成功！');
    }
    
    /**
     * 切换API密钥显示/隐藏
     */
    toggleAPIKeyVisibility() {
        const apiKeyInput = document.getElementById('api-key');
        const toggleBtn = document.getElementById('toggle-api-key');
        
        if (apiKeyInput.type === 'password') {
            apiKeyInput.type = 'text';
            toggleBtn.textContent = '隐藏';
        } else {
            apiKeyInput.type = 'password';
            toggleBtn.textContent = '显示';
        }
    }
    
    /**
     * 测试API连接
     */
    testAPIConnection() {
        const statusElement = document.getElementById('api-connection-status');
        statusElement.textContent = '正在测试连接...';
        statusElement.style.color = '#3498db';
        
        // 模拟API连接测试
        setTimeout(() => {
            statusElement.textContent = 'API连接成功！';
            statusElement.style.color = '#2ecc71';
        }, 1500);
    }
    
    /**
     * 绑定模型参数事件
     */
    bindModelParamsEvents() {
        // 温度滑块
        const temperatureSlider = document.getElementById('temperature');
        const temperatureValue = document.getElementById('temperature-value');
        temperatureSlider.addEventListener('input', (e) => {
            temperatureValue.textContent = e.target.value;
        });
        
        // Top P滑块
        const topPSlider = document.getElementById('top-p');
        const topPValue = document.getElementById('top-p-value');
        topPSlider.addEventListener('input', (e) => {
            topPValue.textContent = e.target.value;
        });
        
        // 频率惩罚滑块
        const frequencyPenaltySlider = document.getElementById('frequency-penalty');
        const frequencyPenaltyValue = document.getElementById('frequency-penalty-value');
        frequencyPenaltySlider.addEventListener('input', (e) => {
            frequencyPenaltyValue.textContent = e.target.value;
        });
        
        // 存在惩罚滑块
        const presencePenaltySlider = document.getElementById('presence-penalty');
        const presencePenaltyValue = document.getElementById('presence-penalty-value');
        presencePenaltySlider.addEventListener('input', (e) => {
            presencePenaltyValue.textContent = e.target.value;
        });
    }
    
    /**
     * 绑定提示词相关事件
     */
    bindPromptEvents() {
        // 提示词选项卡切换
        const promptTabBtns = document.querySelectorAll('.prompt-tab-btn');
        const promptTabContents = document.querySelectorAll('.prompt-tab-content');
        
        promptTabBtns.forEach(btn => {
            btn.addEventListener('click', () => {
                const tabName = btn.dataset.tab;
                
                // 更新选项卡状态
                promptTabBtns.forEach(b => b.classList.remove('active'));
                btn.classList.add('active');
                
                // 更新内容显示
                promptTabContents.forEach(content => {
                    content.classList.remove('active');
                });
                document.getElementById(`${tabName}-content`).classList.add('active');
            });
        });
        
        // 保存提示词
        document.getElementById('save-prompt').addEventListener('click', () => {
            this.savePrompt();
        });
        
        // 加载默认提示词
        document.getElementById('load-prompt').addEventListener('click', () => {
            this.loadDefaultPrompt();
        });
        
        // 加载保存的提示词
        this.loadSavedPrompt();
    }
    
    /**
     * 保存提示词
     */
    savePrompt() {
        const systemPrompt = document.getElementById('system-prompt').value;
        const userPrompt = document.getElementById('user-prompt').value;
        
        const prompts = {
            systemPrompt,
            userPrompt
        };
        
        // 保存到本地存储
        this.dataManager.setGameData('prompts', prompts);
        
        // 显示保存成功提示
        this.showNotification('提示词保存成功！');
    }
    
    /**
     * 加载默认提示词
     */
    loadDefaultPrompt() {
        const defaultSystemPrompt = '你是一个文本冒险游戏的AI叙述者，负责生成引人入胜的故事。';
        const defaultUserPrompt = '开始游戏';
        
        document.getElementById('system-prompt').value = defaultSystemPrompt;
        document.getElementById('user-prompt').value = defaultUserPrompt;
        
        // 保存默认提示词
        this.savePrompt();
    }
    
    /**
     * 加载保存的提示词
     */
    loadSavedPrompt() {
        const prompts = this.dataManager.getGameData('prompts', {});
        
        document.getElementById('system-prompt').value = prompts.systemPrompt || '';
        document.getElementById('user-prompt').value = prompts.userPrompt || '';
    }
    
    /**
     * 初始化游戏设置系统
     */
    initGameSettingsSystem() {
        // 加载保存的游戏设置
        this.loadGameSettings();
        
        // 绑定时间设置表单提交事件
        document.getElementById('time-settings-form').addEventListener('submit', (e) => {
            e.preventDefault();
            this.saveTimeSettings();
        });
        
        // 绑定难度设置表单提交事件
        document.getElementById('difficulty-settings-form').addEventListener('submit', (e) => {
            e.preventDefault();
            this.saveDifficultySettings();
        });
        
        // 绑定内容过滤表单提交事件
        document.getElementById('content-filter-form').addEventListener('submit', (e) => {
            e.preventDefault();
            this.saveContentFilterSettings();
        });
        
        // 绑定界面设置表单提交事件
        document.getElementById('interface-settings-form').addEventListener('submit', (e) => {
            e.preventDefault();
            this.saveInterfaceSettings();
        });
        
        // 绑定事件频率滑块事件
        this.bindEventFrequencyEvent();
    }
    
    /**
     * 加载游戏设置
     */
    loadGameSettings() {
        const gameSettings = this.dataManager.getGameData('gameSettings', {});
        
        // 填充时间设置表单
        document.getElementById('time-speed').value = gameSettings.timeSpeed || 'normal';
        document.getElementById('day-length').value = gameSettings.dayLength || 10;
        
        // 填充难度设置表单
        document.getElementById('difficulty').value = gameSettings.difficulty || 'normal';
        document.getElementById('event-frequency').value = gameSettings.eventFrequency || 5;
        document.getElementById('event-frequency-value').textContent = gameSettings.eventFrequency || 5;
        
        // 填充内容过滤表单
        document.getElementById('filter-violence').checked = gameSettings.filterViolence !== false;
        document.getElementById('filter-adult').checked = gameSettings.filterAdult !== false;
        document.getElementById('filter-language').checked = gameSettings.filterLanguage !== false;
        
        // 填充界面设置表单
        document.getElementById('theme').value = gameSettings.theme || 'light';
        document.getElementById('font-size').value = gameSettings.fontSize || 'medium';
    }
    
    /**
     * 保存时间设置
     */
    saveTimeSettings() {
        const timeSpeed = document.getElementById('time-speed').value;
        const dayLength = parseInt(document.getElementById('day-length').value);
        
        const gameSettings = this.dataManager.getGameData('gameSettings', {});
        gameSettings.timeSpeed = timeSpeed;
        gameSettings.dayLength = dayLength;
        
        this.dataManager.setGameData('gameSettings', gameSettings);
        this.showNotification('时间设置保存成功！');
    }
    
    /**
     * 保存难度设置
     */
    saveDifficultySettings() {
        const difficulty = document.getElementById('difficulty').value;
        const eventFrequency = parseInt(document.getElementById('event-frequency').value);
        
        const gameSettings = this.dataManager.getGameData('gameSettings', {});
        gameSettings.difficulty = difficulty;
        gameSettings.eventFrequency = eventFrequency;
        
        this.dataManager.setGameData('gameSettings', gameSettings);
        this.showNotification('难度设置保存成功！');
    }
    
    /**
     * 保存内容过滤设置
     */
    saveContentFilterSettings() {
        const filterViolence = document.getElementById('filter-violence').checked;
        const filterAdult = document.getElementById('filter-adult').checked;
        const filterLanguage = document.getElementById('filter-language').checked;
        
        const gameSettings = this.dataManager.getGameData('gameSettings', {});
        gameSettings.filterViolence = filterViolence;
        gameSettings.filterAdult = filterAdult;
        gameSettings.filterLanguage = filterLanguage;
        
        this.dataManager.setGameData('gameSettings', gameSettings);
        this.showNotification('内容过滤设置保存成功！');
    }
    
    /**
     * 保存界面设置
     */
    saveInterfaceSettings() {
        const theme = document.getElementById('theme').value;
        const fontSize = document.getElementById('font-size').value;
        
        const gameSettings = this.dataManager.getGameData('gameSettings', {});
        gameSettings.theme = theme;
        gameSettings.fontSize = fontSize;
        
        this.dataManager.setGameData('gameSettings', gameSettings);
        this.applyInterfaceSettings(theme, fontSize);
        this.showNotification('界面设置保存成功！');
    }
    
    /**
     * 应用界面设置
     * @param {string} theme - 主题
     * @param {string} fontSize - 字体大小
     */
    applyInterfaceSettings(theme, fontSize) {
        // 应用主题
        document.body.className = theme;
        
        // 应用字体大小
        document.body.style.fontSize = fontSize === 'small' ? '14px' : fontSize === 'large' ? '18px' : '16px';
    }
    
    /**
     * 绑定事件频率滑块事件
     */
    bindEventFrequencyEvent() {
        const eventFrequencySlider = document.getElementById('event-frequency');
        const eventFrequencyValue = document.getElementById('event-frequency-value');
        
        eventFrequencySlider.addEventListener('input', (e) => {
            eventFrequencyValue.textContent = e.target.value;
        });
    }
    
    /**
     * 初始化存档系统
     */
    initSaveSystem() {
        // 加载存档槽信息
        this.loadSaveSlots();
        
        // 绑定存档槽事件
        this.bindSaveSlotEvents();
        
        // 绑定快速存档按钮事件
        document.getElementById('quick-save-btn').addEventListener('click', () => {
            this.quickSave();
        });
        
        // 绑定导出存档按钮事件
        document.getElementById('export-save-btn').addEventListener('click', () => {
            this.exportSave();
        });
        
        // 绑定导入存档触发器事件
        document.getElementById('import-save-trigger').addEventListener('click', () => {
            document.getElementById('import-save-btn').click();
        });
        
        // 绑定导入存档文件选择事件
        document.getElementById('import-save-btn').addEventListener('change', (e) => {
            this.importSave(e.target.files[0]);
        });
    }
    
    /**
     * 加载存档槽信息
     */
    loadSaveSlots() {
        // 模拟存档槽数据
        const saveSlots = [
            {
                slotId: 1,
                hasSave: false
            },
            {
                slotId: 2,
                hasSave: false
            },
            {
                slotId: 3,
                hasSave: false
            }
        ];
        
        // 更新存档槽显示
        saveSlots.forEach(slot => {
            const saveSlot = document.querySelector(`.save-slot[data-slot-id="${slot.slotId}"]`);
            if (saveSlot) {
                const saveInfo = saveSlot.querySelector('.save-slot-info');
                if (slot.hasSave) {
                    saveInfo.innerHTML = `
                        <p class="save-date">2026-01-20 14:30</p>
                        <p class="save-character">角色：玩家123</p>
                        <p class="save-progress">进度: 30%</p>
                    `;
                } else {
                    saveInfo.innerHTML = `
                        <p class="save-date">无存档数据</p>
                        <p class="save-character">-</p>
                        <p class="save-progress">进度: 0%</p>
                    `;
                }
            }
        });
    }
    
    /**
     * 绑定存档槽事件
     */
    bindSaveSlotEvents() {
        // 绑定读取按钮事件
        const loadSaveBtns = document.querySelectorAll('.load-save');
        loadSaveBtns.forEach(btn => {
            btn.addEventListener('click', (e) => {
                const saveSlot = e.target.closest('.save-slot');
                const slotId = saveSlot.dataset.slotId;
                this.loadSave(slotId);
            });
        });
        
        // 绑定删除按钮事件
        const deleteSaveBtns = document.querySelectorAll('.delete-save');
        deleteSaveBtns.forEach(btn => {
            btn.addEventListener('click', (e) => {
                const saveSlot = e.target.closest('.save-slot');
                const slotId = saveSlot.dataset.slotId;
                this.deleteSave(slotId);
            });
        });
    }
    
    /**
     * 快速存档
     */
    quickSave() {
        // 模拟快速存档
        this.showNotification('快速存档成功！');
    }
    
    /**
     * 读取存档
     * @param {string} slotId - 存档槽ID
     */
    loadSave(slotId) {
        // 模拟读取存档
        this.showNotification(`读取存档槽 ${slotId} 成功！`);
    }
    
    /**
     * 删除存档
     * @param {string} slotId - 存档槽ID
     */
    deleteSave(slotId) {
        // 模拟删除存档
        this.showNotification(`删除存档槽 ${slotId} 成功！`);
        // 更新存档槽显示
        this.loadSaveSlots();
    }
    
    /**
     * 导出存档
     */
    exportSave() {
        // 模拟导出存档
        const saveData = JSON.stringify(this.dataManager.getGameData('gameState'), null, 2);
        const blob = new Blob([saveData], { type: 'application/json' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `game-save-${Date.now()}.json`;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        URL.revokeObjectURL(url);
        
        this.showNotification('存档导出成功！');
    }
    
    /**
     * 导入存档
     * @param {File} file - 存档文件
     */
    importSave(file) {
        if (!file) return;
        
        const reader = new FileReader();
        reader.onload = (e) => {
            try {
                const saveData = JSON.parse(e.target.result);
                // 模拟导入存档
                this.showNotification('存档导入成功！');
            } catch (error) {
                this.showNotification('存档导入失败：无效的存档文件！', 'error');
            }
        };
        reader.readAsText(file);
    }
    
    /**
     * 初始化预设管理系统
     */
    initPresetManagementSystem() {
        // 加载自定义预设
        this.loadCustomPresets();
        
        // 绑定预设模板应用按钮事件
        const applyPresetBtns = document.querySelectorAll('.apply-preset');
        applyPresetBtns.forEach(btn => {
            btn.addEventListener('click', (e) => {
                const presetTemplate = e.target.closest('.preset-template');
                const templateName = presetTemplate.dataset.template;
                this.applyPresetTemplate(templateName);
            });
        });
        
        // 绑定创建预设按钮事件
        document.getElementById('create-preset-btn').addEventListener('click', () => {
            this.createCustomPreset();
        });
        
        // 绑定导出预设按钮事件
        document.getElementById('export-preset-btn').addEventListener('click', () => {
            this.exportPreset();
        });
        
        // 绑定导入预设触发器事件
        document.getElementById('import-preset-trigger').addEventListener('click', () => {
            document.getElementById('import-preset-btn').click();
        });
        
        // 绑定导入预设文件选择事件
        document.getElementById('import-preset-btn').addEventListener('change', (e) => {
            this.importPreset(e.target.files[0]);
        });
        
        // 绑定预设分享事件
        this.bindPresetShareEvents();
    }
    
    /**
     * 加载自定义预设
     */
    loadCustomPresets() {
        // 模拟自定义预设数据
        const customPresets = this.dataManager.getGameData('customPresets', []);
        
        const presetList = document.querySelector('.preset-list');
        presetList.innerHTML = '';
        
        if (customPresets.length === 0) {
            presetList.innerHTML = '<p style="color: #666;">暂无自定义预设</p>';
            return;
        }
        
        // 渲染自定义预设
        customPresets.forEach(preset => {
            const presetItem = document.createElement('div');
            presetItem.className = 'custom-preset-item';
            presetItem.innerHTML = `
                <h5>${preset.name}</h5>
                <p>${preset.description}</p>
                <div class="preset-item-actions">
                    <button class="btn btn-small btn-primary apply-custom-preset" data-preset-id="${preset.id}">应用</button>
                    <button class="btn btn-small btn-secondary delete-custom-preset" data-preset-id="${preset.id}">删除</button>
                </div>
            `;
            presetList.appendChild(presetItem);
        });
        
        // 绑定自定义预设操作事件
        this.bindCustomPresetEvents();
    }
    
    /**
     * 绑定自定义预设事件
     */
    bindCustomPresetEvents() {
        // 绑定应用自定义预设按钮事件
        const applyCustomPresetBtns = document.querySelectorAll('.apply-custom-preset');
        applyCustomPresetBtns.forEach(btn => {
            btn.addEventListener('click', (e) => {
                const presetId = e.target.dataset.presetId;
                this.applyCustomPreset(presetId);
            });
        });
        
        // 绑定删除自定义预设按钮事件
        const deleteCustomPresetBtns = document.querySelectorAll('.delete-custom-preset');
        deleteCustomPresetBtns.forEach(btn => {
            btn.addEventListener('click', (e) => {
                const presetId = e.target.dataset.presetId;
                this.deleteCustomPreset(presetId);
            });
        });
    }
    
    /**
     * 应用预设模板
     * @param {string} templateName - 模板名称
     */
    applyPresetTemplate(templateName) {
        // 模拟应用预设模板
        this.showNotification(`应用预设模板 "${templateName}" 成功！`);
    }
    
    /**
     * 创建自定义预设
     */
    createCustomPreset() {
        const presetName = prompt('请输入预设名称：');
        if (presetName) {
            const presetDescription = prompt('请输入预设描述：');
            if (presetDescription) {
                const customPresets = this.dataManager.getGameData('customPresets', []);
                const newPreset = {
                    id: Utils.generateId(),
                    name: presetName,
                    description: presetDescription,
                    createdAt: Date.now(),
                    updatedAt: Date.now()
                };
                
                customPresets.push(newPreset);
                this.dataManager.setGameData('customPresets', customPresets);
                this.loadCustomPresets();
                this.showNotification('自定义预设创建成功！');
            }
        }
    }
    
    /**
     * 应用自定义预设
     * @param {string} presetId - 预设ID
     */
    applyCustomPreset(presetId) {
        // 模拟应用自定义预设
        this.showNotification(`应用自定义预设成功！`);
    }
    /**
     * 删除自定义预设
     * @param {string} presetId - 预设ID
     */
    deleteCustomPreset(presetId) {
        const customPresets = this.dataManager.getGameData('customPresets', []);
        const updatedPresets = customPresets.filter(preset => preset.id !== presetId);
        
        this.dataManager.setGameData('customPresets', updatedPresets);
        this.loadCustomPresets();
        this.showNotification('自定义预设删除成功！');
    }
    
    /**
     * 导出预设
     */
    exportPreset() {
        // 模拟导出预设
        const presetData = JSON.stringify(this.dataManager.getGameData('customPresets'), null, 2);
        const blob = new Blob([presetData], { type: 'application/json' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `game-preset-${Date.now()}.json`;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        URL.revokeObjectURL(url);
        
        this.showNotification('预设导出成功！');
    }
    
    /**
     * 导入预设
     * @param {File} file - 预设文件
     */
    importPreset(file) {
        if (!file) return;
        
        const reader = new FileReader();
        reader.onload = (e) => {
            try {
                const presetData = JSON.parse(e.target.result);
                // 模拟导入预设
                this.showNotification('预设导入成功！');
            } catch (error) {
                this.showNotification('预设导入失败：无效的预设文件！', 'error');
            }
        };
        reader.readAsText(file);
    }
    
    /**
     * 绑定预设分享事件
     */
    bindPresetShareEvents() {
        // 绑定复制分享代码按钮事件
        document.getElementById('copy-share-code').addEventListener('click', () => {
            this.copyShareCode();
        });
        
        // 绑定应用分享代码按钮事件
        document.getElementById('apply-share-code').addEventListener('click', () => {
            this.applyShareCode();
        });
    }
    
    /**
     * 复制分享代码
     */
    copyShareCode() {
        const shareCodeInput = document.getElementById('share-code');
        shareCodeInput.select();
        document.execCommand('copy');
        this.showNotification('分享代码复制成功！');
    }
    
    /**
     * 应用分享代码
     */
    applyShareCode() {
        const shareCode = document.getElementById('import-share-code').value.trim();
        if (shareCode) {
            // 模拟应用分享代码
            this.showNotification('分享代码应用成功！');
            document.getElementById('import-share-code').value = '';
        } else {
            this.showNotification('请输入有效的分享代码！', 'error');
        }
    }
    
    /**
     * 初始化数据管理系统
     */
    initDataManagementSystem() {
        // 加载使用统计
        this.loadUsageStats();
        
        // 加载错误日志
        this.loadErrorLogs();
        
        // 绑定数据备份按钮事件
        document.getElementById('backup-data-btn').addEventListener('click', () => {
            this.backupData();
        });
        
        // 绑定恢复备份按钮事件
        document.getElementById('restore-data-btn').addEventListener('click', () => {
            this.restoreData();
        });
        
        // 绑定导入备份触发器事件
        document.getElementById('import-backup-trigger').addEventListener('click', () => {
            document.getElementById('import-backup-btn').click();
        });
        
        // 绑定导入备份文件选择事件
        document.getElementById('import-backup-btn').addEventListener('change', (e) => {
            this.importBackup(e.target.files[0]);
        });
        
        // 绑定清除游戏数据按钮事件
        document.getElementById('clear-game-data-btn').addEventListener('click', () => {
            this.clearGameData();
        });
        
        // 绑定清除缓存按钮事件
        document.getElementById('clear-cache-btn').addEventListener('click', () => {
            this.clearCache();
        });
        
        // 绑定清除日志按钮事件
        document.getElementById('clear-logs-btn').addEventListener('click', () => {
            this.clearLogs();
        });
        
        // 绑定导出日志按钮事件
        document.getElementById('export-logs-btn').addEventListener('click', () => {
            this.exportLogs();
        });
    }
    
    /**
     * 加载使用统计
     */
    loadUsageStats() {
        // 模拟使用统计数据
        const usageStats = this.dataManager.getGameData('usageStats', {
            playTime: 0,
            conversationCount: 0,
            choiceCount: 0,
            achievementCount: 0
        });
        
        // 格式化游戏时长
        const hours = Math.floor(usageStats.playTime / 3600);
        const minutes = Math.floor((usageStats.playTime % 3600) / 60);
        
        // 更新统计显示
        document.getElementById('play-time').textContent = `${hours} 小时 ${minutes} 分钟`;
        document.getElementById('conversation-count').textContent = usageStats.conversationCount;
        document.getElementById('choice-count').textContent = usageStats.choiceCount;
        document.getElementById('achievement-count').textContent = usageStats.achievementCount;
    }
    
    /**
     * 加载错误日志
     */
    loadErrorLogs() {
        // 模拟错误日志数据
        const errorLogs = this.dataManager.getGameData('errorLogs', []);
        
        const errorLogTextarea = document.getElementById('error-log');
        if (errorLogs.length === 0) {
            errorLogTextarea.value = '暂无错误日志';
            return;
        }
        
        const logsText = errorLogs.map(log => {
            const date = new Date(log.timestamp).toLocaleString();
            return `[${date}] ${log.level}: ${log.message}`;
        }).join('\n');
        
        errorLogTextarea.value = logsText;
    }
    
    /**
     * 创建数据备份
     */
    backupData() {
        // 模拟创建备份
        const backupData = {
            timestamp: Date.now(),
            gameState: this.dataManager.getGameData('gameState'),
            character: this.dataManager.getGameData('character'),
            settings: this.dataManager.getGameData('gameSettings')
        };
        
        const backupDataString = JSON.stringify(backupData, null, 2);
        const blob = new Blob([backupDataString], { type: 'application/json' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `game-backup-${Date.now()}.json`;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        URL.revokeObjectURL(url);
        
        this.showNotification('数据备份成功！');
    }
    
    /**
     * 恢复数据备份
     */
    restoreData() {
        // 模拟恢复备份
        this.showNotification('数据恢复成功！');
    }
    
    /**
     * 导入备份
     * @param {File} file - 备份文件
     */
    importBackup(file) {
        if (!file) return;
        
        const reader = new FileReader();
        reader.onload = (e) => {
            try {
                const backupData = JSON.parse(e.target.result);
                // 模拟导入备份
                this.showNotification('备份导入成功！');
            } catch (error) {
                this.showNotification('备份导入失败：无效的备份文件！', 'error');
            }
        };
        reader.readAsText(file);
    }
    
    /**
     * 清除游戏数据
     */
    clearGameData() {
        if (confirm('确定要清除所有游戏数据吗？此操作不可恢复！')) {
            // 模拟清除游戏数据
            this.dataManager.clearAllData();
            this.showNotification('游戏数据已清除！');
        }
    }
    
    /**
     * 清除缓存
     */
    clearCache() {
        // 模拟清除缓存
        this.showNotification('缓存已清除！');
    }
    
    /**
     * 清除日志
     */
    clearLogs() {
        this.dataManager.setGameData('errorLogs', []);
        this.loadErrorLogs();
        this.showNotification('日志已清除！');
    }
    
    /**
     * 导出日志
     */
    exportLogs() {
        // 模拟导出日志
        const errorLogs = this.dataManager.getGameData('errorLogs', []);
        const logsText = errorLogs.map(log => {
            const date = new Date(log.timestamp).toLocaleString();
            return `[${date}] ${log.level}: ${log.message}`;
        }).join('\n');
        
        const blob = new Blob([logsText], { type: 'text/plain' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `game-logs-${Date.now()}.txt`;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        URL.revokeObjectURL(url);
        
        this.showNotification('日志导出成功！');
    }
    
    /**
     * 显示通知
     * @param {string} message - 通知消息
     * @param {string} type - 通知类型 (success, error, info)
     */
    showNotification(message, type = 'success') {
        // 模拟通知显示
        console.log(`[${type.toUpperCase()}] ${message}`);
        
        // 可以在这里添加实际的通知UI实现
    }
    
    /**
     * 滚动到底部
     */
    scrollToBottom() {
        const historyContainer = this.elements.conversationHistory;
        historyContainer.scrollTop = historyContainer.scrollHeight;
    }
    
    /**
     * 设置提交按钮状态
     * @param {boolean} isEnabled - 是否启用
     */
    setSubmitButtonState(isEnabled) {
        this.elements.submitBtn.disabled = !isEnabled;
    }
    
    /**
     * 显示加载状态
     * @param {boolean} isLoading - 是否加载中
     */
    showLoading(isLoading) {
        if (isLoading) {
            this.elements.submitBtn.innerHTML = '<span class="loading"></span> 发送中...';
            this.setSubmitButtonState(false);
        } else {
            this.elements.submitBtn.innerHTML = '发送';
            this.setSubmitButtonState(true);
        }
    }
    
    /**
     * 监听消息发送事件
     * @param {Function} callback - 回调函数
     */
    onMessageSent(callback) {
        this.eventEmitter.on('messageSent', callback);
    }
    
    /**
     * 监听选项选择事件
     * @param {Function} callback - 回调函数
     */
    onOptionSelected(callback) {
        this.eventEmitter.on('optionSelected', callback);
    }
    
    /**
     * 监听选项卡切换事件
     * @param {Function} callback - 回调函数
     */
    onTabChanged(callback) {
        this.eventEmitter.on('tabChanged', callback);
    }
    
    /**
     * 监听时间跳跃事件
     * @param {Function} callback - 回调函数
     */
    onTimeJump(callback) {
        this.eventEmitter.on('timeJump', callback);
    }
    
    /**
     * 初始化角色信息页面
     */
    initCharacterPage() {
        this.initSkillTree();
        this.initRadarChart();
        this.initInventorySystem();
        this.initInventory();
        this.initTabs();
        this.initEditInfo();
        this.initItemActions();
        this.initStatusTimeline();
        this.initAttributeHistory();
        this.initMemoSystem();
        this.initGoalsSystem();
        
        // 更新角色信息显示
        const character = this.dataManager ? this.dataManager.getGameData('character') : null;
        if (character) {
            this.updateCharacterInfo(character);
        }
    }
    
    /**
     * 初始化技能树
     */
    initSkillTree() {
        // 技能分支展开/折叠
        const branchHeaders = document.querySelectorAll('.branch-header');
        branchHeaders.forEach(header => {
            header.addEventListener('click', () => {
                const content = header.nextElementSibling;
                const icon = header.querySelector('.toggle-icon');
                content.style.display = content.style.display === 'none' ? 'flex' : 'none';
                icon.textContent = content.style.display === 'none' ? '▼' : '▲';
            });
        });
        
        // 展开/折叠全部技能
        const toggleBtn = document.getElementById('toggle-skills-btn');
        toggleBtn.addEventListener('click', () => {
            const allContents = document.querySelectorAll('.branch-content');
            const allIcons = document.querySelectorAll('.toggle-icon');
            const isExpanded = toggleBtn.textContent.includes('展开');
            
            allContents.forEach(content => {
                content.style.display = isExpanded ? 'flex' : 'none';
            });
            
            allIcons.forEach(icon => {
                icon.textContent = isExpanded ? '▲' : '▼';
            });
            
            toggleBtn.textContent = isExpanded ? '收起全部' : '展开全部';
        });
    }
    
    /**
     * 初始化雷达图
     */
    initRadarChart() {
        const canvas = document.getElementById('character-radar-chart');
        if (!canvas) return;
        
        const ctx = canvas.getContext('2d');
        const attributes = ['智力', '魅力', '体魄', '情商', '运气', '意志', '创造力', '适应力'];
        const values = [5, 5, 5, 5, 5, 5, 5, 5];
        
        this.drawRadarChart(ctx, canvas.width, canvas.height, attributes, values);
    }
    
    /**
     * 绘制雷达图
     * @param {CanvasRenderingContext2D} ctx - Canvas上下文
     * @param {number} width - 宽度
     * @param {number} height - 高度
     * @param {Array} attributes - 属性名称数组
     * @param {Array} values - 属性值数组
     */
    drawRadarChart(ctx, width, height, attributes, values) {
        const centerX = width / 2;
        const centerY = height / 2;
        const radius = Math.min(centerX, centerY) - 20;
        const angleStep = (2 * Math.PI) / attributes.length;
        
        // 清除画布
        ctx.clearRect(0, 0, width, height);
        
        // 绘制网格
        ctx.strokeStyle = '#e0e0e0';
        ctx.lineWidth = 1;
        
        for (let i = 1; i <= 5; i++) {
            ctx.beginPath();
            const currentRadius = (i / 5) * radius;
            
            for (let j = 0; j < attributes.length; j++) {
                const angle = j * angleStep - Math.PI / 2;
                const x = centerX + Math.cos(angle) * currentRadius;
                const y = centerY + Math.sin(angle) * currentRadius;
                
                if (j === 0) {
                    ctx.moveTo(x, y);
                } else {
                    ctx.lineTo(x, y);
                }
            }
            ctx.closePath();
            ctx.stroke();
        }
        
        // 绘制轴线
        ctx.strokeStyle = '#999';
        ctx.lineWidth = 1;
        
        for (let i = 0; i < attributes.length; i++) {
            const angle = i * angleStep - Math.PI / 2;
            const x = centerX + Math.cos(angle) * radius;
            const y = centerY + Math.sin(angle) * radius;
            
            ctx.beginPath();
            ctx.moveTo(centerX, centerY);
            ctx.lineTo(x, y);
            ctx.stroke();
        }
        
        // 绘制数据
        ctx.fillStyle = 'rgba(102, 126, 234, 0.5)';
        ctx.strokeStyle = '#667eea';
        ctx.lineWidth = 2;
        
        ctx.beginPath();
        for (let i = 0; i < attributes.length; i++) {
            const angle = i * angleStep - Math.PI / 2;
            const currentValue = values[i] / 10 * radius;
            const x = centerX + Math.cos(angle) * currentValue;
            const y = centerY + Math.sin(angle) * currentValue;
            
            if (i === 0) {
                ctx.moveTo(x, y);
            } else {
                ctx.lineTo(x, y);
            }
        }
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
        
        // 绘制标签
        ctx.fillStyle = '#333';
        ctx.font = '12px sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        
        for (let i = 0; i < attributes.length; i++) {
            const angle = i * angleStep - Math.PI / 2;
            const x = centerX + Math.cos(angle) * (radius + 20);
            const y = centerY + Math.sin(angle) * (radius + 20);
            
            ctx.fillText(attributes[i], x, y);
        }
    }
    
    /**
     * 初始化背包系统
     */
    initInventory() {
        // 物品点击事件
        const inventoryItems = document.querySelectorAll('.inventory-item');
        inventoryItems.forEach(item => {
            item.addEventListener('click', () => {
                // 移除其他选中状态
                inventoryItems.forEach(i => i.classList.remove('selected'));
                // 添加当前选中状态
                item.classList.add('selected');
                // 显示物品详情
                this.showItemDetail(item.dataset.itemId);
            });
        });
    }
    
    /**
     * 显示物品详情
     * @param {string} itemId - 物品ID
     */
    showItemDetail(itemId) {
        const detailContainer = document.getElementById('item-detail');
        // 模拟物品数据
        const items = {
            '1': {
                name: '书本',
                icon: '📚',
                type: '其他',
                desc: '一本古老的书籍，里面记载着丰富的知识',
                effect: '智力 +1'
            },
            '2': {
                name: '苹果',
                icon: '🍎',
                type: '消耗品',
                desc: '新鲜的苹果，富含维生素',
                effect: '健康 +10, 能量 +15'
            },
            '3': {
                name: '工具',
                icon: '🔧',
                type: '工具',
                desc: '一套实用的工具，可以用来修理各种物品',
                effect: '技能经验 +5'
            }
        };
        
        const item = items[itemId];
        if (item) {
            document.getElementById('item-detail-name').textContent = item.name;
            document.querySelector('.item-detail-icon').textContent = item.icon;
            document.getElementById('item-detail-type').textContent = item.type;
            document.getElementById('item-detail-desc').textContent = item.desc;
            document.getElementById('item-detail-effect').textContent = item.effect;
            detailContainer.style.display = 'block';
        }
    }
    
    /**
     * 初始化选项卡
     */
    initTabs() {
        // 背包选项卡
        this.initTabGroup('inventory-tabs', '.inventory-grid');
        
        // 目标选项卡
        this.initTabGroup('goal-tabs', '#goals-list');
        
        // 备忘录选项卡
        this.initTabGroup('memo-tabs', '#memo-content');
    }
    
    /**
     * 初始化选项卡组
     * @param {string} tabsId - 选项卡容器ID
     * @param {string} contentSelector - 内容区域选择器
     */
    initTabGroup(tabsId, contentSelector) {
        const tabsContainer = document.getElementById(tabsId);
        if (!tabsContainer) return;
        
        const tabs = tabsContainer.querySelectorAll('.tab-btn');
        tabs.forEach(tab => {
            tab.addEventListener('click', () => {
                // 移除其他选项卡的active类
                tabs.forEach(t => t.classList.remove('active'));
                // 添加当前选项卡的active类
                tab.classList.add('active');
                
                const tabType = tab.dataset.tab;
                
                // 根据选项卡类型过滤内容
                if (tabsId === 'inventory-tabs') {
                    this.filterInventoryItems(tabType);
                } else if (tabsId === 'goal-tabs') {
                    this.filterGoals(tabType);
                } else if (tabsId === 'memo-tabs') {
                    // 备忘录选项卡，切换内容显示
                    const contentSections = document.querySelectorAll('.memo-tab-content');
                    contentSections.forEach(section => section.classList.remove('active'));
                    const targetSection = document.getElementById(`${tabType}-content`);
                    if (targetSection) {
                        targetSection.classList.add('active');
                    }
                }
            });
        });
    }
    
    /**
     * 过滤背包物品
     * @param {string} type - 物品类型
     */
    filterInventoryItems(type) {
        const inventoryItems = document.querySelectorAll('.inventory-item');
        inventoryItems.forEach(item => {
            if (type === 'all' || item.dataset.itemType === type) {
                item.style.display = 'block';
            } else {
                item.style.display = 'none';
            }
        });
    }
    
    /**
     * 过滤目标
     * @param {string} type - 目标类型
     */
    filterGoals(type) {
        const goalItems = document.querySelectorAll('.goal-item');
        goalItems.forEach(item => {
            if (type === 'all' || item.dataset.goalType === type) {
                item.style.display = 'block';
            } else {
                item.style.display = 'none';
            }
        });
    }
    
    /**
     * 初始化状态时间线
     */
    initStatusTimeline() {
        const timeline = document.getElementById('status-timeline');
        if (!timeline) return;
        
        // 模拟状态变化数据
        const statusChanges = [
            { time: '今天 10:00', event: '健康状态良好', type: 'health' },
            { time: '昨天 18:30', event: '心情提升', type: 'happiness' },
            { time: '昨天 14:20', event: '能量充足', type: 'energy' },
            { time: '前天 09:15', event: '社交活动增加', type: 'social' }
        ];
        
        // 清空现有内容
        timeline.innerHTML = '';
        
        // 添加状态变化项
        statusChanges.forEach(change => {
            const item = document.createElement('div');
            item.className = `timeline-item ${change.type}`;
            item.innerHTML = `
                <div class="timeline-dot"></div>
                <div class="timeline-content">
                    <div class="timeline-time">${change.time}</div>
                    <div class="timeline-text">${change.event}</div>
                </div>
            `;
            timeline.appendChild(item);
        });
    }
    
    /**
     * 初始化属性变化历史
     */
    initAttributeHistory() {
        const historyContainer = document.getElementById('attribute-history');
        if (!historyContainer) return;
        
        // 模拟属性变化数据
        const attributeChanges = [
            { date: '今天', event: '智力 +1', attribute: 'intelligence' },
            { date: '昨天', event: '魅力 +1', attribute: 'charisma' },
            { date: '3天前', event: '体魄 +1', attribute: 'physique' },
            { date: '1周前', event: '情商 +1', attribute: 'emotional' }
        ];
        
        // 清空现有内容
        historyContainer.innerHTML = '';
        
        // 添加属性变化项
        attributeChanges.forEach(change => {
            const item = document.createElement('div');
            item.className = 'history-item';
            item.innerHTML = `
                <span class="history-date">${change.date}</span>
                <span class="history-event">${change.event}</span>
            `;
            historyContainer.appendChild(item);
        });
    }
    
    /**
     * 更新角色信息显示
     * @param {Object} character - 角色数据
     */
    updateCharacterInfo(character) {
        // 更新基础信息
        document.getElementById('char-name-display').textContent = character.name || '默认角色';
        document.getElementById('char-age-display').textContent = character.age || 18;
        document.getElementById('char-gender-display').textContent = character.gender === 'male' ? '男' : character.gender === 'female' ? '女' : '其他';
        document.getElementById('char-race-display').textContent = character.race || '人类';
        document.getElementById('char-birthday-display').textContent = character.birthday || '未设置';
        
        // 更新属性显示
        if (character.stats) {
            // 更新8维属性
            const attributes = ['intelligence', 'charisma', 'physique', 'emotional', 'luck', 'willpower', 'creativity', 'adaptability'];
            attributes.forEach(attr => {
                const value = character.stats[attr] || 5;
                document.getElementById(`attr-${attr}`).textContent = value;
                // 更新进度条
                const attrItem = document.querySelector(`#attr-${attr}`).closest('.attribute-item');
                if (attrItem) {
                    const bar = attrItem.querySelector('.attr-bar');
                    if (bar) {
                        bar.style.width = `${value * 10}%`;
                    }
                }
            });
            
            // 更新状态条
            const statuses = ['health', 'energy', 'happiness', 'social'];
            statuses.forEach(status => {
                const value = character.stats[status] || 100;
                document.getElementById(`${status}-value`).textContent = value;
                const bar = document.getElementById(`${status}-bar`);
                if (bar) {
                    bar.style.width = `${value}%`;
                }
            });
            
            // 更新雷达图
            this.updateRadarChart(character.stats);
        }
    }
    
    /**
     * 更新雷达图
     * @param {Object} stats - 角色属性数据
     */
    updateRadarChart(stats) {
        const canvas = document.getElementById('character-radar-chart');
        if (!canvas) return;
        
        const ctx = canvas.getContext('2d');
        const attributes = ['智力', '魅力', '体魄', '情商', '运气', '意志', '创造力', '适应力'];
        const attributeKeys = ['intelligence', 'charisma', 'physique', 'emotional', 'luck', 'willpower', 'creativity', 'adaptability'];
        const values = attributeKeys.map(key => stats[key] || 5);
        
        this.drawRadarChart(ctx, canvas.width, canvas.height, attributes, values);
    }
    
    /**
     * 初始化备忘录系统
     */
    initMemoSystem() {
        // 日记自动记录
        this.initDiary();
        
        // 自定义笔记
        this.initNotes();
        
        // 待办事项列表
        this.initTodoList();
    }
    
    /**
     * 初始化日记系统
     */
    initDiary() {
        const diaryContent = document.getElementById('diary-content');
        if (!diaryContent) return;
        
        // 模拟日记数据
        const diaryEntries = [
            { date: '2026-01-20', text: '今天开始了我的新生活，充满了期待...' },
            { date: '2026-01-19', text: '准备开始新的冒险，心情有些紧张...' },
            { date: '2026-01-18', text: '完成了角色创建，对未来充满了憧憬...' }
        ];
        
        // 清空现有内容
        diaryContent.innerHTML = '';
        
        // 添加日记条目
        diaryEntries.forEach(entry => {
            const entryElement = document.createElement('div');
            entryElement.className = 'diary-entry';
            entryElement.innerHTML = `
                <div class="diary-date">${entry.date}</div>
                <div class="diary-text">${entry.text}</div>
            `;
            diaryContent.appendChild(entryElement);
        });
    }
    
    /**
     * 初始化笔记系统
     */
    initNotes() {
        const notesContent = document.getElementById('notes-content');
        if (!notesContent) return;
        
        // 模拟笔记数据
        const notes = [
            { title: '重要提示', text: '记得每天学习新技能' },
            { title: '游戏技巧', text: '合理分配属性点，平衡发展' },
            { title: '人生目标', text: '追求自己真正想要的生活' }
        ];
        
        // 清空现有内容
        notesContent.innerHTML = '';
        
        // 添加笔记条目
        notes.forEach(note => {
            const noteElement = document.createElement('div');
            noteElement.className = 'note-item';
            noteElement.innerHTML = `
                <div class="note-title">${note.title}</div>
                <div class="note-text">${note.text}</div>
            `;
            notesContent.appendChild(noteElement);
        });
    }
    
    /**
     * 初始化待办事项列表
     */
    initTodoList() {
        const todoContent = document.getElementById('todo-content');
        if (!todoContent) return;
        
        // 模拟待办事项数据
        const todos = [
            { text: '完成角色创建', completed: true },
            { text: '配置API', completed: true },
            { text: '开始游戏', completed: false },
            { text: '学习新技能', completed: false },
            { text: '探索世界', completed: false }
        ];
        
        // 清空现有内容
        todoContent.innerHTML = '';
        
        // 添加待办事项
        todos.forEach(todo => {
            const todoElement = document.createElement('div');
            todoElement.className = 'todo-item';
            todoElement.innerHTML = `
                <input type="checkbox" ${todo.completed ? 'checked' : ''}>
                <span>${todo.text}</span>
            `;
            todoContent.appendChild(todoElement);
        });
        
        // 添加待办事项点击事件
        todoContent.addEventListener('change', (e) => {
            if (e.target.type === 'checkbox') {
                // 这里可以添加待办事项状态变化的处理逻辑
                console.log('待办事项状态变化:', e.target.checked);
            }
        });
    }
    
    /**
     * 初始化世界页面
     */
    initWorldPage() {
        this.initMapSystem();
        this.initLocationManagement();
        this.initWorldBook();
        this.initCalendarSystem();
        this.initEditModal();
    }
    
    /**
     * 初始化地图系统
     */
    initMapSystem() {
        // 初始化地图图层控制
        this.initMapLayers();
        
        // 初始化地图绘制
        this.drawWorldMap();
        
        // 初始化地图标记
        this.initMapMarkers();
        
        // 初始化地图交互
        this.initMapInteraction();
        
        // 初始化探索度显示
        this.initExplorationDisplay();
    }
    
    /**
     * 初始化地图图层控制
     */
    initMapLayers() {
        const layerBtns = document.querySelectorAll('.layer-btn');
        if (!layerBtns) return;
        
        layerBtns.forEach(btn => {
            btn.addEventListener('click', () => {
                // 移除其他图层按钮的active类
                layerBtns.forEach(b => b.classList.remove('active'));
                // 添加当前图层按钮的active类
                btn.classList.add('active');
                
                // 切换地图图层
                const layer = btn.dataset.layer;
                this.switchMapLayer(layer);
            });
        });
    }
    
    /**
     * 切换地图图层
     * @param {string} layer - 地图图层类型
     */
    switchMapLayer(layer) {
        console.log('切换地图图层:', layer);
        
        // 根据图层类型绘制不同的地图
        switch (layer) {
            case 'world':
                this.drawWorldMap();
                break;
            case 'region':
                this.drawRegionMap();
                break;
            case 'indoor':
                this.drawIndoorMap();
                break;
        }
    }
    
    /**
     * 绘制世界地图
     */
    drawWorldMap() {
        const canvas = document.getElementById('world-map');
        if (!canvas) return;
        
        const ctx = canvas.getContext('2d');
        
        // 清空画布
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        
        // 绘制地图背景
        ctx.fillStyle = '#87CEEB';
        ctx.fillRect(0, 0, canvas.width, canvas.height);
        
        // 绘制陆地
        ctx.fillStyle = '#90EE90';
        ctx.beginPath();
        ctx.moveTo(50, 200);
        ctx.lineTo(150, 100);
        ctx.lineTo(250, 150);
        ctx.lineTo(350, 50);
        ctx.lineTo(350, 250);
        ctx.lineTo(250, 300);
        ctx.lineTo(150, 250);
        ctx.closePath();
        ctx.fill();
        
        // 绘制城市
        ctx.fillStyle = '#FF6B6B';
        const cities = [
            { x: 100, y: 150, name: '主城' },
            { x: 200, y: 200, name: '小镇' },
            { x: 300, y: 100, name: '港口' }
        ];
        
        cities.forEach(city => {
            // 绘制城市点
            ctx.beginPath();
            ctx.arc(city.x, city.y, 5, 0, 2 * Math.PI);
            ctx.fill();
            
            // 绘制城市名称
            ctx.fillStyle = '#000';
            ctx.font = '12px sans-serif';
            ctx.fillText(city.name, city.x + 10, city.y + 5);
        });
    }
    
    /**
     * 绘制区域地图
     */
    drawRegionMap() {
        const canvas = document.getElementById('world-map');
        if (!canvas) return;
        
        const ctx = canvas.getContext('2d');
        
        // 清空画布
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        
        // 绘制区域地图背景
        ctx.fillStyle = '#90EE90';
        ctx.fillRect(0, 0, canvas.width, canvas.height);
        
        // 绘制道路
        ctx.strokeStyle = '#8B4513';
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.moveTo(50, 50);
        ctx.lineTo(350, 50);
        ctx.moveTo(200, 50);
        ctx.lineTo(200, 250);
        ctx.stroke();
        
        // 绘制地点
        const locations = [
            { x: 100, y: 50, name: '家', type: 'residence' },
            { x: 300, y: 50, name: '商店', type: 'commercial' },
            { x: 200, y: 150, name: '学校', type: 'education' },
            { x: 200, y: 250, name: '公园', type: 'nature' }
        ];
        
        locations.forEach(location => {
            // 绘制地点点
            ctx.fillStyle = '#4ECDC4';
            ctx.beginPath();
            ctx.arc(location.x, location.y, 6, 0, 2 * Math.PI);
            ctx.fill();
            
            // 绘制地点名称
            ctx.fillStyle = '#000';
            ctx.font = '12px sans-serif';
            ctx.fillText(location.name, location.x + 10, location.y + 5);
        });
    }
    
    /**
     * 绘制室内地图
     */
    drawIndoorMap() {
        const canvas = document.getElementById('world-map');
        if (!canvas) return;
        
        const ctx = canvas.getContext('2d');
        
        // 清空画布
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        
        // 绘制室内地图背景
        ctx.fillStyle = '#F0F0F0';
        ctx.fillRect(0, 0, canvas.width, canvas.height);
        
        // 绘制房间
        ctx.strokeStyle = '#000';
        ctx.lineWidth = 2;
        
        // 客厅
        ctx.strokeRect(50, 50, 150, 100);
        ctx.fillText('客厅', 125, 100);
        
        // 卧室
        ctx.strokeRect(250, 50, 100, 100);
        ctx.fillText('卧室', 300, 100);
        
        // 厨房
        ctx.strokeRect(50, 200, 100, 50);
        ctx.fillText('厨房', 100, 225);
        
        // 卫生间
        ctx.strokeRect(200, 200, 100, 50);
        ctx.fillText('卫生间', 250, 225);
    }
    
    /**
     * 初始化地图标记
     */
    initMapMarkers() {
        const mapMarkers = document.getElementById('map-markers');
        if (!mapMarkers) return;
        
        // 清空现有标记
        mapMarkers.innerHTML = '';
        
        // 模拟地图标记数据
        const markers = [
            { id: '1', x: 100, y: 150, type: 'city', name: '主城' },
            { id: '2', x: 200, y: 200, type: 'town', name: '小镇' },
            { id: '3', x: 300, y: 100, type: 'port', name: '港口' }
        ];
        
        markers.forEach(marker => {
            const markerElement = document.createElement('div');
            markerElement.className = `map-marker marker-${marker.type}`;
            markerElement.style.left = `${marker.x}px`;
            markerElement.style.top = `${marker.y}px`;
            markerElement.textContent = marker.name;
            markerElement.dataset.markerId = marker.id;
            
            mapMarkers.appendChild(markerElement);
        });
    }
    
    /**
     * 初始化地图交互
     */
    initMapInteraction() {
        const mapCanvas = document.getElementById('world-map');
        if (!mapCanvas) return;
        
        // 地图点击事件
        mapCanvas.addEventListener('click', (e) => {
            const rect = mapCanvas.getBoundingClientRect();
            const x = e.clientX - rect.left;
            const y = e.clientY - rect.top;
            
            console.log('地图点击位置:', x, y);
            // 这里可以添加地图点击逻辑，如显示地点详情
        });
        
        // 快速旅行按钮
        const quickTravelBtn = document.getElementById('quick-travel-btn');
        if (quickTravelBtn) {
            quickTravelBtn.addEventListener('click', () => {
                this.showQuickTravelMenu();
            });
        }
        
        // 添加标记按钮
        const addMarkerBtn = document.getElementById('add-marker-btn');
        if (addMarkerBtn) {
            addMarkerBtn.addEventListener('click', () => {
                this.addCustomMarker();
            });
        }
        
        // 切换探索度显示按钮
        const toggleExplorationBtn = document.getElementById('toggle-exploration-btn');
        if (toggleExplorationBtn) {
            toggleExplorationBtn.addEventListener('click', () => {
                this.toggleExplorationDisplay();
            });
        }
    }
    
    /**
     * 显示快速旅行菜单
     */
    showQuickTravelMenu() {
        // 这里可以实现快速旅行菜单
        console.log('显示快速旅行菜单');
        alert('快速旅行功能开发中...');
    }
    
    /**
     * 添加自定义标记
     */
    addCustomMarker() {
        // 这里可以实现添加自定义标记功能
        console.log('添加自定义标记');
        alert('添加标记功能开发中...');
    }
    
    /**
     * 切换探索度显示
     */
    toggleExplorationDisplay() {
        console.log('切换探索度显示');
        // 这里可以实现切换探索度显示的逻辑
    }
    
    /**
     * 初始化探索度显示
     */
    initExplorationDisplay() {
        console.log('初始化探索度显示');
        // 这里可以实现初始化探索度显示的逻辑
    }
    
    /**
     * 初始化地点管理系统
     */
    initLocationManagement() {
        // 初始化地点分类导航
        this.initLocationCategories();
        
        // 初始化地点列表
        this.initLocationList();
        
        // 初始化地点详情
        this.initLocationDetail();
    }
    
    /**
     * 初始化地点分类导航
     */
    initLocationCategories() {
        const categoryBtns = document.querySelectorAll('.category-btn');
        if (!categoryBtns) return;
        
        categoryBtns.forEach(btn => {
            btn.addEventListener('click', () => {
                // 移除其他分类按钮的active类
                categoryBtns.forEach(b => b.classList.remove('active'));
                // 添加当前分类按钮的active类
                btn.classList.add('active');
                
                // 过滤地点列表
                const category = btn.dataset.category;
                this.filterLocations(category);
            });
        });
    }
    
    /**
     * 过滤地点列表
     * @param {string} category - 地点分类
     */
    filterLocations(category) {
        const locationItems = document.querySelectorAll('.location-item');
        if (!locationItems) return;
        
        locationItems.forEach(item => {
            if (category === 'all' || item.querySelector('.location-category').textContent === this.getCategoryName(category)) {
                item.style.display = 'block';
            } else {
                item.style.display = 'none';
            }
        });
    }
    
    /**
     * 获取分类名称
     * @param {string} category - 分类代码
     * @returns {string} 分类名称
     */
    getCategoryName(category) {
        const categoryNames = {
            'residence': '住宅',
            'commercial': '商业',
            'entertainment': '娱乐',
            'nature': '自然',
            'other': '其他'
        };
        return categoryNames[category] || category;
    }
    
    /**
     * 初始化地点列表
     */
    initLocationList() {
        const locationList = document.querySelector('.location-list');
        if (!locationList) return;
        
        // 模拟地点数据
        const locations = [
            { id: '1', name: '家', category: '住宅', exploration: '已探索' },
            { id: '2', name: '学校', category: '教育', exploration: '已探索' },
            { id: '3', name: '商店', category: '商业', exploration: '已探索' },
            { id: '4', name: '公园', category: '自然', exploration: '未探索' },
            { id: '5', name: '电影院', category: '娱乐', exploration: '未探索' }
        ];
        
        // 清空现有内容
        locationList.innerHTML = '';
        
        // 添加地点条目
        locations.forEach(location => {
            const locationItem = document.createElement('div');
            locationItem.className = 'location-item';
            locationItem.dataset.locationId = location.id;
            locationItem.innerHTML = `
                <h4>${location.name}</h4>
                <span class="location-category">${location.category}</span>
                <span class="location-exploration">${location.exploration}</span>
            `;
            
            // 添加点击事件
            locationItem.addEventListener('click', () => {
                // 移除其他选中状态
                document.querySelectorAll('.location-item').forEach(item => item.classList.remove('selected'));
                // 添加当前选中状态
                locationItem.classList.add('selected');
                // 显示地点详情
                this.showLocationDetail(location.id);
            });
            
            locationList.appendChild(locationItem);
        });
    }
    
    /**
     * 初始化地点详情
     */
    initLocationDetail() {
        const locationDetailContent = document.getElementById('location-detail-content');
        if (!locationDetailContent) return;
        
        // 编辑地点按钮
        const editLocationBtn = document.getElementById('edit-location-btn');
        if (editLocationBtn) {
            editLocationBtn.addEventListener('click', () => {
                this.showEditModal();
            });
        }
        
        // 前往地点按钮
        const visitLocationBtn = document.getElementById('visit-location-btn');
        if (visitLocationBtn) {
            visitLocationBtn.addEventListener('click', () => {
                this.visitLocation();
            });
        }
    }
    
    /**
     * 显示地点详情
     * @param {string} locationId - 地点ID
     */
    showLocationDetail(locationId) {
        const locationDetailContent = document.getElementById('location-detail-content');
        if (!locationDetailContent) return;
        
        // 模拟地点详情数据
        const locationDetails = {
            '1': {
                name: '家',
                category: '住宅',
                description: '这是你的家，一个温馨的地方。',
                npcs: ['家人'],
                events: ['回家休息', '与家人交谈']
            },
            '2': {
                name: '学校',
                category: '教育',
                description: '这是你学习的地方，充满了知识和机会。',
                npcs: ['老师', '同学'],
                events: ['上课', '参加考试', '与同学交流']
            },
            '3': {
                name: '商店',
                category: '商业',
                description: '这是一个可以购买各种物品的地方。',
                npcs: ['店主'],
                events: ['购买物品', '与店主交谈']
            }
        };
        
        const detail = locationDetails[locationId];
        if (detail) {
            locationDetailContent.innerHTML = `
                <h4>${detail.name}</h4>
                <p class="location-detail-category">分类: ${detail.category}</p>
                <p class="location-detail-description">${detail.description}</p>
                <div class="location-detail-npcs">
                    <h5>相关NPC:</h5>
                    <ul>
                        ${detail.npcs.map(npc => `<li>${npc}</li>`).join('')}
                    </ul>
                </div>
                <div class="location-detail-events">
                    <h5>相关事件:</h5>
                    <ul>
                        ${detail.events.map(event => `<li>${event}</li>`).join('')}
                    </ul>
                </div>
            `;
        } else {
            locationDetailContent.innerHTML = '<p>地点详情未找到</p>';
        }
    }
    
    /**
     * 前往地点
     */
    visitLocation() {
        console.log('前往地点');
        alert('前往地点功能开发中...');
    }
    
    /**
     * 初始化世界书系统
     */
    initWorldBook() {
        // 初始化世界书选项卡
        this.initWorldBookTabs();
        
        // 初始化百科系统
        this.initEncyclopedia();
        
        // 初始化历史时间线
        this.initTimeline();
        
        // 初始化社会规则
        this.initSocialRules();
    }
    
    /**
     * 初始化世界书选项卡
     */
    initWorldBookTabs() {
        const worldbookTabs = document.querySelectorAll('.worldbook-tabs .tab-btn');
        if (!worldbookTabs) return;
        
        worldbookTabs.forEach(tab => {
            tab.addEventListener('click', () => {
                // 移除其他选项卡的active类
                worldbookTabs.forEach(t => t.classList.remove('active'));
                // 添加当前选项卡的active类
                tab.classList.add('active');
                
                // 切换世界书内容
                const tabType = tab.dataset.tab;
                this.switchWorldBookTab(tabType);
            });
        });
    }
    
    /**
     * 切换世界书选项卡
     * @param {string} tabType - 选项卡类型
     */
    switchWorldBookTab(tabType) {
        // 隐藏所有世界书内容
        const contentSections = document.querySelectorAll('.worldbook-tab-content');
        contentSections.forEach(section => section.classList.remove('active'));
        
        // 显示当前选项卡内容
        const targetSection = document.getElementById(`${tabType}-content`);
        if (targetSection) {
            targetSection.classList.add('active');
        }
        
        // 如果是日历选项卡，初始化日历
        if (tabType === 'calendar') {
            this.initCalendar();
        }
    }
    
    /**
     * 初始化百科系统
     */
    initEncyclopedia() {
        const encyclopediaItems = document.querySelectorAll('.encyclopedia-item');
        if (!encyclopediaItems) return;
        
        encyclopediaItems.forEach(item => {
            item.addEventListener('click', () => {
                // 这里可以实现显示百科条目详情的逻辑
                console.log('显示百科条目:', item.textContent);
            });
        });
    }
    
    /**
     * 初始化历史时间线
     */
    initTimeline() {
        const timelineItems = document.querySelectorAll('.timeline-item');
        if (!timelineItems) return;
        
        timelineItems.forEach(item => {
            item.addEventListener('click', () => {
                // 这里可以实现显示时间线事件详情的逻辑
                console.log('显示时间线事件详情');
            });
        });
    }
    
    /**
     * 初始化社会规则
     */
    initSocialRules() {
        const ruleItems = document.querySelectorAll('.rule-item');
        if (!ruleItems) return;
        
        ruleItems.forEach(item => {
            item.addEventListener('click', () => {
                // 这里可以实现显示规则详情的逻辑
                console.log('显示规则详情');
            });
        });
    }
    
    /**
     * 初始化日历系统
     */
    initCalendarSystem() {
        // 初始化日历控制
        this.initCalendarControls();
        
        // 初始化天气和季节显示
        this.initWeatherAndSeason();
    }
    
    /**
     * 初始化日历
     */
    initCalendar() {
        const calendarGrid = document.querySelector('.calendar-grid');
        if (!calendarGrid) return;
        
        // 清空现有内容
        calendarGrid.innerHTML = '';
        
        // 模拟日历数据
        const days = ['日', '一', '二', '三', '四', '五', '六'];
        const monthDays = 31;
        
        // 绘制星期标题
        days.forEach(day => {
            const dayHeader = document.createElement('div');
            dayHeader.className = 'calendar-day-header';
            dayHeader.textContent = day;
            calendarGrid.appendChild(dayHeader);
        });
        
        // 绘制日期
        for (let i = 1; i <= monthDays; i++) {
            const dayCell = document.createElement('div');
            dayCell.className = 'calendar-day';
            dayCell.textContent = i;
            
            // 标记当天
            if (i === 20) {
                dayCell.classList.add('today');
            }
            
            // 标记重要日期
            if (i === 1) {
                dayCell.classList.add('important-date');
            }
            
            calendarGrid.appendChild(dayCell);
        }
    }
    
    /**
     * 初始化日历控制
     */
    initCalendarControls() {
        // 上一月按钮
        const prevMonthBtn = document.getElementById('prev-month-btn');
        if (prevMonthBtn) {
            prevMonthBtn.addEventListener('click', () => {
                console.log('上一月');
            });
        }
        
        // 下一月按钮
        const nextMonthBtn = document.getElementById('next-month-btn');
        if (nextMonthBtn) {
            nextMonthBtn.addEventListener('click', () => {
                console.log('下一月');
            });
        }
    }
    
    /**
     * 初始化天气和季节显示
     */
    initWeatherAndSeason() {
        console.log('初始化天气和季节显示');
        // 这里可以实现天气和季节显示的逻辑
    }
    
    /**
     * 初始化编辑模态框
     */
    initEditModal() {
        // 获取模态框元素
        const modal = document.getElementById('edit-modal');
        if (!modal) return;
        
        // 关闭按钮
        const closeBtn = modal.querySelector('.close');
        if (closeBtn) {
            closeBtn.addEventListener('click', () => {
                modal.style.display = 'none';
            });
        }
        
        // 取消按钮
        const cancelBtn = document.getElementById('cancel-edit-btn');
        if (cancelBtn) {
            cancelBtn.addEventListener('click', () => {
                modal.style.display = 'none';
            });
        }
        
        // 点击模态框外部关闭
        window.addEventListener('click', (e) => {
            if (e.target === modal) {
                modal.style.display = 'none';
            }
        });
        
        // 表单提交
        const editForm = document.getElementById('edit-form');
        if (editForm) {
            editForm.addEventListener('submit', (e) => {
                e.preventDefault();
                this.saveLocationChanges();
            });
        }
    }
    
    /**
     * 显示编辑模态框
     */
    showEditModal() {
        const modal = document.getElementById('edit-modal');
        if (modal) {
            modal.style.display = 'block';
        }
    }
    
    /**
     * 保存地点更改
     */
    saveLocationChanges() {
        const formData = new FormData(document.getElementById('edit-form'));
        const locationData = Object.fromEntries(formData);
        
        console.log('保存地点更改:', locationData);
        
        // 关闭模态框
        const modal = document.getElementById('edit-modal');
        if (modal) {
            modal.style.display = 'none';
        }
        
        alert('地点信息已保存');
    }
    
    /**
     * 初始化信息页面
     */
    initInfoPage() {
        this.initInfoNav();
        this.initNewsSystem();
        this.initForumSystem();
        this.initMessagesSystem();
        this.initNotificationsSystem();
        this.initCreatePostModal();
    }
    
    /**
     * 初始化信息导航
     */
    initInfoNav() {
        const infoNavBtns = document.querySelectorAll('.info-nav-btn');
        if (!infoNavBtns) return;
        
        infoNavBtns.forEach(btn => {
            btn.addEventListener('click', () => {
                // 移除其他导航按钮的active类
                infoNavBtns.forEach(b => b.classList.remove('active'));
                // 添加当前导航按钮的active类
                btn.classList.add('active');
                
                // 切换信息内容区域
                const infoType = btn.dataset.infoType;
                this.switchInfoContent(infoType);
            });
        });
    }
    
    /**
     * 切换信息内容区域
     * @param {string} infoType - 信息类型
     */
    switchInfoContent(infoType) {
        // 隐藏所有信息内容区域
        const contentSections = document.querySelectorAll('.info-content-section');
        contentSections.forEach(section => section.classList.remove('active'));
        
        // 显示当前信息内容区域
        const targetSection = document.getElementById(`${infoType}-content`);
        if (targetSection) {
            targetSection.classList.add('active');
        }
        
        // 根据信息类型初始化对应内容
        switch (infoType) {
            case 'news':
                this.initNewsSystem();
                break;
            case 'forum':
                this.initForumSystem();
                break;
            case 'messages':
                this.initMessagesSystem();
                break;
            case 'notifications':
                this.initNotificationsSystem();
                break;
        }
    }
    
    /**
     * 初始化新闻系统
     */
    initNewsSystem() {
        this.initNewsCategories();
        this.initNewsTimeline();
    }
    
    /**
     * 初始化新闻分类
     */
    initNewsCategories() {
        const newsCategoryBtns = document.querySelectorAll('.news-category-btn');
        if (!newsCategoryBtns) return;
        
        newsCategoryBtns.forEach(btn => {
            btn.addEventListener('click', () => {
                // 移除其他分类按钮的active类
                newsCategoryBtns.forEach(b => b.classList.remove('active'));
                // 添加当前分类按钮的active类
                btn.classList.add('active');
                
                // 过滤新闻
                const category = btn.dataset.category;
                this.filterNews(category);
            });
        });
    }
    
    /**
     * 初始化新闻时间线
     */
    initNewsTimeline() {
        const newsTimeline = document.querySelector('.news-timeline');
        if (!newsTimeline) return;
        
        // 模拟新闻数据
        const newsItems = [
            { id: '1', title: '世界经济持续增长', category: 'world', date: '2026-01-20', content: '据最新数据显示，全球经济在过去一年持续增长，增长率达到3.5%...', impact: '全球经济繁荣将影响游戏中商业活动' },
            { id: '2', title: '本地举办科技展览', category: 'local', date: '2026-01-19', content: '本市将于下周举办大型科技展览，展示最新科技成果...', impact: '参加展览可能获得新技能或机会' },
            { id: '3', title: '游戏行业发展迅速', category: 'industry', date: '2026-01-18', content: '游戏行业在过去几年发展迅速，市场规模突破千亿美元...', impact: '游戏行业的发展将影响游戏中相关职业' },
            { id: '4', title: '新药物研发取得突破', category: 'world', date: '2026-01-17', content: '科学家在治疗某疾病方面取得重大突破...', impact: '医疗技术进步将影响游戏中健康系统' }
        ];
        
        // 清空现有内容
        newsTimeline.innerHTML = '';
        
        // 添加新闻条目
        newsItems.forEach(news => {
            const newsItem = document.createElement('div');
            newsItem.className = `news-item news-${news.category}`;
            newsItem.dataset.newsId = news.id;
            newsItem.innerHTML = `
                <div class="news-item-header">
                    <h4>${news.title}</h4>
                    <span class="news-category-badge">${this.getNewsCategoryName(news.category)}</span>
                </div>
                <div class="news-item-meta">
                    <span class="news-date">${news.date}</span>
                </div>
                <div class="news-item-preview">${this.truncateString(news.content, 100)}</div>
            `;
            
            // 添加点击事件
            newsItem.addEventListener('click', () => {
                this.showNewsDetail(news.id);
            });
            
            newsTimeline.appendChild(newsItem);
        });
    }
    
    /**
     * 获取新闻分类名称
     * @param {string} category - 分类代码
     * @returns {string} 分类名称
     */
    getNewsCategoryName(category) {
        const categoryNames = {
            'world': '世界',
            'local': '本地',
            'industry': '行业'
        };
        return categoryNames[category] || category;
    }
    
    /**
     * 过滤新闻
     * @param {string} category - 新闻分类
     */
    filterNews(category) {
        const newsItems = document.querySelectorAll('.news-item');
        if (!newsItems) return;
        
        newsItems.forEach(item => {
            if (category === 'all' || item.classList.contains(`news-${category}`)) {
                item.style.display = 'block';
            } else {
                item.style.display = 'none';
            }
        });
    }
    
    /**
     * 显示新闻详情
     * @param {string} newsId - 新闻ID
     */
    showNewsDetail(newsId) {
        const newsDetail = document.getElementById('news-detail');
        if (!newsDetail) return;
        
        // 模拟新闻详情数据
        const newsDetails = {
            '1': {
                title: '世界经济持续增长',
                category: 'world',
                date: '2026-01-20',
                content: '据最新数据显示，全球经济在过去一年持续增长，增长率达到3.5%。这一增长主要得益于科技行业的快速发展和全球贸易的复苏。专家预测，未来几年经济增长将继续保持稳定...',
                impact: '全球经济繁荣将影响游戏中商业活动，商业投资回报率可能提高，就业机会增加。'
            },
            '2': {
                title: '本地举办科技展览',
                category: 'local',
                date: '2026-01-19',
                content: '本市将于下周举办大型科技展览，展示最新科技成果。展览将包括人工智能、虚拟现实、生物技术等多个领域的最新进展。门票现已开始发售...',
                impact: '参加展览可能获得新技能或机会，与行业专家交流可能获得重要信息。'
            },
            '3': {
                title: '游戏行业发展迅速',
                category: 'industry',
                date: '2026-01-18',
                content: '游戏行业在过去几年发展迅速，市场规模突破千亿美元。移动游戏和云游戏成为增长的主要驱动力...',
                impact: '游戏行业的发展将影响游戏中相关职业，游戏开发、直播等职业的收入可能提高。'
            },
            '4': {
                title: '新药物研发取得突破',
                category: 'world',
                date: '2026-01-17',
                content: '科学家在治疗某疾病方面取得重大突破，新药物临床试验取得良好效果。这一突破可能为全球数百万患者带来希望...',
                impact: '医疗技术进步将影响游戏中健康系统，角色健康恢复速度可能提高。'
            }
        };
        
        const detail = newsDetails[newsId];
        if (detail) {
            newsDetail.innerHTML = `
                <h3>${detail.title}</h3>
                <div class="news-detail-meta">
                    <span class="news-category-badge">${this.getNewsCategoryName(detail.category)}</span>
                    <span class="news-date">${detail.date}</span>
                </div>
                <div class="news-detail-content">${detail.content}</div>
                <div class="news-impact">
                    <h4>对游戏的影响</h4>
                    <p>${detail.impact}</p>
                </div>
                <div class="news-actions">
                    <button class="btn btn-secondary" onclick="document.getElementById('news-detail').style.display = 'none'">返回列表</button>
                </div>
            `;
            newsDetail.style.display = 'block';
        }
    }
    
    /**
     * 初始化论坛系统
     */
    initForumSystem() {
        this.initForumCategories();
        this.initForumPosts();
        
        // 发帖按钮事件
        const createPostBtn = document.getElementById('create-post-btn');
        if (createPostBtn) {
            createPostBtn.addEventListener('click', () => {
                this.showCreatePostModal();
            });
        }
    }
    
    /**
     * 初始化论坛分类
     */
    initForumCategories() {
        const forumCategoryBtns = document.querySelectorAll('.forum-category-btn');
        if (!forumCategoryBtns) return;
        
        forumCategoryBtns.forEach(btn => {
            btn.addEventListener('click', () => {
                // 移除其他分类按钮的active类
                forumCategoryBtns.forEach(b => b.classList.remove('active'));
                // 添加当前分类按钮的active类
                btn.classList.add('active');
                
                // 过滤帖子
                const category = btn.dataset.category;
                this.filterForumPosts(category);
            });
        });
    }
    
    /**
     * 初始化论坛帖子
     */
    initForumPosts() {
        const forumPostsList = document.querySelector('.forum-posts-list');
        if (!forumPostsList) return;
        
        // 模拟帖子数据
        const posts = [
            { id: '1', title: '新手入门指南', category: 'game', author: '游戏达人', date: '2026-01-20', replies: 15, views: 200 },
            { id: '2', title: '分享我的游戏经历', category: 'life', author: '游戏爱好者', date: '2026-01-19', replies: 8, views: 150 },
            { id: '3', title: '游戏中的经济系统分析', category: 'general', author: '经济专家', date: '2026-01-18', replies: 20, views: 300 },
            { id: '4', title: '如何提高游戏中的社交能力', category: 'game', author: '社交达人', date: '2026-01-17', replies: 12, views: 180 }
        ];
        
        // 清空现有内容
        forumPostsList.innerHTML = '';
        
        // 添加帖子条目
        posts.forEach(post => {
            const postItem = document.createElement('div');
            postItem.className = `forum-post-item forum-${post.category}`;
            postItem.dataset.postId = post.id;
            postItem.innerHTML = `
                <div class="forum-post-header">
                    <h4>${post.title}</h4>
                    <span class="forum-category-badge">${this.getForumCategoryName(post.category)}</span>
                </div>
                <div class="forum-post-meta">
                    <span class="forum-author">作者: ${post.author}</span>
                    <span class="forum-date">${post.date}</span>
                    <span class="forum-replies">回复: ${post.replies}</span>
                    <span class="forum-views">浏览: ${post.views}</span>
                </div>
            `;
            
            // 添加点击事件
            postItem.addEventListener('click', () => {
                this.showForumPostDetail(post.id);
            });
            
            forumPostsList.appendChild(postItem);
        });
    }
    
    /**
     * 获取论坛分类名称
     * @param {string} category - 分类代码
     * @returns {string} 分类名称
     */
    getForumCategoryName(category) {
        const categoryNames = {
            'general': '综合讨论',
            'game': '游戏攻略',
            'life': '生活分享'
        };
        return categoryNames[category] || category;
    }
    
    /**
     * 过滤论坛帖子
     * @param {string} category - 帖子分类
     */
    filterForumPosts(category) {
        const forumPosts = document.querySelectorAll('.forum-post-item');
        if (!forumPosts) return;
        
        forumPosts.forEach(post => {
            if (category === 'all' || post.classList.contains(`forum-${category}`)) {
                post.style.display = 'block';
            } else {
                post.style.display = 'none';
            }
        });
    }
    
    /**
     * 显示论坛帖子详情
     * @param {string} postId - 帖子ID
     */
    showForumPostDetail(postId) {
        const forumPostDetail = document.getElementById('forum-post-detail');
        if (!forumPostDetail) return;
        
        // 模拟帖子详情数据
        const postDetails = {
            '1': {
                title: '新手入门指南',
                category: 'game',
                author: '游戏达人',
                date: '2026-01-20',
                content: '这是一篇新手入门指南，帮助新玩家快速了解游戏...',
                replies: [
                    { id: '1-1', author: '新玩家1', date: '2026-01-20', content: '非常有用，谢谢分享！' },
                    { id: '1-2', author: '新玩家2', date: '2026-01-20', content: '请问如何快速提升属性？' },
                    { id: '1-3', author: '游戏达人', date: '2026-01-20', content: '可以通过完成任务和学习技能来提升属性。' }
                ]
            },
            '2': {
                title: '分享我的游戏经历',
                category: 'life',
                author: '游戏爱好者',
                date: '2026-01-19',
                content: '我在游戏中已经玩了一个月了，分享一下我的经历...',
                replies: [
                    { id: '2-1', author: '玩家A', date: '2026-01-19', content: '很精彩的经历！' },
                    { id: '2-2', author: '玩家B', date: '2026-01-19', content: '我也有类似的经历。' }
                ]
            },
            '3': {
                title: '游戏中的经济系统分析',
                category: 'general',
                author: '经济专家',
                date: '2026-01-18',
                content: '游戏中的经济系统非常复杂，我来分析一下...',
                replies: [
                    { id: '3-1', author: '玩家C', date: '2026-01-18', content: '分析得很到位！' },
                    { id: '3-2', author: '玩家D', date: '2026-01-18', content: '学习了，谢谢分享。' }
                ]
            },
            '4': {
                title: '如何提高游戏中的社交能力',
                category: 'game',
                author: '社交达人',
                date: '2026-01-17',
                content: '社交能力在游戏中很重要，我来分享一些提高社交能力的方法...',
                replies: [
                    { id: '4-1', author: '玩家E', date: '2026-01-17', content: '很实用的建议！' },
                    { id: '4-2', author: '玩家F', date: '2026-01-17', content: '我会试试这些方法。' }
                ]
            }
        };
        
        const detail = postDetails[postId];
        if (detail) {
            let repliesHtml = '';
            detail.replies.forEach(reply => {
                repliesHtml += `
                    <div class="forum-post-reply">
                        <div class="reply-header">
                            <span class="reply-author">${reply.author}</span>
                            <span class="reply-date">${reply.date}</span>
                        </div>
                        <div class="reply-content">${reply.content}</div>
                    </div>
                `;
            });
            
            forumPostDetail.innerHTML = `
                <h3>${detail.title}</h3>
                <div class="forum-post-detail-meta">
                    <span class="forum-category-badge">${this.getForumCategoryName(detail.category)}</span>
                    <span class="forum-author">作者: ${detail.author}</span>
                    <span class="forum-date">${detail.date}</span>
                </div>
                <div class="forum-post-detail-content">${detail.content}</div>
                <div class="forum-post-replies">
                    <h4>回复 (${detail.replies.length})</h4>
                    ${repliesHtml}
                </div>
                <div class="forum-post-actions">
                    <button class="btn btn-secondary" onclick="document.getElementById('forum-post-detail').style.display = 'none'">返回列表</button>
                </div>
            `;
            forumPostDetail.style.display = 'block';
        }
    }
    
    /**
     * 初始化通讯系统
     */
    initMessagesSystem() {
        this.initMessagesTabs();
        this.initMessagesList();
        this.initMessagesSearch();
    }
    
    /**
     * 初始化通讯标签页
     */
    initMessagesTabs() {
        const messagesTabBtns = document.querySelectorAll('.messages-tab-btn');
        if (!messagesTabBtns) return;
        
        messagesTabBtns.forEach(btn => {
            btn.addEventListener('click', () => {
                // 移除其他标签按钮的active类
                messagesTabBtns.forEach(b => b.classList.remove('active'));
                // 添加当前标签按钮的active类
                btn.classList.add('active');
                
                // 切换通讯类型
                const messagesType = btn.dataset.messagesType;
                this.switchMessagesType(messagesType);
            });
        });
    }
    
    /**
     * 切换通讯类型
     * @param {string} messagesType - 通讯类型
     */
    switchMessagesType(messagesType) {
        // 重新初始化通讯列表
        this.initMessagesList(messagesType);
    }
    
    /**
     * 初始化通讯列表
     * @param {string} messagesType - 通讯类型
     */
    initMessagesList(messagesType = 'sms') {
        const messagesList = document.querySelector('.messages-list');
        if (!messagesList) return;
        
        // 模拟通讯数据
        let messages = [];
        
        switch (messagesType) {
            case 'sms':
                messages = [
                    { id: '1', sender: '朋友A', content: '最近怎么样？', date: '2026-01-20 14:30', type: 'sms', unread: true },
                    { id: '2', sender: '家人', content: '记得回家吃饭', date: '2026-01-20 12:00', type: 'sms' },
                    { id: '3', sender: '同事', content: '明天的会议改到下午2点', date: '2026-01-19 18:00', type: 'sms' }
                ];
                break;
            case 'email':
                messages = [
                    { id: '4', sender: '公司', subject: '关于年度总结', content: '请提交年度总结...', date: '2026-01-20 10:00', type: 'email', unread: true },
                    { id: '5', sender: '游戏系统', subject: '游戏更新通知', content: '游戏已更新到最新版本...', date: '2026-01-19 15:00', type: 'email' },
                    { id: '6', sender: '学校', subject: '成绩通知', content: '你的考试成绩已公布...', date: '2026-01-18 09:00', type: 'email' }
                ];
                break;
            case 'social':
                messages = [
                    { id: '7', sender: '好友B', content: '我发布了新动态，快来看看！', date: '2026-01-20 16:00', type: 'social', unread: true },
                    { id: '8', sender: '游戏官方', content: '新活动即将开始，敬请期待！', date: '2026-01-20 11:00', type: 'social' },
                    { id: '9', sender: '名人C', content: '分享一些人生经验...', date: '2026-01-19 19:00', type: 'social' }
                ];
                break;
        }
        
        // 清空现有内容
        messagesList.innerHTML = '';
        
        // 添加通讯条目
        messages.forEach(message => {
            const messageItem = document.createElement('div');
            messageItem.className = `message-item message-${message.type} ${message.unread ? 'unread' : ''}`;
            messageItem.dataset.messageId = message.id;
            messageItem.innerHTML = `
                <div class="message-item-header">
                    <div class="message-sender">${message.sender}</div>
                    ${message.subject ? `<div class="message-subject">${message.subject}</div>` : ''}
                </div>
                <div class="message-item-content">${this.truncateString(message.content || message.content, 80)}</div>
                <div class="message-item-meta">
                    <span class="message-date">${message.date}</span>
                </div>
            `;
            
            // 添加点击事件
            messageItem.addEventListener('click', () => {
                this.showMessageDetail(message.id, message.type);
                // 标记为已读
                messageItem.classList.remove('unread');
            });
            
            messagesList.appendChild(messageItem);
        });
    }
    
    /**
     * 初始化通讯搜索
     */
    initMessagesSearch() {
        const messagesSearch = document.getElementById('messages-search');
        if (!messagesSearch) return;
        
        messagesSearch.addEventListener('input', (e) => {
            const searchTerm = e.target.value.toLowerCase();
            this.searchMessages(searchTerm);
        });
    }
    
    /**
     * 搜索通讯
     * @param {string} searchTerm - 搜索关键词
     */
    searchMessages(searchTerm) {
        const messageItems = document.querySelectorAll('.message-item');
        if (!messageItems) return;
        
        messageItems.forEach(item => {
            const text = item.textContent.toLowerCase();
            if (text.includes(searchTerm)) {
                item.style.display = 'block';
            } else {
                item.style.display = 'none';
            }
        });
    }
    
    /**
     * 显示通讯详情
     * @param {string} messageId - 通讯ID
     * @param {string} messageType - 通讯类型
     */
    showMessageDetail(messageId, messageType) {
        const messageDetail = document.getElementById('message-detail');
        if (!messageDetail) return;
        
        // 模拟通讯详情数据
        const messageDetails = {
            '1': {
                sender: '朋友A',
                type: 'sms',
                date: '2026-01-20 14:30',
                content: '最近怎么样？好久没联系了，想约你出来聚聚。',
                conversation: [
                    { sender: '朋友A', date: '2026-01-20 14:30', content: '最近怎么样？好久没联系了，想约你出来聚聚。' },
                    { sender: '我', date: '2026-01-20 14:35', content: '我挺好的，最近有点忙。' },
                    { sender: '朋友A', date: '2026-01-20 14:40', content: '忙完了记得联系我啊。' }
                ]
            },
            '4': {
                sender: '公司',
                type: 'email',
                date: '2026-01-20 10:00',
                subject: '关于年度总结',
                content: '请在1月31日前提交年度总结报告，谢谢配合。',
                conversation: [
                    { sender: '公司', date: '2026-01-20 10:00', content: '请在1月31日前提交年度总结报告，谢谢配合。' }
                ]
            },
            '7': {
                sender: '好友B',
                type: 'social',
                date: '2026-01-20 16:00',
                content: '我发布了新动态，快来看看！',
                conversation: [
                    { sender: '好友B', date: '2026-01-20 16:00', content: '我发布了新动态，快来看看！' }
                ]
            }
        };
        
        const detail = messageDetails[messageId];
        if (detail) {
            let conversationHtml = '';
            detail.conversation.forEach(msg => {
                conversationHtml += `
                    <div class="message-conversation-item ${msg.sender === '我' ? 'sent' : 'received'}">
                        <div class="message-sender">${msg.sender}</div>
                        <div class="message-content">${msg.content}</div>
                        <div class="message-date">${msg.date}</div>
                    </div>
                `;
            });
            
            messageDetail.innerHTML = `
                <div class="message-detail-header">
                    <h3>${detail.sender}</h3>
                    ${detail.subject ? `<div class="message-subject">${detail.subject}</div>` : ''}
                    <div class="message-meta">
                        <span class="message-type-badge">${this.getMessageTypeName(detail.type)}</span>
                        <span class="message-date">${detail.date}</span>
                    </div>
                </div>
                <div class="message-conversation">
                    ${conversationHtml}
                </div>
                <div class="message-actions">
                    <button class="btn btn-secondary" onclick="document.getElementById('message-detail').style.display = 'none'">返回列表</button>
                    ${detail.type === 'sms' || detail.type === 'email' ? `<button class="btn btn-primary">回复</button>` : ''}
                </div>
            `;
            messageDetail.style.display = 'block';
        }
    }
    
    /**
     * 获取通讯类型名称
     * @param {string} type - 通讯类型
     * @returns {string} 类型名称
     */
    getMessageTypeName(type) {
        const typeNames = {
            'sms': '短信',
            'email': '邮件',
            'social': '社交媒体'
        };
        return typeNames[type] || type;
    }
    
    /**
     * 初始化通知系统
     */
    initNotificationsSystem() {
        this.initNotificationsList();
        this.initNotificationsActions();
    }
    
    /**
     * 初始化通知列表
     */
    initNotificationsList() {
        const notificationsList = document.querySelector('.notifications-list');
        if (!notificationsList) return;
        
        // 模拟通知数据
        const notifications = [
            { id: '1', type: 'event', title: '游戏事件', content: '新的游戏事件已经触发', time: '10分钟前', read: false },
            { id: '2', type: 'npc', title: 'NPC消息', content: '有NPC想要联系你', time: '1小时前', read: false },
            { id: '3', type: 'task', title: '任务提醒', content: '你的任务即将到期', time: '3小时前', read: true },
            { id: '4', type: 'system', title: '系统通知', content: '游戏已更新到最新版本', time: '1天前', read: true },
            { id: '5', type: 'event', title: '游戏事件', content: '你获得了新的成就', time: '2天前', read: false }
        ];
        
        // 清空现有内容
        notificationsList.innerHTML = '';
        
        // 添加通知条目
        notifications.forEach(notification => {
            const notificationItem = document.createElement('div');
            notificationItem.className = `notification-item notification-${notification.type} ${notification.read ? 'read' : 'unread'}`;
            notificationItem.dataset.notificationId = notification.id;
            notificationItem.innerHTML = `
                <div class="notification-icon">${this.getNotificationIcon(notification.type)}</div>
                <div class="notification-content">
                    <h4>${notification.title}</h4>
                    <p>${notification.content}</p>
                    <span class="notification-time">${notification.time}</span>
                </div>
            `;
            
            // 添加点击事件
            notificationItem.addEventListener('click', () => {
                // 标记为已读
                notificationItem.classList.remove('unread');
                notificationItem.classList.add('read');
            });
            
            notificationsList.appendChild(notificationItem);
        });
    }
    
    /**
     * 获取通知图标
     * @param {string} type - 通知类型
     * @returns {string} 通知图标
     */
    getNotificationIcon(type) {
        const icons = {
            'event': '📅',
            'npc': '👤',
            'task': '📝',
            'system': '⚙️'
        };
        return icons[type] || '📢';
    }
    
    /**
     * 初始化通知操作
     */
    initNotificationsActions() {
        // 全部已读按钮
        const markAllReadBtn = document.getElementById('mark-all-read-btn');
        if (markAllReadBtn) {
            markAllReadBtn.addEventListener('click', () => {
                const notificationItems = document.querySelectorAll('.notification-item');
                notificationItems.forEach(item => {
                    item.classList.remove('unread');
                    item.classList.add('read');
                });
            });
        }
        
        // 清空通知按钮
        const clearNotificationsBtn = document.getElementById('clear-notifications-btn');
        if (clearNotificationsBtn) {
            clearNotificationsBtn.addEventListener('click', () => {
                const notificationsList = document.querySelector('.notifications-list');
                if (notificationsList) {
                    notificationsList.innerHTML = '<p>没有通知</p>';
                }
            });
        }
    }
    
    /**
     * 初始化发帖模态框
     */
    initCreatePostModal() {
        // 获取模态框元素
        const modal = document.getElementById('create-post-modal');
        if (!modal) return;
        
        // 关闭按钮
        const closeBtn = modal.querySelector('.close');
        if (closeBtn) {
            closeBtn.addEventListener('click', () => {
                modal.style.display = 'none';
            });
        }
        
        // 取消按钮
        const cancelBtn = document.getElementById('cancel-post-btn');
        if (cancelBtn) {
            cancelBtn.addEventListener('click', () => {
                modal.style.display = 'none';
            });
        }
        
        // 点击模态框外部关闭
        window.addEventListener('click', (e) => {
            if (e.target === modal) {
                modal.style.display = 'none';
            }
        });
        
        // 表单提交
        const createPostForm = document.getElementById('create-post-form');
        if (createPostForm) {
            createPostForm.addEventListener('submit', (e) => {
                e.preventDefault();
                this.createPost();
            });
        }
    }
    
    /**
     * 显示发帖模态框
     */
    showCreatePostModal() {
        const modal = document.getElementById('create-post-modal');
        if (modal) {
            modal.style.display = 'block';
        }
    }
    
    /**
     * 创建帖子
     */
    createPost() {
        const formData = new FormData(document.getElementById('create-post-form'));
        const postData = Object.fromEntries(formData);
        
        console.log('创建帖子:', postData);
        
        // 关闭模态框
        const modal = document.getElementById('create-post-modal');
        if (modal) {
            modal.style.display = 'none';
        }
        
        // 重置表单
        document.getElementById('create-post-form').reset();
        
        alert('帖子已发布（由AI生成内容）');
    }
    
    /**
     * 初始化目标系统
     */
    initGoalsSystem() {
        const goalsList = document.getElementById('goals-list');
        if (!goalsList) return;
        
        // 模拟目标数据
        const goals = [
            { 
                title: '开始冒险', 
                status: '进行中', 
                progress: 30, 
                description: '开始你的人生冒险，探索这个世界',
                type: 'main'
            },
            { 
                title: '学习新技能', 
                status: '待开始', 
                progress: 0, 
                description: '学习一项新的技能',
                type: 'side'
            },
            { 
                title: '提高属性', 
                status: '进行中', 
                progress: 50, 
                description: '提高你的各项属性',
                type: 'daily'
            }
        ];
        
        // 清空现有内容
        goalsList.innerHTML = '';
        
        // 添加目标条目
        goals.forEach(goal => {
            const goalElement = document.createElement('div');
            goalElement.className = 'goal-item';
            goalElement.dataset.goalType = goal.type;
            goalElement.innerHTML = `
                <div class="goal-header">
                    <h4>${goal.title}</h4>
                    <span class="goal-status">${goal.status}</span>
                </div>
                <div class="goal-progress">
                    <div class="goal-bar" style="width: ${goal.progress}%"></div>
                    <span class="goal-percentage">${goal.progress}%</span>
                </div>
                <div class="goal-desc">${goal.description}</div>
            `;
            goalsList.appendChild(goalElement);
        });
    }
    
    /**
     * 初始化背包系统
     */
    initInventorySystem() {
        const inventoryGrid = document.getElementById('inventory-grid');
        if (!inventoryGrid) return;
        
        // 模拟物品数据
        const items = [
            { id: '1', name: '书本', icon: '📚', type: 'other', count: 1 },
            { id: '2', name: '苹果', icon: '🍎', type: 'consumable', count: 3 },
            { id: '3', name: '工具', icon: '🔧', type: 'equipment', count: 1 },
            { id: '4', name: '剑', icon: '⚔️', type: 'weapon', count: 1 }
        ];
        
        // 清空现有内容
        inventoryGrid.innerHTML = '';
        
        // 添加物品
        items.forEach(item => {
            const itemElement = document.createElement('div');
            itemElement.className = 'inventory-item';
            itemElement.dataset.itemId = item.id;
            itemElement.dataset.itemType = item.type;
            itemElement.innerHTML = `
                <div class="item-icon">${item.icon}</div>
                <div class="item-name">${item.name}</div>
                <div class="item-count">x${item.count}</div>
            `;
            inventoryGrid.appendChild(itemElement);
        });
        
        // 重新绑定物品点击事件
        this.initInventory();
    }
    
    /**
     * 初始化编辑信息功能
     */
    initEditInfo() {
        const editBtn = document.getElementById('edit-info-btn');
        if (editBtn) {
            editBtn.addEventListener('click', () => {
                alert('编辑信息功能开发中...');
            });
        }
    }
    
    /**
     * 初始化物品操作
     */
    initItemActions() {
        // 使用物品
        const useBtn = document.getElementById('use-item-btn');
        useBtn.addEventListener('click', () => {
            alert('使用物品功能开发中...');
        });
        
        // 丢弃物品
        const dropBtn = document.getElementById('drop-item-btn');
        dropBtn.addEventListener('click', () => {
            alert('丢弃物品功能开发中...');
        });
    }
}

// 游戏主控制器类
class GameManager {
    constructor() {
        // 初始化各个管理器
        this.dataManager = new DataManager();
        this.stateManager = new StateManager(this.dataManager);
        this.uiManager = new UIManager(this.dataManager);
        
        // 获取API配置
        const apiConfig = this.dataManager.getGameData('api_config') || {};
        this.aiClient = new AIClient(apiConfig);
        
        // 初始化日志管理器
        this.logManager = window.logManager || console;
        
        this.init();
    }
    
    /**
     * 初始化游戏
     */
    init() {
        this.logManager.info('游戏初始化...');
        
        // 绑定事件
        this.bindEvents();
        
        // 初始化界面
        this.updateUI();
        
        // 生成初始对话
        this.generateInitialDialogue();
        
        this.logManager.info('游戏初始化完成！');
    }
    
    /**
     * 绑定事件
     */
    bindEvents() {
        // UI事件
        this.uiManager.onMessageSent((content) => this.handleUserMessage(content));
        this.uiManager.onOptionSelected((option) => this.handleOptionSelected(option));
        this.uiManager.onTabChanged((tabName) => this.handleTabChanged(tabName));
        this.uiManager.onTimeJump((jumpData) => this.handleTimeJump(jumpData));
        
        // AI事件
        this.aiClient.onResponse((response) => this.handleAIResponse(response));
        this.aiClient.onProcessingChange((isProcessing) => this.uiManager.showLoading(isProcessing));
        
        // 状态事件
        this.stateManager.onStateChanged((state) => this.updateUI(state));
        
        // 数据事件
        this.dataManager.onDataUpdated((key, data) => this.handleDataUpdated(key, data));
    }
    
    /**
     * 更新界面
     * @param {Object} state - 当前游戏状态
     */
    updateUI(state = this.stateManager.getState()) {
        // 更新状态栏
        this.uiManager.updateStatusBar({
            time: state.currentTime,
            location: state.currentLocation
        });
    }
    
    /**
     * 处理用户消息
     * @param {string} content - 用户输入内容
     */
    async handleUserMessage(content) {
        // 创建用户消息
        const userMessage = {
            id: Utils.generateId(),
            sender: 'player',
            content: content,
            timestamp: Date.now(),
            options: [],
            isRead: true
        };
        
        // 显示用户消息
        this.uiManager.addMessageBubble(userMessage);
        
        // 保存消息到本地存储
        this.dataManager.saveMessage(userMessage);
        
        // 发送消息给AI
        await this.aiClient.sendMessage(content);
    }
    
    /**
     * 处理AI响应
     * @param {Object} response - AI响应
     */
    handleAIResponse(response) {
        if (response) {
            // 显示AI消息
            this.uiManager.addMessageBubble(response);
            
            // 保存消息到本地存储
            this.dataManager.saveMessage(response);
        }
    }
    
    /**
     * 处理选项选择
     * @param {Object} option - 选择的选项
     */
    async handleOptionSelected(option) {
        // 将选项作为用户输入处理
        await this.handleUserMessage(option.text);
    }
    
    /**
     * 处理时间跳跃
     * @param {Object} jumpData - 跳跃数据
     */
    async handleTimeJump(jumpData) {
        // 创建时间跳跃消息
        const jumpMessage = {
            id: Utils.generateId(),
            sender: 'system',
            content: `开始${jumpData.type === 'day' ? '结束今日' : jumpData.type === 'week' ? '结束本周' : '结束今年'}...`,
            timestamp: Date.now(),
            options: [],
            isRead: true
        };
        
        // 显示时间跳跃消息
        this.uiManager.addMessageBubble(jumpMessage);
        
        // 保存消息到本地存储
        this.dataManager.saveMessage(jumpMessage);
        
        // 发送时间跳跃请求给AI
        await this.aiClient.sendTimeJumpRequest(jumpData.type);
    }
    
    /**
     * 处理模块操作
     * @param {string} action - 操作类型
     */
    handleModuleAction(action) {
        console.log('模块操作:', action);
        // 这里可以添加模块操作的处理逻辑
        
        // 示例：显示操作结果
        const moduleMessage = {
            id: Utils.generateId(),
            sender: 'system',
            content: `执行了模块操作: ${action}`,
            timestamp: Date.now(),
            options: [],
            isRead: true
        };
        
        this.uiManager.addMessageBubble(moduleMessage);
        this.dataManager.saveMessage(moduleMessage);
    }
    
    /**
     * 处理选项卡切换
     * @param {string} tabName - 选项卡名称
     */
    handleTabChanged(tabName) {
        console.log('切换到选项卡:', tabName);
        
        // 选项卡切换的额外逻辑
        if (tabName === 'character') {
            // 初始化角色页面
            this.uiManager.initCharacterPage();
        } else if (tabName === 'world') {
            // 初始化世界页面
            this.uiManager.initWorldPage();
        } else if (tabName === 'info') {
            // 初始化信息页面
            this.uiManager.initInfoPage();
        } else if (tabName === 'settings') {
            // 初始化设置页面
            this.uiManager.initSettingsPage();
        }
    }
    
    /**
     * 处理数据更新
     * @param {string} key - 数据键名
     * @param {*} data - 更新的数据
     */
    handleDataUpdated(key, data) {
        console.log('数据更新:', key, data);
        // 这里可以添加数据更新的处理逻辑
    }
    
    /**
     * 生成初始对话
     */
    async generateInitialDialogue() {
        await this.aiClient.generateInitialDialogue();
    }
    
    /**
     * 开始游戏
     */
    startGame() {
        this.stateManager.setGamePhase('playing');
        console.log('游戏开始！');
    }
    
    /**
     * 暂停游戏
     */
    pauseGame() {
        this.stateManager.updateState({ isPaused: true });
        console.log('游戏暂停！');
    }
    
    /**
     * 继续游戏
     */
    resumeGame() {
        this.stateManager.updateState({ isPaused: false });
        console.log('游戏继续！');
    }
    
    /**
     * 重置游戏
     */
    resetGame() {
        if (confirm('确定要重置游戏吗？所有进度将丢失！')) {
            this.dataManager.clearAllData();
            window.location.reload();
        }
    }
}

// 角色创建管理器
class CharacterCreationManager {
    constructor() {
        this.availablePoints = 30;
        this.totalPoints = 40;
        this.attributes = ['intelligence', 'charisma', 'physique', 'emotional', 'luck', 'willpower', 'creativity', 'adaptability'];
        this.init();
    }
    
    init() {
        this.bindEvents();
        this.updateAttributePoints();
        this.drawRadarChart();
    }
    
    bindEvents() {
        // 随机生成按钮
        document.getElementById('random-generate-btn').addEventListener('click', () => {
            this.generateRandomCharacter();
        });
        
        // 属性增减按钮
        document.querySelectorAll('.attr-btn').forEach(btn => {
            btn.addEventListener('click', (e) => {
                const attr = e.target.dataset.attr;
                const isIncrease = e.target.classList.contains('attr-increase');
                this.updateAttribute(attr, isIncrease);
            });
        });
        
        // 开始游戏按钮
        document.getElementById('start-game-btn').addEventListener('click', () => {
            this.startGame();
        });
        
        // 属性输入变化监听
        this.attributes.forEach(attr => {
            document.getElementById(`attr-${attr}`).addEventListener('change', () => {
                this.updateAttributePoints();
                this.drawRadarChart();
            });
        });
    }
    
    // 更新属性值
    updateAttribute(attr, isIncrease) {
        const input = document.getElementById(`attr-${attr}`);
        let value = parseInt(input.value);
        
        if (isIncrease && this.availablePoints > 0 && value < 10) {
            value++;
            this.availablePoints--;
        } else if (!isIncrease && value > 1) {
            value--;
            this.availablePoints++;
        }
        
        input.value = value;
        this.updateAttributePoints();
        this.drawRadarChart();
    }
    
    // 更新剩余点数显示
    updateAttributePoints() {
        let usedPoints = 0;
        this.attributes.forEach(attr => {
            usedPoints += parseInt(document.getElementById(`attr-${attr}`).value);
        });
        
        this.availablePoints = this.totalPoints - usedPoints;
        document.getElementById('attr-remaining').textContent = this.availablePoints;
    }
    
    // 绘制雷达图
    drawRadarChart() {
        const canvas = document.getElementById('attribute-radar');
        const ctx = canvas.getContext('2d');
        
        // 清除画布
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        
        const centerX = canvas.width / 2;
        const centerY = canvas.height / 2;
        const radius = Math.min(centerX, centerY) - 20;
        
        // 获取属性值
        const values = this.attributes.map(attr => {
            return parseInt(document.getElementById(`attr-${attr}`).value) / 10 * radius;
        });
        
        const labels = ['智力', '魅力', '体魄', '情商', '运气', '意志', '创造力', '适应力'];
        const angleStep = (2 * Math.PI) / this.attributes.length;
        
        // 绘制网格
        ctx.strokeStyle = '#e0e0e0';
        ctx.lineWidth = 1;
        
        for (let i = 1; i <= 5; i++) {
            ctx.beginPath();
            const currentRadius = (i / 5) * radius;
            
            for (let j = 0; j < this.attributes.length; j++) {
                const angle = j * angleStep - Math.PI / 2;
                const x = centerX + Math.cos(angle) * currentRadius;
                const y = centerY + Math.sin(angle) * currentRadius;
                
                if (j === 0) {
                    ctx.moveTo(x, y);
                } else {
                    ctx.lineTo(x, y);
                }
            }
            ctx.closePath();
            ctx.stroke();
        }
        
        // 绘制轴线
        ctx.strokeStyle = '#999';
        ctx.lineWidth = 1;
        
        for (let i = 0; i < this.attributes.length; i++) {
            const angle = i * angleStep - Math.PI / 2;
            const x = centerX + Math.cos(angle) * radius;
            const y = centerY + Math.sin(angle) * radius;
            
            ctx.beginPath();
            ctx.moveTo(centerX, centerY);
            ctx.lineTo(x, y);
            ctx.stroke();
        }
        
        // 绘制数据
        ctx.fillStyle = 'rgba(102, 126, 234, 0.5)';
        ctx.strokeStyle = '#667eea';
        ctx.lineWidth = 2;
        
        ctx.beginPath();
        for (let i = 0; i < this.attributes.length; i++) {
            const angle = i * angleStep - Math.PI / 2;
            const x = centerX + Math.cos(angle) * values[i];
            const y = centerY + Math.sin(angle) * values[i];
            
            if (i === 0) {
                ctx.moveTo(x, y);
            } else {
                ctx.lineTo(x, y);
            }
        }
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
        
        // 绘制标签
        ctx.fillStyle = '#333';
        ctx.font = '12px sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        
        for (let i = 0; i < this.attributes.length; i++) {
            const angle = i * angleStep - Math.PI / 2;
            const x = centerX + Math.cos(angle) * (radius + 20);
            const y = centerY + Math.sin(angle) * (radius + 20);
            
            ctx.fillText(labels[i], x, y);
        }
    }
    
    // 生成随机角色
    generateRandomCharacter() {
        // 随机姓名
        const firstNames = ['张', '王', '李', '赵', '刘', '陈', '杨', '黄', '周', '吴'];
        const lastNames = ['明', '华', '强', '芳', '娜', '伟', '秀英', '娜', '敏', '静'];
        const randomName = firstNames[Math.floor(Math.random() * firstNames.length)] + 
                          lastNames[Math.floor(Math.random() * lastNames.length)];
        
        // 随机年龄
        const randomAge = Math.floor(Math.random() * 50) + 18;
        
        // 随机性别
        const genders = ['male', 'female', 'other'];
        const randomGender = genders[Math.floor(Math.random() * genders.length)];
        
        // 随机种族
        const races = ['human', 'elf', 'dwarf', 'orc', 'halfling'];
        const randomRace = races[Math.floor(Math.random() * races.length)];
        
        // 随机外貌
        const appearances = ['handsome', 'average', 'unique', 'plain'];
        const randomAppearance = appearances[Math.floor(Math.random() * appearances.length)];
        
        // 随机背景
        const families = ['wealthy', 'middle', 'poor', 'broken', 'orphan'];
        const upbringings = ['loving', 'strict', 'neglected', 'adventurous', 'stable'];
        const educations = ['highschool', 'college', 'graduate', 'vocational', 'self-taught'];
        
        // 随机分配属性点
        let pointsLeft = this.totalPoints;
        const attrValues = {};
        
        // 每个属性至少1点
        this.attributes.forEach(attr => {
            attrValues[attr] = 1;
            pointsLeft--;
        });
        
        // 随机分配剩余点数
        while (pointsLeft > 0) {
            const randomAttr = this.attributes[Math.floor(Math.random() * this.attributes.length)];
            if (attrValues[randomAttr] < 10) {
                attrValues[randomAttr]++;
                pointsLeft--;
            }
        }
        
        // 随机目标和世界观
        const lifeGoals = ['wealth', 'fame', 'knowledge', 'happiness', 'power', 'adventure'];
        const eras = ['ancient', 'medieval', 'modern', 'future', 'fantasy', 'scifi'];
        const tones = ['optimistic', 'realistic', 'dark', 'whimsical'];
        
        // 设置表单值
        document.getElementById('char-name').value = randomName;
        document.getElementById('char-age').value = randomAge;
        document.getElementById('char-gender').value = randomGender;
        document.getElementById('char-race').value = randomRace;
        document.getElementById('char-appearance').value = randomAppearance;
        document.getElementById('char-family').value = families[Math.floor(Math.random() * families.length)];
        document.getElementById('char-upbringing').value = upbringings[Math.floor(Math.random() * upbringings.length)];
        document.getElementById('char-education').value = educations[Math.floor(Math.random() * educations.length)];
        document.getElementById('char-life-goal').value = lifeGoals[Math.floor(Math.random() * lifeGoals.length)];
        document.getElementById('char-era').value = eras[Math.floor(Math.random() * eras.length)];
        document.getElementById('char-tone').value = tones[Math.floor(Math.random() * tones.length)];
        document.getElementById('char-supernatural').checked = Math.random() > 0.5;
        
        // 设置属性值
        this.attributes.forEach(attr => {
            document.getElementById(`attr-${attr}`).value = attrValues[attr];
        });
        
        // 更新点数和雷达图
        this.updateAttributePoints();
        this.drawRadarChart();
    }
    
    // 验证表单
    validateForm() {
        const form = document.getElementById('character-creation');
        const inputs = form.querySelectorAll('input[required], select[required], textarea[required]');
        
        for (const input of inputs) {
            if (!input.value.trim()) {
                alert(`请填写必填项：${input.previousElementSibling.textContent}`);
                input.focus();
                return false;
            }
        }
        
        // 验证年龄范围
        const age = parseInt(document.getElementById('char-age').value);
        if (age < 1 || age > 120) {
            alert('年龄必须在1-120之间');
            return false;
        }
        
        return true;
    }
    
    // 收集表单数据
    collectCharacterData() {
        const characterData = {
            id: Utils.generateId(),
            name: document.getElementById('char-name').value,
            age: parseInt(document.getElementById('char-age').value),
            gender: document.getElementById('char-gender').value,
            race: document.getElementById('char-race').value,
            appearance: document.getElementById('char-appearance').value,
            birthday: document.getElementById('char-birthday').value,
            background: {
                family: document.getElementById('char-family').value,
                upbringing: document.getElementById('char-upbringing').value,
                education: document.getElementById('char-education').value
            },
            stats: {
                intelligence: parseInt(document.getElementById('attr-intelligence').value),
                charisma: parseInt(document.getElementById('attr-charisma').value),
                physique: parseInt(document.getElementById('attr-physique').value),
                emotional: parseInt(document.getElementById('attr-emotional').value),
                luck: parseInt(document.getElementById('attr-luck').value),
                willpower: parseInt(document.getElementById('attr-willpower').value),
                creativity: parseInt(document.getElementById('attr-creativity').value),
                adaptability: parseInt(document.getElementById('attr-adaptability').value),
                health: 100,
                energy: 100,
                happiness: 100
            },
            goals: {
                lifeGoal: document.getElementById('char-life-goal').value,
                shortGoal: document.getElementById('char-short-goal').value
            },
            world: {
                era: document.getElementById('char-era').value,
                tone: document.getElementById('char-tone').value,
                supernatural: document.getElementById('char-supernatural').checked
            },
            skills: [],
            inventory: [],
            relationships: [],
            createdAt: Date.now()
        };
        
        return characterData;
    }
    
    // 开始游戏
    startGame() {
        if (this.validateForm()) {
            const characterData = this.collectCharacterData();
            
            // 保存角色数据到本地存储
            localStorage.setItem('life_game_character', JSON.stringify(characterData));
            localStorage.setItem('life_game_hasCharacter', 'true');
            
            // 隐藏角色创建页面，显示API配置页面
            document.getElementById('character-creation').style.display = 'none';
            document.getElementById('api-config').style.display = 'flex';
            
            // 初始化API配置管理器
            apiConfigManager = new ApiConfigManager();
        }
    }
}

// API配置管理器
class ApiConfigManager {
    constructor() {
        this.apiProviders = {
            openai: {
                baseUrl: 'https://api.openai.com/v1',
                models: ['gpt-4', 'gpt-3.5-turbo', 'gpt-3.5-turbo-16k'],
                defaultModel: 'gpt-3.5-turbo'
            },
            claude: {
                baseUrl: 'https://api.anthropic.com/v1',
                models: ['claude-3-opus-20240229', 'claude-3-sonnet-20240229', 'claude-3-haiku-20240307'],
                defaultModel: 'claude-3-sonnet-20240229'
            },
            custom: {
                baseUrl: '',
                models: [],
                defaultModel: ''
            }
        };
        
        this.attributeLabels = {
            intelligence: '智力',
            charisma: '魅力',
            physique: '体魄',
            emotional: '情商',
            luck: '运气',
            willpower: '意志',
            creativity: '创造力',
            adaptability: '适应力'
        };
        
        this.init();
    }
    
    init() {
        this.bindEvents();
        this.setDefaultBaseUrl();
        this.setDefaultModel();
        this.generateDefaultSystemPrompt();
        this.setupRangeSliders();
    }
    
    bindEvents() {
        // API提供商选择
        document.getElementById('api-provider').addEventListener('change', (e) => {
            this.handleProviderChange(e.target.value);
        });
        
        // API密钥显示/隐藏
        document.getElementById('toggle-key-visibility').addEventListener('click', () => {
            this.toggleKeyVisibility();
        });
        
        // 高级设置展开/折叠
        document.getElementById('toggle-advanced-settings').addEventListener('click', () => {
            this.toggleAdvancedSettings();
        });
        
        // API连接测试
        document.getElementById('test-api-btn').addEventListener('click', () => {
            this.testApiConnection();
        });
        
        // 开始游戏按钮
        document.getElementById('api-config-start-game').addEventListener('click', () => {
            this.startGame();
        });
    }
    
    // 设置默认Base URL
    setDefaultBaseUrl() {
        const provider = document.getElementById('api-provider').value;
        const baseUrlInput = document.getElementById('api-base-url');
        if (!baseUrlInput.value) {
            baseUrlInput.value = this.apiProviders[provider].baseUrl;
        }
    }
    
    // 设置默认模型
    setDefaultModel() {
        const provider = document.getElementById('api-provider').value;
        this.updateModelOptions(provider);
    }
    
    // 处理提供商变更
    handleProviderChange(provider) {
        this.updateModelOptions(provider);
        this.setDefaultBaseUrl();
    }
    
    // 更新模型选项
    updateModelOptions(provider) {
        const modelSelect = document.getElementById('api-model');
        const models = this.apiProviders[provider].models;
        const defaultModel = this.apiProviders[provider].defaultModel;
        
        // 清空现有选项
        modelSelect.innerHTML = '';
        
        // 添加新选项
        models.forEach(model => {
            const option = document.createElement('option');
            option.value = model;
            option.textContent = model;
            if (model === defaultModel) {
                option.selected = true;
            }
            modelSelect.appendChild(option);
        });
        
        // 如果是自定义提供商，允许用户输入模型
        if (provider === 'custom') {
            modelSelect.innerHTML += '<option value="custom">自定义模型</option>';
            modelSelect.addEventListener('change', (e) => {
                if (e.target.value === 'custom') {
                    // 这里可以添加自定义模型输入框
                    alert('请在输入框中直接输入自定义模型名称');
                }
            });
        }
    }
    
    // 切换API密钥可见性
    toggleKeyVisibility() {
        const apiKeyInput = document.getElementById('api-key');
        const showText = document.querySelector('.show-text');
        const hideText = document.querySelector('.hide-text');
        
        if (apiKeyInput.type === 'password') {
            apiKeyInput.type = 'text';
            showText.style.display = 'none';
            hideText.style.display = 'inline';
        } else {
            apiKeyInput.type = 'password';
            showText.style.display = 'inline';
            hideText.style.display = 'none';
        }
    }
    
    // 切换高级设置展开/折叠
    toggleAdvancedSettings() {
        const advancedSettings = document.getElementById('advanced-settings');
        const toggleBtn = document.getElementById('toggle-advanced-settings');
        
        if (advancedSettings.style.display === 'none' || advancedSettings.style.display === '') {
            advancedSettings.style.display = 'block';
            toggleBtn.textContent = '收起';
        } else {
            advancedSettings.style.display = 'none';
            toggleBtn.textContent = '展开';
        }
    }
    
    // 设置范围滑块
    setupRangeSliders() {
        // 温度滑块
        const temperatureSlider = document.getElementById('temperature');
        const temperatureValue = document.getElementById('temperature-value');
        
        temperatureSlider.addEventListener('input', (e) => {
            temperatureValue.textContent = e.target.value;
        });
        
        // 其他滑块
        const rangeSliders = ['top-p', 'frequency-penalty', 'presence-penalty'];
        rangeSliders.forEach(sliderId => {
            const slider = document.getElementById(sliderId);
            const valueDisplay = slider.nextElementSibling;
            
            slider.addEventListener('input', (e) => {
                valueDisplay.textContent = parseFloat(e.target.value).toFixed(1);
            });
        });
    }
    
    // 生成默认系统提示词
    generateDefaultSystemPrompt() {
        const systemPrompt = document.getElementById('system-prompt');
        if (!systemPrompt.value) {
            const character = JSON.parse(localStorage.getItem('life_game_character'));
            
            let prompt = `你是一个文本冒险游戏的AI叙述者，负责生成引人入胜的故事。\n\n`;
            prompt += `角色信息：\n`;
            prompt += `- 姓名：${character.name}\n`;
            prompt += `- 年龄：${character.age}\n`;
            prompt += `- 性别：${character.gender}\n`;
            prompt += `- 种族：${character.race}\n`;
            prompt += `- 家庭背景：${character.background.family}\n`;
            prompt += `- 成长经历：${character.background.upbringing}\n`;
            prompt += `- 教育背景：${character.background.education}\n`;
            prompt += `- 人生目标：${character.goals.lifeGoal}\n`;
            prompt += `- 短期目标：${character.goals.shortGoal || '未设定'}\n\n`;
            prompt += `属性值：\n`;
            for (const [attr, value] of Object.entries(character.stats)) {
                if (attr !== 'health' && attr !== 'energy' && attr !== 'happiness') {
                    prompt += `- ${this.attributeLabels[attr] || attr}：${value}/10\n`;
                }
            }
            prompt += `\n`;
            prompt += `世界观：\n`;
            prompt += `- 时代背景：${character.world.era}\n`;
            prompt += `- 世界基调：${character.world.tone}\n`;
            prompt += `- 超自然元素：${character.world.supernatural ? '是' : '否'}\n\n`;
            prompt += `游戏规则：\n`;
            prompt += `- 每次回复保持在200字左右，生动有趣\n`;
            prompt += `- 提供2-5个选项，引导玩家选择\n`;
            prompt += `- 考虑角色属性和背景，影响故事发展\n`;
            prompt += `- 保持沉浸式体验，避免出戏\n`;
            prompt += `- 支持HTML模块，如[module:note]纸条内容[/module:note]\n`;
            prompt += `- 支持时间跳跃，当玩家选择结束今日/本周/今年时，生成相应的总结\n\n`;
            prompt += `现在开始游戏，生成初始场景...`;
            
            systemPrompt.value = prompt;
        }
    }
    
    // 验证API配置
    validateConfig() {
        const apiKey = document.getElementById('api-key').value;
        const apiProvider = document.getElementById('api-provider').value;
        const apiBaseUrl = document.getElementById('api-base-url').value;
        const apiModel = document.getElementById('api-model').value;
        
        if (!apiKey.trim()) {
            alert('请输入API密钥');
            return false;
        }
        
        if (!apiBaseUrl.trim()) {
            alert('请输入Base URL');
            return false;
        }
        
        if (!apiModel.trim()) {
            alert('请选择模型');
            return false;
        }
        
        return true;
    }
    
    // 收集API配置
    collectApiConfig() {
        const config = {
            provider: document.getElementById('api-provider').value,
            apiKey: document.getElementById('api-key').value,
            baseUrl: document.getElementById('api-base-url').value,
            model: document.getElementById('api-model').value,
            temperature: parseFloat(document.getElementById('temperature').value),
            maxTokens: parseInt(document.getElementById('max-tokens').value),
            topP: parseFloat(document.getElementById('top-p').value),
            frequencyPenalty: parseFloat(document.getElementById('frequency-penalty').value),
            presencePenalty: parseFloat(document.getElementById('presence-penalty').value),
            systemPrompt: document.getElementById('system-prompt').value
        };
        
        return config;
    }
    
    // 测试API连接
    async testApiConnection() {
        const testResult = document.getElementById('test-result');
        const testBtn = document.getElementById('test-api-btn');
        
        testResult.innerHTML = '<span class="loading"></span> 测试连接中...';
        testResult.className = 'test-result pending';
        testBtn.disabled = true;
        
        try {
            // 这里是模拟API测试，实际项目中应该调用真实的API
            await new Promise(resolve => setTimeout(resolve, 1500));
            
            testResult.innerHTML = '✅ 连接测试成功！';
            testResult.className = 'test-result success';
        } catch (error) {
            console.error('API测试错误:', error);
            testResult.innerHTML = `❌ 连接测试失败：${error.message}`;
            testResult.className = 'test-result error';
        } finally {
            testBtn.disabled = false;
        }
    }
    
    // 开始游戏
    startGame() {
        if (this.validateConfig()) {
            const apiConfig = this.collectApiConfig();
            
            // 保存API配置到本地存储
            localStorage.setItem('life_game_api_config', JSON.stringify(apiConfig));
            
            // 隐藏API配置页面，显示主游戏页面
            document.getElementById('api-config').style.display = 'none';
            document.getElementById('main-game').style.display = 'block';
            
            // 初始化游戏
            game = new GameManager();
        }
    }
}

// 游戏初始化
let game;
let characterCreation;
let apiConfigManager;

document.addEventListener('DOMContentLoaded', () => {
    // 检查是否已有角色存档
    const hasCharacter = localStorage.getItem('life_game_hasCharacter') === 'true';
    const hasApiConfig = localStorage.getItem('life_game_api_config') !== null;
    
    if (hasCharacter && hasApiConfig) {
        // 直接显示主游戏页面
        document.getElementById('main-game').style.display = 'block';
        game = new GameManager();
    } else if (hasCharacter) {
        // 显示API配置页面
        document.getElementById('api-config').style.display = 'flex';
        apiConfigManager = new ApiConfigManager();
    } else {
        // 显示角色创建页面
        document.getElementById('character-creation').style.display = 'block';
        characterCreation = new CharacterCreationManager();
    }
});