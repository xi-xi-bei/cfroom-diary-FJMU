/**
 * ============================================
 * 产房日记 - 主应用逻辑 (Main Application)
 * Alpine.js 数据驱动，连接引擎、AI、UI
 * ============================================
 */

function gameApp() {
    return {
        // ==================== 屏幕状态 ====================
        screen: 'title',  // title, create, game, settings, load, ending
        
        // ==================== 角色创建数据 ====================
        player: {
            name: '',
            trait: null,
            bonus: null
        },
        
        // ==================== 游戏运行时数据 ====================
        currentDay: 1,
        currentPhase: { label: '岗前培训' },
        currentScene: { title: '', icon: '📍', time: '08:00', location: 'office' },
        currentLocation: 'office',
        
        storyParagraphs: [],
        choices: [],
        showContinue: false,
        nextSceneId: null,
        
        isTyping: false,
        isStreaming: false,
        isLoading: false,
        loadingText: '正在准备...',
        
        // NPC 对话
        npcDialog: { show: false, avatar: '', name: '', text: '', mood: 'normal' },
        npcs: StoryData.NPCS,
        
        // 属性面板
        showStatsPanel: false,
        attributes: Object.entries(GameEngine.DEFAULT_ATTRIBUTES).map(([k, v]) => ({
            key: k, ...v
        })),
        
        // 属性变化浮动提示
        attrChanges: [],
        
        // 成就系统
        achievements: StoryData.ACHIEVEMENTS,
        
        // 通知
        notification: { show: false, type: 'info', icon: '', text: '' },
        
        // 存档
        saveSlots: [],
        
        // 配置
        config: {
            apiKey: '',
            model: 'deepseek-ai/DeepSeek-V3',
            textSpeed: 30,
            autoSave: true
        },

        // 静态数据引用（供模板使用）
        traits: StoryData.TRAITS,
        bonuses: StoryData.BONUSES,

        // ==================== 初始化 ====================
        init() {
            // 加载已保存的配置
            AINPC.loadConfig();
            this.config.apiKey = AINPC.config.apiKey || '';
            this.config.model = AINPC.config.model || this.config.model;
            
            // 加载存档信息
            this.refreshSaveSlots();
            
            console.log('《产房日记》初始化完成');
        },

        // ==================== 新游戏流程 ====================
        
        /** 开始新游戏 → 进入角色创建 */
        startNewGame() {
            this.screen = 'create';
            this.player = { name: '', trait: null, bonus: null };
        },
        
        /** 确认角色，开始游戏 */
        confirmCharacter() {
            if (!this.player.name || !this.player.trait || !this.player.bonus) return;
            
            // 初始化游戏状态
            GameEngine.createNewState(this.player);
            GameEngine.initNPCRelations(StoryData.NPCS);
            
            // 切换到游戏界面
            this.screen = 'game';
            this._updateFromEngine();
            
            // 显示开场剧情
            this.startOpeningScene();
        },
        
        /** 获取初始属性值（预览用） */
        getStartingAttr(key) {
            const tempState = { player: { attrs: {} } };
            const calcAttrs = GameEngine._calcStartingAttr 
                ? GameEngine._calcStartingAttr(this.player) 
                : GameEngine._calcStartingAttrs(this.player);
            
            // 直接调用内部方法获取计算结果
            const base = { knowledge: 30, skill: 20, emotion: 50, resilience: 40, communication: 45 };
            const traitBonuses = {
                diligent: { knowledge: +15, skill: +10 },
                calm: { emotion: +20, resilience: +15 },
                warm: { communication: +20, emotion: +10 },
                sharp: { skill: +15, resilience: +10 }
            };
            const bonusBonuses = {
                knowledge: { knowledge: +25 }, skill: { skill: +25 },
                emotion: { emotion: +25 }, social: { communication: +25 }
            };
            
            const trait = traitBonuses[this.player.trait] || {};
            const bonus = bonusBonuses[this.player.bonus] || {};
            
            let val = (base[key] || 50) + (trait[key] || 0) + (bonus[key] || 0);
            return Math.max(0, Math.min(100, val));
        },

        // ==================== 剧情推进核心 ====================
        
        /** 开始开场场景 */
        async startOpeningScene() {
            const openingScene = StoryData.SCENE_TEMPLATES.orientation_start;
            await this._showStaticScene(openingScene);
        },
        
        /**
         * 显示静态场景模板（非 AI 生成）
         */
        async _showStaticScene(sceneTemplate) {
            this.currentScene = {
                title: sceneTemplate.title,
                icon: sceneTemplate.icon,
                time: sceneTemplate.time,
                location: sceneTemplate.location
            };
            this.currentLocation = sceneTemplate.location;
            
            // 分段显示文本
            const paragraphs = sceneTemplate.content.split('\n\n').filter(p => p.trim());
            this.storyParagraphs = [];
            this.isTyping = true;
            this.choices = [];
            this.showContinue = false;
            
            for (const para of paragraphs) {
                this.storyParagraphs.push(para);
                // 小延迟模拟打字效果
                await new Promise(r => setTimeout(r, this.config.textSpeed));
            }
            
            this.isTyping = false;
            
            // 显示选项
            if (sceneTemplate.choices && sceneTemplate.choices.length > 0) {
                this.choices = sceneTemplate.choices;
            }
            
            // 检查是否有选择后的 NPC 对话
            if (sceneTemplate.npcDialogAfterChoice) {
                // 存储起来，在玩家选择后使用
                this._pendingNPCDialog = sceneTemplate.npcDialogAfterChoice;
            }
        },
        
        /**
         * 玩家做出选择
         */
        async makeChoice(choice) {
            if (!choice) return;
            
            // 记录选择
            GameEngine.recordStory(this.currentScene.title, choice.text);
            GameEngine.incrementStat('choicesMade');
            
            // 应用属性变化
            if (choice.attrChange && Object.keys(choice.attrChange).length > 0) {
                const changes = GameEngine.modifyAttributes(choice.attrChange);
                this.attrChanges = UIController.showAttrChanges(changes);
                
                // 3秒后清除属性变化提示
                setTimeout(() => {
                    this.attrChanges = [];
                }, 3000);
                
                // 检查成就
                this._checkAchievements();
            }
            
            // 增加经验值
            const expResult = GameEngine.addExp(10 + Math.floor(Math.random() * 10));
            if (expResult.leveledUp) {
                UIController.notification.success(`🎉 升级了！当前等级：Lv.${expResult.newLevel}`);
            }
            
            // 清空选项和继续按钮
            this.choices = [];
            this.showContinue = false;
            this.npcDialog.show = false;
            
            // 处理 NPC 对话（如果有）
            if (this._pendingNPCDialog) {
                const npcDialogCfg = this._pendingNPCDialog;
                const choiceIndex = this._findChoiceIndex(choice);
                
                if (npcDialogCfg.responses[choiceIndex] !== undefined) {
                    const npcId = npcDialogCfg.npcId;
                    const npc = StoryData.NPCS.find(n => n.id === npcId);
                    const mood = npcDialogCfg.moodMap[choiceIndex] || 'normal';
                    
                    this.npcDialog = {
                        show: true,
                        avatar: npc?.avatar || '❓',
                        name: npc?.name || '?',
                        text: npcDialogCfg.responses[choiceIndex],
                        mood: mood
                    };
                    
                    // 更新关系（如果是对话类选项）
                    if (npcId && choice.attrChange?.communication) {
                        const relationDelta = Math.floor(choice.attrChange.communication / 2);
                        GameEngine.modifyRelation(npcId, relationDelta);
                    }
                    
                    this._pendingNPCDialog = null;
                    
                    // 短暂显示对话后进入下一场景
                    await new Promise(r => setTimeout(r, 1500));
                    this.npcDialog.show = false;
                } else {
                    this._pendingNPCDialog = null;
                }
            }
            
            // 推进到下一个场景
            if (choice.next) {
                const nextScene = StoryData.SCENE_TEMPLATES[choice.next];
                if (nextScene) {
                    await this._showStaticScene(nextScene);
                } else {
                    // 没有预设场景，调用 AI 生成
                    await this._generateAIScene('make_choice', choice);
                }
            } else {
                // 没有 next 字段，走 AI 动态生成
                await this._generateAIScene('make_choice', choice);
            }
            
            // 自动保存
            if (this.config.autoSave) {
                GameEngine.autoSave();
            }
            
            // 检查游戏结束条件
            this._checkGameEnd();
        },
        
        _findChoiceIndex(targetChoice) {
            // 从最近的 choices 中找索引
            return 0; // 简化处理
        },

        /** 继续按钮 */
        advanceStory() {
            this.showContinue = false;
            if (this.nextSceneId) {
                const scene = StoryData.SCENE_TEMPLATES[this.nextSceneId];
                if (scene) {
                    this._showStaticScene(scene);
                }
            } else {
                // 触发随机事件或时间流逝
                this._triggerNextEvent();
            }
        },

        // ==================== AI 场景生成 ====================
        
        /**
         * 调用 AI 生成动态场景
         */
        async _generateAIScene(action, extraContext = {}) {
            this.isLoading = true;
            this.loadingText = UIController.randomLoadingText();
            this.isStreaming = true;
            
            const gameState = GameEngine.getStateSnapshot();
            
            try {
                await AINPC.generateScene(
                    {
                        action: action,
                        currentScene: this.currentScene,
                        playerChoice: extraContext,
                        gameState: gameState,
                        location: this.currentLocation
                    },
                    {
                        onStreaming: (chunk, fullText) => {
                            this.loadingText = '正在生成剧情...';
                            // 实时追加文本
                            const storyEl = document.getElementById('storyText');
                            if (storyEl) {
                                UIController.appendStreamText(storyEl, chunk);
                            }
                        },
                        
                        onParsed: (parsed) => {
                            this._handleAIParsedResponse(parsed);
                        },
                        
                        onComplete: (fullText, parsed) => {
                            this.isLoading = false;
                            this.isStreaming = false;
                            
                            if (parsed) {
                                this._handleAIParsedResponse(parsed);
                            } else {
                                // 解析失败，显示原始文本
                                this.storyParagraphs = [fullText];
                                // 提供默认选项
                                this.choices = [
                                    { text: '继续了解情况', attrChange: { knowledge: 2 } },
                                    { text: '找人帮忙', attrChange: { communication: 3 } },
                                    { text: '先记录下来', attrChange: { skill: 1 } }
                                ];
                            }
                        },
                        
                        onError: (error) => {
                            this.isLoading = false;
                            this.isStreaming = false;
                            console.error('AI生成失败:', error);
                            
                            UIController.notification.error(
                                'AI生成失败: ' + (error.message || '未知错误')
                            );
                            
                            // 显示降级方案——使用预设场景
                            this._fallbackScene();
                        }
                    }
                );
            } catch (error) {
                this.isLoading = false;
                this.isStreaming = false;
                UIController.notification.error('发生错误: ' + error.message);
                this._fallbackScene();
            }
        },
        
        /**
         * 处理 AI 解析后的结构化数据
         */
        _handleAIParsedResponse(data) {
            this.isLoading = false;
            this.isStreaming = false;
            
            switch (data.type) {
                case 'narrative':
                    // 纯叙事类型
                    if (data.content) {
                        const paragraphs = data.content.split('\n\n').filter(p => p.trim());
                        this.storyParagraphs = paragraphs;
                    }
                    if (data.choices) {
                        this.choices = data.choices;
                    }
                    break;
                    
                case 'dialog':
                    // NPC 对话类型
                    if (data.dialogText) {
                        this.npcDialog = {
                            show: true,
                            avatar: this._getNPCAvatar(data.npcId),
                            name: data.npcName || '???',
                            text: data.dialogText,
                            mood: data.mood || 'normal'
                        };
                        
                        // 更新 NPC 关系
                        if (data.npcId) {
                            GameEngine.modifyRelation(data.npcId, Math.random() > 0.5 ? 3 : -1);
                        }
                    }
                    if (data.narrativeAfter) {
                        this.storyParagraphs.push(data.narrativeAfter);
                    }
                    if (data.choices) {
                        this.choices = data.choices;
                    }
                    break;
                    
                case 'event':
                    // 事件类型
                    this.currentScene.title = data.title || '突发事件';
                    this.currentScene.icon = this._getEventIcon(data.eventType);
                    if (data.content) {
                        const paragraphs = data.content.split('\n\n').filter(p => p.trim());
                        this.storyParagraphs = [...this.storyParagraphs, ...paragraphs];
                    }
                    if (data.choices) {
                        this.choices = data.choices;
                    }
                    break;
                    
                default:
                    // 兜底：当作叙事处理
                    if (data.content) {
                        this.storyParagraphs = [data.content];
                    }
                    if (data.choices) {
                        this.choices = data.choices;
                    }
            }
            
            this._updateFromEngine();
        },
        
        _getNPCAvatar(npcId) {
            const npc = StoryData.NPCS.find(n => n.id === npcId);
            return npc?.avatar || '❓';
        },
        
        _getEventIcon(eventType) {
            const icons = {
                emergency: '🚨',
                routine: '📋',
                special: '⭐',
                milestone: '🏆'
            };
            return icons[eventType] || '📌';
        },
        
        /**
         * AI 不可用时的降级方案
         */
        _fallbackScene() {
            const fallbackScenes = [
                {
                    content: '你在走廊上遇到了晓梅。\n\n"嘿！你听说了吗？刚才14床的产妇胎心有点不稳，张老师已经过去了。"她压低声音说道，"希望没事……"',
                    choices: [
                        { text: '赶紧去看看能不能帮上忙', attrChange: { skill: 5, resilience: 3 }, next: '' },
                        { text: '先向晓梅了解更多情况', attrChange: { communication: 5, knowledge: 2 }, next: '' },
                        { text: '完成手头的工作再去', attrChange: { knowledge: 2, emotion: -2 }, next: '' }
                    ]
                }
            ];
            
            const fb = fallbackScenes[Math.floor(Math.random() * fallbackScenes.length)];
            this.storyParagraphs = fb.content.split('\n\n');
            this.choices = fb.choices;
            this.currentScene.title = '日常事件';
            this.currentScene.icon = '💭';
        },

        // ==================== 地点探索 ====================
        
        async goToLocation(locationId) {
            this.currentLocation = locationId;
            const locInfo = GameEngine.getLocationInfo(locationId);
            
            // 更新当前场景信息
            this.currentScene = {
                title: locInfo.name,
                icon: locInfo.icon,
                time: this._getCurrentTimeString(),
                location: locationId
            };
            
            // 如果已经在游戏中，触发该地点的事件
            if (this.screen === 'game') {
                await this._generateAIScene('explore_location', { 
                    location: locationId,
                    locationInfo: locInfo 
                });
            }
        },
        
        _getCurrentTimeString() {
            const times = ['08:00', '16:00', '00:00'];
            const slots = ['早班', '中班', '夜班'];
            const idx = GameEngine.state?.timeSlot || 0;
            return `${times[idx]} ${slots[idx]}`;
        },

        // ==================== 触发事件 ====================
        
        async _triggerNextEvent() {
            // 有一定概率直接推进时间
            if (GameEngine.rollChance(30)) {
                const result = GameEngine.advanceDay();
                this.currentDay = result.newDay;
                this.currentPhase = GameEngine.getCurrentPhase();
                
                if (result.phaseChanged) {
                    UIController.notification.info(
                        `📅 进入新阶段：${this.currentPhase.label}`
                    );
                }
                
                await this._generateAIScene('time_advance');
            } else {
                // 随机事件
                await this._generateAIScene('random_event');
            }
        },

        // ==================== 存档/读档 ====================
        
        hasSaveData() {
            return GameEngine.hasSaveData();
        },
        
        refreshSaveSlots() {
            this.saveSlots = GameEngine.getSaveSlotsInfo();
        },
        
        saveGame() {
            const success = GameEngine.saveToSlot(0);  // 默认存到第一个槽位
            if (success) {
                UIController.notification.success('✅ 游戏已保存！');
                this.refreshSaveSlots();
            } else {
                UIController.notification.error('❌ 保存失败');
            }
        },
        
        loadGame(slotIndex) {
            const saveData = GameEngine.loadFromSlot(slotIndex);
            if (saveData) {
                GameEngine.restoreState(saveData);
                this._updateFromEngine();
                this.screen = 'game';
                UIController.notification.success('✅ 读档成功！欢迎回来');
            } else {
                UIController.notification.error('❌ 存档数据损坏');
            }
        },

        // ==================== 设置 ====================
        
        openSettings() {
            this.config.apiKey = AINPC.config.apiKey || '';
            this.config.model = AINPC.config.model || this.config.model;
            this.screen = 'settings';
        },
        
        saveSettings() {
            AINPC.updateConfig({
                apiKey: this.config.apiKey,
                model: this.config.model,
                textSpeed: parseInt(this.config.textSpeed),
                autoSave: this.config.autoSave
            });
            UIController.notification.success('⚙️ 设置已保存');
        },

        // ==================== 属性面板 ====================
        
        toggleStats() {
            this.showStatsPanel = !this.showStatsPanel;
        },

        // ==================== 内部方法 ====================
        
        _updateFromEngine() {
            const state = GameEngine.state;
            if (!state) return;
            
            this.currentDay = state.day;
            this.currentPhase = GameEngine.getCurrentPhase();
            
            // 同步 NPC 关系值
            this.npcs = StoryData.NPCS.map(npc => ({
                ...npc,
                relation: GameEngine.getRelation(npc.id) ?? npc.initialRelation
            }));
            
            // 同步成就解锁状态
            this.achievements = StoryData.ACHIEVEMENTS.map(ach => ({
                ...ach,
                unlocked: GameEngine.hasAchievement(ach.id)
            }));
        },
        
        _checkAchievements() {
            const state = GameEngine.state;
            if (!state) return;
            
            const attrs = state.player.attrs;
            
            // 检查各种成就条件
            const checks = [
                ['bookworm', attrs.knowledge >= 80],
                ['all_rounder', Object.values(attrs).every(v => v >= 60)],
                ['first_delivery', state.stats.deliveriesAssisted >= 1]
            ];
            
            checks.forEach(([achId, condition]) => {
                if (condition && !GameEngine.hasAchievement(achId)) {
                    const ach = StoryData.ACHIEVEMENTS.find(a => a.id === achId);
                    if (ach) {
                        GameEngine.unlockAchievement(achId);
                        UIController.notification.success(`🏆 成就解锁：${ach.name}`);
                    }
                }
            });
        },
        
        _checkGameEnd() {
            const result = GameEngine.checkGameEnd();
            if (result.ended) {
                this._showEnding(result);
            }
        },
        
        _showEnding(endResult) {
            // TODO: 实现结局界面
            console.log('游戏结束:', endResult);
            UIController.notification.info(`🎮 ${endResult.title || '游戏结束'}`);
        }

    };
}
