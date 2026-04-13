/**
 * ============================================
 * 产房日记 - 游戏引擎 (Game Engine)
 * 核心逻辑：属性系统、存档/读档、状态管理、事件系统
 * ============================================
 */

const GameEngine = {
    // === 游戏配置常量 ===
    CONFIG: {
        MAX_DAYS: 180,
        MAX_ATTR_VALUE: 100,
        MIN_ATTR_VALUE: 0,
        SAVE_SLOTS: 3,
        AUTO_SAVE_KEY: 'delivery_diary_autosave',
        PHASES: [
            { id: 'orientation', label: '岗前培训', days: [1, 7], color: '#7c4dff' },
            { id: 'early', label: '早期实习', days: [8, 30], color: '#00bcd4' },
            { id: 'middle', label: '中期成长', days: [31, 90], color: '#4caf50' },
            { id: 'late', label: '独立值班', days: [91, 150], color: '#ff9800' },
            { id: 'final', label: '毕业考核', days: [151, 180], color: '#e91e63' }
        ],
        LOCATIONS: {
            ward: { name: '病房', icon: '🏥', desc: '孕产妇的日常护理区域，可以了解产妇情况' },
            delivery: { name: '产房', icon: '👶', desc: '迎接新生命的地方，也是最紧张的工作场所' },
            office: { name: '医办室', icon: '📋', desc: '写病历、学习、和导师讨论病例的地方' },
            rest: { name: '休息室', icon: '☕', desc: '放松休息、和同事交流的场所' }
        },
        TIME_SLOTS: ['早班(8:00-16:00)', '中班(16:00-24:00)', '夜班(0:00-8:00)']
    },

    // === 默认属性定义 ===
    DEFAULT_ATTRIBUTES: {
        knowledge:   { name: '专业知识', icon: '📚', desc: '产科理论知识储备' },
        skill:       { name: '操作技能', icon: '💪', desc: '实际操作能力（接生、缝合等）' },
        emotion:     { name: '情绪管理', icon: '❤️', desc: '应对压力与情感波动的能力' },
        resilience:  { name: '抗压能力', icon: '🛡️', desc: '面对紧急情况的镇定程度' },
        communication: { name: '沟通能力', icon: '💬', desc: '与患者及家属的沟通技巧' }
    },

    // === 游戏状态（核心数据结构）===
    state: null,

    /**
     * 初始化新游戏状态
     * @param {Object} characterData - 角色创建时的数据
     */
    createNewState(characterData) {
        this.state = {
            // 基本信息
            version: '1.0.0',
            playTime: Date.now(),
            
            // 角色信息
            player: {
                name: characterData.name || '林小禾',
                trait: characterData.trait || 'diligent',
                bonus: characterData.bonus || 'knowledge',
                level: 1,
                exp: 0,
                expToNext: 100,
                attrs: this._calcStartingAttrs(characterData)
            },
            
            // 时间进度
            day: 1,
            timeSlot: 0,  // 0=早班 1=中班 2=夜班
            phase: 'orientation',
            
            // 场景状态
            currentScene: null,
            currentLocation: 'office',
            storyHistory: [],
            
            // NPC关系
            npcRelations: {},
            
            // 成就系统
            achievements: {},
            unlockedAchievements: [],
            
            // 统计
            stats: {
                deliveriesAssisted: 0,
                deliveriesSolo: 0,
                emergenciesHandled: 0,
                patientsHelped: 0,
                choicesMade: 0,
                goodEndings: 0,
                badEndings: 0
            },
            
            // 标记/Flag系统（用于剧情分支追踪）
            flags: {},
            
            // 当前事件上下文
            context: {
                currentEventId: null,
                eventVariables: {}
            }
        };

        return this.state;
    },

    /**
     * 计算初始属性值（基于性格+优势选择）
     * @private
     */
    _calcStartingAttrs(charData) {
        const base = {
            knowledge: 30,
            skill: 20,
            emotion: 50,
            resilience: 40,
            communication: 45
        };
        
        // 性格加成
        const traitBonuses = {
            diligent: { knowledge: +15, skill: +10 },       // 勤奋好学
            calm:      { emotion: +20, resilience: +15 },    // 沉稳冷静  
            warm:      { communication: +20, emotion: +10 }, // 温暖贴心
            sharp:     { skill: +15, resilience: +10 }       // 敏锐果断
        };
        
        const trait = traitBonuses[charData.trait] || traitBonuses.diligent;
        for (let k in trait) base[k] += trait[k];
        
        // 优势加成
        const bonusBonuses = {
            knowledge: { knowledge: +25 },
            skill:     { skill: +25 },
            emotion:   { emotion: +25 },
            social:    { communication: +25 }
        };
        
        const bonus = bonusBonuses[charData.bonus] || bonusBonuses.knowledge;
        for (let k in bonus) base[k] += bonus[k];
        
        // 确保在合法范围
        for (let k in base) {
            base[k] = Math.max(this.CONFIG.MIN_ATTR_VALUE, 
                              Math.min(this.CONFIG.MAX_ATTR_VALUE, base[k]));
        }
        
        return base;
    },

    // ==================== 属性操作 ====================

    /**
     * 修改属性值
     * @param {Object} changes - { attrKey: changeValue, ... }
     * @returns {Array} 变化详情列表
     */
    modifyAttributes(changes) {
        if (!this.state) return [];
        
        const result = [];
        const attrs = this.DEFAULT_ATTRIBUTES;
        
        for (let key in changes) {
            if (!this.state.player.attrs.hasOwnProperty(key)) continue;
            
            const oldValue = this.state.player.attrs[key];
            let newValue = oldValue + changes[key];
            
            newValue = Math.max(this.CONFIG.MIN_ATTR_VALUE, 
                               Math.min(this.CONFIG.MAX_ATTR_VALUE, newValue));
            
            this.state.player.attrs[key] = newValue;
            
            result.push({
                attr: key,
                attrName: attrs[key].name,
                icon: attrs[key].icon,
                delta: changes[key],
                oldValue: oldValue,
                newValue: newValue
            });
        }
        
        return result;
    },

    /**
     * 获取当前所有属性值的副本
     */
    getAttributes() {
        if (!this.state) return {};
        return { ...this.state.player.attrs };
    },

    /**
     * 获取某个属性的值
     */
    getAttr(key) {
        return this.state?.player?.attrs?.[key] ?? 0;
    },

    // ==================== 经验与等级 ====================

    /**
     * 增加经验值
     * @param {number} amount - 经验值数量
     * @returns {{ leveledUp: boolean, newLevel: number }}
     */
    addExp(amount) {
        if (!this.state) return { leveledUp: false, newLevel: this.state?.player?.level ?? 1 };
        
        const p = this.state.player;
        p.exp += amount;
        
        let leveledUp = false;
        while (p.exp >= p.expToNext) {
            p.exp -= p.expToNext;
            p.level++;
            p.expToNext = Math.floor(p.expToNext * 1.5);
            leveledUp = true;
            
            // 升级时提升少量属性
            this.modifyAttributes({ knowledge: 2, skill: 1 });
        }
        
        return { leveledUp, newLevel: p.level };
    },

    // ==================== NPC关系系统 ====================

    /**
     * 初始化NPC关系
     * @param {Array} npcList - NPC定义列表
     */
    initNPCRelations(npcList) {
        if (!this.state) return;
        
        npcList.forEach(npc => {
            this.state.npcRelations[npc.id] = {
                relation: npc.initialRelation || 50,
                trust: npc.initialTrust || 40,
                history: [],
                flags: {}
            };
        });
    },

    /**
     * 修改NPC关系值
     * @param {string} npcId - NPC ID
     * @param {number} delta - 变化量 (-100 ~ +100)
     */
    modifyRelation(npcId, delta) {
        if (!this.state?.npcRelations[npcId]) return;
        
        const rel = this.state.npcRelations[npcId];
        rel.relation = Math.max(0, Math.min(100, rel.relation + delta));
        rel.history.push({
            day: this.state.day,
            change: delta,
            newRelation: rel.relation
        });
        
        return rel.relation;
    },

    /**
     * 获取NPC关系值
     */
    getRelation(npcId) {
        return this.state?.npcRelations[npcId]?.relation ?? 50;
    },

    // ==================== Flag 系统 ====================

    /**
     * 设置一个Flag
     */
    setFlag(key, value = true) {
        if (!this.state) return;
        this.state.flags[key] = value;
    },

    /**
     * 检查一个Flag是否存在
     */
    hasFlag(key) {
        return this.state?.flags[key] != null && this.state.flags[key] !== false;
    },

    /**
     * 获取Flag值
     */
    getFlag(key, defaultValue = null) {
        if (!this.state) return defaultValue;
        return this.state.flags.hasOwnProperty(key) ? this.state.flags[key] : defaultValue;
    },

    // ==================== 时间推进 ====================

    /**
     * 进入下一天
     * @returns {{ newDay: number, phaseChanged: boolean, newPhase: string }}
     */
    advanceDay() {
        if (!this.state) return { newDay: 1, phaseChanged: false, newPhase: 'orientation' };
        
        this.state.day++;
        this.state.timeSlot = 0;  // 重置为早班
        
        // 更新阶段
        const oldPhase = this.state.phase;
        const phases = this.CONFIG.PHASES;
        
        for (const phase of phases) {
            if (this.state.day >= phase.days[0] && this.state.day <= phase.days[1]) {
                this.state.phase = phase.id;
                break;
            }
        }
        
        return {
            newDay: this.state.day,
            phaseChanged: oldPhase !== this.state.phase,
            newPhase: this.state.phase
        };
    },

    /**
     * 切换时间段（早班->中班->夜班->次日）
     */
    advanceTimeSlot() {
        if (!this.state) return { advanced: false, newDay: false };
        
        this.state.timeSlot++;
        
        if (this.state.timeSlot > 2) {
            // 进入第二天
            return this.advanceDay();
        }
        
        return { advanced: true, newDay: false };
    },

    /**
     * 获取当前阶段信息
     */
    getCurrentPhase() {
        if (!this.state) return this.CONFIG.PHASES[0];
        
        return this.CONFIG.PHASES.find(p => p.id === this.state.phase) || this.CONFIG.PHASES[0];
    },

    // ==================== 成就系统 ====================

    /**
     * 解锁成就
     */
    unlockAchievement(achId) {
        if (!this.state) return false;
        
        if (this.state.unlockedAchievements.includes(achId)) return false;
        
        this.state.unlockedAchievements.push(achId);
        this.state.achievements[achId] = {
            unlockedAt: this.state.day,
            unlockedAtTime: Date.now()
        };
        
        return true;
    },

    /**
     * 检查成就是否已解锁
     */
    hasAchievement(achId) {
        return this.state?.unlockedAchievements?.includes(achId) ?? false;
    },

    // ==================== 统计更新 ====================

    incrementStat(statKey, amount = 1) {
        if (!this.state) return;
        if (this.state.stats.hasOwnProperty(statKey)) {
            this.state.stats[statKey] += amount;
        }
    },

    // ==================== 剧情记录 ====================

    recordStory(sceneId, choiceText) {
        if (!this.state) return;
        this.state.storyHistory.push({
            sceneId,
            choiceText,
            day: this.state.day,
            timeSlot: this.state.timeSlot,
            timestamp: Date.now(),
            snapshotAttrs: { ...this.state.player.attrs }
        });
    },

    // ==================== 存档/读档系统 ====================

    /**
     * 保存游戏到指定槽位
     * @param {number} slotIndex - 存档槽位 (0~SAVE_SLOTS-1)
     * @returns {boolean}
     */
    saveToSlot(slotIndex) {
        try {
            if (!this.state) return false;
            
            const saveData = this._prepareSaveData();
            const key = `delivery_diary_save_${slotIndex}`;
            localStorage.setItem(key, JSON.stringify(saveData));
            
            // 同时自动保存到 autosave slot
            localStorage.setItem(this.CONFIG.AUTO_SAVE_KEY, JSON.stringify(saveData));
            
            return true;
        } catch (e) {
            console.error('保存失败:', e);
            return false;
        }
    },

    /**
     * 自动保存
     */
    autoSave() {
        try {
            if (!this.state) return false;
            const saveData = this._prepareSaveData();
            localStorage.setItem(this.CONFIG.AUTO_SAVE_KEY, JSON.stringify(saveData));
            return true;
        } catch (e) {
            console.error('自动保存失败:', e);
            return false;
        }
    },

    /**
     * 从指定槽位读取存档
     * @param {number} slotIndex
     * @returns {Object|null}
     */
    loadFromSlot(slotIndex) {
        try {
            const key = `delivery_diary_save_${slotIndex}`;
            const data = localStorage.getItem(key);
            if (!data) return null;
            
            return JSON.parse(data);
        } catch (e) {
            console.error('读档失败:', e);
            return null;
        }
    },

    /**
     * 读取自动保存
     */
    loadAutoSave() {
        try {
            const data = localStorage.getItem(this.CONFIG.AUTO_SAVE_KEY);
            if (!data) return null;
            return JSON.parse(data);
        } catch (e) {
            return null;
        }
    },

    /**
     * 检查是否有可用的存档
     */
    hasSaveData() {
        for (let i = 0; i < this.CONFIG.SAVE_SLOTS; i++) {
            if (localStorage.getItem(`delivery_diary_save_${i}`)) return true;
        }
        return !!localStorage.getItem(this.CONFIG.AUTO_SAVE_KEY);
    },

    /**
     * 获取所有存档槽位的信息摘要
     */
    getSaveSlotsInfo() {
        const slots = [];
        for (let i = 0; i < this.CONFIG.SAVE_SLOTS; i++) {
            const data = this.loadFromSlot(i);
            if (data) {
                slots.push({
                    playerName: data.player.name,
                    day: data.day,
                    date: new Date(data.playTime).toLocaleDateString('zh-CN'),
                    phase: data.phase,
                    level: data.player.level
                });
            } else {
                slots.push(null);
            }
        }
        return slots;
    },

    /**
     * 加载存档并恢复状态
     * @param {Object} saveData - 存档数据
     */
    restoreState(saveData) {
        this.state = saveData;
        return this.state;
    },

    /**
     * 准备保存数据（序列化前的处理）
     * @private
     */
    _prepareSaveData() {
        return {
            ...this.state,
            savedAt: Date.now(),
            savedVersion: '1.0.0'
        };
    },

    // ==================== 游戏结束判断 ====================

    /**
     * 检查是否触发游戏结束条件
     * @returns {{ ended: boolean, reason?: string, endingType?: string }}
     */
    checkGameEnd() {
        if (!this.state) return { ended: false };
        
        const attrs = this.state.player.attrs;
        
        // 属性过低导致崩溃
        if (attrs.emotion <= 5) {
            return { 
                ended: true, 
                reason: 'emotion_breakdown',
                endingType: 'bad',
                message: '长期的压力让你身心俱疲……你决定暂时休息一段时间。'
            };
        }
        
        if (attrs.resilience <= 5) {
            return {
                ended: true,
                reason: 'resilience_broken',
                endingType: 'bad',
                message: '那次突发事件彻底击垮了你的信心。你开始怀疑自己是否适合这个职业。'
            };
        }
        
        // 到达最后一天 -> 正常毕业
        if (this.state.day >= this.CONFIG.MAX_DAYS) {
            return this._calculateFinalEnding();
        }
        
        return { ended: false };
    },

    /**
     * 计算最终结局
     * @private
     */
    _calculateFinalEnding() {
        const s = this.state;
        const attrs = s.player.attrs;
        const stats = s.stats;
        
        // 综合评分
        const attrScore = Object.values(attrs).reduce((a, b) => a + b, 0) / 5;
        const relationScore = Object.values(s.npcRelations)
            .map(r => r.relation).reduce((a, b) => a + b, 0) / 
            (Object.keys(s.npcRelations).length || 1);
        
        const totalScore = attrScore * 0.5 + relationScore * 0.3 + 
                          Math.min(stats.deliveriesSolo * 3, 100) * 0.2;
        
        let endingType, title, description;
        
        if (totalScore >= 80) {
            endingType = 'perfect';
            title = '✨ 星光助产士';
            description = '你不仅成为了一名合格的助产士，更成为了所有人信赖的伙伴。你的故事将被后辈传颂。';
        } else if (totalScore >= 60) {
            endingType = 'good';
            title = '🌟 合格的助产士';
            description = '经过180天的磨砺，你已经成长为一名独当一面的助产士。前方还有很长的路要走。';
        } else if (totalScore >= 40) {
            endingType = 'normal';
            title = '📝 仍在路上';
            description = '实习结束了，但你感觉自己还有太多要学。也许这只是一个新的开始。';
        } else {
            endingType = 'bad';
            title = '💔 遗憾离场';
            description = '这段经历并不如预期。但你至少知道了一件事——生命从不简单。';
        }
        
        return {
            ended: true,
            reason: 'graduation',
            endingType,
            title,
            description,
            scores: { attrScore, relationScore, totalScore, stats }
        };
    },

    // ==================== 工具方法 ====================

    /**
     * 重置游戏状态
     */
    resetState() {
        this.state = null;
    },

    /**
     * 获取当前状态的快照（只读）
     */
    getStateSnapshot() {
        if (!this.state) return null;
        return JSON.parse(JSON.stringify(this.state));
    },

    /**
     * 获取当前位置信息
     */
    getLocationInfo(locationId) {
        return this.CONFIG.LOCATIONS[locationId] || this.CONFIG.LOCATIONS.office;
    },

    /**
     * 随机事件概率检查
     * @param {number} chance - 概率 (0~100)
     * @returns {boolean}
     */
    rollChance(chance) {
        return Math.random() * 100 < chance;
    },

    /**
     * 在范围内随机取值
     */
    randomInRange(min, max) {
        return Math.floor(Math.random() * (max - min + 1)) + min;
    },

    /**
     * 从数组中随机选取一项
     */
    randomPick(arr) {
        if (!arr || arr.length === 0) return null;
        return arr[Math.floor(Math.random() * arr.length)];
    }

};

// 导出为全局变量
window.GameEngine = GameEngine;
