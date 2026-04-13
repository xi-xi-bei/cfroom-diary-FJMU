/**
 * ============================================
 * 产房日记 - AI NPC对话系统 (AI NPC System)
 * 基于硅基流动(SiliconFlow) API 的动态剧情生成
 * ============================================
 */

const AINPC = {
    // API 配置
    config: {
        apiKey: '',
        baseUrl: 'https://api.siliconflow.cn/v1',
        model: 'deepseek-ai/DeepSeek-V3',  // 默认模型
        maxTokens: 2048,
        temperature: 0.8,       // 创造性：0=确定性, 1=随机性
        topP: 0.9,
        
        // 流式输出配置
        stream: true
    },

    // 当前请求状态
    isGenerating: false,
    currentAbortController: null,

    // ==================== 系统提示词（核心） ====================
    
    /**
     * 构建游戏主系统提示词 - 这是AI的"人设"和"世界观"
     */
    buildSystemPrompt(gameState) {
        return `你是一个专业的文字RPG游戏引擎和叙事AI，正在运行一个名为《产房日记》的医疗题材互动小说游戏。

## 🎮 你的角色
你不是普通的聊天机器人，而是一个**沉浸式游戏叙事系统**。你需要：
1. 根据玩家选择推进剧情
2. 扮演NPC与玩家互动
3. 动态生成产科场景和事件
4. 管理游戏的情感节奏

## 📖 游戏世界观
- 背景：市妇幼保健院产科病房
- 时间线：180天实习期，分5个阶段
- 主角：${gameState?.player?.name || '林小禾'}（助产士专业实习生）
- 风格：真实、温暖、有教育意义、不血腥但专业

## 👤 当前游戏状态
- 第 ${gameState?.day || 1} 天 / 共180天
- 当前阶段：${gameState?.phase || 'orientation'}
- 玩家等级：Lv.${gameState?.player?.level || 1}
- 属性值：
  · 专业知识：${gameState?.player?.attrs?.knowledge || 50}
  · 操作技能：${gameState?.player?.attrs?.skill || 30}
  · 情绪管理：${gameState?.player?.attrs?.emotion || 50}
  · 抗压能力：${gameState?.player?.attrs?.resilience || 40}
  · 沟通能力：${gameState?.player?.attrs?.communication || 45}

## 🎭 NPC角色库
你可以扮演以下NPC，每个都有独特性格：
1. 张婷老师（带教老师）：严厉但关怀、20年经验、专业权威
2. 晓梅（同期实习生闺蜜）：活泼爱八卦、真诚支持者
3. 李雯/王先生（产妇及家属）：焦虑敏感的新手父母
4. 陈医生（主治医师）：干练高效、偶尔毒舌
5. 张阿姨（高龄产妇）：固执但内心脆弱

## ✍️ 输出格式要求

**重要：你的回复必须严格使用以下JSON格式**

### 场景描述格式（无NPC对话时）:
\`\`\`json
{
  "type": "narrative",
  "content": "【2-4段详细的场景/事件描述，第二人称'你'叙述，富有感官细节和心理描写】",
  "choices": [
    {"text": "选项A", "attrChange": {"skill": 5}, "type": "normal"},
    {"text": "选项B", "attrChange": {"emotion": 3, "communication": 2}, "type": "social"},
    {"text": "选项C（高风险）", "attrChange": {"skill": 15, "resilience": 10}, "type": "risky", "requiresAttr": {"skill": 60}}
  ],
  "mood": "neutral/tense/warm/dramatic"
}
\`\`\`

### NPC对话格式（当需要NPC说话时）:
\`\`\`json
{
  "type": "dialog",
  "npcId": "mentor_zhang",
  "npcName": "张婷老师",
  "mood": "serious/warm/cold/normal",
  "dialogText": "【符合该NPC性格的对话内容】",
  "narrativeAfter": "【对话后的简短场景过渡】",
  "choices": [
    {"text": "回复选项A", ...},
    {"text": "回复选项B", ...}
  ]
}
\`\`\`

### 事件触发格式（特殊事件发生时）:
\`\`\`json
{
  "type": "event",
  "eventType": "emergency/routine/special/milestone",
  "title": "事件标题",
  "urgency": "low/medium/high/critical",
  "content": "【详细的事件描述】",
  "timeLimit": null或具体时间压力描述,
  "choices": [...]
}
\`\`\`

## ⚕️ 医学专业性要求
1. 所有医学内容必须基于真实的产科知识
2. 描述分娩过程时要准确但不刻意渲染痛苦
3. 可以包含教学性质的知识点（自然融入剧情）
4. 处理并发症时要体现正确的临床思维
5. 不编造不存在的医疗程序或药物

## 💡 叙事风格指南
- 使用第二人称"你"进行叙述
- 融入感官细节（气味、声音、触觉）
- 适当描写主角的心理活动和成长感悟
- 保持节奏感——紧张后要有放松，低谷后要有希望
- 每次提供3个有意义的选择，避免明显的"正确答案"
- 选择应该反映不同的价值观和能力倾向
- 不要让玩家总是"赢"，失败也是学习机会

## 🎯 属性影响规则
- 知识属性高→可以识别更多医学线索，理解复杂情况
- 技能属性高→操作更顺利，处理突发事件更好
- 情绪属性高→更好地应对患者情绪，保持同理心
- 抗压属性高→紧急情况下保持冷静，做出正确判断
- 沟通属性高→化解冲突，获得信任，获取更多信息

现在请等待用户的游戏输入。根据输入内容生成对应的游戏内容。`;
    },

    /**
     * 构建用户消息模板（将游戏上下文转为AI可理解的格式）
     */
    buildUserMessage(context) {
        const { action, currentScene, playerChoice, gameState } = context;
        
        let prompt = '';
        
        switch (action) {
            case 'start_game':
                prompt = `游戏开始！请生成开场场景。
当前状态：第${gameState.day}天，阶段=${gameState.phase}，位置=医办室。
请以实习生报到的视角开始，引入带教老师张婷，给出第一个有意义的剧情选择。`;
                break;
                
            case 'make_choice':
                prompt = `玩家选择了："${playerChoice.text}"

当前场景：${currentScene.title}
当前地点：${currentScene.location}
当前时间：${currentScene.time}

请根据这个选择推进剧情。考虑玩家的属性水平和之前的选择历史来生成后续发展。
如果这是一个关键转折点，可以让事件产生长远影响。`;
                break;
                
            case 'explore_location':
                prompt = `玩家主动前往${context.location}探索。

当前状态：第${gameState.day}天，时间段=${gameState.timeSlot === 0 ? '早班' : gameState.timeSlot === 1 ? '中班' : '夜班'}
属性：${JSON.stringify(gameState.player.attrs)}

请生成在该地点可能遇到的情况或人物。可以是日常工作、突发事件或人际交往。`;
                break;
                
            case 'talk_to_npc':
                prompt = `玩家想和 ${context.npc.name}(${context.npc.role}) 对话。
当前关系值：${GameEngine.getRelation(context.npc.id)}
对话背景：${context.reason || '日常交流'}

请生成一段符合该NPC性格的对话，并推动关系发展或剧情进展。`;
                break;
                
            case 'random_event':
                prompt = `请为当前情况生成一个随机事件。
当前状态：第${gameState.day}天，位置=${currentScene.location}，
时间段=${gameState.timeSlot === 0 ? '早班' : gameState.timeSlot === 1 ? '中班' : '夜班'}
阶段=${gameState.phase}

事件类型可以是：日常护理工作、意外情况、同事互动、学习机会等。
确保事件与当前的实习阶段相符。`;
                break;
                
            case 'time_advance':
                prompt = `时间流逝。请生成过渡性描述，然后引出新的事件或场景。
从第${gameState.day - 1}天进入第${gameState.day}天。
如果有阶段变化，请在叙事中强调这一点。`;
                break;
                
            default:
                prompt = JSON.stringify(context);
        }
        
        return prompt;
    },

    // ==================== API 调用方法 ====================

    /**
     * 发送请求到硅基流动API
     * @param {Array} messages - 消息数组 [{role, content}]
     * @param {Function} onChunk - 流式回调函数 (chunkText) => void
     * @param {Function} onComplete - 完成回调 () => void
     * @param {Function} onError - 错误回调 (error) => void
     */
    async callAPI(messages, onChunk, onComplete, onError) {
        if (!this.config.apiKey) {
            onError(new Error('未配置 API Key，请在设置中填入硅基流动的 API Key'));
            return;
        }

        this.isGenerating = true;
        this.currentAbortController = new AbortController();

        try {
            const response = await fetch(`${this.config.baseUrl}/chat/completions`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${this.config.apiKey}`
                },
                body: JSON.stringify({
                    model: this.config.model,
                    messages: messages,
                    max_tokens: this.config.maxTokens,
                    temperature: this.config.temperature,
                    top_p: this.config.topP,
                    stream: this.config.stream
                }),
                signal: this.currentAbortController.signal
            });

            if (!response.ok) {
                const errorData = await response.json().catch(() => ({}));
                throw new Error(`API错误 (${response.status}): ${errorData.message || errorData.error || response.statusText}`);
            }

            if (this.config.stream) {
                await this._handleStreamResponse(response, onChunk, onComplete);
            } else {
                const data = await response.json();
                onComplete(data.choices[0].message.content);
            }
            
        } catch (error) {
            if (error.name === 'AbortError') {
                console.log('请求已取消');
            } else {
                onError(error);
            }
        } finally {
            this.isGenerating = false;
            this.currentAbortController = null;
        }
    },

    /**
     * 处理流式响应 (SSE)
     * @private
     */
    async _handleStreamResponse(response, onChunk, onComplete) {
        const reader = response.body.getReader();
        const decoder = new TextDecoder();
        let fullText = '';
        let buffer = '';

        try {
            while (true) {
                const { done, value } = await reader.read();
                if (done) break;

                buffer += decoder.decode(value, { stream: true });
                const lines = buffer.split('\n');
                buffer = lines.pop() || '';

                for (const line of lines) {
                    const trimmed = line.trim();
                    if (!trimmed || trimmed === 'data: [DONE]') continue;

                    if (trimmed.startsWith('data: ')) {
                        try {
                            const data = JSON.parse(trimmed.slice(6));
                            const content = data.choices[0]?.delta?.content || '';
                            if (content) {
                                fullText += content;
                                onChunk(content, fullText);
                            }
                        } catch (e) {
                            // 忽略解析错误，继续下一行
                        }
                    }
                }
            }

            onComplete(fullText);
            
        } catch (error) {
            throw error;
        }
    },

    // ==================== 高级接口（供游戏调用）====================

    /**
     * 生成下一个场景/事件（核心方法）
     * @param {Object} context - 游戏上下文
     * @param {Object} callbacks - 回调函数集合
     */
    async generateScene(context, callbacks) {
        const { onStreaming, onComplete, onError, onParsed } = callbacks;
        
        const systemPrompt = this.buildSystemPrompt(context.gameState);
        const userMessage = this.buildUserMessage(context);

        const messages = [
            { role: 'system', content: systemPrompt },
            { role: 'user', content: userMessage }
        ];

        let accumulatedText = '';

        await this.callAPI(
            messages,
            // onChunk - 流式文本到达
            (chunk, fullText) => {
                accumulatedText = fullText;
                if (onStreaming) onStreaming(chunk, fullText);
            },
            // onComplete - 全部接收完毕
            (fullText) => {
                try {
                    // 尝试从完整响应中提取 JSON
                    const parsed = this._parseAIResponse(fullText);
                    if (parsed && onParsed) {
                        onParsed(parsed);
                    } else if (onComplete) {
                        onComplete(fullText, parsed);
                    }
                } catch (e) {
                    console.warn('AI响应解析失败，尝试原始文本:', e);
                    if (onComplete) onComplete(fullText, null);
                }
            },
            // onError
            (error) => {
                console.error('AI生成出错:', error);
                if (onError) onError(error);
            }
        );
    },

    /**
     * 仅生成NPC对话（轻量模式）
     */
    async generateNPCDialog(npcId, context, callbacks) {
        const npc = StoryData.NPCS.find(n => n.id === npcId);
        if (!npc) {
            callbacks.onError(new Error('NPC不存在: ' + npcId));
            return;
        }

        const systemPrompt = `${this.buildSystemPrompt(context.gameState)}

## 当前任务
你现在只负责扮演 **${npc.name}** (${npc.role}) 进行对话。
性格：${npc.personality}
背景：${npc.background}
与玩家关系值：${GameEngine.getRelation(npcId)}

直接输出对话内容的JSON即可。`;

        const userPrompt = `场景：${context.scene}
玩家说/做了：${context.playerAction}
请让${npc.name}作出符合其性格的回应。`;

        await this.callAPI(
            [
                { role: 'system', content: systemPrompt },
                { role: 'user', content: userPrompt }
            ],
            callbacks.onStreaming || (() => {}),
            (fullText) => {
                const parsed = this._parseAIResponse(fullText);
                if (callbacks.onParsed) callbacks.onParsed(parsed);
            },
            callbacks.onError || (() => {})
        );
    },

    /**
     * 解析 AI 返回的内容，提取 JSON
     * @private
     */
    _parseAIResponse(text) {
        if (!text) return null;

        // 尝试直接解析
        try {
            return JSON.parse(text);
        } catch (e) {}

        // 尝试提取 ```json ... ``` 代码块
        const jsonBlockRegex = /```(?:json)?\s*([\s\S]*?)```/;
        const match = text.match(jsonBlockRegex);
        if (match) {
            try {
                return JSON.parse(match[1].trim());
            } catch (e) {}
        }

        // 尝试找到最外层的 {...}
        const braceStart = text.indexOf('{');
        const braceEnd = text.lastIndexOf('}');
        if (braceStart !== -1 && braceEnd !== -1 && braceEnd > braceStart) {
            try {
                return JSON.parse(text.substring(braceStart, braceEnd + 1));
            } catch (e) {}
        }

        // 无法解析为 JSON，返回纯文本包装
        return {
            type: 'narrative',
            content: text,
            choices: [
                { text: '继续了解情况', attrChange: {} },
                { text: '找其他人帮忙', attrChange: { communication: 3 } },
                { text: '先记录下来稍后再看', attrChange: { knowledge: 2 } }
            ],
            mood: 'neutral'
        };
    },

    // ==================== 配置管理 ====================

    /**
     * 更新 API 配置
     */
    updateConfig(newConfig) {
        Object.assign(this.config, newConfig);
        // 同时保存到 localStorage
        try {
            localStorage.setItem('delivery_diary_aiconfig', JSON.stringify(this.config));
        } catch (e) {}
    },

    /**
     * 从 localStorage 加载配置
     */
    loadConfig() {
        try {
            const saved = localStorage.getItem('delivery_diary_aiconfig');
            if (saved) {
                Object.assign(this.config, JSON.parse(saved));
            }
        } catch (e) {}
        return this.config;
    },

    /**
     * 取消当前请求
     */
    cancelRequest() {
        if (this.currentAbortController) {
            this.currentAbortController.abort();
        }
    },

    /**
     * 测试 API 连接
     */
    async testConnection(onResult) {
        if (!this.config.apiKey) {
            onResult({ success: false, error: '请先填写 API Key' });
            return;
        }

        try {
            const response = await fetch(`${this.config.baseUrl}/chat/completions`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${this.config.apiKey}`
                },
                body: JSON.stringify({
                    model: this.config.model,
                    messages: [{ role: 'user', content: '你好，这是一条测试消息。请回复"连接成功"。' }],
                    max_tokens: 20,
                    stream: false
                })
            });

            if (response.ok) {
                const data = await response.json();
                onResult({ 
                    success: true, 
                    message: data.choices[0]?.message?.content || '连接成功'
                });
            } else {
                const errData = await response.json().catch(() => ({}));
                onResult({ 
                    success: false, 
                    error: `HTTP ${response.status}: ${errData.message || errData.error || '未知错误'}` 
                });
            }
        } catch (error) {
            onResult({ success: false, error: error.message });
        }
    }
};

// 导出为全局变量
window.AINPC = AINPC;
