/**
 * ============================================
 * 产房日记 - 剧情数据与场景定义 (Story Data)
 * 包含：NPC定义、场景模板、事件库、成就列表
 * ============================================ */

const StoryData = {
    
    // ==================== NPC 定义 ====================
    NPCS: [
        {
            id: 'mentor_zhang',
            name: '张婷老师',
            avatar: '👩‍⚕️',
            role: '带教老师',
            desc: '产科资深助产士，20年经验。外表严厉但内心关怀学生。',
            personality: '专业、严格、偶尔温柔',
            initialRelation: 50,
            initialTrust: 40,
            dialogStyle: 'serious',
            background: '曾经也像你一样手忙脚乱，现在是最让人安心的存在。'
        },
        {
            id: 'colleague_xiaomei',
            name: '晓梅',
            avatar: '👩',
            role: '同届实习生/闺蜜',
            desc: '和你同期实习的好友，互相吐槽、互相支持。',
            personality: '活泼、爱八卦、真诚',
            initialRelation: 60,
            initialTrust: 55,
            dialogStyle: 'warm',
            background: '你们从培训第一天就认识了，她是你在科室里最放松时的倾诉对象。'
        },
        {
            id: 'patient_li',
            name: '李雯（产妇）',
            avatar: '🤰',
            role: '初产妇',
            desc: '25岁，第一次怀孕，紧张又期待。',
            personality: '焦虑、敏感、需要鼓励',
            initialRelation: 45,
            initialTrust: 30,
            dialogStyle: 'normal',
            background: '38周+3，第一胎。全家人的关注让她压力很大。'
        },
        {
            id: 'family_wang',
            name: '王先生（家属）',
            avatar: '👨',
            role: '李雯的丈夫',
            desc: '年轻的新手爸爸，比妻子还紧张，有时候会过度反应。',
            personality: '焦虑、保护欲强、有时冲动',
            initialRelation: 35,
            initialTrust: 20,
            dialogStyle: 'cold',
            background: '爱妻子但不知道该怎么帮忙，容易把焦虑转化为对医护的要求。'
        },
        {
            id: 'doctor_chen',
            name: '陈医生',
            avatar: '👨‍⚕️',
            role: '产科主治医师',
            desc: '科里的技术担当，说话直接但靠谱。',
            personality: '干练、高效、略带毒舌',
            initialRelation: 30,
            initialTrust: 25,
            dialogStyle: 'serious',
            background: '在产科工作12年，见过太多生死，所以看起来总是很淡定。'
        },
        {
            id: 'patient_elderly',
            name: '张阿姨',
            avatar: '👵',
            role: '高龄产妇',
            desc: '42岁二胎妈妈，有妊娠期糖尿病史。',
            personality: '固执、经验主义、内心脆弱',
            initialRelation: 40,
            initialTrust: 35,
            dialogStyle: 'normal',
            background: '生过一胎就觉得自己什么都懂了，但高龄妊娠的风险让她心里也没底。'
        }
    ],

    // ==================== 性格选项 ====================
    TRAITS: [
        { id: 'diligent', icon: '📖', name: '勤奋好学', desc: '+知识 +技能，初始属性更均衡' },
        { id: 'calm', icon: '🧘', name: '沉稳冷静', desc: '+情绪管理 +抗压，不易慌乱' },
        { id: 'warm', icon: '💝', name: '温暖贴心', desc: '+沟通 +情绪，更擅长安抚' },
        { id: 'sharp', icon: '⚡', name: '敏锐果断', desc: '+技能 +抗压，临场反应更快' }
    ],

    // ==================== 初始优势选项 ====================
    BONUSES: [
        { id: 'knowledge', icon: '📚', name: '理论基础扎实', effect: '知识+25' },
        { id: 'skill', icon: '🔧', name: '动手能力强', effect: '技能+25' },
        { id: 'emotion', icon: '🌸', name: '心态平和', effect: '情绪管理+25' },
        { id: 'social', icon: '🤝', name: '善于沟通', effect: '沟通能力+25' }
    ],

    // ==================== 成就列表 ====================
    ACHIEVEMENTS: [
        { id: 'first_delivery', icon: '🎉', name: '初见新生命', desc: '第一次参与接生' },
        { id: 'solo_delivery', icon: '🏆', name: '独立接生', desc: '独立完成一次分娩协助' },
        { id: 'emergency_hero', icon: '🦸', name: '紧急时刻', desc: '成功处理一次突发状况' },
        { id: 'trusted', icon: '🤗', name: '被信任的人', desc: '与某位NPC关系达到80以上' },
        { id: 'bookworm', icon: '📖', name: '学霸模式', desc: '知识属性达到80以上' },
        { id: 'survivor', icon: '💪', name: '钢铁意志', desc: '连续工作10个夜班不崩溃' },
        { id: 'peacemaker', icon: '🕊️', name: '和平使者', desc: '成功化解一次医患矛盾' },
        { id: 'mentor_favorite', icon: '⭐', name: '老师的得意门生', desc: '和张婷老师关系达到90' },
        { id: 'all_rounder', icon: '⭐', name: '全能选手', desc: '所有属性达到60以上' },
        { id: 'night_owl', icon: '🦉', name: '夜班达人', desc: '完成20次夜班值班' }
    ],

    // ==================== 场景模板 ====================
    SCENE_TEMPLATES: {
        
        // === 第一阶段：岗前培训 (Day 1-7) ===
        orientation_start: {
            id: 'orientation_start',
            title: '报到第一天',
            icon: '🏥',
            location: 'office',
            time: '08:00',
            phase: 'orientation',
            type: 'story',
            content: `你站在市妇幼保健院产科的门口，手里紧紧攥着实习通知书。

晨光透过走廊的窗户洒进来，消毒水的气味混合着淡淡的奶粉味飘进鼻腔。

"你就是新来的实习生？"一个清亮的声音打断你的思绪。

你转过身——一位身穿淡蓝色护士服、戴着燕尾帽的女性正看着你。她的目光锐利而专业。

"我是张婷，你的带教老师。"她微微点头，"产科不轻松，做好心理准备了吗？"

你的心脏猛地跳了一下。`,
            choices: [
                { text: '"我已经准备好了！请多多指教！"', attrChange: { communication: 5 }, next: 'orientation_tour' },
                { text: '（紧张地点点头）"是的……我会努力的"', attrChange: { resilience: 3 }, next: 'orientation_tour' },
                { text: '"说实话，有点紧张……但我不会退缩的"', attrChange: { emotion: 5, communication: 5 }, next: 'orientation_tour_trusted' }
            ],
            npcDialogAfterChoice: {
                npcId: 'mentor_zhang',
                moodMap: {
                    0: 'serious',
                    1: 'normal',
                    2: 'warm'
                },
                responses: [
                    "嗯，态度不错。跟我来，先熟悉一下环境。",
                    "紧张是正常的。慢慢来，别给自己太大压力。",
                    "……能说出这句话，说明你有自我认知。这很好。" 
                ]
            }
        },

        orientation_tour: {
            id: 'orientation_tour',
            title: '科室巡览',
            icon: '🚶‍♀️',
            location: 'ward',
            time: '09:00',
            phase: 'orientation',
            type: 'story',
            content: `张婷老师带着你穿过长长的走廊。

左边是病房区——你能看到几位准妈妈或坐或躺在床上，有的在刷手机，有的在和家属聊天。右边是护士站，电话铃声此起彼伏。

"产房在最里面。"张婷的声音不高，但每个字都很清晰，"待产室、分娩室、产后观察室，你要熟记每个区域的位置和功能。"

她在一张病床前停下。

"这是6床的李雯，38周+3，初产妇。今天你来给她做一次基础检查——量血压、听胎心。我看着你做。"`,
            choices: [
                { text: '仔细回忆课本上的操作流程，一步步来', attrChange: { knowledge: 5 }, next: 'first_exam_calm' },
                { text: '先和李雯聊几句，缓解她的紧张', attrChange: { communication: 8 }, next: 'firstexam_chat' },
                { text: '深吸一口气，直接开始操作', attrChange: { skill: 5, resilience: 3 }, next: 'first_exam_direct' }
            ]
        },

        // === 第二阶段：早期实习 (Day 8-30) ===
        early_first_night: {
            id: 'early_first_night',
            title: '第一个夜班',
            icon: '🌙',
            location: 'delivery',
            time: '02:00',
            phase: 'early',
            type: 'event',
            isNight: true,
            content: `凌晨两点，产房的灯光显得格外刺眼。

你已经连续工作了八个小时，眼皮开始打架。晓梅靠在护士站的柜台边打盹，而张婷老师还在写病历。

突然——

"张姐！14床胎心下降到90！"夜班护士的声音划破了寂静。

张婷立刻放下笔："叫陈医生！准备急救车！"她转头看向你，"跟过来，这是实战。"

你的血液瞬间涌上头顶。`,
            choices: [
                { text: '立刻跟着跑过去，同时快速回顾急救步骤', attrChange: { skill: 8, resilience: 5 }, type: 'skill', next: 'emergency_scene' },
                { text: '先帮着推急救车，边走边问情况', attrChange: { communication: 5, skill: 3 }, next: 'emergency_scene' },
                { text: '脑子一片空白，但身体已经动了起来', attrChange: { resilience: -5, emotion: -3 }, next: 'emergency_scene_panic' }
            ]
        },

        early_conflict: {
            id: 'early_conflict',
            title: '家属冲突',
            icon: '⚡',
            location: 'ward',
            time: '15:00',
            phase: 'early',
            type: 'event',
            content: `"你们到底行不行啊！我老婆都疼了十几个小时了！"

王先生的声音在整个走廊回响。李雯正在经历漫长的第一产程，宫缩疼痛让她的忍耐力到达极限。

周围的病人和家属都在往这边看。

张婷正在处理另一个急诊，晓梅被吓得不知所措。你是离得最近的人。`,
            choices: [
                { text: ' calmly explain the situation and timeline to him professionally', attrChange: { communication: 10, resilience: 5 }, type: 'social', next: 'conflict_resolved' },
                { text: '先去查看李雯的情况，让他稍等', attrChange: { skill: 5, emotion: 3 }, next: 'conflict_check_patient' },
                { text: '请他降低音量，以免影响其他患者', attrChange: { communication: 2, resilience: -3 }, next: 'conflict_tense' }
            ]
        },

        // === 第三阶段：中期成长 (Day 31-90) ===
        middle_independent: {
            id: 'middle_independent',
            title: '第一次独立值班',
            icon: '🎯',
            location: 'delivery',
            time: '20:00',
            phase: 'middle',
            type: 'milestone',
            content: `"今天晚上你一个人负责待产区。"

张婷把排班表递给你时，语气平静得像在说"今晚吃饺子"。但你听出了其中的分量。

三个月的实习，无数次练习，无数次的纠正——终于到了这一天。

"遇到不确定的情况随时叫我。"她顿了顿，"但我相信你没问题。"

你接过排班表，感觉到纸张微凉的触感。`,
            choices: [
                { text: '"放心吧老师，我不会让您失望的"', attrChange: { confidence: 5, resilience: 5 }, next: 'independent_shift_start' },
                { text: '心里没底但还是点了点头', attrChange: { emotion: 3 }, next: 'independent_shift_nervous' },
                { text: '默默把所有可能用到的设备位置又过了一遍', attrChange: { knowledge: 5, skill: 3 }, next: 'independent_shift_prepared' }
            ]
        },

        // === 第四阶段：独立值班 (Day 91-150) ===
        late_complication: {
            id: 'late_complication',
            title: '产后大出血',
            icon: '🚨',
            location: 'delivery',
            time: '03:30',
            phase: 'late',
            type: 'crisis',
            content: `胎儿娩出后的喜悦只持续了几秒钟。

"出血量不对劲。"你的直觉在尖叫。胎盘娩出后，鲜红的血液没有停止的意思——浸透了产垫，滴到了地上。

你在心中默数：1分钟内约400ml。警戒值。

张婷今晚不在。陈医生在隔壁手术室。这个产房里，只有你和一名助产士。

产妇的脸色开始发白……`,
            choices: [
                { text: '立即启动产后出血急救流程：按摩子宫+呼叫支援+建立静脉通道', attrChange: { skill: 15, resilience: 10 }, type: 'risky', requiresAttr: { skill: 60 }, next: 'hemorrhage_handled' },
                { text: '先按摩子宫止血，同时让同事去叫医生', attrChange: { skill: 8, resilience: 5 }, next: 'hemorrhage_wait' },
                { text: '大脑一片空白，但手已经在按呼叫铃', attrChange: { emotion: -10, resilience: -5 }, next: 'hemorrhage_freeze' }
            ]
        },

        late_ethical_dilemma:伦理困境: {
            id: 'late_ethical_dilemma',
            title: '两难的抉择',
            icon: '⚖️',
            location: 'office',
            time: '10:00',
            phase: 'late',
            type: 'choice',
            content: `张阿姨坚决要求剖宫产。

"我都生过一个了，我知道自己不行！"

但各项指标显示她和胎儿都可以试产。陈医生的意见是继续观察，给自然分娩一个机会。

张阿姨的家人也在施压——他们倾向于听老人的。

而你注意到，张阿姨的眼神里除了固执，还有恐惧。42岁的高龄，妊娠期糖尿病史，她对未知的恐惧远超她说出来的部分。

陈医生让你去和她谈谈。`,
            choices: [
                { text: '尊重她的选择，支持剖宫产——患者自主权最重要', attrChange: { emotion: 5, communication: 5 }, type: 'social', next: 'ethical_respect' },
                { text: '详细解释试产的好处和风险，帮她做出知情决定', attrChange: { knowledge: 8, communication: 8 }, type: 'skill', next: 'ethical_inform' },
                { text: '试着了解她真正的恐惧来源', attrChange: { communication: 10, emotion: 5 }, type: 'rare', next: 'ethical_deep' }
            ]
        },

        // === 第五阶段：毕业考核 (Day 151-180) ===
        final_exam: {
            id: 'final_exam',
            title: '最终考核',
            icon: '📝',
            location: 'delivery',
            time: '09:00',
            phase: 'final',
            type: 'finale',
            content: `180天。

你站在熟悉的产房里，周围是熟悉的设备、熟悉的气味、熟悉的一切。

考核组的三位考官坐在角落。张婷老师坐在中间，表情看不出喜怒。

"今天的考核病例是一位足月初产妇，第一产程进展顺利。"主考官翻开文件夹，"请你完成第二产程的管理和胎儿娩出。"

你深吸一口气。

这不是演习。但某种程度上，你已经在脑海里演练过无数次了。`,
            choices: [
                { text: '按标准流程一步步来，稳扎稳打', requiresAttr: { skill: 70 }, next: 'final_perfect' },
                { text: '保持冷静，随机应变', requiresAttr: { resilience: 65 }, next: 'final_good' },
                { text: '相信自己的判断，即使不完全按教科书来', requiresAttr: { knowledge: 75 }, next: 'final_creative' }
            ]
        }

    },

    // ==================== AI 动态生成事件池 ====================
    // 这些事件由 AI 根据当前状态动态生成内容
    EVENT_POOLS: {

        // 普通事件（日常工作中可能遇到的）
        daily_events: [
            { template: 'routine_checkup', weight: 10, locations: ['ward'], phases: ['early', 'middle', 'late'] },
            { template: 'unexpected_call', weight: 7, locations: ['rest'], phases: ['middle', 'late'] },
            { template: 'difficult_patient', weight: 8, locations: ['ward', 'delivery'], phases: ['early', 'middle'] },
            { template: 'colleague_help', weight: 9, locations: ['office', 'rest'], phases: ['all'] },
            { template: 'learning_moment', weight: 6, locations: ['office'], phases: ['orientation', 'early', 'middle'] },
            { template: 'small_victory', weight: 7, locations: ['delivery'], phases: ['middle', 'late'] },
            { template: 'mistake_happened', weight: 4, locations: ['ward', 'delivery'], phases: ['early', 'middle'] },
            { template: 'tiredness', weight: 5, locations: ['all'], phases: ['all'], isNight: true }
        ],

        // 特殊事件（剧情关键节点）
        special_events: [
            { template: 'first_delivery', trigger: { day: [15, 30], flag: null }, unique: true },
            { template: 'gdm_education', trigger: { day: [20, 50], flag: null } },
            { template: 'cord_prolapse', trigger: { day: [60, 120], flag: null }, unique: true },
            { template: 'preterm_labor', trigger: { day: [40, 100], flag: null } },
            { template: 'shoulder_dystocia', trigger: { day: [80, 150], flag: null }, unique: true },
            { template: 'family_emergency', trigger: { day: [30, 150], flag: null } },
            { template: 'mentor_conversation', trigger: { day: [30, 60, 90, 120, 150] } }
        ]

    },

    // ==================== 随机名字池（用于AI动态生成角色）====================
    NAME_POOLS: {
        surnames: ['王', '李', '张', '刘', '陈', '杨', '黄', '赵', '周', '吴', 
                   '徐', '孙', '马', '胡', '朱', '郭', '何', '林', '罗', '高'],
        femaleNames: ['芳', '娜', '敏', '静', '丽', '娟', '艳', '霞', '秀', '珍',
                      '玲', '欣', '怡', '佳', '雪', '琳', '婷', '洁', '颖', '薇'],
        maleNames: ['伟', '强', '磊', '军', '勇', '杰', '涛', '明', '超', '华',
                   '刚', '辉', '鹏', '斌', '波', '宇', '浩', '凯', '健', '俊']
    },

    /**
     * 生成随机中文姓名
     */
    randomName(gender = 'female') {
        const surname = this.NAME_POOLS.surnames[Math.floor(Math.random() * this.NAME_POOLS.surnames.length)];
        const names = gender === 'female' ? this.NAME_POOLS.femaleNames : this.NAME_POOLS.maleNames;
        const name1 = names[Math.floor(Math.random() * names.length)];
        const name2 = Math.random() > 0.5 ? names[Math.floor(Math.random() * names.length)] : '';
        return surname + name1 + name2;
    },

    /**
     * 获取指定阶段的默认场景
     */
    getPhaseDefaultScene(phase) {
        const sceneMap = {
            orientation: this.SCENE_TEMPLATES.orientation_start,
            early: this.SCENE_TEMPLATES.early_first_night,
            middle: this.SCENE_TEMPLATES.middle_independent,
            late: this.SCENE_TEMPLATES.late_complication,
            final: this.SCENE_TEMPLATES.final_exam
        };
        return sceneMap[phase] || this.SCENE_TEMPLATES.orientation_start;
    },

    /**
     * 根据当前位置和阶段获取可用的事件模板
     */
    getAvailableEvents(location, phase) {
        return this.EVENT_POOLS.daily_events.filter(e => {
            const locMatch = e.locations.includes('all') || e.locations.includes(location);
            const phaseMatch = e.phases.includes('all') || e.phases.includes(phase);
            return locMatch && phaseMatch;
        });
    }

};

// 导出为全局变量
window.StoryData = StoryData;
