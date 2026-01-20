// 日志管理器类
class LogManager {
    constructor() {
        this.logs = [];
        this.maxLogs = 1000;
        this.logLevel = 'info'; // debug, info, warn, error
        this.saveInterval = 30000; // 30秒保存一次日志
        this.isInitialized = false;
        
        this.init();
    }
    
    /**
     * 初始化日志系统
     */
    init() {
        if (this.isInitialized) return;
        
        this.loadLogs();
        this.setupGlobalErrorHandling();
        this.startAutoSave();
        
        this.isInitialized = true;
        this.log('info', '日志系统初始化成功');
    }
    
    /**
     * 设置全局错误处理
     */
    setupGlobalErrorHandling() {
        // 捕获全局JavaScript错误
        window.addEventListener('error', (event) => {
            this.error('全局错误:', event.error, {
                filename: event.filename,
                lineNumber: event.lineno,
                columnNumber: event.colno
            });
        });
        
        // 捕获未处理的Promise拒绝
        window.addEventListener('unhandledrejection', (event) => {
            this.error('未处理的Promise拒绝:', event.reason);
        });
    }
    
    /**
     * 开始自动保存日志
     */
    startAutoSave() {
        setInterval(() => {
            this.saveLogs();
        }, this.saveInterval);
    }
    
    /**
     * 记录日志
     * @param {string} level - 日志级别
     * @param {string} message - 日志消息
     * @param {Object} metadata - 附加元数据
     */
    log(level, message, metadata = {}) {
        // 检查日志级别
        const levels = ['debug', 'info', 'warn', 'error'];
        if (levels.indexOf(level) < levels.indexOf(this.logLevel)) {
            return;
        }
        
        const logEntry = {
            id: this.generateId(),
            level: level,
            message: message,
            timestamp: Date.now(),
            metadata: metadata,
            stack: level === 'error' ? new Error().stack : undefined
        };
        
        // 添加到日志列表
        this.logs.push(logEntry);
        
        // 限制日志数量
        if (this.logs.length > this.maxLogs) {
            this.logs.shift();
        }
        
        // 输出到控制台
        this.outputToConsole(logEntry);
    }
    
    /**
     * 调试日志
     * @param {string} message - 日志消息
     * @param {Object} metadata - 附加元数据
     */
    debug(message, metadata = {}) {
        this.log('debug', message, metadata);
    }
    
    /**
     * 信息日志
     * @param {string} message - 日志消息
     * @param {Object} metadata - 附加元数据
     */
    info(message, metadata = {}) {
        this.log('info', message, metadata);
    }
    
    /**
     * 警告日志
     * @param {string} message - 日志消息
     * @param {Object} metadata - 附加元数据
     */
    warn(message, metadata = {}) {
        this.log('warn', message, metadata);
    }
    
    /**
     * 错误日志
     * @param {string} message - 日志消息
     * @param {Error} error - 错误对象
     * @param {Object} metadata - 附加元数据
     */
    error(message, error, metadata = {}) {
        const errorMetadata = {
            errorName: error?.name,
            errorMessage: error?.message,
            errorStack: error?.stack,
            ...metadata
        };
        this.log('error', message, errorMetadata);
    }
    
    /**
     * 将日志输出到控制台
     * @param {Object} logEntry - 日志条目
     */
    outputToConsole(logEntry) {
        const { level, message, timestamp, metadata } = logEntry;
        const timeStr = new Date(timestamp).toLocaleString();
        
        const logArgs = [
            `[${timeStr}] [${level.toUpperCase()}] ${message}`
        ];
        
        if (Object.keys(metadata).length > 0) {
            logArgs.push(metadata);
        }
        
        switch (level) {
            case 'debug':
                console.debug(...logArgs);
                break;
            case 'info':
                console.info(...logArgs);
                break;
            case 'warn':
                console.warn(...logArgs);
                break;
            case 'error':
                console.error(...logArgs);
                break;
        }
    }
    
    /**
     * 生成唯一ID
     * @returns {string} 唯一ID
     */
    generateId() {
        return Date.now().toString(36) + Math.random().toString(36).substr(2);
    }
    
    /**
     * 加载日志
     */
    loadLogs() {
        try {
            const savedLogs = localStorage.getItem('game_logs');
            if (savedLogs) {
                this.logs = JSON.parse(savedLogs);
                this.info(`加载了 ${this.logs.length} 条日志`);
            }
        } catch (error) {
            console.error('加载日志失败:', error);
            this.logs = [];
        }
    }
    
    /**
     * 保存日志
     */
    saveLogs() {
        try {
            localStorage.setItem('game_logs', JSON.stringify(this.logs));
            this.debug('日志已保存到本地存储');
        } catch (error) {
            console.error('保存日志失败:', error);
        }
    }
    
    /**
     * 获取日志列表
     * @param {Object} options - 过滤选项
     * @returns {Array} 日志列表
     */
    getLogs(options = {}) {
        const { level, startDate, endDate, limit } = options;
        
        let filteredLogs = [...this.logs];
        
        // 按级别过滤
        if (level) {
            filteredLogs = filteredLogs.filter(log => log.level === level);
        }
        
        // 按时间范围过滤
        if (startDate) {
            filteredLogs = filteredLogs.filter(log => log.timestamp >= startDate);
        }
        if (endDate) {
            filteredLogs = filteredLogs.filter(log => log.timestamp <= endDate);
        }
        
        // 按时间倒序排列
        filteredLogs.sort((a, b) => b.timestamp - a.timestamp);
        
        // 限制数量
        if (limit) {
            filteredLogs = filteredLogs.slice(0, limit);
        }
        
        return filteredLogs;
    }
    
    /**
     * 清除日志
     * @param {Object} options - 清除选项
     */
    clearLogs(options = {}) {
        const { beforeDate } = options;
        
        if (beforeDate) {
            // 清除指定日期之前的日志
            this.logs = this.logs.filter(log => log.timestamp > beforeDate);
        } else {
            // 清除所有日志
            this.logs = [];
        }
        
        this.saveLogs();
        this.info('日志已清除', options);
    }
    
    /**
     * 导出日志
     * @returns {string} 日志JSON字符串
     */
    exportLogs() {
        return JSON.stringify(this.logs, null, 2);
    }
    
    /**
     * 设置日志级别
     * @param {string} level - 日志级别
     */
    setLogLevel(level) {
        const validLevels = ['debug', 'info', 'warn', 'error'];
        if (validLevels.includes(level)) {
            this.logLevel = level;
            this.info(`日志级别已设置为: ${level}`);
        } else {
            this.warn(`无效的日志级别: ${level}`);
        }
    }
    
    /**
     * 获取日志统计信息
     * @returns {Object} 日志统计信息
     */
    getStats() {
        const stats = {
            total: this.logs.length,
            debug: this.logs.filter(log => log.level === 'debug').length,
            info: this.logs.filter(log => log.level === 'info').length,
            warn: this.logs.filter(log => log.level === 'warn').length,
            error: this.logs.filter(log => log.level === 'error').length,
            oldest: this.logs[0]?.timestamp,
            newest: this.logs[this.logs.length - 1]?.timestamp
        };
        return stats;
    }
}

// 创建全局日志管理器实例
const logManager = new LogManager();

// 替换console方法，添加额外功能
const originalConsole = {
    debug: console.debug,
    info: console.info,
    warn: console.warn,
    error: console.error
};

console.debug = (...args) => {
    originalConsole.debug.apply(console, args);
    if (args.length > 0) {
        logManager.debug(args[0], args.length > 1 ? args.slice(1) : {});
    }
};

console.info = (...args) => {
    originalConsole.info.apply(console, args);
    if (args.length > 0) {
        logManager.info(args[0], args.length > 1 ? args.slice(1) : {});
    }
};

console.warn = (...args) => {
    originalConsole.warn.apply(console, args);
    if (args.length > 0) {
        logManager.warn(args[0], args.length > 1 ? args.slice(1) : {});
    }
};

console.error = (...args) => {
    originalConsole.error.apply(console, args);
    if (args.length > 0) {
        logManager.error(args[0], args.length > 1 ? args[1] : null, args.length > 2 ? args.slice(2) : {});
    }
};

// 导出日志管理器
if (typeof window !== 'undefined') {
    window.logManager = logManager;
}