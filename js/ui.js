/**
 * ============================================
 * 产房日记 - UI渲染与交互模块 (UI Controller)
 * 处理所有界面更新、动画效果、用户输入
 * ============================================
 */

const UIController = {
    
    // ==================== 文本显示控制 ====================
    
    /**
     * 打字机效果逐段显示文本
     */
    async typeText(element, paragraphs, speed = 30, onComplete = null) {
        element.innerHTML = '';
        
        for (let i = 0; i < paragraphs.length; i++) {
            const para = document.createElement('p');
            para.className = 'typing';
            element.appendChild(para);
            
            const text = paragraphs[i];
            
            for (let j = 0; j < text.length; j++) {
                para.textContent += text[j];
                await this._sleep(speed);
                
                // 检查是否被跳过（通过 data 属性标记）
                if (element.dataset.skip === 'true') {
                    para.textContent = text;
                    para.classList.remove('typing');
                    element.dataset.skip = 'false';
                    break;
                }
            }
            
            para.classList.remove('typing');
            
            // 段落间短暂停顿
            if (i < paragraphs.length - 1) {
                await this._sleep(150);
            }
        }
        
        // 自动滚动到底部
        this.scrollToStoryBottom();
        
        if (onComplete) onComplete();
    },

    /**
     * 直接设置文本（无打字机效果）
     */
    setText(element, paragraphs) {
        element.innerHTML = '';
        
        paragraphs.forEach(text => {
            const para = document.createElement('p');
            para.textContent = text;
            element.appendChild(para);
        });
        
        this.scrollToStoryBottom();
    },

    /**
     * 跳过打字机效果
     */
    skipTyping() {
        const storyText = document.getElementById('storyText');
        if (storyText) {
            storyText.dataset.skip = 'true';
        }
    },

    /**
     * 流式追加文本（AI生成时使用）
     */
    appendStreamText(element, text) {
        let lastPara = element.querySelector('p:last-child');
        
        if (!lastPara || !lastPara.classList.contains('streaming')) {
            lastPara = document.createElement('p');
            lastPara.className = 'streaming';
            element.appendChild(lastPara);
        }
        
        lastPara.textContent += text;
        this.scrollToStoryBottom();
    },

    /**
     * 结束流式文本
     */
    finishStreamText(element) {
        const streaming = element.querySelectorAll('.p.streaming');
        streaming.forEach(p => p.classList.remove('streaming'));
    },

    // ==================== NPC 对话显示 ====================

    /**
     * 显示 NPC 对话气泡
     */
    showNPCDialog(npcData) {
        // 通过 Alpine.js 的响应式数据更新
        // 这里提供辅助方法，实际操作在 app.js 中完成
        
        return {
            show: true,
            avatar: npcData.avatar,
            name: npcData.name,
            text: npcData.text,
            mood: npcData.mood || 'normal'
        };
    },

    /**
     * 隐藏 NPC 对话气泡
     */
    hideNPCDialog() {
        return { show: false };
    },

    // ==================== 选项按钮 ====================

    /**
     * 渲染选择项按钮
     */
    renderChoices(choices) {
        return choices.map((choice, index) => ({
            ...choice,
            index: index + 1,
            disabled: this._checkChoiceDisabled(choice),
            costText: this._formatChoiceCost(choice)
        }));
    },

    _checkChoiceDisabled(choice) {
        if (!choice.requiresAttr) return false;
        
        for (let key in choice.requiresAttr) {
            const required = choice.requiresAttr[key];
            const current = GameEngine.getAttr(key);
            if (current < required) return true;
        }
        return false;
    },

    _formatChoiceCost(choice) {
        if (!choice.cost) return null;
        // 格式化属性消耗显示
        const parts = Object.entries(choice.cost).map(([k, v]) => {
            const attrName = GameEngine.DEFAULT_ATTRIBUTES[k]?.name || k;
            return `${attrName}${v}`;
        });
        return parts.join(' ');
    },

    // ==================== 属性变化动画 ====================

    /**
     * 显示属性变化浮动提示
     */
    showAttrChanges(changes) {
        if (!changes || changes.length === 0) return [];
        
        return changes.map(c => ({
            attr: c.attr,
            attrName: c.attrName,
            icon: c.icon,
            value: c.delta
        }));

        // 3秒后自动消失（由 Alpine.js 的 x-show 控制）
    },

    // ==================== 通知系统 ====================

    /**
     * 显示通知提示
     */
    notification: {
        show: false,
        type: 'info',      // success/warning/error/info
        icon: 'ℹ️',
        text: '',
        timer: null,

        /**
         * 显示通知
         * @param {string} text - 通知文字
         * @param {string} type - 类型
         * @param {string} icon - 图标
         * @param {number} duration - 持续时间(ms)
         */
        showNotif(text, type = 'info', icon = 'ℹ️', duration = 3000) {
            // 清除之前的定时器
            if (this.timer) clearTimeout(this.timer);

            this.show = true;
            this.type = type;
            this.icon = icon;
            this.text = text;

            this.timer = setTimeout(() => {
                this.show = false;
            }, duration);

            return this;
        },

        /** 快捷方法 */
        success(text) { return this.showNotif(text, 'success', '✅'); },
        warning(text) { return this.showNotif(text, 'warning', '⚠️'); },
        error(text) { return this.showNotif(text, 'error', '❌'); },
        info(text) { return this.showNotif(text, 'info', '💡'); }
    },

    // ==================== 场景切换动画 ====================

    /**
     * 场景切换过渡效果
     */
    async transitionScene(callback, duration = 400) {
        const storyArea = document.querySelector('.story-area');
        if (storyArea) {
            storyArea.style.opacity = '0';
            storyArea.style.transform = 'translateY(20px)';
        }

        await this._sleep(duration);

        if (callback) callback();

        if (storyArea) {
            storyArea.style.transition = `all ${duration}ms ease`;
            storyArea.style.opacity = '1';
            storyArea.style.transform = 'translateY(0)';
            
            setTimeout(() => {
                storyArea.style.transition = '';
            }, duration);
        }
    },

    // ==================== 加载状态 ====================

    /**
     * 设置加载状态
     */
    setLoading(isLoading, text = '正在生成内容...') {
        return {
            isLoading: isLoading,
            loadingText: text
        };
    },

    /**
     * 获取随机加载提示语
     */
    randomLoadingText() {
        const texts = [
            '张婷老师正在查房……',
            '产房的电话响了……',
            '晓梅端来了咖啡……',
            '新的产妇正在办理入院……',
            '陈医生翻开了病历本……',
            '胎心监护仪在有节奏地响着……',
            '护士站的灯光闪烁了一下……',
            '你听到了婴儿的啼哭声……',
            'AI正在构思下一个剧情……',
            '正在调用硅基流动 API……'
        ];
        return texts[Math.floor(Math.random() * texts.length)];
    },

    // ==================== 工具方法 ====================

    /**
     * 滚动故事区域到底部
     */
    scrollToStoryBottom() {
        const storyArea = document.querySelector('.story-area');
        if (storyArea) {
            storyArea.scrollTo({
                top: storyArea.scrollHeight,
                behavior: 'smooth'
            });
        }
    },

    /**
     * 延迟工具函数
     */
    _sleep(ms) {
        return new Promise(resolve => setTimeout(resolve, ms));
    },

    /**
     * 格式化天数显示
     */
    formatDay(day) {
        if (day <= 7) return `第 ${day} 天`;
        if (day <= 30) return `第 ${day} 天`;
        if (day <= 180) return `第 ${day} 天`;
        return `毕业日`;
    },

    /**
     * 获取阶段标签信息
     */
    getPhaseInfo(phaseId) {
        const phases = GameEngine.CONFIG.PHASES;
        return phases.find(p => p.id === phaseId) || phases[0];
    },

    /**
     * 确认对话框
     */
    async confirm(title, message) {
        return new Promise((resolve) => {
            resolve(window.confirm(`${title}\n\n${message}`));
        });
    }

};

// 导出为全局变量
window.UIController = UIController;
