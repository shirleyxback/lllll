class DatabaseManager {
    constructor() {
        this.database = null;
        this.cache = {};
        this.isLoaded = false;
        this.defaultDatabasePath = 'game-database.json';
    }

    // 数据加载功能
    async loadDatabase(path = this.defaultDatabasePath) {
        try {
            const response = await fetch(path);
            if (!response.ok) {
                throw new Error(`Failed to load database: ${response.status}`);
            }
            this.database = await response.json();
            this.isLoaded = true;
            this.cacheDatabase();
            console.log('Database loaded successfully');
            return this.database;
        } catch (error) {
            console.error('Error loading database:', error);
            // 尝试从本地存储加载
            const localData = localStorage.getItem('gameDatabase');
            if (localData) {
                this.database = JSON.parse(localData);
                this.isLoaded = true;
                this.cacheDatabase();
                console.log('Database loaded from local storage');
                return this.database;
            }
            throw error;
        }
    }

    // 保存数据库到本地存储
    saveDatabase() {
        if (this.isLoaded) {
            localStorage.setItem('gameDatabase', JSON.stringify(this.database));
            console.log('Database saved to local storage');
        }
    }

    // 缓存数据库数据
    cacheDatabase() {
        this.cache = {
            characterNames: this.database.characterNames,
            traits: this.database.traits,
            backgroundTemplates: this.database.backgroundTemplates,
            professions: this.database.professions,
            skills: this.database.skills,
            worldElements: this.database.worldElements
        };
    }

    // 获取随机元素
    getRandomElement(array) {
        return array[Math.floor(Math.random() * array.length)];
    }

    // 生成随机角色姓名
    generateRandomName(culture = 'eastern') {
        const names = this.cache.characterNames[culture] || this.cache.characterNames.western;
        const firstName = this.getRandomElement(names.firstNames);
        const lastName = this.getRandomElement(names.lastNames);
        return `${firstName}${culture === 'eastern' ? '' : ' '}${lastName}`;
    }

    // 生成随机特征组合
    generateRandomTraits() {
        const appearance = this.getRandomElement(this.cache.traits.appearance);
        const personality = this.getRandomElement(this.cache.traits.personality);
        const talent = this.getRandomElement(this.cache.traits.talents);
        return {
            appearance,
            personality,
            talent
        };
    }

    // 生成随机背景故事
    generateRandomBackground() {
        const template = this.getRandomElement(this.cache.backgroundTemplates);
        return template;
    }

    // 生成随机职业
    generateRandomProfession() {
        return this.getRandomElement(this.cache.professions);
    }

    // 生成随机技能
    generateRandomSkills(count = 3) {
        const skills = [];
        const allSkills = [...this.cache.skills];
        
        for (let i = 0; i < count && allSkills.length > 0; i++) {
            const randomIndex = Math.floor(Math.random() * allSkills.length);
            skills.push(allSkills.splice(randomIndex, 1)[0]);
        }
        
        return skills;
    }

    // 生成随机角色
    generateRandomCharacter(culture = 'eastern') {
        return {
            id: Date.now() + Math.floor(Math.random() * 1000),
            name: this.generateRandomName(culture),
            culture: culture,
            traits: this.generateRandomTraits(),
            background: this.generateRandomBackground(),
            profession: this.generateRandomProfession(),
            skills: this.generateRandomSkills(5),
            attributes: {
                health: Math.floor(Math.random() * 50) + 50,
                intelligence: Math.floor(Math.random() * 50) + 50,
                charisma: Math.floor(Math.random() * 50) + 50,
                strength: Math.floor(Math.random() * 50) + 50,
                luck: Math.floor(Math.random() * 50) + 50
            },
            relationships: [],
            inventory: [],
            createdAt: new Date().toISOString()
        };
    }

    // 生成随机NPC
    generateRandomNPC(culture = 'eastern', type = 'regular') {
        const character = this.generateRandomCharacter(culture);
        character.type = type;
        character.isNPC = true;
        return character;
    }

    // 生成随机事件
    generateRandomEvent() {
        return this.getRandomElement(this.cache.worldElements.events);
    }

    // 生成随机地点
    generateRandomLocation(type = null) {
        const locations = type 
            ? this.cache.worldElements.locations.filter(loc => loc.type === type)
            : this.cache.worldElements.locations;
        return this.getRandomElement(locations);
    }

    // 数据验证
    validateDatabase() {
        if (!this.isLoaded) {
            throw new Error('Database not loaded');
        }

        const requiredKeys = [
            'characterNames', 'traits', 'backgroundTemplates',
            'professions', 'skills', 'worldElements'
        ];

        for (const key of requiredKeys) {
            if (!this.database[key]) {
                throw new Error(`Missing required database key: ${key}`);
            }
        }

        // 验证职业技能关联
        for (const profession of this.database.professions) {
            for (const skillName of profession.requiredSkills) {
                const skillExists = this.database.skills.some(skill => skill.name === skillName);
                if (!skillExists) {
                    console.warn(`Profession ${profession.name} requires non-existent skill: ${skillName}`);
                }
            }
        }

        console.log('Database validation completed');
        return true;
    }

    // 验证生成的数据合理性
    validateGeneratedData(data, type) {
        switch (type) {
            case 'character':
                return this.validateCharacterData(data);
            case 'npc':
                return this.validateCharacterData(data) && data.isNPC === true;
            case 'event':
                return this.validateEventData(data);
            case 'location':
                return this.validateLocationData(data);
            default:
                return true;
        }
    }

    // 验证角色数据
    validateCharacterData(character) {
        const requiredFields = ['id', 'name', 'traits', 'background', 'profession', 'skills', 'attributes'];
        for (const field of requiredFields) {
            if (!character[field]) {
                return false;
            }
        }

        // 验证属性值范围
        for (const [attr, value] of Object.entries(character.attributes)) {
            if (value < 0 || value > 100) {
                return false;
            }
        }

        return true;
    }

    // 验证事件数据
    validateEventData(event) {
        return event.name && event.description && event.type;
    }

    // 验证地点数据
    validateLocationData(location) {
        return location.name && location.description && location.type;
    }

    // 获取数据库统计信息
    getDatabaseStats() {
        if (!this.isLoaded) {
            return null;
        }

        return {
            characterNames: {
                western: {
                    firstNames: this.database.characterNames.western.firstNames.length,
                    lastNames: this.database.characterNames.western.lastNames.length
                },
                eastern: {
                    firstNames: this.database.characterNames.eastern.firstNames.length,
                    lastNames: this.database.characterNames.eastern.lastNames.length
                },
                fantasy: {
                    firstNames: this.database.characterNames.fantasy.firstNames.length,
                    lastNames: this.database.characterNames.fantasy.lastNames.length
                }
            },
            traits: {
                appearance: this.database.traits.appearance.length,
                personality: this.database.traits.personality.length,
                talents: this.database.traits.talents.length
            },
            backgroundTemplates: this.database.backgroundTemplates.length,
            professions: this.database.professions.length,
            skills: this.database.skills.length,
            worldElements: {
                locations: this.database.worldElements.locations.length,
                events: this.database.worldElements.events.length,
                items: this.database.worldElements.items.length
            }
        };
    }

    // 添加自定义条目
    addCustomEntry(category, subcategory, entry) {
        if (!this.isLoaded) {
            throw new Error('Database not loaded');
        }

        let targetArray;
        switch (category) {
            case 'characterNames':
                targetArray = this.database[category][subcategory] || this.database[category].eastern;
                break;
            case 'traits':
                targetArray = this.database[category][subcategory] || this.database[category].appearance;
                break;
            case 'backgroundTemplates':
                targetArray = this.database[category];
                break;
            case 'professions':
                targetArray = this.database[category];
                break;
            case 'skills':
                targetArray = this.database[category];
                break;
            case 'worldElements':
                targetArray = this.database[category][subcategory] || this.database[category].locations;
                break;
            default:
                throw new Error(`Invalid category: ${category}`);
        }

        // 确保条目有唯一ID
        entry.id = entry.id || Date.now();
        targetArray.push(entry);
        this.saveDatabase();
        this.cacheDatabase();
        console.log(`Added custom entry to ${category}.${subcategory}`);
    }

    // 删除条目
    deleteEntry(category, subcategory, id) {
        if (!this.isLoaded) {
            throw new Error('Database not loaded');
        }

        let targetArray;
        switch (category) {
            case 'characterNames':
                targetArray = this.database[category][subcategory] || this.database[category].eastern;
                break;
            case 'traits':
                targetArray = this.database[category][subcategory] || this.database[category].appearance;
                break;
            case 'backgroundTemplates':
                targetArray = this.database[category];
                break;
            case 'professions':
                targetArray = this.database[category];
                break;
            case 'skills':
                targetArray = this.database[category];
                break;
            case 'worldElements':
                targetArray = this.database[category][subcategory] || this.database[category].locations;
                break;
            default:
                throw new Error(`Invalid category: ${category}`);
        }

        const initialLength = targetArray.length;
        const newArray = targetArray.filter(item => item.id !== id);
        
        if (newArray.length < initialLength) {
            // 更新数据库
            if (category === 'worldElements') {
                this.database[category][subcategory] = newArray;
            } else if (category === 'characterNames' || category === 'traits') {
                this.database[category][subcategory] = newArray;
            } else {
                this.database[category] = newArray;
            }
            
            this.saveDatabase();
            this.cacheDatabase();
            console.log(`Deleted entry with ID ${id} from ${category}.${subcategory}`);
            return true;
        }
        return false;
    }

    // 导入数据库
    importDatabase(data) {
        try {
            const importedData = typeof data === 'string' ? JSON.parse(data) : data;
            // 验证导入数据结构
            this.validateDatabaseStructure(importedData);
            this.database = importedData;
            this.isLoaded = true;
            this.saveDatabase();
            this.cacheDatabase();
            console.log('Database imported successfully');
            return true;
        } catch (error) {
            console.error('Error importing database:', error);
            return false;
        }
    }

    // 导出数据库
    exportDatabase() {
        if (this.isLoaded) {
            return JSON.stringify(this.database, null, 2);
        }
        return null;
    }

    // 合并数据库
    mergeDatabase(data) {
        try {
            const importedData = typeof data === 'string' ? JSON.parse(data) : data;
            // 验证导入数据结构
            this.validateDatabaseStructure(importedData);
            
            // 合并数据
            this.mergeObject(this.database.characterNames, importedData.characterNames);
            this.mergeObject(this.database.traits, importedData.traits);
            this.database.backgroundTemplates = [...this.database.backgroundTemplates, ...importedData.backgroundTemplates];
            this.database.professions = [...this.database.professions, ...importedData.professions];
            this.database.skills = [...this.database.skills, ...importedData.skills];
            this.mergeObject(this.database.worldElements, importedData.worldElements);
            
            this.saveDatabase();
            this.cacheDatabase();
            console.log('Database merged successfully');
            return true;
        } catch (error) {
            console.error('Error merging database:', error);
            return false;
        }
    }

    // 合并对象
    mergeObject(target, source) {
        for (const key in source) {
            if (source.hasOwnProperty(key)) {
                if (Array.isArray(target[key]) && Array.isArray(source[key])) {
                    target[key] = [...target[key], ...source[key]];
                } else if (typeof target[key] === 'object' && typeof source[key] === 'object') {
                    this.mergeObject(target[key], source[key]);
                } else {
                    target[key] = source[key];
                }
            }
        }
    }

    // 验证数据库结构
    validateDatabaseStructure(data) {
        const requiredKeys = [
            'characterNames', 'traits', 'backgroundTemplates',
            'professions', 'skills', 'worldElements'
        ];

        for (const key of requiredKeys) {
            if (!data[key]) {
                throw new Error(`Invalid database structure: missing ${key}`);
            }
        }
    }

    // 检查世界观一致性
    checkWorldConsistency() {
        if (!this.isLoaded) {
            return { consistent: false, errors: ['Database not loaded'] };
        }

        const errors = [];
        
        // 检查职业技能一致性
        for (const profession of this.database.professions) {
            for (const skillName of profession.requiredSkills) {
                const skillExists = this.database.skills.some(skill => skill.name === skillName);
                if (!skillExists) {
                    errors.push(`Profession ${profession.name} requires non-existent skill: ${skillName}`);
                }
            }
        }

        // 检查技能ID唯一性
        const skillIds = new Set();
        for (const skill of this.database.skills) {
            if (skillIds.has(skill.id)) {
                errors.push(`Duplicate skill ID: ${skill.id}`);
            }
            skillIds.add(skill.id);
        }

        // 检查职业ID唯一性
        const professionIds = new Set();
        for (const profession of this.database.professions) {
            if (professionIds.has(profession.id)) {
                errors.push(`Duplicate profession ID: ${profession.id}`);
            }
            professionIds.add(profession.id);
        }

        return {
            consistent: errors.length === 0,
            errors: errors
        };
    }
}

// 创建全局数据库管理器实例
const dbManager = new DatabaseManager();

// 页面加载时自动加载数据库
if (typeof window !== 'undefined') {
    window.addEventListener('DOMContentLoaded', async () => {
        try {
            await dbManager.loadDatabase();
            dbManager.validateDatabase();
        } catch (error) {
            console.error('Failed to initialize database:', error);
        }
    });
}