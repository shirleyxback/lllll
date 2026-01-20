class MemoryManager {
    constructor() {
        this.shortTermMemory = []; // 短期记忆，存储最近对话和事件
        this.longTermMemory = [];  // 长期记忆，存储重要事件
        this.memoryIndex = new Map(); // 记忆索引，用于快速检索
        this.shortTermCapacity = 100; // 短期记忆容量
        this.memoryThreshold = 0.7;   // 重要性阈值，超过此值存入长期记忆
    }

    // 添加记忆
    addMemory(type, content, metadata = {}) {
        const memory = {
            id: this.generateId(),
            type: type, // 'dialogue', 'event', 'action', 'thought'
            content: content,
            metadata: {
                timestamp: Date.now(),
                importance: metadata.importance || 0.5,
                context: metadata.context || {},
                ...metadata
            }
        };

        // 添加到短期记忆
        this.shortTermMemory.push(memory);
        
        // 如果超过容量，移除最旧的记忆
        if (this.shortTermMemory.length > this.shortTermCapacity) {
            this.shortTermMemory.shift();
        }

        // 如果重要性足够高，添加到长期记忆
        if (memory.metadata.importance >= this.memoryThreshold) {
            this.longTermMemory.push(memory);
            this.updateMemoryIndex(memory);
        }

        return memory.id;
    }

    // 生成唯一ID
    generateId() {
        return Date.now().toString(36) + Math.random().toString(36).substr(2);
    }

    // 更新记忆索引
    updateMemoryIndex(memory) {
        // 索引关键词
        const keywords = this.extractKeywords(memory.content);
        keywords.forEach(keyword => {
            if (!this.memoryIndex.has(keyword)) {
                this.memoryIndex.set(keyword, []);
            }
            this.memoryIndex.get(keyword).push(memory.id);
        });

        // 索引类型
        const typeKey = `type:${memory.type}`;
        if (!this.memoryIndex.has(typeKey)) {
            this.memoryIndex.set(typeKey, []);
        }
        this.memoryIndex.get(typeKey).push(memory.id);
    }

    // 提取关键词（简单实现，可替换为更复杂的算法）
    extractKeywords(text) {
        const stopWords = new Set(['的', '了', '是', '在', '我', '有', '和', '就', '不', '人', '都', '一', '一个', '上', '也', '很', '到', '说', '要', '去', '你', '会', '着', '没有', '看', '好', '自己', '这']);
        return text.toLowerCase()
            .replace(/[^\w\s]/g, '')
            .split(/\s+/)
            .filter(word => word.length > 1 && !stopWords.has(word))
            .slice(0, 10); // 最多提取10个关键词
    }

    // 生成记忆摘要
    generateMemorySummary(memories) {
        // 简单摘要算法：提取关键词和重要内容
        const keywords = new Map();
        let totalImportance = 0;

        memories.forEach(memory => {
            totalImportance += memory.metadata.importance;
            const words = this.extractKeywords(memory.content);
            words.forEach(word => {
                keywords.set(word, (keywords.get(word) || 0) + memory.metadata.importance);
            });
        });

        // 排序关键词
        const sortedKeywords = Array.from(keywords.entries())
            .sort((a, b) => b[1] - a[1])
            .slice(0, 5)
            .map(entry => entry[0]);

        return {
            keyword: sortedKeywords,
            totalMemories: memories.length,
            totalImportance: totalImportance.toFixed(2),
            timeRange: {
                start: memories[0]?.metadata.timestamp || 0,
                end: memories[memories.length - 1]?.metadata.timestamp || 0
            }
        };
    }

    // 检索记忆
    searchMemories(query, options = {}) {
        const { type, startTime, endTime, importanceThreshold } = options;
        let results = [];

        // 关键词检索
        if (query) {
            const keywords = this.extractKeywords(query);
            const matchedIds = new Set();

            keywords.forEach(keyword => {
                const ids = this.memoryIndex.get(keyword) || [];
                ids.forEach(id => matchedIds.add(id));
            });

            // 从长期记忆中查找匹配的记忆
            results = this.longTermMemory.filter(memory => matchedIds.has(memory.id));
        } else {
            // 无关键词时返回所有长期记忆
            results = [...this.longTermMemory];
        }

        // 类型过滤
        if (type) {
            results = results.filter(memory => memory.type === type);
        }

        // 时间范围过滤
        if (startTime) {
            results = results.filter(memory => memory.metadata.timestamp >= startTime);
        }
        if (endTime) {
            results = results.filter(memory => memory.metadata.timestamp <= endTime);
        }

        // 重要性过滤
        if (importanceThreshold) {
            results = results.filter(memory => memory.metadata.importance >= importanceThreshold);
        }

        // 按时间排序
        return results.sort((a, b) => b.metadata.timestamp - a.metadata.timestamp);
    }

    // 获取短期记忆
    getShortTermMemory(limit = 50) {
        return this.shortTermMemory.slice(-limit);
    }

    // 获取长期记忆摘要
    getLongTermMemorySummary() {
        return this.generateMemorySummary(this.longTermMemory);
    }

    // 清理短期记忆
    clearShortTermMemory() {
        this.shortTermMemory = [];
    }

    // 导出记忆数据
    exportMemories() {
        return {
            shortTerm: this.shortTermMemory,
            longTerm: this.longTermMemory,
            index: Array.from(this.memoryIndex.entries()),
            metadata: {
                timestamp: Date.now(),
                version: '1.0'
            }
        };
    }

    // 导入记忆数据
    importMemories(data) {
        this.shortTermMemory = data.shortTerm || [];
        this.longTermMemory = data.longTerm || [];
        this.memoryIndex = new Map(data.index || []);
    }
}

class SaveManager {
    constructor() {
        this.saveSlots = 20; // 存档槽数量
        this.autoSaveInterval = 300000; // 自动存档间隔（5分钟）
        this.autoSaveTimer = null;
        this.currentSaveVersion = '1.0';
        this.saveDirectory = 'game_saves';
        this.gameState = null;
    }

    // 初始化
    init(gameState) {
        this.gameState = gameState;
        this.startAutoSave();
        this.ensureSaveDirectory();
    }

    // 确保存档目录存在
    ensureSaveDirectory() {
        // 浏览器环境下使用localStorage，无需创建目录
        if (typeof window !== 'undefined') {
            return true;
        }
        // Node.js环境下创建目录
        if (typeof require !== 'undefined') {
            const fs = require('fs');
            if (!fs.existsSync(this.saveDirectory)) {
                fs.mkdirSync(this.saveDirectory, { recursive: true });
            }
        }
        return true;
    }

    // 开始自动存档
    startAutoSave() {
        if (this.autoSaveTimer) {
            clearInterval(this.autoSaveTimer);
        }
        this.autoSaveTimer = setInterval(() => {
            this.autoSave();
        }, this.autoSaveInterval);
    }

    // 停止自动存档
    stopAutoSave() {
        if (this.autoSaveTimer) {
            clearInterval(this.autoSaveTimer);
            this.autoSaveTimer = null;
        }
    }

    // 自动存档
    autoSave() {
        const saveData = this.createSaveData('auto');
        this.saveGame(saveData, `auto_${Date.now()}`);
    }

    // 创建存档数据
    createSaveData(type, metadata = {}) {
        if (!this.gameState) {
            throw new Error('Game state not initialized');
        }

        // 压缩游戏状态
        const compressedState = this.compressGameState(this.gameState);

        return {
            id: this.generateId(),
            type: type, // 'auto', 'manual', 'checkpoint'
            timestamp: Date.now(),
            version: this.currentSaveVersion,
            gameState: compressedState,
            metadata: {
                playTime: this.gameState.playTime || 0,
                chapter: this.gameState.chapter || 1,
                location: this.gameState.currentLocation || 'unknown',
                ...metadata
            },
            hash: this.generateHash(compressedState)
        };
    }

    // 压缩游戏状态
    compressGameState(state) {
        // 简单压缩：移除不必要的调试信息，压缩字符串
        const cleanState = JSON.parse(JSON.stringify(state));
        
        // 移除调试信息
        delete cleanState.debug;
        delete cleanState.tempData;
        
        // 压缩长字符串
        if (cleanState.memory && cleanState.memory.longTerm) {
            cleanState.memory.longTerm = cleanState.memory.longTerm.map(mem => ({
                ...mem,
                content: mem.content.length > 1000 ? mem.content.substring(0, 1000) + '...' : mem.content
            }));
        }
        
        return cleanState;
    }

    // 生成唯一ID
    generateId() {
        return Date.now().toString(36) + Math.random().toString(36).substr(2);
    }

    // 生成数据哈希
    generateHash(data) {
        const str = JSON.stringify(data);
        let hash = 0;
        for (let i = 0; i < str.length; i++) {
            const char = str.charCodeAt(i);
            hash = ((hash << 5) - hash) + char;
            hash = hash & hash; // Convert to 32bit integer
        }
        return hash.toString(16);
    }

    // 保存游戏
    saveGame(saveData, slotName = null) {
        try {
            const slot = slotName || `save_${Date.now()}`;
            const saveString = JSON.stringify(saveData);
            
            // 保存到localStorage
            localStorage.setItem(`${this.saveDirectory}_${slot}`, saveString);
            
            // 保存存档列表
            this.updateSaveList(slot, saveData);
            
            return { success: true, slot: slot };
        } catch (error) {
            console.error('Failed to save game:', error);
            return { success: false, error: error.message };
        }
    }

    // 手动保存游戏
    manualSave(metadata = {}) {
        const saveData = this.createSaveData('manual', metadata);
        return this.saveGame(saveData);
    }

    // 检查点保存
    checkpointSave(metadata = {}) {
        const saveData = this.createSaveData('checkpoint', {
            isCheckpoint: true,
            ...metadata
        });
        return this.saveGame(saveData);
    }

    // 更新存档列表
    updateSaveList(slot, saveData) {
        const saveList = this.getSaveList();
        saveList[slot] = {
            id: saveData.id,
            type: saveData.type,
            timestamp: saveData.timestamp,
            metadata: saveData.metadata,
            version: saveData.version
        };
        localStorage.setItem(`${this.saveDirectory}_list`, JSON.stringify(saveList));
    }

    // 获取存档列表
    getSaveList() {
        try {
            const list = localStorage.getItem(`${this.saveDirectory}_list`);
            return list ? JSON.parse(list) : {};
        } catch (error) {
            console.error('Failed to get save list:', error);
            return {};
        }
    }

    // 加载游戏
    loadGame(slot) {
        try {
            const saveString = localStorage.getItem(`${this.saveDirectory}_${slot}`);
            if (!saveString) {
                return { success: false, error: 'Save file not found' };
            }
            
            const saveData = JSON.parse(saveString);
            
            // 验证存档完整性
            if (!this.verifySaveData(saveData)) {
                return { success: false, error: 'Invalid save data' };
            }
            
            // 版本兼容性检查
            if (!this.checkVersionCompatibility(saveData.version)) {
                return { success: false, error: 'Save version incompatible' };
            }
            
            // 解压游戏状态
            const gameState = this.decompressGameState(saveData.gameState);
            
            return { success: true, gameState: gameState, saveData: saveData };
        } catch (error) {
            console.error('Failed to load game:', error);
            return { success: false, error: error.message };
        }
    }

    // 解压游戏状态
    decompressGameState(compressedState) {
        // 简单解压：恢复压缩的数据结构
        return compressedState;
    }

    // 验证存档数据
    verifySaveData(saveData) {
        // 检查必要字段
        const requiredFields = ['id', 'type', 'timestamp', 'version', 'gameState', 'hash'];
        for (const field of requiredFields) {
            if (!saveData[field]) {
                return false;
            }
        }
        
        // 验证哈希
        const calculatedHash = this.generateHash(saveData.gameState);
        return saveData.hash === calculatedHash;
    }

    // 检查版本兼容性
    checkVersionCompatibility(version) {
        // 简单版本检查，可扩展为更复杂的版本兼容逻辑
        const currentVer = this.currentSaveVersion.split('.').map(Number);
        const saveVer = version.split('.').map(Number);
        
        // 主版本号必须相同，次版本号可以兼容
        return currentVer[0] === saveVer[0] && currentVer[1] >= saveVer[1];
    }

    // 删除存档
    deleteSave(slot) {
        try {
            localStorage.removeItem(`${this.saveDirectory}_${slot}`);
            
            // 更新存档列表
            const saveList = this.getSaveList();
            delete saveList[slot];
            localStorage.setItem(`${this.saveDirectory}_list`, JSON.stringify(saveList));
            
            return { success: true };
        } catch (error) {
            console.error('Failed to delete save:', error);
            return { success: false, error: error.message };
        }
    }

    // 获取时间线数据
    getTimeline() {
        const saveList = this.getSaveList();
        const timeline = [];
        
        for (const [slot, data] of Object.entries(saveList)) {
            timeline.push({
                slot: slot,
                ...data
            });
        }
        
        // 按时间排序
        return timeline.sort((a, b) => a.timestamp - b.timestamp);
    }

    // 回档影响评估
    evaluateRewindImpact(slot) {
        const saveData = this.loadGame(slot);
        if (!saveData.success) {
            return { success: false, error: saveData.error };
        }
        
        const currentState = this.gameState;
        const rewindState = saveData.gameState;
        
        // 简单评估：比较关键属性差异
        const impact = {
            playTimeDiff: currentState.playTime - rewindState.playTime,
            chapterDiff: currentState.chapter - rewindState.chapter,
            locationChange: currentState.currentLocation !== rewindState.currentLocation,
            characterLevelDiff: (currentState.character?.level || 0) - (rewindState.character?.level || 0),
            decisionPointCount: rewindState.decisions?.length || 0
        };
        
        return { success: true, impact: impact };
    }

    // 回档到指定时间点
    rewindTo(slot) {
        const loadResult = this.loadGame(slot);
        if (loadResult.success) {
            this.gameState = loadResult.gameState;
            return { success: true, gameState: this.gameState };
        }
        return loadResult;
    }
}

class DataSync {
    constructor(memoryManager = null) {
        this.backupReminderInterval = 86400000; // 每天提醒一次
        this.backupReminderTimer = null;
        this.lastBackupTime = null;
        this.memoryManager = memoryManager;
    }

    // 初始化
    init(memoryManager = null) {
        this.memoryManager = memoryManager || this.memoryManager;
        this.loadLastBackupTime();
        this.startBackupReminder();
    }

    // 加载上次备份时间
    loadLastBackupTime() {
        this.lastBackupTime = parseInt(localStorage.getItem('lastBackupTime')) || Date.now();
    }

    // 保存备份时间
    saveLastBackupTime() {
        this.lastBackupTime = Date.now();
        localStorage.setItem('lastBackupTime', this.lastBackupTime.toString());
    }

    // 开始备份提醒
    startBackupReminder() {
        if (this.backupReminderTimer) {
            clearInterval(this.backupReminderTimer);
        }
        
        this.backupReminderTimer = setInterval(() => {
            this.checkBackupReminder();
        }, this.backupReminderInterval);
    }

    // 检查备份提醒
    checkBackupReminder() {
        const now = Date.now();
        if (now - this.lastBackupTime > this.backupReminderInterval) {
            this.showBackupReminder();
        }
    }

    // 显示备份提醒
    showBackupReminder() {
        if (confirm('建议您备份游戏数据，是否现在进行备份？')) {
            this.exportAllData();
        }
    }

    // 导出所有数据
    exportAllData() {
        try {
            const data = {
                gameState: window.gameState || null,
                saveManager: {
                    saveList: JSON.parse(localStorage.getItem('game_saves_list') || '{}'),
                    saves: {} // 不直接导出大文件，让用户手动选择
                },
                memoryManager: this.memoryManager ? this.memoryManager.exportMemories() : null,
                timestamp: Date.now(),
                version: '1.0'
            };
            
            // 创建下载链接
            const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
            const url = URL.createObjectURL(blob);
            const a = document.createElement('a');
            a.href = url;
            a.download = `game_backup_${Date.now()}.json`;
            document.body.appendChild(a);
            a.click();
            document.body.removeChild(a);
            URL.revokeObjectURL(url);
            
            this.saveLastBackupTime();
            return { success: true };
        } catch (error) {
            console.error('Failed to export data:', error);
            return { success: false, error: error.message };
        }
    }

    // 导入数据
    importData(file) {
        return new Promise((resolve, reject) => {
            const reader = new FileReader();
            reader.onload = (e) => {
                try {
                    const data = JSON.parse(e.target.result);
                    
                    // 验证数据结构
                    if (!this.verifyImportData(data)) {
                        resolve({ success: false, error: 'Invalid import data' });
                        return;
                    }
                    
                    // 恢复数据
                    if (data.gameState) {
                        window.gameState = data.gameState;
                    }
                    
                    if (data.memoryManager) {
                        memoryManager.importMemories(data.memoryManager);
                    }
                    
                    this.saveLastBackupTime();
                    resolve({ success: true });
                } catch (error) {
                    console.error('Failed to import data:', error);
                    resolve({ success: false, error: error.message });
                }
            };
            reader.onerror = (error) => {
                reject({ success: false, error: error.message });
            };
            reader.readAsText(file);
        });
    }

    // 验证导入数据
    verifyImportData(data) {
        return data && typeof data === 'object' && data.version;
    }

    // 修复损坏数据
    repairCorruptedData() {
        try {
            // 检查并修复存档列表
            const saveList = localStorage.getItem('game_saves_list');
            if (saveList) {
                try {
                    JSON.parse(saveList);
                } catch (error) {
                    localStorage.removeItem('game_saves_list');
                    console.log('Fixed corrupted save list');
                }
            }
            
            // 检查并修复其他关键数据
            const criticalKeys = ['lastBackupTime'];
            criticalKeys.forEach(key => {
                const value = localStorage.getItem(key);
                if (value) {
                    try {
                        JSON.parse(value);
                    } catch (error) {
                        localStorage.removeItem(key);
                        console.log(`Fixed corrupted ${key}`);
                    }
                }
            });
            
            return { success: true };
        } catch (error) {
            console.error('Failed to repair data:', error);
            return { success: false, error: error.message };
        }
    }
}

class PerformanceOptimizer {
    constructor(memoryManager = null, saveManager = null) {
        this.memoryCleanupInterval = 60000; // 每分钟清理一次内存
        this.memoryCleanupTimer = null;
        this.maxMemoryUsage = 50 * 1024 * 1024; // 50MB
        this.memoryManager = memoryManager;
        this.saveManager = saveManager;
    }

    // 初始化
    init(memoryManager = null, saveManager = null) {
        this.memoryManager = memoryManager || this.memoryManager;
        this.saveManager = saveManager || this.saveManager;
        this.startMemoryCleanup();
        this.monitorMemoryUsage();
    }

    // 开始内存清理
    startMemoryCleanup() {
        if (this.memoryCleanupTimer) {
            clearInterval(this.memoryCleanupTimer);
        }
        this.memoryCleanupTimer = setInterval(() => {
            this.cleanupMemory();
        }, this.memoryCleanupInterval);
    }

    // 清理内存
    cleanupMemory() {
        // 清理不再需要的临时数据
        if (window.gameState) {
            delete window.gameState.tempData;
            delete window.gameState.debug;
        }
        
        // 清理短期记忆中超过容量的数据
        if (this.memoryManager) {
            this.memoryManager.clearShortTermMemory();
        }
        
        // 触发垃圾回收（如果可用）
        if (typeof window.gc === 'function') {
            window.gc();
        }
    }

    // 监控内存使用
    monitorMemoryUsage() {
        if (performance && performance.memory) {
            setInterval(() => {
                const memory = performance.memory;
                if (memory.usedJSHeapSize > this.maxMemoryUsage) {
                    this.cleanupMemory();
                }
            }, 30000);
        }
    }

    // 优化大数据量处理
    optimizeLargeDataProcessing(data, batchSize = 1000) {
        return new Promise((resolve) => {
            const results = [];
            let index = 0;
            
            function processBatch() {
                const batch = data.slice(index, index + batchSize);
                // 处理批次数据
                batch.forEach(item => {
                    results.push(item);
                });
                
                index += batchSize;
                if (index < data.length) {
                    // 使用requestAnimationFrame避免阻塞主线程
                    requestAnimationFrame(processBatch);
                } else {
                    resolve(results);
                }
            }
            
            processBatch();
        });
    }

    // 预加载关键数据
    preloadCriticalData() {
        // 预加载最近的存档
        if (this.saveManager) {
            const timeline = this.saveManager.getTimeline();
            const recentSaves = timeline.slice(-3);
            recentSaves.forEach(save => {
                // 预加载存档数据（异步）
                setTimeout(() => {
                    this.saveManager.loadGame(save.slot);
                }, 0);
            });
        }
    }

    // 压缩存档数据
    compressSaveData(data) {
        // 使用JSON压缩：移除空格和不必要的键
        const compressed = JSON.stringify(data, (key, value) => {
            // 移除空值和不必要的键
            if (value === null || value === undefined) {
                return undefined;
            }
            // 移除调试信息
            if (key === 'debug' || key === 'temp') {
                return undefined;
            }
            return value;
        });
        return compressed;
    }

    // 解压存档数据
    decompressSaveData(compressedData) {
        return JSON.parse(compressedData);
    }
}

// 创建全局实例
const memoryManager = new MemoryManager();
const saveManager = new SaveManager();
const dataSync = new DataSync(memoryManager);
const performanceOptimizer = new PerformanceOptimizer(memoryManager, saveManager);

// 初始化所有系统
function initGameSystems(gameState) {
    // 初始化保存管理器
    saveManager.init(gameState);
    
    // 初始化数据同步
    dataSync.init(memoryManager);
    
    // 初始化性能优化
    performanceOptimizer.init(memoryManager, saveManager);
    
    console.log('Game systems initialized successfully');
}

// 示例用法
/*
// 初始化游戏系统
const gameState = {
    character: { name: 'Player', level: 1 },
    chapter: 1,
    playTime: 0,
    currentLocation: 'Home'
};
initGameSystems(gameState);

// 添加记忆
memoryManager.addMemory('dialogue', 'Hello, world!', { importance: 0.8 });

// 手动保存游戏
saveManager.manualSave({ description: 'First save' });

// 获取存档列表
const saves = saveManager.getSaveList();
console.log('Save list:', saves);

// 回档到指定时间点
const timeline = saveManager.getTimeline();
if (timeline.length > 0) {
    saveManager.rewindTo(timeline[0].slot);
}
*/

// 导出到全局（如果需要）
if (typeof window !== 'undefined') {
    window.memoryManager = memoryManager;
    window.saveManager = saveManager;
    window.dataSync = dataSync;
    window.performanceOptimizer = performanceOptimizer;
    window.initGameSystems = initGameSystems;
}