let cellW = 30; let cellH = 26;   // 金铲铲棋盘格更大(48px),进入铲铲时会改成实际格子尺寸
const BOARD_ROWS = 28;
const BOARD_COLS = 24;

// 卡牌数据
const CORDELIUS_SHADOW_TAG = true;
const cardLibrary = [
    {
        id: 'normal_person',
        name: '非常普通的人',
        attack: 1,
        hp: 1,
        moveRange: 3,
        attackRange: 1,
        cost: 1,
        artwork: 'black-dot',
        description: "他真的非常普通。"
    },
    {
        id: 'cavalry',
        name: '骑兵',
        attack: 1,
        hp: 3,
        armor: 1,
        moveRange: 8,
        attackRange: 2,
        cost: 2,
        artwork: 'cavalry',
        description: "冲锋起来伤害高。",
        chargeMove: 5,
        chargeDamage: 3
    },
    {
        id: 'musketeer',
        name: '火枪手',
        attack: 2,
        hp: 2,
        moveRange: 3,
        attackRange: 5,
        cost: 2,
        artwork: 'musketeer',
        description: "一个白板射手。"
    },
    {
        id: 'heavy_knight',
        name: '重甲骑士',
        attack: 2,
        hp: 2,
        armor: 3,
        moveRange: 3,
        attackRange: 1,
        cost: 3,
        artwork: 'heavy-knight',
        description: "他很笨重,但是装甲很厚。"
    },
    {
        id: 'asala_soldier',
        name: '阿萨拉士兵',
        attack: 1,
        hp: 2,
        moveRange: 3,
        attackRange: 4,
        cost: 2,
        artwork: 'asala',
        description: "你丫完了,我说的!一个大飞踹给你李宁踹开线了,再一枪爆头。",
        meleeAttack: 5,
        meleeRange: 1,
        meleeDiagonal: true,
        armorPen: 1,
        rangedCrit: true
    },
    {
        id: 'saeed',
        name: '赛伊德',
        attack: 3,
        hp: 5,
        armor: 1,
        moveRange: 5,
        attackRange: 5,
        cost: 8,
        artwork: 'saeed',
        description: "你掉进陷阱了!拥有百分之50的暴击率,每回合受到第一次攻击时闪避该攻击,闪避每回合只有一次,当其受到伤害后,发射火焰弩反击敌人并留下燃烧弹。",
        hero: true,
        heroDeployText: '你掉进陷阱了!',
        heroDeployColor: '#e74c3c',
        heroDeployDuration: 2000,
        meleeAttack: 5,
        meleeRange: 1,
        meleeDiagonal: true,
        dodge: true,
        critChance: 0.5,
        counterAttack: 2,
        counterBurn: true
    },
    {
        id: 'warden_gherros',
        name: '典狱长·格赫罗斯',
        attack: 5,
        hp: 7,
        armor: 2,
        armorPen: 1,
        moveRange: 5,
        attackRange: 5,
        cost: 12,
        artwork: 'warden',
        description: "自带亲卫队(攻2 血5 护甲1 移3 攻距4),自身降到半血以下暴击率由百分之50提升至百分之100。",
        hero: true,
        heroDeployText: '立即肃清,一个都不能放过!',
        halfHpText: '典狱长实力受损!',
        heroDeployColor: '#e74c3c',
        critChance: 0.5,
        summon: true
    },
    {
        id: 'raven',
        name: '渡鸦',
        attack: 3,
        hp: 7,
        armor: 1,
        moveRange: 4,
        attackRange: 4,
        cost: 13,
        artwork: 'raven',
        description: "近距离可处决敌人,亲卫队(攻5 血4 穿甲1 移4 攻距2 护甲1),半血以下释放烟雾弹,略微阻挡对方视野。",
        hero: true,
        heroDeployText: '欢迎来到阿萨拉,欢迎来到游乐园!',
        halfHpText: '狩猎开始了!',
        critChance: 0.5,
        executionRange: 2,
        halfHpSmoke: 5,
        summon: true,
        summonGuardType: 'raven_guard'
    },
    {
        id: 'light_tank',
        name: '轻型坦克',
        attack: 2,
        hp: 4,
        armor: 1,
        moveRange: 5,
        attackRange: 5,
        cost: 4,
        artwork: 'light-tank',
        description: "很普通的坦克,有溅射伤害。",
        splashRadius: 1
    },
    {
        id: 'ice_sprite',
        name: '冰雪精灵',
        attack: 1,
        hp: 1,
        moveRange: 11,
        attackRange: 2,
        cost: 1,
        artwork: 'ice-sprite',
        description: "可爱的精灵,一般搭配着速猪食用。",
        oneShot: true,
        freeze: true
    },
    {
        id: 'madara',
        name: '宇智波斑·神驹佑将',
        attack: 2,
        hp: 8,
        armor: 1,
        moveRange: 6,
        attackRange: 3,
        cost: 14,
        critChance: 0.25,
    artwork: 'madara',
        description: "普通攻击3格内单体2伤。双击显示技能栏(可手动释放):一技能·破军(选方向,3格内3伤)/乱舞(本回合先普攻则变为乱舞:5×5内3次2伤,随后可选4格内敌人跃击火柱3伤);二技能·绝空(跳起变空中单位可自由移动;二段可选3格内敌人落下践踏3×3造成2伤);三技能·天下无双(需4能量,开启先炸气对5×5内敌人造成2伤)。5/6能量无双结束后自动奥义陨石。",
        hero: true,
        heroDeployText: '吾不可阻挡!',
        heroDeployColor: '#e74c3c',
        heroDeployDuration: 2000,
        madaraBurn: 1,
        madaraEnergy: 0,
        madaraMaxEnergy: 6,
        musouAttacks: 0,
        musouMove: 10,
        inMusou: false,
        musouAttacksMax: 8
    },
    {
        id: 'kai',
        rarity: 'purple',
        name: '铠',
        attack: 3,
        hp: 8,
        armor: 1,
        moveRange: 6,
        attackRange: 1,
        cost: 11,
        artwork: 'kai',
        description: "一万暴击!每回合攻击两次,第二次是用来回血的飞镖,可弹射。双击使用大招,获得护甲,生命值,攻击力的加成。",
        critChance: 0.5,
        kaiAttacks: 0,
        kaiShurikenRange: 4,
        kaiShurikenBounce: 3,
        kaiShurikenMax: 3,
        kaiUltUsed: false,
        kaiUltCooldown: 0,
        kaiUltActive: false,
        kaiUltDuration: 0,
        kaiUltAttack: 1,
        kaiUltArmor: 2,
        kaiUltHp: 2
    },
    {
        id: 'cattail',
        rarity: 'green',
        name: '猫尾草',
        attack: 1,
        hp: 3,
        moveRange: 0,
        attackRange: 99,
        cost: 4,
        artwork: 'cattail',
        description: "普通的猫,但是全屏攻击,真实伤害!",
        armorPen: 99
    },
    {
        id: 'electric_pea',
        rarity: 'gold',
        name: '超级电能豌豆·5阶',
        attack: 4,
        hp: 5,
        moveRange: 0,
        attackRange: 99,
        cost: 8,
        artwork: 'electric-pea',
        description: "至尊平a,闪电连锁!",
        lineAttack: true,
        chainRange: 5,
        chainDamage: 2,
        electricHit: []
    },
    {
        id: 'energy_collector',
        rarity: 'blue',
        name: '能量收集器',
        attack: 0,
        hp: 3,
        moveRange: 0,
        attackRange: 0,
        cost: 2,
        artwork: 'energy-collector',
        description: "作用一目了然。",
        building: true,
        energyBoost: 1
    },
    {
        id: 'yangjian',
        rarity: 'gold',
        name: '杨戬',
        attack: 3,
        hp: 6,
        armor: 1,
        armorPen: 1,
        moveRange: 6,
        attackRange: 2,
        cost: 10,
        artwork: 'yangjian',
        hero: true,
        yangjian: true,
        description: '金卡。普攻3伤/穿甲1/攻距2。双击技能栏:逆转乾坤(6格内选敌,哮天犬2伤并咬住;未死可点击该敌冲撞3伤,击杀则刷新冷却)、虚妄破灭(前方4×2横扫3伤,命中后可额外普攻一次并附带2真伤)、根源之目(前方6格金色激光2伤并回血,可连放三段,第三段三道激光)。命中积攒韧性,满后进入法天象地:霸体2回合、+4临时血、+2攻、+1攻距、技能伤害+2。'
    },
    {
        id: 'revive_carrot',
        rarity: 'blue',
        name: '复活萝卜',
        attack: 0,
        hp: 0,
        moveRange: 0,
        attackRange: 0,
        cost: 0,
        artwork: 'revive_carrot',
        spell: true,
        reviveCarrot: true,
        description: '法术·复活:打开已阵亡单位栏,选择一名友军,在其死亡位置复活(位置被占则就近)。花费等于被复活卡牌的花费,卡包中显示为?。'
    },
    {
        id: 'taiyi',
        rarity: 'green',
        name: '太乙真人',
        attack: 1,
        hp: 8,
        armor: 1,
        moveRange: 7,
        attackRange: 1,
        cost: 15,
        artwork: 'taiyi',
        hero: true,
        taiyi: true,
        description: '绿卡。普攻1伤、攻距1(含斜向)。双击技能栏:意外事故(蓄力炸弹,再点引爆;以自身为中心5×5,5伤并眩晕;跨过敌方回合再引爆则8伤)、第三只手(7格内敌人2伤并把自己拉到其面前)、大变活人(保护自己和7×7内队友到敌方回合结束,期间死亡立即原地复活;队友半血、自己满血,最多复活3名队友)。'
    },
    {
        id: 'skeleton_giant',
        rarity: 'purple',
        name: '骷髅巨人',
        attack: 3,
        hp: 9,
        armor: 0,
        moveRange: 4,
        attackRange: 2,
        cost: 7,
        artwork: 'skeleton_giant',
        skeletonGiant: true,
        description: '死亡时在原地留下炸弹(💣),于当前回合结束时爆炸:5×5范围6伤,并把范围内敌人连锁击退1格。'
    },
    {
        id: 'grand_wizard',
        rarity: 'rainbow',
        rainbow: true,
        name: '重生大巫师',
        attack: 4,
        hp: 10,
        armor: 1,
        armorPen: 1,
        moveRange: 3,
        attackRange: 6,
        cost: 25,
        artwork: 'grand_wizard',
        grandWizard: true,
        description: '彩卡。登场时复活本局所有已阵亡的己方单位(满血,原地复活,位置被占则就近),复活前先爆出紫黑色光晕。部署后冷却6个己方回合。'
    },
    {
        id: 'clover',
        rarity: 'gold',
        name: '三叶草',
        attack: 0,
        hp: 1,
        moveRange: 0,
        attackRange: 0,
        cost: 16,
        artwork: 'clover',
        hero: true,
        clover: true,
        oneShot: true,
        description: '一次性单位。部署后吹走所有敌方空中单位:朝对方大本营方向飞行2秒,飞出棋盘即秒杀,随后三叶草消失。'
    },
    {
        id: 'winter_squash',
        rarity: 'green',
        name: '冬窝瓜',
        attack: 2,
        hp: 6,
        armor: 0,
        moveRange: 3,
        attackRange: 2,
        cost: 5,
        artwork: 'winter_squash',
        winterSquash: true,
        description: '被动:每当有敌方单位被冰冻,立即射出蓝色子弹,对其造成 4 点伤害。'
    },
    {
        id: 'chain_bond',
        rarity: 'green',
        name: '铁索连环',
        attack: 0,
        hp: 0,
        moveRange: 0,
        attackRange: 0,
        cost: 3,
        artwork: 'chain_bond',
        spell: true,
        chainBond: true,
        description: '法术·铁索连环:先后选择两个单位(敌我均可)。一方受伤时另一方承受相同伤害并附带同样的攻击效果;已被连环的单位可再次被选,从而连成多个目标。铁索持续一个己方回合与一个敌方回合。'
    },
    {
        id: 'jade_break',
        rarity: 'green',
        name: '玉碎',
        attack: 0,
        hp: 0,
        moveRange: 0,
        attackRange: 0,
        cost: 2,
        artwork: 'jade_break',
        spell: true,
        jadeBreak: true,
        description: '法术·玉碎:选一名友军,攻击+4、穿甲+1、生命+4、移动+3,但己方回合结束时该单位阵亡。'
    },
    {
        id: 'gabriel',
        rarity: 'gold',
        name: '加布里埃尔·默里尔',
        attack: 3,
        hp: 6,
        armor: 1,
        armorPen: 1,
        moveRange: 5,
        attackRange: 6,
        cost: 11,
        artwork: 'gabriel',
        hero: true,
        gabriel: true,
        description: '金卡。双击技能栏:温感追踪震慑弹(6格内敌人1伤并致盲,敌方回合无法选择攻击/技能目标)、杜瓦冷罐(7格内任意格,5×5液氮领域持续到敌方回合结束,每回合结束冰冻范围内敌人)、连发冷凝榴弹(8格内任意格,3×3冰冻,每回合6发)。'
    },
    {
        id: 'edo_tensei',
        rarity: 'blue',
        name: '秽土转生',
        attack: 0,
        hp: 0,
        moveRange: 0,
        attackRange: 0,
        cost: 5,
        artwork: 'edo_tensei',
        spell: true,
        edo: true,
        description: '法术·秽土转生:选一名友军。该友军若在下一个敌方回合阵亡,立即原地复活并回满能量条。'
    },
    {
        id: 'miner',
        rarity: 'purple',
        name: '掘地矿工',
        attack: 2,
        hp: 3,
        moveRange: 4,
        attackRange: 1,
        cost: 3,
        artwork: 'miner',
        description: "削弱矿工。",
        miner: true
    },
    {
        id: 'reynolds',
        name: '孤胆游侠·雷诺',
        attack: 2,
        hp: 3,
        armorPen: 1,
        moveRange: 5,
        attackRange: 4,
        cost: 17,
        artwork: 'reynolds',
        description: "登场让所有敌人都消失哦。",
        deployEffect: true,
        hero: true,
        heroDeployText: '你想跟我拼枪?那你可要小心了!',
        heroDeployColor: '#f1c40f',
        heroDeployDuration: 2500
    },
    {
        id: 'lightning_dragon',
        name: '雷电飞龙',
        attack: 5,
        hp: 7,
        moveRange: 4,
        attackRange: 4,
        cost: 8,
        artwork: 'lightning-dragon',
        description: "千万不要无脑一字划。",
        flying: true,
        chainAttack: true,
        chainMax: 5,
        chainDist: 3
    },
    {
        id: 'pain_tendo',
        name: '佩恩·天道',
        attack: 2,
        hp: 6,
        moveRange: 5,
        attackRange: 2,
        cost: 10,
        critChance: 0.3,
    artwork: 'pain',
        description: "普通攻击2伤/2格。双击显示技能栏,可自选释放万象天引/神罗天征(每回合各一次)或地爆天星(需4能量)",
        hero: true,
        heroDeployText: '让世界感受痛苦!',
        heroDeployColor: '#e74c3c',
        heroDeployDuration: 2000,
        abilityPhase: 0,
        abilityTimer: 0,
        shinraRange: 4,
        shinraDamage: 2,
        banshoRange: 2,
        banshoDamage: 1,
        painEnergy: 0,
        painMaxEnergy: 4
    },
    {
        id: 'big_pekka',
        rarity: 'purple',
        name: '觉醒大皮卡',
        attack: 6,
        hp: 8,
        moveRange: 3,
        attackRange: 2,
        cost: 7,
        artwork: 'pekka',
        description: '觉醒的大皮卡!击杀敌人时回复3点生命,可超出上限,最多超过上限6点。',
        pekkaHeal: true
    },
    {
        id: 'asala_flamer',
        name: '阿萨拉喷火兵',
        attack: 2,
        hp: 3,
        armor: 1,
        moveRange: 4,
        attackRange: 4,
        cost: 4,
        artwork: 'asala-flamer',
        description: '我要把你烧焦!',
        fireAttack: true,
        burnDamage: 2
    },
    {
        id: 'snow_monster',
        name: '大雪怪',
        attack: 4,
        hp: 9,
        moveRange: 3,
        attackRange: 2,
        cost: 8,
        artwork: 'snow-monster',
        description: '每受1伤召唤1个冰雪精灵',
        snowMonster: true
    },
    {
        id: 'gale',
        rarity: 'purple',
        name: '克莱尔·安·拜尔斯',
        attack: 3,
        hp: 6,
        armor: 2,
        armorPen: 2,
        moveRange: 6,
        attackRange: 6,
        cost: 8,
        artwork: 'gale',
        description: '疯狗来了!',
        critChance: 0.3,
        dodge: true,
        counterAttack: 3,
        galeAnchor: null,
        galeSkillActive: false,
        galeSkillCD: 0, _isGale: true
    },
    {
        id: 'factory_manager',
        name: '厂长',
        attack: 0,
        hp: 6,
        moveRange: 4,
        attackRange: 2,
        cost: 11,
        artwork: 'factory-manager',
        description: '就像第五人格里一样,厂长来到了这个地方依旧可以两下平a将对方打倒',
        percentAttack: 0.5,
        charcoalCount: 0,
        charcoalMax: 2
    },
    {
        id: 'demulan',
        name: '德穆兰',
        attack: 7,
        hp: 6,
        armor: 1,
        armorPen: 99,
        moveRange: 2,
        attackRange: 99,
        cost: 11,
        artwork: 'demulan',
        description: '老太来了!全图狙神',
        tankSpawn: true,
        hero: true,
        heroDeployText: '天空属于哈夫克!',
        heroDeployColor: '#1a1a1a',
        heroDeployDuration: 2000
    },
    {
        id: 'leisi',
        name: '雷斯',
        attack: 3,
        hp: 7,
        armor: 0,
        armorPen: 1,
        meleeAttack: 7,
        meleeRange: 1,
        moveRange: 4,
        attackRange: 4,
        cost: 10,
        artwork: 'leisi',
        description: '小心他的雷霆肘击!',
        hero: true,
        heroDeployText: '我要把你崩飞!',
        heroDeployColor: '#e74c3c',
        heroDeployDuration: 2000,
        leisiSpawn: true
    },
    {
        id: 'cop_car',
        name: '条子',
        attack: 0,
        hp: 4,
        armor: 1,
        moveRange: 10,
        attackRange: 0,
        cost: 9,
        artwork: 'cop-car',
        description: '白捷达 黑普桑 条子来了!',
        copSpawn: true
    },
    {
        id: 'dragon_baby',
        name: '觉醒飞龙宝宝',
        attack: 2,
        hp: 7,
        moveRange: 8,
        attackRange: 3,
        cost: 8,
        artwork: 'dragon-baby',
        description: '飞龙宝宝来这里吃它的烤肉大餐了!它可以产生给友军加移动距离,给敌军减移动距离的风阵',
        flying: true,
        splashRadius: 1,
        windForm: true
    },
    {
        id: 'erin',
        name: '艾琳',
        attack: 3,
        hp: 7,
        armorPen: 1,
        moveRange: 6,
        attackRange: 5,
        cost: 10,
        artwork: 'erin',
        description: '双发连击:黄弹4伤+黄圈,普攻后撤;命中计数6开技能(3伤×6);保命装免疫致命伤+3血护盾',
        erin: true
    },
    {
        id: 'blowdart_goblin',
        rarity: 'blue',
        name: '觉醒吹箭哥布林',
        attack: 1,
        hp: 2,
        armorPen: 2,
        moveRange: 5,
        attackRange: 5,
        cost: 3,
        artwork: 'blowdart',
        description: '吹箭带毒!连续命中3次毒伤提升为2,5次提升为5!',
        blowdart: true
    },
    {
        id: 'training_dummy',
        name: '训练木偶',
        attack: 0,
        hp: 100,
        moveRange: 0,
        attackRange: 0,
        cost: 0,
        artwork: 'dummy',
        description: '训练木偶,不会移动不会攻击,只能挨打。',
        dummy: true,
        trainingOnly: true
    },
    {
        id: 'hashirama',
        name: '千手柱间·秽土转生',
        attack: 2,
        hp: 8,
        armor: 1,
        moveRange: 4,
        attackRange: 2,
        cost: 15,
        artwork: 'hashirama',
        description: '普通攻击2伤、攻击距2。双击技能栏:木遁·木人之术(前方5×5蓝光柱3伤;能量≥4时自动升级洰龙击)、木遁·树界降临(5格内选敌,3伤并镇压至敌方回合结束;能量≥4时升级花树界降临,3×3花粉毒3回合+减速)、火之意志(黑点击穿+佛手镇压)。',
        hashirama: true,
        hashiMaxEnergy: 6,
        critChance: 0.5,
        hero: true,
        heroDeployText: '没受伤吧?',
        heroDeployColor: '#000000',
        heroDeployDuration: 2000
    },
    {
        id: 'haiyue',
        rarity: 'gold',
        name: '海月',
        attack: 1,
        hp: 6,
        armor: 1,
        moveRange: 4,
        attackRange: 4,
        cost: 13,
        artwork: 'haiyue',
        hero: true,
        haiyue: true,
        description: '普攻1伤、攻击距4。保命装:受到致命伤害时免疫该次伤害并获得3点护盾(一次)。双击技能栏:瞬华(前方3×7月牙水波穿透,3伤,可存3次每回合+1)、流光(选3个目标,每颗1真伤并+2护盾)、幻海映月(5格内敌人,1.5秒后展开直径10格水月幻境,持续4个回合)。技能一/二命中叠加月印,印记敌人再受击额外2真伤。'
    },
    {
        id: 'skull_army',
        name: '觉醒骷髅海',
        attack: 1,
        hp: 1,
        moveRange: 9,
        attackRange: 1,
        cost: 9,
        artwork: 'skull-army',
        description: '15个骷髅的军团!大哥护盾挡一次攻击,骷髅死亡变阴兵,大哥亡则阴兵尽灭。',
        skullArmy: true
    },
    {
        id: 'wither',
        rarity: 'purple',
        name: '凋零',
        attack: 3,
        hp: 11,
        armor: 0,
        moveRange: 5,
        attackRange: 4,
        cost: 12,
        artwork: 'wither',
        flying: true,
        splashRadius: 1,
        wither: true,
        description: '空中单位,攻击溅射3×3。命中附加凋零毒(黑色,每回合1伤,不可叠加)。半血后双击进入冲撞模式:12格内选中敌人冲撞造成6伤(冲撞后仍可普攻)。'
    },
    {
        id: 'tesla',
        rarity: 'blue',
        name: '觉醒特斯拉电磁塔',
        attack: 3,
        hp: 5,
        armor: 0,
        moveRange: 0,
        attackRange: 5,
        cost: 5,
        artwork: 'tesla',
        building: true,
        tesla: true,
        description: '建筑。攻击范围内没有敌人时缩进地底(图标半透明,敌人无法以它为攻击目标)。从地底现形时释放5×5紫色电圈:触碰的敌人受3伤。'
    },
    {
        id: 'black_zetsu',
        name: '黑绝',
        attack: 2,
        hp: 7,
        armor: 0,
        moveRange: 10,
        attackRange: 2,
        cost: 12,
        artwork: 'black_zetsu',
        hero: true,
        heroDeployText: '嘿嘿嘿嘿',
        heroDeployColor: '#000000',
        heroDeployDuration: 2000,
        blackZetsu: true,
        description: '部署到棋盘上后,移动到队友附近(2格内),点击黑绝可攻击或点击队友附身:队友获得暴击+20%、攻击+1、生命+2、移动+3。队友一回合移动超5格黑绝显现并承受伤害;队友死亡黑绝回归本体。双击本体跳向6格内敌人爆炸3伤。'
    },
    {
        id: 'golem',
        name: '戈仑石人',
        attack: 2,
        hp: 12,
        armor: 0,
        moveRange: 3,
        attackRange: 2,
        cost: 6,
        artwork: 'golem',
        golem: true,
        description: '死亡后分裂成两个小石头人(一左一右)。'
    },
    {
        id: 'elite_ice',
        name: '精英冰人',
        attack: 1,
        hp: 6,
        armor: 0,
        moveRange: 3,
        attackRange: 2,
        cost: 4,
        artwork: 'elite_ice',
        hero: true,
        heroDeployText: '',
        heroDeployColor: '#000000',
        heroDeployDuration: 1500,
        eliteIce: true,
        description: '金卡。双击制造5×5冰场(随自身移动,持续到敌方回合结束):接触冰场的敌人被冰冻,下一个敌方回合不能行动。被施加灼烧立即解冻。'
    },
    {
        id: 'mirror',
        rarity: 'blue',
        name: '镜',
        attack: 3,
        hp: 4,
        armor: 1,
        moveRange: 7,
        attackRange: 2,
        cost: 9,
        artwork: 'mirror',
        critChance: 0.6,
        mirror: true,
        description: '60%暴击。攻击后以敌人为对称点召唤半透明分身(本体与分身可再同时攻击一次)。双击分身互换位置。双击本体选中4格内敌人开启镜面法阵:冲撞2伤+定身,创造圆形法阵(菱形镜片),点击敌人换位(经过敌人2伤穿甲1+镜片1真伤),每次换位回1血(上限+1)。冷却2回合。'
    },
    {
        id: 'super_knight',
        rarity: 'purple',
        name: '觉醒超级骑士',
        attack: 3,
        hp: 10,
        armor: 0,
        moveRange: 4,
        attackRange: 2,
        cost: 9,
        artwork: 'super_knight',
        superKnight: true,
        description: '部署时对3×3范围敌人造成4伤并击退1格(霸体免疫)。攻击为范围攻击(目标+左右+后方4格),目标被击退4格。敌人距离3-5格时跃击:跳砸4伤,前方2×3敌人击退1格(霸体免疫)。每回合可攻击两次。'
    },
    {
        id: 'heal_fairy',
        name: '治疗精灵',
        attack: 0,
        hp: 1,
        moveRange: 10,
        attackRange: 2,
        cost: 2,
        artwork: 'heal_fairy',
        oneShot: true,
        healFairy: true,
        description: '一次性卡牌。选择队友或敌人跳向目标:以目标为中心3×3内友方恢复2生命、敌方受到1伤害,随后奶豆消失。'
    },
    {
        id: 'cannon',
        name: '加农炮',
        attack: 2,
        hp: 4,
        armor: 0,
        moveRange: 0,
        attackRange: 5,
        cost: 3,
        artwork: 'cannon',
        building: true,
        cannon: true,
        description: '建筑,不可移动。免疫所有击退击飞(冰冻仍可生效)。'
    },
    {
        id: 'doom_shroom',
        name: '毁灭菇',
        attack: 0,
        hp: 3,
        armor: 0,
        moveRange: 0,
        attackRange: 0,
        cost: 9,
        artwork: 'doom_shroom',
        doomShroom: true,
        description: '一次性·不可移动。己方回合双击引爆:以自身为中心9×9爆炸(7伤)后死亡,留下持续4回合的弹坑(仅掘地矿工可部署)。敌方回合被攻击致死也会爆炸。'
    },
    {
        id: 'small_shroom',
        rarity: 'green',
        name: '小喷菇',
        attack: 1,
        hp: 1,
        armor: 0,
        armorPen: 999,
        moveRange: 0,
        attackRange: 3,
        cost: 0,
        artwork: 'small_shroom',
        smallShroom: true,
        description: '不可移动,攻击距离3。穿甲无限(真实伤害)。每回合最多部署1个。'
    },
    {
        id: 'patroller',
        name: '巡视者',
        attack: 0,
        hp: 1,
        armor: 0,
        moveRange: 10,
        attackRange: 2,
        cost: 3,
        artwork: 'patroller',
        patroller: true,
        description: '功能性卡牌。选择攻击范围内一个敌人咬住:持续3回合无法移动,3回合后巡视者自动消失。'
    },
    {
        id: 'royal_guard',
        name: '觉醒皇家卫队',
        attack: 2,
        hp: 4,
        armor: 0,
        moveRange: 5,
        attackRange: 2,
        cost: 8,
        artwork: 'royal_guard',
        royalGuard: true,
        description: '部署6个皇家卫兵(横向排列,每两个间隔1格)。每个卫兵6血/3攻/移动5/攻击距离2,自带抵御3伤的护盾(破盾前本体不受伤害)。一回合内移动≥3格进入冲锋状态,伤害翻倍。'
    },
    {
        id: 'prince',
        rarity: 'gold',
        name: '小王子',
        attack: 2,
        hp: 5,
        armor: 0,
        moveRange: 5,
        attackRange: 6,
        cost: 4,
        artwork: 'prince',
        prince: true,
        description: '攻击上限每回合最多+1(移动≤2格触发),永久叠加:1→2→3→4→5次,最高5次。双击召唤皇家护卫向前冲锋:将竖向3×6内所有敌人推向范围终点并造成3伤,护卫留在场上(攻2/血6/攻距2/移3/护甲1)。技能有冷却:用后下个己方回合不可用,再下一个己方回合恢复。'
    },
    {
        id: 'little_snowflake',
        rarity: 'green',
        name: '小雪花',
        attack: 1,
        hp: 2,
        armor: 0,
        moveRange: 3,
        attackRange: 5,
        cost: 3,
        artwork: 'snowflake',
        littleSnowflake: true,
        description: '当有敌人被冰冻时,小雪花永久+2攻击力、+2生命值(无上限)。'
    },
    {
        id: 'ice_shooter',
        name: '寒冰射手',
        attack: 1,
        hp: 3,
        armor: 0,
        moveRange: 0,
        attackRange: 6,
        cost: 2,
        artwork: 'ice_shooter',
        freeze: true,
        description: '不可移动。攻击附带冰冻,被击中的敌人下1回合无法行动。'
    },
    {
        id: 'glacier_shroom',
        rarity: 'blue',
        name: '冰川菇',
        attack: 0,
        hp: 3,
        armor: 0,
        moveRange: 0,
        attackRange: 0,
        cost: 13,
        artwork: 'glacier',
        glacierShroom: true,
        description: '不可移动。双击或死亡时:冰冻全屏敌方单位1回合并造成1点伤害;双击会立即造成其死亡。'
    },
    {
        id: 'beauty_vine',
        rarity: 'purple',
        name: '美须藤',
        attack: 3,
        hp: 12,
        armor: 2,
        moveRange: 0,
        attackRange: 3,
        cost: 14,
        artwork: 'beauty_vine',
        beautyVine: true,
        description: '不可移动。为大本营承担所有伤害;场上有多株时,按出现顺序依次承担。'
    },
    {
        id: 'bee_medic',
        name: '蜂医',
        attack: 3,
        hp: 7,
        armor: 0,
        moveRange: 5,
        attackRange: 5,
        cost: 13,
        artwork: 'bee_medic',
        beeMedic: true,
        hero: true,
        heroDeployText: '新年快乐！',
        heroDeployColor: '#f1c40f',
        heroDeployDuration: 2000,
        description: '双击显示技能栏:激素枪(2伤穿1/射程4,可奶友军3血并持续3回合回1)/蜂巢烟雾弹(8格内5×5烟雾,挡敌视野;激素枪打中烟内友军变绿色治疗烟)/烟幕(前方5×13大片烟雾)/专业救援(复活上回合阵亡友军,30%血)。'
    },
    {
        id: 'nurse_giant',
        name: '护士巨尸',
        attack: 6,
        hp: 7,
        armor: 0,
        moveRange: 3,
        attackRange: 3,
        cost: 7,
        artwork: 'nurse_giant',
        nurseGiant: true,
        description: '它造成多少伤害,就为己方大本营恢复多少生命值。'
    },
    {
        id: 'supernova_giant',
        name: '超新星巨尸',
        attack: 5,
        hp: 8,
        armor: 0,
        moveRange: 3,
        attackRange: 3,
        cost: 6,
        artwork: 'supernova_giant',
        supernovaGiant: true,
        description: '当其消灭一个敌方单位时,场上所有同种敌方单位也会被一同秒杀。'
    },
    {
        id: 'hog_rider',
        rarity: 'purple',
        name: '野猪骑士',
        attack: 2,
        hp: 5,
        armor: 0,
        moveRange: 8,
        attackRange: 2,
        cost: 2,
        artwork: 'hog',
        hogRider: true,
        description: '机动性高。只能攻击建筑单位(加农炮/特斯拉/能量收集器等)和大本营。'
    },
    {
        id: 'royal_giant',
        name: '觉醒皇家巨人',
        attack: 2,
        hp: 6,
        armor: 0,
        moveRange: 4,
        attackRange: 5,
        cost: 5,
        artwork: 'royal_giant',
        royalGiant: true,
        description: '觉醒的皇家巨人!只能以建筑单位为目标。攻击时会爆发以自身为中心5×5的冲击波:范围内的敌人被向远离皇家巨人的方向击退1格并受到1点伤害。'
    },
    {
        id: 'elite_knight',
        name: '精英骑士',
        attack: 2,
        hp: 6,
        armor: 0,
        moveRange: 5,
        attackRange: 2,
        cost: 4,
        artwork: 'elite_knight',
        hero: true,
        heroDeployText: '',
        eliteKnight: true,
        description: '金卡。双击释放技能:以自身为中心发出7×7金色法阵,范围内敌人只能以骑士为攻击目标(持续到骑士死亡),并获得抵挡3伤的护盾。'
    },
    {
        id: 'fisherman',
        name: '渔夫',
        attack: 1,
        hp: 4,
        armor: 0,
        moveRange: 4,
        attackRange: 2,
        cost: 3,
        artwork: 'fisherman',
        fisherman: true,
        description: '双击使用技能:用船锚把11格内一个敌方单位拉到自己前方一格(不能拉建筑/飞行单位),使用后还能普通攻击一次。'
    },
    {
        id: 'fireball',
        rarity: 'purple',
        name: '大火球',
        attack: 0,
        hp: 0,
        armor: 0,
        moveRange: 0,
        attackRange: 0,
        cost: 5,
        artwork: 'fireball',
        spell: true,
        spellDamage: 4,
        spellRadius: 2,
        baseDamage: 2,
        description: '法术卡·全图释放。点击任意格子,火球从天而降:以该格为中心的5×5范围造成4伤,大本营固定2伤。'
    },
    {
        id: 'yogg',
        name: '脱困古神·尤格-萨隆',
        attack: 9,
        hp: 5,
        armor: 0,
        moveRange: 2,
        attackRange: 3,
        cost: 18,
        artwork: 'yogg',
        hero: true,
        heroDeployText: '末日,终于降临了!',
        heroDeployColor: '#000',
        heroDeployDuration: 2000,
        yogg: true,
        description: '金卡。本局每释放1个法术,本卡费用-1(最低0费)。双击弹技能框:混沌统治(选一敌人变己方并拉至前方)/诱引狂乱(敌人互相攻击)/触须攒聚(获得混乱触须手牌)。三技能各一次,每回合限用1个,用完才能普攻。'
    },
    {
        id: 'yogg_saron',
        name: '尤格-萨隆',
        attack: 9,
        hp: 5,
        armor: 0,
        moveRange: 2,
        attackRange: 4,
        cost: 16,
        artwork: 'yogg_saron',
        hero: true,
        heroDeployText: '在死亡之神的面前屈服吧!',
        heroDeployColor: '#1e8449',
        heroDeployDuration: 2000,
        yoggSaron: true,
        description: '金卡。登场时:本局每使用过1个法术就随机释放1个法术(增益→随机队友,负面/伤害→随机敌人),逐个释放;法术很多时一次性释放完。'
    },
    {
        id: 'rage_spell',
        name: '狂暴法术',
        attack: 0,
        hp: 0,
        armor: 0,
        moveRange: 0,
        attackRange: 0,
        cost: 4,
        artwork: 'rage',
        spell: true,
        rage: true,
        rageRadius: 2,
        rageAttack: 2,
        rageMove: 2,
        description: '法术卡·全图释放。5×5范围内友军攻击力+2(技能每段伤害+2)、下一次移动距离+2,持续一个回合后消失。'
    },
    {
        id: 'log_spell',
        rarity: 'purple',
        name: '复仇滚木',
        attack: 0,
        hp: 0,
        armor: 0,
        moveRange: 0,
        attackRange: 0,
        cost: 3,
        artwork: 'log',
        spell: true,
        log: true,
        logRange: 11,
        logDamage: 2,
        logPen: 1,
        baseDamage: 1,
        description: '法术卡·全图释放。选中格为滚木中间,滚木向前滚动11格(竖向3×11):经过的敌人受2伤(穿甲1)并沿滚动方向击退1格(不会重复受伤),大本营固定1伤。'
    },
    {
        id: 'leftover',
        name: '剩饭',
        attack: 0,
        hp: 0,
        armor: 0,
        moveRange: 0,
        attackRange: 0,
        cost: 2,
        artwork: 'leftover',
        spell: true,
        leftover: true,
        leftAtk: 1,
        leftHp: 1,
        description: '法术卡·全图释放。选择一个友军:攻击力+1、生命值+1(满血则加上限),技能每段伤害+1,加成永久生效。'
    },
    {
        id: 'stone_wall',
        rarity: 'green',
        name: '石墙守护',
        attack: 0,
        hp: 0,
        armor: 0,
        moveRange: 0,
        attackRange: 0,
        cost: 3,
        artwork: 'stone_wall',
        spell: true,
        stoneWall: true,
        description: '法术卡·全图释放。选择一个友军:下一个敌方回合无敌1回合(不受任何伤害,冰冻等效果仍正常),棕色泡泡包裹。'
    },
    {
        id: 'big_lightning',
        name: '大闪电',
        attack: 0,
        hp: 0,
        armor: 0,
        moveRange: 0,
        attackRange: 0,
        cost: 7,
        artwork: 'big_lightning',
        spell: true,
        bigLightning: true,
        lgtRadius: 3,
        lgtDamage: 6,
        lgtCount: 3,
        description: '法术卡·全图释放。选择队友或敌方单位作为生效点:以其为中心的7×7范围内生命值最高的3名敌人受闪电打击(6伤)。'
    },
    {
        id: 'chaos_tentacle',
        name: '混乱触须',
        attack: 1,
        hp: 1,
        armor: 0,
        moveRange: 0,
        attackRange: 3,
        cost: 4,
        artwork: 'tentacle',
        chaosTentacle: true,
        description: '不可移动,攻击距离3,不可对空。部署后自动释放一个随机法术:增益牌对随机队友释放,伤害牌对随机敌人释放。'
    },
    {
        id: 'reynolds_jackson',
        name: '雷诺·杰克逊',
        attack: 3,
        hp: 5,
        armor: 0,
        moveRange: 5,
        attackRange: 4,
        cost: 17,
        artwork: 'reynolds_jackson',
        hero: true,
        heroDeployText: '我们要发财了!',
        heroDeployColor: '#f1c40f',
        heroDeployDuration: 2000,
        reynoldsHeal: true,
        description: '金卡。登场为大本营回满生命值(50)。'
    },
    {
        id: 'magic_shield',
        rarity: 'purple',
        name: '魔法护盾',
        attack: 0,
        hp: 0,
        armor: 0,
        moveRange: 0,
        attackRange: 0,
        cost: 3,
        artwork: 'magic_shield',
        spell: true,
        magicShield: true,
        description: '法术卡·全图释放。选择一个友军:免疫所有法术造成的效果与伤害(普通攻击/技能/燃烧/毒等不受影响),紫色护盾持续到该单位死亡。'
    },
    {
        id: 'heal_spell',
        name: '治疗术',
        attack: 0,
        hp: 0,
        armor: 0,
        moveRange: 0,
        attackRange: 0,
        cost: 3,
        artwork: 'heal',
        spell: true,
        heal: true,
        healAmount: 3,
        healRadius: 1,
        healMove: 1,
        description: '法术卡·全图释放。以选中格为中心的3×3范围内所有友军恢复3点生命(不超过上限),并获得+1移动范围(仅本回合)。'
    },
    {
        id: 'evil_moon',
        rarity: 'gold',
        name: '邪月当空',
        attack: 0,
        hp: 0,
        armor: 0,
        moveRange: 0,
        attackRange: 0,
        cost: 19,
        artwork: 'evil_moon',
        spell: true,
        evilMoon: true,
        description: '法术卡·增益。随机挑选8个队友,随机变成花费≥10的卡(变出的卡若带亲卫队则召唤亲卫队)。'
    },
    {
        id: 'shield_spell',
        name: '护盾',
        attack: 0,
        hp: 0,
        armor: 0,
        moveRange: 0,
        attackRange: 0,
        cost: 2,
        artwork: 'shield',
        spell: true,
        shieldSpell: true,
        shieldAmount: 4,
        description: '法术卡·增益。选择一个队友:添加一个能承受4点伤害的护盾(可叠加)。'
    },
    {
        id: 'eagle_artillery',
        rarity: 'purple',
        name: '天鹰火炮',
        attack: 0,
        hp: 13,
        armor: 0,
        moveRange: 0,
        attackRange: 99,
        cost: 14,
        artwork: 'eagle_artillery',
        building: true,
        eagleArtillery: true,
        description: '建筑·不可移动。敌方累计消耗25能量后开启。每回合可攻击3次:全图选点(可点空格或友军所在格,自身5×5为盲区),该格周围5×5内所有敌人受4伤。'
    },
    {
        id: 'dirty_rat',
        name: '卑劣的脏鼠',
        attack: 3,
        hp: 7,
        armor: 0,
        moveRange: 8,
        attackRange: 2,
        cost: 1,
        artwork: 'dirty_rat',
        dirtyRat: true,
        description: '打出时随机从敌方牌库召唤一张非法术牌到对方半场(尽量远离两边),召唤物属敌方阵营,亲卫队/登场效果/技能正常生效。'
    },
    {
        id: 'crog',
        name: '克罗格·环形山之王',
        attack: 6,
        hp: 5,
        armor: 0,
        moveRange: 3,
        attackRange: 2,
        cost: 13,
        artwork: 'crog',
        crog: true,
        description: '在场时己方回合结束:敌方所有在场卡牌攻击力/生命值变为1(不可逆转,克罗格死亡也不恢复)。克罗格死亡后新下的卡不受影响。被降攻敌人的技能每段伤害只能造成1点。'
    },
    {
        id: 'yogg_fate',
        name: '尤格-萨隆·命运主宰',
        attack: 9,
        hp: 5,
        armor: 0,
        moveRange: 2,
        attackRange: 2,
        cost: 14,
        artwork: 'yogg_fate',
        hero: true,
        yoggFate: true,
        description: '打出时若本局释放法术≥10次,转动命运之轮:随机获得1个命运技能(命运之手/血肉诅咒/夺心护目镜/神秘魔盒/吞噬之饥/燃烧权杖)。'
    },
    {
        id: 'lvbu',
        name: '吕布',
        attack: 2,
        hp: 8,
        armor: 2,
        moveRange: 4,
        attackRange: 3,
        cost: 13,
        artwork: 'lvbu',
        lvbu: true,
        critChance: 0.05,
        description: '双击进入技能栏:方天画斩(前方2×3范围3伤+附魔真伤)/贪狼之握(前方3×3汲取+护盾)/神魔降世(跳圆心5径圆4伤+护甲+1)。对血量低于50%敌人额外30%伤害。'
    },
    {
        id: 'missile_launch',
        name: '导弹发射',
        attack: 0,
        hp: 0,
        armor: 0,
        moveRange: 0,
        attackRange: 0,
        cost: 5,
        artwork: 'missile',
        spell: true,
        missileLaunch: true,
        minAtk: 5,
        description: '法术卡·全图释放。选择一个攻击力≥5的敌人,直接消灭它。'
    },
    {
        id: 'crazy_cannon',
        name: '疯狂大炮',
        attack: 1,
        hp: 1,
        armor: 0,
        moveRange: 2,
        attackRange: 8,
        cost: 2,
        artwork: 'crazy_cannon',
        crazyCannon: true,
        description: '每回合可直接攻击一次大本营(不消耗普攻),同时还能进行一次普通攻击。'
    },
    {
        id: 'rolling_stone',
        name: '滚石',
        attack: 0,
        hp: 0,
        armor: 0,
        moveRange: 0,
        attackRange: 0,
        cost: 3,
        artwork: 'rolling_stone',
        spell: true,
        rollingStone: true,
        maxAtk: 2,
        description: '法术卡·全图释放。选择一个攻击力≤2的敌人,直接消灭它。'
    },
    {
        id: 'viral_spread',
        name: '病毒式传播',
        attack: 0,
        hp: 0,
        armor: 0,
        moveRange: 0,
        attackRange: 0,
        cost: 7,
        artwork: 'viral_spread',
        spell: true,
        viralSpread: true,
        description: '法术卡·增益。全场友军获得狂热(击杀后可再攻击),并+1攻击+1生命。'
    },
    {
        id: 'guy_death_gate',
        name: '迈特凯·死门',
        attack: 2,
        hp: 10,
        armor: 0,
        moveRange: 5,
        attackRange: 2,
        cost: 15,
        artwork: 'guy_death_gate',
        hero: true,
        heroDeployText: '第八死门...开!',
        heroDeployColor: '#c0392b',
        heroDeployDuration: 2000,
        guyDeathGate: true,
        guyMaxEnergy: 4,
        description: '被动·毅力:首次受到致命伤害时免疫该伤害,回复3点生命并清除所有负面(一局一次)。普攻2伤/攻距2。双击技能栏:天驱(5格选点冲刺,路径敌人3伤并击退到落点外,每回合3次,命中+1能量,之后可打出一次冲刺普攻)/夕象(前方3×5真空波4伤,命中+1能量,可对空)/夕象伍足(耗4能量,3格内选敌)。血量≤5爆衣:攻击+2、技能每段+2,可选用夜凯。每回合自动扣1血(到5停止)。'
    },
    {
        id: 'milk',
        name: '牛奶',
        attack: 0,
        hp: 0,
        armor: 0,
        moveRange: 0,
        attackRange: 0,
        cost: 3,
        artwork: 'milk',
        spell: true,
        milk: true,
        description: '法术卡·增益。选择一个队友:立即清除其所有负面效果(毒/燃烧/冰冻/树缠等)。'
    },
    {
        id: 'guff',
        name: '野性之心古夫',
        attack: 1,
        hp: 1,
        armor: 0,
        moveRange: 1,
        attackRange: 1,
        cost: 16,
        artwork: 'guff',
        hero: true,
        heroDeployText: '成长，生命，幸福，还有朋友',
        heroDeployColor: '#000',
        heroDeployDuration: 2000,
        guff: true,
        description: '金卡。登场:己方能量条上限+20(敌方不变),己方大本营恢复5点生命值(可超出上限)。'
    },
    {
        id: 'pierce',
        name: '皮尔斯',
        attack: 3,
        hp: 6,
        shellDamage: 3,
        armor: 0,
        armorPen: 1,
        moveRange: 7,
        attackRange: 8,
        cost: 6,
        artwork: 'pierce',
        pierce: true,
        description: '生命6,弹壳伤害3。普攻命中敌人后在身边生成1个弹壳;走到弹壳格拾起并自动攻击最近敌人(拾起攻击不生成弹壳、不触发反击)。双击选点(8格内任意格):以该格为中心5×5所有敌人受普攻,每命中1敌生成1弹壳。大招冷却2个己方回合。可对空。'
    },
    {
        id: 'deep_blue',
        name: '深蓝',
        attack: 3,
        hp: 7,
        armor: 2,
        armorPen: 1,
        moveRange: 3,
        attackRange: 6,
        cost: 13,
        artwork: 'deep_blue',
        deepBlue: true,
        description: '被动持盾:正面180°的敌人距离2格外攻击不造成伤害(毒/火/溅射照常,法术伤害无法免疫);2格内用近战攻击2伤并击倒(敌回合无法行动,回合结束站起)。双击技能:钩锁(拉10格内敌人至身前)/钢刺(5格选任意格,5×5钢刺网,网内敌人每回合2真伤,网5血需敌人打碎,碎了冷却2回合)。'
    },
    {
        id: 'balloon',
        name: '精英气球兵',
        attack: 6,
        hp: 6,
        armor: 0,
        moveRange: 3,
        attackRange: 2,
        cost: 5,
        artwork: 'balloon',
        balloon: true,
        flying: true,
        hero: true,
        description: '金卡·空中单位。只能攻击建筑单位和大本营。死亡后3×3敌军3伤(金铲铲:亡语改为原地留炸弹,3秒后爆炸)。周围4格内有敌人时双击:从气球上下来一个骷髅(血3攻3攻距2移3),骷髅自动俯冲向距离气球最近的单位(含建筑)造成3伤(不触发反击),随后可普攻(普攻会触发反击),骷髅不能对空。每只气球兵全局只能召唤一次。'
    },
    {
        id: 'shangbole',
        name: '尚博勒',
        attack: 3,
        hp: 6,
        armor: 0,
        armorPen: 1,
        moveRange: 5,
        attackRange: 5,
        cost: 10,
        artwork: 'shangbole',
        shangbole: true,
        hero: true,
        critChance: 0.3,
        description: '金卡。普攻3伤/攻距5/穿甲1,每回合1次。双击技能栏切换形态:猎头手枪(攻3穿2攻距5暴击30%翻倍)/狙击枪(攻7无限穿甲射程14),切换后才能攻击。慢行特区(8格空格放视野精灵:视野让烟雾失效,点视野选4格内敌人攻击1伤后消失,敌下回合移-2)/传送(6格放传送装置,双击装置传送至其前方)。所有攻击可对空。'
    },
    {
        id: 'inferno_tower',
        name: '地狱之塔',
        attack: 1,
        hp: 6,
        armor: 0,
        armorPen: 999,
        moveRange: 0,
        attackRange: 6,
        cost: 8,
        artwork: 'inferno_tower',
        infernoTower: true,
        building: true,
        description: '建筑·可对空。攻击1点真实伤害(无视护甲),攻距6,不可移动。攻击特效:红色激光线连着塔和敌人;激光连住的单位在敌方回合结束还会受到当前倍率灼烧伤害。若攻击目标未改变,下一次伤害翻倍(1→2→4…);切换目标伤害重置为1。'
    },
    {
        id: 'sasuke_susanoo',
        rarity: 'gold',
        name: '宇智波佐助[须佐能乎]',
        attack: 2,
        hp: 7,
        armor: 0,
        moveRange: 6,
        attackRange: 2,
        cost: 8,
        artwork: 'sasuke',
        sasuke: true,
        sasukeMaxEnergy: 4,
        description: '近战攻击2(不可对空),攻击距离2,移动6,头顶4格能量条。双击显示3个技能:①须佐能乎(紫色骨架环绕,全程霸体不可被冰冻/击退,并+2护甲,持续到敌方回合结束;期间普攻改为突进斩:向目标方向移动3格,造成3伤穿甲1,随后须佐消失)。②炎遁·加具土命(5×5内选点放3×3黑炎2伤,随后以其中心2格内再选点放5×5黑炎3伤;命中敌人+1能量,一次技能最多+1)。③须佐能乎·贯(需4能量):紫巨人射箭,前方竖向3×5路径敌人被推至路径末端并受到3次2伤,末端生成3×3黑炎并爆炸3伤。黑炎持续到敌方回合结束,敌人进入受1点燃烧伤害(无视护甲)。'
    },
    {
        id: 'madara_solve',
        name: '宇智波斑·秽土转生·解',
        attack: 0,
        hp: 7,
        armor: 1,
        moveRange: 5,
        attackRange: 0,
        cost: 14,
        artwork: 'madara_solve',
        critChance: 0.25,
        hero: true,
        heroDeployText: '你已经没有希望了。剩下来的......只有绝望而已',
        heroDeployColor: '#2980b9',
        heroDeployDuration: 2000,
        madaraSolve: true,
        solveEnergy: 0,
        solveMaxEnergy: 4,
        description: '25%暴击。一回合两个技能:木龙之术(选3×8内敌人,木龙冲3伤+俯冲3×3四伤+树缠)与火遁豪火灭却(3×6范围,树缠额外2伤)。技能命中+1能量,4能量双击开启完全体须佐能乎(霸体/无敌/推敌/子弹/十字斩),回合结束自动终极奥义(大剑5×5三伤×3)。敌方回合受击或冰冻/树缠时可双击开启特殊须佐(一局一次)。'
    },
    {
        id: 'zeppelin',
        name: '齐柏林飞艇',
        attack: 3,
        hp: 24,
        armor: 3,
        armorPen: 1,
        moveRange: 3,
        attackRange: 5,
        cost: 20,
        artwork: 'zeppelin',
        flying: true,
        rainbow: true,
        zeppelin: true,
        description: '彩卡·空中单位。双击技能栏:①高爆炸弹(6格内敌方建筑,每回合最多3次,5伤并使其下个敌方回合无法攻击,周围3×3敌人3伤溅射)②燃烧弹(5格内任意格,5×5范围敌人3伤+燃烧3回合每回合1伤)③金属飞镖(自身7×7范围敌人1伤无视护甲并永久清空护甲)。亡语:阵亡时对自身5×5内所有单位(含友方)造成10伤并留下燃烧火场,敌方进入者燃烧3回合。打出后需等2个己方回合冷却才能再次部署。'
    },
    {
        id: 'cyber_agent',
        rarity: 'gold',
        name: '[脑机特工]H1000',
        attack: 4,
        hp: 7,
        armor: 2,
        armorPen: 1,
        moveRange: 6,
        attackRange: 5,
        cost: 12,
        artwork: 'cyber_agent',
        cyberAgent: true,
        agentTier: 1000,
        hero: true,
        description: '金卡。登场同时部署 H47(左隔1格)与 H800(右隔1格):均攻3/血7/攻距5/移6,可对空。三名特工的普攻:目标在2格内且非空中时改为近战4伤并将其击倒(倒地至其回合结束)。双击 H1000:麻醉毒针(绿色毒针,睡眠至其回合结束,无法行动/攻击/反击,每回合1次,可对空)。H1000 被动·闪避:每回合首次受到的伤害免疫(每回合1次)。'
    },
    {
        id: 'spec_squad',
        rarity: 'gold',
        name: '加速部队特勤组',
        attack: 4,
        hp: 6,
        armor: 1,
        armorPen: 2,
        moveRange: 4,
        attackRange: 7,
        cost: 15,
        artwork: 'spec_squad',
        hero: true,
        specSquad: true,
        description: '金卡。部署4名特勤兵(3×3四角)与中央支援战车。特勤兵:攻4/血6/护甲1/穿甲2/攻距7/移4,暴击33%,每回合首次攻击必定暴击。支援战车:攻3/穿甲1/攻距5/移5,每回合可攻击3次,不可被击败;4名特勤兵全部阵亡时自毁。'
    },
    {
        id: 'undead_giant',
        rarity: 'blue',
        name: '亡灵巨人',
        attack: 1,
        hp: 7,
        moveRange: 4,
        attackRange: 4,
        cost: 1,
        artwork: 'undead_giant',
        flying: true,
        buildingOnly: true,
        description: '蓝卡。空中单位,攻1/血7/攻距4/移4。只能攻击建筑单位(含大本营),子弹为绿色圆球。'
    },
    {
        id: 'night_witch',
        rarity: 'purple',
        name: '暗夜女巫',
        attack: 3,
        hp: 6,
        moveRange: 4,
        attackRange: 3,
        cost: 4,
        artwork: 'night_witch',
        nightWitch: true,
        description: '紫卡。攻3/血6/攻距3/移4,不可对空。每个己方回合结束时在左右各召唤1只蝙蝠;阵亡时在上下左右各召唤1只蝙蝠。蝙蝠:空中,攻1/血1/攻距1(含斜向)/移7。'
    },
    {
        id: 'warlord',
        rarity: 'purple',
        name: '星际军阀',
        attack: 2,
        hp: 2,
        moveRange: 4,
        attackRange: 4,
        cost: 5,
        artwork: 'warlord',
        warlord: true,
        description: '紫卡。登场时为全场友方单位(含自己)+1攻+1血,并永久给己方手牌中所有非法术牌+1攻+1血(下出来即带加成);多个军阀可叠加。'
    },
    {
        id: 'elite_goblin',
        rarity: 'gold',
        name: '精英哥布林',
        attack: 2,
        hp: 2,
        moveRange: 7,
        attackRange: 2,
        cost: 2,
        artwork: 'elite_goblin',
        goblinSquad: true,
        description: '金卡。花费2,部署4只哥布林(2×2占四格,部署格为左上角)。每只攻2/血2/攻距2/移7。4只全部阵亡时原地留下旗帜,该回合结束后以旗帜为左上角复活全部4只,仅能复活一次。'
    },
    {
        id: 'witch',
        name: '觉醒女巫',
        attack: 2,
        hp: 7,
        armor: 0,
        moveRange: 5,
        attackRange: 4,
        cost: 10,
        artwork: 'witch',
        rarity: 'purple',
        witch: true,
        splashRadius: 1,
        description: '攻击附带3×3溅射。每个己方回合开始时,在上下左右各召唤1个骷髅(攻1/血1/攻距1/移动9)。召唤的骷髅死亡时,女巫回复2点生命,可超过上限最多6点。'
    },
    {
        id: 'princess',
        name: '觉醒公主',
        attack: 2,
        hp: 3,
        armor: 0,
        moveRange: 2,
        attackRange: 12,
        cost: 3,
        artwork: 'princess',
        rarity: 'purple',
        princess: true,
        splashRadius: 1,
        description: '攻击附带3×3溅射,并冰冻范围内敌人1个敌方回合。每隔一个己方回合才能攻击一次。'
    },
    {
        id: 'hurricane',
        name: '飓风法术',
        attack: 0,
        hp: 0,
        armor: 0,
        moveRange: 0,
        attackRange: 0,
        cost: 5,
        artwork: 'hurricane',
        rarity: 'green',
        spell: true,
        hurricane: true,
        description: '法术卡·全图释放。以选中格为中心7×7,敌人受1伤并被吸向中心(1.5秒)。冰冻敌人可被吸引;霸体与被树缠绕的敌人免疫吸引。可对空。'
    },
    {
        id: 'storm_dragon',
        name: '风暴龙王',
        attack: 2,
        hp: 30,
        armor: 1,
        moveRange: 2,
        attackRange: 2,
        cost: 20,
        artwork: 'storm_dragon',
        rarity: 'rainbow',
        rainbow: true,
        stormDragon: true,
        description: '彩卡。双击技能栏:怒爪(5×5三伤)/风暴吐息(5×5三波2伤,领域持续到敌方回合结束再劈两轮,技能冷却1回合)。被攻击时使攻击者禁疗50%。阵亡时全体友军获得25%最大生命护盾与雷电之力(4格内敌人每回合1点雷伤)。'
    },
    {
        id: 'joseph',
        name: '约瑟夫',
        attack: 0,
        hp: 6,
        armor: 0,
        moveRange: 3,
        attackRange: 2,
        cost: 14,
        artwork: 'joseph',
        rarity: 'gold',
        joseph: true,
        description: '金卡。普通攻击造成目标最大生命值75%的真实伤害,不可对空。登场时在前方3格生成1个摄像机(最多4个,不可摧毁/移动)。双击摄像机拍照;双击约瑟夫可进入照片中的镜像世界。镜像内只有约瑟夫能动,其他单位不能行动/反击;镜像内击杀的敌人在现实世界损失50%最大生命。镜像持续4个半回合,结束后照片消失。'
    },
    {
        id: 'cordelius',
        name: '科迪琉斯',
        attack: 4,
        hp: 6,
        armor: 0,
        armorPen: 1,
        moveRange: 4,
        attackRange: 5,
        cost: 8,
        artwork: 'cordelius',
        rarity: 'purple',
        cordelius: true,
        description: '可对空。双击技能:选6格内一个敌方单位(建筑除外)一起进入暗影世界。暗影中蘑菇+3血/+2攻/+4移动;敌人-2血/-1攻/-2移动(最低1血不致死)。暗影持续4个半回合,任一方死亡或时间到即结束。'
    },
    {
        id: 'little_seed',
        name: '小种子',
        attack: 0,
        hp: 3,
        armor: 0,
        moveRange: 0,
        attackRange: 0,
        cost: 2,
        artwork: 'seed',
        seed: true,
        description: '不可移动。部署后的下一个己方回合,随机变成卡包中的任意一张非法术卡牌(不会变成小种子)。'
    },
    {
        id: 'char2c',
        name: '夏尔2c',
        attack: 2,
        hp: 15,
        armor: 3,
        armorPen: 1,
        moveRange: 3,
        attackRange: 6,
        cost: 16,
        artwork: 'char2c',
        rarity: 'gold',
        char2c: true,
        description: '金卡。一回合可攻击4次。双击技能栏:75mm M1897野战炮,选8格内任意格(含友方/敌方/空格),炮弹爆炸造成4点伤害(穿甲3)并溅射5×5。'
    },
    {
        id: 'kamikaze',
        rarity: 'purple',
        name: '神风特攻机',
        attack: 3,
        hp: 5,
        armor: 1,
        armorPen: 1,
        moveRange: 7,
        attackRange: 4,
        cost: 8,
        artwork: 'kamikaze',
        flying: true,
        kamikaze: true,
        description: '紫卡。空中单位,攻3/穿甲1/攻距4/移7/血5/护甲1。双击技能栏:投弹——向下方投放炸弹,落地后以自身为中心5×5爆炸造成4伤。阵亡时高喊“天闹黑卡！板载！”并俯冲至最近的敌人自爆,对该敌人及其周围3×3内所有敌人造成5伤。'
    },
    {
        id: 'wine',
        rarity: 'green',
        name: '酒',
        attack: 0,
        hp: 0,
        moveRange: 0,
        attackRange: 0,
        cost: 1,
        artwork: 'wine',
        spell: true,
        wine: true,
        description: '法术·酒:选一名友军,其下一次普通攻击(含反击)伤害+3。若该单位一直未攻击,效果持续到敌方回合结束后消失。'
    },
    {
        id: 'chiang',
        name: '蒋介石',
        attack: 0,
        hp: 10,
        armor: 2,
        moveRange: 5,
        attackRange: 0,
        cost: 0,
        rarity: 'diamond',
        artwork: 'chiang',
        heroUnit: true,
        chiang: true,
        description: '英雄卡。开局自动部署在己方大本营中,移动距离5(可以走出大本营),不会普攻。敌方必须选中英雄所在的大本营格子才能攻击英雄,攻击英雄时大本营不掉血。双击打开技能栏,使用金圆券补贴(消耗2点能量):本回合立即获得5点能量,下一个己方回合少获得3点能量(不会为负,之后的回合恢复正常)。'
    },
    {
        id: 'lightning_sprite',
        rarity: 'purple',
        name: '雷电精灵',
        attack: 1,
        hp: 1,
        moveRange: 9,
        attackRange: 2,
        cost: 1,
        artwork: 'lightning_sprite',
        oneShot: true,
        lightningSprite: true,
        description: '一次性单位。攻击1/血1/移9/攻距2,攻击后自毁。命中敌人后,若该敌人4格内还有其他敌人,会引发蓝色闪电连锁:被连到的敌人各受1点伤害,并可继续向外连锁(最多连锁8个敌人),每多一跳间隔0.2秒。'
    },
    {
        id: 'doria',
        rarity: 'gold',
        name: '朵莉亚',
        attack: 1,
        hp: 9,
        armor: 1,
        moveRange: 4,
        attackRange: 5,
        cost: 11,
        artwork: 'doria',
        doria: true,
        description: '金卡。普攻1伤/攻距5/蓝色圆形子弹。双击技能栏:①欢歌——以自身为中心放出4段水波,逐段扩散至5×5,每段经过的敌人各受1伤;若在水池中释放,最后一段还会把3格内敌人连锁击退1格。②逐浪——4格内选格(友军/空格/敌人)跃至该格,放出3×3水池,池内友军每回合回1血;她在池中池子不消失,离开后维持1回合。③天籁——6格内选友军,清空其技能与卡牌冷却,自身获得等同于所清最高冷却的冷却回合。'
    }
,
    {
        id: 'kiwi',
        rarity: 'purple',
        name: '猕猴桃',
        attack: 3,
        hp: 5,
        moveRange: 0,
        attackRange: 6,
        cost: 6,
        artwork: 'kiwi',
        kiwi: true,
        description: '紫卡。不可移动。攻击:选择6格内任意格(友军/敌人/空格均可),掷出3格长的金箍棒回旋飞至该格并持续旋转,每转一圈对该格3×3内敌人造成3伤。己方回合前三圈造成伤害,之后只转不打;金箍棒持续到敌方回合结束后消失,消失前再造成3次伤害。每回合攻击一次。'
    },
    {
        id: 'hitler',
        rarity: 'diamond',
        name: '希特勒',
        attack: 0,
        hp: 10,
        armor: 2,
        moveRange: 5,
        attackRange: 0,
        cost: 0,
        artwork: 'hitler',
        heroUnit: true,
        hitler: true,
        description: '英雄卡(钻卡)。开局自动部署在己方大本营中,移动距离5,免疫所有负面状态并保持霸体。双击打开技能栏:闪击(消耗1能量)——随机使卡组中一张卡牌本回合少花2点能量,打出该牌或回合结束后恢复原价。'
    },
    {
        id: 'guardian',
        rarity: 'diamond',
        name: '大守护者',
        attack: 0,
        hp: 10,
        armor: 2,
        moveRange: 5,
        attackRange: 0,
        cost: 0,
        artwork: 'guardian',
        heroUnit: true,
        guardian: true,
        description: '英雄卡(钻卡)。开局自动部署在己方大本营中,移动距离5,免疫所有负面状态并保持霸体。双击打开技能栏:永恒书卷(消耗3能量)——指定一名友军,使其免疫所有伤害直到敌方回合结束,期间被金色圣光笼罩。'
    },
    {
        id: 'three_musketeers',
        rarity: 'purple',
        name: '三个火枪手',
        attack: 3,
        hp: 6,
        moveRange: 4,
        attackRange: 5,
        meleeAttack: 4,
        meleeRange: 1,
        meleeDiagonal: true,
        cost: 7,
        artwork: 'three_musketeers',
        threeMusketeers: true,
        description: '紫卡。部署时拆成三名火枪手:②号落在部署格,①号在其左下、③号在其右下(位置被占则就近部署)。每人攻击3/攻距5/移4/血6,远程发射黑色圆形子弹;敌人贴身1格(含斜向)时改用近战攻击,伤害4。三人每回合各可攻击一次。'
    }];

// 卡牌按费用从低到高排序(新增卡也自动排进去)
cardLibrary.sort((a, b) => (a.cost || 0) - (b.cost || 0));

// 游戏状态
const gameState = {
    // 卡包相关
    cardCollection: [...cardLibrary],
    battleDeck: [],

    // 游戏相关
    board: [],
    units: [],
    currentTurn: 'red', // 'red' 或 'blue'
    turnNumber: 1,
    redEnergy: 1,
    blueEnergy: 1,
    maxEnergy: 20,
    redMaxEnergy: 20,
    blueMaxEnergy: 20,
    redBaseHp: 50,
    blueBaseHp: 50,
    timer: 45,
    selectedUnit: null,
    selectedCell: null,
    deployMode: false,
    deployPosition: null,
    deployTargetRow: null,
    deployTargetCol: null,
    moveUsed: {},
    attackedUnits: new Set(),
    fireZones: [],
    sasukeFlames: [],
    smokeZones: [],
    beeSmokes: [],
    graveyard: [],
    _reviveDiscount: { red: 0, blue: 0 },
    windZones: [],
    iceFields: [],
    erinRings: [],
    missileMarks: [],
    craters: [],
    shells: [],
    flags: [],
    goblinSquads: {},
    shroomCount: { red: 0, blue: 0 },
    knightZones: [],
    rageZones: [],
    spikeNets: [],
    spellsCastThisGame: 0,
    _fateWheelProgress: 0,
    energySpent: { red: 0, blue: 0 },
    _freeTentacles: 0,
    winner: null
};

// DOM 元素
const startScreen = document.getElementById('startScreen');
const cardPackScreen = document.getElementById('cardPackScreen');
const gameScreen = document.getElementById('gameScreen');
const startBtn = document.getElementById('startBtn');
const cardPackBtn = document.getElementById('cardPackBtn');
const backBtn = document.getElementById('backBtn');
const exitBtn = document.getElementById('exitBtn');
const skipBtn = document.getElementById('skipBtn');
const gameBoard = document.getElementById('gameBoard');
const timerDisplay = document.getElementById('timer');
const redEnergyBar = document.getElementById('redEnergy');
const blueEnergyBar = document.getElementById('blueEnergy');
const redEnergyText = document.getElementById('redEnergyText');
const blueEnergyText = document.getElementById('blueEnergyText');
const redBaseHpBar = document.getElementById('redBaseHp');
const blueBaseHpBar = document.getElementById('blueBaseHp');
const redHpText = document.getElementById('redHpText');
const blueHpText = document.getElementById('blueHpText');
const blueTurnIndicator = document.getElementById('blueTurnIndicator');
const redTurnIndicator = document.getElementById('redTurnIndicator');
const gameOverModal = document.getElementById('gameOverModal');
const winnerText = document.getElementById('winnerText');
const restartBtn = document.getElementById('restartBtn');

// 卡包界面元素
const cardCollectionTab = document.getElementById('cardCollectionTab');
const battleDeckTab = document.getElementById('battleDeckTab');
const heroTab = document.getElementById('heroTab');
const heroCards = document.getElementById('heroCards');
const cardCollection = document.getElementById('cardCollection');
const battleDeck = document.getElementById('battleDeck');
const cardGrid = document.getElementById('cardGrid');
const deckList = document.getElementById('deckList');
const deckCount = document.getElementById('deckCount');
const cardInfoPanel = document.getElementById('cardInfoPanel');
const cardName = document.getElementById('cardName');
const cardAttack = document.getElementById('cardAttack');
const cardHp = document.getElementById('cardHp');
const cardMove = document.getElementById('cardMove');
const cardRange = document.getElementById('cardRange');
const cardCost = document.getElementById('cardCost');

// 部署弹窗
const deployModal = document.getElementById('deployModal');
const battleDeckGrid = document.getElementById('battleDeckGrid');
const closeDeployModal = document.getElementById('closeDeployModal');

let timerInterval = null;

// 初始化预览棋盘
function initPreviewBoard() {
    const previewBoard = document.querySelector('.preview-board');
    for (let i = 0; i < 8; i++) {
        for (let j = 0; j < 8; j++) {
            const cell = document.createElement('div');
            cell.className = `preview-cell ${(i + j) % 2 === 0 ? 'light' : 'dark'}`;
            previewBoard.appendChild(cell);
        }
    }
}

// 初始化游戏棋盘
function initBoard() {
    gameBoard.innerHTML = '';
    // 监听棋盘单位移动/重绘,自动让中毒与凋零特效跟随
    if (!gameBoard._fxObserver) {
        gameBoard._fxObserver = new MutationObserver(() => queueStatusFxSync());
        gameBoard._fxObserver.observe(gameBoard, { childList: true, subtree: true });
    }
    gameState.board = [];

    for (let row = 0; row < BOARD_ROWS; row++) {
        const rowArray = [];
        for (let col = 0; col < BOARD_COLS; col++) {
            const cell = document.createElement('div');
            cell.className = 'cell';
            cell.dataset.row = row;
            cell.dataset.col = col;

            // 棋盘格子颜色交替
            if ((row + col) % 2 === 0) {
                cell.classList.add('light');
            }

            // 中心分界线(在第13行底部)
            if (row === 13) {
                cell.classList.add('center-line-bottom');
            }

            // 蓝方大本营:行0-2,列10-13
            if (row >= 0 && row <= 2 && col >= 10 && col <= 13) {
                cell.classList.add('blue-base');
                if (row === 1 && (col === 11 || col === 12)) {
                    cell.classList.add('blue-base-center');
                }
            }

            // 红方大本营:行25-27,列10-13
            if (row >= 25 && row <= 27 && col >= 10 && col <= 13) {
                cell.classList.add('red-base');
                if (row === 26 && (col === 11 || col === 12)) {
                    cell.classList.add('red-base-center');
                }
            }

            cell.addEventListener('click', handleCellClick);
    cell.addEventListener('dblclick', handleCellDblClick);
            gameBoard.appendChild(cell);
            rowArray.push(cell);
        }
        gameState.board.push(rowArray);
    }

    // 添加大本营血量显示覆盖层
    const blueOverlay = document.createElement('div');
    blueOverlay.id = 'blueBaseOverlay';
    blueOverlay.className = 'base-hp-overlay blue-base-overlay';
    gameBoard.appendChild(blueOverlay);

    const redOverlay = document.createElement('div');
    redOverlay.id = 'redBaseOverlay';
    redOverlay.className = 'base-hp-overlay red-base-overlay';
    gameBoard.appendChild(redOverlay);

    // 设置初始 HP 值
    blueOverlay.textContent = gameState.blueBaseHp;
    redOverlay.textContent = gameState.redBaseHp;
}

function createUnitFromCard(card, team, row, col) {
    const unit = {
        id: `${card.id}_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
        cardId: card.id,
        name: card.name,
        attack: card.attack,
        maxHp: card.hp,
        currentHp: card.hp,
        moveRange: card.moveRange,
        attackRange: card.attackRange,
        artwork: card.artwork,
        chargeMove: card.chargeMove || 0,
        chargeDamage: card.chargeDamage || 0,
        armor: card.armor || 0,
        meleeAttack: card.meleeAttack || 0,
        meleeRange: card.meleeRange || 0,
        meleeDiagonal: card.meleeDiagonal || false,
        rangedCrit: card.rangedCrit || false,
        rangedCritUsed: false,
        hero: card.hero || false,
        dodge: card.dodge || false,
        dodgeUsed: false,
        counterAttack: card.counterAttack || 0,
counterBurn: card.counterBurn || false,
        counterUsed: false,
        burnTurns: 0,
        critChance: card.critChance || 0,
        armorPen: card.armorPen || 0,
        halfHpTriggered: false,
        halfHpText: card.halfHpText || '',
        heroDeployText: card.heroDeployText || '',
        heroDeployColor: card.heroDeployColor || '',
        heroDeployDuration: card.heroDeployDuration || 3500,
        summon: card.summon || false,
        leisiSpawn: card.leisiSpawn || false,
        copSpawn: card.copSpawn || false,
        windForm: card.windForm || false,
        erin: card.erin || false,
        pekkaHeal: card.pekkaHeal || false,
        blowdart: card.blowdart || false,
        dummy: card.dummy || false,
        hashirama: card.hashirama || false,
        hashiMaxEnergy: card.hashiMaxEnergy || 0,
        skullArmy: card.skullArmy || false,
        wither: card.wither || false,
        firstStrike: card.firstStrike || false,
        tankSpawn: card.tankSpawn || false,
        splashRadius: card.splashRadius || 0,
        oneShot: card.oneShot || false,
        freeze: card.freeze || false,
        frozen: false,
        abilityPhase: card.abilityPhase || 0,
        abilityTimer: card.abilityTimer || 0,
        shinraRange: card.shinraRange || 0,
        shinraDamage: card.shinraDamage || 0,
        banshoRange: card.banshoRange || 0,
        banshoDamage: card.banshoDamage || 0,
        painEnergy: card.painEnergy || 0,
        painMaxEnergy: card.painMaxEnergy || 0,
        aoeAttack: card.aoeAttack || false,
        madaraBurn: card.madaraBurn || 0,
        madaraEnergy: card.madaraEnergy || 0,
        madaraMaxEnergy: card.madaraMaxEnergy || 0,
        musouAttacks: card.musouAttacks || 0,
        musouMove: card.musouMove || 0,
        inMusou: card.inMusou || false,
        musouAttacksMax: card.musouAttacksMax || 0,
        kaiAttacks: card.kaiAttacks || 0,
        kaiShurikenRange: card.kaiShurikenRange || 0,
        kaiShurikenBounce: card.kaiShurikenBounce || 0,
        kaiShurikenMax: card.kaiShurikenMax || 0,
        kaiUltUsed: card.kaiUltUsed || false,
        kaiUltCooldown: card.kaiUltCooldown || 0,
        kaiUltActive: card.kaiUltActive || false,
        kaiUltDuration: card.kaiUltDuration || 0,
        kaiUltAttack: card.kaiUltAttack || 0,
        kaiUltArmor: card.kaiUltArmor || 0,
        kaiUltHp: card.kaiUltHp || 0,
        lineAttack: card.lineAttack || false,
        chainRange: card.chainRange || 0,
        chainDamage: card.chainDamage || 0,
        electricHit: [],
        building: card.building || false,
        energyBoost: card.energyBoost || 0,
        tesla: card.tesla || false,
        blackZetsu: card.blackZetsu || false,
        golem: card.golem || false,
        eliteIce: card.eliteIce || false,
        mirror: card.mirror || false,
        superKnight: card.superKnight || false,
        healFairy: card.healFairy || false,
        cannon: card.cannon || false,
        madaraSolve: card.madaraSolve || false,
        doomShroom: card.doomShroom || false,
        smallShroom: card.smallShroom || false,
        patroller: card.patroller || false,
        royalGuard: card.royalGuard || false,
        hogRider: card.hogRider || false,
        royalGiant: card.royalGiant || false,
        prince: card.prince || false,
        littleSnowflake: card.littleSnowflake || false,
        glacierShroom: card.glacierShroom || false,
        beautyVine: card.beautyVine || false,
        beeMedic: card.beeMedic || false,
        nurseGiant: card.nurseGiant || false,
        supernovaGiant: card.supernovaGiant || false,
        zeppelin: card.zeppelin || false,
        witch: card.witch || false,
        princess: card.princess || false,
        joseph: card.joseph || false,
        cordelius: card.cordelius || false,
        seed: card.seed || false,
        char2c: card.char2c || false,
        stormDragon: card.stormDragon || false,
        haiyue: card.haiyue || false,
        yangjian: card.yangjian || false,
        taiyi: card.taiyi || false,
        gabriel: card.gabriel || false,
        _gbS1Used: false,
        _gbS2Used: false,
        _gbS3Left: 6,
        _gbS1Mode: false,
        _gbS2Mode: false,
        _gbS3Mode: false,
        _blindedTurns: 0,
        skeletonGiant: card.skeletonGiant || false,
        grandWizard: card.grandWizard || false,
        clover: card.clover || false,
        goblinSquad: card.goblinSquad || false,
        warlord: card.warlord || false,
        nightWitch: card.nightWitch || false,
        cyberAgent: card.cyberAgent || false,
        buildingOnly: card.buildingOnly || false,
        specSquad: card.specSquad || false,
        _agentTier: card.agentTier || 0,
        winterSquash: card.winterSquash || false,
        rainbow: card.rainbow || false,
        _tyS1Armed: false,
        _tyS1Power: 5,
        _tyS1Cd: 0,
        _tyS2Used: false,
        _tyS3Cd: 0,
        _tyS2Mode: false,
        _yjResilience: 0,
        _yjResMax: 8,
        _yjReady: false,
        _yjTransformed: false,
        _yjTransformTurns: 0,
        _yjS1Cd: 0,
        _yjS1Used: false,
        _yjDogTargetId: '',
        _yjS1Mode: false,
        _yjS2Used: false,
        _yjS3Stage: 0,
        _yjBonusAttack: false,
        _yjBonusSkillDmg: 0,
        haiyueS1Charges: card.haiyue ? 3 : 0,
        _haiyueS2Used: false,
        _haiyueS3Cd: 0,
        _haiyueSaved: false,
        _haiyueMarkTurns: 0,
        _haiyueOrbMode: false,
        _haiyueIllusionMode: false,
        eliteKnight: card.eliteKnight || false,
        fisherman: card.fisherman || false,
        spell: card.spell || false,
        spellDamage: card.spellDamage || 0,
        spellRadius: card.spellRadius || 0,
        baseDamage: card.baseDamage || 0,
        yogg: card.yogg || false,
        yoggSaron: card.yoggSaron || false,
        rage: card.rage || false,
        rageRadius: card.rageRadius || 0,
        rageAttack: card.rageAttack || 0,
        rageMove: card.rageMove || 0,
        log: card.log || false,
        logRange: card.logRange || 0,
        logDamage: card.logDamage || 0,
        logPen: card.logPen || 0,
        leftover: card.leftover || false,
        leftAtk: card.leftAtk || 0,
        leftHp: card.leftHp || 0,
        stoneWall: card.stoneWall || false,
        bigLightning: card.bigLightning || false,
        lgtRadius: card.lgtRadius || 0,
        lgtDamage: card.lgtDamage || 0,
        lgtCount: card.lgtCount || 0,
        chaosTentacle: card.chaosTentacle || false,
        reynoldsHeal: card.reynoldsHeal || false,
        magicShield: card.magicShield || false,
        heal: card.heal || false,
        healAmount: card.healAmount || 0,
        healRadius: card.healRadius || 0,
        healMove: card.healMove || 0,
        evilMoon: card.evilMoon || false,
        shieldSpell: card.shieldSpell || false,
        shieldAmount: card.shieldAmount || 0,
        eagleArtillery: card.eagleArtillery || false,
        dirtyRat: card.dirtyRat || false,
        crog: card.crog || false,
        yoggFate: card.yoggFate || false,
        lvbu: card.lvbu || false,
        missileLaunch: card.missileLaunch || false,
        minAtk: card.minAtk || 0,
        crazyCannon: card.crazyCannon || false,
        rollingStone: card.rollingStone || false,
        maxAtk: card.maxAtk || 0,
        viralSpread: card.viralSpread || false,
        guyDeathGate: card.guyDeathGate || false,
        guyMaxEnergy: card.guyMaxEnergy || 0,
        milk: card.milk || false,
        guff: card.guff || false,
        pierce: card.pierce || false,
        deepBlue: card.deepBlue || false,
        balloon: card.balloon || false,
        shangbole: card.shangbole || false,
        infernoTower: card.infernoTower || false,
        solveEnergy: card.solveEnergy || 0,
        sasuke: card.sasuke || false,
        sasukeMaxEnergy: card.sasukeMaxEnergy || 0,
        sasukeEnergy: card.sasukeEnergy || 0,
        solveMaxEnergy: card.solveMaxEnergy || 0,
        miner: card.miner || false,
        deployEffect: card.deployEffect || false,
        flying: card.flying || false,
        kamikaze: card.kamikaze || false,
        heroUnit: card.heroUnit || false,
        lightningSprite: card.lightningSprite || false,
        doria: card.doria || false,
        threeMusketeers: card.threeMusketeers || false,
        shellDamage: card.shellDamage || 0,
        kiwi: card.kiwi || false,
        hitler: card.hitler || false,
        guardian: card.guardian || false,
        chiang: card.chiang || false,
        fireAttack: card.fireAttack || false,
        snowMonster: card.snowMonster || false,
        galeAnchor: null,
        galeSkillActive: false,
        galeSkillCD: 0,
        _isGale: card._isGale || false,
        burnDamage: card.burnDamage || 1,
        percentAttack: card.percentAttack || 0,
        charcoalCount: card.charcoalCount || 0,
        charcoalMax: card.charcoalMax || 0,
        chainAttack: card.chainAttack || false,
        chainMax: card.chainMax || 0,
        chainDist: card.chainDist || 0,
        executionRange: card.executionRange || 0,
        halfHpSmoke: card.halfHpSmoke || 0,
        summonGuardType: card.summonGuardType || '',
        lastMoveDist: 0,
        team: team,
        row,
        col
    };
    try { if (gameState.gbMode) gbHookSkillDamage(unit); } catch (e) {}
    return unit;
}

// 联机实时同步:下兵/移动/攻击后立即同步状态,对面实时可见(不等结束回合)
function syncOnlineNow() {
    if (gameState.onlineMode && typeof syncGameState === 'function') syncGameState();
}

// 是否处于脱离主棋盘的幻境视图(镜像/暗影/水月):此时禁止部署与施法
function inSpecialWorldView() {
    if (gameState.mirror && gameState.mirror.active && (gameState.mirror.localView || gameState.mirror.view) === 'mirror') return true;
    if (gameState.shadow && gameState.shadow.active && (gameState.shadow.localView || gameState.shadow.view) === 'shadow') return true;
    if (gameState.haiyueIllusion && gameState.haiyueIllusion.active && (gameState.haiyueIllusion.localView || gameState.haiyueIllusion.view) === 'illusion') return true;
    return false;
}
// 处理格子点击
function handleCellClick(e) {
    if (gameState.gameOver) return;

    // 联机操作限制:非自己回合禁止一切操作
    if (!canActNow()) return;

    // AI模式:蓝色回合由AI控制,玩家不能操控(移动/攻击/选中/部署/法术)
    if (gameState.aiMode && gameState.currentTurn === 'blue') return;
    // 幻境(镜像/暗影/水月)内禁止部署与施法
    if (inSpecialWorldView()) {
        gameState._spellCasting = null;
        gameState.deployMode = false;
    }

    // 技能框打开时点击棋盘:关闭技能框并忽略本次点击(避免误触部署弹窗)
    const skillModals = ['deepBlueSkillModal', 'lvbuSkillModal', 'yoggSkillModal', 'guySkillModal', 'shangboleSkillModal', 'sasukeSkillModal', 'painSkillModal', 'madaraSkillModal', 'kamikazeModal', 'heroSkillModal','doriaSkillModal', 'doriaSkillModal', 'beeMedicModal', 'zeppelinModal', 'hashiramaModal', 'haiyueModal', 'yangjianModal', 'taiyiModal', 'gabrielModal','agentSkillModal', 'stormDragonModal', 'josephModal', 'char2cModal'];
    for (const id of skillModals) {
        const m = document.getElementById(id);
        if (m && !m.classList.contains('hidden')) {
            if (id === 'deepBlueSkillModal') closeDeepBlueSkillModalFunc();
            else if (id === 'lvbuSkillModal') closeLvbuSkillModalFunc();
            else if (id === 'yoggSkillModal') closeYoggSkillModalFunc();
            else if (id === 'guySkillModal') closeGuySkillModalFunc();
            else if (id === 'shangboleSkillModal') closeShangboleSkillModalFunc();
            else if (id === 'sasukeSkillModal') closeSasukeSkillModalFunc();
            else if (id === 'painSkillModal') closePainSkillModalFunc();
            else if (id === 'madaraSkillModal') closeMadaraSkillModalFunc();
            else if (id === 'beeMedicModal') closeBeeMedicSkillModalFunc();
            else if (id === 'zeppelinModal') closeZeppelinSkillModalFunc();
            else if (id === 'josephModal') closeJosephModal();
            else if (id === 'char2cModal') closeChar2cModal();
            else if (id === 'haiyueModal') closeHaiyueSkillModal();
            else if (id === 'yangjianModal') closeYangjianSkillModal();
            else if (id === 'taiyiModal') closeTaiyiSkillModal();
            else if (id === 'gabrielModal') closeGabrielSkillModal();
            return;
        }
    }

    // 铁索连环:连续选两个单位
    if (gameState._chainCasting) {
        const card = gameState._chainCasting;
        const cc = e.target && e.target.closest ? e.target.closest(".cell") : null;
        if (!cc) return;
        let cRow = parseInt(cc.dataset.row);
        let cCol = parseInt(cc.dataset.col);
        const gsEl2 = document.getElementById("gameScreen");
        if (gsEl2 && gsEl2.classList.contains("blue-view")) cRow = Math.min(BOARD_ROWS - 1, cRow + 1);
        const u = gameState.units.find(x => x.row === cRow && x.col === cCol && !x.ghost && !x._removing);
        if (!u) { return; }
        if (!gameState._chainPick) gameState._chainPick = [];
        if (gameState._chainPick.includes(u.id)) { gameState._chainPick = gameState._chainPick.filter(id => id !== u.id); }
        else gameState._chainPick.push(u.id);
        if (gameState._chainPick.length >= 2) {
            const a = gameState.units.find(x => x.id === gameState._chainPick[0]);
            const b = gameState.units.find(x => x.id === gameState._chainPick[1]);
            const cost = card.cost || 0;
            const curE = gameState.currentTurn === "red" ? gameState.redEnergy : gameState.blueEnergy;
            gameState._chainCasting = null;
            gameState._chainPick = [];
            clearHighlights();
            if (a && b && a.id !== b.id && curE >= cost) {
                if (gameState.currentTurn === "red") gameState.redEnergy -= cost;
                else gameState.blueEnergy -= cost;
                gameState.energySpent[gameState.currentTurn] = (gameState.energySpent[gameState.currentTurn] || 0) + cost;
                updateEnergyDisplay();
                rotateHandAfterUse(card.id);
                castChainBond(a, b);
            }
            gameState._spellCasting = null;
            return;
        }
        return;
    }
    // 法术施放模式:点击任意非大本营格施放
    if (gameState._spellCasting) {
        const cell = e.target.closest('.cell');
        if (cell) {
            let row = parseInt(cell.dataset.row);
            const col = parseInt(cell.dataset.col);
            // 蓝方翻转视角:棋盘 scaleY(-1) 后视觉点击命中会偏1行,统一修正
            const gsEl = document.getElementById('gameScreen');
            if (gsEl && gsEl.classList.contains('blue-view')) row = Math.min(BOARD_ROWS - 1, row + 1);
            const card = gameState._spellCasting;
            // 防护:导弹/滚石目标是技能输出型(无普攻/柱间)时不施放不扣费
            if ((card.missileLaunch || card.rollingStone)) {
                const ttU = gameState.units.find(u => u.row === row && u.col === col);
                if (ttU && !hasBasicAttack(ttU)) { gameState._spellCasting = null; clearHighlights(); gameState.selectedUnit = null; return; }
            }
            // 友军目标法术(石墙/剩饭/魔法护盾):目标格必须是友军,否则不施放
            const friendlyTarget = !!(card.stoneWall || card.leftover || card.magicShield || card.shieldSpell || card.milk || card.jadeBreak || card.edo || card.wine);
            const hasFriendly = friendlyTarget && gameState.units.some(u => u.row === row && u.col === col && u.team === gameState.currentTurn && !u._removing);
            if (!isBlueBase(row, col) && !isRedBase(row, col) && (!friendlyTarget || hasFriendly)) {
                const curE = gameState.currentTurn === 'red' ? gameState.redEnergy : gameState.blueEnergy;
                // 命运之手:下回合己方法术牌花费为0,但0费法术本回合仅限使用1次
                let realCost = cardRealCost(card);
                if (gameState._fateFreeSpells) {
                    if (gameState._fateFreeUsed >= 1) {
                        alert('命运之手:0费法术本回合仅限使用1次');
                        gameState._spellCasting = null;
                        clearHighlights();
                        gameState.selectedUnit = null;
                        return;
                    }
                    realCost = 0;
                }
                // 导弹/滚石:目标确认成功(kill)时才扣费
                if (card.missileLaunch || card.rollingStone) {
                    if (card._blitzDiscount) delete card._blitzDiscount;
                    castSpell(card, row, col);
                    gameState._spellCasting = null;
                    gameState.selectedUnit = null;
                    return;
                }
                if (curE >= realCost) {
                    if (gameState.currentTurn === 'red') gameState.redEnergy -= realCost;
                    else gameState.blueEnergy -= realCost;
                    updateEnergyDisplay();
                    // 累计能量消耗:天鹰火炮开启条件
                    gameState.energySpent[gameState.currentTurn] = (gameState.energySpent[gameState.currentTurn] || 0) + realCost;
                    checkEagleArtillery();
                    castSpell(card, row, col);
                    if (realCost === 0) gameState._fateFreeUsed = (gameState._fateFreeUsed || 0) + 1;
                }
            }
        }
        gameState._spellCasting = null;
        // 选目标类法术(导弹选敌/滚石选敌/查克拉选择)保留标记不清高亮
        if (!gameState._missileTargeting && !gameState._rollingStoneTargeting && !gameState._chakraTargeting) {
            clearHighlights();
        }
        gameState.selectedUnit = null;
        return;
    }

    // 部署弹框开着时点击棋盘:先关闭(不清选中,让本次点击继续处理--双击可正常触发技能)
    if (!deployModal.classList.contains('hidden')) {
        closeDeployModalFunc();
    }

    // 点击可能落在 .unit 等子元素上,用 closest 向上找到 .cell
    const cell = e.target.closest('.cell');
    if (!cell) return;

    const row = parseInt(cell.dataset.row);
    const col = parseInt(cell.dataset.col);

    // 致盲:只能阻止选中攻击/技能目标,不影响移动
    if (gameState.selectedUnit && gameState.selectedUnit._blindedTurns > 0) {
        const _isTargetCell = cell.classList.contains('sasuke-ult-target') || cell.classList.contains('pierce-target') || cell.classList.contains('tank-target') || cell.classList.contains('attackable') || cell.classList.contains('chakra-target');
        if (_isTargetCell) return;
    }
    // 镜像世界:只有约瑟夫可以操作(其他单位不可选中/移动/施法/部署)
    const _inMirrorView = gameState.mirror && gameState.mirror.active && (gameState.mirror.localView || gameState.mirror.view) === 'mirror';
    if (_inMirrorView) {
        const _clickedU = gameState.units.find(u => u.row === row && u.col === col && !u._removing);
        const _sel = gameState.selectedUnit;
        if (_sel && !_sel.joseph) { clearHighlights(); gameState.selectedUnit = null; return; }
        if (!_sel && _clickedU && !_clickedU.joseph) return;
        if (!_sel && !_clickedU) return;
    }

    // 导弹发射选敌模式:点击攻击力≥5的敌人直接消灭
    if (gameState._missileTargeting) {
        const tU = gameState.units.find(u => u.row === row && u.col === col);
        if (tU && tU.team !== gameState.currentTurn && !tU.ghost && (tU.attack || 0) >= 5 && hasBasicAttack(tU) && cell.classList.contains('tank-target')) {
            missileKill(tU);
        } else {
            gameState._missileTargeting = false;
            clearHighlights();
        }
        return;
    }
    // 滚石选敌模式:点击攻击力≤2的敌人直接消灭
    if (gameState._rollingStoneTargeting) {
        const tU = gameState.units.find(u => u.row === row && u.col === col);
        if (tU && tU.team !== gameState.currentTurn && !tU.ghost && (tU.attack || 0) <= 2 && hasBasicAttack(tU) && cell.classList.contains('tank-target')) {
            rollingStoneKill(tU);
        } else {
            gameState._rollingStoneTargeting = false;
            clearHighlights();
        }
        return;
    }
    // 查克拉选择模式:点击标绿友方单位使用(+2能量)
    if (gameState._chakraTargeting) {
        const tU = gameState.units.find(u => u.row === row && u.col === col);
        if (tU && tU.team === gameState.currentTurn && !tU.chakraCd && cell.classList.contains('chakra-target')) {
            activateChakra(tU);
        }
        gameState._chakraTargeting = false;
        clearHighlights();
        gameState.selectedUnit = null;
        return;
    }
    // 皮尔斯大招选点:点击8格内任意格(队友/敌人/空格)施放5×5普攻
    if (gameState.selectedUnit && gameState.selectedUnit.pierce && gameState.selectedUnit._pierceTargeting) {
        const d = Math.max(Math.abs(row - gameState.selectedUnit.row), Math.abs(col - gameState.selectedUnit.col));
        if (d <= 8 && cell.classList.contains('pierce-target')) {
            pierceSkill(gameState.selectedUnit, row, col);
        } else {
            gameState.selectedUnit._pierceTargeting = false;
            clearHighlights();
            gameState.selectedUnit = null;
        }
        return;
    }
    // 深蓝钩锁选敌:点击10格内敌人拉至身前
    if (gameState.selectedUnit && gameState.selectedUnit.deepBlue && gameState.selectedUnit._hookTargeting) {
        const su = gameState.selectedUnit;
        const tU = gameState.units.find(u => u.row === row && u.col === col);
        if (tU && tU.team !== gameState.currentTurn && !tU.ghost && !tU.building && cell.classList.contains('tank-target')) {
            deepBlueHook(su, tU);
        }
        su._hookTargeting = false;
        clearHighlights();
        gameState.selectedUnit = null;
        return;
    }
    // 深蓝钢刺选点:点击5格内任意格生成5×5钢刺网
    if (gameState.selectedUnit && gameState.selectedUnit.deepBlue && gameState.selectedUnit._spikeTargeting) {
        const d = Math.max(Math.abs(row - gameState.selectedUnit.row), Math.abs(col - gameState.selectedUnit.col));
        if (d <= 5 && cell.classList.contains('pierce-target')) {
            deepBlueSpike(gameState.selectedUnit, row, col);
        } else {
            gameState.selectedUnit._spikeTargeting = false;
            clearHighlights();
            gameState.selectedUnit = null;
        }
        return;
    }
    // 尚博勒视野部署选点:点击8格内空格生成视野精灵
    if (gameState.selectedUnit && gameState.selectedUnit.shangbole && gameState.selectedUnit._spyTargeting) {
        if (cell.classList.contains('pierce-target')) {
            deploySpyEye(gameState.selectedUnit, row, col);
        } else {
            gameState.selectedUnit._spyTargeting = false;
            clearHighlights();
            gameState.selectedUnit = null;
        }
        return;
    }
    // 尚博勒传送部署选点:点击6格内空格生成传送装置
    if (gameState.selectedUnit && gameState.selectedUnit.shangbole && gameState.selectedUnit._teleportTargeting) {
        if (cell.classList.contains('pierce-target')) {
            deployTeleporter(gameState.selectedUnit, row, col);
        } else {
            gameState.selectedUnit._teleportTargeting = false;
            clearHighlights();
            gameState.selectedUnit = null;
        }
        return;
    }
    // 视野精灵攻击选敌:点击4格内敌人(1伤后视野消失,敌下回合移-2)
    if (gameState.selectedUnit && gameState.selectedUnit.spyEye && gameState.selectedUnit._spyTargeting) {
        const tU = gameState.units.find(u => u.row === row && u.col === col);
        if (tU && tU.team !== gameState.selectedUnit.team && !tU.ghost && cell.classList.contains('tank-target')) {
            spyEyeAttack(gameState.selectedUnit, tU);
        } else {
            gameState.selectedUnit._spyTargeting = false;
            clearHighlights();
            gameState.selectedUnit = null;
        }
        return;
    }
    // 死门凯奥义选敌:点击3格内敌人释放奥义
    if (gameState.selectedUnit && gameState.selectedUnit.guyDeathGate && gameState.selectedUnit._guyUltTargeting) {
        const tU = gameState.units.find(u => u.row === row && u.col === col);
        if (tU && tU.team !== gameState.selectedUnit.team && !tU.ghost && cell.classList.contains('tank-target')) {
            if (gameState.selectedUnit._guyUltTargeting === 'night') guyNightGuy(gameState.selectedUnit, tU);
            else guyElephantStomp(gameState.selectedUnit, tU);
        } else {
            gameState.selectedUnit._guyUltTargeting = null;
            clearHighlights();
            gameState.selectedUnit = null;
        }
        return;
    }
    // 神魔降世选点:7格内点击落地(队友/敌人/空格均可)
    if (gameState.selectedUnit && gameState.selectedUnit.lvbu && gameState.selectedUnit._lvbuLanding) {
        if (Math.max(Math.abs(row - gameState.selectedUnit.row), Math.abs(col - gameState.selectedUnit.col)) <= 7 && !isBlueBase(row, col) && !isRedBase(row, col)) {
            lvbuLanding(gameState.selectedUnit, row, col);
        } else {
            gameState.selectedUnit._lvbuLanding = false;
            clearHighlights();
            gameState.selectedUnit = null;
        }
        return;
    }
    // 宇智波佐助:炎遁·加具土命选点(两段黑炎)
    if (gameState.selectedUnit && gameState.selectedUnit.sasuke && gameState.selectedUnit._sasukeFlameStage) {
        const su = gameState.selectedUnit;
        const stage = su._sasukeFlameStage;
        if (cell.classList.contains('pierce-target')) {
            sasukeFlameCast(su, row, col, stage);
        } else {
            su._sasukeFlameStage = 0;
            clearHighlights();
            gameState.selectedUnit = null;
        }
        return;
    }
    // 宇智波佐助:大招选择敌人释放
    if (gameState.selectedUnit && gameState.selectedUnit.sasuke && gameState.selectedUnit._sasukeUltTargeting) {
        const su = gameState.selectedUnit;
        const tU = gameState.units.find(u => u.row === row && u.col === col && u.team !== su.team && !u.ghost && !u._removing);
        su._sasukeUltTargeting = false;
        if (tU && cell.classList.contains('sasuke-ult-target')) {
            sasukeUltimateAt(su, tU);
        } else {
            clearHighlights();
            gameState.selectedUnit = null;
        }
        return;
    }
    // 马斑 破军:选择方向
    if (gameState.selectedUnit && gameState.selectedUnit.madaraMaxEnergy && gameState.selectedUnit._madaraDirMode) {
        const md = gameState.selectedUnit;
        const dr = row - md.row, dc = col - md.col;
        let dirR = 0, dirC = 0;
        if (dr !== 0 && Math.abs(dr) >= Math.abs(dc)) dirR = Math.sign(dr);
        else if (dc !== 0) dirC = Math.sign(dc);
        if ((dirR !== 0 || dirC !== 0) && cell.classList.contains('pierce-target')) {
            madaraPoJunCast(md, dirR, dirC);
        } else {
            md._madaraDirMode = false;
            clearHighlights();
            gameState.selectedUnit = null;
        }
        return;
    }
    // 马斑 乱舞第二段:选4格内敌人
    if (gameState.selectedUnit && gameState.selectedUnit.madaraMaxEnergy && gameState.selectedUnit._madaraStage2Mode) {
        const md = gameState.selectedUnit;
        md._madaraStage2Mode = false;
        if (cell.classList.contains('pierce-target')) madaraLeapPillar(md, { row: row, col: col });
        else { clearHighlights(); gameState.selectedUnit = null; }
        return;
    }
    // 马斑 绝空:跳起后直接点选3格内任意格落下
    if (gameState.selectedUnit && gameState.selectedUnit.madaraMaxEnergy && gameState.selectedUnit._madaraAirborne && !gameState.selectedUnit._madaraStompUsed) {
        const md = gameState.selectedUnit;
        if (performance.now() < (md._madaraStompReadyAt || 0)) return;
        const d = Math.max(Math.abs(row - md.row), Math.abs(col - md.col));
        const _enemyHere = gameState.units.some(x => x.row === row && x.col === col && x.team !== md.team && !x.ghost && !x._removing);
        const _isBase = isBlueBase(row, col) || isRedBase(row, col);
        // 主动选择绝空落(第二段):3格内任意格都可落,敌人所在格也算(落地时把该单位挤到旁边)
        if (md._madaraStompMode) {
            if (!_isBase && d > 0 && d <= 3) { madaraStomp(md, { row: row, col: col }); return; }
            md._madaraStompMode = false;
            clearHighlights();
            gameState.selectedUnit = null;
            return;
        }
        // 空中落点格(空格 / 已普攻后的敌人格)直接落地;其它情况继续走空中普攻
        if (!_isBase && d > 0 && cell.classList.contains('stomp-target')) { madaraStomp(md, { row: row, col: col }); return; }
    }
    // 大守护者 永恒书卷:选友军加圣盾
    if (gameState._guardianMode) {
        const gu = gameState.units.find(u => u.id === gameState._guardianMode);
        const tgt = gameState.units.find(u => u.row === row && u.col === col && gu && u.team === gu.team && !u._removing);
        if (gu && tgt) { guardianCastShield(gu, tgt); }
        else { gameState._guardianMode = null; clearHighlights(); }
        return;
    }
    // 猕猴桃:点击 6 格内格子掷出金箍棒
    if (gameState.selectedUnit && gameState.selectedUnit.kiwi && cell.classList.contains("pierce-target")) {
        kiwiThrow(gameState.selectedUnit, row, col);
        return;
    }
    // 朵莉亚 逐浪:4格内选格跳过去
    if (gameState.selectedUnit && gameState.selectedUnit.doria && gameState._doriaLeapMode) {
        const du = gameState.selectedUnit;
        const dd = Math.max(Math.abs(row - du.row), Math.abs(col - du.col));
        if (!isBlueBase(row, col) && !isRedBase(row, col) && dd > 0 && dd <= 4) { doriaLeap(du, row, col); return; }
        gameState._doriaLeapMode = false;
        clearHighlights();
        gameState.selectedUnit = null;
        return;
    }
    // 朵莉亚 天籁:6格内选友军
    if (gameState.selectedUnit && gameState.selectedUnit.doria && gameState._doriaHeavenMode) {
        const du2 = gameState.selectedUnit;
        const tgt = gameState.units.find(u => u.row === row && u.col === col && u.team === du2.team && !u._removing);
        if (tgt) { doriaHeavenCast(du2, tgt); return; }
        gameState._doriaHeavenMode = false;
        clearHighlights();
        return;
    }
    // 蜂医 激素枪:选4格内单位(敌我均可)
    if (gameState.selectedUnit && gameState.selectedUnit.beeMedic && gameState.selectedUnit._beeHormoneMode) {
        const md = gameState.selectedUnit;
        const tu = gameState.units.find(u => u.row === row && u.col === col && !u.ghost && !u._removing);
        md._beeHormoneMode = false;
        if (tu && cell.classList.contains('sasuke-ult-target')) beeHormoneShoot(md, tu);
        else { clearHighlights(); gameState.selectedUnit = null; }
        return;
    }
    // 蜂医 蜂巢烟雾弹:8格内选点
    if (gameState.selectedUnit && gameState.selectedUnit.beeMedic && gameState.selectedUnit._beeS2Mode) {
        const md = gameState.selectedUnit;
        md._beeS2Mode = false;
        if (cell.classList.contains('pierce-target')) beeDeploySmokeBomb(md, row, col);
        else { clearHighlights(); gameState.selectedUnit = null; }
        return;
    }
    // 齐柏林飞艇 高爆炸弹:选6格内敌方建筑
    if (gameState.selectedUnit && gameState.selectedUnit.zeppelin && gameState.selectedUnit._zepBombMode) {
        const zp = gameState.selectedUnit;
        if (row === zp.row && col === zp.col) {
            zp._zepBombMode = false; clearHighlights(); openZeppelinSkillModal(zp); return;
        }
        const bd = gameState.units.find(u => u.row === row && u.col === col && u.building && u.team !== zp.team && !u.ghost && !u._removing);
        if (bd && cell.classList.contains('pierce-target')) zepDropBomb(zp, bd);
        else { zp._zepBombMode = false; clearHighlights(); gameState.selectedUnit = null; }
        return;
    }
    // 齐柏林飞艇 燃烧弹:选5格内任意格
    if (gameState.selectedUnit && gameState.selectedUnit.zeppelin && gameState.selectedUnit._zepFireMode) {
        const zp = gameState.selectedUnit;
        if (row === zp.row && col === zp.col) {
            zp._zepFireMode = false; clearHighlights(); openZeppelinSkillModal(zp); return;
        }
        zp._zepFireMode = false;
        if (cell.classList.contains('pierce-target')) zepDropFire(zp, row, col);
        else { clearHighlights(); gameState.selectedUnit = null; }
        return;
    }
    // 夏尔2c 野战炮:选8格内任意格
    if (gameState.selectedUnit && gameState.selectedUnit.char2c && gameState.selectedUnit._charSkillMode) {
        const cu = gameState.selectedUnit;
        cu._charSkillMode = false;
        if (cell.classList.contains('pierce-target')) fireCharShell(cu, row, col);
        else { clearHighlights(); gameState.selectedUnit = null; }
        return;
    }
    // 科迪琉斯 暗影世界:选6格内敌人
    if (gameState.selectedUnit && gameState.selectedUnit.cordelius && gameState.selectedUnit._shadowMode) {
        const cu = gameState.selectedUnit;
        const te = gameState.units.find(u => u.row === row && u.col === col && u.team !== cu.team && !u.ghost && !u._removing && !u.building);
        cu._shadowMode = false;
        if (te && cell.classList.contains('sasuke-ult-target')) startShadowWorld(cu, te);
        else { clearHighlights(); gameState.selectedUnit = null; }
        return;
    }
    // 海月 流光:连续选3个目标(可重复)
    if (gameState.selectedUnit && gameState.selectedUnit.haiyue && gameState.selectedUnit._haiyueOrbMode) {
        const hu = gameState.selectedUnit;
        const te = gameState.units.find(u => u.row === row && u.col === col && u.team !== hu.team && !u.ghost && !u._removing);
        if (te) {
            fireHaiyueOrb(hu, te);
            hu._haiyueOrbsLeft--;
            if (hu._haiyueOrbsLeft <= 0) {
                hu._haiyueOrbMode = false;
                hu._haiyueS2Used = true;
                clearHighlights();
                gameState.selectedUnit = null;
            } else {
                clearHighlights();
                gameState.units.forEach(e => {
                    if (e.team === hu.team || e.ghost || e._removing) return;
                    gameState.board[e.row][e.col].classList.add('sasuke-ult-target');
                });
                gameState.selectedUnit = hu;
            }
            syncOnlineNow();
        }
        return;
    }
    // 海月 幻海映月:选5格内敌人
    if (gameState.selectedUnit && gameState.selectedUnit.haiyue && gameState.selectedUnit._haiyueIllusionMode) {
        const hu = gameState.selectedUnit;
        const te = gameState.units.find(u => u.row === row && u.col === col && u.team !== hu.team && !u.ghost && !u._removing);
        const d = te ? Math.max(Math.abs(te.row - hu.row), Math.abs(te.col - hu.col)) : 99;
        if (te && d <= 5) startHaiyueIllusion(hu, te);
        else { hu._haiyueIllusionMode = false; clearHighlights(); gameState.selectedUnit = null; }
        return;
    }
    // 加布里埃尔 震慑弹:选6格内敌人
    if (gameState.selectedUnit && gameState.selectedUnit.gabriel && gameState.selectedUnit._gbS1Mode) {
        const gb = gameState.selectedUnit;
        const te = gameState.units.find(u => u.row === row && u.col === col && u.team !== gb.team && !u.ghost && !u._removing);
        if (te) gbFire1(gb, te);
        else { gb._gbS1Mode = false; clearHighlights(); gameState.selectedUnit = null; }
        return;
    }
    // 加布里埃尔 冷罐:选7格内任意格
    if (gameState.selectedUnit && gameState.selectedUnit.gabriel && gameState.selectedUnit._gbS2Mode) {
        const gb = gameState.selectedUnit;
        if (cell.classList.contains('pierce-target')) gbThrowCan(gb, row, col);
        else { gb._gbS2Mode = false; clearHighlights(); gameState.selectedUnit = null; }
        return;
    }
    // 加布里埃尔 冷凝榴弹:8格内任意格,可连续发射
    if (gameState.selectedUnit && gameState.selectedUnit.gabriel && gameState.selectedUnit._gbS3Mode) {
        const gb = gameState.selectedUnit;
        if (cell.classList.contains('pierce-target')) gbGrenade(gb, row, col);
        else { gb._gbS3Mode = false; clearHighlights(); gameState.selectedUnit = null; }
        return;
    }
    // 太乙 第三只手:选7格内敌人
    if (gameState.selectedUnit && gameState.selectedUnit.taiyi && gameState.selectedUnit._tyS2Mode) {
        const ty = gameState.selectedUnit;
        const te = gameState.units.find(u => u.row === row && u.col === col && u.team !== ty.team && !u.ghost && !u._removing);
        const d = te ? Math.max(Math.abs(te.row - ty.row), Math.abs(te.col - ty.col)) : 99;
        if (te && d <= 7) taiyiGrab(ty, te);
        else { ty._tyS2Mode = false; clearHighlights(); gameState.selectedUnit = null; }
        return;
    }
    // 杨戬 逆转乾坤:选6格内敌人放哮天犬
    if (gameState.selectedUnit && gameState.selectedUnit.yangjian && gameState.selectedUnit._yjS1Mode) {
        const yj = gameState.selectedUnit;
        const te = gameState.units.find(u => u.row === row && u.col === col && u.team !== yj.team && !u.ghost && !u._removing);
        if (te && cell.classList.contains('sasuke-ult-target')) yangjianBite(yj, te);
        else { yj._yjS1Mode = false; clearHighlights(); gameState.selectedUnit = null; }
        return;
    }
    // 杨戬 逆转乾坤第二段:点击被咬住的敌人冲撞(即使中途点过别处也能继续)
    const _dogOwner = gameState.units.find(x => x.yangjian && x._yjDogTargetId && x.currentHp > 0 && !x._removing);
    if (_dogOwner) {
        const te = gameState.units.find(u => u.row === row && u.col === col && u.id === _dogOwner._yjDogTargetId && !u._removing);
        if (te) { yangjianCharge(_dogOwner, te); return; }
    }
    // 千手柱间 树界降临:选5格内敌人
    if (gameState.selectedUnit && gameState.selectedUnit.hashirama && gameState.selectedUnit._hashiBindMode) {
        const hp = gameState.selectedUnit;
        const te = gameState.units.find(u => u.row === row && u.col === col && u.team !== hp.team && !u.ghost && !u._removing);
        if (te && cell.classList.contains('sasuke-ult-target')) hashiBindApply(hp, te);
        else { hp._hashiBindMode = false; clearHighlights(); gameState.selectedUnit = null; }
        return;
    }
    // 夺心护目镜:选3个敌方单位变己方(移到 row/col 定义后)
    if (gameState._fatePick) {
        const tU = gameState.units.find(u => u.row === row && u.col === col);
        if (tU && tU.team !== gameState._fatePickUnit.team && !tU.ghost && !tU._removing && gameState._fatePick.picked < gameState._fatePick.count) {
            // 变己方 + 移回己方半场随机位置
            tU.team = gameState._fatePickUnit.team;
            const team = tU.team;
            for (let a = 0; a < 30; a++) {
                const r = team === 'red' ? 14 + Math.floor(Math.random() * 14) : Math.floor(Math.random() * 14);
                const c = 4 + Math.floor(Math.random() * 16);
                if (isBlueBase(r, c) || isRedBase(r, c)) continue;
                if (gameState.units.some(u => u.id !== tU.id && u.row === r && u.col === c)) continue;
                const oc = gameState.board[tU.row][tU.col];
                const el = oc.querySelector('.unit');
                if (el) { oc.removeChild(el); gameState.board[r][c].appendChild(el); }
                tU.row = r; tU.col = c;
                break;
            }
            renderUnit(tU);
            // 联机实时同步:夺心变己方后对方可见
            syncOnlineNow();
            gameState._fatePick.picked++;
            if (gameState._fatePick.picked >= gameState._fatePick.count) {
                gameState._fatePick = null;
                gameState._fatePickUnit = null;
            }
            clearHighlights();
            if (gameState._fatePick) fateMindGoggles(gameState._fatePickUnit); // 重新标剩余敌人
            else gameState.selectedUnit = null;
            return;
        }
        gameState._fatePick = null;
        gameState._fatePickUnit = null;
        clearHighlights();
        gameState.selectedUnit = null;
        return;
    }
    // 黑绝技能模式:选择6格内敌人,点其他处取消
    if (gameState.selectedUnit && gameState.selectedUnit.blackZetsu && gameState.selectedUnit._zetsuTargeting) {
        const tCellUnit = gameState.units.find(u => u.row === row && u.col === col);
        if (tCellUnit && tCellUnit.team !== gameState.selectedUnit.team && !tCellUnit.ghost) {
            const d = Math.abs(tCellUnit.row - gameState.selectedUnit.row) + Math.abs(tCellUnit.col - gameState.selectedUnit.col);
            if (d <= 6) {
                zetsuJumpAttack(gameState.selectedUnit, tCellUnit);
                return;
            }
        }
        gameState.selectedUnit._zetsuTargeting = false;
        clearHighlights();
        gameState.selectedUnit = null;
        return;
    }
    // 石墙守护:选友军模式(全图友军标红)
    if (gameState._stoneWallTargeting) {
        const tU = gameState.units.find(u => u.row === row && u.col === col);
        if (tU && tU.team === gameState.currentTurn && !tU._removing) {
            applyStoneWall(tU);
        }
        gameState._stoneWallTargeting = false;
        gameState._stoneWallCard = null;
        clearHighlights();
        gameState.selectedUnit = null;
        return;
    }
    // 剩饭法术:选友军模式(全图友军标红)
    if (gameState._leftoverTargeting) {
        const tU = gameState.units.find(u => u.row === row && u.col === col);
        if (tU && tU.team === gameState.currentTurn && !tU._removing) {
            applyLeftover(tU);
        }
        gameState._leftoverTargeting = false;
        gameState._leftoverCard = null;
        clearHighlights();
        gameState.selectedUnit = null;
        return;
    }
    // 病毒式传播:选友军模式(给1个单位狂热)
if (gameState._viralTargeting) {
    const tU = gameState.units.find(u => u.row === row && u.col === col);
    if (tU && tU.team === gameState.currentTurn && !tU._removing) {
        tU._frenzy = true;
        showCritText(tU.row, tU.col, '狂热');
        // 全体友军 +1 攻 / +1 血
        gameState.units.forEach(u => {
            if (!u || u.team !== gameState.currentTurn || u.ghost || u._removing) return;
            u.attack = (u.attack || 0) + 1;
            u.maxHp = (u.maxHp || 1) + 1;
            u.currentHp = (u.currentHp || 1) + 1;
            updateUnitHp(u);
        });
    }
    gameState._viralTargeting = false;
    gameState._viralCard = null;
    clearHighlights();
    gameState.selectedUnit = null;
    return;
}
// 凋零冲撞模式:选择12格内敌人,点其他处取消
    if (gameState.selectedUnit && gameState.selectedUnit.wither && gameState.selectedUnit._witherTargeting) {
        const tCellUnit = gameState.units.find(u => u.row === row && u.col === col);
        if (tCellUnit && tCellUnit.team !== gameState.selectedUnit.team && !tCellUnit.ghost) {
            const dist = Math.max(Math.abs(tCellUnit.row - gameState.selectedUnit.row), Math.abs(tCellUnit.col - gameState.selectedUnit.col));
            if (dist <= 12) {
                witherCharge(gameState.selectedUnit, tCellUnit);
                return;
            }
        }
        gameState.selectedUnit._witherTargeting = false;
        clearHighlights();
        gameState.selectedUnit = null;
        return;
    }
    // 渔夫拉钩模式:选择11格内敌人(非建筑/非飞行),点其他处取消
    if (gameState.selectedUnit && gameState.selectedUnit.fisherman && gameState.selectedUnit._fisherTargeting) {
        const tCellUnit = gameState.units.find(u => u.row === row && u.col === col);
        if (tCellUnit && tCellUnit.team !== gameState.selectedUnit.team && !tCellUnit.ghost && !tCellUnit.building && !tCellUnit.flying) {
            const dist = Math.max(Math.abs(tCellUnit.row - gameState.selectedUnit.row), Math.abs(tCellUnit.col - gameState.selectedUnit.col));
            if (dist <= 11) {
                fishermanHook(gameState.selectedUnit, tCellUnit);
                return;
            }
        }
        gameState.selectedUnit._fisherTargeting = false;
        clearHighlights();
        gameState.selectedUnit = null;
        return;
    }
    // 尤格萨隆·混沌统治选敌模式:点击任意敌人变为己方
    if (gameState.selectedUnit && gameState.selectedUnit.yogg && gameState.selectedUnit._yoggChaosTargeting) {
        const tCellUnit = gameState.units.find(u => u.row === row && u.col === col);
        if (tCellUnit && tCellUnit.team !== gameState.selectedUnit.team && !tCellUnit.ghost && !tCellUnit._removing) {
            yoggChaos(gameState.selectedUnit, tCellUnit);
            return;
        }
        gameState.selectedUnit._yoggChaosTargeting = false;
        clearHighlights();
        gameState.selectedUnit = null;
        return;
    }
    // 治疗精灵:点击10格内任意单位(友方/敌方)跳向目标
    if (gameState.selectedUnit && gameState.selectedUnit.healFairy) {
        const tf = gameState.units.find(u => u.row === row && u.col === col);
        if (tf && tf.id !== gameState.selectedUnit.id) {
            const dd = Math.max(Math.abs(tf.row - gameState.selectedUnit.row), Math.abs(tf.col - gameState.selectedUnit.col));
            if (dd <= 2) {
                healFairyJump(gameState.selectedUnit, tf);
                return;
            }
        }
        clearHighlights();
        gameState.selectedUnit = null;
        return;
    }
    // 解斑:木龙之术选敌(3×8范围)
    if (gameState.selectedUnit && gameState.selectedUnit.madaraSolve && gameState.selectedUnit._solvePhase === 'dragon') {
        const tU = gameState.units.find(u => u.row === row && u.col === col);
        if (tU && tU.team !== gameState.selectedUnit.team && !tU.ghost) {
            const dR = Math.abs(tU.row - gameState.selectedUnit.row), dC = Math.abs(tU.col - gameState.selectedUnit.col);
            if (dR <= 8 && dC <= 1) {
                solveWoodDragon(gameState.selectedUnit, tU);
                return;
            }
        }
        gameState.selectedUnit._solvePhase = null;
        document.querySelectorAll('.dragon-range').forEach(el => el.remove());
        clearHighlights();
        gameState.selectedUnit = null;
        return;
    }
    // 解斑:终极奥义选敌(6格内)
    if (gameState.selectedUnit && gameState.selectedUnit.madaraSolve && gameState.selectedUnit._solvePhase === 'meteor') {
        const tU = gameState.units.find(u => u.row === row && u.col === col);
        if (tU && tU.team !== gameState.selectedUnit.team && !tU.ghost) {
            const dM = Math.max(Math.abs(tU.row - gameState.selectedUnit.row), Math.abs(tU.col - gameState.selectedUnit.col));
            if (dM <= 6) {
                solveUltimateAttack(gameState.selectedUnit, tU);
                return;
            }
        }
        gameState.selectedUnit._solvePhase = null;
        clearHighlights();
        gameState.selectedUnit = null;
        return;
    }
    // 点击镜的分身:互换位置
    const cloneOwner = gameState.units.find(u => u.mirror && u._mirrorClone && u._mirrorClone.row === row && u._mirrorClone.col === col);
    if (cloneOwner) {
        mirrorSwapWithClone(cloneOwner);
        return;
    }
    // 镜技能:换位阶段--直接点击定身敌人即可换位(无需先选中镜本体)
    const activeMirror = gameState.units.find(u => u.mirror && u._mirrorSkillTargetId);
    if (activeMirror) {
        const tgt = gameState.units.find(u => u.id === activeMirror._mirrorSkillTargetId);
        if (tgt && tgt.row === row && tgt.col === col && !tgt._removing && !tgt.ghost) {
            mirrorSwapOnce(activeMirror);
            return;
        }
    }
    // 镜技能:选敌阶段点击敌人(4格内)
    if (gameState.selectedUnit && gameState.selectedUnit.mirror && gameState.selectedUnit._mirrorSkillMode) {
        const tCellUnit2 = gameState.units.find(u => u.row === row && u.col === col);
        if (tCellUnit2 && tCellUnit2.team !== gameState.selectedUnit.team && !tCellUnit2.ghost) {
            const dd = Math.max(Math.abs(tCellUnit2.row - gameState.selectedUnit.row), Math.abs(tCellUnit2.col - gameState.selectedUnit.col));
            if (dd <= 4) {
                mirrorSkillStart(gameState.selectedUnit, tCellUnit2);
                return;
            }
        }
        gameState.selectedUnit._mirrorSkillMode = false;
        clearHighlights();
        gameState.selectedUnit = null;
        return;
    }
    // 天鹰火炮攻击:点击标红敌人直接开炮(不需双击;开启且本回合次数未用完)
    if (gameState.selectedUnit && gameState.selectedUnit.eagleArtillery && gameState.selectedUnit._eagleActive && (gameState.selectedUnit._eagleAttacks || 0) < 3) {
        if (cell.classList.contains('tank-target')) {
            eagleArtilleryAttack(gameState.selectedUnit, { row: row, col: col });
            return;
        }
    }
    // 战车攻击模式:选择导弹目标(标红敌人),点其他处取消
    if (gameState.selectedUnit && gameState.selectedUnit.tank && gameState.selectedUnit._targeting) {
        const tCellUnit = gameState.units.find(u => u.row === row && u.col === col);
        if (tCellUnit && tCellUnit.team !== gameState.selectedUnit.team && !tCellUnit.ghost) {
            markMissileTarget(gameState.selectedUnit, tCellUnit);
        } else {
            gameState.selectedUnit._targeting = false;
            clearHighlights();
            gameState.selectedUnit = null;
        }
        return;
    }
    // 天鹰火炮攻击模式:点击标红敌人开炮
    if (gameState.selectedUnit && gameState.selectedUnit.eagleArtillery && gameState.selectedUnit._eagleTargeting) {
        if (cell.classList.contains('tank-target')) {
            eagleArtilleryAttack(gameState.selectedUnit, { row: row, col: col });
        } else {
            gameState.selectedUnit._eagleTargeting = false;
            clearHighlights();
            gameState.selectedUnit = null;
        }
        return;
    }

    // 死门凯·天驱:点击5格内任意格冲刺
    if (gameState.selectedUnit && gameState.selectedUnit._guySkyTargeting) {
        const gu = gameState.selectedUnit;
        const d = Math.max(Math.abs(row - gu.row), Math.abs(col - gu.col));
        if (d >= 1 && d <= 5) {
            guySkyDrive(gu, row, col);
        } else {
            gu._guySkyTargeting = false;
            clearHighlights();
            gameState.selectedUnit = null;
        }
        return;
    }
    // 脑机特工·麻醉毒针:点6格内敌人
    if (gameState.selectedUnit && gameState.selectedUnit._agentSleepTargeting) {
        const ag = gameState.selectedUnit;
        const e = gameState.units.find(u => u.row === row && u.col === col && u.team !== ag.team && !u.ghost && !u._removing);
        if (e && Math.max(Math.abs(e.row - ag.row), Math.abs(e.col - ag.col)) <= 6) {
            fireAgentNeedle(ag, e);
        } else {
            ag._agentSleepTargeting = false;
            clearHighlights();
            gameState.selectedUnit = null;
        }
        return;
    }
    // 部署模式(已选择卡牌后,再次点击格子部署--作为备用入口)
    if (gameState.deployMode && gameState.deployPosition !== null) {
        // 检查是否可部署(矿工/法术卡全图可部署)
        const card = gameState.battleDeck[gameState.deployPosition];
        const isMiner = card && (card.miner || card.spell);
        let isValidPosition;
        if (isMiner) {
            isValidPosition = !isBlueBase(row, col) && !isRedBase(row, col);
        } else if (gameState.currentTurn === 'red') {
            isValidPosition = row >= 14 && !isRedBase(row, col);
        } else {
            isValidPosition = row <= 13 && !isBlueBase(row, col);
        }

        if (isValidPosition) {
            const unitAtPos = gameState.units.find(u => u.row === row && u.col === col);
            if (!unitAtPos || card.spell) {
                // 同名英雄唯一:场上已有存活同名单位则不能部署(脱困古神·尤格-萨隆;雷诺家族互斥)
                if (isUniqueGroupBlocked(card)) {
                    showHeroDeployText({ row, col, team: gameState.currentTurn }, '已有同名单位存活', '#e74c3c', 1200);
                    gameState.deployMode = false;
                    gameState.deployPosition = null;
                    return;
                }
                deployUnit(row, col);
                closeDeployModalFunc();
                return;
            }
        }
        // 无法部署(有单位挡着等):清残留但不 return--继续走正常点击逻辑(选中/双击技能)
        gameState.deployMode = false;
        gameState.deployPosition = null;
    }

    // 行动模式 - 点击选中的单位可以移动到的格子
    if (gameState.selectedUnit && cell.classList.contains('movable')) {
        moveUnit(row, col);
        clearHighlights();
        gameState.selectedUnit = null;
        return;
    }

    // 行动模式 - 点击可攻击的目标
    if (gameState.selectedUnit && cell.classList.contains('attackable')) {
        // 额外检查:目标是否在敌方烟雾中
        if (isCellSmokedFor(row, col, gameState.currentTurn)) {
            clearHighlights();
            gameState.selectedUnit = null;
            return;
        }
        // 攻击钢刺网:点击敌方网内任意格(网掉血;格上有网方单位则同时受攻击伤害)
        const atkVal = gameState.selectedUnit.attack || 1;
        const spikeNet = gameState.spikeNets.find(n => n.team !== gameState.currentTurn && Math.abs(n.row - row) <= 2 && Math.abs(n.col - col) <= 2);
        if (spikeNet) {
            const netUnit = gameState.units.find(u => u.row === row && u.col === col && u.team === spikeNet.team && !u._removing);
            if (netUnit) {
                // 网内格有网方单位:单位与网同时受伤害(单位走正常攻击结算)
                attackUnit(netUnit);
                hitSpikeNet(spikeNet, atkVal);
            } else {
                hitSpikeNet(spikeNet, atkVal);
                gameState.attackedUnits.add(gameState.selectedUnit.id);
                gameState.selectedUnit.lastMoveDist = 0;
            }
            clearHighlights();
            gameState.selectedUnit = null;
            return;
        }
        const targetUnit = gameState.units.find(u => u.row === row && u.col === col);
        const atkFrom = gameState.selectedUnit ? { r: gameState.selectedUnit.row, c: gameState.selectedUnit.col } : null;
        if (targetUnit && targetUnit.team !== gameState.currentTurn) {
            attackUnit(targetUnit);
        } else if (gameState.selectedUnit.team === 'red' && isBlueBase(row, col)) {
            // 红方攻击蓝方大本营:该格有英雄则打英雄,否则打大本营
            const baseHero = gameState.units.find(u => u.heroUnit && u.team === 'blue' && u.row === row && u.col === col && !u._removing);
            if (baseHero) attackUnit(baseHero); else attackBase(true);
        } else if (gameState.selectedUnit.team === 'blue' && isRedBase(row, col)) {
            // 蓝方攻击红方大本营:该格有英雄则打英雄,否则打大本营
            const baseHero2 = gameState.units.find(u => u.heroUnit && u.team === 'red' && u.row === row && u.col === col && !u._removing);
            if (baseHero2) attackUnit(baseHero2); else attackBase(false);
        }
        // 联机:攻击特效事件(对面看到攻击动画)
        if (gameState.onlineMode && atkFrom && targetUnit && typeof ws !== 'undefined' && ws && ws.readyState === 1) {
            ws.send(JSON.stringify({ type: 'fx', fx: { kind: 'attack', fromR: atkFrom.r, fromC: atkFrom.c, toR: targetUnit.row, toC: targetUnit.col } }));
        }
        // 联机实时同步:攻击后立即同步(对面实时看到血量变化)
        syncOnlineNow();
        clearHighlights();
        // 攻击后若还有移动力,保留选中,方便直接点地板移动(击杀单位后也不会卡住)
        const atkUnit = gameState.selectedUnit;
        const moveLeft = atkUnit ? ((atkUnit.moveRange || 0) - (gameState.moveUsed[atkUnit.id] || 0) - (atkUnit._hashiSlow || 0)) : 0;
        if (atkUnit && atkUnit.inMusou) {
            gameState.selectedUnit = atkUnit;
            showActionMode(atkUnit);
        } else if (atkUnit && gameState.units.includes(atkUnit) && !atkUnit._removing && atkUnit.currentHp > 0 &&
            moveLeft > 0 && !atkUnit.frozen && !atkUnit.stunned && !atkUnit.treeBound) {
            gameState.selectedUnit = atkUnit;
            showActionMode(atkUnit);
        } else {
            gameState.selectedUnit = null;
        }
        return;
    }

    // 点击己方单位进入行动模式
    const clickedUnit = gameState.units.find(u => u.row === row && u.col === col);
    if (clickedUnit && clickedUnit.team === gameState.currentTurn) {
        // 视野精灵:单击选中即进入攻击模式(选4格内敌人,一次性攻击)
        if (clickedUnit.spyEye && !clickedUnit._spyTargeting) {
            gameState.selectedUnit = clickedUnit;
            enterSpyEyeTarget(clickedUnit);
            return;
        }
        if (clickedUnit.frozen || clickedUnit.galeReviving) {
            // 解斑:冰冻/树缠时可双击开启特殊须佐(不耗能,一局一次)
            if (clickedUnit.madaraSolve && !clickedUnit._susanooActive && (clickedUnit.frozen || clickedUnit.treeBound) && !clickedUnit._solveSpecialUsed) {
                if (clickedUnit === gameState.selectedUnit) {
                    solveActivateSusanoo(clickedUnit, true);
                    return;
                }
                // 第一次点击:仅选中(等待第二次点击触发)
                gameState.selectedUnit = clickedUnit;
                showActionMode(clickedUnit);
                return;
            }
            clearHighlights();
            gameState.selectedUnit = null;
            return;
        }
        // 黑绝:选中黑绝后点击2格内队友 → 直接附身(不弹部署框)
        if (gameState.selectedUnit && gameState.selectedUnit.blackZetsu && !gameState.selectedUnit._possessed && gameState.selectedUnit.team === gameState.currentTurn) {
            const tU = gameState.units.find(u => u.row === row && u.col === col);
            if (tU && tU.team === gameState.currentTurn && tU.id !== gameState.selectedUnit.id && !tU._possessed && !tU.blackZetsu) {
                const d = Math.max(Math.abs(tU.row - gameState.selectedUnit.row), Math.abs(tU.col - gameState.selectedUnit.col));
                if (d <= 2) {
                    possessUnit(gameState.selectedUnit, tU);
                    // 黑绝本体消失(已附身;队友死亡时黑绝会回归)
                    const zEl = gameState.board[gameState.selectedUnit.row][gameState.selectedUnit.col].querySelector('.unit');
                    if (zEl) zEl.remove();
                    gameState.units = gameState.units.filter(u => u.id !== gameState.selectedUnit.id);
                    gameState.selectedUnit = null;
                    clearHighlights();
                    return;
                }
            }
        }
        // 冰冻/定身单位双击不能使用技能和查克拉
        if (clickedUnit.frozen || clickedUnit.stunned) {
            clearHighlights();
            gameState.selectedUnit = clickedUnit;
            showActionMode(clickedUnit);
            return;
        }
        // Pain 能力激活:再次点击已选中的 Pain
        if (clickedUnit.shinraRange && clickedUnit === gameState.selectedUnit) {
            activatePainAbility(clickedUnit);
            return;
        }
        // 解斑:双击技能(能量/须佐/木龙/火遁/特殊须佐)
        if (clickedUnit.madaraSolve && clickedUnit === gameState.selectedUnit) {
            activateSolveAbility(clickedUnit);
            return;
        }
        // 朵莉亚:双击打开技能栏
        if (clickedUnit.doria && clickedUnit === gameState.selectedUnit) {
            openDoriaSkillModal(clickedUnit);
            return;
        }
        // 英雄:双击打开技能栏
        if (clickedUnit.heroUnit && clickedUnit === gameState.selectedUnit) {
            openHeroSkillModal(clickedUnit);
            return;
        }
        // 马斑:双击显示技能栏(含天下无双,需手动点击释放)
        if (clickedUnit.madaraMaxEnergy && clickedUnit === gameState.selectedUnit) {
            openMadaraSkillModal(clickedUnit);
            return;
        }
        // 冰川菇:双击爆发并自毁
        if (clickedUnit.glacierShroom && clickedUnit === gameState.selectedUnit && !clickedUnit._glacierBurst) {
            glacierBurst(clickedUnit);
            removeUnit(clickedUnit);
            return;
        }
        // 神风特攻机:双击显示技能栏
        if (clickedUnit.kamikaze && clickedUnit === gameState.selectedUnit) {
            openKamikazeSkillModal(clickedUnit);
            return;
        }
        // 蜂医:双击显示技能栏
        if (clickedUnit.beeMedic && clickedUnit === gameState.selectedUnit) {
            openBeeMedicSkillModal(clickedUnit);
            return;
        }
        // 齐柏林飞艇:双击显示技能栏
        if (clickedUnit.zeppelin && clickedUnit === gameState.selectedUnit) {
            openZeppelinSkillModal(clickedUnit);
            return;
        }
        // 铠大招:双击激活不灭魔躯(冷却结束且未激活时可用)
        if (clickedUnit.kaiShurikenRange && clickedUnit === gameState.selectedUnit && !clickedUnit.kaiUltActive && (clickedUnit.kaiUltCooldown||0) === 0) {
            activateKaiUlt(clickedUnit);
            return;
        }
        // 厂长双击召唤木炭
        if (clickedUnit.percentAttack && clickedUnit === gameState.selectedUnit && (clickedUnit.charcoalCount||0) < (clickedUnit.charcoalMax||2)) {
            summonCharcoal(clickedUnit);
            return;
        }
        // 毁灭菇:己方回合双击引爆(9×9爆炸+留弹坑)
        if (clickedUnit.doomShroom && clickedUnit === gameState.selectedUnit && !clickedUnit._doomExploded) {
            doomShroomExplode(clickedUnit);
            return;
        }
        // 精英骑士:双击释放技能(7×7金色法阵嘲讽+3伤护盾,冷却2个己方回合)
        if (clickedUnit.eliteKnight && clickedUnit === gameState.selectedUnit && !clickedUnit._tauntSkillCd) {
            activateEliteKnightSkill(clickedUnit);
            return;
        }
        // 渔夫:双击进入拉钩模式(11格内非建筑非飞行敌人)
        if (clickedUnit.fisherman && clickedUnit === gameState.selectedUnit && !clickedUnit._fisherTargeting) {
            clickedUnit._fisherTargeting = true;
            enterFisherTargetMode(clickedUnit);
            return;
        }
        // 尤格萨隆:双击弹技能框(每回合限用1个技能;三个都用完后不再弹,只能普攻)
        if (clickedUnit.yogg && clickedUnit === gameState.selectedUnit && !clickedUnit._yoggSkillUsedThisTurn && ((clickedUnit._yoggSkill1Used||0) + (clickedUnit._yoggSkill2Used||0) + (clickedUnit._yoggSkill3Used||0) < 3)) {
            openYoggSkillModal(clickedUnit);
            return;
        }
        // 吕布:双击弹技能栏(三技能每回合各一次,用完仍可普攻)
        if (clickedUnit.lvbu && clickedUnit === gameState.selectedUnit) {
            openLvbuSkillModal(clickedUnit);
            return;
        }
        // 宇智波佐助[须佐能乎]:双击弹技能栏
        if (clickedUnit.sasuke && clickedUnit === gameState.selectedUnit) {
            openSasukeSkillModal(clickedUnit);
            return;
        }
        // 小王子:双击召唤皇家护卫冲锋
        if (clickedUnit.prince && clickedUnit === gameState.selectedUnit) {
            princeSkill(clickedUnit);
            return;
        }
        // 迈特凯·死门:双击释放奥义(3格内有敌人;爆衣+4能量弹技能框)
        if (clickedUnit.guyDeathGate && clickedUnit === gameState.selectedUnit) {
            if (guyDoubleClick(clickedUnit)) return;
        }
        // 疾风双击紧急回避
        if (clickedUnit._isGale && clickedUnit === gameState.selectedUnit && !clickedUnit.galeSkillActive && (clickedUnit.galeSkillCD||0) === 0) {
            activateGaleSkill(clickedUnit);
            return;
        }
        // 条子双击召唤警察
        if (clickedUnit.copSpawn && clickedUnit === gameState.selectedUnit) {
            spawnCops(clickedUnit);
            return;
        }
        // 艾琳技能:计数≥6双击激活
        if (clickedUnit.erin && clickedUnit === gameState.selectedUnit && !clickedUnit.erinSkillActive && (clickedUnit.erinCount||0) >= 6) {
            activateErinSkill(clickedUnit);
            return;
        }
        // 杨戬:双击打开技能栏
        // 加布里埃尔:双击打开技能栏
        if (clickedUnit.cyberAgent && clickedUnit === gameState.selectedUnit && clickedUnit._agentTier === 1000) {
        openAgentSkillModal(clickedUnit);
        return;
    }
if (clickedUnit.gabriel && clickedUnit === gameState.selectedUnit) {
            openGabrielSkillModal(clickedUnit);
            return;
        }
        // 太乙真人:双击打开技能栏
        if (clickedUnit.taiyi && clickedUnit === gameState.selectedUnit) {
            openTaiyiSkillModal(clickedUnit);
            return;
        }
        if (clickedUnit.yangjian && clickedUnit === gameState.selectedUnit) {
            // 根源之目连发:技能栏放过后,继续点击杨戬即可释放下一段
            if (clickedUnit._yjLaserChain && (clickedUnit._yjS3Stage || 0) < 3) {
                yangjianSkill3(clickedUnit);
                return;
            }
            openYangjianSkillModal(clickedUnit);
            return;
        }
        // 海月:双击打开技能栏
        if (clickedUnit.haiyue && clickedUnit === gameState.selectedUnit) {
            openHaiyueSkillModal(clickedUnit);
            return;
        }
        // 千手柱间:双击打开技能栏(木人/树界/火之意志)
        if (clickedUnit.hashirama && clickedUnit === gameState.selectedUnit) {
            openHashiramaSkillModal(clickedUnit);
            return;
        }
        // 风暴龙王:双击打开技能栏
        if (clickedUnit.stormDragon && clickedUnit === gameState.selectedUnit) {
            openStormDragonModal(clickedUnit);
            return;
        }
        // 约瑟夫:双击打开技能栏(进入镜像)
        if (clickedUnit.joseph && clickedUnit === gameState.selectedUnit) {
            openJosephModal(clickedUnit);
            return;
        }
        // 科迪琉斯:双击进入暗影选敌
        if (clickedUnit.cordelius && clickedUnit === gameState.selectedUnit) {
            cordeliusShadowMode(clickedUnit);
            return;
        }
        // 夏尔2c:双击打开技能栏
        if (clickedUnit.char2c && clickedUnit === gameState.selectedUnit) {
            openChar2cModal(clickedUnit);
            return;
        }
        // 镜:双击开启镜像法阵(4格内有敌人)
        if (clickedUnit.mirror && clickedUnit === gameState.selectedUnit && !clickedUnit._mirrorSkillCd && !clickedUnit._mirrorSkillMode && !clickedUnit._mirrorSkillTargetId) {
            const hasEnemy4 = gameState.units.some(e => e.team !== clickedUnit.team && !e.ghost && Math.max(Math.abs(e.row - clickedUnit.row), Math.abs(e.col - clickedUnit.col)) <= 4);
            if (hasEnemy4) {
                clickedUnit._mirrorSkillMode = true;
                enterMirrorSkillMode(clickedUnit);
                return;
            } else if (!clickedUnit._mirrorSkillCd) {
                showHeroDeployText(clickedUnit, '4格内无敌人', '#888888', 1000);
            }
        }
        // 精英冰人:双击制造冰场(5×5,随自身移动)
        if (clickedUnit.eliteIce && clickedUnit === gameState.selectedUnit && !clickedUnit._iceSkillActive) {
            activateEliteIceSkill(clickedUnit);
            return;
        }
        // 天鹰火炮:双击进入攻击模式(开启且本回合次数未用完)
        if (clickedUnit.eagleArtillery && clickedUnit === gameState.selectedUnit && clickedUnit._eagleActive && (clickedUnit._eagleAttacks || 0) < 3) {
            enterEagleTargetMode(clickedUnit);
            return;
        }
        // 黑绝技能:双击进入跳跃爆炸模式(6格,一回合一次)
        if (clickedUnit.blackZetsu && clickedUnit === gameState.selectedUnit && !clickedUnit._zetsuSkillUsed && !clickedUnit._zetsuTargeting) {
            clickedUnit._zetsuTargeting = true;
            enterZetsuSkillMode(clickedUnit);
            return;
        }
        // 凋零:半血以下双击进入冲撞模式(12格)
        if (clickedUnit.wither && clickedUnit === gameState.selectedUnit && (clickedUnit.currentHp || 0) <= (clickedUnit.maxHp || 8) / 2 && !clickedUnit._witherCharged && !clickedUnit._witherTargeting) {
            clickedUnit._witherTargeting = true;
            enterWitherChargeMode(clickedUnit);
            return;
        }
        // 战车双击:进入攻击模式(全图标红选导弹目标,不显示字)
        if (clickedUnit.tank && clickedUnit === gameState.selectedUnit && !clickedUnit._targeting) {
            clickedUnit._targeting = true;
            enterTankTargetMode(clickedUnit);
            return;
        }
        // 皮尔斯:双击进入选点模式(8格内任意格,大招冷却2个己方回合)
        if (clickedUnit.pierce && clickedUnit === gameState.selectedUnit && !clickedUnit._pierceTargeting) {
            pierceDoubleClick(clickedUnit);
            return;
        }
        // 深蓝:双击弹技能栏(钩锁/钢刺)
        if (clickedUnit.deepBlue && clickedUnit === gameState.selectedUnit) {
            openDeepBlueSkillModal(clickedUnit);
            return;
        }
        // 精英气球兵:周围4格内有敌人时双击召唤骷髅(每只气球兵全局一次)
        if (clickedUnit.balloon && clickedUnit === gameState.selectedUnit && !clickedUnit._skullUsed) {
            const hasEnemy4 = gameState.units.some(e => e.team !== clickedUnit.team && !e.ghost && Math.max(Math.abs(e.row - clickedUnit.row), Math.abs(e.col - clickedUnit.col)) <= 4);
            if (hasEnemy4) {
                balloonSkeletonSkill(clickedUnit);
            } else {
                showHeroDeployText(clickedUnit, '4格内无敌人', '#888888', 1000);
            }
            return;
        }
        // 尚博勒:双击弹技能栏(手枪/视野/传送/狙击枪)
        if (clickedUnit.shangbole && clickedUnit === gameState.selectedUnit) {
            openShangboleSkillModal(clickedUnit);
            return;
        }
        // 视野精灵:双击进入攻击模式(选4格内敌人)
        if (clickedUnit.spyEye && clickedUnit === gameState.selectedUnit && !clickedUnit._spyTargeting) {
            enterSpyEyeTarget(clickedUnit);
            return;
        }
        // 传送装置:双击使尚博勒传送至装置前方
        if (clickedUnit.teleporter && clickedUnit === gameState.selectedUnit) {
            teleportShangbole(clickedUnit);
            return;
        }
        clearHighlights();
        gameState.selectedUnit = clickedUnit;
        showActionMode(clickedUnit);
        return;
    }

    // 点击空白格子进入部署模式(手牌有法术卡时,有单位的格子也可施放法术)
    const hasUnit = gameState.units.some(u => u.row === row && u.col === col);
    const hasSpellCard = gameState.battleDeck.some(c => c.spell);
    if (!hasUnit || (hasUnit && hasSpellCard)) {
        // 检查是否可部署(矿工/法术卡全图可部署,除大本营12格)
        const hasMiner = gameState.battleDeck.some(c => c.miner);
        const hasSpell = gameState.battleDeck.some(c => c.spell);
        let isInOwnZone;
        if (hasMiner || hasSpell) {
            isInOwnZone = !isBlueBase(row, col) && !isRedBase(row, col);
        } else if (gameState.currentTurn === 'red') {
            isInOwnZone = row >= 14 && !isRedBase(row, col);
        } else {
            isInOwnZone = row <= 13 && !isBlueBase(row, col);
        }

        if (isInOwnZone) {
            openDeployModal(row, col);
        }
    }

    // 清除选择
    clearHighlights();
    gameState.selectedUnit = null;
}

// 初始界面装饰图片:棋盘左右两侧错落排列,避开标题和按钮
(function() {
    const decor = document.getElementById('startDecor');
    if (!decor) return;
    const total = 18;
    function placeImages() {
        const bp = document.querySelector('.board-preview');
        const h1 = document.querySelector('#startScreen h1');
        const btns = document.querySelector('#startScreen .buttons');
        if (!bp || !h1 || !btns) { setTimeout(placeImages, 100); return; }
        const pr = decor.parentElement.getBoundingClientRect();
        const br = bp.getBoundingClientRect();
        const hr = h1.getBoundingClientRect();
        const bur = btns.getBoundingClientRect();
        const leftEdge = (br.left - pr.left) / pr.width * 100;
        const rightEdge = (br.right - pr.left) / pr.width * 100;
        const topSafe = (hr.bottom - pr.top) / pr.height * 100 + 7;
        const botSafe = (bur.top - pr.top) / pr.height * 100 - 7;
        const span = botSafe - topSafe;
        const perSide = total / 2;
        for (let i = 0; i < total; i++) {
            const img = document.createElement('img');
            img.src = 'images/img' + (i + 1) + '.png';
            img.onerror = () => { img.style.display = 'none'; };
            img.className = 'start-decor-img';
            const isLeft = i < perSide;
            const idx = isLeft ? i : i - perSide;
            const cy = topSafe + (idx + 0.5) * span / perSide;
            const layer = idx % 3;
            const offX = layer * 2.5;
            const cx = isLeft ? leftEdge - 2 - offX : rightEdge + 2 + offX;
            img.style.left = Math.max(2, Math.min(98, cx)) + '%';
            img.style.top = Math.max(2, Math.min(98, cy)) + '%';
            img.style.transform = 'translate(' + (isLeft ? '-100%' : '0%') + ', -50%) rotate(' + ((i % 5 - 2) * 3) + 'deg)';
            img.style.opacity = '0.92';
            decor.appendChild(img);
        }
    }
    setTimeout(placeImages, 200);
})();

// 卡牌信息按钮:打开棋盘单位卡牌信息面板(去重显示,点卡显示信息框)
const unitInfoBtnEl = document.getElementById('unitInfoBtn');
const boardUnitModalEl = document.getElementById('boardUnitModal');
const boardUnitListEl = document.getElementById('boardUnitList');
const closeBoardUnitModalEl = document.getElementById('closeBoardUnitModal');
if (unitInfoBtnEl) unitInfoBtnEl.addEventListener('click', () => {
    if (!boardUnitListEl) return;
    boardUnitListEl.innerHTML = '';
    const seen = new Set();
    gameState.units.forEach(u => {
        const cid = u.cardId || u.id;
        if (seen.has(cid)) return;
        seen.add(cid);
        const card = (typeof cardLibrary !== 'undefined' && cardLibrary) ? cardLibrary.find(c => c.id === cid) : null;
        const item = document.createElement('div');
        item.className = 'board-unit-card';
        const title = document.createElement('div');
        title.textContent = (card ? card.name : u.name) + '  (攻击:' + (u.attack || 0) + ' 血:' + (u.currentHp || 0) + '/' + (u.maxHp || 0) + ' 移动:' + (u.moveRange || 0) + ' 攻距:' + (u.attackRange || 0) + ')'
        item.appendChild(title);
        const desc = document.createElement('div');
        desc.className = 'board-unit-desc';
        desc.textContent = (card && card.description) ? card.description : '';
        item.appendChild(desc);
        const feats = [];
        if (u.armorPen) feats.push(u.armorPen >= 999 ? '穿甲无限' : '穿甲:' + u.armorPen);
        if (u.splashRadius) feats.push('溅射:' + u.splashRadius + '格');
        if (u.critChance) feats.push('暴击 ' + Math.round(u.critChance * 100) + '%');
        if (u.chargeDamage) feats.push('冲锋≥' + (u.chargeMove || 0) + '格 伤' + u.chargeDamage);
        if (u.rangedCrit) feats.push('远程首击暴击×2');
        if (u.armor) feats.push('护甲:' + u.armor);
        if (feats.length) {
            const f = document.createElement('div');
            f.className = 'board-unit-desc';
            f.textContent = '特性: ' + feats.join(' | ');
            item.appendChild(f);
        }
        item.addEventListener('click', () => {
            showUnitInfo(u, true);
            if (boardUnitModalEl) boardUnitModalEl.classList.add('hidden');
        });
        boardUnitListEl.appendChild(item);
    });
    if (boardUnitModalEl) boardUnitModalEl.classList.remove('hidden');
});
if (closeBoardUnitModalEl) closeBoardUnitModalEl.addEventListener('click', () => {
    if (boardUnitModalEl) boardUnitModalEl.classList.add('hidden');
});

// 联机操作限制:非自己回合禁止操作(统一拦截)
function canActNow() {
    if (gameState._meteorAnimating) return false;
    return !(gameState.onlineMode && gameState.currentTurn !== onlineTeam);
}

// 显示行动模式
function showActionMode(unit) {
    // 单击选中时:棋盘右侧显示卡牌信息框(统一兜底,覆盖所有选中路径)
    showUnitInfo(unit, true);
    if (gameState.mirror && gameState.mirror.active && (gameState.mirror.localView || gameState.mirror.view) === 'mirror') {
        if (gameState.currentTurn !== gameState.mirror.team) return;
        if (gameState.onlineMode && typeof onlineTeam !== 'undefined' && onlineTeam !== gameState.mirror.team) return;
        if (!unit.joseph) return;
    }
    if (gameState.shadow && gameState.shadow.active && (gameState.shadow.localView || gameState.shadow.view) === 'shadow') {
        if (gameState.currentTurn !== gameState.shadow.team) return;
        if (!unit.cordelius) return;
    }
    // 冰冻/定身/睡眠/黑棒无法行动
    if (unit.frozen || unit.stunned || unit._asleep || unit._blackRod) return;
    // 被击倒:本回合无法行动(敌方回合结束才站起)
    if (unit._knockedDown) {
        showHeroDeployText(unit, '被击倒', '#3498db', 800);
        return;
    }

    // 猕猴桃:单击显示 6 格内任意格作为掷棒落点
    if (unit.kiwi) {
        if (!gameState.attackedUnits.has(unit.id)) kiwiMarkTargets(unit);
        return;
    }
    // 天鹰火炮:未开启不显示任何攻击目标;开启后单击显示可攻击目标(全图、自身5×5盲区外)
    if (unit.eagleArtillery) {
        if (unit._eagleActive && (unit._eagleAttacks || 0) < 3) markEagleTargets(unit);
        return;
    }
    // 疯狂大炮:每回合可直接攻击一次大本营(不消耗普攻),基地始终高亮(无论普攻是否已用)
    if (unit.crazyCannon && !unit._ccBaseAttacked) {
        for (let r = 0; r < BOARD_ROWS; r++) {
            for (let c = 0; c < BOARD_COLS; c++) {
                const _cell = gameState.board[r] && gameState.board[r][c];
                if (!_cell) continue;   // 金铲铲的棋盘比普通模式小,外层循环不能越界
                if (unit.team === 'red' && isBlueBase(r, c)) _cell.classList.add('attackable');
                if (unit.team === 'blue' && isRedBase(r, c)) _cell.classList.add('attackable');
            }
        }
    }
    // 显示可移动范围(只要还有剩余移动点数;被巡视者咬住无法移动)
    const used = gameState.moveUsed[unit.id] || 0;
    if (used < unit.moveRange && !unit.grabbed) {
        showMovableRange(unit);
    }
    // 黑绝防守:图标丢失自动补渲染
    if (unit.blackZetsu && !document.querySelector('.unit[data-unit-id="' + unit.id + '"]')) {
        try { renderUnit(unit); } catch (e) {}
    }
    // 黑绝:2格内队友标记为可附身目标
    if (unit.blackZetsu && !unit._possessed) {
        gameState.units.forEach(u => {
            if (u.team === unit.team && u.id !== unit.id && !u._possessed && !u.blackZetsu && Math.max(Math.abs(u.row - unit.row), Math.abs(u.col - unit.col)) <= 2) {
                gameState.board[u.row][u.col].classList.add('ally-target');
            }
        });
    }

    // 显示可攻击目标(尤格萨隆:三个技能用完才能普攻)
    if (unit.yogg && ((unit._yoggSkill1Used||0) + (unit._yoggSkill2Used||0) + (unit._yoggSkill3Used||0) < 3)) {
        // 技能未用完:不显示攻击
    } else if (unit.princess && princessCharging(unit)) {
        // 觉醒公主:蓄力回合不显示攻击范围
    } else if (!gameState.attackedUnits.has(unit.id) || (unit.tankSpawn && (unit.demuAttacksUsed||0) < (unit.demuBonusAttacks||0)) || (unit.erin && (unit.erinSkillActive ? (unit.erinSkillAttacks||0) > 0 : (unit.erinAttacksUsed||0) < 2)) || (unit.blowdart && (unit.blowdartAttacksUsed||0) < 2) || (unit.char2c && (unit._char2cAttacks||0) < 4) || (unit.supportTank && (unit._tankAttacks||0) < 3) || (unit.prince && (unit._princeAttacks||0) < princeMaxAttacks(unit)) || (unit.yangjian && unit._yjBonusAttack)) {
        // 铠飞镖攻击时使用飞镖射程
        if (unit.kaiShurikenRange && unit.kaiAttacks >= 1) {
            const orig = unit.attackRange;
            unit.attackRange = unit.kaiShurikenRange;
            showAttackableTargets(unit);
            unit.attackRange = orig;
        } else {
            showAttackableTargets(unit);
        }
    }
}

// 风阵移动修正:友军+4,敌军-3
function getWindMoveMod(unit) {
    var mod = 0;
    gameState.windZones.forEach(z => {
        if (Math.max(Math.abs(unit.row - z.row), Math.abs(unit.col - z.col)) <= 2) {
            if (z.team === unit.team) mod = Math.max(mod, 4);
            else mod = Math.min(mod, -3);
        }
    });
    return mod;
}

// 显示可移动范围
function showMovableRange(unit) {
    // 警车:警察下车时不可移动
    if (unit.copSpawn && unit.copsSpawned) return;
    const { row, col, moveRange } = unit;
    const used = gameState.moveUsed[unit.id] || 0;
    let remaining = moveRange - used + getWindMoveMod(unit) + (unit.erinMoveBonus||0) + (unit._rageMove||0) + (unit._healMove||0) + (unit._sasukeMoveBonus||0) - (unit._hashiSlow||0);
    if (remaining <= 0) return;
    // 循环边界用最大可达距离(防止加成后的移动范围被基础值截断)
    const maxReach = Math.max(moveRange, remaining);
    for (let dr = -maxReach; dr <= maxReach; dr++) {
        for (let dc = -maxReach; dc <= maxReach; dc++) {
            const newRow = row + dr;
            const newCol = col + dc;

            if (isValidPosition(newRow, newCol)) {
                // 曼哈顿距离
                const distance = Math.abs(dr) + Math.abs(dc);
                if (distance > 0 && distance <= remaining) {
                    const cell = gameState.board[newRow][newCol];
                    // 检查是否有其他单位
                    const hasUnit = gameState.units.some(u => u.row === newRow && u.col === newCol);
                    // 检查是否是大本营(英雄可以进入并停留在己方大本营)
                    const isBase = isBlueBase(newRow, newCol) || isRedBase(newRow, newCol);
                    const ownBase = unit.heroUnit && ((unit.team === 'red' && isRedBase(newRow, newCol)) || (unit.team === 'blue' && isBlueBase(newRow, newCol)));
                    if (!hasUnit && (!isBase || ownBase)) {
                        if (unit.tank) { var master = gameState.units.find(function(u) { return u.id === unit.tankMaster; }); if (!master) return; var td = Math.max(Math.abs(newRow - master.row), Math.abs(newCol - master.col)); if (td > 4) continue; }
                        cell.classList.add('movable');
                    }
                }
            }
        }
    }
}

// 对空判定:飞行单位恒可对空;白名单含植物人(骷髅军团不在白名单,不能对空)
function canHitAirUnit(unit) {
    if (unit.flying) return true;
    return ['musketeer','saeed','warden_gherros','cattail','electric_pea','reynolds','reynolds_jackson','pain_tendo','lightning_dragon','asala_flamer','gale','demulan','hashirama','doom_shroom','crazy_cannon','yogg','yogg_saron','yogg_fate','guy_death_gate','pierce','deep_blue','shangbole','inferno_tower','ice_sprite','leisi','erin','blowdart_goblin','tesla','heal_fairy','prince','little_snowflake','ice_shooter','bee_medic','eagle_artillery','cordelius','grand_wizard','haiyue','princess','witch','gabriel','warlord','cyber_agent','doria','kiwi','lightning_sprite','three_musketeers'].includes(unit.cardId);
}

// 显示可攻击目标
function showAttackableTargets(unit) {
    if (unit._blindedTurns > 0) return;
    const { row, col } = unit;
    // 尚博勒:未切换手枪/狙击枪形态时无攻击能力;手枪/狙击枪各每回合攻击一次
    if (unit.shangbole) {
        if (!unit._form) {
            if (unit._basicAtkUsed) return;
        } else if (unit._form === 'pistol' && unit._pistolAttacked) return;
        else if (unit._form === 'sniper' && unit._sniperAttacked) return;
    }
    const attackRange = unit.superKnight ? 5 : unit.attackRange;
    // 钢刺网:敌方网内任意格(5×5)在攻击范围内可攻击
    gameState.spikeNets.forEach(n => {
        if (n.team === unit.team) return;
        for (let r = n.row - 2; r <= n.row + 2; r++) {
            for (let c = n.col - 2; c <= n.col + 2; c++) {
                if (!isValidPosition(r, c)) continue;
                if (Math.max(Math.abs(r - row), Math.abs(c - col)) <= attackRange) {
                    gameState.board[r][c].classList.add('attackable');
                }
            }
        }
    });
    // 嘲讽:法阵内敌方单位只能攻击精英骑士
    const taunter = getTaunter(unit);
    if (taunter) {
        if (Math.max(Math.abs(taunter.row - unit.row), Math.abs(taunter.col - unit.col)) <= attackRange) {
            gameState.board[taunter.row][taunter.col].classList.add('attackable');
        }
        return;
    }
    // 治疗精灵:可跳向2格内任意单位(队友或敌人,需走到目标旁)
    if (unit.healFairy) {
        gameState.units.forEach(u => {
            if (u.id === unit.id) return;
            if (Math.max(Math.abs(u.row - unit.row), Math.abs(u.col - unit.col)) <= 2) {
                gameState.board[u.row][u.col].classList.add('attackable');
            }
        });
        return;
    }

    for (let dr = -attackRange; dr <= attackRange; dr++) {
        for (let dc = -attackRange; dc <= attackRange; dc++) {
            const newRow = row + dr;
            const newCol = col + dc;

            if (isValidPosition(newRow, newCol)) {
                const distance = (unit.meleeDiagonal || unit.diagAttack) ? Math.max(Math.abs(dr), Math.abs(dc)) : (Math.abs(dr) + Math.abs(dc));
                if (distance > 0 && distance <= attackRange) {
                    const targetUnit = gameState.units.find(u => u.row === newRow && u.col === newCol);
                    // 隐藏中的巡视者(已咬住、图标消失)不可作为攻击目标
                    if (targetUnit && targetUnit.patroller && targetUnit._grabbing) continue;
                    // 野猪骑士:只能攻击建筑单位
                    if (unit.hogRider && targetUnit && !targetUnit.building) continue;
                    // 戈仑石人:只能攻击建筑单位
                    if ((unit.golem || unit.golemMini) && targetUnit && !targetUnit.building) continue;
                    // 觉醒皇家巨人:只能攻击建筑单位
                    if (unit.royalGiant && targetUnit && !targetUnit.building) continue;
                    // 气球兵:只能攻击建筑单位
                    if (unit.balloon && targetUnit && !targetUnit.building) continue;
                    // 亡灵巨人:只能攻击建筑单位
                    if (unit.buildingOnly && targetUnit && !targetUnit.building) continue;
                    if (targetUnit && targetUnit.team !== unit.team && !targetUnit.ghost && !targetUnit.teslaHidden && !targetUnit.camera) {
                        // 空军只能被特定兵种攻击
                        if (targetUnit.flying) {
                            if (!canHitAirUnit(unit)) continue;
                            // 深蓝:近战(2格内)无法对空,只有远程普攻可对空
                            if (unit.deepBlue && distance <= 2) continue;
                        }
                        // 电大只能攻击前方3列
                        if (unit.lineAttack) {
                            const forward = unit.team === 'red' ? -1 : 1;
                            if ((newRow - row) * forward <= 0 || Math.abs(newCol - col) > 1) continue;
                        }
                        // 烟雾中的敌人不可攻击
                        if (!isCellSmokedFor(newRow, newCol, unit.team)) {
                            const cell = gameState.board[newRow][newCol];
                            cell.classList.add('attackable');
                        }
                    }

                    // 检查大本营(被巡视者咬住只能攻击敌人,不能打基地)
                    if (unit.team === 'red' && isBlueBase(newRow, newCol) && !unit.inMusou && !unit.grabbed) {
                        const cell = gameState.board[newRow][newCol];
                        cell.classList.add('attackable');
                    }
                    if (unit.team === 'blue' && isRedBase(newRow, newCol) && !unit.inMusou && !unit.grabbed) {
                        const cell = gameState.board[newRow][newCol];
                        cell.classList.add('attackable');
                    }
                }
            }
        }
    }
}

// 部署单位
// 中毒特效显示(绿/紫/红)
function updatePoisonVisual(unit) {
    const cell = gameState.board[unit.row][unit.col];
    if (!cell) return;
    const existing = cell.querySelector(".poison-badge");
    if (!(unit.poisonTurns > 0 && unit.poisonLevel)) {
        if (existing) existing.remove();
        return;
    }
    const cls = "poison-badge poison-lv" + unit.poisonLevel;
    const txt = unit.poisonLevel === 1 ? "?" : (unit.poisonLevel === 2 ? "?" : "?");
    if (existing) {
        if (existing.className !== cls) existing.className = cls;
        if (existing.textContent !== txt) existing.textContent = txt;
        return;
    }
    const badge = document.createElement("div");
    badge.className = cls;
    badge.textContent = txt;
    cell.appendChild(badge);
}

// 中毒/凋零特效跟随单位:清理残留格并补到当前格
let _fxSyncQueued = false;
function syncStatusFxPositions() {
    if (typeof gameState === "undefined" || !gameState.board || !gameState.board.length) return;
    document.querySelectorAll("#gameBoard .poison-badge, #gameBoard .wither-fx").forEach(el => {
        const cell = el.parentElement;
        if (!cell || !cell.dataset || cell.dataset.row === undefined) { el.remove(); return; }
        const r = parseInt(cell.dataset.row), c = parseInt(cell.dataset.col);
        const u = gameState.units.find(x => x.row === r && x.col === c && !x.ghost && !x._removing);
        if (!u) { el.remove(); return; }
        if (el.classList.contains("poison-badge") && !(u.poisonTurns > 0 && u.poisonLevel)) el.remove();
        if (el.classList.contains("wither-fx") && !(u.witherTurns > 0)) el.remove();
    });
    gameState.units.forEach(u => {
        if (u.ghost || u._removing) return;
        if (u.poisonTurns > 0 && u.poisonLevel) updatePoisonVisual(u);
        if (u.witherTurns > 0) updateWitherVisual(u);
    });
}
let _fxSyncing = false;
function queueStatusFxSync() {
    if (_fxSyncing) return;
    _fxSyncing = true;
    try { syncStatusFxPositions(); } finally { _fxSyncing = false; }
}

// 艾琳:黄子弹特效
function showErinBullet(attacker, target) {
    // 联机:艾琳子弹同步
    sendSkillFx('erinBullet', attacker, target.row, target.col);

    const board = document.getElementById('gameBoard');
    const bullet = document.createElement('div');
    bullet.className = 'erin-bullet';
    bullet.style.left = (attacker.col * cellW + cellW/2) + 'px';
    bullet.style.top = (attacker.row * cellH + cellH/2) + 'px';
    board.appendChild(bullet);
    requestAnimationFrame(() => {
        bullet.style.left = (target.col * cellW + cellW/2) + 'px';
        bullet.style.top = (target.row * cellH + cellH/2) + 'px';
    });
    setTimeout(() => { if (bullet.parentNode) bullet.parentNode.removeChild(bullet); }, 400);
}

// 艾琳:黄圈(3×3边框8格)
function createErinRing(attacker, target) {
    gameState.erinRings.push({ row: target.row, col: target.col, team: attacker.team, turns: 2 });
    renderErinRings();
}
function renderErinRings() {
    document.querySelectorAll('.erin-ring').forEach(c => c.remove());
    gameState.erinRings.forEach(r => {
        for (let dr = -1; dr <= 1; dr++) {
            for (let dc = -1; dc <= 1; dc++) {
                if (dr === 0 && dc === 0) continue;
                const nr = r.row + dr, nc = r.col + dc;
                if (!isValidPosition(nr, nc)) continue;
                const cover = document.createElement('div');
                cover.className = 'erin-ring';
                gameState.board[nr][nc].appendChild(cover);
            }
        }
    });
}

// 艾琳:普通攻击后撤2格
function erinRetreat(unit) {
    const dir = unit.team === 'red' ? 1 : -1;
    let targetRow = unit.row + dir * 2;
    const canStand = (r) => isValidPosition(r, unit.col) && !gameState.units.some(u => u.row === r && u.col === unit.col) && !isBlueBase(r, unit.col) && !isRedBase(r, unit.col);
    if (!canStand(targetRow)) targetRow = unit.row + dir;
    if (canStand(targetRow) && targetRow !== unit.row) {
        const oldCell = gameState.board[unit.row][unit.col];
        const newCell = gameState.board[targetRow][unit.col];
        const el = oldCell.querySelector('.unit');
        const fromR = unit.row;
        if (el) { oldCell.removeChild(el); newCell.appendChild(el); }
        unit.row = targetRow;
        slideUnitElement(el, fromR, unit.col, targetRow, unit.col);
    }
}

// 艾琳:计数显示
function updateErinCounter(unit) {
    const el = gameState.board[unit.row][unit.col].querySelector('.erin-counter');
    if (el) el.textContent = (unit.erinCount||0) + (unit.erinShield > 0 ? ' 🛡' + unit.erinShield : '');
}

// 艾琳:技能激活
function activateErinSkill(unit) {
    unit.erinSkillActive = true;
    unit.erinSkillAttacks = unit.erinCount || 6;
    unit.attackRange = 8;
    unit.moveRange = 10;
    showHeroDeployText(unit, '锁定目标!', '#f1c40f', 1500);
}
// 艾琳:技能结束(次数用完,数字清零)
function endErinSkill(unit) {
    unit.erinSkillActive = false;
    unit.attackRange = 5;
    unit.moveRange = 6;
    unit.erinSkillAttacks = 0;
    unit.erinCount = 0;
    unit.erinAttacksUsed = 2;
    updateErinCounter(unit);
}

// 千手柱间:暴击掷骰(50%几率伤害翻倍)
// 暴击判定:特勤兵每回合首次攻击必定暴击
function unitCritBonus(attacker) {
    if (attacker && attacker.specSoldier && attacker._specFirstCrit) {
        attacker._specFirstCrit = false;
        return 2;
    }
    if (attacker && attacker.critChance && Math.random() < attacker.critChance) return 2;
    return 1;
}
function rollCrit(attacker, baseDamage) {
    // 克罗格削弱:攻击力被降为1的敌人,技能每段伤害只能造成1点
    if (attacker._crogDebuffed) return 1;
    // 狂暴法术:技能每段伤害+2
    if (attacker._rageAttack) baseDamage += attacker._rageAttack;
    // 黑绝附身:技能每段伤害+2
    if (attacker._possessed && attacker.zetsu) baseDamage += 2;
    // 剩饭:技能每段伤害+1(永久)
    if (attacker._leftoverBuff) baseDamage += attacker._leftoverBuff;
    if (unitCritBonus(attacker) === 2) {
        showCritText(attacker.row, attacker.col, '暴击');
        return baseDamage * 2;
    }
    return baseDamage;
}

// 千手柱间:木人之术·金龙(周围3格所有敌人3次×2伤)
function goldenDragonAttack(attacker) {
    const dragonEl = showGoldenDragon(attacker);
    let gained = false;
    // 3段伤害逐段打出(环绕半径3格)
    for (let hit = 0; hit < 3; hit++) {
        setTimeout(() => {
            const a = gameState.units.find(x => x.id === attacker.id);
            if (!a) return;
            gameState.units.slice().forEach(u => {
                if (u.team === a.team || u._removing || u.ghost) return;
                const dist = Math.max(Math.abs(u.row - a.row), Math.abs(u.col - a.col));
                if (dist <= 3) {
                    if (!gained) { gained = true; hashiGainEnergy(a); }
                    u.currentHp -= rollCrit(a, 2);
                    updateUnitHp(u);
                    if (u.currentHp <= 0) removeUnit(u);
                }
            });
        }, hit * 400);
    }
    // 环绕两圈(1.8s)后向前飞出:前方3×8区域2次×2伤(可暴击)
    setTimeout(() => {
        const a = gameState.units.find(x => x.id === attacker.id);
        if (!a) {
            // 植物人已死:移除残留的金龙特效
            if (dragonEl.parentNode) dragonEl.parentNode.removeChild(dragonEl);
            return;
        }
        flyGoldenDragon(a, dragonEl);
        const dir = a.team === 'red' ? -1 : 1;
        const r0 = dir === -1 ? a.row - 8 : a.row + 1;
        const r1 = dir === -1 ? a.row - 1 : a.row + 8;
        for (let hit = 0; hit < 2; hit++) {
            setTimeout(() => {
                const a2 = gameState.units.find(x => x.id === attacker.id);
                if (!a2) return;
                gameState.units.slice().forEach(u => {
                    if (u.team === a2.team || u._removing || u.ghost) return;
                    if (u.row >= Math.min(r0, r1) && u.row <= Math.max(r0, r1) && u.col >= a2.col - 1 && u.col <= a2.col + 1) {
                        if (!gained) { gained = true; hashiGainEnergy(a2); }
                        u.currentHp -= rollCrit(a2, 2);
                        updateUnitHp(u);
                        if (u.currentHp <= 0) removeUnit(u);
                    }
                });
            }, hit * 400);
        }
    }, 1800);
}

// 千手柱间:第一次格挡反击(木人+蓝色光柱)
function counterGolem(target, attacker) {
    // 联机:木人反击视觉同步
    sendSkillFx('counterGolem', target, attacker.row, attacker.col);
    // 木人现身(攻击者身后)
    showGolemVisual(target, attacker);
    // 蓝色光柱从敌人脚下冲起,5×5 三伤(能量≥4也不变金龙)
    if (attacker && attacker.row !== undefined && !attacker._removing) {
        showHashiBluePillarAt(attacker.row, attacker.col);
        for (let dr = -2; dr <= 2; dr++) {
            for (let dc = -2; dc <= 2; dc++) {
                const r = attacker.row + dr, c = attacker.col + dc;
                gameState.units.slice().forEach(u => {
                    if (u.team === target.team || u.ghost || u._removing) return;
                    if (u.row === r && u.col === c) {
                        u.currentHp -= rollCrit(target, 3);
                        updateUnitHp(u);
                        if (u.currentHp <= 0) removeUnit(u);
                    }
                });
            }
        }
    }
}

// 木人纯视觉(联机接收方重放用,顶层函数)
function showGolemVisual(target, attacker) {
    if (!attacker || attacker.row === undefined) return;
    const board = document.getElementById('gameBoard');
    if (!board) return;
    const dir = target.team === 'red' ? 1 : -1;
    const gr = attacker.row + dir;
    if (!isValidPosition(gr, attacker.col)) return;
    const golem = document.createElement('div');
    golem.className = 'hashi-wood-golem';
    golem.style.left = ((attacker.col - 1) * cellW) + 'px';
    golem.style.top = ((gr - 1) * cellH) + 'px';
    golem.style.width = (3 * cellW) + 'px';
    golem.style.height = (3 * cellH) + 'px';
    board.appendChild(golem);
    setTimeout(() => { if (golem.parentNode) golem.parentNode.removeChild(golem); }, 1300);
}

// 千手柱间:第二次格挡反击(大树缠绕+花粉中毒)
function counterPollen(target, attacker) {
    showTreeEffect(attacker);
    showHeroDeployText(attacker, '树界降临', '#8b5a2b', 1200);
    // 与技能二一致:3伤 + 缠绕(不附带花粉毒,能量≥4也不升级花树界)
    attacker.currentHp -= rollCrit(target, 3);
    updateUnitHp(attacker);
    if (attacker.currentHp <= 0) {
        removeUnit(attacker);
        return;
    }
    applyTreeBind(attacker, 2);
}

// 千手柱间:技能(火之意志/大佛/神掌)
// opts.delay:整体延后(黑点先穿,佛手后落)
function activateHashiramaSkill(unit, opts) {
    opts = opts || {};
    const delay = opts.delay || 0;
    const golden = (unit.hashiEnergy||0) >= 5;
    const hits = golden ? ((unit.hashiEnergy||0) === 6 ? 5 : 4) : 3;
    if (!opts.skipText) showHeroDeployText(unit, '火之意志!!', '#e74c3c', 3000);
    // 前方5×5(不含植物人本体):红方 row-5..row-1,蓝方 row+1..row+5
    // 施法瞬间锁定落点,避免多段伤害期间单位移动导致矩形漂移
    const aRow = unit.row, aCol = unit.col;
    const r0 = unit.team === 'red' ? aRow - 5 : aRow + 1;
    const r1 = unit.team === 'red' ? aRow - 1 : aRow + 5;
    setTimeout(() => {
        const u2 = gameState.units.find(x => x.id === unit.id);
        if (u2) showGodPalm(u2, golden);
    }, delay);
    // 神掌多段伤害逐段打出
    let gained = false;
    for (let hit = 0; hit < hits; hit++) {
        setTimeout(() => {
            const u2 = gameState.units.find(x => x.id === unit.id);
            if (!u2) return;
            gameState.units.slice().forEach(u => {
                if (u.team === u2.team || u._removing || u.ghost) return;
                if (u.row >= r0 && u.row <= r1 && u.col >= aCol - 2 && u.col <= aCol + 2) {
                    if (!gained) { gained = true; hashiGainEnergy(u2); }
                    u.currentHp -= rollCrit(u2, 3);
                    updateUnitHp(u);
                    if (u.currentHp <= 0) removeUnit(u);
                }
            });
        }, delay + 500 + hit * 380);
    }
    unit.hashiEnergy = 0;
    renderEnergyBar(unit, gameState.board[unit.row][unit.col].querySelector('.unit'));
    return hits;
}

// 视觉特效
function showGoldenDragon(unit) {
    // 联机:金飞龙特效同步
    sendSkillFx('goldenDragon', unit);

    const board = document.getElementById('gameBoard');
    const d = document.createElement('div');
    d.className = 'golden-dragon';
    d.style.left = (unit.col * cellW + cellW/2 - 50) + 'px';
    d.style.top = (unit.row * cellH + cellH/2 - 41) + 'px';
    // 龙身:沿圆环排布的鳞节,头大尾小,随圆环一起盘旋
    for (let i = 0; i < 12; i++) {
        const seg = document.createElement('div');
        seg.className = 'golden-dragon-seg';
        const ang = (-90 + i * 22) * Math.PI / 180;
        const radius = 42 - i * 0.6;
        const size = Math.max(4, 13 - i * 0.8);
        seg.style.width = size + 'px';
        seg.style.height = size + 'px';
        seg.style.left = (50 + Math.cos(ang) * radius - size / 2) + 'px';
        seg.style.top = (50 + Math.sin(ang) * radius - size / 2) + 'px';
        seg.style.opacity = String(1 - i * 0.055);
        d.appendChild(seg);
    }
    board.appendChild(d);
    return d;
}
// 金龙转完后:拉直成一条直线(粗细=圆环粗细不变),直着向前飞出
function flyGoldenDragon(unit, el) {
    if (!el) return;
    const board = document.getElementById('gameBoard');
    const dir = unit.team === 'red' ? -1 : 1;
    const cx = unit.col * cellW + cellW/2;
    const cy = unit.row * cellH + cellH/2;
    // 拉直:圆环展开成一条直线(粗细约8px不变),长度=圆环周长≈260px,从植物人位置向前延伸
    el.style.animation = 'none';
    el.style.borderRadius = '8px';
    el.style.width = '16px';
    el.style.height = '260px';
    el.style.mask = 'none';
    el.style.webkitMask = 'none';
    el.style.background = 'linear-gradient(to top, rgba(255,215,0,0.95) 0%, rgba(255,215,0,0.6) 55%, rgba(255,215,0,0.15) 100%)';
    el.style.left = (cx - 8) + 'px';
    el.style.top = (dir === -1 ? cy - 260 : cy) + 'px';
    el.style.transition = 'top 0.8s ease-out, opacity 0.3s ease-out';
    board.appendChild(el);
    // 蓝色冲击波随金龙一起向前冲出
    const wave = document.createElement('div');
    wave.className = 'hashi-blue-wave';
    wave.style.left = (cx - 1.5 * cellW) + 'px';
    wave.style.top = (cy - cellH) + 'px';
    board.appendChild(wave);
    requestAnimationFrame(() => {
        wave.style.top = (cy + dir * 8 * cellH - cellH) + 'px';
        wave.style.opacity = '0';
    });
    setTimeout(() => wave.remove(), 1100);
    const targetTop = (dir === -1 ? cy - 260 - 8 * cellH : cy + 8 * cellH) + 'px';
    requestAnimationFrame(() => {
        el.style.top = targetTop;
        el.style.opacity = '0';
    });
    setTimeout(() => { if (el.parentNode) el.parentNode.removeChild(el); }, 1200);
}

function showBluePillar(attacker) {
    // 联机:蓝柱特效同步
    sendSkillFx('bluePillar', attacker);

    for (let dr = -1; dr <= 1; dr++) {
        for (let dc = -1; dc <= 1; dc++) {
            const nr = attacker.row + dr, nc = attacker.col + dc;
            if (!isValidPosition(nr, nc)) continue;
            const p = document.createElement('div');
            p.className = 'blue-pillar';
            gameState.board[nr][nc].appendChild(p);
            setTimeout(() => { if (p.parentNode) p.parentNode.removeChild(p); }, 1500);
        }
    }
}
// 树界降临:常驻大树缠绕特效(随定身解除而消失)
// 树木缠绕:普通模式按回合结算;金铲铲里没有回合切换,固定束缚 3 秒(不能移动/攻击/反击)
function applyTreeBind(unit, turns, noStun) {
    if (!unit || unit._removing || unit.ghost) return false;
    if (unit.yangjian && unit._yjTransformed) return false;   // 杨戬法天象地:霸体不吃缠绕
    unit.treeBound = true;
    unit.treeBoundTurns = turns || 1;
    if (!noStun) {
        unit.stunned = true;
        unit.stunnedTurns = turns || 1;
    }
    if (gameState.gbMode) {
        const until = Date.now() + 3000;
        unit._gbTreeBindUntil = until;
        if (!noStun) unit._gbStunUntil = Math.max(unit._gbStunUntil || 0, until);
    }
    updateTreeVisual(unit);
    return true;
}

function updateTreeVisual(unit) {
    const el = gameState.board[unit.row][unit.col].querySelector('.unit');
    if (!el) return;
    if (unit.treeBound) el.classList.add('bound-glow');
    else el.classList.remove('bound-glow');
}

// 金色花粉云雾:3×3范围金色光晕粒子
function showGoldPollen(attacker) {
    // 联机:金花粉动画同步
    sendSkillFx('goldPollen', attacker);

    for (let dr = -1; dr <= 1; dr++) {
        for (let dc = -1; dc <= 1; dc++) {
            const nr = attacker.row + dr, nc = attacker.col + dc;
            if (!isValidPosition(nr, nc)) continue;
            const p = document.createElement('div');
            p.className = 'gold-pollen';
            gameState.board[nr][nc].appendChild(p);
            setTimeout(() => { if (p.parentNode) p.parentNode.removeChild(p); }, 1500);
        }
    }
}

function showTreeEffect(unit) {
    // 联机:树缠特效同步
    sendSkillFx('treeEffect', unit);

    const t = document.createElement('div');
    t.className = 'tree-effect';
    t.textContent = '🌳';
    gameState.board[unit.row][unit.col].appendChild(t);
    setTimeout(() => { if (t.parentNode) t.parentNode.removeChild(t); }, 1200);
}
function showBuddha(unit, golden) {
    for (let dr = -1; dr <= 1; dr++) {
        for (let dc = -1; dc <= 1; dc++) {
            const nr = unit.row + dr, nc = unit.col + dc;
            if (!isValidPosition(nr, nc)) continue;
            const b = document.createElement('div');
            b.className = golden ? 'buddha-gold' : 'buddha-brown';
            b.textContent = golden ? '☸' : '佛';
            gameState.board[nr][nc].appendChild(b);
            setTimeout(() => { if (b.parentNode) b.parentNode.removeChild(b); }, 1600);
        }
    }
}
// 火之意志:前方5×5大手按下,停留3秒
function showGodPalm(unit, golden) {
    const board = document.getElementById('gameBoard');
    const r0 = unit.team === 'red' ? unit.row - 5 : unit.row + 1;
    const hand = document.createElement('div');
    hand.className = golden ? 'god-palm god-palm-gold' : 'god-palm';
    hand.textContent = golden ? '✋' : '✋🏽';
    // 手掌覆盖前方5×5,落到5×5中心
    hand.style.left = ((unit.col - 2) * cellW) + 'px';
    hand.style.top = (r0 * cellH) + 'px';
    hand.style.width = (5 * cellW) + 'px';
    hand.style.height = (5 * cellH) + 'px';
    board.appendChild(hand);
    setTimeout(() => { if (hand.parentNode) hand.parentNode.removeChild(hand); }, 3000);
}

function flashUnitIcon(unit) {
    const el = gameState.board[unit.row][unit.col].querySelector('.unit');
    if (!el) return;
    el.classList.add('block-flash');
    setTimeout(() => el.classList.remove('block-flash'), 500);
}

// 觉醒骷髅海:召唤15骷髅军团(3×5,中间大哥)
function spawnSkullArmy(boss) {
    for (let dr = -1; dr <= 1; dr++) {
        for (let dc = -2; dc <= 2; dc++) {
            if (dr === 0 && dc === 0) continue;
            const nr = boss.row + dr, nc = boss.col + dc;
            if (!isValidPosition(nr, nc)) continue;
            // 不能溢出到对方半场(红方行≥14,蓝方行≤13),多余的直接消失
            if ((boss.row >= 14) ? nr < 14 : nr >= 14) continue;
            if (gameState.units.some(u => u.row === nr && u.col === nc)) continue;
            const sk = {id:'sk_'+Date.now()+'_'+Math.random(),cardId:'skull_army',name:'骷髅',attack:1,maxHp:1,currentHp:1,moveRange:9,attackRange:1,armor:0,armorPen:0,team:boss.team,row:nr,col:nc,artwork:'skull-soldier',skullSoldier:true,skullBossId:boss.id,_gbOwnerKey:boss._gbKey||boss._gbAiKey||null,ghost:false};
            gameState.units.push(sk);renderUnit(sk);
        }
    }
    // 大哥标记
    boss.skullBoss = true;
    boss.skullShield = true;
    updateSkullShieldVisual(boss);
}

// 阴兵视觉:半透明浅紫
function makeGhostVisual(unit) {
    const el = gameState.board[unit.row][unit.col].querySelector('.unit');
    if (el) el.classList.add('skull-ghost');
}

// 大哥护盾视觉
function updateSkullShieldVisual(boss) {
    const el = gameState.board[boss.row][boss.col].querySelector('.unit');
    if (!el) return;
    if (boss.skullShield) el.classList.add('skull-shield');
    else el.classList.remove('skull-shield');
}

// 战车攻击模式:全图标红敌人
function enterTankTargetMode(tank) {
    clearHighlights();
    gameState.units.forEach(u => {
        if (u.team === tank.team || u.ghost) return;
        gameState.board[u.row][u.col].classList.add('tank-target');
    });
}

// 凋零冲撞模式:12格内敌人标红
function enterWitherChargeMode(unit) {
    clearHighlights();
    gameState.units.forEach(u => {
        if (u.team === unit.team || u.ghost) return;
        const d = Math.max(Math.abs(u.row - unit.row), Math.abs(u.col - unit.col));
        if (d <= 12) gameState.board[u.row][u.col].classList.add('tank-target');
    });
}

// 凋零冲撞:图标飞过去(动画非瞬移),造成6伤+凋零,保留普攻
function witherCharge(unit, target) {
    unit._witherTargeting = false;
    unit._witherCharged = true;
    clearHighlights();
    gameState.selectedUnit = null;
    const board = document.getElementById('gameBoard');
    const cell = gameState.board[unit.row][unit.col];
    const el = cell.querySelector('.unit');
    const fromR = unit.row, fromC = unit.col;
    if (!el) {
        unit.row = target.row; unit.col = target.col;
        renderUnit(unit);
        dealWitherChargeDamage(unit, target);
        return;
    }
    cell.removeChild(el);
    el.style.position = 'absolute';
    el.style.transform = 'none';
    el.style.left = (fromC * cellW + cellW / 2 - 10) + 'px';
    el.style.top = (fromR * cellH + cellH / 2 - 10) + 'px';
    el.style.transition = 'left 0.45s ease-in, top 0.45s ease-in';
    el.style.zIndex = '40';
    el.style.pointerEvents = 'none';
    board.appendChild(el);
    const tx = (target.col * cellW + cellW / 2 - 10) + 'px';
    const ty = (target.row * cellH + cellH / 2 - 10) + 'px';
    requestAnimationFrame(() => {
        el.style.left = tx;
        el.style.top = ty;
    });
    setTimeout(() => {
        dealWitherChargeDamage(unit, target);
        // 落点:目标死亡则占目标格,否则找目标旁最近空位(防重叠)
        let landR = target.row, landC = target.col;
        if (target.currentHp > 0) {
            let found = false;
            for (let rr = 1; rr <= 3 && !found; rr++) {
                for (let dr2 = -rr; dr2 <= rr && !found; dr2++) {
                    for (let dc2 = -rr; dc2 <= rr && !found; dc2++) {
                        if (Math.max(Math.abs(dr2), Math.abs(dc2)) !== rr) continue;
                        const lr = target.row + dr2, lc = target.col + dc2;
                        if (!isValidPosition(lr, lc)) continue;
                        if (gameState.units.some(u => u.id !== unit.id && u.row === lr && u.col === lc)) continue;
                        if (isBlueBase(lr, lc) || isRedBase(lr, lc)) continue;
                        landR = lr; landC = lc; found = true;
                    }
                }
            }
        }
        unit.row = landR;
        unit.col = landC;
        el.style.cssText = '';
        if (el.parentNode) el.parentNode.removeChild(el);
        const ncell = gameState.board[unit.row][unit.col];
        ncell.appendChild(el);
        renderUnit(unit);
    }, 470);
}

// 冲撞结算:6伤+凋零
function dealWitherChargeDamage(unit, target) {
    if (!target || target._removing || target.ghost) return;
    target.currentHp -= 6;
    updateUnitHp(target);

    applyWitherEffect(target, unit);
    if (target.currentHp <= 0) removeUnit(target);
}

// 标记导弹目标(标记格子,非敌人)
function markMissileTarget(tank, enemy) {
    gameState.missileMarks.push({ row: enemy.row, col: enemy.col, team: tank.team, owner: tank.id });
    renderMissileMarks();
    tank._targeting = false;
    clearHighlights();
    gameState.selectedUnit = null;
}

// 黄色烟雾标记特效(3×3)
function renderMissileMarks() {
    document.querySelectorAll('.missile-smoke').forEach(el => el.remove());
    gameState.missileMarks.forEach(m => {
        for (let dr = -1; dr <= 1; dr++) {
            for (let dc = -1; dc <= 1; dc++) {
                const nr = m.row + dr, nc = m.col + dc;
                if (!isValidPosition(nr, nc)) continue;
                const s = document.createElement('div');
                s.className = 'missile-smoke';
                gameState.board[nr][nc].appendChild(s);
            }
        }
    });
}

// 导弹轰炸特效(红色长方体砸下)
function showMissile(m) {
    // 联机:导弹动画同步
    sendSkillFx('missile', null, m.row, m.col);

    for (let dr = -1; dr <= 1; dr++) {
        for (let dc = -1; dc <= 1; dc++) {
            const nr = m.row + dr, nc = m.col + dc;
            if (!isValidPosition(nr, nc)) continue;
            const ms = document.createElement('div');
            ms.className = 'missile-hit';
            gameState.board[nr][nc].appendChild(ms);
            setTimeout(() => { if (ms.parentNode) ms.parentNode.removeChild(ms); }, 900);
        }
    }
}

// 部署生效效果:金卡台词/沙尘暴/召唤类(玩家与AI共用)
function runDeployEffects(unit) {
    // 同一个单位不能重复触发战吼:金铲铲里拖回上阵台再放上来、或同格重绘,都不能白嫖永久加成
    if (!unit) return;
    if (unit._deployDone) return;
    unit._deployDone = true;
    // 「整局只算一次」的登场效果(战吼永久加成等):同一张上场卡只触发一次
    let _firstDeploy = true;
    if (unit._gbKey) {
        gameState._gbDeployDone = gameState._gbDeployDone || {};
        _firstDeploy = !gameState._gbDeployDone[unit._gbKey];
        if (_firstDeploy) gameState._gbDeployDone[unit._gbKey] = true;
    }
    // 不是第一次上场:只补召唤物(亲卫队/战车/骷髅海),战吼等一次性效果不再触发
    if (!_firstDeploy) { gbDeploySummonEffects(unit); return; }
    // 星际军阀:全场友军+1攻+1血,并永久强化己方手牌(非法术)
    if (unit.warlord) applyWarlordBuff(unit);
    // 加速部队特勤组:4名特勤兵(3×3四角)+中央支援战车
    if (unit.specSquad) {
        // 先移除本体(数据+图标),腾出左上角格子再召唤
        const _sc = gameState.board[unit.row] && gameState.board[unit.row][unit.col];
        if (_sc) _sc.querySelectorAll('.unit').forEach(el => el.remove());
        gameState.units = gameState.units.filter(u => u.id !== unit.id);
        spawnSpecSquad(unit.row, unit.col, unit.team);
        return;
    }
    // 三个火枪手:拆成 ①②③ 三人(②在部署格)
    if (unit.threeMusketeers) {
        const _mc = gameState.board[unit.row] && gameState.board[unit.row][unit.col];
        if (_mc) _mc.querySelectorAll(".unit").forEach(el => el.remove());
        gameState.units = gameState.units.filter(u => u.id !== unit.id);
        spawnThreeMusketeers(unit.row, unit.col, unit.team);
        return;
    }
    // 脑机特工:附带 H47 / H800
    if (unit.cyberAgent && unit._agentTier === 1000) {
        spawnCyberAgents(unit);
        showAgentDeployLine(unit);
    }
    // 精英哥布林:通过任何登场路径都拆成2×2小队(本体不保留)
    if (unit.goblinSquad) {
        const c0 = gameState.board[unit.row] && gameState.board[unit.row][unit.col];
        const e0 = c0 ? c0.querySelector('.unit') : null;
        if (e0) e0.remove();
        gameState.units = gameState.units.filter(u => u.id !== unit.id);
        spawnGoblinSquad(unit.row, unit.col, unit.team);
        return;
    }
    // 金卡登场特效
    if (unit.hero) {
        showHeroDeployText(unit, unit.heroDeployText, unit.heroDeployColor, unit.heroDeployDuration);
    }
    // 觉醒超级骑士:部署时对3×3范围敌人造成4伤并击退1格(霸体免疫)
    if (unit.superKnight) {
        gameState.units.slice().forEach(e => {
            if (e.team === unit.team || e.ghost || e._removing) return;
            if (Math.max(Math.abs(e.row - unit.row), Math.abs(e.col - unit.col)) <= 1) {
                e.currentHp -= 4;
                updateUnitHp(e);
                showCritText(e.row, e.col, '震撼');
                if (e.currentHp > 0) {
                    const dr = Math.sign(e.row - unit.row), dc = Math.sign(e.col - unit.col);
                    knockbackUnit(e, dr, dc, 1);
                }
                if (e.currentHp <= 0) removeUnit(e);
            }
        });
    }
    // 雷诺沙尘暴+回血
    if (unit.deployEffect) {
        if (unit.team === 'red') {
            gameState.redBaseHp = Math.min(50, gameState.redBaseHp + 5);
        } else {
            gameState.blueBaseHp = Math.min(50, gameState.blueBaseHp + 5);
        }
        updateBaseHpDisplay();
        const enemyUnits = gameState.units.filter(u => u.id !== unit.id && u.team !== unit.team);
        const fromTop = unit.team === 'red';
        const maxRow = 29;
        enemyUnits.forEach(eu => {
            const progress = fromTop ? (maxRow - eu.row) / maxRow : eu.row / maxRow;
            const delay = 300 + progress * 1800;
            setTimeout(() => {
                const u = gameState.units.find(gu => gu.id === eu.id);
                if (u) removeUnit(u);
            }, delay);
        });
        showSandstorm(unit);
    }
    // 野性之心古夫:己方能量条上限+20(敌方不变),己方大本营恢复5点生命(可超出上限)
    if (unit.guff) {
        if (unit.team === 'red') gameState.redMaxEnergy = (gameState.redMaxEnergy || gameState.maxEnergy) + 20;
        else gameState.blueMaxEnergy = (gameState.blueMaxEnergy || gameState.maxEnergy) + 20;
        if (unit.team === 'red') gameState.redBaseHp += 5;
        else gameState.blueBaseHp += 5;
        updateEnergyDisplay();
        updateBaseHpDisplay();
    }
    // 召唤类登场效果:亲卫队/战车/骷髅海在一次性效果之后、混乱触须等随机法术之前结算,保持原有时序
    gbDeploySummonEffects(unit);
    // 混乱触须:部署后自动释放一个随机法术(从全部法术池随机;增益对随机队友、伤害对随机敌人)
    if (unit.chaosTentacle) {
        const spells = cardLibrary.filter(c => c.spell);
        if (spells.length > 0) {
            const s = spells[Math.floor(Math.random() * spells.length)];
            setTimeout(() => castRandomSpell(s, unit), 300);
        }
    }
    // 雷诺·杰克逊:登场为大本营回满生命值(50)
    if (unit.reynoldsHeal) {
        if (unit.team === 'red') gameState.redBaseHp = 50;
        else gameState.blueBaseHp = 50;
        updateBaseHpDisplay();
    }
    // 尤格-萨隆:登场时本局每用过1个法术就随机释放1个法术(逐个放;跳过回合时剩余的一次性释放完)
    if (unit.yoggSaron) {
        const count = gameState.spellsCastThisGame || 0;
        if (count > 0) {
            const spells = cardLibrary.filter(c => c.spell);
            if (spells.length > 0) {
                const picks = [];
                for (let i = 0; i < count; i++) picks.push(spells[Math.floor(Math.random() * spells.length)]);
                if (!gameState._saronQueue) gameState._saronQueue = [];
                picks.forEach((s, i) => {
                    gameState._saronQueue.push({ spell: s, unit: unit });
                    setTimeout(() => {
                        const qi = gameState._saronQueue.findIndex(q => q.spell === s && q.unit === unit);
                        if (qi >= 0) gameState._saronQueue.splice(qi, 1);
                        if (!gameState._saronSkip) castRandomSpell(s, unit);
                    }, 400 * (i + 1));
                });
            }
        }
    }
    // 卑劣的脏鼠:登场显示文字 + 随机从敌方牌库召唤一张非法术牌到对方半场
    if (unit.dirtyRat) {
        showHeroDeployText(unit, '我不会说的!', '#000', 2000);
        if (!unit._dirtySummoned) dirtyRatSummon(unit);
    }
    // 尤格-萨隆·命运主宰:打出时若命运之轮进度≥10次,转动命运之轮
    if (unit.yoggFate) {
        if ((gameState._fateWheelProgress || 0) >= 10) {
            setTimeout(() => openFateWheel(unit), 300);
        }
    }
}

// 召唤类登场效果:亲卫队 / 战车 / 骷髅海。
// 这些是「本次布阵」的随从,金铲铲每回合重新上场都要重新召唤;
// 不能和战吼那种「整局只算一次」的去重走同一道门槛。
function gbDeploySummonEffects(unit) {
    if (!unit) return;
    const ownerKey = unit._gbKey || unit._gbAiKey || null;
    // 德穆兰战车(金铲铲里只允许召唤一辆)
    if (unit.tankSpawn) {
        var _tankMax = gameState.gbMode ? 1 : 2;
        var _tankNum = 0;
        [[0,-1],[0,1]].forEach(function(p) {
            if (_tankNum >= _tankMax) return;
            var nr=unit.row+p[0],nc=unit.col+p[1];
            if(!isValidPosition(nr,nc))return;
            if(gameState.units.some(u => u.row === nr && u.col === nc))return;
            var tank={id:"tank_"+Date.now()+"_"+Math.random(),name:"战车",attack:3,maxHp:6,currentHp:6,armor:2,armorPen:1,moveRange:99,attackRange:3,team:unit.team,row:nr,col:nc,artwork:'tank',tank:true,tankMaster:unit.id,_gbOwnerKey:ownerKey};
            gameState.units.push(tank);renderUnit(tank);_tankNum++;
        });
    }
    // 典狱长 / 渡鸦亲卫队
    if (unit.summon) summonWardenGuards(unit);
    // 雷斯亲卫队
    if (unit.leisiSpawn) summonLeisiGuards(unit);
    // 觉醒骷髅海(已在金铲铲卡池黑名单 GB_BANNED 里,只有普通模式会进到这里)
    if (unit.skullArmy) spawnSkullArmy(unit);
}

// ===== 尤格-萨隆命运之轮 =====
// 命运之轮动画(纯视觉,联机重放用——原版:轮盘指针旋转)
function showFateWheelVisual() {
    const pointer = document.querySelector('.fate-pointer');
    if (!pointer) return;
    pointer.style.transition = 'none';
    pointer.style.transform = 'rotate(0deg)';
    requestAnimationFrame(() => {
        pointer.style.transition = 'transform 3.2s cubic-bezier(0.15, 0.85, 0.25, 1)';
        pointer.style.transform = 'rotate(' + (360 * 5 + 30) + 'deg)';
    });
    const modal = document.getElementById('fateWheelModal');
    if (modal) modal.classList.remove('hidden');
    setTimeout(() => { if (modal) modal.classList.add('hidden'); }, 3400);
}

function openFateWheel(unit) {
    // 联机:命运之轮动画同步
    sendSkillFx('fateWheel', unit);
    const pointer = document.querySelector('.fate-pointer');
    const idx = Math.floor(Math.random() * 6);
    pointer.style.transition = 'none';
    pointer.style.transform = 'rotate(0deg)';
    requestAnimationFrame(() => {
        pointer.style.transition = 'transform 3.2s cubic-bezier(0.15, 0.85, 0.25, 1)';
        // 指针指��第 idx 扇区中心(每扇区60°,扇区0中心在30°)
        const deg = 360 * 5 + (30 + idx * 60);
        pointer.style.transform = 'rotate(' + deg + 'deg)';
    });
    document.getElementById('fateWheelModal').classList.remove('hidden');
    setTimeout(() => {
        document.getElementById('fateWheelModal').classList.add('hidden');
        executeFateSkill(unit, idx);
    }, 3400);
}

function executeFateSkill(unit, idx) {
    // 转轮后重置进度:需重新释放10个法术才能再次转动
    gameState._fateWheelProgress = 0;
    switch (idx) {
        case 0: fateHand(unit); break;
        case 1: fateFlesh(unit); break;
        case 2: fateMindGoggles(unit); break;
        case 3: fateBox(unit); break;
        case 4: fateDevour(unit); break;
        case 5: fateScepter(unit); break;
    }
}

// 1. 命运之手:下回合己方法术牌花费为0(仅一回合)
function fateHand(unit) {
    gameState._fateFreeSpells = true;
    showHeroDeployText(unit, '命运之手:法术0费', '#f1c40f', 2000);
}

// 2. 血肉诅咒:从卡牌库随机3个非法术卡下在己方半场(效果保留)
function fateFlesh(unit) {
    const pool = cardLibrary.filter(c => !c.spell && !c.trainingOnly && !c.dirtyRat);
    const team = unit.team;
    for (let i = 0; i < 3; i++) {
        if (!pool.length) break;
        const card = pool[Math.floor(Math.random() * pool.length)];
        for (let a = 0; a < 30; a++) {
            const r = team === 'red' ? 14 + Math.floor(Math.random() * 14) : Math.floor(Math.random() * 14);
            const c = 4 + Math.floor(Math.random() * 16);
            if (isBlueBase(r, c) || isRedBase(r, c)) continue;
            if (gameState.units.some(u => u.row === r && u.col === c)) continue;
            const nu = createUnitFromCard(card, team, r, c);
            gameState.units.push(nu);
            renderUnit(nu);
            runDeployEffects(nu);
            break;
        }
    }
    // 联机实时同步:召唤的3个单位对方可见
    syncOnlineNow();
}

// 3. 夺心护目镜:选择3个敌方单位变己方,移回己方半场随机位置
function fateMindGoggles(unit) {
    if (!gameState._fatePick) gameState._fatePick = { count: 3, picked: 0 };
    gameState._fatePickUnit = unit;
    clearHighlights();
    gameState.units.forEach(u => {
        if (u.team === unit.team || u.ghost || u._removing) return;
        gameState.board[u.row][u.col].classList.add('tank-target');
    });
}

// 4. 神秘魔盒:本局每用过1个法术随机释放1个(增益→队友、伤害→敌人),逐个放,回合结束全放完
function fateBox(unit) {
    const count = gameState.spellsCastThisGame || 0;
    const spells = cardLibrary.filter(c => c.spell);
    if (!spells.length || count <= 0) return;
    const picks = [];
    for (let i = 0; i < count; i++) picks.push(spells[Math.floor(Math.random() * spells.length)]);
    if (!gameState._saronQueue) gameState._saronQueue = [];
    picks.forEach((s, i) => {
        gameState._saronQueue.push({ spell: s, unit: unit });
        setTimeout(() => {
            const qi = gameState._saronQueue.findIndex(q => q.spell === s && q.unit === unit);
            if (qi >= 0) gameState._saronQueue.splice(qi, 1);
            if (!gameState._saronSkip) castRandomSpell(s, unit);
        }, 400 * (i + 1));
    });
}

// 5. 吞噬之饥:吞噬场上所有敌方单位,获得其攻击力和血量
function fateDevour(unit) {
    let atk = 0, hp = 0;
    gameState.units.slice().forEach(e => {
        if (e.team === unit.team || e.ghost || e._removing) return;
        if (isHeroShieldedFrom(e, unit)) return; // 英雄不吃命运技能
        atk += e.attack || 0;
        hp += e.maxHp || 0;
        removeUnit(e);
    });
    unit.attack = (unit.attack || 0) + atk;
    unit.maxHp = (unit.maxHp || 0) + hp;
    unit.currentHp = (unit.currentHp || 0) + hp;
    updateUnitHp(unit);
    renderUnit(unit);
    showHeroDeployText(unit, '吞噬之饥', '#c0392b', 2000);
    // 联机实时同步:吞噬后对方看到单位消失和属性变化
    syncOnlineNow();
}

// 6. 燃烧权杖:随机目标(任意单位/大本营)10伤,一次一次直到一方大本营归零
function fateScepter(unit) {
    let stop = false;
    const step = () => {
        if (stop || gameState.gameOver) return;
        const targets = [];
        gameState.units.forEach(u => { if (!u.ghost && !u._removing) targets.push({ type: 'unit', u }); });
        targets.push({ type: 'base', team: 'red' });
        targets.push({ type: 'base', team: 'blue' });
        const t = targets[Math.floor(Math.random() * targets.length)];
        if (t.type === 'unit') {
            t.u.currentHp -= 10;
            updateUnitHp(t.u);
            showCritText(t.u.row, t.u.col, '权杖');
            if (t.u.currentHp <= 0) removeUnit(t.u);
        } else {
            damageBase(t.team === 'blue', 10);
            updateBaseHpDisplay();
            showCritText(1, 15, '权杖');
        }
        // 联机实时同步:每次伤害后同步(对方看到血量变化/死亡)
        syncOnlineNow();
        if (gameState.redBaseHp <= 0 || gameState.blueBaseHp <= 0) {
            stop = true;
            checkGameOver();
            return;
        }
        setTimeout(step, 600);
    };
    setTimeout(step, 400);
}

// 命运之手:法术0费处理(己方回合法术花费为0)
function dirtyRatSummon(unit) {
    const enemyDeck = gameState.battleDeck.filter(c => !c.spell && !c.trainingOnly && !c.dirtyRat); // 不能召唤脏鼠
    if (!enemyDeck.length) return;
    const card = enemyDeck[Math.floor(Math.random() * enemyDeck.length)];
    const enemyTeam = unit.team === 'red' ? 'blue' : 'red';
    for (let attempt = 0; attempt < 30; attempt++) {
        const r = enemyTeam === 'blue' ? Math.floor(Math.random() * 14) : 14 + Math.floor(Math.random() * 14);
        const c = 4 + Math.floor(Math.random() * 16); // 尽量远离棋盘两边(列4-19)
        if (isBlueBase(r, c) || isRedBase(r, c)) continue;
        if (gameState.units.some(u => u.row === r && u.col === c)) continue;
        const nu = createUnitFromCard(card, enemyTeam, r, c);
        if (nu.dirtyRat) nu._dirtySummoned = true; // 防无限递归
        gameState.units.push(nu);
        renderUnit(nu);
        // 只触发亲卫队(典狱长守卫/雷斯亲卫队/战车)与觉醒骷髅海,其它登场效果(命运转盘/金卡文字/雷诺回血等)不触发
        if (nu.summon) summonWardenGuards(nu);
        if (nu.leisiSpawn) summonLeisiGuards(nu);
        if (nu.skullArmy) spawnSkullArmy(nu);
        if (nu.tankSpawn) {
            [[0,-1],[0,1]].forEach(p => {
                const nr = nu.row + p[0], nc = nu.col + p[1];
                if (!isValidPosition(nr, nc)) return;
                if (gameState.units.some(u => u.row === nr && u.col === nc)) return;
                const tank = { id: 'tank_' + Date.now() + '_' + Math.random(), name: '战车', attack: 3, maxHp:6, currentHp:6, armor: 2, armorPen: 1, moveRange: 99, attackRange: 3, team: nu.team, row: nr, col: nc, artwork: 'tank', tank: true, tankMaster: nu.id };
                gameState.units.push(tank);
                renderUnit(tank);
            });
        }
        break;
    }
}

function deployUnit(row, col) {
    if (gameState.deployPosition === null) return;

    const cardIndex = gameState.deployPosition;
    const card = gameState.battleDeck[cardIndex];

    if (!card) return;

    // 所有带冷却的卡牌:冷却期间禁止再次部署
    const _cdIds = ['reynolds', 'reynolds_jackson', 'yogg', 'yogg_fate', 'yogg_saron', 'guff'];
    const _hasCd = card.zeppelin || card.stormDragon || card.grandWizard || _cdIds.includes(card.id);
    if (_hasCd) {
        const cdLeft = card._cd || 0;
        if (cdLeft > 0) {
            alert((card.name || '卡牌') + '冷却中，还需 ' + cdLeft + ' 个己方回合');
            closeDeployModalFunc();
            return;
        }
    }

    // 法术卡:全图任意格直接施放(不创建单位)
    if (card.spell) {
        // 后手能量卡:蓝方专用,立即+1能量(本回合),整局一次用完消失
        if (card.blueEnergyCard) {
            if (gameState.currentTurn === 'blue') {
                gameState.blueEnergy = Math.min(gameState.blueEnergy + 1, gameState.blueMaxEnergy || gameState.maxEnergy);
                updateEnergyDisplay();
                // 联机:+1能量显示在蓝方大本营,并实时同步能量条
                showHeroDeployText({ row: 1, col: 12, team: 'blue' }, '+1能量', '#3498db', 1000);
                if (gameState.onlineMode && typeof syncOnlineNow === 'function') syncOnlineNow();
            }
            // 用后从卡组移除(整局一次)
            gameState.battleDeck = gameState.battleDeck.filter(c => c.id !== 'blue_energy_card');
            closeDeployModalFunc();
            return;
        }
        // 导弹/滚石:目标确认成功(kill)时才扣费,点技能型目标不扣费
        if (card.missileLaunch || card.rollingStone) {
            castSpell(card, row, col);
            closeDeployModalFunc();
            return;
        }
        const curE = gameState.currentTurn === 'red' ? gameState.redEnergy : gameState.blueEnergy;
        if (curE < card.cost) { alert('能量不足!'); closeDeployModalFunc(); return; }
        if (gameState.currentTurn === 'red') gameState.redEnergy -= card.cost;
        else gameState.blueEnergy -= card.cost;
        updateEnergyDisplay();
        castSpell(card, row, col);
        closeDeployModalFunc();
        return;
    }

    // 训练木偶仅可在训练营模式使用(maxEnergy=500 是训练营专属,AI/联机/其他模式全部拦截)
    if (card.trainingOnly && gameState.maxEnergy < 500) {
        alert('训练木偶仅可在训练营模式中使用');
        closeDeployModalFunc();
        return;
    }

    // 弹坑内不可部署(掘地矿工除外)
    if ((gameState.craters || []).some(c => c.row === row && c.col === col) && !card.miner) {
        alert('弹坑内不可部署!');
        closeDeployModalFunc();
        return;
    }

    // 小喷菇:每回合最多部署1个
    if (card.smallShroom && (gameState.shroomCount[gameState.currentTurn] || 0) >= 1) {
        alert('小喷菇每回合最多部署1个!');
        closeDeployModalFunc();
        return;
    }

    // 非矿工卡不能部署在敌方半场/大本营(法术卡全图)
    if (!card.miner && !card.spell) {
        const isBase = isBlueBase(row, col) || isRedBase(row, col);
        if (isBase) { alert('大本营内不可部署!'); return; }
        if (gameState.currentTurn === 'red' && row <= 13) { alert('矿工以外的卡不能部署在敌方半场!'); return; }
        if (gameState.currentTurn === 'blue' && row >= 14) { alert('矿工以外的卡不能部署在敌方半场!'); return; }
    } else {
        if (isBlueBase(row, col) || isRedBase(row, col)) { alert('大本营内不可部署!'); return; }
    }
    const unitAtPos = gameState.units.find(u => u.row === row && u.col === col);
    if (unitAtPos) {
        alert('该位置已有单位!');
        return;
    }

    // 检查能量(尤格萨隆:每释放一个法术牌减1花费;混乱触须:免费计数内花费为0)
    const currentEnergy = gameState.currentTurn === 'red' ? gameState.redEnergy : gameState.blueEnergy;
    let cardCost = cardRealCost(card);
    if (card.grandWizard) cardCost = gwCostFor(gameState.currentTurn);
    if (card.yogg) cardCost = getYoggCost();
    if (card.chaosTentacle && gameState._freeTentacles > 0) cardCost = 0;
    if (currentEnergy < cardCost) {
        alert('能量不足!');
        return;
    }

    // 创建单位
    const unit = createUnitFromCard(card, gameState.currentTurn, row, col);
    grantStartEnergy(unit);
    if (unit.cardId === 'madara') sfxBoth('madara_deploy');
    if (unit.cardId === 'yogg') sfxBoth('yogg_deploy');
    if (unit.cardId === 'yogg_saron') sfxBoth('yogg_saron_deploy');
    if (unit.cardId === 'yogg_fate') sfxBoth('yogg_fate_deploy');
    if (unit.cardId === 'reynolds') sfxBoth('reynolds_deploy');
    if (unit.cardId === 'reynolds_jackson') sfxBoth('reynolds_jackson_deploy');
    if (unit.cardId === 'spec_squad') sfxBoth('spec_squad_deploy');
    if (unit.cardId === 'guff') sfxBoth('guff_deploy');
    if (unit.cardId === 'dirty_rat') sfxBoth('dirty_rat_deploy');
    if (unit.cardId === 'undead_giant') sfxBoth('undead_giant_deploy');
    if (unit.cardId === 'asala_soldier') sfxBoth('asala_deploy');
    if (unit.cardId === 'dragon_baby') sfxBoth('dragon_baby_deploy');
    if (unit.cardId === 'blowdart_goblin') sfxBoth('blowdart_goblin_deploy');
    if (unit.cardId === 'hog_rider') sfxBoth('hog_rider_deploy');
    if (unit.cardId === 'golem') sfxBoth('golem_deploy');
    if (unit.cardId === 'heal_fairy') sfxBoth('heal_fairy_deploy');
    if (unit.cardId === 'fisherman') sfxBoth('fisherman_deploy');
    if (unit.cardId === 'shangbole') sfxBoth('shangbole_deploy');

    // 小喷菇部署计数
    if (unit.smallShroom) {
        gameState.shroomCount[gameState.currentTurn] = (gameState.shroomCount[gameState.currentTurn] || 0) + 1;
    }
    // 混乱触须:消耗一次免费次数
    if (card.chaosTentacle && gameState._freeTentacles > 0) gameState._freeTentacles--;
    gameState.units.push(unit);
    if (unit.joseph) { unit.armorPen = 999; spawnJosephCamera(unit); }
    if (unit.seed) unit._seedArmed = true;
    // 部署到火场:立即附着燃烧(齐柏林亡语火场只烧敌方)
    if (typeof checkFireZoneBurn === 'function') checkFireZoneBurn(unit);

    // 扣除能量
    if (gameState.currentTurn === 'red') {
        gameState.redEnergy -= cardCost;
        updateEnergyDisplay();
    } else {
        gameState.blueEnergy -= cardCost;
        updateEnergyDisplay();
    }
    if (card._blitzDiscount) delete card._blitzDiscount;
    // 手牌轮换:用掉一张后补入一张未显示的卡
    rotateHandAfterUse(card.id);
    // 累计能量消耗:天鹰火炮开启条件(敌方花费30能量)
    gameState.energySpent[gameState.currentTurn] = (gameState.energySpent[gameState.currentTurn] || 0) + cardCost;
    if (card.zeppelin) card._cd = 3;
    if (card.stormDragon) card._cd = 4;
    if (card.grandWizard) { card._cd = 6; gameState._reviveDiscount[gameState.currentTurn] = 0; }
    if (card.id === 'reynolds' || card.id === 'reynolds_jackson') card._cd = 6;
    if (card.id === 'yogg') card._cd = 4;
    if (card.id === 'yogg_fate') card._cd = 4;
    if (card.id === 'yogg_saron') card._cd = 2;
    if (card.id === 'guff') card._cd = 5;
    checkEagleArtillery();
    // 导演部署后:法术减费机制回归原价(重新从20起算)
    if (card.yogg) gameState.spellsCastThisGame = 0;

    // 不从出战卡组移除,局内可以无限放置(只要能量够)

    // 关闭部署弹窗
    closeDeployModalFunc();

    // 三叶草:吹走敌方空中单位
    if (unit.clover) { cloverBlow(unit); }
    // 重生大巫师:登场复活本局所有阵亡己方单位
    if (unit.grandWizard) { grandWizardReviveAll(unit); }
    // 精英哥布林:部署为2×2四只哥布林,本体不出现
    if (unit.goblinSquad) {
        // 先移除本体,腾出部署格给左上角那只哥布林
        const gCell = gameState.board[unit.row] && gameState.board[unit.row][unit.col];
        const gEl = gCell ? gCell.querySelector('.unit') : null;
        if (gEl) gEl.remove();
        gameState.units = gameState.units.filter(u => u.id !== unit.id);
        spawnGoblinSquad(unit.row, unit.col, unit.team);
        return;
    }
    // 觉醒皇家卫队:部署为6个横向卫兵(每两个间隔1格),本体不出现
    if (unit.royalGuard) {
        spawnRoyalGuards(unit);
        gameState.units = gameState.units.filter(u => u.id !== unit.id);
        return;
    }

    // 矿工地道特效(延迟渲染)
    if (unit.miner) {
        const dist = Math.max(Math.abs(unit.row - (unit.team === 'red' ? 26 : 1)), Math.abs(unit.col - 15));
        const bends = Math.max(1, Math.min(6, Math.floor(dist / 5) + 1));
        const tunnelTime = bends * 300;
        showMinerTunnel(unit);
        setTimeout(() => {
            renderUnit(unit);
            // 联机实时同步:矿工出土后立即同步(对面看到矿工图标)
            syncOnlineNow();
        }, tunnelTime);
        // 联机实时同步:部署后先同步一次(对面提前看到矿工隧道状态)
        syncOnlineNow();
        return;
    }

    // 渲染单位
    renderUnit(unit);

    // 部署生效效果(英雄台词/沙尘暴/召唤类--玩家与AI共用)
    runDeployEffects(unit);
    // 联机实时同步:下兵后立即同步(对面实时看到新单位)
    syncOnlineNow();

}

// ===== 单位移动平移动画 =====
function unitSlideDuration(fromR, fromC, toR, toC) {
    const dist = Math.max(Math.abs(toR - fromR), Math.abs(toC - fromC));
    return Math.min(520, Math.max(180, 120 + dist * 55));
}
// 金铲铲棋盘带 3D 旋转和缩放,unit 上的 translate 会被放大/压缩,
// 所以先用一次探针量出「本地 px → 屏幕 px」的横竖比例,平移动画才不会跑偏
let _gbMoveK = null;
function gbMoveK(el) {
    if (_gbMoveK && _gbMoveK.w === window.innerWidth && _gbMoveK.h === window.innerHeight) return _gbMoveK;
    const k = { kx: 1, ky: 1, w: window.innerWidth, h: window.innerHeight };
    if (el && el.getBoundingClientRect) {
        const saveT = el.style.translate, saveTr = el.style.transition;
        try {
            el.style.transition = "none";
            const r0 = el.getBoundingClientRect();
            el.style.translate = "50px 0px";
            const r1 = el.getBoundingClientRect();
            el.style.translate = "0px 50px";
            const r2 = el.getBoundingClientRect();
            const kx = (r1.left - r0.left) / 50;
            const ky = (r2.top - r0.top) / 50;
            if (Math.abs(kx) > 0.05) k.kx = kx;
            if (Math.abs(ky) > 0.05) k.ky = ky;
        } catch (e) {}
        el.style.translate = saveT;
        el.style.transition = saveTr;
        void el.offsetWidth;
    }
    _gbMoveK = k;
    return k;
}
window.addEventListener('resize', () => { _gbMoveK = null; });
// 金铲铲专用:按移速算时长的线性平移(可从上一段动画的当前位置无缝接续)
function slideUnitSmooth(el, unit, fromR, fromC, prevRect) {
    if (!el || !unit) return;
    const nr = el.getBoundingClientRect();
    let dx, dy;
    if (prevRect) {
        dx = prevRect.left - nr.left;
        dy = prevRect.top - nr.top;
    } else {
        // 用格子的实际屏幕尺寸当步长(格子是斜着压扁的,不能拿 cellW/cellH 顶)
        const host = el.closest ? el.closest('.cell') : null;
        const cr = host ? host.getBoundingClientRect() : null;
        dx = (fromC - unit.col) * (cr ? cr.width : cellW);
        dy = (fromR - unit.row) * (cr ? cr.height : cellH);
    }
    if (Math.abs(dx) < 0.5 && Math.abs(dy) < 0.5) return;
    // 时长按「实际要走的像素距离 / 移速」算:接续动画时剩余距离更短,也就更快,不会越走越慢
    const pxDist = Math.max(Math.abs(dx), Math.abs(dy));
    const cellsPerSec = Math.max(0.35, (unit.moveRange || 1) * 0.42);
    const pxPerSec = Math.max(1, cellW * cellsPerSec);
    const ms = Math.min(1200, Math.max(60, (pxDist / pxPerSec) * 1000));
    // 屏幕像素差 → translate 用的本地像素
    const _k = gbMoveK(el);
    if (_k.kx) dx = dx / _k.kx;
    if (_k.ky) dy = dy / _k.ky;
    el.style.transition = "none";
    el.style.translate = dx + "px " + dy + "px";
    void el.offsetWidth;
    el.style.transition = "translate " + ms + "ms linear";
    el.style.translate = "0px 0px";
    el.style.zIndex = "30";
    if (el._slideTimer) clearTimeout(el._slideTimer);
    el._slideTimer = setTimeout(() => {
        el.style.transition = "";
        el.style.translate = "";
        el.style.zIndex = "";
        el._slideTimer = null;
    }, ms + 30);
}

function slideUnitElement(el, fromR, fromC, toR, toC, dur) {
    if (!el || fromR === toR && fromC === toC) return;
    const dx = (fromC - toC) * cellW;
    const dy = (fromR - toR) * cellH;
    const ms = dur || unitSlideDuration(fromR, fromC, toR, toC);
    // 用独立 translate 属性做动画:不会被 .unit 的 transform(含蓝方翻转)覆盖
    el.style.transition = "none";
    el.style.translate = dx + "px " + dy + "px";
    void el.offsetWidth;
    el.style.transition = "translate " + ms + "ms cubic-bezier(0.25, 0.8, 0.35, 1)";
    el.style.translate = "0px 0px";
    el.style.zIndex = "30";
    if (el._slideTimer) clearTimeout(el._slideTimer);
    el._slideTimer = setTimeout(() => {
        el.style.transition = "";
        el.style.translate = "";
        el.style.zIndex = "";
        el._slideTimer = null;
    }, ms + 40);
}

// 移动单位
// 移动单位
function moveUnit(row, col) {
    if (!gameState.selectedUnit) return;
    if (gameState.mirror && gameState.mirror.active && (gameState.mirror.localView || gameState.mirror.view) === 'mirror') {
        if (gameState.currentTurn !== gameState.mirror.team) return;
        if (gameState.onlineMode && typeof onlineTeam !== 'undefined' && onlineTeam !== gameState.mirror.team) return;
        if (!gameState.selectedUnit.joseph) return;
    }

    const unit = gameState.selectedUnit;
    if (gameState.shadow && gameState.shadow.active && (gameState.shadow.localView || gameState.shadow.view) === 'shadow') {
        if (gameState.currentTurn !== gameState.shadow.team) return;
        if (!unit.cordelius) return;
    }
    // 被巡视者咬住:无法移动
    if (unit.grabbed) {
        clearHighlights();
        gameState.selectedUnit = null;
        return;
    }
    const oldRow = unit.row;
    const oldCol = unit.col;

    // 目的地已被占用则不能移动(防止警车压到警察等重叠)
    // 解斑须佐:目标格被敌人占则先推走(须佐推着敌人走)
    if (unit.madaraSolve && unit._susanooActive) {
        const blocker = gameState.units.find(u => u.row === row && u.col === col && u.id !== unit.id && u.team !== unit.team && !u.ghost && !u._removing);
        if (blocker) {
            const mdr = Math.sign(row - unit.row), mdc = Math.sign(col - unit.col);
            if (mdr !== 0 || mdc !== 0) knockbackUnit(blocker, mdr, mdc, 2);
        }
    }
    if (gameState.units.some(u => u.id !== unit.id && u.row === row && u.col === col)) {
        clearHighlights();
        gameState.selectedUnit = null;
        return;
    }

    // 更新位置
    unit.row = row;
    unit.col = col;

    // 累计已用移动点数(曼哈顿距离),允许分次移动
    const distance = Math.abs(row - oldRow) + Math.abs(col - oldCol);
    gameState.moveUsed[unit.id] = (gameState.moveUsed[unit.id] || 0) + distance;
    unit.lastMoveDist = distance;

    // 艾琳黄圈:出圈/进圈受伤(穿甲1)
    gameState.erinRings.forEach(r => {
        if (r.team === unit.team) return;
        const inOld = Math.max(Math.abs(oldRow - r.row), Math.abs(oldCol - r.col)) <= 1;
        const inNew = Math.max(Math.abs(row - r.row), Math.abs(col - r.col)) <= 1;
        if (inOld !== inNew) {
            unit.currentHp -= 1;
            updateUnitHp(unit);
            showCritText(row, col, '圈');
            if (unit.currentHp <= 0) removeUnit(unit);
        }
    });

    // 更新UI
    const oldCell = gameState.board[oldRow][oldCol];
    const newCell = gameState.board[row][col];

    const unitElement = oldCell.querySelector('.unit');
    if (unitElement) {
        // 金铲铲:记录移动前的视觉位置,用于按移速做连续平移
        let _prevRect = null;
        if (gameState.gbMode && unit.moveRange) { try { _prevRect = unitElement.getBoundingClientRect(); } catch (e) {} }
        oldCell.removeChild(unitElement);
        newCell.appendChild(unitElement);
        // 移到/离开最后一排时切换血条朝向
        if (Array.isArray(gameState.board)) {
            unitElement.classList.toggle('hp-bar-top', unit.row === gameState.board.length - 1);
        }
        if (gameState.gbMode && unit.moveRange) {
            slideUnitSmooth(unitElement, unit, oldRow, oldCol, _prevRect);
        } else {
            // 平移动画(人机/本地一致)
            slideUnitElement(unitElement, oldRow, oldCol, row, col);
        }
    }

    // 镜分身镜像跟随:镜移动 d,分身反向移动 d(保持关于对称中心镜像)
    if (unit.mirror && unit._mirrorClone && unit._mirrorCenter) {
        const c = unit._mirrorCenter;
        const nr = 2 * c.row - unit.row;
        const nc = 2 * c.col - unit.col;
        if (isValidPosition(nr, nc)) {
            unit._mirrorClone.row = nr;
            unit._mirrorClone.col = nc;
            renderMirrorClone(unit);
        }
    }
    // 解斑须佐:移动推前方敌人(沿移动方向,逐格推直到离开须佐3×3)
    if (unit.madaraSolve && unit._susanooActive && unit.lastMoveDist > 0) {
        const mdr = Math.sign(unit.row - oldRow), mdc = Math.sign(unit.col - oldCol);
        gameState.units.slice().forEach(p => {
            if (p.team === unit.team || p.ghost || p._removing) return;
            if (p.row === unit.row && p.col === unit.col) return;
            // 须佐 3×3 内的敌人全部推走(沿移动方向,连锁推开挡路单位,直到离开须佐)
            if (Math.max(Math.abs(p.row - unit.row), Math.abs(p.col - unit.col)) > 1) return;
            for (let i = 1; i <= 3; i++) {
                if (Math.max(Math.abs(p.row - unit.row), Math.abs(p.col - unit.col)) > 1) break;
                if (!susanooPush(p, mdr, mdc)) break;
            }
        });
        // 须佐视觉跟随解斑
        renderSusanooVisual(unit);
    }
    syncShinraFieldToOwner(unit);
    // 精英冰人冰场随自己移动
    if (unit.eliteIce && unit._iceSkillActive) {
        gameState.iceFields.forEach(f => {
            if (f.owner === unit.id) { f.row = unit.row; f.col = unit.col; }
        });
        renderIceFields();
        // 金铲铲:冰场只跟随位置,不再每次移动都补冻(否则等于永久冰冻)
        if (!gameState.gbMode) freezeEnemiesInIce(gameState.iceFields.find(f => f.owner === unit.id));
    }
    // 黑绝显现:附身队友一回合移动超5格(光晕加重,承受伤害)
    if (unit._possessed && unit.zetsu && !unit.zetsu.revealed && (gameState.moveUsed[unit.id] || 0) > 5) {
        unit.zetsu.revealed = true;
        const uel2 = newCell.querySelector('.unit');
        if (uel2) uel2.classList.add('zetsu-revealed');
    }

    // 更新烟雾可见性
    updateSmokeVisibility();

    // 踏入火焰区域
    checkFireZoneBurn(unit);

    // 疾风弹力绳重绘
    if (unit.galeSkillActive && unit.galeAnchor) drawGaleRope(unit);

    // 皮尔斯:移动路线经过弹壳格自动拾起(不必停在弹壳格,路径上多个弹壳逐个拾取攻击)
    if (unit.pierce) {
        const path = [];
        const steps = Math.max(Math.abs(row - oldRow), Math.abs(col - oldCol));
        for (let i = 0; i <= steps; i++) {
            const pr = Math.round(oldRow + (row - oldRow) * i / steps);
            const pc = Math.round(oldCol + (col - oldCol) * i / steps);
            if (!path.some(p => p[0] === pr && p[1] === pc)) path.push([pr, pc]);
        }
        let guard = 0;
        while (guard < 30 && gameState.shells.length > 0) {
            const idx = gameState.shells.findIndex(s => path.some(p => p[0] === s.row && p[1] === s.col));
            if (idx === -1) break;
            gameState.shells.splice(idx, 1);
            renderShells();
            pierceShellAutoAttack(unit);
            guard++;
        }
    }
    if (unit.heroUnit) updateHeroBaseClass(unit);
    // 中毒/凋零特效跟随移动
    syncStatusFxPositions();
    // 联机:通知对面播放移动动画(而不是瞬移)
    if (gameState.onlineMode && typeof ws !== 'undefined' && ws && ws.readyState === 1) {
        ws.send(JSON.stringify({ type: 'fx', fx: { kind: 'move', id: unit.id, fromR: oldRow, fromC: oldCol, toR: row, toC: col } }));
    }
    // 联机实时同步:移动后立即同步(对面实时看到走位)
    syncOnlineNow();
}

// 猕猴桃:标出 6 格内可掷棒的格子
function kiwiMarkTargets(u) {
    for (let r = u.row - 6; r <= u.row + 6; r++) {
        for (let c = u.col - 6; c <= u.col + 6; c++) {
            if (!isValidPosition(r, c)) continue;
            if (isBlueBase(r, c) || isRedBase(r, c)) continue;
            if (Math.max(Math.abs(r - u.row), Math.abs(c - u.col)) > 6) continue;
            gameState.board[r][c].classList.add("pierce-target");
        }
    }
}

// ===== 猕猴桃:金箍棒 =====
function kiwiThrow(u, row, col) {
    if (!u || u._removing) return;
    if (gameState.attackedUnits.has(u.id)) { showHeroDeployText(u, "本回合已攻击", "#888888", 900); return; }
    const d = Math.max(Math.abs(row - u.row), Math.abs(col - u.col));
    if (d > 6) return;
    gameState.attackedUnits.add(u.id);
    clearHighlights();
    sendSkillFx("kiwiThrow", u, row, col);
    if (!gameState.kiwiStaffs) gameState.kiwiStaffs = [];
    // 先清掉旧的(理论上只会存在一根)
    gameState._guardianMode = null;
    gameState.kiwiStaffs = [];
    const staff = { row: row, col: col, team: u.team, ownerId: u.id };
    gameState.kiwiStaffs.push(staff);
    showKiwiStaffFly(u, row, col);
    // 落地后每转一圈造成一次伤害(共 3 圈)
    kiwiDamageTicks(staff, 3);
    syncOnlineNow();
}

// 金箍棒飞出:从猕猴桃位置飞向目标格
function showKiwiStaffFly(u, row, col) {
    const board = document.getElementById("gameBoard");
    if (!board) return;
    const el = document.createElement("div");
    el.className = "kiwi-staff";
    el.style.left = (u.col * cellW + cellW / 2) + "px";
    el.style.top = (u.row * cellH + cellH / 2) + "px";
    el.style.transition = "left 0.32s linear, top 0.32s linear";
    board.appendChild(el);
    requestAnimationFrame(() => {
        requestAnimationFrame(() => {
            el.style.left = (col * cellW + cellW / 2) + "px";
            el.style.top = (row * cellH + cellH / 2) + "px";
        });
    });
    setTimeout(() => { if (el.parentNode) el.remove(); renderKiwiStaffs(); }, 340);
}

// 场上金箍棒渲染(持续旋转)
function renderKiwiStaffs() {
    document.querySelectorAll(".kiwi-staff-live").forEach(e => e.remove());
    (gameState.kiwiStaffs || []).forEach(st => {
        const board = document.getElementById("gameBoard");
        if (!board) return;
        const el = document.createElement("div");
        el.className = "kiwi-staff kiwi-staff-live";
        el.style.left = (st.col * cellW + cellW / 2) + "px";
        el.style.top = (st.row * cellH + cellH / 2) + "px";
        board.appendChild(el);
    });
}

// 造成 n 次 3×3 伤害(每 400ms 一次)
function kiwiDamageTicks(staff, times) {
    for (let i = 0; i < times; i++) {
        setTimeout(() => {
            if (!staff || staff.gone) return;
            gameState.units.slice().forEach(e => {
                if (e.team === staff.team || e.ghost || e._removing || e.currentHp <= 0) return;
                if (Math.max(Math.abs(e.row - staff.row), Math.abs(e.col - staff.col)) > 1) return;
                const dmg = Math.max(0, 3 - Math.max(0, (e.armor || 0)));
                e.currentHp -= dmg;
                updateUnitHp(e);
                if (e.currentHp <= 0) removeUnit(e);
            });
            syncOnlineNow();
        }, 550 + i * 550);
    }
}

function kiwiHitVisual(row, col) {
    const cell = gameState.board[row] && gameState.board[row][col];
    if (!cell) return;
    for (let dr = -1; dr <= 1; dr++) {
        for (let dc = -1; dc <= 1; dc++) {
            const r = row + dr, c = col + dc;
            if (!isValidPosition(r, c)) continue;
            const cel = gameState.board[r] && gameState.board[r][c];
            if (!cel) continue;
            const el = document.createElement("div");
            el.className = "kiwi-hit";
            cel.appendChild(el);
            setTimeout(() => { if (el.parentNode) el.remove(); }, 450);
        }
    }
}

// 敌方回合结束:再造成 3 次伤害,然后消失
function kiwiEndEnemyTurn(prevTurn) {
    if (!gameState.kiwiStaffs || !gameState.kiwiStaffs.length) return;
    const ending = gameState.kiwiStaffs.filter(st => st.team !== prevTurn);
    if (!ending.length) return;
    ending.forEach(st => { kiwiDamageTicks(st, 3); });
    setTimeout(() => {
        gameState.kiwiStaffs = (gameState.kiwiStaffs || []).filter(st => st.team === prevTurn);
        renderKiwiStaffs();
    }, 550 + 3 * 550 + 120);
}

// 雷电精灵:蓝色闪电连锁(每跳 0.2 秒,可继续向外连)
function lightningChainFrom(attacker, startTarget) {
if (!attacker || !startTarget) return;
const enemyTeam = attacker.team === "red" ? "blue" : "red";
const hit = new Set([startTarget.id]);
const links = [];
const MAX_CHAIN = 8; // 最多连锁 8 个敌人
let wave = [startTarget];
let guard = 0;
while (wave.length && guard < 12 && links.length < MAX_CHAIN) {
    guard++;
    const nextWave = [];
    for (const from of wave) {
        if (from._removing) continue;
        if (links.length >= MAX_CHAIN) break;
        const targets = gameState.units.filter(e =>
            e.team === enemyTeam && !e.ghost && !e._removing && e.id !== from.id && !hit.has(e.id) &&
            Math.max(Math.abs(e.row - from.row), Math.abs(e.col - from.col)) <= 4
        );
        for (const t of targets) {
            if (links.length >= MAX_CHAIN) break;
            hit.add(t.id);
            nextWave.push(t);
            links.push({ from: from, to: t });
        }
    }
    wave = nextWave;
}
links.forEach((link, i) => {
    setTimeout(() => {
        showLightningChainBolt(link.from, link.to);
        if (!link.to._removing && link.to.currentHp > 0) {
            link.to.currentHp -= 1;
            updateUnitHp(link.to);
            if (link.to.currentHp <= 0) removeUnit(link.to);
        }
    }, i * 200);
});
if (links.length) setTimeout(() => syncOnlineNow(), links.length * 200 + 60);
sendSkillFx("lightningChain", attacker, startTarget.row, startTarget.col);
}

// 蓝色闪电链:两点之间锯齿折线
function showLightningChainBolt(from, to) {
const board = document.getElementById("gameBoard");
if (!board || !from || !to) return;
const x1 = from.col * cellW + cellW / 2;
const y1 = from.row * cellH + cellH / 2;
const x2 = to.col * cellW + cellW / 2;
const y2 = to.row * cellH + cellH / 2;
const segs = 5;
const pts = [];
for (let i = 0; i <= segs; i++) {
    const t = i / segs;
    const jitter = (i === 0 || i === segs) ? 0 : (Math.random() * 9 - 4.5);
    const nx = x1 + (x2 - x1) * t;
    const ny = y1 + (y2 - y1) * t;
    const dx = x2 - x1, dy = y2 - y1;
    const len = Math.hypot(dx, dy) || 1;
    pts.push([nx - (dy / len) * jitter, ny + (dx / len) * jitter]);
}
const left = Math.min(x1, x2) - 12;
const top = Math.min(y1, y2) - 12;
const w = Math.abs(x2 - x1) + 24;
const h = Math.abs(y2 - y1) + 24;
const svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
svg.setAttribute("class", "lightning-chain");
svg.setAttribute("width", w);
svg.setAttribute("height", h);
svg.style.left = left + "px";
svg.style.top = top + "px";
const line = document.createElementNS("http://www.w3.org/2000/svg", "polyline");
line.setAttribute("points", pts.map(p => (p[0] - left).toFixed(1) + "," + (p[1] - top).toFixed(1)).join(" "));
line.setAttribute("fill", "none");
line.setAttribute("stroke", "rgba(120,205,255,0.95)");
line.setAttribute("stroke-width", "2.4");
line.setAttribute("stroke-linecap", "round");
line.setAttribute("stroke-linejoin", "round");
svg.appendChild(line);
board.appendChild(svg);
setTimeout(() => { if (svg.parentNode) svg.remove(); }, 440);
}

// 攻击单位
// ===== 普攻子弹特效 =====
// 金铲铲近战:图标冲上去撞一下目标,再快速回位(每次出手触发一次,频率自然跟着攻速走)
// 用 margin 的 CSS transition 做位移:不受 transform(!important) 影响,也不会和平移动画打架
function gbMeleeLungeFx(atk, target) {
    if (!atk || !target || !gameState || !gameState.gbMode) return;
    try {
        const sel = id => document.querySelector('.unit[data-unit-id="' + id + '"]');
        const aEl = atk.id ? sel(atk.id) : null;
        if (!aEl || aEl._gbLunging) return;
        let tEl = target.id ? sel(target.id) : null;
        if (!tEl && gameState.board[target.row] && gameState.board[target.row][target.col]) {
            tEl = gameState.board[target.row][target.col];
        }
        if (!tEl || tEl === aEl) return;
        const board = document.getElementById('gameBoard');
        if (!board) return;
        const br = board.getBoundingClientRect();
        const sc = boardScreenScale(board, br);
        const ar = aEl.getBoundingClientRect();
        const tr = tEl.getBoundingClientRect();
        const dx = ((tr.left + tr.width / 2) - (ar.left + ar.width / 2)) / sc.sx;
        const dy = ((tr.top + tr.height / 2) - (ar.top + ar.height / 2)) / sc.sy;
        const dist = Math.hypot(dx, dy);
        if (dist < 1) return;
        // 冲到刚好压住对方图标(留一点重叠),不整格穿过去
        const reach = Math.min(dist * 0.8, Math.max(6, dist - 30));
        const mx = (dx / dist) * reach;
        const my = (dy / dist) * reach;
        aEl._gbLunging = true;
        const done = () => {
            try {
                aEl.style.transition = '';
                aEl.style.marginLeft = '';
                aEl.style.marginTop = '';
            } catch (e) {}
            aEl._gbLunging = false;
        };
        // 冲出去
        aEl.style.transition = 'margin-left 80ms cubic-bezier(.2,.9,.25,1), margin-top 80ms cubic-bezier(.2,.9,.25,1)';
        aEl.style.marginLeft = mx.toFixed(1) + 'px';
        aEl.style.marginTop = my.toFixed(1) + 'px';
        setTimeout(() => {
            if (!aEl.parentNode) { done(); return; }
            // 撞击瞬间:目标被顶一下并亮一下
            try {
                tEl.style.transition = 'margin-left 170ms ease-out, margin-top 170ms ease-out, filter 150ms ease-out';
                tEl.style.marginLeft = (mx * 0.28).toFixed(1) + 'px';
                tEl.style.marginTop = (my * 0.28).toFixed(1) + 'px';
                tEl.style.filter = 'brightness(1.7)';
                setTimeout(() => {
                    try {
                        tEl.style.marginLeft = '0px';
                        tEl.style.marginTop = '0px';
                        tEl.style.filter = '';
                        setTimeout(() => {
                            try { tEl.style.transition = ''; tEl.style.marginLeft = ''; tEl.style.marginTop = ''; } catch (e) {}
                        }, 200);
                    } catch (e) {}
                }, 60);
            } catch (e) {}
            // 快速回位
            aEl.style.transition = 'margin-left 120ms cubic-bezier(.4,0,.6,1), margin-top 120ms cubic-bezier(.4,0,.6,1)';
            aEl.style.marginLeft = '0px';
            aEl.style.marginTop = '0px';
            setTimeout(done, 140);
        }, 90);
    } catch (e) {}
}

// 金铲铲:渡鸦处决表现——图标飞到敌人头顶紧贴,斩杀后飞回原位
function gbRavenDiveFx(atk, target, onKill) {
    try {
        if (!atk || !target || !gameState || !gameState.gbMode) { if (onKill) onKill(); return; }
        const sel = id => document.querySelector('.unit[data-unit-id="' + id + '"]');
        const aEl = atk.id ? sel(atk.id) : null;
        const board = document.getElementById('gameBoard');
        if (!aEl || !board) { if (onKill) onKill(); return; }
        const br = board.getBoundingClientRect();
        const sc = boardScreenScale(board, br);
        const p1 = fxAnchorPoint(atk, atk.row, atk.col);
        const p2 = fxAnchorPoint(target, target.row, target.col);
        const uH = aEl.getBoundingClientRect().height / (sc.sy || 1);
        const clone = aEl.cloneNode(true);
        clone.removeAttribute('data-unit-id');
        clone.classList.add('gb-raven-dive');
        clone.style.left = p1.x + 'px';
        clone.style.top = p1.y + 'px';
        clone.style.marginLeft = '0px';
        clone.style.marginTop = '0px';
        board.appendChild(clone);
        // 飞到敌人正上方,紧贴敌人图标
        requestAnimationFrame(() => {
            clone.style.left = p2.x + 'px';
            clone.style.top = (p2.y - uH * 0.55) + 'px';
        });
        setTimeout(() => {
            const slash = document.createElement('div');
            slash.className = 'gb-raven-slash';
            slash.style.left = p2.x + 'px';
            slash.style.top = p2.y + 'px';
            board.appendChild(slash);
            try { if (onKill) onKill(); } catch (e) {}
            // 飞回原位
            setTimeout(() => {
                if (!clone.parentNode) return;
                clone.style.left = p1.x + 'px';
                clone.style.top = p1.y + 'px';
            }, 300);
            setTimeout(() => { try { clone.remove(); } catch (e) {} }, 800);
            setTimeout(() => { try { slash.remove(); } catch (e) {} }, 720);
        }, 230);
    } catch (e) { try { if (onKill) onKill(); } catch (e2) {} }
}

// 单位是否属于「只会近战」名单(金铲铲)
function gbIsContactUnit(u) {
    return !!(u && gameState && gameState.gbMode && (u.cardId in GB_CONTACT_ONLY || u.artwork in GB_CONTACT_ONLY));
}

// 按单位自身的攻击表现发射子弹(普攻与反击共用,保证特效一致)
function fireOwnAttackFx(atk, target) {
    if (!atk || !target) return false;
    // 喷火兵:朝目标喷出火焰(真火特效),不放子弹
    if (atk.fireAttack) { fireFlameJet(atk, target); return true; }
    if (atk.erin && typeof showErinBullet === 'function') { showErinBullet(atk, target); return true; }
    const st = bulletStyleFor(atk);
    if (st) { fireBullet(atk, target, st); return true; }
    return false;
}

// 金铲铲:出手表现强制表(按需求逐个指定,不自动推断)
// 只会近战:不管攻距多少都用冲撞,永远不打子弹
// 攻击距离 2 且没有专属弹道的一律是近战单位 => 只撞击(精英气球兵有自己的炸弹特效,不在这里)
const GB_CONTACT_ONLY = { cavalry: 1, night_witch: 1, supernova_giant: 1, beauty_vine: 1, ice_sprite: 1, dirty_rat: 1, lightning_sprite: 1, heal_fairy: 1, hog_rider: 1, elite_goblin: 1, patroller: 1, fisherman: 1, elite_ice: 1, elite_knight: 1, winter_squash: 1, golem: 1, skeleton_giant: 1, big_pekka: 1, snow_monster: 1, royal_guard: 1, sasuke_susanoo: 1, mirror: 1, super_knight: 1, yangjian: 1, pain_tendo: 1, factory_manager: 1, black_zetsu: 1, crog: 1, yogg_fate: 1, joseph: 1, hashirama: 1, guy_death_gate: 1, storm_dragon: 1 };
// 只靠自己的专属特效出手(金箍棒/豌豆/龙息/塔火):不打通用子弹,也不冲撞
const GB_NO_HIT_FX = { kiwi: 1, electric_pea: 1, lightning_dragon: 1, inferno_tower: 1, eagle_artillery: 1 };
function bulletStyleFor(attacker) {
    // 金铲铲:精英气球兵改成从图标上扔炸弹
    if (attacker.balloon && gameState.gbMode) return 'bomb';
    const id = attacker.cardId;
    const art = attacker.artwork;
    if (id === 'tesla') return 'tesla';
    // 金铲铲:轻型坦克打黑色炮弹
    if (gameState.gbMode && id === 'light_tank') return 'blackshell';
    // 金铲铲:战车(德穆兰战车 / 支援战车)打黑色子弹
    if (gameState.gbMode && (attacker.tank || attacker.supportTank || art === 'tank')) return 'black';
    // 金铲铲:逐个指定的弹道(艾琳黄弹,其余指定单位黑弹)
    if (gameState.gbMode) {
        if (id === 'erin') return 'yellow';
        if (['shangbole', 'gabriel', 'demulan', 'raven', 'spec_squad', 'zeppelin'].includes(id)) return 'black';
        // 雷斯:远程(>1 格)打黑色子弹,近战(1 格)自己走冲撞
        if (id === 'leisi') return 'black';
    }
    if (['small_shroom', 'cordelius', 'witch'].includes(id)) return 'purple';
    if (['musketeer', 'asala_soldier', 'crazy_cannon', 'cannon', 'royal_giant', 'gale', 'saeed', 'warden_gherros', 'bee_medic', 'deep_blue', 'char2c'].includes(id) || art === 'cop-r') return 'black';
    if (id === 'three_musketeers') return 'blackcircle';
    // 亲卫队(典狱长/雷斯)是远程守卫,没有登记专用弹道也不该用近战冲撞
    if (art === 'guard' || art === 'raven-guard' || art === 'leisi-shield' || art === 'leisi-inf') return 'black';
    if (id === 'doria') return 'blue';
    if (id === 'kamikaze') return 'blackcircle';
    if (id === 'cyber_agent') return 'blackcircle';
    if (id === 'wither') return 'blacksquare';
    if (['ice_shooter', 'pierce', 'haiyue'].includes(id)) return 'blue';
    if (id === 'undead_giant') return 'greenorb';
    if (id === 'little_snowflake') return 'green';
    if (['blowdart_goblin', 'cattail'].includes(id)) return 'spike';
    if (['princess', 'prince'].includes(id)) return 'arrow';
    if (id === 'warlord') return 'red';
    if (id === 'dragon_baby') return 'red';
    return null;
}
function fireBullet(attacker, target, style) {
    if (!attacker || !target) return;
    sendSkillFx('bullet_' + style, attacker, target.row, target.col);
    showBulletFx(attacker.row, attacker.col, target.row, target.col, style, attacker, target);
}
// 攻击特效锚点:优先取单位图标的真实位置(移动平移途中也对得上),否则取格子实际中心;
// 统一换算成 #gameBoard 的本地坐标,棋盘有边框或整体缩放时不会偏
function fxAnchorPoint(unit, row, col) {
    const fallback = { x: col * cellW + cellW / 2, y: row * cellH + cellH / 2 };
    const board = document.getElementById('gameBoard');
    if (!board) return fallback;
    let br = null;
    try { br = board.getBoundingClientRect(); } catch (e) { return fallback; }
    if (!br || !br.width) return fallback;
    // 只能用"屏幕尺寸/布局尺寸"分别算横向和纵向的缩放:金铲铲场景下棋盘被
    // rotateX 压扁,纵向缩放远小于横向,统一用一个 s 会把锚点抬到棋子上面几十像素
    const sc = boardScreenScale(board, br);
    let r = null;
    try {
        if (unit && unit.id) {
            const el = document.querySelector('.unit[data-unit-id="' + unit.id + '"]');
            if (el) r = el.getBoundingClientRect();
        }
        if (!r && gameState.board[row] && gameState.board[row][col]) {
            r = gameState.board[row][col].getBoundingClientRect();
        }
    } catch (e) { r = null; }
    if (!r || (!r.width && !r.height)) return fallback;
    return { x: (r.left + r.width / 2 - br.left) / sc.sx, y: (r.top + r.height / 2 - br.top) / sc.sy };
}
// 棋盘 屏幕尺寸 / 布局尺寸:横向、纵向分开算(倾斜俯视时两者差别很大)
function boardScreenScale(board, br) {
    const b = br || board.getBoundingClientRect();
    const sx = (b.width / (board.offsetWidth || b.width)) || 1;
    const sy = (b.height / (board.offsetHeight || b.height)) || sx;
    return { sx: sx, sy: sy };
}

// 气球兵扔炸弹:从图标沿抛物线砸到目标格
function showBombThrowFx(fr, fc, tr, tc, atkU, tgtU) {
    const board = document.getElementById("gameBoard");
    if (!board) return;
    const p1 = fxAnchorPoint(atkU, fr, fc);
    const p2 = fxAnchorPoint(tgtU, tr, tc);
    const fx = p1.x, fy = p1.y;
    const tx = p2.x, ty = p2.y;
    const el = document.createElement('div');
    el.className = 'bullet-bomb';
    el.textContent = '💣';
    el.style.left = fx + 'px';
    el.style.top = fy + 'px';
    board.appendChild(el);
    const dist = Math.max(Math.abs(tr - fr), Math.abs(tc - fc));
    const ms = Math.min(620, Math.max(320, 200 + dist * 60));
    const arc = 26 + dist * 10;
    const t0 = performance.now();
    function step() {
        const now = performance.now();
        const t = Math.min(1, (now - t0) / ms);
        const x = fx + (tx - fx) * t;
        const y = fy + (ty - fy) * t - Math.sin(Math.PI * t) * arc;
        el.style.left = x + 'px';
        el.style.top = y + 'px';
        el.style.transform = 'translate(-50%,-50%) rotate(' + (t * 420) + 'deg) scale(' + (1 + 0.22 * Math.sin(Math.PI * t)) + ')';
        if (t < 1) { setTimeout(step, 16); return; }
        el.remove();
        const burst = document.createElement('div');
        burst.className = 'gb-bomb-burst';
        burst.style.left = tx + 'px';
        burst.style.top = ty + 'px';
        board.appendChild(burst);
        setTimeout(function () { burst.remove(); }, 460);
    }
    setTimeout(step, 16);
}

function showBulletFx(fr, fc, tr, tc, style, atkU, tgtU) {
    const board = document.getElementById("gameBoard");
    if (!board) return;
    const p1 = fxAnchorPoint(atkU, fr, fc);
    const p2 = fxAnchorPoint(tgtU, tr, tc);
    const fx = p1.x, fy = p1.y;
    const tx = p2.x, ty = p2.y;
    if (style === "tesla") {
        const line = document.createElement("div");
        line.className = "bullet-tesla";
        const dx = tx - fx, dy = ty - fy;
        line.style.left = fx + "px";
        line.style.top = fy + "px";
        line.style.width = Math.sqrt(dx * dx + dy * dy) + "px";
        line.style.transform = "rotate(" + Math.atan2(dy, dx) * 180 / Math.PI + "deg)";
        board.appendChild(line);
        setTimeout(() => line.remove(), 350);
        return;
    }
    if (style === "bomb") { showBombThrowFx(fr, fc, tr, tc, atkU, tgtU); return; }
    const el = document.createElement("div");
    el.className = "bullet bullet-" + style;
    el.style.left = (fx - 5) + "px";
    el.style.top = (fy - 5) + "px";
    if (style === "arrow" || style === "spike") {
        const ang = Math.atan2(ty - fy, tx - fx) * 180 / Math.PI;
        el.style.transform = "rotate(" + ang + "deg)";
    }
    board.appendChild(el);
    // 距离越远飞得稍久,保证肉眼能看到子弹飞行
    const dist = Math.max(Math.abs(tr - fr), Math.abs(tc - fc));
    const ms = Math.min(520, Math.max(200, 90 + dist * 45));
    el.style.transition = "left " + ms + "ms linear, top " + ms + "ms linear";
    // 先让浏览器记录起点,再启动位移(用定时器,后台标签页/节流时也能飞出并命中)
    setTimeout(() => {
        el.style.left = (tx - 5) + "px";
        el.style.top = (ty - 5) + "px";
    }, 16);
    // 目标还在平移时:飞行途中重新对准图标的当前位置,保证落点贴在图标上
    if (tgtU) {
        setTimeout(() => {
            try {
                if (!el.parentNode) return;
                const p3 = fxAnchorPoint(tgtU, tr, tc);
                el.style.left = (p3.x - 5) + "px";
                el.style.top = (p3.y - 5) + "px";
            } catch (e) {}
        }, Math.max(60, Math.round(ms * 0.55)));
    }
    setTimeout(() => el.remove(), ms + 80);
}

// ===== 海月 =====
function openHaiyueSkillModal(u) {
    if (!u || !u.haiyue || u._removing || u.currentHp <= 0) return;
    gameState._haiyueSelected = u;
    const b1 = document.getElementById('haiyueSkill1Btn');
    const b2 = document.getElementById('haiyueSkill2Btn');
    const b3 = document.getElementById('haiyueSkill3Btn');
    const charges = u.haiyueS1Charges || 0;
    if (b1) { b1.textContent = '瞬华 (' + charges + '/3)'; b1.disabled = charges <= 0; }
    if (b2) { b2.textContent = '流光'; b2.disabled = !!u._haiyueS2Used || !!u._haiyueOrbMode; }
    if (b3) {
        const ill = gameState.haiyueIllusion && gameState.haiyueIllusion.active;
        const cd = u._haiyueS3Cd || 0;
        b3.textContent = ill ? '幻海映月 (幻境中)' : (cd > 0 ? '幻海映月 (冷却 ' + cd + ')' : '幻海映月');
        b3.disabled = !!ill || cd > 0;
    }
    const m = document.getElementById('haiyueModal');
    if (m) m.classList.remove('hidden');
}
function closeHaiyueSkillModal() {
    const m = document.getElementById('haiyueModal');
    if (m) m.classList.add('hidden');
    gameState._haiyueSelected = null;
}
function haiyueUnitEl(u) {
    if (!u) return null;
    const cell = gameState.board[u.row] && gameState.board[u.row][u.col];
    return cell ? cell.querySelector('.unit') : null;
}
function haiyueAddMark(target) {
    if (!target || target._removing || target.currentHp <= 0) return;
    target._haiyueMarkTurns = 1;
    const el = haiyueUnitEl(target);
    if (el) el.classList.add('haiyue-marked');
    sendSkillFx('haiyueMark', null, target.row, target.col);
}
function haiyueClearMark(target) {
    if (!target) return;
    target._haiyueMarkTurns = 0;
    const el = haiyueUnitEl(target);
    if (el) el.classList.remove('haiyue-marked');
}
function haiyueOnHit(owner, target, applyMark) {
    if (!target || target._removing) return;
    // 已有月印:额外2点真实伤害并刷新印记
    if ((target._haiyueMarkTurns || 0) > 0) {
        target.currentHp -= 2;
        showCritText(target.row, target.col, '印记·2');
        updateUnitHp(target);
        if (target.currentHp <= 0) { removeUnit(target); return; }
    }
    if (applyMark !== false) haiyueAddMark(target);
}
function haiyueSaveCheck(target, dmg) {
    // 致命伤害:免疫并获得3点护盾(一局一次)
    if (!target || !target.haiyue || target._haiyueSaved) return dmg;
    if (dmg > 0 && target.currentHp - dmg <= 0) {
        target._haiyueSaved = true;
        target._shieldHp = (target._shieldHp || 0) + 3;
        const el = haiyueUnitEl(target);
        if (el) el.classList.add('guard-shield');
        showHeroDeployText(target, '保命装!', '#4aa8ff', 1500);
        return 0;
    }
    return dmg;
}
function haiyueDealDamage(target, dmg, trueDamage) {
    if (!target || target._removing || target.currentHp <= 0) return 0;
    let d = Math.max(0, dmg);
    if (!trueDamage) d = Math.max(0, d - Math.max(0, target.armor || 0));
    if (d > 0 && (target._shieldHp || 0) > 0) {
        const absorbed = Math.min(target._shieldHp, d);
        target._shieldHp -= absorbed;
        d -= absorbed;
        showCritText(target.row, target.col, '护盾');
        const el = haiyueUnitEl(target);
        if (el && target._shieldHp <= 0) el.classList.remove('guard-shield');
    }
    if (d > 0) {
        if (target.madaraSolve && target._susanooActive) d = 0;
        if (target.ghost) d = 0;
        d = haiyueSaveCheck(target, d);
    }
    if (d <= 0) return 0;
    target.currentHp -= d;
    updateUnitHp(target);
    if (target.currentHp <= 0) removeUnit(target);
    return d;
}

// 技能一:前方 3×7 月牙水波(从海月飞出,经过的敌人逐个受伤)
function showHaiyueWaveFx(u) {
    const board = document.getElementById('gameBoard');
    if (!board) return;
    const dir = u.team === 'red' ? -1 : 1;
    const top = dir < 0 ? (u.row - 7) * cellH : (u.row + 1) * cellH;
    const wrap = document.createElement('div');
    wrap.className = 'haiyue-wave-wrap';
    wrap.style.left = ((u.col - 1) * cellW) + 'px';
    wrap.style.top = top + 'px';
    wrap.style.width = (3 * cellW) + 'px';
    wrap.style.height = (7 * cellH) + 'px';
    const cres = document.createElement('div');
    cres.className = 'haiyue-crescent';
    cres.style.height = (cellH * 1.15) + 'px';
    cres.style.top = dir < 0 ? (6 * cellH) + 'px' : '0px';
    cres.style.setProperty('--fly', ((dir < 0 ? -7 : 7) * cellH) + 'px');
    wrap.appendChild(cres);
    for (let i = 0; i < 12; i++) {
        const sp = document.createElement('div');
        sp.className = 'haiyue-wave-spark';
        sp.style.left = (Math.random() * 100) + '%';
        sp.style.top = (Math.random() * 100) + '%';
        sp.style.animationDelay = (Math.random() * 0.6).toFixed(2) + 's';
        wrap.appendChild(sp);
    }
    board.appendChild(wrap);
    setTimeout(() => wrap.remove(), 1300);
}
function haiyueSkill1(u) {
    closeHaiyueSkillModal();
    if (!u || u._removing || u.currentHp <= 0) return;
    if ((u.haiyueS1Charges || 0) <= 0) { showHeroDeployText(u, '瞬华已用完', '#7f8c8d', 900); return; }
    u.haiyueS1Charges = Math.max(0, (u.haiyueS1Charges || 0) - 1);
    sendSkillFx('haiyueWave', u);
    showHaiyueWaveFx(u);
    const dir = u.team === 'red' ? -1 : 1;
    for (let step = 1; step <= 7; step++) {
        setTimeout(() => {
            if (!gameState.units.includes(u) || u._removing) return;
            const r = u.row + dir * step;
            if (r < 0 || r >= BOARD_ROWS) return;
            for (let dc = -1; dc <= 1; dc++) {
                const c = u.col + dc;
                if (c < 0 || c >= BOARD_COLS) continue;
                const hit = gameState.units.find(e => e.row === r && e.col === c && e.team !== u.team && !e.ghost && !e._removing);
                if (!hit) continue;
                const d = haiyueDealDamage(hit, 3, false);
                if (d > 0) showCritText(hit.row, hit.col, '3');
                if (!hit._removing) haiyueOnHit(u, hit);
            }
            syncOnlineNow();
        }, step * 95);
    }
    setTimeout(() => {
        if (!gameState.units.includes(u)) return;
        clearHighlights();
        if (gameState.selectedUnit === u) gameState.selectedUnit = null;
    }, 700);
}

// 技能二:三颗琉璃球(可重复同一目标)
function showHaiyueOrbFx(u, target) {
    const board = document.getElementById('gameBoard');
    if (!board) return;
    const fx = u.col * cellW + cellW / 2;
    const fy = u.row * cellH + cellH / 2;
    const tx = target.col * cellW + cellW / 2;
    const ty = target.row * cellH + cellH / 2;
    const orb = document.createElement('div');
    orb.className = 'haiyue-orb';
    orb.style.left = (fx - 7) + 'px';
    orb.style.top = (fy - 7) + 'px';
    board.appendChild(orb);
    requestAnimationFrame(() => {
        orb.style.left = (tx - 7) + 'px';
        orb.style.top = (ty - 7) + 'px';
    });
    setTimeout(() => {
        orb.classList.add('burst');
        setTimeout(() => orb.remove(), 220);
    }, 300);
}
function haiyueSkill2(u) {
    closeHaiyueSkillModal();
    if (!u || u._removing || u.currentHp <= 0 || u._haiyueS2Used) return;
    u._haiyueOrbMode = true;
    u._haiyueOrbsLeft = 3;
    gameState.selectedUnit = u;
    clearHighlights();
    gameState.units.forEach(e => {
        if (e.team === u.team || e.ghost || e._removing) return;
        gameState.board[e.row][e.col].classList.add('sasuke-ult-target');
    });
    showHeroDeployText(u, '流光·选3个目标', '#7fd6ff', 1200);
}
function fireHaiyueOrb(u, target) {
    sendSkillFx('haiyueOrb', u, target.row, target.col);
    showHaiyueOrbFx(u, target);
    const d = haiyueDealDamage(target, 1, true);
    if (d > 0) showCritText(target.row, target.col, '1');
    if (!target._removing) haiyueOnHit(u, target);
    u._shieldHp = (u._shieldHp || 0) + 2;
    const el = haiyueUnitEl(u);
    if (el) el.classList.add('guard-shield');
    showHeroDeployText(u, '护盾+2', '#4aa8ff', 700);
}

// 技能三:幻海映月
function showHaiyueLinkFx(u, target) {
    const board = document.getElementById('gameBoard');
    if (!board) return;
    const fx = u.col * cellW + cellW / 2;
    const fy = u.row * cellH + cellH / 2;
    const tx = target.col * cellW + cellW / 2;
    const ty = target.row * cellH + cellH / 2;
    const dx = tx - fx, dy = ty - fy;
    const len = Math.sqrt(dx * dx + dy * dy);
    const line = document.createElement('div');
    line.className = 'haiyue-link';
    line.style.left = fx + 'px';
    line.style.top = fy + 'px';
    line.style.width = len + 'px';
    line.style.transform = 'rotate(' + (Math.atan2(dy, dx) * 180 / Math.PI) + 'deg)';
    board.appendChild(line);
    setTimeout(() => line.remove(), 1600);
}
function haiyueSkill3(u) {
    closeHaiyueSkillModal();
    if (!u || u._removing || u.currentHp <= 0) return;
    if (gameState.haiyueIllusion && gameState.haiyueIllusion.active) { showHeroDeployText(u, '幻境已展开', '#7f8c8d', 900); return; }
    if ((gameState.mirror && gameState.mirror.active) || (gameState.shadow && gameState.shadow.active)) { showHeroDeployText(u, '已有幻境展开中', '#7f8c8d', 1000); return; }
    if ((u._haiyueS3Cd || 0) > 0) { showHeroDeployText(u, '冷却 ' + u._haiyueS3Cd + ' 回合', '#7f8c8d', 1000); return; }
    u._haiyueIllusionMode = true;
    gameState.selectedUnit = u;
    clearHighlights();
    gameState.units.forEach(e => {
        if (e.team === u.team || e.ghost || e._removing) return;
        const d = Math.max(Math.abs(e.row - u.row), Math.abs(e.col - u.col));
        if (d <= 5) gameState.board[e.row][e.col].classList.add('sasuke-ult-target');
    });
    showHeroDeployText(u, '幻海映月', '#7fd6ff', 1300);
}
function startHaiyueIllusion(u, target) {
    u._haiyueIllusionMode = false;
    sendSkillFx('haiyueLink', u, target.row, target.col);
    showHaiyueLinkFx(u, target);
    clearHighlights();
    gameState.selectedUnit = null;
    setTimeout(() => {
        if (!gameState.units.includes(u) || u._removing || u.currentHp <= 0) return;
        if (!gameState.units.includes(target) || target._removing || target.currentHp <= 0) return;
        enterHaiyueIllusion(u, target);
    }, 1500);
}

function haiyueClone(o) { return JSON.parse(JSON.stringify(o)); }
function haiyueIllusionCenter() { return { row: 13, col: 11 }; }
// 进入水月幻境:海月与目标脱离主棋盘,进入独立的圆形幻境
function enterHaiyueIllusion(u, target) {
    if (gameState.haiyueIllusion && gameState.haiyueIllusion.active) return;
    if ((gameState.mirror && gameState.mirror.active) || (gameState.shadow && gameState.shadow.active)) {
        showHeroDeployText(u, '已有幻境展开中', '#888888', 1000);
        return;
    }
    const ownerCopy = haiyueClone(u);
    const targetCopy = haiyueClone(target);
    const center = haiyueIllusionCenter();
    const realUnits = gameState.units.filter(x => x.id !== u.id && x.id !== target.id).map(haiyueClone);
    const hRow = u.team === 'red' ? center.row + 3 : center.row - 3;
    const tRow = u.team === 'red' ? center.row - 3 : center.row + 3;
    const h = Object.assign({}, ownerCopy, { row: hRow, col: center.col, _illusionClone: true });
    const t2 = Object.assign({}, targetCopy, { row: tRow, col: center.col, _illusionClone: true });
    h.haiyueS1Charges = 3;
    h._haiyueIllusionMode = false;
    h._haiyueOrbMode = false;
    gameState.haiyueIllusion = {
        active: true,
        ownerId: u.id,
        targetId: target.id,
        team: u.team,
        center: center,
        halvesLeft: 4,
        view: 'illusion',
        localView: 'illusion',
        visible: true,
        realUnits: realUnits,
        illusionUnits: [h, t2],
        realOwner: ownerCopy,
        realTarget: targetCopy
    };
    gameState.units = [h, t2];
    document.body.classList.add('haiyue-illusion-view');
    const tg = document.getElementById('haiyueToggleBtn');
    if (tg) { tg.classList.remove('hidden'); tg.textContent = '查看现实棋盘'; }
    const sb = document.getElementById('skipBtn');
    if (sb) sb.style.display = 'none';
    showHeroDeployText(h, '水月幻境', '#7fd6ff', 1600);
    refreshBoard();
    renderHaiyueIllusion();
    updateBaseHpDisplay();
    syncOnlineNow();
}
function renderHaiyueIllusion() {
    const ill = gameState.haiyueIllusion;
    if (!ill || !ill.active) return;
    const board = document.getElementById('gameBoard');
    if (!board) return;
    let layer = document.getElementById('haiyueIllusionLayer');
    if (!layer) {
        layer = document.createElement('div');
        layer.id = 'haiyueIllusionLayer';
        layer.className = 'haiyue-illusion';
        board.appendChild(layer);
    }
    const size = 10 * cellW;
    const c = ill.center || haiyueIllusionCenter();
    layer.style.width = size + 'px';
    layer.style.height = size + 'px';
    layer.style.left = ((c.col + 0.5) * cellW - size / 2) + 'px';
    layer.style.top = ((c.row + 0.5) * cellH - size / 2) + 'px';
    const local = ill.localView || ill.view;
    layer.classList.toggle('haiyue-hidden', local !== 'illusion' || ill.visible === false);
}
function toggleHaiyueIllusionView() {
    const ill = gameState.haiyueIllusion;
    if (!ill || !ill.active) return;
    const cur = ill.localView || ill.view;
    if (cur === 'illusion') {
        ill.illusionUnits = gameState.units.map(haiyueClone);
        ill.localView = 'real';
        gameState.units = ill.realUnits.map(haiyueClone);
        document.body.classList.remove('haiyue-illusion-view');
        const tg = document.getElementById('haiyueToggleBtn');
        if (tg) tg.textContent = '返回水月幻境';
    } else {
        ill.realUnits = gameState.units.map(haiyueClone);
        ill.localView = 'illusion';
        gameState.units = ill.illusionUnits.map(haiyueClone);
        document.body.classList.add('haiyue-illusion-view');
        const tg = document.getElementById('haiyueToggleBtn');
        if (tg) tg.textContent = '查看现实棋盘';
    }
    if (!gameState.onlineMode || (typeof onlineTeam !== 'undefined' && onlineTeam === ill.team)) ill.view = ill.localView;
    const sb = document.getElementById('skipBtn');
    if (sb) {
        if ((ill.localView || ill.view) === 'illusion') sb.style.display = 'none';
        else sb.style.display = (!gameState.onlineMode || gameState.currentTurn === onlineTeam) ? '' : 'none';
    }
    refreshBoard();
    renderHaiyueIllusion();
    updateBaseHpDisplay();
    syncOnlineNow();
}
// 结束幻境:海月与敌人回到主棋盘(死亡则不返回)
function exitHaiyueIllusion() {
    const ill = gameState.haiyueIllusion;
    if (!ill || !ill.active) return;
    if ((ill.localView || ill.view) === 'real') ill.realUnits = gameState.units.map(haiyueClone);
    else ill.illusionUnits = gameState.units.map(haiyueClone);
    const stored = (ill.illusionUnits || []);
    const ownerState = stored.find(x => x.id === ill.ownerId);
    const targetState = stored.find(x => x.id === ill.targetId);
    const units = (ill.realUnits || []).map(haiyueClone);
    const place = (st) => {
        if (!st) return;
        const orig = st.id === ill.ownerId ? ill.realOwner : (st.id === ill.targetId ? ill.realTarget : null);
        let r = orig ? orig.row : st.row;
        let c = orig ? orig.col : st.col;
        if (!isValidPosition(r, c) || units.some(x => x.id !== st.id && x.row === r && x.col === c)) {
            let best = null, bd = Infinity;
            for (let rr = 0; rr < BOARD_ROWS; rr++) for (let cc = 0; cc < BOARD_COLS; cc++) {
                if (isBlueBase(rr, cc) || isRedBase(rr, cc)) continue;
                if (units.some(x => x.id !== st.id && x.row === rr && x.col === cc)) continue;
                const d = Math.abs(rr - r) + Math.abs(cc - c);
                if (d < bd) { bd = d; best = { row: rr, col: cc }; }
            }
            if (best) { r = best.row; c = best.col; }
        }
        const copy = haiyueClone(st);
        copy.row = r; copy.col = c;
        delete copy._illusionClone;
        units.push(copy);
    };
    place(ownerState);
    place(targetState);
    gameState.haiyueIllusion = null;
    gameState.units = units;
    document.body.classList.remove('haiyue-illusion-view');
    document.body.classList.remove('haiyue-illusion-on');
    const layer = document.getElementById('haiyueIllusionLayer');
    if (layer) layer.remove();
    const t = document.getElementById('haiyueToggleBtn');
    if (t) t.classList.add('hidden');
    const sb = document.getElementById('skipBtn');
    if (sb) sb.style.display = (!gameState.onlineMode || gameState.currentTurn === onlineTeam) ? '' : 'none';
    const owner = gameState.units.find(x => x.id === ill.ownerId);
    if (owner) {
        owner._haiyueS3Cd = 3;
        owner._haiyueIllusionMode = false;
        showHeroDeployText(owner, '幻境消散', '#7f8c8d', 1200);
    }
    gameState.units.forEach(x => { if (x._haiyueMarkTurns) haiyueClearMark(x); });
    refreshBoard();
    updateBaseHpDisplay();
    syncOnlineNow();
}
function endHaiyueIllusion() { exitHaiyueIllusion(); }

// 赛伊德反击:红色火弩箭矢
function showSaeedArrowFx(from, to) {
    const board = document.getElementById('gameBoard');
    if (!board || !from || !to) return;
    const fx = from.col * cellW + cellW / 2;
    const fy = from.row * cellH + cellH / 2;
    const tx = to.col * cellW + cellW / 2;
    const ty = to.row * cellH + cellH / 2;
    const ang = Math.atan2(ty - fy, tx - fx) * 180 / Math.PI;
    const arrow = document.createElement('div');
    arrow.className = 'saeed-fire-arrow';
    arrow.style.left = fx + 'px';
    arrow.style.top = fy + 'px';
    arrow.style.transform = 'translate(-50%, -50%) rotate(' + ang + 'deg)';
    board.appendChild(arrow);
    requestAnimationFrame(() => {
        arrow.style.left = tx + 'px';
        arrow.style.top = ty + 'px';
    });
    setTimeout(() => {
        const burst = document.createElement('div');
        burst.className = 'saeed-fire-burst';
        burst.style.left = tx + 'px';
        burst.style.top = ty + 'px';
        board.appendChild(burst);
        setTimeout(() => burst.remove(), 420);
        arrow.remove();
    }, 300);
}

// ===== 杨戬 =====
function yjUnitEl(u) {
    if (!u) return null;
    const cell = gameState.board[u.row] && gameState.board[u.row][u.col];
    return cell ? cell.querySelector('.unit') : null;
}
function openYangjianSkillModal(u) {
    if (!u || !u.yangjian || u._removing || u.currentHp <= 0) return;
    gameState._yjSelected = u;
    const b1 = document.getElementById('yjSkill1Btn');
    const b2 = document.getElementById('yjSkill2Btn');
    const b3 = document.getElementById('yjSkill3Btn');
    if (b1) { b1.textContent = (u._yjS1Cd || 0) > 0 ? '逆转乾坤 (冷却 ' + u._yjS1Cd + ')' : '逆转乾坤'; b1.disabled = (u._yjS1Cd || 0) > 0 || !!u._yjS1Used; }
    if (b2) { b2.textContent = '虚妄破灭'; b2.disabled = !!u._yjS2Used; }
    if (b3) { b3.textContent = '根源之目 (' + Math.min(3, (u._yjS3Stage || 0) + 1) + '/3)'; b3.disabled = (u._yjS3Stage || 0) >= 3; }
    const m = document.getElementById('yangjianModal');
    if (m) m.classList.remove('hidden');
}
function closeYangjianSkillModal() {
    const m = document.getElementById('yangjianModal');
    if (m) m.classList.add('hidden');
    gameState._yjSelected = null;
}
function yjUpdateResBar(u) {
    const el = yjUnitEl(u);
    if (!el) return;
    let bar = el.querySelector('.yj-res-bar');
    if (!bar) return;
    const fill = bar.querySelector('.yj-res-fill');
    if (fill) fill.style.width = Math.min(100, ((u._yjResilience || 0) / (u._yjResMax || 8)) * 100) + '%';
    bar.classList.toggle('yj-res-full', (u._yjResilience || 0) >= (u._yjResMax || 8));
}
function yjAddResilience(u, n) {
    if (!u || !u.yangjian || u._yjTransformed) return;
    u._yjResilience = Math.min(u._yjResMax || 5, (u._yjResilience || 0) + (n || 1));
    if (u._yjResilience >= (u._yjResMax || 8)) u._yjReady = true;
    yjUpdateResBar(u);
}
function yjTransform(u) {
    if (!u || u._yjTransformed) return;
    u._yjTransformed = true;
    u._yjTransformTurns = 2;
    u.maxHp = (u.maxHp || 0) + 4;
    u.currentHp = (u.currentHp || 0) + 4;
    u.attack = (u.attack || 0) + 2;
    u.attackRange = (u.attackRange || 0) + 1;
    u._yjBonusSkillDmg = 2;
    u._yjResilience = 0;
    u._yjReady = false;
    const el = yjUnitEl(u);
    if (el) el.classList.add('yj-transformed');
    showHeroDeployText(u, '法天象地', '#d4af37', 1600);
    yjUpdateResBar(u);
    updateUnitHp(u);
}
function yjRevert(u) {
    if (!u || !u._yjTransformed) return;
    u._yjTransformed = false;
    u._yjTransformTurns = 0;
    u.maxHp = Math.max(1, (u.maxHp || 4) - 4);
    u.currentHp = Math.min(u.currentHp, u.maxHp);
    u.attack = Math.max(0, (u.attack || 2) - 2);
    u.attackRange = Math.max(1, (u.attackRange || 1) - 1);
    u._yjBonusSkillDmg = 0;
    const el = yjUnitEl(u);
    if (el) el.classList.remove('yj-transformed');
    updateUnitHp(u);
}
function yjDamage(u, t, base) {
    if (!u || !t || t._removing) return 0;
    const dmg = base + (u._yjBonusSkillDmg || 0);
    const real = Math.max(0, dmg - Math.max(0, (t.armor || 0) - (u.armorPen || 0)));
    if (real <= 0) return 0;
    t.currentHp -= real;
    updateUnitHp(t);
    showCritText(t.row, t.col, String(real));
    yjAddResilience(u, 1);
    if (t.currentHp <= 0) removeUnit(t);
    return real;
}
function showYjDogFx(u, t) {
    const board = document.getElementById('gameBoard');
    if (!board) return;
    const fx = u.col * cellW + cellW / 2, fy = u.row * cellH + cellH / 2;
    const tx = t.col * cellW + cellW / 2, ty = t.row * cellH + cellH / 2;
    const dog = document.createElement('div');
    dog.className = 'yj-dog';
    dog.style.left = (fx - 7) + 'px';
    dog.style.top = (fy - 7) + 'px';
    board.appendChild(dog);
    requestAnimationFrame(() => { dog.style.left = (tx - 7) + 'px'; dog.style.top = (ty - 7) + 'px'; });
    setTimeout(() => {
        const bite = document.createElement('div');
        bite.className = 'yj-dog-bite';
        bite.style.left = tx + 'px';
        bite.style.top = ty + 'px';
        board.appendChild(bite);
        setTimeout(() => bite.remove(), 420);
        dog.remove();
    }, 260);
}
function showYjSweepFx(u) {
    const board = document.getElementById('gameBoard');
    if (!board) return;
    const dir = u.team === 'red' ? -1 : 1;
    const w = 4.6 * cellW;
    const h = 2.6 * cellH;
    // 扇形:从左向右逐步揭开
    const beam = document.createElement('div');
    beam.className = 'yj-sweep' + (dir > 0 ? ' yj-sweep-down' : '');
    beam.style.left = ((u.col - 1.3) * cellW) + 'px';
    beam.style.top = (dir < 0 ? (u.row - 2.3) * cellH : (u.row + 0.7) * cellH) + 'px';
    beam.style.width = w + 'px';
    beam.style.height = h + 'px';
    beam.style.clipPath = 'inset(0 100% 0 0)';
    beam.style.transition = 'clip-path 0.5s linear, opacity 0.25s ease-out';
    board.appendChild(beam);
    setTimeout(() => { beam.style.clipPath = 'inset(0 0 0 0)'; }, 30);
    setTimeout(() => { beam.style.opacity = '0'; }, 560);
    setTimeout(() => beam.remove(), 850);
    // 金枪从左侧扫到右侧
    const spear = document.createElement('div');
    spear.className = 'yj-spear';
    spear.style.left = ((u.col + 0.5) * cellW) + 'px';
    spear.style.top = ((u.row + 0.5) * cellH) + 'px';
    const a0 = dir < 0 ? -140 : 140;
    const a1 = dir < 0 ? -40 : 40;
    spear.style.transform = 'rotate(' + a0 + 'deg)';
    board.appendChild(spear);
    setTimeout(() => { spear.style.transform = 'rotate(' + a1 + 'deg)'; }, 30);
    setTimeout(() => spear.remove(), 700);
}
function showYjLaserFx(u, beams) {
    const board = document.getElementById('gameBoard');
    if (!board) return;
    const fx = u.col * cellW + cellW / 2, fy = u.row * cellH + cellH / 2;
    beams.forEach((b, idx) => {
        const line = document.createElement('div');
        line.className = 'yj-laser';
        const ang = Math.atan2(b.dr * cellH, b.dc * cellW) * 180 / Math.PI;
        line.style.left = fx + 'px';
        line.style.top = fy + 'px';
        line.style.width = (Math.hypot(b.dc * cellW, b.dr * cellH) * 6) + 'px';
        line.style.transform = 'rotate(' + ang + 'deg)';
        line.style.transformOrigin = '0 50%';
        // 逐格延长:6 段步进,表现从第1格推到第6格
        line.style.clipPath = 'inset(0 100% 0 0)';
        line.style.transition = 'clip-path 0.6s steps(6, end), opacity 0.25s ease-out';
        board.appendChild(line);
        setTimeout(() => { line.style.clipPath = 'inset(0 0 0 0)'; }, 30 + idx * 60);
        setTimeout(() => { line.style.opacity = '0'; }, 1000 + idx * 60);
        setTimeout(() => line.remove(), 1350 + idx * 60);
    });
}
function yjDeathRefresh(u) {
    u._yjS1Cd = 0;
    u._yjS1Used = false;

    // 击杀刷新后自动进入一技能选敌,无需再双击技能栏
    if (gameState.currentTurn === u.team) {
        setTimeout(() => {
            if (!u || u._removing || u.currentHp <= 0) return;
            if ((u._yjS1Cd || 0) > 0 || u._yjS1Used) return;
            if (gameState.selectedUnit && gameState.selectedUnit.id !== u.id) return;
            yangjianSkill1(u);
        }, 380);
    }
}
function yangjianSkill1(u) {
    closeYangjianSkillModal();
    if (!u || u._removing || u._yjS1Used) return;

    showHeroDeployText(u, '逆转乾坤', '#d4af37', 1200);
    u._yjS1Mode = true;
    gameState.selectedUnit = u;
    clearHighlights();
    gameState.units.forEach(e => {
        if (e.team === u.team || e.ghost || e._removing || e.flying) return;
        if (Math.max(Math.abs(e.row - u.row), Math.abs(e.col - u.col)) <= 6) {
            gameState.board[e.row][e.col].classList.add('sasuke-ult-target');
        }
    });
}
function yangjianBite(u, t) {
    if (t && t.flying) return;
    u._yjS1Mode = false;
    u._yjS1Used = true;
    clearHighlights();
    gameState.selectedUnit = null;
    sendSkillFx('yjDog', u, t.row, t.col);
    showYjDogFx(u, t);
    const dealt = yjDamage(u, t, 2);
    if (!t._removing && t.currentHp > 0) {
        u._yjDogTargetId = t.id;
        const el = yjUnitEl(t);
        if (el) el.classList.add('yj-bitten');
        gameState.selectedUnit = u;
        showActionMode(u);
    } else if (t._removing || t.currentHp <= 0) {
        yjDeathRefresh(u);
    }
    syncOnlineNow();
}
function yjFindChargeDest(u, t) {
    // 默认冲到敌人下方一格,被占则依次尝试周围格
    const dirs = [[1,0],[0,-1],[0,1],[-1,0],[-1,-1],[-1,1],[1,-1],[1,1]];
    for (const [dr, dc] of dirs) {
        const r = t.row + dr, c = t.col + dc;
        if (!isValidPosition(r, c)) continue;
        if (isBlueBase(r, c) || isRedBase(r, c)) continue;
        if (gameState.units.some(x => x.id !== u.id && x.row === r && x.col === c)) continue;
        return { row: r, col: c };
    }
    return null;
}
function yangjianCharge(u, t) {
    if (!u || !t || t._removing) return;
    const dest = yjFindChargeDest(u, t);

    u._yjDogTargetId = '';
    u._yjS1Used = true;
    sendSkillFx('yjCharge', u, t.row, t.col);
    showHeroDeployText(u, '开！', '#d4af37', 1500);
    const el = yjUnitEl(t);
    if (el) el.classList.remove('yj-bitten');
    clearHighlights();
    gameState.selectedUnit = null;
    // 冲撞动画:残影从原地飞向目标旁
    const board = document.getElementById('gameBoard');
    const ghost = document.createElement('div');
    ghost.className = 'unit ' + u.team + ' art-' + (u.artwork || 'yangjian') + ' yj-charge-ghost';
    ghost.style.left = ((u.col + 0.5) * cellW) + 'px';
    ghost.style.top = ((u.row + 0.5) * cellH) + 'px';
    ghost.style.transition = 'left 0.42s cubic-bezier(.4,0,.8,1), top 0.42s cubic-bezier(.4,0,.8,1)';
    board.appendChild(ghost);
    const realEl = yjUnitEl(u);
    if (realEl) realEl.style.visibility = 'hidden';
    requestAnimationFrame(() => {
        ghost.style.left = ((dest.col + 0.5) * cellW) + 'px';
        ghost.style.top = ((dest.row + 0.5) * cellH) + 'px';
    });
    setTimeout(() => {
        ghost.remove();
        u.row = dest.row;
        u.col = dest.col;
        renderUnit(u);
        const dealt = yjDamage(u, t, 3);
        const impact = document.createElement('div');
        impact.className = 'yj-charge-impact';
        impact.style.left = ((t.col + 0.5) * cellW) + 'px';
        impact.style.top = ((t.row + 0.5) * cellH) + 'px';
        board.appendChild(impact);
        setTimeout(() => impact.remove(), 450);
        if (t._removing || t.currentHp <= 0) yjDeathRefresh(u);

        syncOnlineNow();
    }, 450);
}
function yangjianSkill2(u) {
    closeYangjianSkillModal();
    if (!u || u._removing || u._yjS2Used) return;
    showHeroDeployText(u, '虚妄破灭', '#d4af37', 1200);
    u._yjS2Used = true;
    sendSkillFx('yjSweep', u);
    showYjSweepFx(u);
    const dir = u.team === 'red' ? -1 : 1;
    const hits = [];
    for (let d = 1; d <= 2; d++) {
        const r = u.row + dir * d;
        for (let dc = -1; dc <= 2; dc++) {
            const c = u.col + dc;
            gameState.units.forEach(e => {
                if (e.team === u.team || e.ghost || e._removing || e.flying) return;
                if (e.row === r && e.col === c && !hits.includes(e)) hits.push(e);
            });
        }
    }
    hits.forEach(e => { if (!e._removing) yjDamage(u, e, 3); });
    if (hits.length > 0) {
        u._yjBonusAttack = true;
    }
    clearHighlights();
    gameState.selectedUnit = null;
    syncOnlineNow();
}
function yangjianSkill3(u) {
    closeYangjianSkillModal();
    if (!u || u._removing || (u._yjS3Stage || 0) >= 3) return;
    const stage = u._yjS3Stage || 0;
    showHeroDeployText(u, '根源之目', '#d4af37', 1100);
    const dir = u.team === 'red' ? -1 : 1;
    const beams = stage < 2 ? [{ dr: dir, dc: 0 }] : [{ dr: dir, dc: 0 }, { dr: dir, dc: -1 }, { dr: dir, dc: 1 }];
    sendSkillFx('yjLaser', u);
    showYjLaserFx(u, beams);
    const hitIds = new Set();
    beams.forEach(b => {
        for (let step = 1; step <= 6; step++) {
            const r = u.row + b.dr * step;
            const c = u.col + b.dc * step;
            if (!isValidPosition(r, c)) continue;
            gameState.units.forEach(e => {
                if (e.team === u.team || e.ghost || e._removing || hitIds.has(e.id)) return;
                if (e.row === r && e.col === c) {
                    hitIds.add(e.id);
                    const dealt = yjDamage(u, e, 2);
                    if (dealt > 0 && !u._removing) {
                        u.currentHp = Math.min(u.maxHp, u.currentHp + 1);
                        updateUnitHp(u);
                        showCritText(u.row, u.col, '+1');
                    }
                }
            });
        }
    });
    u._yjS3Stage = stage + 1;
    u._yjLaserChain = (u._yjS3Stage < 3);
    gameState.selectedUnit = u;
    syncOnlineNow();
}


// ===== 复活萝卜 =====
function openReviveCarrotModal(card) {
    gameState._reviveCarrotCard = card || null;
    const list = document.getElementById('reviveList');
    const modal = document.getElementById('reviveModal');
    if (!list || !modal) return;
    list.innerHTML = '';
    const team = gameState.currentTurn;
    const dead = (gameState.graveyard || []).filter(g => g.team === team);
    if (!dead.length) {
        list.innerHTML = '<p style="color:#888;font-size:12px;">暂无已阵亡单位</p>';
        modal.classList.remove('hidden');
        return;
    }
    const groups = [];
    dead.forEach(g => {
        const key = g.cardId || g.name;
        let grp = groups.find(x => x.key === key);
        if (!grp) { grp = { key: key, name: g.name, records: [] }; groups.push(grp); }
        grp.records.push(g);
    });
    const energy = team === 'red' ? gameState.redEnergy : gameState.blueEnergy;
    groups.forEach(grp => {
        const cd = cardLibrary.find(c => c.id === grp.key);
        const cost = cd ? (cd.cost || 0) : 0;
        const btn = document.createElement('button');
        btn.className = 'skill-btn';
        btn.textContent = grp.name + ' ×' + grp.records.length + '（' + cost + ' 能量）';
        btn.disabled = energy < cost;
        btn.addEventListener('click', () => reviveCarrotPick(grp.key));
        list.appendChild(btn);
    });
    modal.classList.remove('hidden');
}
function closeReviveCarrotModal() {
    const modal = document.getElementById('reviveModal');
    if (modal) modal.classList.add('hidden');
    gameState._reviveCarrotCard = null;
    gameState._spellCasting = null;
}
function reviveCarrotPick(cardId) {
    const team = gameState.currentTurn;
    const dead = (gameState.graveyard || []).filter(g => g.team === team && (g.cardId || g.name) === cardId);
    if (!dead.length) return;
    const cd = cardLibrary.find(c => c.id === cardId);
    if (!cd) return;
    const cost = cd.cost || 0;
    const energy = team === 'red' ? gameState.redEnergy : gameState.blueEnergy;
    if (energy < cost) return;
    // 选最近一次阵亡的记录,优先在死亡位置复活
    const g = dead[dead.length - 1];
    let dest = null;
    if (isValidPosition(g.row, g.col) && !isBlueBase(g.row, g.col) && !isRedBase(g.row, g.col)
        && !gameState.units.some(u => u.row === g.row && u.col === g.col)) {
        dest = { row: g.row, col: g.col };
    } else {
        for (let rad = 1; rad <= 4 && !dest; rad++) {
            for (let dr = -rad; dr <= rad && !dest; dr++) {
                for (let dc = -rad; dc <= rad && !dest; dc++) {
                    if (Math.max(Math.abs(dr), Math.abs(dc)) !== rad) continue;
                    const r = g.row + dr, c = g.col + dc;
                    if (!isValidPosition(r, c)) continue;
                    if (isBlueBase(r, c) || isRedBase(r, c)) continue;
                    if (gameState.units.some(u => u.row === r && u.col === c)) continue;
                    dest = { row: r, col: c };
                }
            }
        }
    }
    if (!dest) return;
    if (team === 'red') gameState.redEnergy -= cost; else gameState.blueEnergy -= cost;
    updateEnergyDisplay();
    gameState.energySpent[team] = (gameState.energySpent[team] || 0) + cost;
    checkEagleArtillery();
    const nu = createUnitFromCard(cd, team, dest.row, dest.col);
    nu.id = (cd.id || 'revive') + '_revive_' + Date.now() + '_' + Math.random().toString(36).slice(2, 6);
    nu._revivedOnce = true;
    noteFriendlyRevive(nu.team);
    gameState.units.push(nu);
    renderUnit(nu);
    gameState.graveyard = gameState.graveyard.filter(x => x !== g);
    showCritText(dest.row, dest.col, '复活');
    closeReviveCarrotModal();
    syncOnlineNow();
}


// ===== 太乙真人 =====
function tyUnitEl(u) {
    if (!u) return null;
    const cell = gameState.board[u.row] && gameState.board[u.row][u.col];
    return cell ? cell.querySelector('.unit') : null;
}
function openTaiyiSkillModal(u) {
    if (!u || !u.taiyi || u._removing || u.currentHp <= 0) return;
    gameState._tySelected = u;
    const b1 = document.getElementById('tySkill1Btn');
    const b2 = document.getElementById('tySkill2Btn');
    const b3 = document.getElementById('tySkill3Btn');
    if (b1) {
        if (u._tyS1Armed) { b1.textContent = '意外事故·引爆'; b1.disabled = false; }
        else if ((u._tyS1Cd || 0) > 0) { b1.textContent = '意外事故 (冷却 ' + u._tyS1Cd + ')'; b1.disabled = true; }
        else { b1.textContent = '意外事故'; b1.disabled = false; }
    }
    if (b2) { b2.textContent = '第三只手'; b2.disabled = !!u._tyS2Used; }
    if (b3) { b3.textContent = '大变活人'; b3.disabled = (u._tyS3Cd || 0) > 0; }
    const m = document.getElementById('taiyiModal');
    if (m) m.classList.remove('hidden');
}
function closeTaiyiSkillModal() {
    const m = document.getElementById('taiyiModal');
    if (m) m.classList.add('hidden');
    gameState._tySelected = null;
}
function taiyiBombVisual(u, on) {
    const el = tyUnitEl(u);
    if (!el) return;
    let aura = el.querySelector('.ty-charge-aura');
    if (on && !aura) {
        aura = document.createElement('div');
        aura.className = 'ty-charge-aura';
        el.appendChild(aura);
    } else if (!on && aura) {
        aura.remove();
    }
}
function taiyiSkill1(u) {
    closeTaiyiSkillModal();
    if (!u || u._removing || u.currentHp <= 0) return;
    if (u._tyS1Armed) { taiyiDetonate(u); return; }
    if ((u._tyS1Cd || 0) > 0) return;
    u._tyS1Armed = true;
    u._tyS1Power = 5;
    taiyiBombVisual(u, true);
    showHeroDeployText(u, '意外事故', '#27ae60', 1100);
    syncOnlineNow();
}
function taiyiDetonate(u) {
    const power = u._tyS1Power || 5;
    u._tyS1Armed = false;
    u._tyS1Power = 5;
    u._tyS1Cd = 2;
    taiyiBombVisual(u, false);
    sendSkillFx('taiyiBomb', u);
    // 绿色爆炸:5×5
    const board = document.getElementById('gameBoard');
    if (board) {
        const size = 5 * cellW;
        const boom = document.createElement('div');
        boom.className = 'ty-explosion';
        boom.style.left = ((u.col - 2) * cellW) + 'px';
        boom.style.top = ((u.row - 2) * cellH) + 'px';
        boom.style.width = size + 'px';
        boom.style.height = (5 * cellH) + 'px';
        boom.innerHTML = '<div class="ty-boom-ring"></div><div class="ty-boom-core"></div><div class="ty-boom-ring d2"></div>';
        board.appendChild(boom);
        setTimeout(() => boom.remove(), 900);
    }
    gameState.units.slice().forEach(e => {
        if (e.team === u.team || e.ghost || e._removing) return;
        if (Math.max(Math.abs(e.row - u.row), Math.abs(e.col - u.col)) > 2) return;
        const dmg = Math.max(0, power - Math.max(0, e.armor || 0));
        if (dmg > 0) {
            e.currentHp -= dmg;
            updateUnitHp(e);
            showCritText(e.row, e.col, String(dmg));
            if (e.currentHp <= 0) removeUnit(e);
        }
        if (!e._removing && !isImmuneToKnockback(e)) {
            e.stunned = true;
            e.stunnedTurns = 1;
        }
    });
    syncOnlineNow();
}
function taiyiSkill2(u) {
    closeTaiyiSkillModal();
    if (!u || u._removing || u._tyS2Used) return;
    u._tyS2Mode = true;
    gameState.selectedUnit = u;
    clearHighlights();
    gameState.units.forEach(e => {
        if (e.team === u.team || e.ghost || e._removing) return;
        if (Math.max(Math.abs(e.row - u.row), Math.abs(e.col - u.col)) <= 7) {
            gameState.board[e.row][e.col].classList.add('sasuke-ult-target');
        }
    });
    showHeroDeployText(u, '第三只手', '#27ae60', 1100);
}
function tyAdjacentCell(u, t) {
    const dirs = [[1,0],[0,-1],[0,1],[-1,0],[1,1],[1,-1],[-1,1],[-1,-1]];
    for (const [dr, dc] of dirs) {
        const r = t.row + dr, c = t.col + dc;
        if (!isValidPosition(r, c)) continue;
        if (isBlueBase(r, c) || isRedBase(r, c)) continue;
        if (gameState.units.some(x => x.id !== u.id && x.row === r && x.col === c)) continue;
        return { row: r, col: c };
    }
    return null;
}
function taiyiGrab(u, t) {
    if (!u || !t || t._removing) return;
    u._tyS2Mode = false;
    u._tyS2Used = true;
    sendSkillFx('taiyiHand', u, t.row, t.col);
    clearHighlights();
    gameState.selectedUnit = null;
    // 绿色手掌抓取
    const board = document.getElementById('gameBoard');
    if (board) {
        const fx = u.col * cellW + cellW / 2, fy = u.row * cellH + cellH / 2;
        const tx = t.col * cellW + cellW / 2, ty = t.row * cellH + cellH / 2;
        const hand = document.createElement('div');
        hand.className = 'ty-hand';
        hand.style.left = fx + 'px';
        hand.style.top = fy + 'px';
        hand.style.width = Math.hypot(tx - fx, ty - fy) + 'px';
        hand.style.transform = 'rotate(' + (Math.atan2(ty - fy, tx - fx) * 180 / Math.PI) + 'deg)';
        board.appendChild(hand);
        setTimeout(() => hand.remove(), 700);
        const burst = document.createElement('div');
        burst.className = 'ty-hand-burst';
        burst.style.left = tx + 'px';
        burst.style.top = ty + 'px';
        board.appendChild(burst);
        setTimeout(() => burst.remove(), 500);
    }
    const dmg = Math.max(0, 2 - Math.max(0, (t.armor || 0)));
    if (dmg > 0) {
        t.currentHp -= dmg;
        updateUnitHp(t);
        showCritText(t.row, t.col, String(dmg));
        if (t.currentHp <= 0) { removeUnit(t); syncOnlineNow(); return; }
    }
    const dest = tyAdjacentCell(u, t);
    if (!dest) { syncOnlineNow(); return; }
    // 把自己拉过去(残影移动,不瞬移)
    const ghost = document.createElement('div');
    ghost.className = 'unit ' + u.team + ' art-' + (u.artwork || 'taiyi') + ' ty-pull-ghost';
    ghost.style.left = ((u.col + 0.5) * cellW) + 'px';
    ghost.style.top = ((u.row + 0.5) * cellH) + 'px';
    ghost.style.transition = 'left 0.42s cubic-bezier(.35,.1,.3,1), top 0.42s cubic-bezier(.35,.1,.3,1)';
    board.appendChild(ghost);
    const realEl = tyUnitEl(u);
    if (realEl) realEl.style.visibility = 'hidden';
    setTimeout(() => {
        ghost.style.left = ((dest.col + 0.5) * cellW) + 'px';
        ghost.style.top = ((dest.row + 0.5) * cellH) + 'px';
    }, 20);
    setTimeout(() => {
        ghost.remove();
        u.row = dest.row;
        u.col = dest.col;
        renderUnit(u);
        syncOnlineNow();
    }, 470);
}
function taiyiSkill3(u) {
    closeTaiyiSkillModal();
    if (!u || u._removing || (u._tyS3Cd || 0) > 0) return;
    u._tyS3Cd = 3;
    gameState.taiyiProtect = {
        active: true,
        ownerId: u.id,
        team: u.team,
        center: { row: u.row, col: u.col },
        allyRevivesLeft: 3
    };
    showHeroDeployText(u, '大变活人', '#27ae60', 1400);
    // 7×7 绿色保护领域
    const board = document.getElementById('gameBoard');
    if (board) {
        let field = document.getElementById('taiyiProtectField');
        if (!field) {
            field = document.createElement('div');
            field.id = 'taiyiProtectField';
            field.className = 'ty-protect-field';
            board.appendChild(field);
        }
        field.style.width = (7 * cellW) + 'px';
        field.style.height = (7 * cellH) + 'px';
        field.style.left = ((u.col - 3) * cellW) + 'px';
        field.style.top = ((u.row - 3) * cellH) + 'px';
    }
    syncOnlineNow();
}
function removeTaiyiProtect() {
    gameState.taiyiProtect = null;
    const f = document.getElementById('taiyiProtectField');
    if (f) f.remove();
}
function taiyiQueueRevive(unit) {
    const p = gameState.taiyiProtect;
    if (!p || !p.active || unit._taiyiRevived || unit._taiyiReviveQueued) return;
    const isOwner = unit.id === p.ownerId;
    if (!isOwner) {
        if (unit.team !== p.team) return;
        if (Math.max(Math.abs(unit.row - p.center.row), Math.abs(unit.col - p.center.col)) > 3) return;
        if (p.allyRevivesLeft <= 0) return;
        p.allyRevivesLeft--;
    }
    const info = {
        cardId: unit.cardId,
        name: unit.name,
        artwork: unit.artwork,
        team: unit.team,
        row: unit.row,
        col: unit.col,
        maxHp: unit.maxHp,
        isOwner: isOwner
    };
    unit._taiyiReviveQueued = true;
    setTimeout(() => {
        const cd = cardLibrary.find(c => c.id === info.cardId);
        if (!cd) return;
        let dest = null;
        if (isValidPosition(info.row, info.col) && !isBlueBase(info.row, info.col) && !isRedBase(info.row, info.col)
            && !gameState.units.some(x => x.row === info.row && x.col === info.col)) {
            dest = { row: info.row, col: info.col };
        } else {
            for (let rad = 1; rad <= 4 && !dest; rad++) {
                for (let dr = -rad; dr <= rad && !dest; dr++) {
                    for (let dc = -rad; dc <= rad && !dest; dc++) {
                        if (Math.max(Math.abs(dr), Math.abs(dc)) !== rad) continue;
                        const r = info.row + dr, c = info.col + dc;
                        if (!isValidPosition(r, c)) continue;
                        if (isBlueBase(r, c) || isRedBase(r, c)) continue;
                        if (gameState.units.some(x => x.row === r && x.col === c)) continue;
                        dest = { row: r, col: c };
                    }
                }
            }
        }
        if (!dest) return;
        const nu = createUnitFromCard(cd, info.team, dest.row, dest.col);
        nu.id = (info.cardId || 'revive') + '_taiyi_' + Date.now() + '_' + Math.random().toString(36).slice(2, 6);
        nu.currentHp = info.isOwner ? nu.maxHp : Math.max(1, Math.ceil(nu.maxHp * 0.5));
        nu._revivedOnce = true;
        nu._taiyiRevived = true;
        noteFriendlyRevive(nu.team);
        gameState.units.push(nu);
        renderUnit(nu);
        showCritText(dest.row, dest.col, '复活');
        syncOnlineNow();
    }, 80);
}


// ===== 骷髅巨人炸弹 =====
function renderSkeletonBombs() {
    document.querySelectorAll('.sk-bomb').forEach(el => el.remove());
    (gameState.skeletonBombs || []).forEach(b => {
        const cell = gameState.board[b.row] && gameState.board[b.row][b.col];
        if (!cell) return;
        const el = document.createElement('div');
        el.className = 'sk-bomb' + (gameState.gbMode ? ' gb-fuse' : '');
        el.textContent = '💣';
        el.dataset.bombId = b.id;
        el.dataset.kind = b.kind || 'skull';
        cell.appendChild(el);
    });
}
function createSkeletonBomb(unit, opts) {
    if (!gameState.skeletonBombs) gameState.skeletonBombs = [];
    const o = opts || {};
    const undeadBonus = unit._gbUndeadTier || 0;
    const b = {
        id: 'skbomb_' + Date.now() + '_' + Math.random().toString(36).slice(2, 6),
        team: unit.team,
        row: unit.row,
        col: unit.col,
        explodeOnTeam: gameState.currentTurn,
        ownerId: unit.id,
        bonus: undeadBonus,
        radius: (o.radius != null ? o.radius : 2),
        baseDmg: (o.baseDmg != null ? o.baseDmg : (6 + undeadBonus)),
        kind: (o.kind || 'skull'),
        battle: (gameState._gbBattleId || 0)
    };
    gameState.skeletonBombs.push(b);
    renderSkeletonBombs();
    // 金铲铲没有回合切换:炸弹 3 秒后自动引爆(跨回合的旧炸弹直接作废)
    if (gameState.gbMode) {
        setTimeout(function () {
            try {
                if (!gameState.gbMode) return;
                if (!gameState.skeletonBombs || gameState.skeletonBombs.indexOf(b) < 0) return;
                if ((gameState._gbBattleId || 0) !== (b.battle || 0)) return;
                if (typeof explodeOneSkeletonBomb === 'function') explodeOneSkeletonBomb(b);
            } catch (e) {}
        }, 3000);
    }
}
function explodeSkeletonBombs(team) {
    if (!gameState.skeletonBombs || !gameState.skeletonBombs.length) return;
    const list = gameState.skeletonBombs.filter(b => b.explodeOnTeam === team);
    if (!list.length) return;
    gameState.skeletonBombs = gameState.skeletonBombs.filter(b => b.explodeOnTeam !== team);
    list.forEach(b => {
        const board = document.getElementById('gameBoard');
        if (board) {
            const size = 5 * cellW;
            const boom = document.createElement('div');
            boom.className = 'sk-boom';
            boom.style.left = ((b.col - 2) * cellW) + 'px';
            boom.style.top = ((b.row - 2) * cellH) + 'px';
            boom.style.width = size + 'px';
            boom.style.height = (5 * cellH) + 'px';
            boom.innerHTML = '<div class="sk-boom-ring"></div><div class="sk-boom-core"></div><div class="sk-boom-ring d2"></div>';
            board.appendChild(boom);
            setTimeout(() => boom.remove(), 900);
        }
        gameState.units.slice().forEach(e => {
            if (e.team === b.team || e.ghost || e._removing) return;
            if (Math.max(Math.abs(e.row - b.row), Math.abs(e.col - b.col)) > (b.radius != null ? b.radius : 2)) return;
            const dmg = Math.max(0, (b.baseDmg != null ? b.baseDmg : (6 + (b.bonus || 0))) - Math.max(0, e.armor || 0));
            if (dmg > 0) {
                e.currentHp -= dmg;
                updateUnitHp(e);
                showCritText(e.row, e.col, String(dmg));
                if (e.currentHp <= 0) removeUnit(e);
            }
            // 连锁击退1格(背离爆心)
            if (!e._removing && !isImmuneToKnockback(e) && !e.building) {
                const dr = Math.sign(e.row - b.row);
                const dc = Math.sign(e.col - b.col);
                if (dr || dc) susanooPush(e, dr, dc);
            }
        });
        showCritText(b.row, b.col, '爆炸');
    });
    renderSkeletonBombs();
    syncOnlineNow();
}


// 单颗骷髅炸弹爆炸(金铲铲里到点自动炸;亡灵羁绊每档 +2 伤害)
function explodeOneSkeletonBomb(b, skipListUpdate) {
    if (!b) return;
    if (!skipListUpdate) {
        if (!gameState.skeletonBombs) return;
        const idx = gameState.skeletonBombs.indexOf(b);
        if (idx < 0) return;
        gameState.skeletonBombs.splice(idx, 1);
    }
    const rad = (b.radius != null ? b.radius : 2);
    const span = rad * 2 + 1;
    const board = document.getElementById('gameBoard');
    if (board) {
        const size = span * cellW;
        const boom = document.createElement('div');
        boom.className = 'sk-boom';
        boom.style.left = ((b.col - rad) * cellW) + 'px';
        boom.style.top = ((b.row - rad) * cellH) + 'px';
        boom.style.width = size + 'px';
        boom.style.height = (span * cellH) + 'px';
        boom.innerHTML = '<div class="sk-boom-ring"></div><div class="sk-boom-core"></div><div class="sk-boom-ring d2"></div>';
        board.appendChild(boom);
        setTimeout(() => boom.remove(), 900);
    }
    const baseDmg = (b.baseDmg != null ? b.baseDmg : (6 + (b.bonus || 0)));
    gameState.units.slice().forEach(e => {
        if (e.team === b.team || e.ghost || e._removing) return;
        if (Math.max(Math.abs(e.row - b.row), Math.abs(e.col - b.col)) > rad) return;
        const dmg = Math.max(0, baseDmg - Math.max(0, e.armor || 0));
        if (dmg > 0) {
            e.currentHp -= dmg;
            updateUnitHp(e);
            showCritText(e.row, e.col, String(dmg));
            if (e.currentHp <= 0) removeUnit(e);
        }
        if (!e._removing && !isImmuneToKnockback(e) && !e.building) {
            const dr = Math.sign(e.row - b.row);
            const dc = Math.sign(e.col - b.col);
            if (dr || dc) susanooPush(e, dr, dc);
        }
    });
    showCritText(b.row, b.col, '爆炸');
    try { renderSkeletonBombs(); } catch (e) {}
}

// ===== 重生大巫师 =====
function grandWizardReviveFx(row, col) {
    const cell = gameState.board[row] && gameState.board[row][col];
    if (!cell) return;
    const fx = document.createElement('div');
    fx.className = 'gw-revive-fx';
    cell.appendChild(fx);
    setTimeout(() => { if (fx.parentNode) fx.remove(); }, 700);
}
function grandWizardReviveAll(wizard) {
    if (!wizard) return;
    const team = wizard.team;
    const dead = (gameState.graveyard || []).filter(g => g.team === team);
    if (!dead.length) return;
    dead.forEach((g, idx) => {
        setTimeout(() => {
            grandWizardReviveFx(g.row, g.col);
            setTimeout(() => {
                // 选择复活位置:死亡格优先,被占则周围
                let dest = null;
                if (isValidPosition(g.row, g.col) && !isBlueBase(g.row, g.col) && !isRedBase(g.row, g.col)
                    && !gameState.units.some(x => x.row === g.row && x.col === g.col)) {
                    dest = { row: g.row, col: g.col };
                } else {
                    for (let rad = 1; rad <= 4 && !dest; rad++) {
                        for (let dr = -rad; dr <= rad && !dest; dr++) {
                            for (let dc = -rad; dc <= rad && !dest; dc++) {
                                if (Math.max(Math.abs(dr), Math.abs(dc)) !== rad) continue;
                                const r = g.row + dr, c = g.col + dc;
                                if (!isValidPosition(r, c)) continue;
                                if (isBlueBase(r, c) || isRedBase(r, c)) continue;
                                if (gameState.units.some(x => x.row === r && x.col === c)) continue;
                                dest = { row: r, col: c };
                            }
                        }
                    }
                }
                if (!dest) return;
                const nu = Object.assign({}, g, {
                    id: (g.cardId || 'revive') + '_gw_' + Date.now() + '_' + Math.random().toString(36).slice(2, 6),
                    row: dest.row, col: dest.col,
                    currentHp: g.maxHp,
                    _removing: false,
                    ghost: false,
                    _revivedOnce: true
                });
                delete nu.diedTurn;
                delete nu._meteorHidden;
                noteFriendlyRevive(nu.team);
                gameState.units.push(nu);
                renderUnit(nu);
                showCritText(dest.row, dest.col, '复活');
                if (gameState._gwReviveQueue) {
                    gameState._gwReviveQueue = gameState._gwReviveQueue.filter(id => id !== g.id);
                }
                syncOnlineNow();
            }, 620);
        }, idx * 130);
    });
    // 从阵亡栏移除本局己方死者
    gameState.graveyard = (gameState.graveyard || []).filter(g => g.team !== team);
}

// 重生大巫师:每复活1个己方单位,费用-1;打出后回归25
function gwCostFor(team) {
    const d = (gameState._reviveDiscount && gameState._reviveDiscount[team]) || 0;
    return Math.max(0, 25 - d);
}
function noteFriendlyRevive(team) {
    if (!team) return;
    if (!gameState._reviveDiscount) gameState._reviveDiscount = { red: 0, blue: 0 };
    gameState._reviveDiscount[team] = (gameState._reviveDiscount[team] || 0) + 1;
}


// ===== 三叶草 =====
function cloverBlow(clover) {
    if (!clover || clover._removing) return;
    const dir = clover.team === "red" ? -1 : 1; // 朝敌方大本营
    const targets = gameState.units.filter(u => u.team !== clover.team && u.flying && !u._removing);
    // 风口特效
    const board = document.getElementById("gameBoard");
    if (board) {
        const wind = document.createElement("div");
        wind.className = "clover-wind" + (dir > 0 ? " down" : "");
        board.appendChild(wind);
        setTimeout(() => wind.remove(), 2200);
    }
    // 彻底清理某个单位的残留图标(无论是否已被移除)
    const purgeEl = (uid) => {
        document.querySelectorAll(".unit[data-unit-id=\"" + uid + "\"]").forEach(el => el.remove());
    };
    targets.forEach((u, i) => {
        u._blown = true;
        const cell = gameState.board[u.row] && gameState.board[u.row][u.col];
        const el = cell ? cell.querySelector(".unit") : null;
        if (el) {
            el.style.transition = "transform 2s cubic-bezier(0.25, 0.6, 0.35, 1), opacity 2s ease-in";
            const dist = dir < 0 ? -((u.row + 3) * cellH) : ((BOARD_ROWS - u.row + 3) * cellH);
            el.style.transform = "translate(-50%, calc(-50% + " + dist + "px)) rotate(" + (dir * 18) + "deg)";
            el.style.opacity = "0.15";
            el.style.zIndex = "40";
        }
        setTimeout(() => {
            const alive = gameState.units.some(x => x.id === u.id);
            if (alive && u.currentHp > 0) {
                showCritText(u.row, u.col, "吹飞");
                u.currentHp = 0;
                removeUnit(u);
            }
            // 兜底:无论单位是否已被移除,清掉残留图标
            purgeEl(u.id);
        }, 1900 + i * 40);
    });
    setTimeout(() => {
        // 三叶草自身:从棋盘数据与 DOM 双重清理(不依赖所在格查询)
        clover._removing = true;
        purgeEl(clover.id);
        gameState.units = gameState.units.filter(x => x.id !== clover.id);
        syncOnlineNow();
    }, 2000);
}

// ===== 冬窝瓜:敌人被冰冻时射一发蓝色子弹,打 4 点伤害 =====
function notifyWinterSquash(target) {
    if (!target || target._removing || target.currentHp <= 0) return;
    const squashes = gameState.units.filter(u => u.winterSquash && u.team !== target.team && !u._removing && u.currentHp > 0);
    if (!squashes.length) return;
    squashes.forEach(sq => {
        if (typeof showBulletFx === 'function') showBulletFx(sq.row, sq.col, target.row, target.col, 'blue', sq, target);
    });
    setTimeout(() => {
        if (!target || target._removing || target.currentHp <= 0) return;
        const dmg = 4;
        target.currentHp = Math.max(0, target.currentHp - dmg);
        if (typeof updateUnitHp === 'function') updateUnitHp(target);
        showCritText(target.row, target.col, String(dmg));
        if (target.currentHp <= 0) removeUnit(target);
        syncOnlineNow();
    }, 180);
}

// ===== 玉碎 =====
// 酒:下一次普通攻击(含反击)+3 伤害,未攻击则持续到敌方回合结束
function applyWineBuff(u) {
    if (!u || u._removing) return;
    u._wineBonus = 3;
    const el = gameState.board[u.row] && gameState.board[u.row][u.col] ? gameState.board[u.row][u.col].querySelector('.unit') : null;
    if (el) el.classList.add('wine-buffed');
    showHeroDeployText(u, '酒', '#f1c40f', 1200);
    syncOnlineNow();
}
function consumeWineBuff(u) {
    if (!u) return;
    u._wineBonus = 0;
    const el = gameState.board[u.row] && gameState.board[u.row][u.col] ? gameState.board[u.row][u.col].querySelector('.unit') : null;
    if (el) el.classList.remove('wine-buffed');
}

function applyJadeBreak(u) {
    if (!u || u._removing) return;
    u.attack = (u.attack || 0) + 4;
    u.armorPen = (u.armorPen || 0) + 1;
    u.maxHp = (u.maxHp || 0) + 4;
    u.currentHp = (u.currentHp || 0) + 4;
    u.moveRange = (u.moveRange || 0) + 3;
    u._jadeBreakTurns = 1;
    const el = gameState.board[u.row] && gameState.board[u.row][u.col] ? gameState.board[u.row][u.col].querySelector('.unit') : null;
    if (el) el.classList.add('jade-break-buff');
    updateUnitHp(u);
    showCritText(u.row, u.col, '玉碎');
    syncOnlineNow();
}

// ===== 局内手牌轮换:10张中随机显示5张,用掉后补一张 =====
function initHandRotation() {
    const ids = (gameState.battleDeck || []).map(c => c.id);
    // 训练场:不做轮换,10 张全部可见,方便测试卡牌
    if (gameState.trainingMode) {
        gameState.handIds = ids.slice();
        gameState._deckCycle = [];
        return;
    }
    for (let i = ids.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [ids[i], ids[j]] = [ids[j], ids[i]];
    }
    gameState.handIds = ids.slice(0, 5);
    gameState._deckCycle = ids.slice(5);
}
function rotateHandAfterUse(cardId) {
    if (gameState.trainingMode) return;
    if (!gameState.handIds || !cardId) return;
    const idx = gameState.handIds.indexOf(cardId);
    if (idx < 0) return;
    gameState.handIds.splice(idx, 1);
    if (gameState._deckCycle && gameState._deckCycle.length) {
        gameState.handIds.push(gameState._deckCycle.shift());
        gameState._deckCycle.push(cardId);
    } else {
        gameState.handIds.push(cardId);
    }
    if (typeof syncOnlineNow === 'function') syncOnlineNow();
}


// ===== 加布里埃尔·默里尔 =====
function openGabrielSkillModal(u) {
    if (!u || !u.gabriel || u._removing || u.currentHp <= 0) return;
    gameState._gbSelected = u;
    const b1 = document.getElementById('gbSkill1Btn');
    const b2 = document.getElementById('gbSkill2Btn');
    const b3 = document.getElementById('gbSkill3Btn');
    if (b1) { b1.textContent = '温感追踪震慑弹'; b1.disabled = !!u._gbS1Used; }
    if (b2) { b2.textContent = '杜瓦冷罐'; b2.disabled = !!u._gbS2Used; }
    if (b3) { const cd = u._gbS3Cd || 0; b3.textContent = cd > 0 ? '连发冷凝榴弹 (冷却 ' + cd + ')' : '连发冷凝榴弹 (' + (u._gbS3Left || 0) + '/6)'; b3.disabled = cd > 0 || (u._gbS3Left || 0) <= 0; }
    const m = document.getElementById('gabrielModal');
    if (m) m.classList.remove('hidden');
}
function closeGabrielSkillModal() {
    const m = document.getElementById('gabrielModal');
    if (m) m.classList.add('hidden');
    gameState._gbSelected = null;
}
function gbSkill1(u) {
    closeGabrielSkillModal();
    if (!u || u._removing || u._gbS1Used) return;
    u._gbS1Mode = true;
    gameState.selectedUnit = u;
    clearHighlights();
    gameState.units.forEach(e => {
        if (e.team === u.team || e.ghost || e._removing) return;
        if (Math.max(Math.abs(e.row - u.row), Math.abs(e.col - u.col)) <= 6) {
            gameState.board[e.row][e.col].classList.add('sasuke-ult-target');
        }
    });
    showHeroDeployText(u, '温感追踪震慑弹', '#4aa8ff', 1100);
}
function gbFire1(u, t) {
    u._gbS1Mode = false;
    u._gbS1Used = true;
    sendSkillFx('gbBullet', u, t.row, t.col);
    // 黑色震慑弹
    const board = document.getElementById('gameBoard');
    if (board) {
        const fx = u.col * cellW + cellW / 2, fy = u.row * cellH + cellH / 2;
        const tx = t.col * cellW + cellW / 2, ty = t.row * cellH + cellH / 2;
        const dot = document.createElement('div');
        dot.className = 'gb-black-bullet';
        dot.style.left = (fx - 6) + 'px';
        dot.style.top = (fy - 6) + 'px';
        board.appendChild(dot);
        setTimeout(() => { dot.style.left = (tx - 6) + 'px'; dot.style.top = (ty - 6) + 'px'; }, 20);
        setTimeout(() => dot.remove(), 420);
    }
    t.currentHp -= Math.max(0, 1 - Math.max(0, (t.armor || 0)));
    updateUnitHp(t);
    showCritText(t.row, t.col, '震慑');
    if (t.currentHp <= 0) { removeUnit(t); clearHighlights(); gameState.selectedUnit = null; return; }
    t._blindedTurns = 1;
    const el = gameState.board[t.row] && gameState.board[t.row][t.col] ? gameState.board[t.row][t.col].querySelector('.unit') : null;
    if (el) el.classList.add('gb-blinded');
    clearHighlights();
    gameState.selectedUnit = null;
    syncOnlineNow();
}
function gbSkill2(u) {
    closeGabrielSkillModal();
    if (!u || u._removing || u._gbS2Used) return;
    u._gbS2Mode = true;
    gameState.selectedUnit = u;
    clearHighlights();
    for (let r = u.row - 7; r <= u.row + 7; r++) {
        for (let c = u.col - 7; c <= u.col + 7; c++) {
            if (!isValidPosition(r, c)) continue;
            if (isBlueBase(r, c) || isRedBase(r, c)) continue;
            if (Math.max(Math.abs(r - u.row), Math.abs(c - u.col)) > 7) continue;
            gameState.board[r][c].classList.add('pierce-target');
        }
    }
    showHeroDeployText(u, '杜瓦冷罐', '#4aa8ff', 1100);
}
function renderNitroZones() {
    document.querySelectorAll('.nitro-zone').forEach(el => el.remove());
    (gameState.nitroZones || []).forEach(z => {
        const board = document.getElementById('gameBoard');
        if (!board) return;
        const el = document.createElement('div');
        el.className = 'nitro-zone';
        el.style.left = ((z.col - 2) * cellW) + 'px';
        el.style.top = ((z.row - 2) * cellH) + 'px';
        el.style.width = (5 * cellW) + 'px';
        el.style.height = (5 * cellH) + 'px';
        board.appendChild(el);
    });
}
function gbThrowCan(u, row, col) {
    u._gbS2Mode = false;
    u._gbS2Used = true;
    sendSkillFx('gbCan', u, row, col);
    const board = document.getElementById('gameBoard');
    if (board) {
        const fx = u.col * cellW + cellW / 2, fy = u.row * cellH + cellH / 2;
        const tx = col * cellW + cellW / 2, ty = row * cellH + cellH / 2;
        const can = document.createElement('div');
        can.className = 'gb-can';
        can.style.left = (fx - 9) + 'px';
        can.style.top = (fy - 9) + 'px';
        board.appendChild(can);
        setTimeout(() => { can.style.left = (tx - 9) + 'px'; can.style.top = (ty - 9) + 'px'; }, 20);
        setTimeout(() => can.remove(), 500);
    }
    setTimeout(() => {
        if (!gameState.nitroZones) gameState.nitroZones = [];
        gameState.nitroZones.push({ row: row, col: col, team: u.team });
        renderNitroZones();
        syncOnlineNow();
    }, 320);
    clearHighlights();
    gameState.selectedUnit = null;
}
function gbSkill3(u) {
    closeGabrielSkillModal();
    if (!u || u._removing || (u._gbS3Cd || 0) > 0 || (u._gbS3Left || 0) <= 0) return;
    u._gbS3Mode = true;
    gameState.selectedUnit = u;
    clearHighlights();
    for (let r = u.row - 8; r <= u.row + 8; r++) {
        for (let c = u.col - 8; c <= u.col + 8; c++) {
            if (!isValidPosition(r, c)) continue;
            if (isBlueBase(r, c) || isRedBase(r, c)) continue;
            if (Math.max(Math.abs(r - u.row), Math.abs(c - u.col)) > 8) continue;
            gameState.board[r][c].classList.add('pierce-target');
        }
    }
    showHeroDeployText(u, '连发冷凝榴弹', '#4aa8ff', 1100);
}
function gbGrenade(u, row, col) {
    if (!u || (u._gbS3Left || 0) <= 0) return;
    u._gbS3Left--;
    sendSkillFx('gbGrenade', u, row, col);
    const board = document.getElementById('gameBoard');
    if (board) {
        const fx = u.col * cellW + cellW / 2, fy = u.row * cellH + cellH / 2;
        const tx = col * cellW + cellW / 2, ty = row * cellH + cellH / 2;
        const dot = document.createElement('div');
        dot.className = 'gb-grenade';
        dot.style.left = (fx - 6) + 'px';
        dot.style.top = (fy - 6) + 'px';
        board.appendChild(dot);
        setTimeout(() => { dot.style.left = (tx - 6) + 'px'; dot.style.top = (ty - 6) + 'px'; }, 20);
        setTimeout(() => {
            dot.remove();
            const burst = document.createElement('div');
            burst.className = 'gb-freeze-burst';
            burst.style.left = tx + 'px';
            burst.style.top = ty + 'px';
            board.appendChild(burst);
            setTimeout(() => burst.remove(), 500);
        }, 380);
    }
    setTimeout(() => {
        gameState.units.forEach(e => {
            if (e.team === u.team || e.ghost || e._removing) return;
            if (Math.max(Math.abs(e.row - row), Math.abs(e.col - col)) > 1) return;
            // 先冰冻:确保小雪花吃到加成,即使目标随后被炸死
            if (!isImmuneToFreeze(e)) {
                e.frozen = true;
                if (gameState.gbMode) freezeWithGbTimer(e, 2000);
                updateFrozenVisual(e);
                buffSnowflakes(u.team);
                notifyWinterSquash(e);
            }
            // 再结算冷凝榴弹伤害:2伤,穿甲1
            const dmg = Math.max(0, 2 - Math.max(0, (e.armor || 0) - 1));
            if (dmg > 0) {
                e.currentHp -= dmg;
                updateUnitHp(e);
                showCritText(e.row, e.col, String(dmg));
                if (e.currentHp <= 0) removeUnit(e);
            }
        });
        syncOnlineNow();
    }, 380);
    if ((u._gbS3Left || 0) <= 0) {
        u._gbS3Mode = false;
        u._gbS3Cd = 2;
        clearHighlights();
        gameState.selectedUnit = null;
    }
}

// ===== 秽土转生 =====
function applyEdoMark(u) {
    if (!u || u._removing) return;
    u._edoMark = true;
    const el = gameState.board[u.row] && gameState.board[u.row][u.col] ? gameState.board[u.row][u.col].querySelector('.unit') : null;
    if (el) el.classList.add('edo-marked');
    showCritText(u.row, u.col, '秽土转生');
    syncOnlineNow();
}
function edoFillEnergy(u) {
    const pairs = [
        ['hashiEnergy', 'hashiMaxEnergy'],
        ['madaraEnergy', 'madaraMaxEnergy'],
        ['painEnergy', 'painMaxEnergy'],
        ['sasukeEnergy', 'sasukeMaxEnergy'],
        ['solveEnergy', 'solveMaxEnergy'],
        ['guyEnergy', 'guyMaxEnergy']
    ];
    pairs.forEach(([cur, max]) => {
        if (typeof u[max] === 'number' && u[max] > 0) u[cur] = u[max];
    });
    const el = gameState.board[u.row] && gameState.board[u.row][u.col] ? gameState.board[u.row][u.col].querySelector('.unit') : null;
    if (el && typeof renderEnergyBar === 'function') renderEnergyBar(u, el);
}
function edoRevive(unit) {
    if (!unit) return;
    const nu = Object.assign({}, unit, {
        id: (unit.cardId || 'edo') + '_edo_' + Date.now() + '_' + Math.random().toString(36).slice(2, 6),
        currentHp: unit.maxHp,
        _removing: false,
        ghost: false,
        _edoMark: false,
        _edoRevived: true,
        _revivedOnce: true
    });
    delete nu.diedTurn;
    delete nu._meteorHidden;
    gameState.units.push(nu);
    renderUnit(nu);
    edoFillEnergy(nu);
    showCritText(nu.row, nu.col, '秽土转生');
    syncOnlineNow();
}

// 技能演出期间不可选中:马斑陨石升空 / 被陨石包裹 / 被地爆天星黑球吸住的单位
// 被陨石包裹 / 被黑球吸住的单位:不能出手(也不放技能)
function isUnitHoldLocked(u) {
    if (!u) return true;
    if (u._meteorHidden || u._chibakuHidden) return true;
    // 马斑释放陨石期间:自身升空/包裹在陨石里,不能普攻、不能放技能、不能移动
    if (u._madaraMeteorUntil && Date.now() < u._madaraMeteorUntil) return true;
    return false;
}

function isUnitUntargetable(u) {
    if (!u) return true;
    if (u._meteorHidden) return true;
    if (u._chibakuHidden) return true;
    if (u._madaraMeteorUntil && Date.now() < u._madaraMeteorUntil) return true;
    return false;
}

function attackUnit(target, skipBulletDelay) {
    // 亡灵巨人:攻击音效 5 秒一次;阿萨拉士兵:10 秒一次(避免连击太吵)
    try { if (!skipBulletDelay && gameState.selectedUnit && gameState.selectedUnit.cardId === 'undead_giant') sfxThrottled(gameState.selectedUnit, 'undead_giant_attack', 5000); } catch (e) {}
    try { if (!skipBulletDelay && gameState.selectedUnit && gameState.selectedUnit.cardId === 'asala_soldier') sfxThrottled(gameState.selectedUnit, 'asala_attack', 10000); } catch (e) {}
    try { if (!skipBulletDelay && gameState.selectedUnit && gameState.selectedUnit.cardId === 'blowdart_goblin') sfxBoth('blowdart_goblin_attack'); } catch (e) {}
    if (!gameState.selectedUnit) return;
    // 被陨石包裹 / 被黑球吸住:不能出手
    if (isUnitHoldLocked(gameState.selectedUnit)) return;
    // 陨石演出:不可选中的单位不能被攻击
    if (target && isUnitUntargetable(target)) return;
    // 迈特凯·死门:冲刺普攻(需先放天驱获得一次冲刺机会)
    if (gameState.selectedUnit.guyDeathGate && gameState.selectedUnit._guyDashAtk) {
        guyDashBasicAttack(gameState.selectedUnit, target);
        return;
    }
    // 脑机特工:2格内非空中敌人 → 近战4伤并击倒
    if (gameState.selectedUnit.cyberAgent) {
        const ag = gameState.selectedUnit;
        const dd = Math.max(Math.abs(ag.row - target.row), Math.abs(ag.col - target.col));
        if (dd <= 2 && !target.flying) {
            cyberAgentMelee(ag, target);
            return;
        }
    }
    // 睡眠/麻醉/黑棒单位无法出手
    if (gameState.selectedUnit._asleep || gameState.selectedUnit._blackRod) return;
    // 只能攻击建筑的单位(亡灵巨人等):非建筑目标一律无效
    if (gameState.selectedUnit && gameState.selectedUnit.buildingOnly && target && !target.building) {
        clearHighlights();
        gameState.selectedUnit = null;
        return;
    }
    // 缩进地底的特斯拉电磁塔不可被攻击
    if (target.teslaHidden) return;
    // 隐藏中的巡视者(已咬住、图标消失)不可被攻击
    if (target.patroller && target._grabbing) return;

    const attacker = gameState.selectedUnit;
    let lastDamage = 0;
    // 杨戬:普攻每回合最多一次(虚妄破灭的额外普攻除外)
    if (attacker && attacker.yangjian && !skipBulletDelay) {
        if (gameState.attackedUnits.has(attacker.id) && !attacker._yjBonusAttack) return;
        gameState.attackedUnits.add(attacker.id);
    }
    // 杨戬:韧性满后的下一次攻击/受击进入法天象地
    if (attacker && attacker.yangjian && attacker._yjReady && !attacker._yjTransformed) yjTransform(attacker);
    if (target && target.yangjian && target._yjReady && !target._yjTransformed) yjTransform(target);
    const _yjBonusAtk = !!(attacker && attacker.yangjian && attacker._yjBonusAttack);
    if (_yjBonusAtk) attacker._yjBonusAttack = false;
    // 摄像机不可被攻击;镜像世界只有约瑟夫能行动
    if (!target || target.camera) return;
    if (gameState.shadow && gameState.shadow.active && (gameState.shadow.localView || gameState.shadow.view) === 'shadow') {
        if (gameState.currentTurn !== gameState.shadow.team) return;
        if (!attacker.cordelius) return;
    }
    if (gameState.mirror && gameState.mirror.active && (gameState.mirror.localView || gameState.mirror.view) === 'mirror') {
        if (gameState.currentTurn !== gameState.mirror.team) return;
        if (gameState.onlineMode && typeof onlineTeam !== 'undefined' && onlineTeam !== gameState.mirror.team) return;
        if (!attacker.joseph) return;
    }
    // 觉醒公主:蓄力中不能攻击(金铲铲 8 秒实时 / 普通模式隔一个己方回合)
    if (princessCharging(attacker)) {
        // 金铲铲是自动出手:每拍都会走到这里,别每次弹字(会刷屏)
        if (!gameState.gbMode) showHeroDeployText(attacker, '蓄力中', '#a55bff', 900);
        clearHighlights();
        gameState.selectedUnit = null;
        return;
    }
    // === 处决:切比雪夫距离 ≤ executionRange 秒杀(金铲铲 7 秒冷却,不能连续斩) ===
    if (attacker.executionRange) {
        const dist = Math.max(Math.abs(attacker.row - target.row), Math.abs(attacker.col - target.col));
        const _execReady = !gameState.gbMode || Date.now() >= (attacker._gbExecAt || 0);
        if (dist <= attacker.executionRange && _execReady) {
            if (gameState.gbMode) attacker._gbExecAt = Date.now() + 7000;
            const _doExec = () => {
                if (!gameState.units.includes(target) || target._removing) return;
                target.currentHp = 0;
                gameState.attackedUnits.add(attacker.id);
                attacker.lastMoveDist = 0;
                showCritText(target.row, target.col, '处决');
                removeUnit(target);
                checkGameOver();
                clearHighlights();
                gameState.selectedUnit = null;
                if (typeof syncOnlineNow === 'function') syncOnlineNow();
            };
            // 渡鸦:图标飞过去斩,再飞回来
            if (gameState.gbMode && attacker.artwork === 'raven') {
                gbRavenDiveFx(attacker, target, _doExec);
                return;
            }
            _doExec();
            return;
        }
    }

    // 远程攻击:先发射子弹,命中后再结算伤害
    if (!skipBulletDelay) {
        const _style0 = bulletStyleFor(attacker);
        const _reach = attacker.attackRange || 1;
        const _gid = attacker.cardId;
        const _gbContact = !!(gameState.gbMode && (_gid in GB_CONTACT_ONLY || attacker.artwork in GB_CONTACT_ONLY));
        const _gbNoHit = !!(gameState.gbMode && (_gid in GB_NO_HIT_FX || attacker.artwork in GB_NO_HIT_FX));
        // 强制近战 / 自带特效的单位一律不走弹道(也不喷火)
        const _style = (_gbContact || _gbNoHit) ? null : _style0;
        const _fire = !_gbContact && !_gbNoHit && !!attacker.fireAttack;
        const _dist = Math.abs(attacker.row - target.row) + Math.abs(attacker.col - target.col);
        const _cheb = Math.max(Math.abs(attacker.row - target.row), Math.abs(attacker.col - target.col));
        // 近战判定:只有自带近战攻击的单位,在近战范围内才算近战(远程单位贴脸也走远程子弹)
        const _meleeDist = attacker.meleeDiagonal ? _cheb : _dist;
        const _isMeleeHit = !!attacker.meleeAttack && _meleeDist <= (attacker.meleeRange || 1) && !target.flying;
        // 金铲铲:没有子弹/喷火表现的接触型出手用「冲撞」表现
        const _hasShotFx = !!(_style || _fire);
        const _teslaHidden = !!(attacker.tesla && attacker.teslaHidden);
        const _contactOnly = !_hasShotFx && !_teslaHidden && !_gbNoHit;
        if (gameState.gbMode && (_isMeleeHit || _contactOnly)) {
            try { gbMeleeLungeFx(attacker, target); } catch (e) {}
        }
        if ((_style || _fire) && !_isMeleeHit && !(attacker.tesla && attacker.teslaHidden)) {
            if (_fire) fireFlameJet(attacker, target); else fireBullet(attacker, target, _style);
            const _fxDelay = (_style === 'bomb') ? Math.min(620, Math.max(320, 200 + _cheb * 60)) : 180;
            setTimeout(() => {
                if (!gameState.units.includes(attacker) || !gameState.units.includes(target)) return;
                if (attacker._removing || attacker.currentHp <= 0 || target._removing) return;
                gameState.selectedUnit = attacker;
                attackUnit(target, true);
                clearHighlights();
                const _used = gameState.moveUsed[attacker.id] || 0;
                const _left = (attacker.moveRange || 0) - _used - (attacker._hashiSlow || 0);
                if (_left > 0 && attacker.currentHp > 0) { gameState.selectedUnit = attacker; showActionMode(attacker); }
                else gameState.selectedUnit = null;
                if (typeof syncOnlineNow === 'function') syncOnlineNow();
            }, _fxDelay);
            return;
        }
    }
    // 建筑失效(齐柏林高爆炸弹):本回合无法攻击
    if ((attacker._disabledTurns || 0) > 0) {
        showHeroDeployText(attacker, '失效中', '#888888', 900);
        clearHighlights();
        gameState.selectedUnit = null;
        return;
    }
    // 技能型攻击标志:技能为输出手段的攻击不触发通用反击
    let skillAttack = false;

    // === 闪避机制:被攻击方首次受击时翻滚闪避 ===
    if (target.dodge && !target.dodgeUsed) {
        const dirs = [[-1,0],[1,0],[0,-1],[0,1]];  // 上下左右
        const valid = dirs.filter(([dr,dc]) => {
            const nr = target.row + dr;
            const nc = target.col + dc;
            return isValidPosition(nr, nc)
                && !gameState.units.some(u => u.row === nr && u.col === nc)
                && !isBlueBase(nr, nc) && !isRedBase(nr, nc);
        });
        if (valid.length > 0) {
            const [dr, dc] = valid[Math.floor(Math.random() * valid.length)];
            const oldRow = target.row, oldCol = target.col;
            target.row += dr;
            target.col += dc;
            // 移动 DOM 元素
            const oldCell = gameState.board[oldRow][oldCol];
            const newCell = gameState.board[target.row][target.col];
            const unitEl = oldCell.querySelector('.unit');
            if (unitEl) { oldCell.removeChild(unitEl); newCell.appendChild(unitEl); }
            slideUnitElement(unitEl, oldRow, oldCol, target.row, target.col);
            // 疾风弹力绳跟随闪避
            if (target.galeSkillActive && target.galeAnchor) drawGaleRope(target);
            target.dodgeUsed = true;
            // 显示闪避文字特效
            showDodgeText(oldRow, oldCol);
            // 攻击方仍算已攻击
            gameState.attackedUnits.add(attacker.id);
            attacker.lastMoveDist = 0;
            clearHighlights();
            gameState.selectedUnit = null;
            return;
        }
    }

    // 计算攻击距离
    const dist = Math.abs(attacker.row - target.row) + Math.abs(attacker.col - target.col);


    // 金铲铲:攻城兵在对方没有建筑时放开限制,改为可以打人
    let _gbRelaxAttack = false;
    if (gameState.gbMode) {
        _gbRelaxAttack = !gameState.units.some(x => x && x.building && x.team !== attacker.team && !x.ghost && !x._removing && x.currentHp > 0);
    }
    // 野猪骑士:只能攻击建筑单位(大本营走 attackBase)
    if (attacker.hogRider && !target.building && !_gbRelaxAttack) {
        clearHighlights();
        gameState.selectedUnit = null;
        return;
    }
    // 戈仑石人:只能攻击建筑单位(大本营走 attackBase)
    if ((attacker.golem || attacker.golemMini) && !target.building && !_gbRelaxAttack) {
        clearHighlights();
        gameState.selectedUnit = null;
        return;
    }
    // 觉醒皇家巨人:只能攻击建筑单位(大本营走 attackBase)
    if (attacker.royalGiant && !target.building && !_gbRelaxAttack) {
        clearHighlights();
        gameState.selectedUnit = null;
        return;
    }
    // 宇智波佐助:普通攻击不可对空(技能可对空)
    if (attacker.sasuke && target.flying) {
        clearHighlights();
        gameState.selectedUnit = null;
        return;
    }
    // 气球兵:只能攻击建筑单位(大本营走 attackBase)
    if (attacker.balloon && !target.building && !_gbRelaxAttack) {
        clearHighlights();
        gameState.selectedUnit = null;
        return;
    }

    // 嘲讽:法阵内敌方单位必须攻击精英骑士
    const taunter = getTaunter(attacker);
    if (taunter && taunter.id !== target.id) {
        clearHighlights();
        gameState.selectedUnit = null;
        return;
    }
    // 尤格萨隆:三个技能用完才能普攻
    if (attacker.yogg && ((attacker._yoggSkill1Used||0) + (attacker._yoggSkill2Used||0) + (attacker._yoggSkill3Used||0) < 3)) {
        clearHighlights();
        gameState.selectedUnit = null;
        return;
    }
    // 天鹰火炮:未开启不能攻击
    if (attacker.eagleArtillery && !attacker._eagleActive) {
        clearHighlights();
        gameState.selectedUnit = null;
        return;
    }

    // 觉醒皇家巨人:攻击时爆发以自身为中心5×5冲击波(敌人远离自身击退1格+1伤)
    if (attacker.royalGiant) {
        royalGiantShockwave(attacker);
    }

    // 巡视者:咬住敌人(不造成伤害,持续3回合无法移动)
    if (attacker.patroller && !attacker._grabbing) {
        if (target.grabbed) {
            showHeroDeployText(target, '已被咬住', '#000', 1000);
            clearHighlights();
            gameState.selectedUnit = null;
            return;
        }
        target.grabbed = { by: attacker.id, turns: 3 };
        attacker._grabbing = true;
        attacker._grabTarget = target.id;
        updateGrabVisual(target);
        // 巡视者咬住后从棋盘移除(图标消失、不再占格;grabbed 记录保留在目标上,3回合后自动清除)
        const pCell = gameState.board[attacker.row][attacker.col];
        const pEl = pCell ? pCell.querySelector('.unit') : null;
        if (pEl) pEl.remove();
        gameState.units = gameState.units.filter(u => u.id !== attacker.id);
        showHeroDeployText(target, '咬住!', '#000', 1200);
        gameState.attackedUnits.add(attacker.id);
        clearHighlights();
        gameState.selectedUnit = null;
        return;
    }

    // 铠飞镖攻击:固定2伤不暴击,跳过正常伤害
    if (attacker.kaiShurikenRange && attacker.kaiAttacks >= 1) {
        skillAttack = true;
        target.currentHp -= 2;
        updateUnitHp(target);
        if (target.currentHp <= 0) removeUnit(target);
        // 不进入正常伤害流程
    } else {
    // 千手柱间:普通攻击 2 伤(不产生能量)
    if (attacker.hashirama) {
        damage = attacker.attack;
    } else
    // 艾琳特殊攻击(子弹4伤/普攻2伤+后撤/技能3伤)
    if (attacker.erin) {
        skillAttack = true;
        if (attacker.erinSkillActive) {
            damage = 3;
            attacker.erinCount = Math.max(0, (attacker.erinCount||0) - 1);
            attacker.erinSkillAttacks = Math.max(0, (attacker.erinSkillAttacks||0) - 1);
            updateErinCounter(attacker);
            if (attacker.erinCount <= 0) endErinSkill(attacker);
        } else if (!(attacker.erinAttacksUsed||0)) {
            damage = 4;
            showErinBullet(attacker, target);
            createErinRing(attacker, target);
            attacker.erinAttacksUsed = 1;
            attacker.erinCount = Math.min(12, (attacker.erinCount||0) + 1);
            updateErinCounter(attacker);
        } else {
            damage = attacker.attack;
            erinRetreat(attacker);
            attacker.erinAttacksUsed = 2;
            attacker.erinCount = Math.min(12, (attacker.erinCount||0) + 1);
            updateErinCounter(attacker);
            attacker.erinMoveBonus = 2;
            attacker.erinBonusPending = true;
        }
    } else
    // 觉醒超级骑士:距离<3普通范围攻击(目标+左右+后方4格,目标倒退4格);距离3-5跃击(4伤+前方2×3击退)
    if (attacker.superKnight) {
        skillAttack = true;
        const skDist = Math.max(Math.abs(target.row - attacker.row), Math.abs(target.col - attacker.col));
        if (skDist < 3) {
            const dr = Math.sign(target.row - attacker.row), dc = Math.sign(target.col - attacker.col);
            gameState.units.slice().forEach(u => {
                if (u.team === attacker.team || u.ghost || u._removing) return;
                const isT = u.id === target.id;
                const isSide = u.row === target.row && (u.col === target.col - 1 || u.col === target.col + 1);
                const isBack = u.row === target.row + dr && u.col === target.col + dc;
                if (isT || isSide || isBack) {
                    u.currentHp -= attacker.attack;
                    updateUnitHp(u);
                    if (u.currentHp <= 0) removeUnit(u);
                }
            });
            // 目标被击飞4格(无视中间障碍,霸体免疫)
            if (target && !target._removing && target.currentHp > 0) flingUnit(target, dr, dc, 4);
            damage = 0;
        } else {
            superKnightLeap(attacker, target);
            damage = 0;
        }
    } else
    // 宇智波佐助[须佐能乎]:须佐期间普攻改为突进斩(位移3格+3伤穿甲1,随后须佐消失)
    if (attacker.sasuke && attacker._sasukeSusanoo) {
        skillAttack = true;
        sasukeDashSlash(attacker, target);
        damage = 0;
    } else
    // 约瑟夫:目标最大生命 75% 真实伤害
    if (attacker.joseph) {
        damage = Math.round((target.maxHp || 1) * 0.75);
    } else
    // 百分比攻击
    if (attacker.percentAttack) {
        // 第一击扣一半(向上取整),确保两击必杀
        if (target.maxHp === target.currentHp && target.currentHp > 2) {
            damage = Math.ceil(target.currentHp * attacker.percentAttack);
        } else {
            damage = target.currentHp; // 第二击直接清空
        }
    } else if (attacker.meleeAttack && (attacker.meleeDiagonal ? Math.max(Math.abs(attacker.row - target.row), Math.abs(attacker.col - target.col)) : dist) <= attacker.meleeRange && !target.flying) {
        // 近战攻击(空中目标不适用,改用远程伤害)
        damage = attacker.meleeAttack;
    } else if (attacker.infernoTower) {
        // 地狱之塔:激光伤害(同目标递增翻倍1→2→4…,切换目标重置为1;真实伤害无视护甲)
        if (attacker._infernoTarget !== target.id) {
            attacker._infernoTarget = target.id;
            attacker._infernoMult = 1;
        } else {
            attacker._infernoMult = Math.min(32, (attacker._infernoMult || 1) * 2);
        }
        damage = attacker._infernoMult || 1;
        attacker._infernoLaserTarget = target.id;
        showInfernoLaser(attacker, target);
    } else {
        // 远程攻击
        damage = attacker.attack;
        // 镜:第二次攻击本体+分身同时攻击(伤害翻倍)
        if (attacker.mirror && attacker._mirrorSecond) damage *= 2;
        // 首次远程暴击
        if (attacker.rangedCrit && !attacker.rangedCritUsed) {
            damage *= 2;
            attacker.rangedCritUsed = true;
            showCritText(target.row, target.col);
        }
        // 暴击(特勤兵首次必暴)
        if (unitCritBonus(attacker) === 2) {
            damage *= 2;
            showCritText(target.row, target.col);
        }
    }

    // 冲锋机制
    if (attacker.chargeDamage && attacker.lastMoveDist >= attacker.chargeMove) {
        damage = attacker.chargeDamage;
    }
    // 狂暴法术:攻击力+2
    if (attacker._rageAttack) damage += attacker._rageAttack;
    // 吕布:对血量低于50%的敌人额外造成30%伤害
    if (attacker.lvbu && target.currentHp < (target.maxHp || 1) * 0.5) {
        damage = Math.floor(damage * 1.3);
    }

    // 护甲减伤(考虑穿甲)--百分比攻击为真实伤害,无视护甲(保证两击必杀);吕布附魔为真实伤害(无视护甲)
    const effectiveArmor = (attacker.percentAttack || (attacker.lvbu && attacker._enchant)) ? 0 : Math.max(0, (target.armor || 0) - (attacker.armorPen || 0));
    // 酒:下一次普通攻击伤害 +3
    if (attacker._wineBonus) damage += attacker._wineBonus;
    let actualDamage = Math.max(0, damage - effectiveArmor);
    if (attacker._wineBonus) consumeWineBuff(attacker);
    // 深蓝持盾:正面180°、敌人距离2格外攻击不造成伤害(毒/火/溅射等状态效果照常;法术伤害不走此处不受影响)
    if (target.deepBlue && actualDamage > 0 && attacker.id !== target.id) {
        const dDist = Math.max(Math.abs(target.row - attacker.row), Math.abs(target.col - attacker.col));
        if (dDist > 2 && isInDeepBlueFront(target, attacker)) {
            actualDamage = 0;
            showHeroDeployText(target, '盾牌格挡', '#3498db', 700);
        }
    }
    // 深蓝近战:2格内(含2格)使用近战攻击2伤并击倒(敌回合无法行动,敌方回合结束站起)
    if (attacker.deepBlue) {
        const dDist2 = Math.max(Math.abs(target.row - attacker.row), Math.abs(target.col - attacker.col));
        if (dDist2 <= 2) {
            actualDamage = 2;
            if (!(target.yangjian && target._yjTransformed)) {
                target._knockedDown = true;
                if (gameState.gbMode) {
                    let _kms = 1200;
                    try { if (typeof window.gbCcMs === 'function') _kms = window.gbCcMs(target, _kms); } catch (e) {}
                    target._gbKnockUntil = Date.now() + _kms;
                }
            }
            showHeroDeployText(target, '击倒!', '#3498db', 1000);
            const kel = gameState.board[target.row] ? gameState.board[target.row][target.col].querySelector('.unit') : null;
            if (kel) kel.classList.add('knocked-down');
        }
    }
    // 皇家卫兵冲锋:本回合移动≥3格 → 伤害翻倍(先翻倍再减护甲)
    if (attacker.royalGuard && (gameState.moveUsed[attacker.id] || 0) >= 3) {
        actualDamage *= 2;
        showCritText(target.row, target.col, '冲锋');
    }
    // 皇家卫兵护盾:先吸收伤害(护盾破后才能伤本体)
    if (target.royalGuard && target.guardShield > 0 && actualDamage > 0) {
        const absorbed = Math.min(target.guardShield, actualDamage);
        target.guardShield -= absorbed;
        actualDamage -= absorbed;
        showHeroDeployText(target, '护盾', '#f1c40f', 800);
        updateGuardShieldVisual(target);
    }
    // 精英骑士技能护盾:抵挡3伤
    if (target.eliteKnight && target._knightShield > 0 && actualDamage > 0) {
        const absorbed = Math.min(target._knightShield, actualDamage);
        target._knightShield -= absorbed;
        actualDamage -= absorbed;
        showCritText(target.row, target.col, '护盾');
        const kel = gameState.board[target.row][target.col].querySelector('.unit');
        if (kel && target._knightShield <= 0) kel.classList.remove('guard-shield');
    }
    // 吕布贪狼护盾:吸收伤害(吕布附魔攻击无视护盾)
    if (target.lvbu && target._lvbuShield > 0 && actualDamage > 0 && !(attacker.lvbu && attacker._enchant)) {
        const absorbed = Math.min(target._lvbuShield, actualDamage);
        target._lvbuShield -= absorbed;
        actualDamage -= absorbed;
        showCritText(target.row, target.col, '护盾');
        const lsel = gameState.board[target.row][target.col].querySelector('.unit');
        if (lsel && target._lvbuShield <= 0) lsel.classList.remove('guard-shield');
    }
    // 护盾法术:吸收4点伤害(可叠加)
    if (target._shieldHp > 0 && actualDamage > 0) {
        const absorbed = Math.min(target._shieldHp, actualDamage);
        target._shieldHp -= absorbed;
        actualDamage -= absorbed;
        showCritText(target.row, target.col, '护盾');
        const sel = gameState.board[target.row][target.col].querySelector('.unit');
        if (sel && target._shieldHp <= 0) sel.classList.remove('guard-shield');
    }
    // 艾琳保命装:护盾先吸收;致命伤害免疫并获得3血护盾(一次性)
    if (target.erin) {
        if (target.erinShield > 0) {
            var absorbed = Math.min(target.erinShield, actualDamage);
            target.erinShield -= absorbed;
            actualDamage -= absorbed;
            showCritText(target.row, target.col, '护盾');
            updateErinCounter(target);
        }
        if (actualDamage > 0 && target.currentHp - actualDamage <= 0 && !target.erinShieldUsed) {
            target.erinShieldUsed = true;
            target.erinShield = 3;
            actualDamage = 0;
            showHeroDeployText(target, '保命装!', '#f1c40f', 1500);
            updateErinCounter(target);
        }
    }
    // 海月保命装:致命伤害免疫并获得3点护盾(一次)
    if (target.haiyue && actualDamage > 0 && target.currentHp - actualDamage <= 0 && !target._haiyueSaved) {
        target._haiyueSaved = true;
        target._shieldHp = (target._shieldHp || 0) + 3;
        const hel = gameState.board[target.row] && gameState.board[target.row][target.col] ? gameState.board[target.row][target.col].querySelector('.unit') : null;
        if (hel) hel.classList.add('guard-shield');
        showHeroDeployText(target, '保命装!', '#4aa8ff', 1500);
        actualDamage = 0;
    }
    // 千手柱间格挡:普通模式每回合前两次受击;金铲铲改为 8 秒实时冷却(与技能一致)
    {
        const _gbBlock = !!gameState.gbMode;
        let _canBlock = false;
        if (_gbBlock) {
            let _left = 0;
            try { _left = (typeof skillCdLeftMs === 'function') ? skillCdLeftMs(target, 'hashiblock') : 0; } catch (e) {}
            _canBlock = _left <= 0;
        } else {
            _canBlock = (target.hashiBlocksUsed || 0) < 2;
        }
        if (target.hashirama && actualDamage > 0 && _canBlock) {
            let _n = 0;
            if (_gbBlock) {
                target._gbHashiBlockN = ((target._gbHashiBlockN || 0) % 2) + 1;
                _n = target._gbHashiBlockN;
                try { if (typeof skillCdApply === 'function') skillCdApply(target, 'hashiblock', 0); } catch (e) {}
            } else {
                target.hashiBlocksUsed = (target.hashiBlocksUsed || 0) + 1;
                _n = target.hashiBlocksUsed;
            }
            target.hashiEnergy = Math.min(6, (target.hashiEnergy||0) + 1);
            renderEnergyBar(target, gameState.board[target.row][target.col].querySelector('.unit'));
            actualDamage = 0;
            flashUnitIcon(target);
            if (_n === 1) {
                counterGolem(target, attacker);
            } else {
                counterPollen(target, attacker);
            }
        }
    }
    // 骷髅大哥护盾:抵挡一次攻击(任何伤害,抵挡后护盾消失)
    // 风暴龙王:攻击者禁疗50%(2个己方回合)
    if (target.stormDragon && actualDamage > 0) {
        attacker._healReduceTurns = Math.max(attacker._healReduceTurns || 0, 2);
        showCritText(attacker.row, attacker.col, '禁疗');
    }
    if (target.skullBoss && target.skullShield && actualDamage > 0) {
        target.skullShield = false;
        actualDamage = 0;
        showHeroDeployText(target, '护盾抵挡', '#b39ddb', 1000);
        updateSkullShieldVisual(target);
    }
    // 阴兵无敌:免疫所有伤害
    if (target.ghost) actualDamage = 0;
    // 解斑须佐:无敌(可被选中但不受伤)
    if (target.madaraSolve && target._susanooActive) actualDamage = 0;
    // 解斑:敌方回合受击受伤 → 可双击开特殊须佐
    if (target.madaraSolve && !target._susanooActive && actualDamage > 0 && target.team !== gameState.currentTurn) {
        target._solveCanSpecial = true;
    }
    // 解斑反击:每回合第一次受击 → 火球自动追踪敌人(3×3火焰)→ 释放完后自动开启特殊须佐(一局一次,无需手动)
    if (target.madaraSolve && !target._susanooActive && actualDamage > 0 && !target._solveCountered) {
        target._solveCountered = true;
        solveCounterFire(target, attacker, () => {
            const mm = gameState.units.find(x => x.id === target.id);
            if (mm && !mm._susanooActive && !mm._solveSpecialUsed && !mm._removing) {
                solveActivateSusanoo(mm, true);
            }
        });
    }
    // 黑绝显现:敌方对该队友的攻击由黑绝承受(伤害与附带效果都由黑绝吃下)
    var _zetsuAbsorbed = false;
    if (target._possessed && target.zetsu && target.zetsu.revealed && actualDamage > 0) {
        target.zetsu.currentHp -= actualDamage;
        _zetsuAbsorbed = true;
        showCritText(target.row, target.col, '黑绝承受');
        if (target.zetsu.currentHp <= 0) {
            releaseZetsu(target);
            showHeroDeployText(target, '黑绝消亡!', '#000', 1500);
        }
        actualDamage = 0;
    }
    // 尚博勒:受到致命伤害且场上有自己的传送装置 → 免疫伤害并自动传送到装置前方
    if (target.shangbole && actualDamage > 0 && target.currentHp - actualDamage <= 0) {
        const tp = gameState.units.find(u => u.teleporter && u.team === target.team && !u._removing);
        if (tp) {
            actualDamage = 0;
            const dir = target.team === 'red' ? -1 : 1;
            let nr = tp.row + dir, nc = tp.col;
            if (gameState.units.some(u => u.row === nr && u.col === nc) || !isValidPosition(nr, nc) || isBlueBase(nr, nc) || isRedBase(nr, nc)) {
                nr = tp.row; nc = tp.col;
            }
            const oldCell = gameState.board[target.row][target.col];
            const el = oldCell ? oldCell.querySelector('.unit') : null;
            if (el) oldCell.removeChild(el);
            target.row = nr; target.col = nc;
            renderUnit(target);
            showHeroDeployText(target, '传送', '#f1c40f', 1200);
        }
    }
    // 冰系攻击:先冰冻,再结算伤害(即使目标被这一击打死,小雪花也能吃到加成)
    if (attacker.freeze && !_zetsuAbsorbed && target.currentHp > 0 && !isImmuneToFreeze(target)) {
        const _wasFrozen = !!target.frozen;
        target.frozen = true;
        freezeWithGbTimer(target, freezeMsByAttacker(attacker));
        updateFrozenVisual(target);
        showCritText(target.row, target.col, '冰冻');
        notifyWinterSquash(target);
        if (!_wasFrozen) buffSnowflakes(attacker.team);
    }
    if (actualDamage > 0 && h1000TryDodge(target)) actualDamage = 0;
    if (target.supportTank && !target._tankScrapped) actualDamage = 0;
    target.currentHp -= actualDamage;
    if (actualDamage > 0) chainEcho(target, actualDamage, attacker);
    // 护士巨尸:造成多少伤害,己方大本营回复多少(金铲铲没有大本营 → 治疗血量最少的队友)
    if (attacker.nurseGiant && actualDamage > 0) {
        if (gameState.gbMode && typeof window.gbNurseHeal === 'function') {
            try { window.gbNurseHeal(attacker, actualDamage); } catch (e) {}
        } else {
            if (attacker.team === 'red') gameState.redBaseHp = Math.min(50, gameState.redBaseHp + actualDamage);
            else gameState.blueBaseHp = Math.min(50, gameState.blueBaseHp + actualDamage);
            updateBaseHpDisplay();
            showCritText(attacker.row, attacker.col, '回血+' + actualDamage);
        }
    }
    // 超新星巨尸:击杀敌人时,场上同种敌人一并秒杀
    if (attacker.supernovaGiant && target.currentHp <= 0 && !target._removing) {
        const typeId = target.cardId || target.name;
        gameState.units.slice().forEach(e => {
            if (e === target || e.team === attacker.team || e.ghost || e._removing) return;
            if ((e.cardId || e.name) !== typeId) return;
            e.currentHp = 0;
            showCritText(e.row, e.col, '超新星');
            removeUnit(e);
        });
    }
    // 觉醒吹箭哥布林:命中附加中毒(连续命中升级)
    if (attacker.blowdart && !_zetsuAbsorbed) {
        target.goblinHitThisTurn = true;
        target.poisonHits = (target.poisonHits || 0) + 1;
        target.poisonLevel = Math.max(target.poisonLevel || 0, target.poisonHits >= 5 ? 3 : (target.poisonHits >= 3 ? 2 : 1));
        target.poisonTurns = 3;
        updatePoisonVisual(target);
        // 金铲铲:实时对战,毒改真实时间 3 秒、每秒 1 跳(伤害随星级提升)
        if (gameState.gbMode && typeof window.gbApplyPoisonFrom === 'function') {
            try { window.gbApplyPoisonFrom(attacker, target, target.poisonLevel); } catch (e) {}
        }
    }
    lastDamage = actualDamage;
    // 马斑:空中攻击后重新标出落点
    if (attacker.madaraMaxEnergy && attacker._madaraAirborne && !attacker._madaraStompUsed) {
        setTimeout(() => madaraMarkStompTargets(attacker), 60);
    }
    // 杨戬普攻命中:积攒韧性
    if (attacker.yangjian && actualDamage > 0) yjAddResilience(attacker, 1);
    // 杨戬虚妄破灭后的额外普攻:附加2点真实伤害
    if (_yjBonusAtk && !target._removing && target.currentHp > 0) {
        target.currentHp -= 2;
        updateUnitHp(target);
        showCritText(target.row, target.col, '真伤2');
        if (target.currentHp <= 0) removeUnit(target);
    }
    // 海月普攻叠印/引爆印记
    if (attacker.haiyue && actualDamage > 0 && !target._removing && target.currentHp > 0) haiyueOnHit(attacker, target, false);
    // 德穆兰受伤:本回合首次受伤+1次攻击
    if (target.tankSpawn && actualDamage > 0 && !target._demuDamaged) {
        target._demuDamaged = true;
        target.demuBonusAttacks = (target.demuBonusAttacks || 0) + 1;
        showHeroDeployText(target, '一群接着一群,真把这里当金矿了', '#1a1a1a', 2000);
    }

    // 觉醒飞龙宝宝:攻击命中后形成风阵(5×5,持续4回合,不可叠加,攻击可续)
    if (attacker.windForm) {
        gameState.windZones = gameState.windZones.filter(z => z.owner !== attacker.id);
        gameState.windZones.push({ row: attacker.row, col: attacker.col, team: attacker.team, turns: 4, owner: attacker.id });
        renderWindZones();
    }

    // 防反:首次受真实伤害触发(赛伊德火弩、克莱尔反刺等)——金铲铲保留;普通单位的回合制还手走 triggerCounter
    const _noCounter = target.frozen || target.treeBound || target._knockedDown || target.stunned || target._asleep || target._blackRod;
    // 金铲铲:赛伊德的火弩防反改成 7 秒冷却(其他单位/普通模式维持原样)
    const _saeedCdMode = !!(gameState.gbMode && target.counterBurn);
    const _counterReady = _saeedCdMode ? (Date.now() >= (target._gbCounterAt || 0)) : !target.counterUsed;
    if (target.counterAttack && _counterReady && actualDamage > 0 && !_noCounter) {
        if (_saeedCdMode) target._gbCounterAt = Date.now() + 7000;
        else target.counterUsed = true;
        attacker.currentHp -= target.counterAttack;
        updateUnitHp(attacker);
        showCritText(attacker.row, attacker.col, '反击');
        applyOnHitEffects(target, attacker);
        // 赛伊德专属:3x3燃烧
        if (target.counterBurn) {
            showSaeedArrowFx(target, attacker);
            if (gameState.gbMode) {
                // 金铲铲:实时火焰(3×3、4 秒,每秒 1 点真伤;走出或熄灭后燃烧 3 秒)
                let _flamed = false;
                try { _flamed = !!window.gbSaeedFlame(target, attacker); } catch (e) {}
                if (!_flamed) { try { if (window.gbApplyBurn) window.gbApplyBurn(attacker, 3000, 1); } catch (e) {} }
            } else {
                gameState.units.forEach(e => {
                    if (e.team === target.team) return;
                    const d = Math.max(Math.abs(e.row - attacker.row), Math.abs(e.col - attacker.col));
                    if (d <= 1) {
                        if (e.burnTurns <= 0) e.burnTurns = 3;
                        updateBurnVisual(e);
                    }
                });
                attacker.burnTurns = 3;
                updateBurnVisual(attacker);
                gameState.fireZones.push({ row: attacker.row, col: attacker.col, turns: 3 });
                renderFireZones();
            }
            showCritText(attacker.row, attacker.col, '燃烧');
        }
        if (attacker.currentHp <= 0) removeUnit(attacker);
    }

    target.madaraCounted = false;

    // 铠双次攻击处理(if 块结束:跳过正常伤害后直接进入)
    }
    if (attacker.kaiShurikenRange) {
        attacker.kaiAttacks = (attacker.kaiAttacks || 0) + 1;
        if (attacker.kaiAttacks === 2 && !attacker.kaiShurikenDone) {
            attacker.kaiShurikenDone = true;
            const shurikenTargets = [target.id];
            let current = target;
            while (shurikenTargets.length < attacker.kaiShurikenMax) {
                let next = null, minDist = Infinity;
                gameState.units.forEach(e => {
                    if (e.team === attacker.team || shurikenTargets.includes(e.id)) return;
                    const d = Math.max(Math.abs(e.row - current.row), Math.abs(e.col - current.col));
                    if (d <= attacker.kaiShurikenBounce && d < minDist) { next = e; minDist = d; }
                });
                if (!next) break;
                shurikenTargets.push(next.id);
                current = next;
            }
            // 动画+顺序伤害 (跳过主目标,主目标已在普通攻击中受伤)
            animateShuriken(attacker, shurikenTargets);
        }
    }

    // 马斑:普通攻击为3格内单体(不加能量,能量仅由技能命中获得);命中施加燃烧
    if (attacker.madaraMaxEnergy) {
        // 攻击特效:红色箭头
        showMadaraAttackFX(attacker, target);
        applyMadaraBurn(target, attacker);
        // 绝空后的额外普攻命中:回1能量
        if (attacker._airAttackBonus && lastDamage > 0) {
            attacker._airAttackBonus = false;
            attacker.madaraEnergy = Math.min(attacker.madaraMaxEnergy, (attacker.madaraEnergy||0) + 1);
            renderEnergyBar(attacker, gameState.board[attacker.row][attacker.col].querySelector('.unit'));
        }
    }

    // 标记已攻击(天下无双/铠双攻期间不限制)
    if (attacker.inMusou) {
        skillAttack = true;
        attacker.musouAttacks = (attacker.musouAttacks || 0) + 1;
        if (attacker.musouAttacks >= attacker.musouAttacksMax) {
            attacker.inMusou = false;
            attacker.moveRange -= attacker.musouMove;
            attacker.attack = Math.floor(attacker.attack / 2);
            const ue = gameState.board[attacker.row][attacker.col].querySelector('.unit');
            if (ue) ue.classList.remove('kai-ult', 'musou-form');
            { showMeteorButton(attacker); attacker._musouMeteorDone = true; }
            attacker.madaraEnergy = 0;
            renderEnergyBar(attacker, gameState.board[attacker.row][attacker.col].querySelector('.unit'));
            gameState.attackedUnits.add(attacker.id);
        }
    } else if (attacker.superKnight) {
        // 超骑:每回合可攻击两次
        attacker._skAttacks = (attacker._skAttacks || 0) + 1;
        if (attacker._skAttacks >= 2) gameState.attackedUnits.add(attacker.id);
    } else if (attacker.mirror && !attacker._mirrorSecond) {
        // 镜:第一次攻击召唤分身,允许第二次(不标记)
        skillAttack = true;
        attacker._mirrorSecond = true;
        attacker._mirrorAttacked = true;
        mirrorSummonClone(attacker, target);
    } else if (attacker.mirror) {
        // 镜:第二次攻击后标记
        gameState.attackedUnits.add(attacker.id);
        attacker._mirrorSecond = false;
    } else if (attacker.kaiShurikenRange && attacker.kaiAttacks < 2) {
        // 铠第一击后不标记,允许第二击
    } else if (attacker.tankSpawn) {
        // 德穆兰多段攻击:还有额外次数则不标记
        attacker.demuAttacksUsed = (attacker.demuAttacksUsed || 0) + 1;
        if (attacker.demuAttacksUsed > (attacker.demuBonusAttacks || 0)) {
            gameState.attackedUnits.add(attacker.id);
        }
    } else if (attacker.erin) {
        // 艾琳:技能有剩余次数或普攻未满2次则不标记
        var erinCanContinue = attacker.erinSkillActive ? (attacker.erinSkillAttacks||0) > 0 : (attacker.erinAttacksUsed||0) < 2;
        if (!erinCanContinue) gameState.attackedUnits.add(attacker.id);
    } else if (attacker.blowdart) {
        // 吹箭:每回合可攻击两次
        attacker.blowdartAttacksUsed = (attacker.blowdartAttacksUsed || 0) + 1;
        if (attacker.blowdartAttacksUsed >= 2) gameState.attackedUnits.add(attacker.id);
    } else if (attacker.hashirama) {
        // 柱间:每回合一次普通攻击
        gameState.attackedUnits.add(attacker.id);
    } else if (attacker.princess) {
        // 觉醒公主:攻击后进入蓄力(金铲铲 8 秒;普通模式隔一个己方回合)
        startPrincessCharge(attacker);
        gameState.attackedUnits.add(attacker.id);
    } else if (attacker.supportTank) {
        attacker._tankAttacks = (attacker._tankAttacks || 0) + 1;
        if (attacker._tankAttacks >= 3) gameState.attackedUnits.add(attacker.id);
    } else if (attacker.char2c) {
        // 夏尔2c:一回合可攻击4次
        attacker._char2cAttacks = (attacker._char2cAttacks || 0) + 1;
        if (attacker._char2cAttacks >= 4) gameState.attackedUnits.add(attacker.id);
    } else if (attacker.galeSkillActive) {
        // 疾风紧急回避装置:期间每回合可攻击2次(第一次不标记)
        skillAttack = true;
        attacker._galeAttacks = (attacker._galeAttacks || 0) + 1;
        if (attacker._galeAttacks >= 2) gameState.attackedUnits.add(attacker.id);
    } else if (attacker._frenzy && (target.currentHp <= 0 || target._removing)) {
        // 病毒式传播狂热:一击击杀敌人后可再攻击(连环击杀可连续攻击)
    } else if (attacker.shangbole) {
        // 尚博勒:无形态普攻每回合一次;手枪/狙击枪各每回合一次
        if (!attacker._form) { attacker._basicAtkUsed = true; gameState.attackedUnits.add(attacker.id); }
        else if (attacker._form === 'pistol') attacker._pistolAttacked = true;
        else attacker._sniperAttacked = true;
    } else if (attacker.prince) {
        // 小王子:移动≤2格可叠加的攻击次数,达到上限才标记已攻击
        attacker._princeAttacks = (attacker._princeAttacks || 0) + 1;
        if (attacker._princeAttacks >= princeMaxAttacks(attacker)) gameState.attackedUnits.add(attacker.id);
    } else {
        gameState.attackedUnits.add(attacker.id);
    }

    // 通用反击:任何单位攻击都会触发被攻击方反击(被攻击方为技能输出型/阴兵除外);
    // 敌方存活且在攻击范围内则反击一次(一回合对同一攻击者最多1次,致命伤害也先反击再死)
    triggerCounter(attacker, target);

    // 皮尔斯:普攻命中敌人后生成1个弹壳(拾取自动攻击不生成)
    if (attacker.pierce && lastDamage > 0) {
        spawnPierceShell(attacker, 1);
    }

    // 更新目标血量显示
    updateUnitHp(target);

    // 检查目标是否死亡
    if (target.currentHp <= 0) {
        // 疾风技能期间复活拉回(带动画)
        if (target.galeSkillActive && target.galeAnchor) {
            const unitEl = gameState.board[target.row][target.col].querySelector('.unit');
            if (unitEl) {
                const dist = Math.max(Math.abs(target.row - target.galeAnchor.row), Math.abs(target.col - target.galeAnchor.col));
                const duration = Math.min(4000, Math.max(200, dist * 200));
                const ax = target.galeAnchor.col * cellW + cellW/2 - 10;
                const ay = target.galeAnchor.row * cellH + cellH/2 - 10;
                const board = document.getElementById('gameBoard');
                const cell = gameState.board[target.row][target.col];
                cell.removeChild(unitEl);
                unitEl.style.position = 'absolute';
                unitEl.style.transform = 'none';
                unitEl.style.left = (target.col * cellW + cellW/2 - 10) + 'px';
                unitEl.style.top = (target.row * cellH + cellH/2 - 10) + 'px';
                unitEl.style.transition = 'all ' + duration + 'ms ease-in';
                unitEl.style.zIndex = '30';
                board.appendChild(unitEl);
                setTimeout(() => {
                    unitEl.style.left = ax + 'px';
                    unitEl.style.top = ay + 'px';
                }, 50);
                // 弹力绳随动画变短
                const steps = 8;
                for (let s = 1; s <= steps; s++) {
                    setTimeout(() => {
                        const t = s / steps;
                        const cr = target.galeAnchor.row + (target.row - target.galeAnchor.row) * (1 - t);
                        const cc = target.galeAnchor.col + (target.col - target.galeAnchor.col) * (1 - t);
                        document.querySelectorAll('.gale-rope').forEach(r => r.remove());
                        const anchor = { row: target.galeAnchor.row, col: target.galeAnchor.col };
                        const pos = { row: cr, col: cc };
                        const board = document.getElementById('gameBoard');
                        const x1 = anchor.col * cellW + cellW/2, y1 = anchor.row * cellH + cellH/2;
                        const x2 = pos.col * cellW + cellW/2, y2 = pos.row * cellH + cellH/2;
                        [0.5, -0.5].forEach(off => {
                            const r = document.createElement('div');
                            r.className = 'gale-rope';
                            const dx = x2 - x1, dy = y2 - y1;
                            const len = Math.sqrt(dx*dx + dy*dy);
                            const angle = Math.atan2(dy, dx) * 180 / Math.PI;
                            r.style.left = (x1 + off) + 'px';
                            r.style.top = (y1 + off) + 'px';
                            r.style.width = len + 'px';
                            r.style.transform = 'rotate(' + angle + 'deg)';
                            r.style.transformOrigin = '0 0';
                            board.appendChild(r);
                        });
                    }, 50 + duration * (s / steps));
                }
                setTimeout(() => {
                    target.currentHp = target.maxHp;
                    updateUnitHp(target);
                    // 锚点被占则找最近空位(防重叠)
                    var gr = target.galeAnchor.row, gc = target.galeAnchor.col;
                    if (gameState.units.some(uu => uu.id !== target.id && uu.row === gr && uu.col === gc)) {
                        var placed2 = false;
                        for (var rr = 1; rr <= 6 && !placed2; rr++) {
                            for (var dr2 = -rr; dr2 <= rr && !placed2; dr2++) {
                                for (var dc2 = -rr; dc2 <= rr && !placed2; dc2++) {
                                    if (Math.max(Math.abs(dr2), Math.abs(dc2)) !== rr) continue;
                                    var nr2 = gr + dr2, nc2 = gc + dc2;
                                    if (!isValidPosition(nr2, nc2)) continue;
                                    if (gameState.units.some(uu => uu.id !== target.id && uu.row === nr2 && uu.col === nc2)) continue;
                                    if (isBlueBase(nr2, nc2) || isRedBase(nr2, nc2)) continue;
                                    gr = nr2; gc = nc2; placed2 = true;
                                }
                            }
                        }
                    }
                    target.row = gr;
                    target.col = gc;
                    const nc = gameState.board[target.row][target.col];
                    unitEl.style.cssText = '';
                    unitEl.parentNode?.removeChild(unitEl);
                    nc.appendChild(unitEl);
                    target.galeSkillActive = false;
                    target.galeReviving = true;
                    target.moveRange -= 10;
                    const el = nc2.querySelector('.unit') || nc.querySelector('.unit');
                    if (el) el.classList.add('reviving');
                    document.querySelectorAll('.gale-rope').forEach(r => r.remove());
                }, duration + 100);
            }
        } else {
            removeUnit(target);
        }
    }

    // 觉醒大皮卡:击杀敌人回复3生命(可超上限,最多超过6点)
    if (target.currentHp <= 0 && attacker.pekkaHeal && !target.galeSkillActive && !target.galeAnchor) {
        healUnit(attacker, 3, 6, true);
    }

    // 大雪怪:每受1伤召唤冰雪精灵
    if (target.snowMonster && lastDamage > 0) {
        spawnIceSprites(target, lastDamage);
    }

    // 冰冻效果
    if (attacker.freeze && !_zetsuAbsorbed && target.currentHp > 0) {
        if (!isImmuneToFreeze(target)) {
            const wasFrozen = !!target.frozen;
            target.frozen = true;
            freezeWithGbTimer(target, freezeMsByAttacker(attacker));
            updateFrozenVisual(target);
            showCritText(target.row, target.col, '冰冻');
            notifyWinterSquash(target);
            if (!wasFrozen) buffSnowflakes(attacker.team);
        }
        // 厂长被冻召唤木炭
        if (target.percentAttack && (target.charcoalCount||0) < (target.charcoalMax||2)) {
            summonCharcoal(target);
        }
    }

    // 雷电精灵:命中后向目标周围4格内的其他敌人连锁闪电
    if (attacker.lightningSprite && target && !target._removing && target.team !== attacker.team) {
        lightningChainFrom(attacker, target);
    }
    // ==== 雷电精灵连锁函数 ====

    

// 一次性兵种:攻击后自毁
    if (attacker.oneShot) {
        removeUnit(attacker);
    }

    // 电大直线攻击+闪电链(顺序伤害+线特效)
    if (attacker.lineAttack) {
        attacker.electricHit = [];
        attacker._baseHit = false;
        const forward = attacker.team === 'red' ? -1 : 1;
        let lineTargets = [];
        // 正前方3列扫描(只收集,不立即伤害)
        for (let r = attacker.row + forward; attacker.team === 'red' ? r >= 0 : r < 30; r += forward) {
            for (let c = attacker.col - 1; c <= attacker.col + 1; c++) {
                if (!isValidPosition(r, c)) continue;
                const u = gameState.units.find(e => e.row === r && e.col === c && e.team !== attacker.team && !attacker.electricHit.includes(e.id));
                if (u) { lineTargets.push(u); attacker.electricHit.push(u.id); }
                if (!attacker._baseHit && ((attacker.team === 'red' && isBlueBase(r, c)) || (attacker.team === 'blue' && isRedBase(r, c)))) {
                    attacker._baseHit = true;
                    damageBase(attacker.team === 'red', 1);
                    updateBaseHpDisplay();
                }
            }
        }
        // 闪电链无限传播(距离≤4继续传播;每敌最多被锁定2次;被球击中的敌人不再被链锁定)
        let allChainTargets = [];
        const chainR = attacker.chainRange || 4;
        const lockCount = {};
        const queue = [];
        lineTargets.forEach(lt => { lockCount[lt.id] = 2; queue.push({ u: lt, d: 0 }); });
        while (queue.length > 0) {
            const src = queue.shift();
            gameState.units.forEach(e => {
                if (e.team === attacker.team || e.ghost) return;
                const d = Math.max(Math.abs(e.row - src.u.row), Math.abs(e.col - src.u.col));
                if (d <= chainR && d > 0) {
                    const locked = lockCount[e.id] || 0;
                    if (locked >= 2) return;
                    lockCount[e.id] = locked + 1;
                    attacker.electricHit.push(e.id);
                    allChainTargets.push({ from: src.u, to: e, depth: src.d + 1 });
                    queue.push({ u: e, d: src.d + 1 });
                }
            });
        }
        // 技能:10%概率扇形5闪电球
        if (Math.random() < 0.1) {
            const toward = attacker.team === 'red' ? -1 : 1;
            const dirs = [[toward,0],[toward,-1],[toward,1],[toward,-2],[toward,2]];
            const board = document.getElementById('gameBoard');
            dirs.forEach(d => {
                const ball = document.createElement('div');
                ball.className = 'electric-bullet';
                ball.style.left = (attacker.col*23+6) + 'px';
                ball.style.top = (attacker.row*23+6) + 'px';
                ball.style.transition = 'all 0.5s linear';
                let br = attacker.row + d[0], bc = attacker.col + d[1], targetU = null;
                while (isValidPosition(br, bc)) {
                    const eu = gameState.units.find(e => e.row === br && e.col === bc && e.team !== attacker.team);
                    if (eu && !targetU) targetU = eu;
                    br += d[0]; bc += d[1];
                }
                br -= d[0]; bc -= d[1];
                board.appendChild(ball);
                setTimeout(() => { ball.style.left = (bc*23+6)+'px'; ball.style.top = (br*23+6)+'px'; }, 50);
                setTimeout(() => {
                    if (targetU) {
                        targetU.currentHp -= 2;
                        updateUnitHp(targetU);
                        if (targetU.currentHp <= 0) removeUnit(targetU);
                    }
                    ball.remove();
                }, 550);
            });
        }
        // 子弹+闪电链特效(顺序伤害)
        showElectricBullet(attacker, lineTargets, allChainTargets);
    }

    // 溅射伤害
    if (attacker.splashRadius && !_zetsuAbsorbed) {
        applySplashDamage(target, attacker);
    }
    // 觉醒公主:3×3 范围内敌人冰冻1个敌方回合
    if (attacker.princess && !_zetsuAbsorbed) {
        gameState.units.forEach(u => {
            if (u.team === attacker.team || u.ghost || u._removing || u.frozen) return;
            if (Math.max(Math.abs(u.row - target.row), Math.abs(u.col - target.col)) > 1) return;
            if (isImmuneToFreeze(u)) return;
            u.frozen = true;
            freezeWithGbTimer(u);
            updateFrozenVisual(u);
            showCritText(u.row, u.col, '冰冻');
            notifyWinterSquash(u);
        });
    }

    // 凋零:命中附加黑色毒(每回合1伤,不可叠加)
    if (attacker.wither && !_zetsuAbsorbed) {
        applyWitherEffect(target, attacker);
    }

    // 雷电飞龙连锁攻击
    if (attacker.chainAttack && !_zetsuAbsorbed) {
        applyChainAttack(attacker, target);
    }

    // 喷火兵燃烧
    if (attacker.fireAttack && !_zetsuAbsorbed) {
        target.burnTurns = 3;
        target.burnDamage = attacker.burnDamage || 2;
        updateBurnVisual(target);
        showCritText(target.row, target.col, '火焰');
    }

    // 攻击者被反击致死/移除时,清掉残留选中,避免选中已死单位导致操作卡住
    if (gameState.selectedUnit && (gameState.selectedUnit._removing || gameState.selectedUnit.currentHp <= 0 || !gameState.units.includes(gameState.selectedUnit))) {
        gameState.selectedUnit = null;
        clearHighlights();
    }
    // 检查游戏结束
    checkGameOver();
}

// 攻击大本营
function attackBase(isBlueBase) {
    if (!gameState.selectedUnit) return;
    try { if (gameState.selectedUnit.cardId === 'undead_giant') sfxThrottled(gameState.selectedUnit, 'undead_giant_attack', 5000); } catch (e) {}
    // 马斑无双状态攻击大本营每回合限1次(攻击完后只能另找目标攻击)
    if (gameState.selectedUnit.inMusou && gameState.selectedUnit._musouBaseAttacked) return;
    // 巡视者无法咬大本营
    if (gameState.selectedUnit.patroller) return;
    // 被巡视者咬住:只能攻击敌人,不能攻击大本营
    if (gameState.selectedUnit.grabbed) return;
    // 疯狂大炮:每回合可直接攻击一次大本营(不消耗普攻标记)
    if (gameState.selectedUnit.crazyCannon) {
        if (gameState.selectedUnit._ccBaseAttacked) return;
        gameState.selectedUnit._ccBaseAttacked = true;
    }

    const attacker = gameState.selectedUnit;
    // 杨戬:攻击大本营同样每回合一次,额外普攻只能消耗一次
    if (attacker.yangjian) {
        if (gameState.attackedUnits.has(attacker.id) && !attacker._yjBonusAttack) return;
        attacker._yjBonusAttack = false;
        gameState.attackedUnits.add(attacker.id);
    }
    if ((attacker._disabledTurns || 0) > 0) {
        showHeroDeployText(attacker, '失效中', '#888888', 900);
        clearHighlights();
        gameState.selectedUnit = null;
        return;
    }

    // 计算攻击距离(取最近的大本营格子)
    const baseRow = isBlueBase ? 1 : 26;
    const baseCol = 15;
    const dist = Math.abs(attacker.row - baseRow) + Math.abs(attacker.col - baseCol);

    // 决定攻击模式
    let damage;
    if (attacker.meleeAttack && dist <= attacker.meleeRange) {
        damage = attacker.meleeAttack;
    } else {
        damage = attacker.attack;
        if (attacker.rangedCrit && !attacker.rangedCritUsed) {
            damage *= 2;
            attacker.rangedCritUsed = true;
            showCritText(baseRow, baseCol);
        }
        if (unitCritBonus(attacker) === 2) {
            damage *= 2;
            showCritText(isBlueBase ? 1 : 26, 15);
        }
    }

    // 冲锋机制
    if (attacker.chargeDamage && attacker.lastMoveDist >= attacker.chargeMove) {
        damage = attacker.chargeDamage;
    }
    attacker.lastMoveDist = 0;

    // 觉醒皇家巨人:攻击大本营时同样爆发以自身为中心5×5冲击波
    if (attacker.royalGiant) {
        royalGiantShockwave(attacker);
    }

    damageBase(isBlueBase, damage);
    // 护士巨尸:攻击大本营时,己方大本营等量回血
    if (attacker.nurseGiant && damage > 0) {
        if (attacker.team === 'red') gameState.redBaseHp = Math.min(50, gameState.redBaseHp + damage);
        else gameState.blueBaseHp = Math.min(50, gameState.blueBaseHp + damage);
        updateBaseHpDisplay();
        showCritText(attacker.row, attacker.col, '回血+' + damage);
    }
    // 马斑无双:攻击大本营后标记,本回合不能再打大本营
    if (attacker.inMusou) attacker._musouBaseAttacked = true;
    // 一次性兵种:攻击大本营后同样自毁(冰雪精灵等)
    if (attacker.oneShot) {
        removeUnit(attacker);
    }

    // 标记已攻击(多段攻击单位也消耗次数,防止无限打大本营)
    if (attacker.tankSpawn) {
        attacker.demuAttacksUsed = (attacker.demuAttacksUsed || 0) + 1;
        if (attacker.demuAttacksUsed > (attacker.demuBonusAttacks || 0)) gameState.attackedUnits.add(attacker.id);
    } else if (attacker.crazyCannon) {
        // 疯狂大炮:打基地不标记,本回合还可普通攻击一次
    } else if (attacker.blowdart) {
        attacker.blowdartAttacksUsed = (attacker.blowdartAttacksUsed || 0) + 1;
        if (attacker.blowdartAttacksUsed >= 2) gameState.attackedUnits.add(attacker.id);
    } else if (attacker.hashirama) {
        gameState.attackedUnits.add(attacker.id);
    } else if (attacker.char2c) {
        // 夏尔2c:一回合4次攻击(打大本营同样计数,防止无限打基地)
        attacker._char2cAttacks = (attacker._char2cAttacks || 0) + 1;
        if (attacker._char2cAttacks >= 4) gameState.attackedUnits.add(attacker.id);
    } else if (attacker.erin) {
        if (attacker.erinSkillActive) {
            attacker.erinSkillAttacks = (attacker.erinSkillAttacks || 0) - 1;
            if (attacker.erinSkillAttacks <= 0) { attacker.erinSkillActive = false; attacker.attackRange = 5; attacker.moveRange = 6; }
            gameState.attackedUnits.add(attacker.id);
        } else {
            attacker.erinAttacksUsed = (attacker.erinAttacksUsed || 0) + 1;
            if (attacker.erinAttacksUsed >= 2) gameState.attackedUnits.add(attacker.id);
        }
    } else {
        // 疾风紧急回避装置:期间每回合可攻击2次(第一次不标记,可再攻击)
        if (attacker.galeSkillActive) {
            attacker._galeAttacks = (attacker._galeAttacks || 0) + 1;
            if (attacker._galeAttacks < 2) {
                // 第一次:不标记
            } else {
                gameState.attackedUnits.add(attacker.id);
            }
        } else {
            gameState.attackedUnits.add(attacker.id);
        }
    }

    // 检查游戏结束
    checkGameOver();
}

// 检查游戏结束
function checkGameOver() {
    if (gameState.redBaseHp <= 0) {
        gameState.gameOver = true;
        gameState.winner = 'blue';
        showGameOver();
    } else if (gameState.blueBaseHp <= 0) {
        gameState.gameOver = true;
        gameState.winner = 'red';
        showGameOver();
    }
}

// 显示游戏结束
function showGameOver() {
    stopTimer();
    winnerText.textContent = gameState.winner === 'red' ? '红方获胜!' : '蓝方获胜!';
    gameOverModal.classList.remove('hidden');
}

// 毁灭菇:以自身为中心 9×9 爆炸(紫色蘑菇云),7伤,自身死亡并留下持续4回合的弹坑
function doomShroomExplode(unit) {
    // 联机:毁灭菇爆炸动画同步
    sendSkillFx('doom', unit);

    if (unit._doomExploded) return;
    unit._doomExploded = true;
    showDoomMushroom(unit);
    // 9×9 范围伤害(仅敌方,7伤减护甲)
    gameState.units.slice().forEach(u => {
        if (u.team === unit.team || u.ghost || u._removing) return;
        if (Math.max(Math.abs(u.row - unit.row), Math.abs(u.col - unit.col)) <= 4) {
            const dmg = Math.max(0, 7 - Math.max(0, (u.armor || 0) - (unit.armorPen || 0)));
            u.currentHp -= dmg;
            updateUnitHp(u);
            showCritText(u.row, u.col, '爆炸');
            if (u.currentHp <= 0) removeUnit(u);
        }
    });
    // 留下弹坑(自身位置,持续4回合)
    gameState.craters.push({ row: unit.row, col: unit.col, turns: 4 });
    renderCraters();
    // 自身死亡(_doomExploded 已标记,防递归)
    removeUnit(unit);
    // 联机实时同步:技能释放后立即同步(对面实时可见)
    syncOnlineNow();
}

// 紫色蘑菇云特效(9×9)
// 紫色蘑菇云特效(9×9,原始单团效果)
function showDoomMushroom(unit) {
    const board = document.getElementById("gameBoard");
    if (!board) return;
    const cloud = document.createElement("div");
    cloud.className = "doom-mushroom";
    cloud.style.position = "absolute";
    const span = 9;
    const w = span * cellW, h = span * cellH;
    cloud.style.left = ((unit.col - Math.floor(span / 2)) * cellW) + "px";
    cloud.style.top = ((unit.row - Math.floor(span / 2)) * cellH) + "px";
    cloud.style.width = w + "px";
    cloud.style.height = h + "px";
    board.appendChild(cloud);
    setTimeout(() => { if (cloud.parentNode) cloud.parentNode.removeChild(cloud); }, 1600);
}

// 弹坑渲染(深色坑洞)
function renderCraters() {
    document.querySelectorAll('.crater-cell').forEach(el => el.classList.remove('crater-cell'));
    (gameState.craters || []).forEach(c => {
        if (isValidPosition(c.row, c.col)) gameState.board[c.row][c.col].classList.add('crater-cell');
    });
}

// 被巡视者咬住的视觉:敌人图标右下角小黑点(独立元素,不干扰图标文字)
function updateGrabVisual(unit) {
    const el = gameState.board[unit.row][unit.col].querySelector('.unit');
    if (!el) return;
    let dot = el.querySelector('.grab-dot');
    if (unit.grabbed) {
        if (!dot) {
            dot = document.createElement('div');
            dot.className = 'grab-dot';
            el.appendChild(dot);
        }
    } else if (dot) {
        dot.remove();
    }
}

// 渔夫拉钩模式:11格内敌人标红(非建筑非飞行)
function enterFisherTargetMode(fisher) {
    clearHighlights();
    gameState.units.forEach(u => {
        if (u.team === fisher.team || u.ghost || u._removing) return;
        if (u.building || u.flying) return; // 不能拉建筑/飞行
        const d = Math.max(Math.abs(u.row - fisher.row), Math.abs(u.col - fisher.col));
        if (d <= 11) gameState.board[u.row][u.col].classList.add('tank-target');
    });
}

// 渔夫拉钩:把敌人拉到渔夫前方一格(使用后仍可普通攻击一次)
function fishermanHook(fisher, target) {
    fisher._fisherTargeting = false;
    clearHighlights();
    gameState.selectedUnit = null;
    const board = document.getElementById('gameBoard');
    const dir = fisher.team === 'red' ? -1 : 1;
    const fromR = target.row, fromC = target.col;
    const fx = fisher.col * cellW + cellW / 2, fy = fisher.row * cellH + cellH / 2;
    const el = gameState.board[fromR][fromC].querySelector('.unit');
    // 落点:渔夫前方一格,被占则找渔夫周围最近空位
    let landR = fisher.row + dir, landC = fisher.col;
    if (gameState.units.some(u => u.id !== target.id && u.row === landR && u.col === landC) || !isValidPosition(landR, landC)) {
        let found = false;
        for (let rr = 1; rr <= 4 && !found; rr++) {
            for (let dr2 = -rr; dr2 <= rr && !found; dr2++) {
                for (let dc2 = -rr; dc2 <= rr && !found; dc2++) {
                    if (Math.max(Math.abs(dr2), Math.abs(dc2)) !== rr) continue;
                    const lr = fisher.row + dr2, lc = fisher.col + dc2;
                    if (!isValidPosition(lr, lc)) continue;
                    if (gameState.units.some(u => u.id !== target.id && u.row === lr && u.col === lc)) continue;
                    if (isBlueBase(lr, lc) || isRedBase(lr, lc)) continue;
                    landR = lr; landC = lc; found = true;
                }
            }
        }
    }
    // 船锚钩子飞向目标 + 黑绳
    const hook = document.createElement('div');
    hook.className = 'fisher-hook';
    hook.textContent = '⚓';
    hook.style.position = 'absolute';
    hook.style.fontSize = '14px';
    hook.style.zIndex = '45';
    hook.style.pointerEvents = 'none';
    board.appendChild(hook);
    const tx0 = fromC * cellW + cellW / 2, ty0 = fromR * cellH + cellH / 2;
    const steps = 15;
    for (let s = 1; s <= steps; s++) {
        setTimeout(() => {
            const t = s / steps;
            const hx = fx + (tx0 - fx) * t;
            const hy = fy + (ty0 - fy) * t;
            hook.style.left = (hx - 7) + 'px';
            hook.style.top = (hy - 7) + 'px';
            drawFisherRope(fx, fy, hx, hy);
        }, s * 30);
    }
    // 钩子命中后:目标被绳子拉回
    setTimeout(() => {
        if (hook.parentNode) hook.parentNode.removeChild(hook);
        if (!el) {
            target.row = landR;
            target.col = landC;
            renderUnit(target);
            document.querySelectorAll('.fisher-rope').forEach(r => r.remove());
            return;
        }
        const cell = gameState.board[fromR][fromC];
        cell.removeChild(el);
        el.style.position = 'absolute';
        el.style.transform = 'none';
        el.style.left = (fromC * cellW + cellW / 2 - 10) + 'px';
        el.style.top = (fromR * cellH + cellH / 2 - 10) + 'px';
        el.style.transition = 'left 0.45s ease-in, top 0.45s ease-in';
        el.style.zIndex = '40';
        el.style.pointerEvents = 'none';
        board.appendChild(el);
        const lx = landC * cellW + cellW / 2, ly = landR * cellH + cellH / 2;
        const steps2 = 15;
        for (let s = 1; s <= steps2; s++) {
            setTimeout(() => {
                const t = s / steps2;
                const mx = tx0 + (lx - tx0) * t;
                const my = ty0 + (ly - ty0) * t;
                drawFisherRope(fx, fy, mx, my);
            }, s * 30);
        }
        requestAnimationFrame(() => {
            el.style.left = (lx - 10) + 'px';
            el.style.top = (ly - 10) + 'px';
        });
        setTimeout(() => {
            target.row = landR;
            target.col = landC;
            el.style.cssText = '';
            if (el.parentNode) el.parentNode.removeChild(el);
            gameState.board[landR][landC].appendChild(el);
            renderUnit(target);
            document.querySelectorAll('.fisher-rope').forEach(r => r.remove());
        }, 480);
    }, 480);
    // 技能不消耗攻击次数:之后仍可普通攻击一次
}

// 尤格萨隆局内费用:每释放一个法术牌减1(下限0)
function getYoggCost() {
    return Math.max(0, 18 - (gameState.spellsCastThisGame || 0));
}

// 法术卡施放:分发到具体法术
// 火球法术特效(纯视觉,联机重放用——原版:火球从天而降+5×5冲击波)
function showFireballVisual(row, col, r) {
    const board = document.getElementById('gameBoard');
    if (!board) return;
    const fb = document.createElement('div');
    fb.className = 'fireball-drop';
    fb.style.position = 'absolute';
    const cx = col * cellW + cellW / 2 - 22;
    const cy = row * cellH + cellH / 2 - 22;
    fb.style.left = cx + 'px';
    fb.style.top = (cy - 300) + 'px';
    fb.style.transition = 'none';
    board.appendChild(fb);
    // 先渲染起点,再启动下落过渡(否则会被合并成瞬移)
    void fb.offsetWidth;
    fb.style.transition = 'top 0.42s cubic-bezier(0.4, 0, 1, 1)';
    requestAnimationFrame(() => { requestAnimationFrame(() => { fb.style.top = cy + 'px'; }); });
    setTimeout(() => {
        if (fb.parentNode) fb.parentNode.removeChild(fb);
        for (let dr = -r; dr <= r; dr++) {
            for (let dc = -r; dc <= r; dc++) {
                const nr = row + dr, nc = col + dc;
                if (!isValidPosition(nr, nc)) continue;
                const wave = document.createElement('div');
                wave.className = 'fireball-blast';
                wave.style.position = 'absolute';
                wave.style.left = (nc * cellW) + 'px';
                wave.style.top = (nr * cellH) + 'px';
                board.appendChild(wave);
                setTimeout(() => { if (wave.parentNode) wave.parentNode.removeChild(wave); }, 400);
            }
        }
    }, 400);
}

function castSpell(card, row, col) {
    rotateHandAfterUse(card.id);
    gameState.spellsCastThisGame = (gameState.spellsCastThisGame || 0) + 1;
    gameState._fateWheelProgress = (gameState._fateWheelProgress || 0) + 1; // 命运之轮进度(转轮后重置)
    // 后手能量卡:蓝方+1能量(本回合),整局一次用完消失(不造成任何伤害/特效)
if (card.blueEnergyCard) {
if (gameState.currentTurn === 'blue') {
gameState.blueEnergy = Math.min(gameState.blueEnergy + 1, gameState.blueMaxEnergy || gameState.maxEnergy);
updateEnergyDisplay();
// 联机:+1能量显示在蓝方大本营,并实时同步能量条
showHeroDeployText({ row: 1, col: 12, team: 'blue' }, '+1能量', '#3498db', 1000);
if (gameState.onlineMode && typeof syncOnlineNow === 'function') syncOnlineNow();
}
gameState.battleDeck = gameState.battleDeck.filter(c => c.id !== 'blue_energy_card');
clearHighlights();
gameState.selectedUnit = null;
return;
}
if (card.hurricane) { castHurricane(card, row, col); return; }
if (card.rage) { castRageSpell(card, row, col); return; }
    if (card.log) { castLogSpell(card, row, col); return; }
    if (card.leftover) {
        // 剩饭:点击的格子上有友军则直接加成(友方增益可生效)
        const tU = gameState.units.find(u => u.row === row && u.col === col);
        if (tU && tU.team === gameState.currentTurn && !tU._removing) applyLeftover(tU);
        clearHighlights();
        gameState.selectedUnit = null;
        return;
    }
    if (card.stoneWall) {
        // 石墙守护:点击的格子上有友军则直接保护(友方增益可生效)
        const tU = gameState.units.find(u => u.row === row && u.col === col);
        if (tU && tU.team === gameState.currentTurn && !tU._removing) applyStoneWall(tU);
        clearHighlights();
        gameState.selectedUnit = null;
        return;
    }
    if (card.magicShield) {
        // 魔法护盾:点击的格子上有友军则施加护盾
        const tU = gameState.units.find(u => u.row === row && u.col === col);
        if (tU && tU.team === gameState.currentTurn && !tU._removing) applyMagicShield(tU);
        clearHighlights();
        gameState.selectedUnit = null;
        return;
    }
    if (card.shieldSpell) {
        // 护盾:点击的格子上有友军则添加4点护盾
        const tU = gameState.units.find(u => u.row === row && u.col === col);
        if (tU && tU.team === gameState.currentTurn && !tU._removing) applyShieldSpell(tU);
        clearHighlights();
        gameState.selectedUnit = null;
        return;
    }
    if (card.edo) {
        const tU = gameState.units.find(u => u.row === row && u.col === col);
        if (tU && tU.team === gameState.currentTurn && !tU._removing) applyEdoMark(tU);
        clearHighlights();
        gameState.selectedUnit = null;
        return;
    }
    if (card.wine) {
        const tU = gameState.units.find(u => u.row === row && u.col === col);
        if (tU && tU.team === gameState.currentTurn && !tU._removing) applyWineBuff(tU);
        clearHighlights();
        gameState.selectedUnit = null;
        return;
    }
    if (card.jadeBreak) {
        const tU = gameState.units.find(u => u.row === row && u.col === col);
        if (tU && tU.team === gameState.currentTurn && !tU._removing) applyJadeBreak(tU);
        clearHighlights();
        gameState.selectedUnit = null;
        return;
    }
    if (card.heal) { castHealSpell(card, row, col); return; }
    if (card.evilMoon) { castEvilMoon(card, row, col); return; }
    if (card.missileLaunch) {
        // 单击:格子上的敌人若攻击力≥5 直接消灭;否则进入选敌模式
        const tU = gameState.units.find(u => u.row === row && u.col === col);
        if (tU && tU.team !== gameState.currentTurn && !tU.ghost && (tU.attack || 0) >= (card.minAtk || 5) && hasBasicAttack(tU)) {
            missileKill(tU);
            return;
        }
        enterMissileTargetMode(card);
        return;
    }
    if (card.rollingStone) {
        // 单击:格子上的敌人若攻击力≤2 直接消灭;否则进入选敌模式
        const tU = gameState.units.find(u => u.row === row && u.col === col);
        if (tU && tU.team !== gameState.currentTurn && !tU.ghost && (tU.attack || 0) <= (card.maxAtk || 2) && hasBasicAttack(tU)) {
            rollingStoneKill(tU);
            return;
        }
        enterRollingStoneTargetMode(card);
        return;
    }
    if (card.viralSpread) { castViralSpread(card); return; }
    if (card.milk) {
        // 牛奶：点击的格子上有友军则清除负面效果
        const tU = gameState.units.find(u => u.row === row && u.col === col);
        if (tU && tU.team === gameState.currentTurn && !tU._removing) applyMilk(tU);
        clearHighlights();
        gameState.selectedUnit = null;
        return;
    }
    if (card.bigLightning) { castBigLightning(card, row, col); return; }
    // 兜底:能量卡绝不能被当火球(即使前面分支漏判)
    if (card.blueEnergyCard) { gameState.battleDeck = gameState.battleDeck.filter(c => c.id !== 'blue_energy_card'); clearHighlights(); gameState.selectedUnit = null; return; }
    // 兜底安全检查:只有大火球走火球逻辑,其它未识别法术不再误放火球
    if (card.id !== 'fireball') { clearHighlights(); gameState.selectedUnit = null; return; }
    // 火球法术
    const r = card.spellRadius || 1;
    // 联机:火球法术特效同步
    sendSkillFx('spellFireball', null, row, col);
    const board = document.getElementById('gameBoard');
    // 火球从天而降
    const fb = document.createElement('div');
    fb.className = 'fireball-drop';
    fb.style.position = 'absolute';
    const cx = col * cellW + cellW / 2 - 22;
    const cy = row * cellH + cellH / 2 - 22;
    fb.style.left = cx + 'px';
    fb.style.top = (cy - 300) + 'px';
    fb.style.transition = 'none';
    board.appendChild(fb);
    void fb.offsetWidth;
    fb.style.transition = 'top 0.42s cubic-bezier(0.4, 0, 1, 1)';
    requestAnimationFrame(() => {
        requestAnimationFrame(() => { fb.style.top = cy + 'px'; });
    });
    // 命中:5×5 冲击波 + 伤害
    setTimeout(() => {
        if (fb.parentNode) fb.parentNode.removeChild(fb);
        for (let dr = -r; dr <= r; dr++) {
            for (let dc = -r; dc <= r; dc++) {
                const nr = row + dr, nc = col + dc;
                if (!isValidPosition(nr, nc)) continue;
                const wave = document.createElement('div');
                wave.className = 'fireball-blast';
                wave.style.position = 'absolute';
                wave.style.left = (nc * cellW) + 'px';
                wave.style.top = (nr * cellH) + 'px';
                board.appendChild(wave);
                setTimeout(() => { if (wave.parentNode) wave.parentNode.removeChild(wave); }, 600);
            }
        }
        // 5×5 内敌方单位(card.team 由 currentTurn 决定)
        const team = gameState.currentTurn;
        gameState.units.slice().forEach(u => {
            if (u.team === team || u.ghost || u._removing || u._magicShield) return; // 魔法护盾免疫法术
            if (Math.max(Math.abs(u.row - row), Math.abs(u.col - col)) <= r) {
                let dmg = Math.max(0, (card.spellDamage || 4) - Math.max(0, (u.armor || 0)));
                if (dmg > 0 && tryUnitDodge(u)) dmg = 0;
                u.currentHp -= dmg;
                updateUnitHp(u);
                showCritText(u.row, u.col, '火球');
                // 大雪怪:受击召唤冰雪精灵
                if (u.snowMonster && dmg > 0) spawnIceSprites(u, dmg);
                if (u.currentHp <= 0) removeUnit(u);
            }
        });
        // 大本营固定2伤(整个基地只扣一次)
        let baseHit = false;
        for (let dr = -r; dr <= r && !baseHit; dr++) {
            for (let dc = -r; dc <= r; dc++) {
                const nr = row + dr, nc = col + dc;
                if (gameState.currentTurn === 'red' && isBlueBase(nr, nc)) {
                    damageBase(true, card.baseDamage || 2);
                    baseHit = true;
                    break;
                }
                if (gameState.currentTurn === 'blue' && isRedBase(nr, nc)) {
                    damageBase(false, card.baseDamage || 2);
                    baseHit = true;
                    break;
                }
            }
        }
        updateBaseHpDisplay();
        checkGameOver();
        // 联机实时同步:火球伤害/死亡结算后立即同步(对方不用等回合结束)
        syncOnlineNow();
    }, 420);
    // 联机实时同步:法术施放后同步
    syncOnlineNow();
}

// 狂暴法术:5×5 范围内友军攻击+2(技能每段+2)、下次移动+2,持续一个回合(特效同步持续)
// 狂暴法术动画(纯视觉,联机重放用——原版:5×5橙色buff光效)
function showRageVisual(row, col) {
    const board = document.getElementById('gameBoard');
    if (!board) return;
    const r = 2;
    for (let dr = -r; dr <= r; dr++) {
        for (let dc = -r; dc <= r; dc++) {
            const nr = row + dr, nc = col + dc;
            if (!isValidPosition(nr, nc)) continue;
            const fx = document.createElement('div');
            fx.className = 'rage-buff';
            fx.style.position = 'absolute';
            fx.style.left = (nc * cellW) + 'px';
            fx.style.top = (nr * cellH) + 'px';
            board.appendChild(fx);
            setTimeout(() => { if (fx.parentNode) fx.parentNode.removeChild(fx); }, 2500);
        }
    }
}

function castRageSpell(card, row, col) {
    // 联机:狂暴法术特效同步
    sendSkillFx('spellRage', null, row, col);

    const r = card.rageRadius || 2;
    const board = document.getElementById('gameBoard');
    const team = gameState.currentTurn;
    // 紫红色 5×5 冲击波(瞬间爆发)
    for (let dr = -r; dr <= r; dr++) {
        for (let dc = -r; dc <= r; dc++) {
            const nr = row + dr, nc = col + dc;
            if (!isValidPosition(nr, nc)) continue;
            const fx = document.createElement('div');
            fx.className = 'rage-buff';
            fx.style.position = 'absolute';
            fx.style.left = (nc * cellW) + 'px';
            fx.style.top = (nr * cellH) + 'px';
            board.appendChild(fx);
            setTimeout(() => { if (fx.parentNode) fx.parentNode.removeChild(fx); }, 1200);
        }
    }
    // 持续一回合的范围光环 + 友军加成(多瓶各自保留,回合结束统一清除)
    gameState.rageZones.push({ row: row, col: col, team: team });
    renderRageZones();
    gameState.units.forEach(u => {
        if (u.team !== team || u._removing) return; // 友方增益可生效(魔法护盾只免疫敌方法术)
        if (Math.max(Math.abs(u.row - row), Math.abs(u.col - col)) <= r) {
            u._rageAttack = card.rageAttack || 2;
            u._rageMove = card.rageMove || 2;
            const el = gameState.board[u.row][u.col].querySelector('.unit');
            if (el) el.classList.add('raging');
        }
    });
    clearHighlights();
    gameState.selectedUnit = null;
    // 联机实时同步:法术效果立即同步
    syncOnlineNow();
}

// 狂暴持续光环渲染(5×5 紫红色,持续到己方回合结束)
function renderRageZones() {
    document.querySelectorAll('.rage-zone').forEach(el => el.classList.remove('rage-zone'));
    gameState.rageZones.forEach(z => {
        const r = 2;
        for (let dr = -r; dr <= r; dr++) {
            for (let dc = -r; dc <= r; dc++) {
                const nr = z.row + dr, nc = z.col + dc;
                if (isValidPosition(nr, nc)) gameState.board[nr][nc].classList.add('rage-zone');
            }
        }
    });
}

// 复仇滚木:选中格为中间,向前滚动11格(竖向3×11),逐格命中敌人2伤穿甲1+击退1格,基地固定1伤
// 滚木法术动画(纯视觉,联机重放用——原版:棕色滚木滚动穿过)
function showLogVisual(row, col, dir) {
    const board = document.getElementById('gameBoard');
    if (!board) return;
    const log = document.createElement('div');
    log.className = 'log-spell';
    log.style.position = 'absolute';
    log.style.left = ((col - 1) * cellW) + 'px';
    log.style.top = (row * cellH + (cellH - 10) / 2) + 'px';
    log.style.width = (3 * cellW) + 'px';
    log.style.height = '10px';
    board.appendChild(log);
    const dist = 11;
    let r = row;
    const step = () => {
        r += dir;
        log.style.top = (r * cellH + (cellH - 10) / 2) + 'px';
        if ((dir === -1 && r >= row - dist + 1) || (dir === 1 && r <= row + dist - 1)) {
            setTimeout(step, 120);
        } else {
            if (log.parentNode) log.parentNode.removeChild(log);
        }
    };
    setTimeout(step, 50);
}

function castLogSpell(card, row, col) {
    // 联机:滚木法术特效同步
    sendSkillFx('spellLog', null, row, col);

    const team = gameState.currentTurn;
    const dir = team === 'red' ? -1 : 1;
    const dist = card.logRange || 11;
    const board = document.getElementById('gameBoard');
    // 滚木特效:棕色木头 + 银色尖刺小点,横向3格
    const log = document.createElement('div');
    log.className = 'log-spell';
    log.style.position = 'absolute';
    log.style.left = ((col - 1) * cellW) + 'px';
    log.style.top = (row * cellH + (cellH - 10) / 2) + 'px';
    log.style.width = (3 * cellW) + 'px';
    log.style.height = '10px';
    board.appendChild(log);
    const hitSet = new Set();
    let baseHit = false;
    let r = row;
    const step = () => {
        for (let dc = -1; dc <= 1; dc++) {
            const nc = col + dc;
            if (!isValidPosition(r, nc)) continue;
            // 大本营固定1伤(总一次)
            if (!baseHit && team === 'red' && isBlueBase(r, nc)) { damageBase(true, card.baseDamage || 1); baseHit = true; updateBaseHpDisplay(); }
            if (!baseHit && team === 'blue' && isRedBase(r, nc)) { damageBase(false, card.baseDamage || 1); baseHit = true; updateBaseHpDisplay(); }
            // 敌人:2伤穿甲1 + 向后击退1格(不重复受伤)
            const u = gameState.units.find(x => x.row === r && x.col === nc);
            if (u && u.team !== team && !u.ghost && !u._removing && !u.flying && !u._magicShield && !hitSet.has(u.id)) { // 魔法护盾免疫法术
                hitSet.add(u.id);
                let dmg = Math.max(0, (card.logDamage || 2) - Math.max(0, (u.armor || 0) - (card.logPen || 0)));
                // 骷髅大哥护盾:抵挡滚木伤害(护盾破碎)
                if (dmg > 0 && u.skullBoss && u.skullShield) {
                    u.skullShield = false;
                    updateSkullShieldVisual(u);
                    showHeroDeployText(u, '护盾抵挡', '#b39ddb', 1000);
                    dmg = 0;
                }
                // 解斑须佐:无敌
                if (u.madaraSolve && u._susanooActive) dmg = 0;
                if (dmg > 0) {
                    u.currentHp -= dmg;
                    updateUnitHp(u);
                }
                showCritText(u.row, u.col, '滚木');
                if (u.currentHp <= 0) { removeUnit(u); }
                else {
                    logPushChain(u, dir); // 沿滚木滚动方向连锁击退1格(扎堆也全推)
                }
            }
        }
        r += dir;
        log.style.top = (r * cellH + (cellH - 10) / 2) + 'px';
        if ((dir === -1 && r >= row - dist + 1) || (dir === 1 && r <= row + dist - 1)) {
            setTimeout(step, 120);
        } else {
            if (log.parentNode) log.parentNode.removeChild(log);
        }
    };
    setTimeout(step, 50);
    clearHighlights();
    gameState.selectedUnit = null;
    // 联机实时同步:法术效果立即同步
    syncOnlineNow();
}

// 石墙守护:进入选友军模式
function enterStoneWallTargetMode(card) {
    gameState._stoneWallTargeting = true;
    gameState._stoneWallCard = card;
    clearHighlights();
    gameState.units.forEach(u => {
        if (u.team !== gameState.currentTurn || u._removing) return;
        gameState.board[u.row][u.col].classList.add('tank-target');
    });
    gameState.selectedUnit = null;
}

// 石墙守护:下一个敌方回合无敌(记录血量基准,任何伤害都被恢复;冰冻等效果仍正常)
function applyStoneWall(unit) {
    // 联机:石墙特效同步
    sendSkillFx('spellStoneWall', unit);

    unit._stoneWallHpBase = unit.currentHp;
    unit._stoneWallProtect = 1;
    const el = gameState.board[unit.row][unit.col].querySelector('.unit');
    if (el) el.classList.add('stone-bubble');
    showHeroDeployText(unit, '石墙守护', '#8b5a2b', 1200);
}

// 牛奶：立即清除队友所有负面效果（毒/燃烧/冰冻/树缠等）
function applyMilk(unit) {
    if (unit.witherTurns) { unit.witherTurns = 0; updateWitherVisual(unit); }
    if (unit.poisonTurns) { unit.poisonTurns = 0; updateWitherVisual(unit); }
    if (unit.burnTurns) { unit.burnTurns = 0; updateBurnVisual(unit); }
    if (unit.frozen) { unit.frozen = false; updateFrozenVisual(unit); }
    if (unit.stunned || unit.treeBound) {
        unit.stunned = false;
        unit.treeBound = false;
        unit.treeBoundTurns = 0;
        const el = gameState.board[unit.row][unit.col].querySelector('.unit');
        if (el) el.classList.remove('bound-glow');
    }
    showHeroDeployText(unit, '负面清除', '#95a5a6', 1200);
}

// 技能输出型单位判定:以技能为输出手段的单位被攻击时不反击(佩恩/解斑/超骑/柱间/艾琳/镜/铠/疾风/马斑/电飞龙/导演/吕布等)
function isSkillOutputUnit(u) {
    return !!(u.painTendo || u.shinraRange || u.madaraSolve || u.superKnight || u.hashirama || u.erin || u.mirror ||
        u.kaiShurikenRange || u.aoeAttack || u.madaraMaxEnergy ||
        u.yogg || u.yoggSaron || u.yoggFate || u.lvbu);
}

// 是否有普通攻击能力(攻击力或近战攻击力>0)——导弹/滚石只排除无普攻单位
function hasBasicAttack(u) {
    // 柱间(植物人)靠技能输出,虽攻击力数值存在但无实际普攻,导弹/滚石不可选
    if (u.hashirama) return false;
    return !!((u.attack || 0) > 0 || (u.meleeAttack || 0) > 0);
}

// 通用反击:敌方单位被普通攻击命中后,若攻击者在敌方攻击范围内则反击一次
// 规则:被攻击方为技能输出型/阴兵不反击;敌方一回合最多反击同一攻击者1次;即使致命伤害也先反击再死亡
function triggerCounter(attacker, target) {
    if (!target) return;
    // 金铲铲模式:实时对战,普通单位不还手;技能型被动(电大点球/雷龙闪电链)保留
    if (gameState.gbMode && !target.lineAttack && !target.chainAttack) return;
    // 冰冻/树缠/击倒/睡眠/黑棒状态无法反击
    if (target.frozen || target.treeBound || target._knockedDown || target.stunned || target._asleep || target._blackRod) return;
    // 自动攻击只做普通攻击,不触发反击/技能型反应
    if (Date.now() < (gameState._autoAttackUntil || 0)) return;
    if (gameState.mirror && gameState.mirror.active) return;
    if (target._removing) return;
    if (attacker._removing || attacker.currentHp <= 0) return;
    if (target.ghost || isSkillOutputUnit(target)) return;
    // 只能攻击建筑的单位:不反击非建筑
    if (target.buildingOnly && !attacker.building) return;
    // 陆地单位无法反击空中单位(反击者不对空则打不到飞行)
    if (attacker.flying && !target.flying && !canHitAirUnit(target)) return;
    // 野猪骑士:只能攻击建筑,所以只反击建筑的攻击(普通兵种攻击无法反击)
    if (target.hogRider && !attacker.building) return;
    // 戈仑石人:只能攻击建筑,所以只反击建筑的攻击
    if ((target.golem || target.golemMini) && !attacker.building) return;
    // 觉醒皇家巨人:只能攻击建筑,所以只反击建筑的攻击(普通兵种攻击无法反击)
    if (target.royalGiant && !attacker.building) return;
    // 气球兵:只能攻击建筑,所以只反击建筑的攻击(普通兵种攻击无法反击)
    if (target.balloon && !attacker.building) return;
    // 天鹰火炮:未开启时不能攻击,也不反击
    if (target.eagleArtillery && !target._eagleActive) return;
    if (!target.attackRange) return;
    const d = Math.abs(target.row - attacker.row) + Math.abs(target.col - attacker.col);
    if (d > target.attackRange) return;
    if (!gameState._counteredThisTurn) gameState._counteredThisTurn = {};
    const key = target.id + '|' + attacker.id;
    if (gameState._counteredThisTurn[key]) return;
    gameState._counteredThisTurn[key] = true;
    // 敌方反击:普通攻击一次(纯伤害结算,不递归触发反击、不消耗攻击次数)
    // 厂长/木炭等百分比攻击单位:反击造成敌人最大血量50%伤害(真伤无视护甲)
    const dmg = target.percentAttack ? Math.ceil((attacker.maxHp || 1) * target.percentAttack) : rollCrit(target, target.attack || 1);
    const doCounterDamage = (skipBulletFx) => {
        if (attacker._removing || attacker.currentHp <= 0) return;
        // 远程反击:先发射子弹特效,再结算伤害
        if (!skipBulletFx && !window._fxSyncing) {
            const _cDist = Math.max(Math.abs(target.row - attacker.row), Math.abs(target.col - attacker.col));
            const _cMelee = !!target.meleeAttack && _cDist <= (target.meleeRange || 1) && !attacker.flying;
            if (!_cMelee && (bulletStyleFor(target) || target.erin)) {
                fireOwnAttackFx(target, attacker);
                setTimeout(() => doCounterDamage(true), 170);
                return;
            }
            // 金铲铲:只会近战的单位(骑兵等)反击也用撞击
            if (typeof gbIsContactUnit === 'function' && gbIsContactUnit(target)) {
                try { gbMeleeLungeFx(target, attacker); } catch (e) {}
            }
        }
        // 反击继承普攻特性(燃烧/凋零毒/吹箭毒/溅射)
        applyOnHitEffects(target, attacker);
        // 一次性单位(冰雪精灵等):反击后自毁
        if (target.oneShot && !target._removing) { setTimeout(() => { if (!target._removing) removeUnit(target); }, 120); }
        let real = target.percentAttack ? dmg : Math.max(0, (dmg + (target._wineBonus || 0)) - Math.max(0, (attacker.armor || 0) - (target.armorPen || 0)));
        if (target._wineBonus) consumeWineBuff(target);
        if (attacker._shieldHp > 0 && real > 0) {
            const absorbed = Math.min(attacker._shieldHp, real);
            attacker._shieldHp -= absorbed;
            real -= absorbed;
            const sel = gameState.board[attacker.row][attacker.col].querySelector('.unit');
            if (sel && attacker._shieldHp <= 0) sel.classList.remove('guard-shield');
        }
        if (real > 0) {
            attacker.currentHp -= real;
            updateUnitHp(attacker);
            showCritText(attacker.row, attacker.col, '反击');
            if (attacker.currentHp <= 0) {
                // 反击击杀:觉醒大皮卡也能回血(可超上限,最多超过6点)
                if (target.pekkaHeal) {
                    healUnit(target, 3, 6, true);
                }
                removeUnit(attacker);
            }
        }
    };
    if (target.lineAttack) {
        // 电大反击特效:点球子弹飞向攻击者 + 闪电链连线,击中时结算伤害
        const board = document.getElementById('gameBoard');
        const cs = cellW;
        const bullet = document.createElement('div');
        bullet.className = 'electric-bullet';
        bullet.style.position = 'absolute';
        bullet.style.left = (target.col * cs + 6) + 'px';
        bullet.style.top = (target.row * cs + 6) + 'px';
        board.appendChild(bullet);
        setTimeout(() => {
            bullet.style.transition = 'all 0.5s linear';
            bullet.style.left = (attacker.col * cs + 6) + 'px';
            bullet.style.top = (attacker.row * cs + 6) + 'px';
        }, 50);
        setTimeout(() => { if (bullet.parentNode) bullet.parentNode.removeChild(bullet); }, 700);
        // 闪电链:电大→攻击者 连线电击
        const x1 = target.col * cs + cs / 2, y1 = target.row * cs + cs / 2;
        const x2 = attacker.col * cs + cs / 2, y2 = attacker.row * cs + cs / 2;
        const ldx = x2 - x1, ldy = y2 - y1;
        const llen = Math.sqrt(ldx * ldx + ldy * ldy);
        const langle = Math.atan2(ldy, ldx) * 180 / Math.PI;
        const line = document.createElement('div');
        line.className = 'lightning-line';
        line.style.position = 'absolute';
        line.style.left = x1 + 'px';
        line.style.top = y1 + 'px';
        line.style.width = llen + 'px';
        line.style.transform = 'rotate(' + langle + 'deg)';
        line.style.transformOrigin = '0 0';
        board.appendChild(line);
        setTimeout(() => line.remove(), 700);
        setTimeout(doCounterDamage, 480);
    } else if (target.chainAttack) {
        // 雷龙反击特效:闪电链连线(雷龙→攻击者) + 链式波及攻击者周围敌人
        const board = document.getElementById('gameBoard');
        const cs = cellW;
        const x1 = target.col * cs + cs / 2, y1 = target.row * cs + cs / 2;
        const x2 = attacker.col * cs + cs / 2, y2 = attacker.row * cs + cs / 2;
        const ldx = x2 - x1, ldy = y2 - y1;
        const llen = Math.sqrt(ldx * ldx + ldy * ldy);
        const langle = Math.atan2(ldy, ldx) * 180 / Math.PI;
        const line = document.createElement('div');
        line.className = 'lightning-line';
        line.style.position = 'absolute';
        line.style.left = x1 + 'px';
        line.style.top = y1 + 'px';
        line.style.width = llen + 'px';
        line.style.transform = 'rotate(' + langle + 'deg)';
        line.style.transformOrigin = '0 0';
        board.appendChild(line);
        setTimeout(() => line.remove(), 700);
        // 链式波及:攻击者周围敌人受链伤害
        const chainDmg = target.chainDamage || target.attack || 2;
        const chainR = target.chainDist || 3;
        gameState.units.forEach(e => {
            if (e.id === attacker.id || e.team === target.team || e.ghost || e._removing) return;
            const d = Math.max(Math.abs(e.row - attacker.row), Math.abs(e.col - attacker.col));
            if (d <= chainR) {
                setTimeout(() => {
                    if (e._removing) return;
                    e.currentHp -= Math.max(0, chainDmg - Math.max(0, (e.armor || 0) - (target.armorPen || 0)));
                    updateUnitHp(e);
                    if (e.currentHp <= 0) removeUnit(e);
                }, 350);
            }
        });
        setTimeout(doCounterDamage, 350);
    } else {
        doCounterDamage();
    }
}

// 同名英雄唯一:脱困古神·尤格-萨隆/孤胆游侠雷诺/雷诺·杰克逊各自场上只能有一个存活(不同卡互不干扰)
function isUniqueGroupBlocked(card) {
    return false;
}

// 皮尔斯弹壳渲染:棋盘上显示金色弹壳标记
function renderShells() {
    document.querySelectorAll('.shell-mark').forEach(el => el.remove());
    gameState.shells.forEach(s => {
        const cell = gameState.board[s.row] ? gameState.board[s.row][s.col] : null;
        if (!cell) return;
        const mark = document.createElement('div');
        mark.className = 'shell-mark';
        cell.appendChild(mark);
    });
}

// 皮尔斯:普攻命中后在身边生成1个弹壳(先找周围1格,没有则向外扩大到3格保证生成)
function spawnPierceShell(unit, count) {
    for (let i = 0; i < count; i++) {
        let placed = false;
        for (let radius = 1; radius <= 3 && !placed; radius++) {
            for (let dr = -radius; dr <= radius && !placed; dr++) {
                for (let dc = -radius; dc <= radius && !placed; dc++) {
                    if (Math.max(Math.abs(dr), Math.abs(dc)) !== radius) continue;
                    const nr = unit.row + dr, nc = unit.col + dc;
                    if (!isValidPosition(nr, nc)) continue;
                    if (gameState.units.some(u => u.row === nr && u.col === nc)) continue;
                    if (gameState.shells.some(s => s.row === nr && s.col === nc)) continue;
                    if (isBlueBase(nr, nc) || isRedBase(nr, nc)) continue;
                    gameState.shells.push({ row: nr, col: nc });
                    placed = true;
                }
            }
        }
        if (!placed) return;
    }
    renderShells();
}

// 皮尔斯:拾起弹壳后自动攻击最近敌人(不生成弹壳、不触发反击)
function pierceShellAutoAttack(unit) {
    let nearest = null, best = Infinity;
    gameState.units.forEach(e => {
        if (e.team === unit.team || e.ghost || e._removing) return;
        if (!canHitAirUnit(unit) && e.flying) return;
        const d = Math.max(Math.abs(e.row - unit.row), Math.abs(e.col - unit.col));
        if (d < best) { best = d; nearest = e; }
    });
    if (!nearest) return false;
    // 拾取自动攻击:不生成弹壳、不触发反击
    const shellBase = unit.shellDamage || unit.attack;
    const dmg = Math.max(0, shellBase - Math.max(0, (nearest.armor || 0) - (unit.armorPen || 0)));
    showPierceBullet(unit, nearest);
    nearest.currentHp -= dmg;
    updateUnitHp(nearest);
    if (nearest.currentHp <= 0) removeUnit(nearest);
    gameState.attackedUnits.add(unit.id);
    return true;
}

// ===== 回合结束自动攻击(设置开关) =====
function isAutoMoveEnabled() {
    try { return localStorage.getItem("chessAutoMove") === "on"; } catch (e) { return false; }
}
function isAutoAttackEnabled() {
    try { return localStorage.getItem("chessAutoAttack") === "on"; } catch (e) { return false; }
}
// 回合结束:自动移动 / 自动攻击(可组合)
// 自动移动:先走逻辑,记录起点;回合结束重绘后再补播平移动画
function autoMoveUnitWithSlide(unit, spot) {
    if (!unit || !spot) return false;
    // 英雄不参与自动移动(仍可自动攻击)
    if (unit.heroUnit) return false;
    const fromR = unit.row, fromC = unit.col;
    gameState.selectedUnit = unit;
    try { moveUnit(spot.row, spot.col); } catch (err) {}
    gameState.selectedUnit = null;
    if (unit.row !== fromR || unit.col !== fromC) {
        if (!gameState._autoSlides) gameState._autoSlides = [];
        gameState._autoSlides.push({ id: unit.id, fromR: fromR, fromC: fromC, toR: unit.row, toC: unit.col });
        return true;
    }
    return false;
}
// 回合结束重绘后补播自动移动动画
function replayAutoSlides() {
    const list = gameState._autoSlides || [];
    gameState._autoSlides = [];
    list.forEach(s => {
        const el = document.querySelector(".unit[data-unit-id=\"" + s.id + "\"]");
        if (!el) return;
        slideUnitElement(el, s.fromR, s.fromC, s.toR, s.toC);
    });
}
function autoMoveTargetFor(unit) {
    if (!unit || unit._removing || unit.ghost || unit.currentHp <= 0) return null;
    if (unit.frozen || unit.stunned || unit.treeBound || unit._knockedDown || unit._asleep || unit._blackRod) return null;
    if (unit.grabbed) return null;
    if (!unit.moveRange) return null;
    const remaining = (unit.moveRange || 0) - (gameState.moveUsed[unit.id] || 0) - (unit._hashiSlow || 0);
    if (remaining <= 0) return null;
    // 红方朝蓝方大本营(上方)推进,蓝方朝红方大本营(下方)推进
    const targetBase = unit.team === "red" ? { row: 1, col: 11 } : { row: 26, col: 11 };
    let best = null, bestD = Infinity;
    for (let r = unit.row - remaining; r <= unit.row + remaining; r++) {
        for (let c = unit.col - remaining; c <= unit.col + remaining; c++) {
            if (!isValidPosition(r, c)) continue;
            if (isBlueBase(r, c) || isRedBase(r, c)) continue;
            const steps = Math.abs(r - unit.row) + Math.abs(c - unit.col);
            if (steps <= 0 || steps > remaining) continue;
            if (gameState.units.some(u => u.id !== unit.id && u.row === r && u.col === c)) continue;
            const d = Math.abs(r - targetBase.row) + Math.abs(c - targetBase.col);
            if (d < bestD) { bestD = d; best = { row: r, col: c }; }
        }
    }
    if (!best) return null;
    const curD = Math.abs(unit.row - targetBase.row) + Math.abs(unit.col - targetBase.col);
    return bestD < curD ? best : null;
}
// 自动攻击:大本营是否在射程内
function autoBaseInRange(unit) {
    const range = unit.attackRange || 1;
    // 红方打蓝方大本营(上方 0-2 行),蓝方打红方大本营(下方 25-27 行)
    if (unit.team === "red") {
        for (let r = 0; r <= 2; r++) for (let c = 10; c <= 13; c++) {
            if (Math.max(Math.abs(r - unit.row), Math.abs(c - unit.col)) <= range) return true;
        }
    } else {
        for (let r = 25; r <= 27; r++) for (let c = 10; c <= 13; c++) {
            if (Math.max(Math.abs(r - unit.row), Math.abs(c - unit.col)) <= range) return true;
        }
    }
    return false;
}
// 自动攻击:预判这次攻击能否直接击杀目标(用于避免多个单位重复打同一个必死目标)
function autoWouldKill(attacker, target) {
    if (!attacker || !target) return false;
    if (target.currentHp <= 0 || target._removing) return true;
    // 打不死的目标:不预留
    if (target.ghost) return false;
    if (target.madaraSolve && target._susanooActive) return false;
    if (target._stoneWallProtect) return false;
    if (target.supportTank && !target._tankScrapped) return false;
    if (target.shangbole) return false;
    if (target.dodge && !target.dodgeUsed) return false;
    if (target._possessed && target.zetsu && target.zetsu.revealed) return false;
    if (attacker.executionRange) return true;
    let dmg = 0;
    if (attacker.percentAttack) {
        dmg = (target.maxHp === target.currentHp && target.currentHp > 2) ? Math.ceil(target.currentHp * attacker.percentAttack) : target.currentHp;
    } else {
        const dist = Math.abs(attacker.row - target.row) + Math.abs(attacker.col - target.col);
        const cheb = Math.max(Math.abs(attacker.row - target.row), Math.abs(attacker.col - target.col));
        const meleeDist = attacker.meleeDiagonal ? cheb : dist;
        if (attacker.meleeAttack && meleeDist <= (attacker.meleeRange || 1) && !target.flying) dmg = attacker.meleeAttack;
        else dmg = attacker.attack || 0;
    }
    if (attacker._wineBonus) dmg += attacker._wineBonus;
    if (attacker._rageAttack) dmg += attacker._rageAttack;
    if (attacker.royalGuard && (gameState.moveUsed[attacker.id] || 0) >= 3) dmg *= 2;
    if (attacker.chargeDamage && attacker.lastMoveDist >= attacker.chargeMove) dmg = attacker.chargeDamage;
    if (unitCritBonus(attacker) === 2) dmg *= 2;
    const armor = (attacker.percentAttack || (attacker.lvbu && attacker._enchant)) ? 0 : Math.max(0, (target.armor || 0) - (attacker.armorPen || 0));
    let real = Math.max(0, dmg - armor);
    const shields = (target._shieldHp || 0) + (target._lvbuShield || 0) + (target.erinShield || 0) + (target._knightShield > 0 ? target._knightShield : 0);
    real -= shields;
    return real >= target.currentHp;
}
function autoReserveKillTarget(unit, target) {
    if (!gameState._autoKillReserved) gameState._autoKillReserved = new Set();
    if (target) gameState._autoKillReserved.add(target.id);
}
function autoResetKillReserved() {
    gameState._autoKillReserved = new Set();
}
function autoAttackOnce(unit) {
    if (!unit || unit._removing || unit.ghost || unit.currentHp <= 0) return false;
    if (isUnitHoldLocked(unit)) return false;   // 被包裹/被吸住不能出手
    if (gameState.attackedUnits.has(unit.id)) return false;
    if (unit.frozen || unit.stunned || unit.treeBound || unit._knockedDown || unit._asleep || unit._blackRod) return false;
    if ((unit._blindedTurns || 0) > 0) return false;
    if (!unit.attack && !unit.percentAttack && !unit.meleeAttack) return false;
    const tk = getTaunter(unit);
    const range = unit.attackRange || 1;
    // 金铲铲:只能打建筑的兵种,在对方没有建筑时放开限制改为打人
    let _gbRelaxBuilding = false;
    if (gameState.gbMode) {
        _gbRelaxBuilding = !gameState.units.some(x => x && x.building && x.team !== unit.team && !x.ghost && !x._removing && x.currentHp > 0);
    }
    let target = null, best = Infinity, bestSplash = -1;
    const _reserved = gameState._autoKillReserved || null;
    gameState.units.forEach(e => {
        if (e.team === unit.team || e.ghost || e._removing || e.currentHp <= 0) return;
        // 陨石:升空中的马斑 / 被包裹的敌人不可作为攻击目标
        if (isUnitUntargetable(e)) return;
        // 金铲铲模式:英雄不参与战斗,永远不作为攻击目标
        if (gameState.gbMode && e._gbHero) return;
        // 已经被队友的攻击预判为必死:不再浪费攻击
        if (_reserved && _reserved.has(e.id)) return;
        if (tk && e.id !== tk.id) return;
        if (unit.hogRider && !e.building && !_gbRelaxBuilding) return;
        if ((unit.golem || unit.golemMini) && !e.building && !_gbRelaxBuilding) return;
        if (unit.royalGiant && !e.building && !_gbRelaxBuilding) return;
        if (unit.balloon && !e.building && !_gbRelaxBuilding) return;
        if (e.flying && !canHitAirUnit(unit)) return;
        if (e.teslaHidden) return;
        if (isCellSmokedFor(e.row, e.col, unit.team)) return;
        // 金铲铲:烟雾单向掩护 —— 烟里的单位从外面打不到,但烟里的单位能打外面
        if (gameState.gbMode && typeof window.gbCellSmoked === 'function' && window.gbCellSmoked(e.row, e.col)) return;
        const d = Math.max(Math.abs(e.row - unit.row), Math.abs(e.col - unit.col));
        if (d > range) return;
        // 范围普攻(溅射):优先打能溅到最多敌人的那个目标,而不是最近的
        if (unit.splashRadius) {
            let sp = 0;
            const sr = unit.splashRadius || 1;
            gameState.units.forEach(o => {
                if (!o || o === e || o.team === unit.team || o.ghost || o._removing || o.currentHp <= 0) return;
                if (Math.max(Math.abs(o.row - e.row), Math.abs(o.col - e.col)) > sr) return;
                sp++;
            });
            if (sp > bestSplash || (sp === bestSplash && d < best)) { bestSplash = sp; best = d; target = e; }
            return;
        }
        if (d < best) { best = d; target = e; }
    });
    if (!target) {
        if (!gameState.gbMode && autoBaseInRange(unit)) {
            gameState.selectedUnit = unit;
            try { if (unit.team === "red") attackBase(true); else attackBase(false); } catch (err) {}
            gameState.selectedUnit = null;
            return true;
        }
        return false;
    }
    gameState.selectedUnit = unit;
    gameState._autoAttackUntil = Date.now() + 1000;
    try { if (autoWouldKill(unit, target)) autoReserveKillTarget(unit, target); } catch (err) {}
    try { attackUnit(target); } catch (err) {}
    gameState.selectedUnit = null;
    return true;
}
// 召唤物强制行动:骷髅/骷髅海小兵/蝙蝠(不受设置开关影响)
function autoActForMinions(team) {
    if (gameState.gameOver) return;
    autoResetKillReserved();
    gameState.units.slice().forEach(u => {
        if (!u || u.team !== team || u.ghost || u._removing || u.currentHp <= 0) return;
        const isMinion = u.skeleton || (u.skullSoldier && !u.skullBoss) || u.nightBat;
        if (!isMinion) return;
        if (u.frozen || u.stunned || u.treeBound || u._knockedDown || u._asleep || u._blackRod) return;
        if (u.grabbed) return;
        const range = u.attackRange || 1;
        const inRange = gameState.units.some(e => {
            if (e.team === team || e.ghost || e._removing || e.currentHp <= 0) return false;
            if (e.flying && !canHitAirUnit(u)) return false;
            return Math.max(Math.abs(e.row - u.row), Math.abs(e.col - u.col)) <= range;
        }) || autoBaseInRange(u);
        const canAttack = !gameState.attackedUnits.has(u.id) && !!(u.attack || u.percentAttack || u.meleeAttack) && (u._blindedTurns || 0) <= 0;
        if (canAttack && inRange) autoAttackOnce(u);
        if (!inRange) autoMoveUnitWithSlide(u, autoMoveTargetFor(u));
        if (canAttack && !inRange) autoAttackOnce(u);
    });
    clearHighlights();
}

function autoActBeforeEndTurn(team) {
    if (gameState.gameOver) return;
    autoResetKillReserved();
    const doAtk = isAutoAttackEnabled();
    const doMove = isAutoMoveEnabled();
    if (!doAtk && !doMove) return;
    gameState.units.slice().forEach(u => {
        if (!u || u.team !== team || u.ghost || u._removing || u.currentHp <= 0) return;
        const acted = gameState.attackedUnits.has(u.id);
        const disabled = u.frozen || u.stunned || u.treeBound || u._knockedDown || u._asleep || u._blackRod;
        if (disabled) return;
        const range = u.attackRange || 1;
        const inRange = gameState.units.some(e => {
            if (e.team === team || e.ghost || e._removing || e.currentHp <= 0) return false;
            if (e.flying && !canHitAirUnit(u)) return false;
            return Math.max(Math.abs(e.row - u.row), Math.abs(e.col - u.col)) <= range;
        }) || autoBaseInRange(u);
        const canAttack = !acted && !!(u.attack || u.percentAttack || u.meleeAttack) && (u._blindedTurns || 0) <= 0;
        // 范围内有敌人:只攻击,不移动
        if (doAtk && canAttack && inRange) autoAttackOnce(u);
        // 射程内没有敌人才自动移动
        if (doMove && !inRange) {
            autoMoveUnitWithSlide(u, autoMoveTargetFor(u));
        }
        // 范围内没敌人:移动后再攻击
        if (doAtk && canAttack && !inRange) autoAttackOnce(u);
    });
    clearHighlights();
}

function autoAttackBeforeEndTurn(team) {
    if (!isAutoAttackEnabled()) return;
    autoResetKillReserved();
    if (gameState.gameOver) return;
    gameState.units.slice().forEach(u => {
        if (!u || u.team !== team || u.ghost || u._removing || u.currentHp <= 0) return;
        if (gameState.attackedUnits.has(u.id)) return;
        if (u.frozen || u.stunned || u.treeBound || u._knockedDown) return;
        if ((u._blindedTurns || 0) > 0) return;
        if (!u.attack && !u.percentAttack && !u.meleeAttack) return;
        // 只做普通攻击:需要技能选点/形态的单位跳过
        if (u.tank || u.eagleArtillery || u._targeting || u._eagleTargeting || u._pierceTargeting) return;
        if (u.shangbole && !u._form && u._basicAtkUsed) return;
        const tk = getTaunter(u);
        const range = u.attackRange || 1;
        let target = null, best = Infinity;
        gameState.units.forEach(e => {
            if (e.team === team || e.ghost || e._removing || e.currentHp <= 0) return;
            if (tk && e.id !== tk.id) return;
            if (u.hogRider && !e.building) return;
            if ((u.golem || u.golemMini) && !e.building) return;
            if (u.royalGiant && !e.building) return;
            if (u.balloon && !e.building) return;
        if (u.buildingOnly && !e.building) return;
            if (e.flying && !canHitAirUnit(u)) return;
            if (e.teslaHidden) return;
            if (isCellSmokedFor(e.row, e.col, team)) return;
            const d = Math.max(Math.abs(e.row - u.row), Math.abs(e.col - u.col));
            if (d <= range && d < best) { best = d; target = e; }
        });
        if (!target) return;
        gameState.selectedUnit = u;
        // 标记自动攻击窗口:期间不触发反击(远程子弹延迟命中也覆盖)
        gameState._autoAttackUntil = Date.now() + 1000;
        try { attackUnit(target); } catch (err) {}
        gameState.selectedUnit = null;
    });
    clearHighlights();
}

// 回合结束:皮尔斯留下的弹壳自动拾取并攻击(每颗弹壳打出一次自动攻击)
function autoPickupShellsOnTurnEnd(team) {
    if (!gameState.shells || !gameState.shells.length) return;
    const pierces = gameState.units.filter(u => u.pierce && u.team === team && !u.ghost && !u._removing && u.currentHp > 0);
    if (!pierces.length) return;
    let idx = 0, fired = 0;
    while (gameState.shells.length > 0 && fired < 40) {
        const unit = pierces[idx % pierces.length];
        const shell = gameState.shells[0];
        gameState.shells.shift();
        const hit = pierceShellAutoAttack(unit);
        if (!hit) { gameState.shells.unshift(shell); break; }
        fired++;
        idx++;
    }
    if (fired > 0) renderShells();
}

// 皮尔斯:拾起所在格弹壳并自动攻击最近敌人
function pickupPierceShell(unit) {
    const idx = gameState.shells.findIndex(s => s.row === unit.row && s.col === unit.col);
    if (idx === -1) return;
    gameState.shells.splice(idx, 1);
    renderShells();
    pierceShellAutoAttack(unit);
}

// 皮尔斯子弹弹道特效
function showPierceBullet(from, to) {
    const board = document.getElementById("gameBoard");
    if (!board) return;
    const bullet = document.createElement("div");
    bullet.className = "pierce-bullet";
    const fx = from.col * cellW + cellW / 2;
    const fy = from.row * cellH + cellH / 2;
    bullet.style.left = (fx - 3.5) + "px";
    bullet.style.top = (fy - 3.5) + "px";
    board.appendChild(bullet);
    // 双 rAF 确保初始位置先渲染,再启动位移过渡(否则会被当成同一次样式变更,视觉上消失/瞬移)
    requestAnimationFrame(() => {
        requestAnimationFrame(() => {
            bullet.style.transition = "left 0.34s linear, top 0.34s linear";
            bullet.style.left = (to.col * cellW + cellW / 2 - 3.5) + "px";
            bullet.style.top = (to.row * cellH + cellH / 2 - 3.5) + "px";
        });
    });
    setTimeout(() => { if (bullet.parentNode) bullet.parentNode.removeChild(bullet); }, 520);
}

// 皮尔斯大招:以选点为中心5×5敌人受普攻,每命中1敌生成1弹壳
function pierceSkill(unit, row, col) {
    // 联机:皮尔斯大招动画同步
    sendSkillFx('pierce', unit, row, col);

    unit._pierceTargeting = false;
    unit._pierceSkillCd = 2;
    clearHighlights();
    let hits = 0;
    gameState.units.slice().forEach(e => {
        if (e.team === unit.team || e.ghost || e._removing) return;
        const d = Math.max(Math.abs(e.row - row), Math.abs(e.col - col));
        if (d <= 2) {
            const dmg = Math.max(0, unit.attack - Math.max(0, (e.armor || 0) - (unit.armorPen || 0)));
            showPierceBullet(unit, e);
            e.currentHp -= dmg;
            updateUnitHp(e);
            hits++;
            if (e.currentHp <= 0) removeUnit(e);
        }
    });
    // 每命中1敌生成1弹壳
    if (hits > 0) spawnPierceShell(unit, hits);
    showPierceSkillFX(row, col);
    gameState.attackedUnits.add(unit.id);
    gameState.selectedUnit = null;
    // 联机实时同步:技能释放后立即同步(对面实时可见)
    syncOnlineNow();
}

// 皮尔斯大招落点特效(金色冲击)
function showPierceSkillFX(row, col) {
    const board = document.getElementById('gameBoard');
    const fx = document.createElement('div');
    fx.className = 'pierce-skill-fx';
    fx.style.left = (col * cellW - 2 * cellW) + 'px';
    fx.style.top = (row * cellH - 2 * cellH) + 'px';
    fx.style.width = (5 * cellW) + 'px';
    fx.style.height = (5 * cellH) + 'px';
    board.appendChild(fx);
    setTimeout(() => { if (fx.parentNode) fx.parentNode.removeChild(fx); }, 500);
}

// 皮尔斯双击:进入选点模式(8格内任意格:队友/敌人/空格)
function pierceDoubleClick(unit) {
    if (unit._pierceSkillCd > 0) {
        showHeroDeployText(unit, '冷却中', '#888888', 800);
        return;
    }
    unit._pierceTargeting = true;
    clearHighlights();
    for (let r = 0; r < BOARD_ROWS; r++) {
        for (let c = 0; c < BOARD_COLS; c++) {
            const dist = Math.max(Math.abs(r - unit.row), Math.abs(c - unit.col));
            if (dist <= 8 && dist > 0) {
                gameState.board[r][c].classList.add('pierce-target');
            }
        }
    }
}

// 深蓝持盾判定:攻击者在深蓝固定朝向(面朝敌方大本营:红方面朝上/蓝方面朝下)的前方180°(点积≥0)
function isInDeepBlueFront(dBlue, attacker) {
    const vx = 0, vy = dBlue.team === 'red' ? -1 : 1;
    const ax = attacker.col - dBlue.col, ay = attacker.row - dBlue.row;
    return vx * ax + vy * ay >= 0;
}

// 钢刺网渲染
function renderSpikeNets() {
    document.querySelectorAll('.spike-net-cell').forEach(el => el.remove());
    gameState.spikeNets.forEach(n => {
        for (let r = n.row - 2; r <= n.row + 2; r++) {
            for (let c = n.col - 2; c <= n.col + 2; c++) {
                if (!isValidPosition(r, c)) continue;
                const cell = gameState.board[r][c];
                if (!cell) continue;
                const mark = document.createElement('div');
                mark.className = 'spike-net-cell';
                cell.appendChild(mark);
            }
        }
    });
}

// 钢刺网:网内敌人每回合2真伤(无视护甲;无法对空,飞行单位不受网伤害)
function spikeNetTick() {
    gameState.spikeNets.forEach(n => {
        gameState.units.slice().forEach(e => {
            if (e.team === n.team || e.ghost || e._removing || e.flying) return;
            if (Math.max(Math.abs(e.row - n.row), Math.abs(e.col - n.col)) <= 2) {
                e.currentHp -= 2;
                updateUnitHp(e);
                showCritText(e.row, e.col, '钢刺');
                if (e.currentHp <= 0) removeUnit(e);
            }
        });
    });
}

// 钢刺网被攻击(网掉血,打碎后进入冷却2回合)
function hitSpikeNet(net, damage) {
    net.hp -= Math.max(1, damage);
    showCritText(net.row, net.col, '网受击 ' + Math.max(0, net.hp));
    if (net.hp <= 0) {
        gameState.spikeNets = gameState.spikeNets.filter(x => x !== net);
        renderSpikeNets();
        // 网主冷却2回合(一个己方回合一个敌方回合,己方回合结束递减)
        gameState.units.forEach(u => {
            if (u.deepBlue && u.team === net.team) u._spikeNetCd = 2;
        });
        showHeroDeployText({ row: net.row, col: net.col, team: net.team }, '钢刺网破碎', '#8e44ad', 1200);
    }
    // 联机实时同步:技能释放后立即同步(对面实时可见)
    syncOnlineNow();
}

// 深蓝钩锁:拉10格内敌人至身前
// 深蓝钩锁动画(纯视觉,联机重放用——原版:锚钩飞向目标+黑绳拉回)
function showDeepBlueHookVisual(unit, target) {
    const board = document.getElementById('gameBoard');
    if (!board || !target) return;
    const fx = unit.col * cellW + cellW / 2, fy = unit.row * cellH + cellH / 2;
    const tx0 = target.col * cellW + cellW / 2, ty0 = target.row * cellH + cellH / 2;
    const hook = document.createElement('div');
    hook.className = 'fisher-hook';
    hook.textContent = '?';
    hook.style.position = 'absolute';
    hook.style.fontSize = '14px';
    hook.style.zIndex = '45';
    hook.style.pointerEvents = 'none';
    board.appendChild(hook);
    for (let t = 0; t <= 10; t++) {
        setTimeout(() => {
            const hx = fx + (tx0 - fx) * (t / 10);
            const hy = fy + (ty0 - fy) * (t / 10);
            hook.style.left = (hx - 7) + 'px';
            hook.style.top = (hy - 7) + 'px';
        }, t * 30);
    }
    setTimeout(() => {
        if (hook.parentNode) hook.remove();
        const rope = document.createElement('div');
        rope.className = 'fisher-rope';
        rope.style.position = 'absolute';
        rope.style.left = (tx0 - 1) + 'px';
        rope.style.top = (ty0 - 1) + 'px';
        rope.style.width = '3px';
        rope.style.height = Math.max(10, Math.abs(ty0 - fy)) + 'px';
        rope.style.transformOrigin = 'top left';
        rope.style.transform = 'rotate(' + (Math.atan2(fy - ty0, fx - tx0) * 180 / Math.PI) + 'deg)';
        board.appendChild(rope);
        setTimeout(() => { if (rope.parentNode) rope.remove(); }, 500);
    }, 330);
}

function deepBlueHook(unit, target) {
    // 联机:钩锁动画同步
    sendSkillFx('hook', unit, target.row, target.col);
    unit._hookUsedThisTurn = true;
    unit._hookTargeting = false;
    clearHighlights();
    gameState.selectedUnit = null;
    showHeroDeployText(unit, '钩锁', '#3498db', 800);
    const board = document.getElementById('gameBoard');
    const fromR = target.row, fromC = target.col;
    const fx = unit.col * cellW + cellW / 2, fy = unit.row * cellH + cellH / 2;
    const el = gameState.board[fromR][fromC].querySelector('.unit');
    // 落点:深蓝朝目标方向前方一格,被占则找周围空位
    const dr = Math.sign(target.row - unit.row), dc = Math.sign(target.col - unit.col);
    let landR = unit.row + dr, landC = unit.col + dc;
    if (!isValidPosition(landR, landC) || gameState.units.some(u => u.id !== target.id && u.row === landR && u.col === landC) || isBlueBase(landR, landC) || isRedBase(landR, landC)) {
        let found = false;
        for (let rr = 1; rr <= 4 && !found; rr++) {
            for (let dr2 = -rr; dr2 <= rr && !found; dr2++) {
                for (let dc2 = -rr; dc2 <= rr && !found; dc2++) {
                    if (Math.max(Math.abs(dr2), Math.abs(dc2)) !== rr) continue;
                    const lr = unit.row + dr2, lc = unit.col + dc2;
                    if (!isValidPosition(lr, lc)) continue;
                    if (gameState.units.some(u => u.id !== target.id && u.row === lr && u.col === lc)) continue;
                    if (isBlueBase(lr, lc) || isRedBase(lr, lc)) continue;
                    landR = lr; landC = lc; found = true;
                }
            }
        }
    }
    // 船锚钩子飞向目标 + 黑绳(渔夫同款特效)
    const hook = document.createElement('div');
    hook.className = 'fisher-hook';
    hook.textContent = '?';
    hook.style.position = 'absolute';
    hook.style.fontSize = '14px';
    hook.style.zIndex = '45';
    hook.style.pointerEvents = 'none';
    board.appendChild(hook);
    const tx0 = fromC * cellW + cellW / 2, ty0 = fromR * cellH + cellH / 2;
    const steps = 15;
    for (let s = 1; s <= steps; s++) {
        setTimeout(() => {
            const t = s / steps;
            const hx = fx + (tx0 - fx) * t;
            const hy = fy + (ty0 - fy) * t;
            hook.style.left = (hx - 7) + 'px';
            hook.style.top = (hy - 7) + 'px';
            drawFisherRope(fx, fy, hx, hy);
        }, s * 30);
    }
    // 钩子命中后:目标被绳子拉回
    setTimeout(() => {
        if (hook.parentNode) hook.parentNode.removeChild(hook);
        if (!el) {
            target.row = landR;
            target.col = landC;
            renderUnit(target);
            document.querySelectorAll('.fisher-rope').forEach(r => r.remove());
            return;
        }
        const cell = gameState.board[fromR][fromC];
        cell.removeChild(el);
        el.style.position = 'absolute';
        el.style.transform = 'none';
        el.style.left = (fromC * cellW + cellW / 2 - 10) + 'px';
        el.style.top = (fromR * cellH + cellH / 2 - 10) + 'px';
        el.style.transition = 'left 0.45s ease-in, top 0.45s ease-in';
        el.style.zIndex = '40';
        el.style.pointerEvents = 'none';
        board.appendChild(el);
        const lx = landC * cellW + cellW / 2, ly = landR * cellH + cellH / 2;
        const steps2 = 15;
        for (let s = 1; s <= steps2; s++) {
            setTimeout(() => {
                const t = s / steps2;
                const mx = tx0 + (lx - tx0) * t;
                const my = ty0 + (ly - ty0) * t;
                drawFisherRope(fx, fy, mx, my);
            }, s * 30);
        }
        requestAnimationFrame(() => {
            el.style.left = (lx - 10) + 'px';
            el.style.top = (ly - 10) + 'px';
        });
        setTimeout(() => {
            target.row = landR;
            target.col = landC;
            el.style.cssText = '';
            if (el.parentNode) el.parentNode.removeChild(el);
            gameState.board[landR][landC].appendChild(el);
            document.querySelectorAll('.fisher-rope').forEach(r => r.remove());
        }, 500);
    }, 15 * 30 + 50);
    // 联机实时同步:技能释放后立即同步(对面实时可见)
    syncOnlineNow();
}

// 深蓝钢刺:选点(5格任意格)生成5×5钢刺网(网5血)
function deepBlueSpike(unit, row, col) {
    // 联机:钢刺网动画同步
    sendSkillFx('spike', unit, row, col);

    unit._spikeTargeting = false;
    gameState.spikeNets.push({ row, col, hp: 5, team: unit.team });
    renderSpikeNets();
    showPierceSkillFX(row, col);
    clearHighlights();
    gameState.selectedUnit = null;
    // 联机实时同步:技能释放后立即同步(对面实时可见)
    syncOnlineNow();
}

// 深蓝技能框
const deepBlueSkillModal = document.getElementById('deepBlueSkillModal');
function openDeepBlueSkillModal(unit) {
    gameState._deepBlueSelected = unit;
    deepBlueSkillModal.classList.remove('hidden');
}
function closeDeepBlueSkillModalFunc() {
    deepBlueSkillModal.classList.add('hidden');
    gameState._deepBlueSelected = null;
}
// 深蓝钩锁:进入选敌模式(10格内非建筑非飞行敌人,一回合一次)
function enterDeepBlueHookMode(unit) {
    if (unit._hookUsedThisTurn) {
        showHeroDeployText(unit, '钩锁已使用', '#888888', 800);
        return;
    }
    unit._hookTargeting = true;
    clearHighlights();
    gameState.units.forEach(e => {
        if (e.team === unit.team || e.ghost || e._removing || e.building) return;
        const d = Math.max(Math.abs(e.row - unit.row), Math.abs(e.col - unit.col));
        if (d <= 10) gameState.board[e.row][e.col].classList.add('tank-target');
    });
}
// 深蓝钢刺:进入选点模式(5格内任意格;场上已有己方钢刺网时不可再下,网碎后进入冷却)
function enterDeepBlueSpikeMode(unit) {
    if (gameState.spikeNets.some(n => n.team === unit.team)) {
        showHeroDeployText(unit, '已有钢刺网', '#888888', 800);
        return;
    }
    if (unit._spikeNetCd > 0) {
        showHeroDeployText(unit, '冷却中', '#888888', 800);
        return;
    }
    unit._spikeTargeting = true;
    clearHighlights();
    for (let r = 0; r < BOARD_ROWS; r++) {
        for (let c = 0; c < BOARD_COLS; c++) {
            const dist = Math.max(Math.abs(r - unit.row), Math.abs(c - unit.col));
            if (dist <= 5) gameState.board[r][c].classList.add('pierce-target');
        }
    }
}
document.getElementById('deepBlueSkill1Btn').addEventListener('click', () => {
    if (!canActNow()) return;
    const d = gameState._deepBlueSelected;
    if (!d) return;
    closeDeepBlueSkillModalFunc();
    enterDeepBlueHookMode(d);
});
document.getElementById('deepBlueSkill2Btn').addEventListener('click', () => {
    if (!canActNow()) return;
    const d = gameState._deepBlueSelected;
    if (!d) return;
    closeDeepBlueSkillModalFunc();
    enterDeepBlueSpikeMode(d);
});
document.getElementById('closeDeepBlueSkillModal').addEventListener('click', closeDeepBlueSkillModalFunc);
document.getElementById('deepBlueSkillModal').addEventListener('click', (e) => { if (e.target === document.getElementById('deepBlueSkillModal')) closeDeepBlueSkillModalFunc(); });

// 精英气球兵:双击召唤骷髅(每只气球兵全局一次)——骷髅自动俯冲向距离气球最近的单位(含建筑)3伤(不触发反击),随后可普攻
function balloonSkeletonSkill(balloon) {
    if (balloon._skullUsed) return;
    balloon._skullUsed = true;
    // 气球旁找空格放骷髅
    let skRow = -1, skCol = -1;
    for (let r = 1; r <= 2 && skRow === -1; r++) {
        for (let dr = -r; dr <= r && skRow === -1; dr++) {
            for (let dc = -r; dc <= r && skRow === -1; dc++) {
                if (Math.max(Math.abs(dr), Math.abs(dc)) !== r) continue;
                const nr = balloon.row + dr, nc = balloon.col + dc;
                if (!isValidPosition(nr, nc)) continue;
                if (gameState.units.some(u => u.row === nr && u.col === nc)) continue;
                if (isBlueBase(nr, nc) || isRedBase(nr, nc)) continue;
                skRow = nr; skCol = nc;
            }
        }
    }
    if (skRow === -1) return;
    const sk = {
        id: 'skull_' + Date.now() + '_' + Math.random(), cardId: 'balloon_skull', name: '骷髅',
        attack: 3, maxHp: 3, currentHp: 3, armor: 0, armorPen: 0,
        moveRange: 3, attackRange: 2, artwork: 'skull', team: balloon.team,
        row: skRow, col: skCol, skullSoldier: true, balloonOwner: balloon.id
    };
    gameState.units.push(sk); renderUnit(sk);
    // 自动俯冲:距离气球最近的单位(含建筑)3伤,不触发反击
    let nearest = null, best = Infinity;
    gameState.units.forEach(u => {
        if (u.id === sk.id || u.team === sk.team || u.ghost || u._removing) return;
        const d = Math.max(Math.abs(u.row - balloon.row), Math.abs(u.col - balloon.col));
        if (d < best) { best = d; nearest = u; }
    });
    if (nearest) {
        const dmg = Math.max(0, 3 - Math.max(0, (nearest.armor || 0) - (sk.armorPen || 0)));
        nearest.currentHp -= dmg;
        updateUnitHp(nearest);
        showCritText(nearest.row, nearest.col, '俯冲');
        if (nearest.currentHp <= 0) removeUnit(nearest);
    }
    clearHighlights();
    gameState.selectedUnit = null;
    // 联机实时同步:技能释放后立即同步(对面实时可见)
    syncOnlineNow();
}

// ===== 脑机特工技能框 =====
function openAgentSkillModal(agent) {
    if (!agent) return;
    gameState._agentSelected = agent;
    const b = document.getElementById("agentSleepBtn");
    if (b) {
        b.disabled = !!agent._agentSleepUsed;
        b.textContent = agent._agentSleepUsed ? "麻醉毒针（本回合已用）" : "麻醉毒针（睡眠至其回合结束）";
    }
    const m = document.getElementById("agentSkillModal");
    if (m) m.classList.remove("hidden");
}
function closeAgentSkillModal() {
    const m = document.getElementById("agentSkillModal");
    if (m) m.classList.add("hidden");
    gameState._agentSelected = null;
}

// 尚博勒技能框
const shangboleSkillModal = document.getElementById('shangboleSkillModal');
function openShangboleSkillModal(unit) {
    gameState._shangboleSelected = unit;
    shangboleSkillModal.classList.remove('hidden');
}
function closeShangboleSkillModalFunc() {
    shangboleSkillModal.classList.add('hidden');
    gameState._shangboleSelected = null;
}
// 形态切换:手枪/狙击枪(每回合攻击一次,无冷却)
function shangboleSwitchForm(unit, form) {
    if (form === 'pistol') {
        unit.attack = 3; unit.armorPen = 2; unit.attackRange = 5; unit.critChance = 0.3;
        unit._form = 'pistol';
    } else {
        unit.attack = 7; unit.armorPen = 999; unit.attackRange = 14; unit.critChance = 0;
        unit._form = 'sniper';
    }
}
// 慢行特区:8格选点部署视野精灵(每个尚博勒场上最多1个)
function enterShangboleSpyMode(unit) {
    if (unit._spyEyeUsedThisTurn) {
        showHeroDeployText(unit, '本回合已用', '#888888', 800);
        return;
    }
    if (gameState.units.some(u => u.spyEye && u.owner === unit.id && !u._removing)) {
        showHeroDeployText(unit, '已有视野精灵', '#888888', 800);
        return;
    }
    unit._spyTargeting = true;
    clearHighlights();
    for (let r = 0; r < BOARD_ROWS; r++) {
        for (let c = 0; c < BOARD_COLS; c++) {
            const dist = Math.max(Math.abs(r - unit.row), Math.abs(c - unit.col));
            if (dist <= 8 && dist > 0 && !gameState.units.some(u => u.row === r && u.col === c)) {
                gameState.board[r][c].classList.add('pierce-target');
            }
        }
    }
}
function deploySpyEye(unit, row, col) {
    unit._spyTargeting = false;
    unit._spyEyeUsedThisTurn = true;
    clearHighlights();
    const spy = {
        id: 'spyeye_' + Date.now() + '_' + Math.random(), cardId: 'spy_eye', name: '视野',
        attack: 0, maxHp: 3, currentHp: 3, armor: 0, armorPen: 0,
        moveRange: 0, attackRange: 4, artwork: 'spy_eye', team: unit.team,
        row, col, spyEye: true, owner: unit.id
    };
    gameState.units.push(spy); renderUnit(spy);
    gameState.selectedUnit = null;
}
// 视野攻击:点击视野选4格内敌人,1伤后消失,敌下回合移-2
function enterSpyEyeTarget(spy) {
    spy._spyTargeting = true;
    clearHighlights();
    gameState.units.forEach(e => {
        if (e.team === spy.team || e.ghost || e._removing) return;
        const d = Math.max(Math.abs(e.row - spy.row), Math.abs(e.col - spy.col));
        if (d <= 4) gameState.board[e.row][e.col].classList.add('tank-target');
    });
}
function spyEyeAttack(spy, target) {
    spy._spyTargeting = false;
    target.currentHp -= 1;
    updateUnitHp(target);
    showCritText(target.row, target.col, '视野');
    // 敌人下回合移动距离-2
    target._slowMove = 2;
    const el = gameState.board[target.row] ? gameState.board[target.row][target.col].querySelector('.unit') : null;
    if (el) el.classList.add('slowed');
    removeUnit(spy);
    clearHighlights();
    gameState.selectedUnit = null;
}
// 传送:6格选点部署传送装置(每个尚博勒场上最多1个)
function enterShangboleTeleportMode(unit) {
    if (unit._teleportUsedThisTurn) {
        showHeroDeployText(unit, '本回合已用', '#888888', 800);
        return;
    }
    if (gameState.units.some(u => u.teleporter && u.owner === unit.id && !u._removing)) {
        showHeroDeployText(unit, '已有传送装置', '#888888', 800);
        return;
    }
    unit._teleportTargeting = true;
    clearHighlights();
    for (let r = 0; r < BOARD_ROWS; r++) {
        for (let c = 0; c < BOARD_COLS; c++) {
            const dist = Math.max(Math.abs(r - unit.row), Math.abs(c - unit.col));
            if (dist <= 6 && dist > 0 && !gameState.units.some(u => u.row === r && u.col === c)) {
                gameState.board[r][c].classList.add('pierce-target');
            }
        }
    }
}
function deployTeleporter(unit, row, col) {
    unit._teleportTargeting = false;
    unit._teleportUsedThisTurn = true;
    clearHighlights();
    const tp = {
        id: 'teleporter_' + Date.now() + '_' + Math.random(), cardId: 'teleporter', name: '传送',
        attack: 0, maxHp: 3, currentHp: 3, armor: 0, armorPen: 0,
        moveRange: 0, attackRange: 0, artwork: 'teleporter', team: unit.team,
        row, col, teleporter: true, owner: unit.id
    };
    gameState.units.push(tp); renderUnit(tp);
    gameState.selectedUnit = null;
}
// 双击传送装置:尚博勒传送至装置前方一格(每回合只能传送一次)
function teleportShangbole(tp) {
    const shang = gameState.units.find(u => u.id === tp.owner && !u._removing);
    if (!shang) return;
    if (shang._teleportedThisTurn) {
        showHeroDeployText(shang, '本回合已传送', '#888888', 800);
        return;
    }
    shang._teleportedThisTurn = true;
    const dir = tp.team === 'red' ? -1 : 1;
    let nr = tp.row + dir, nc = tp.col;
    if (gameState.units.some(u => u.row === nr && u.col === nc) || !isValidPosition(nr, nc) || isBlueBase(nr, nc) || isRedBase(nr, nc)) {
        nr = shang.row; nc = shang.col;
    }
    const oldCell = gameState.board[shang.row][shang.col];
    const el = oldCell.querySelector('.unit');
    if (el) { oldCell.removeChild(el); }
    shang.row = nr; shang.col = nc;
    renderUnit(shang);
    // 传送后自动选中尚博勒并显示行动(可直接移动/攻击)
    clearHighlights();
    gameState.selectedUnit = shang;
    showActionMode(shang);
}
document.getElementById('shangboleSkill1Btn').addEventListener('click', () => {
    if (!canActNow()) return;
    const s = gameState._shangboleSelected;
    if (!s) return;
    closeShangboleSkillModalFunc();
    shangboleSwitchForm(s, 'pistol');
    showHeroDeployText(s, '猎头手枪', '#f1c40f', 800);
});
document.getElementById('shangboleSkill2Btn').addEventListener('click', () => {
    if (!canActNow()) return;
    const s = gameState._shangboleSelected;
    if (!s) return;
    closeShangboleSkillModalFunc();
    enterShangboleSpyMode(s);
});
document.getElementById('shangboleSkill3Btn').addEventListener('click', () => {
    if (!canActNow()) return;
    const s = gameState._shangboleSelected;
    if (!s) return;
    closeShangboleSkillModalFunc();
    enterShangboleTeleportMode(s);
});
document.getElementById('shangboleSkill4Btn').addEventListener('click', () => {
    if (!canActNow()) return;
    const s = gameState._shangboleSelected;
    if (!s) return;
    closeShangboleSkillModalFunc();
    shangboleSwitchForm(s, 'sniper');
    showHeroDeployText(s, '狙击枪', '#f1c40f', 800);
});
document.getElementById('closeShangboleSkillModal').addEventListener('click', closeShangboleSkillModalFunc);
document.getElementById('shangboleSkillModal').addEventListener('click', (e) => { if (e.target === document.getElementById('shangboleSkillModal')) closeShangboleSkillModalFunc(); });

// 取格子实际中心坐标(相对 gameBoard,考虑grid实际布局/border,精确连到图标)
function cellCenterPx(row, col) {
    const cell = gameState.board[row] && gameState.board[row][col];
    if (cell) {
        const boardRect = document.getElementById('gameBoard').getBoundingClientRect();
        const r = cell.getBoundingClientRect();
        return { x: r.left - boardRect.left + r.width / 2, y: r.top - boardRect.top + r.height / 2 };
    }
    return { x: col * cellW + cellW / 2, y: row * cellH + cellH / 2 };
}

// 地狱之塔:红色激光线(塔→目标图标中心)——一直存在直到目标改变/目标死亡/塔死亡
function showInfernoLaser(tower, target) {
    // 联机:地狱塔激光同步
    sendSkillFx('infernoLaser', tower, target.row, target.col);
    const board = document.getElementById('gameBoard');
    // 每塔一根激光:移除旧线再画新线
    if (tower._infernoLaserEl && tower._infernoLaserEl.parentNode) {
        tower._infernoLaserEl.parentNode.removeChild(tower._infernoLaserEl);
    }
    const p1 = cellCenterPx(tower.row, tower.col);
    const p2 = cellCenterPx(target.row, target.col);
    const dx = p2.x - p1.x, dy = p2.y - p1.y;
    const len = Math.sqrt(dx * dx + dy * dy);
    const line = document.createElement('div');
    line.className = 'inferno-laser';
    // 激光粗度随伤害倍率增加:倍率1→3px,2→4.5px,4→6px,8→7.5px…上限10px
    const mult = tower._infernoMult || 1;
    const thickness = Math.min(10, 3 + Math.log2(mult) * 1.5);
    line.style.left = p1.x + 'px';
    line.style.top = (p1.y - thickness / 2) + 'px';
    line.style.width = len + 'px';
    line.style.height = thickness + 'px';
    line.style.transform = 'rotate(' + (Math.atan2(dy, dx) * 180 / Math.PI) + 'deg)';
    line.style.transformOrigin = '0 50%';
    board.appendChild(line);
    tower._infernoLaserEl = line;
}

// 病毒式传播：全体己方单位获得狂热（击杀后可再攻击，连环击杀连续攻击）
// 病毒式传播:全场友军获得狂热 + 永久 +1 攻/+1 血
function castViralSpread(card) {
    const team = gameState.currentTurn;
    let count = 0;
    gameState.units.forEach(u => {
        if (!u || u.team !== team || u.ghost || u._removing || u.currentHp <= 0) return;
        u._frenzy = true;
        u.attack = (u.attack || 0) + 1;
        u.maxHp = (u.maxHp || 1) + 1;
        u.currentHp = (u.currentHp || 1) + 1;
        updateUnitHp(u);
        showCritText(u.row, u.col, "狂热");
        count++;
    });
    clearHighlights();
    gameState.selectedUnit = null;
    if (typeof syncOnlineNow === "function") syncOnlineNow();
    return count;
}

// 病毒式传播:进入选友军模式(只给1个单位狂热)
function enterViralSpreadTargetMode(card) {
    gameState._viralTargeting = true;
    gameState._viralCard = card;
    clearHighlights();
    gameState.units.forEach(u => {
        if (u.team !== gameState.currentTurn || u._removing) return;
        gameState.board[u.row][u.col].classList.add('tank-target');
    });
    gameState.selectedUnit = null;
}

// 滚石:进入选敌模式(攻击力≤2的敌人标红)
function enterRollingStoneTargetMode(card) {
    clearHighlights();
    gameState._rollingStoneTargeting = true;
    gameState.selectedUnit = null;
    const maxAtk = card.maxAtk || 2;
    gameState.units.forEach(u => {
        if (u.team === gameState.currentTurn || u.ghost || u._removing) return;
        if ((u.attack || 0) <= maxAtk && hasBasicAttack(u)) {
            gameState.board[u.row][u.col].classList.add('tank-target');
        }
    });
}

// 滚石消灭:滚石滚过消灭目标
function rollingStoneKill(target) {
    // 防护:技能输出型/无普攻目标不可被滚石选中(即使bug选中也不生效)
    if (!target || !hasBasicAttack(target)) { gameState._rollingStoneTargeting = false; clearHighlights(); return; }
    // 确认目标成功才扣费(点技能型目标不扣费)
    const stoneCard = gameState.battleDeck.find(c => c.rollingStone);
    const stoneCost = gameState._fateFreeSpells ? 0 : (stoneCard ? (stoneCard.cost || 0) : 0);
    if (gameState.currentTurn === 'red') gameState.redEnergy -= stoneCost;
    else gameState.blueEnergy -= stoneCost;
    gameState.energySpent[gameState.currentTurn] = (gameState.energySpent[gameState.currentTurn] || 0) + stoneCost;
    updateEnergyDisplay();
    gameState._rollingStoneTargeting = false;
    clearHighlights();
    const board = document.getElementById('gameBoard');
    // 滚石特效:灰色石头滚动
    const stone = document.createElement('div');
    stone.className = 'rolling-stone-fx';
    stone.style.position = 'absolute';
    stone.style.left = (target.col * cellW + cellW / 2 - 12) + 'px';
    stone.style.top = (target.row * cellH + cellH / 2 - 12) + 'px';
    board.appendChild(stone);
    setTimeout(() => {
        if (stone.parentNode) stone.parentNode.removeChild(stone);
        showCritText(target.row, target.col, '碾压');
        if (!target._removing && !target.ghost) removeUnit(target);
        // 联机实时同步:滚石秒杀结算后立即同步(对方立即看到死亡)
        syncOnlineNow();
    }, 500);
    gameState.selectedUnit = null;
    // 联机实时同步:法术效果立即同步
    syncOnlineNow();
}

// 导弹发射:进入选敌模式(攻击力≥5的敌人标红)
function enterMissileTargetMode(card) {
    clearHighlights();
    gameState._missileTargeting = true;
    gameState.selectedUnit = null;
    const minAtk = card.minAtk || 5;
    gameState.units.forEach(u => {
        if (u.team === gameState.currentTurn || u.ghost || u._removing) return;
        if ((u.attack || 0) >= minAtk && hasBasicAttack(u)) {
            gameState.board[u.row][u.col].classList.add('tank-target');
        }
    });
}

// 导弹法术特效(纯视觉,联机重放用——原版:导弹从天而降+爆炸圈)
function showMissileSpellVisual(target) {
    const board = document.getElementById('gameBoard');
    if (!board || !target) return;
    const missile = document.createElement('div');
    missile.className = 'missile-fx';
    missile.style.position = 'absolute';
    missile.style.left = (target.col * cellW + cellW / 2 - 6) + 'px';
    missile.style.top = ((target.row - 8) * cellH) + 'px';
    board.appendChild(missile);
    setTimeout(() => {
        if (missile.parentNode) missile.parentNode.removeChild(missile);
        const boom = document.createElement('div');
        boom.className = 'missile-boom';
        boom.style.position = 'absolute';
        boom.style.left = (target.col * cellW) + 'px';
        boom.style.top = (target.row * cellH) + 'px';
        board.appendChild(boom);
        setTimeout(() => { if (boom.parentNode) boom.parentNode.removeChild(boom); }, 600);
    }, 450);
}

// 导弹消灭:导弹从天而降消灭目标
function missileKill(target) {
    // 防护:技能输出型/无普攻目标不可被导弹选中(即使bug选中也不生效)
    if (!target || !hasBasicAttack(target)) { gameState._missileTargeting = false; clearHighlights(); return; }
    // 确认目标成功才扣费(点技能型目标不扣费)
    const missileCard = gameState.battleDeck.find(c => c.missileLaunch);
    const missileCost = gameState._fateFreeSpells ? 0 : (missileCard ? (missileCard.cost || 0) : 0);
    if (gameState.currentTurn === 'red') gameState.redEnergy -= missileCost;
    else gameState.blueEnergy -= missileCost;
    gameState.energySpent[gameState.currentTurn] = (gameState.energySpent[gameState.currentTurn] || 0) + missileCost;
    updateEnergyDisplay();
    // 联机:导弹法术特效同步
    sendSkillFx('spellMissile', null, target.row, target.col);

    gameState._missileTargeting = false;
    clearHighlights();
    const board = document.getElementById('gameBoard');
    // 导弹特效:从天而降
    const missile = document.createElement('div');
    missile.className = 'missile-fx';
    missile.style.position = 'absolute';
    missile.style.left = (target.col * cellW + cellW / 2 - 6) + 'px';
    missile.style.top = ((target.row - 8) * cellH) + 'px';
    board.appendChild(missile);
    setTimeout(() => {
        if (missile.parentNode) missile.parentNode.removeChild(missile);
        // 爆炸圈
        const boom = document.createElement('div');
        boom.className = 'missile-boom';
        boom.style.position = 'absolute';
        boom.style.left = (target.col * cellW) + 'px';
        boom.style.top = (target.row * cellH) + 'px';
        board.appendChild(boom);
        setTimeout(() => { if (boom.parentNode) boom.parentNode.removeChild(boom); }, 500);
        showCritText(target.row, target.col, '命中');
        if (!target._removing && !target.ghost) removeUnit(target);
        // 联机实时同步:导弹消灭结算后立即同步(对方立即看到死亡)
        syncOnlineNow();
    }, 450);
    gameState.selectedUnit = null;
    // 联机实时同步:法术效果立即同步
    syncOnlineNow();
}

// 邪月当空:随机挑8个队友,随机变成花费≥10的卡(带亲卫队的卡召唤亲卫队)
function castEvilMoon(card, row, col) {
    // 联机:邪月法术特效同步
    sendSkillFx('spellMoon', null, row, col);

    const team = gameState.currentTurn;
    const allies = gameState.units.filter(u => u.team === team && !u._removing);
    const picked = allies.sort(() => Math.random() - 0.5).slice(0, 8);
    const pool = cardLibrary.filter(c => c.cost >= 10 && !c.spell); // 排除法术卡
    if (pool.length === 0) { clearHighlights(); gameState.selectedUnit = null; return; }
    picked.forEach(u => {
        const nc = pool[Math.floor(Math.random() * pool.length)];
        transformToCard(u, nc);
    });
    clearHighlights();
    gameState.selectedUnit = null;
    // 联机实时同步:法术效果立即同步
    syncOnlineNow();
}

// 单位变身:保留位置/阵营/id,数值与技能标记换成新卡;带亲卫队的卡召唤亲卫队
function transformToCard(unit, newCard) {
    if (!unit || !newCard) return null;
    const team = unit.team, row = unit.row, col = unit.col, oldId = unit.id;
    // 用新卡重建单位:旧的技能标记(英雄/技能栏/冷却/形态等)全部丢弃
    const nu = createUnitFromCard(newCard, team, row, col);
    nu.id = oldId;
    // 只继承负面/持续状态,不继承任何技能标记
    nu.frozen = !!unit.frozen;
    nu.stunned = !!unit.stunned;
    nu.treeBound = !!unit.treeBound;
    nu.burnTurns = unit.burnTurns || 0;
    nu.poisonTurns = unit.poisonTurns || 0;
    nu.poisonLevel = unit.poisonLevel || 0;
    nu._blindedTurns = unit._blindedTurns || 0;
    nu._revivedOnce = !!unit._revivedOnce;
    const idx = gameState.units.indexOf(unit);
    if (idx >= 0) gameState.units[idx] = nu; else gameState.units.push(nu);
    const cell = gameState.board[row] && gameState.board[row][col];
    if (cell) {
        const oldEl = cell.querySelector(".unit");
        if (oldEl) oldEl.remove();
    }
    renderUnit(nu);
    showCritText(nu.row, nu.col, "邪月");
    // 亲卫队类:召唤(典狱长守卫/雷斯亲卫队/战车)
    if (newCard.summon) summonWardenGuards(nu);
    if (newCard.leisiSpawn) summonLeisiGuards(nu);
    if (newCard.tankSpawn) {
        [[0,-1],[0,1]].forEach(p => {
            const nr = nu.row + p[0], nc = nu.col + p[1];
            if (!isValidPosition(nr, nc)) return;
            if (gameState.units.some(u => u.row === nr && u.col === nc)) return;
            const tank = { id: "tank_" + Date.now() + "_" + Math.random(), name: "战车", attack: 3, maxHp: 6, currentHp: 6, armor: 2, armorPen: 1, moveRange: 99, attackRange: 3, team: nu.team, row: nr, col: nc, artwork: "tank", tank: true, tankMaster: nu.id };
            gameState.units.push(tank);
            renderUnit(tank);
        });
    }
    return nu;
}

// 治疗术:3×3 内友军回3血(不超上限)+ 本回合+1移动
// 治疗法术动画(纯视觉,联机重放用——原版:3×3绿色光效)
function showHealVisual(row, col) {
    const board = document.getElementById('gameBoard');
    if (!board) return;
    const r = 1;
    for (let dr = -r; dr <= r; dr++) {
        for (let dc = -r; dc <= r; dc++) {
            const nr = row + dr, nc = col + dc;
            if (!isValidPosition(nr, nc)) continue;
            const fx = document.createElement('div');
            fx.className = 'heal-fx';
            fx.style.position = 'absolute';
            fx.style.left = (nc * cellW) + 'px';
            fx.style.top = (nr * cellH) + 'px';
            board.appendChild(fx);
            setTimeout(() => { if (fx.parentNode) fx.parentNode.removeChild(fx); }, 2500);
        }
    }
}

function castHealSpell(card, row, col) {
    // 联机:治疗法术特效同步
    sendSkillFx('spellHeal', null, row, col);

    const team = gameState.currentTurn;
    const r = card.healRadius || 1;
    const board = document.getElementById('gameBoard');
    // 绿色治疗光效(3×3)
    for (let dr = -r; dr <= r; dr++) {
        for (let dc = -r; dc <= r; dc++) {
            const nr = row + dr, nc = col + dc;
            if (!isValidPosition(nr, nc)) continue;
            const fx = document.createElement('div');
            fx.className = 'heal-fx';
            fx.style.position = 'absolute';
            fx.style.left = (nc * cellW) + 'px';
            fx.style.top = (nr * cellH) + 'px';
            board.appendChild(fx);
            setTimeout(() => { if (fx.parentNode) fx.parentNode.removeChild(fx); }, 900);
        }
    }
    gameState.units.forEach(u => {
        if (u.team !== team || u._removing) return; // 友方增益可生效(魔法护盾只免疫敌方法术)
        if (Math.max(Math.abs(u.row - row), Math.abs(u.col - col)) <= r) {
            const healed = healUnit(u, card.healAmount || 3, 0, false);
            if (healed > 0) {
                u.currentHp += healed;
                updateUnitHp(u);
                showCritText(u.row, u.col, '+' + healed);
            }
            u._healMove = card.healMove || 1; // +1移动(仅本回合)
        }
    });
    clearHighlights();
    gameState.selectedUnit = null;
    // 联机实时同步:法术效果立即同步
    syncOnlineNow();
}

// 护盾法术:给友军添加可承受4点伤害的护盾(可叠加)
function applyShieldSpell(unit) {
    // 联机:护盾法术特效同步
    sendSkillFx('spellShield', unit);

    unit._shieldHp = (unit._shieldHp || 0) + (4);
    const el = gameState.board[unit.row][unit.col].querySelector('.unit');
    if (el) el.classList.add('guard-shield');
    showHeroDeployText(unit, '+4护盾', '#95a5a6', 1200);
}

// 魔法护盾:免疫所有法术伤害与效果(紫色护盾持续到死亡)
function applyMagicShield(unit) {
    // 联机:魔法护盾特效同步
    sendSkillFx('spellMagicShield', unit);

    unit._magicShield = true;
    const el = gameState.board[unit.row][unit.col].querySelector('.unit');
    if (el) el.classList.add('magic-shield');
    showHeroDeployText(unit, '魔法护盾', '#9b59b6', 1200);
}

// 剩饭法术:进入选友军模式(全图友军标红)
function enterLeftoverTargetMode(card) {
    gameState._leftoverTargeting = true;
    gameState._leftoverCard = card;
    clearHighlights();
    gameState.units.forEach(u => {
        if (u.team !== gameState.currentTurn || u._removing) return;
        gameState.board[u.row][u.col].classList.add('tank-target');
    });
    gameState.selectedUnit = null;
}

// 剩饭加成:攻击+1、生命+1(满血加上限)、技能每段伤害+1,永久生效
function applyLeftover(unit) {
    unit.attack += 1;
    if (unit.currentHp >= unit.maxHp) {
        unit.maxHp += 1;
        unit.currentHp += 1;
    } else {
        unit.currentHp += 1;
    }
    unit._leftoverBuff = (unit._leftoverBuff || 0) + 1;
    updateUnitHp(unit);
    showHeroDeployText(unit, '+1攻+1血', '#e74c3c', 1200);
}

// 大闪电:以生效点为中心5×5内生命值最高的3名敌人受闪电打击(5伤)
function castBigLightning(card, row, col) {
    const team = gameState.currentTurn;
    const r = card.lgtRadius || 2;
    const count = card.lgtCount || 3;
    const dmg = card.lgtDamage || 5;
    const enemies = gameState.units
        .filter(u => u.team !== team && !u.ghost && !u._removing && !u._magicShield && Math.max(Math.abs(u.row - row), Math.abs(u.col - col)) <= r) // 魔法护盾免疫法术
        .sort((a, b) => b.currentHp - a.currentHp);
    const targets = enemies.slice(0, count);
    // 一次一次落雷:每个目标间隔300ms逐道劈下(不再同时落下)
    targets.forEach((t, i) => {
        setTimeout(() => {
            if (t._removing) return;
            showLightningStrike(t);
            let d = Math.max(0, dmg - Math.max(0, (t.armor || 0)));
            if (d > 0 && tryUnitDodge(t)) d = 0;
            t.currentHp -= d;
            updateUnitHp(t);
            showCritText(t.row, t.col, '雷击');
            if (t.currentHp <= 0) removeUnit(t);
        }, i * 300);
    });
    clearHighlights();
    gameState.selectedUnit = null;
}

// 降雷特效:蓝色闪电劈下
function showLightningStrike(target) {
    // 联机:落雷动画同步
    sendSkillFx('lightning', null, target.row, target.col);

    const board = document.getElementById('gameBoard');
    const bolt = document.createElement('div');
    bolt.className = 'lightning-strike';
    bolt.style.position = 'absolute';
    bolt.style.left = (target.col * cellW + cellW / 2 - 4) + 'px';
    bolt.style.top = ((target.row - 5) * cellH) + 'px';
    bolt.style.height = (6 * cellH) + 'px';
    board.appendChild(bolt);
    setTimeout(() => { if (bolt.parentNode) bolt.parentNode.removeChild(bolt); }, 500);
}

// 渔夫黑绳(从渔夫连到当前目标位置)
function drawFisherRope(fx, fy, tx, ty) {
    document.querySelectorAll('.fisher-rope').forEach(r => r.remove());
    const board = document.getElementById('gameBoard');
    const dx = tx - fx, dy = ty - fy;
    const len = Math.sqrt(dx * dx + dy * dy);
    if (len < 1) return;
    const angle = Math.atan2(dy, dx) * 180 / Math.PI;
    const rope = document.createElement('div');
    rope.className = 'fisher-rope';
    rope.style.position = 'absolute';
    rope.style.left = fx + 'px';
    rope.style.top = fy + 'px';
    rope.style.width = len + 'px';
    rope.style.height = '2px';
    rope.style.transform = 'rotate(' + angle + 'deg)';
    rope.style.transformOrigin = '0 0';
    rope.style.background = '#000';
    rope.style.zIndex = '35';
    rope.style.pointerEvents = 'none';
    board.appendChild(rope);
}

// 觉醒皇家卫队:部署6个横向卫兵(每两个之间隔1格),本体不出现
function spawnRoyalGuards(unit) {
    const cols = [unit.col - 5, unit.col - 3, unit.col - 1, unit.col + 1, unit.col + 3, unit.col + 5];
    const used = new Set();
    cols.forEach(c => {
        // 预定格被占/越界时就近找格
        const spot = nearbyFreeSpot(unit.row, c, used, unit.team);
        if (!spot) return;
        used.add(spot.row + ',' + spot.col);
        const g = {
            id: 'royal_guard_' + Date.now() + '_' + Math.random(),
            cardId: 'royal_guard',
            name: '皇家卫兵',
            attack: 3,
            maxHp: 6,
            currentHp: 6,
            armor: 0,
            armorPen: 0,
            moveRange: 5,
            attackRange: 2,
            artwork: 'royal_guard',
            royalGuard: true,
            guardShield: 3,
            team: unit.team,
            row: spot.row,
            col: spot.col
        };
        gameState.units.push(g);
        renderUnit(g);
    });
}

// 小王子:本回合移动>2格时攻击次数归为1;否则用永久叠加值(1→2→3→4→5)
function princeMaxAttacks(unit) {
    if ((gameState.moveUsed[unit.id] || 0) > 2) return 1;
    return unit._princeMax || 1;
}

// 小王子技能:召唤皇家护卫向前冲锋(竖向3×6推敌至终点+3伤),护卫留在场上
function princeSkill(unit) {
    if ((unit._princeSkillCd || 0) > 0) {
        showHeroDeployText(unit, '技能冷却中', '#888888', 1000);
        return;
    }
    unit._princeSkillCd = 2;
    const dir = unit.team === 'red' ? -1 : 1;
    const cols = [unit.col - 1, unit.col, unit.col + 1];
    const proj = r => (r - unit.row) * dir;
    const inPath = u => cols.includes(u.col) && proj(u.row) >= 1 && proj(u.row) <= 6;
    clearHighlights();
    gameState.selectedUnit = null;
    // 造成3点伤害(路径内地面敌人,不可对空)
    gameState.units.slice().forEach(e => {
        if (e.team === unit.team || e.ghost || e._removing || e.flying) return;
        if (inPath(e)) {
            e.currentHp -= 3;
            updateUnitHp(e);
            showCritText(e.row, e.col, '护卫冲锋');
            if (e.currentHp <= 0) removeUnit(e);
        }
    });
    // 幸存敌人 → 计算推挤终点
    const enemies = gameState.units.filter(u => u.team !== unit.team && !u.ghost && !u._removing && !u.flying && inPath(u));
    const STEP = 240; // 每格耗时(越大越慢)
    const res = princeComputePushTargets(unit, dir, enemies, STEP);
    const land = princeGuardLanding(unit, dir, cols, res.occ);
    let maxMs = 0;
    // 护卫冲锋动画(速度=1格/STEP)
    if (land) {
        const gd = (proj(land.row) + 1) * STEP;
        sendSkillFx('princeGuard', unit, land.row, land.col);
        showGuardCharge(unit, dir, land.row, land.col, gd);
        maxMs = Math.max(maxMs, gd);
    }
    // 敌人被推动画:接触即推,速度与护卫一致
    enemies.forEach(e => {
        const t = res.targets.get(e);
        if (!t) return;
        if (t.row === e.row && t.col === e.col) return;
        const delay = (res.starts && res.starts.get(e)) || (proj(e.row) + 1) * STEP;
        const dur = Math.abs(proj(t.row) - proj(e.row)) * STEP;
        animateUnitPush(e, t, delay, dur);
        maxMs = Math.max(maxMs, delay + dur);
    });
    if (land) {
        setTimeout(() => { if (!gameState.gameOver) createPrinceGuard(unit, land.row, land.col); }, (proj(land.row) + 1) * STEP + 80);
    }
    // 动画期间锁定回合切换(避免动画中被强制结束回合导致位置错乱)
    gameState._skillAnimating = true;
    setTimeout(() => { gameState._skillAnimating = false; }, maxMs + 250);
    showHeroDeployText(unit, '皇家护卫!', '#f1c40f', 1500);
}

// 计算皇家护卫推送路径敌人的终点(整列刚性前推:最近者到终点k=6,其余相应推到终点更后方)
function princeComputePushTargets(unit, dir, enemies, stepMs) {
    const proj = r => (r - unit.row) * dir;
    const targets = new Map();
    const starts = new Map();
    const baseOcc = new Set(gameState.units.filter(u => enemies.indexOf(u) < 0).map(u => u.row + ',' + u.col));
    const cellFree = (r, c) => isValidPosition(r, c) && !isBlueBase(r, c) && !isRedBase(r, c) && !baseOcc.has(r + ',' + c);
    const groups = {};
    enemies.forEach(e => { (groups[e.col] = groups[e.col] || []).push(e); });
    Object.keys(groups).forEach(colStr => {
        const col = parseInt(colStr, 10);
        const group = groups[colStr].slice().sort((a, b) => proj(a.row) - proj(b.row)); // 近→远
        const minK = proj(group[0].row);
        const delta = 6 - minK; // 最近者推到终点(k=6)
        group.forEach(e => {
            let tk = proj(e.row) + delta;
            while (tk > minK && !cellFree(unit.row + dir * tk, col)) tk--;
            targets.set(e, { row: unit.row + dir * tk, col: col });
        });
        // 同列同时启动(护卫抵达最近者时),同速同delta移动→保持间距不重叠
        const startMs = (minK + 1) * stepMs;
        group.forEach(e => starts.set(e, startMs));
    });
    const occ = new Set(baseOcc);
    targets.forEach(t => occ.add(t.row + ',' + t.col));
    return { targets, starts, occ };
}

// 逐帧移动补间(避免CSS过渡在某些环境下不触发)
function tweenEl(el, fromLeft, fromTop, toLeft, toTop, delayMs, durMs, onDone) {
    const start = performance.now() + (delayMs || 0);
    const dur = durMs || 1;
    function frame(now) {
        const t = now - start;
        if (t < 0) { requestAnimationFrame(frame); return; }
        const p = Math.min(1, t / dur);
        el.style.left = (fromLeft + (toLeft - fromLeft) * p) + 'px';
        el.style.top = (fromTop + (toTop - fromTop) * p) + 'px';
        if (p < 1) requestAnimationFrame(frame);
        else if (onDone) onDone();
    }
    requestAnimationFrame(frame);
}

// 单位被推挤的位移动画(与护卫冲锋同速滑行)
function animateUnitPush(e, target, delay, dur) {
    const board = document.getElementById('gameBoard');
    const cell = gameState.board[e.row] ? gameState.board[e.row][e.col] : null;
    const el = cell ? cell.querySelector('.unit') : null;
    if (!board || !el) {
        setTimeout(() => { if (!e._removing) { e.row = target.row; e.col = target.col; } }, delay + dur);
        return;
    }
    const fromL = e.col * cellW + cellW / 2, fromT = e.row * cellH + cellH / 2;
    const toL = target.col * cellW + cellW / 2, toT = target.row * cellH + cellH / 2;
    el.style.left = fromL + 'px';
    el.style.top = fromT + 'px';
    el.style.zIndex = '45';
    el.style.transition = 'none';
    board.appendChild(el);
    tweenEl(el, fromL, fromT, toL, toT, delay, dur, () => {
        if (el.parentNode) el.parentNode.removeChild(el);
        if (e._removing) return;
        e.row = target.row;
        e.col = target.col;
        renderUnit(e);
    });
}

// 皇家护卫落点:范围终点最近的可站立格(occ=不可占用格集合)
function princeGuardLanding(unit, dir, cols, occ) {
    occ = occ || new Set();
    for (let k = 6; k >= 1; k--) {
        const r = unit.row + dir * k, c = unit.col;
        if (!isValidPosition(r, c)) continue;
        if (isBlueBase(r, c) || isRedBase(r, c)) continue;
        if (occ.has(r + ',' + c)) continue;
        return { row: r, col: c };
    }
    for (let k = 1; k <= 6; k++) {
        for (const c of cols) {
            const r = unit.row + dir * k;
            if (!isValidPosition(r, c)) continue;
            if (isBlueBase(r, c) || isRedBase(r, c)) continue;
            if (occ.has(r + ',' + c)) continue;
            return { row: r, col: c };
        }
    }
    return null;
}
// 生成皇家护卫单位(留在场上)
function createPrinceGuard(unit, row, col) {
    const g = {
        id: 'prince_guard_' + Date.now() + '_' + Math.random(),
        cardId: 'prince_guard',
        name: '皇家护卫',
        attack: 2,
        maxHp: 6,
        currentHp: 6,
        armor: 1,
        armorPen: 0,
        moveRange: 3,
        attackRange: 2,
        artwork: 'prince_guard',
        team: unit.team,
        row: row,
        col: col
    };
    gameState.units.push(g);
    renderUnit(g);
}
// 皇家护卫冲锋特效:从王子身后1格处冲到落点(有移动过程)
function showGuardCharge(unit, dir, landRow, landCol, duration) {
    const board = document.getElementById('gameBoard');
    if (!board) return;
    const el = document.createElement('div');
    el.className = 'guard-charge art-prince_guard';
    // 用护卫图片图标(与场上护卫一致),不再显示文字
    el.textContent = '';
    el.style.position = 'absolute';
    el.style.width = cellW + 'px';
    el.style.height = cellH + 'px';
    el.style.zIndex = '42';
    const startR = unit.row - dir, startC = unit.col;
    const fromL = startC * cellW, fromT = startR * cellH;
    const toL = landCol * cellW, toT = landRow * cellH;
    el.style.left = fromL + 'px';
    el.style.top = fromT + 'px';
    board.appendChild(el);
    tweenEl(el, fromL, fromT, toL, toT, 0, duration, () => { el.remove(); });
}

// 皇家卫兵护盾视觉
function updateGuardShieldVisual(unit) {
    const el = gameState.board[unit.row][unit.col].querySelector('.unit');
    if (!el) return;
    if (unit.guardShield > 0) el.classList.add('guard-shield');
    else el.classList.remove('guard-shield');
}

// 精英骑士:双击释放技能--7×7金色法阵(释放时范围内敌人被嘲讽:骑士死亡前只能攻击骑士)+3伤护盾;冷却2个己方回合;法阵视觉只显示1回合
function activateEliteKnightSkill(k) {
    if (k._tauntSkillCd) return;
    k._tauntActive = true;
    k._knightShield = 3;
    k._tauntSkillCd = 2;
    // 金铲铲:嘲讽只持续 4 秒
    if (gameState.gbMode) k._gbTauntUntil = Date.now() + 4000;
    // 快照:释放时7×7范围内的敌人被嘲讽(永久直到骑士死亡,无论骑士移动到哪里)
    k._tauntedIds = [];
    gameState.units.forEach(u => {
        if (u.team === k.team || u.ghost || u._removing) return;
        if (Math.max(Math.abs(u.row - k.row), Math.abs(u.col - k.col)) <= 3) k._tauntedIds.push(u.id);
    });
    // 法阵视觉(仅本回合显示)
    gameState.knightZones = gameState.knightZones.filter(z => z.owner !== k.id);
    gameState.knightZones.push({ row: k.row, col: k.col, owner: k.id });
    renderKnightZones();
    const el = gameState.board[k.row][k.col].querySelector('.unit');
    if (el) el.classList.add('guard-shield');
    clearHighlights();
    gameState.selectedUnit = null;
    // 联机实时同步:技能释放后立即同步(对面实时可见)
    syncOnlineNow();
}

// 精英骑士法阵渲染(金色 7×7)
function renderKnightZones() {
    document.querySelectorAll('.knight-zone').forEach(el => el.classList.remove('knight-zone'));
    gameState.knightZones.forEach(z => {
        for (let dr = -3; dr <= 3; dr++) {
            for (let dc = -3; dc <= 3; dc++) {
                const nr = z.row + dr, nc = z.col + dc;
                if (isValidPosition(nr, nc)) gameState.board[nr][nc].classList.add('knight-zone');
            }
        }
    });
}

// 嘲讽判定:返回该单位必须攻击的精英骑士(释放技能时被嘲讽的敌人,永久直到骑士死亡)
function getTaunter(unit) {
    for (const k of gameState.units) {
        if (!k.eliteKnight || !k._tauntActive || k._removing) continue;
        if (k._gbTauntUntil && Date.now() >= k._gbTauntUntil) {
            k._gbTauntUntil = 0;
            k._tauntActive = false;
            continue;
        }
        if (k.team === unit.team) continue;
        if (k._tauntedIds && k._tauntedIds.includes(unit.id)) return k;
    }
    return null;
}

// 尤格萨隆:双击弹技能选择框
function openYoggSkillModal(yogg) {
    gameState._yoggSelected = yogg;
    document.getElementById('yoggSkill1Btn').disabled = !!(yogg._yoggSkill1Used);
    document.getElementById('yoggSkill2Btn').disabled = !!(yogg._yoggSkill2Used);
    document.getElementById('yoggSkill3Btn').disabled = !!(yogg._yoggSkill3Used);
    document.getElementById('yoggSkillModal').classList.remove('hidden');
}
function closeYoggSkillModalFunc() {
    document.getElementById('yoggSkillModal').classList.add('hidden');
    gameState._yoggSelected = null;
}
// 触须攒聚:获得混乱触须手牌(加入部署栏第11张卡);若手牌已选过触须,则接下来3个触须花费为0
function yoggSkill3(yogg) {
    yogg._yoggSkill3Used = 1;
    yogg._yoggSkillUsedThisTurn = true;
    showHeroDeployText(yogg, '触须攒聚', '#8e44ad', 2000);
    const tentacle = cardLibrary.find(c => c.id === 'chaos_tentacle');
    const hadTentacle = !!gameState.battleDeck && gameState.battleDeck.some(c => c.id === 'chaos_tentacle');
    if (tentacle) {
        if (!hadTentacle) gameState.battleDeck.push(tentacle);
        // 触须必须进入当前手牌,否则部署框过滤手牌时看不到
        if (gameState.handIds && !gameState.handIds.includes('chaos_tentacle')) gameState.handIds.push('chaos_tentacle');
    }
    // 之前已经拿到过触须:接下来 3 个触须免费
    if (hadTentacle) gameState._freeTentacles = 3;
    clearHighlights();
    gameState.selectedUnit = null;
    // 技能用完后:随机释放两个法术
    setTimeout(() => yoggCastRandomSpells(yogg), 300);
    // 联机实时同步:技能释放后立即同步(对面实时可见)
    syncOnlineNow();
}

// 混沌统治:选敌模式(全图敌方单位标红)
function enterYoggChaosMode(yogg) {
    closeYoggSkillModalFunc();
    clearHighlights();
    yogg._yoggChaosTargeting = true;
    gameState.units.forEach(u => {
        if (u.team === yogg.team || u.ghost || u._removing) return;
        gameState.board[u.row][u.col].classList.add('tank-target');
    });
}
// 混沌统治:保留数值变为己方,移动到导演前方一格
function yoggChaos(yogg, target) {
    yogg._yoggChaosTargeting = false;
    yogg._yoggSkill1Used = 1;
    yogg._yoggSkillUsedThisTurn = true;
    showHeroDeployText(yogg, '混沌统治', '#27ae60', 2000);
    const dir = yogg.team === 'red' ? -1 : 1;
    let landR = yogg.row + dir, landC = yogg.col;
    if (!isValidPosition(landR, landC) || gameState.units.some(u => u.id !== target.id && u.row === landR && u.col === landC)) {
        let found = false;
        for (let rr = 1; rr <= 4 && !found; rr++) {
            for (let dr2 = -rr; dr2 <= rr && !found; dr2++) {
                for (let dc2 = -rr; dc2 <= rr && !found; dc2++) {
                    if (Math.max(Math.abs(dr2), Math.abs(dc2)) !== rr) continue;
                    const lr = yogg.row + dr2, lc = yogg.col + dc2;
                    if (!isValidPosition(lr, lc)) continue;
                    if (gameState.units.some(u => u.id !== target.id && u.row === lr && u.col === lc)) continue;
                    if (isBlueBase(lr, lc) || isRedBase(lr, lc)) continue;
                    landR = lr; landC = lc; found = true;
                }
            }
        }
    }
    target.team = yogg.team; // 保留数值,仅改变阵营
    target.row = landR;
    target.col = landC;
    renderUnit(target);
    clearHighlights();
    gameState.selectedUnit = null;
    // 技能用完后:随机释放两个法术
    setTimeout(() => yoggCastRandomSpells(yogg), 300);
}
// 诱引狂乱:敌方单位互相攻击(每个攻击一次),计算最大化击杀
function yoggFrenzy(yogg) {
    yogg._yoggSkill2Used = 1;
    yogg._yoggSkillUsedThisTurn = true;
    showHeroDeployText(yogg, '诱引狂乱', '#2ecc71', 2000);
    const enemyTeam = yogg.team === 'red' ? 'blue' : 'red';
    const acted = new Set(); // 已攻击过的敌人(每人只能攻击一次)
    const canHit = (a, x) => {
        if (x.team !== enemyTeam || x._removing || x.id === a.id) return false;
        if (x.flying && !canHitAirUnit(a)) return false;
        return Math.max(Math.abs(x.row - a.row), Math.abs(x.col - a.col)) <= (a.attackRange || 1);
    };
    const applyAttack = (a, t) => {
        const dmg = Math.max(0, (a.attack || 0) - Math.max(0, (t.armor || 0) - (a.armorPen || 0)));
        t.currentHp -= dmg;
        updateUnitHp(t);
        showCritText(t.row, t.col, '狂乱');
        if (t.currentHp <= 0) { removeUnit(t); }
    };
    // 迭代指派:优先让攻击力最低的能一击击杀者行动(保留高攻);无人可杀时高攻磨血(为后续创造击杀)
    for (let pass = 0; pass < 60; pass++) {
        const attackers = gameState.units.filter(u => u.team === enemyTeam && !u._removing && !acted.has(u.id));
        if (attackers.length === 0) break;
        // 1. 可一击击杀:选攻击力最低的击杀者(目标选射程内血量最低的可杀目标)
        let bestKill = null;
        attackers.forEach(a => {
            let t = null, minHp = Infinity;
            gameState.units.forEach(x => {
                if (!canHit(a, x)) return;
                const dmg = Math.max(0, (a.attack || 0) - Math.max(0, (x.armor || 0) - (a.armorPen || 0)));
                if (dmg >= x.currentHp && x.currentHp < minHp) { t = x; minHp = x.currentHp; }
            });
            if (t && (!bestKill || (a.attack || 0) < (bestKill.attacker.attack || 0))) bestKill = { attacker: a, target: t };
        });
        if (bestKill) {
            applyAttack(bestKill.attacker, bestKill.target);
            acted.add(bestKill.attacker.id);
            continue;
        }
        // 2. 无人可杀:最高攻击力者磨血(打射程内血量最低目标)
        let bestGrind = null;
        attackers.forEach(a => {
            let t = null, minHp = Infinity;
            gameState.units.forEach(x => {
                if (!canHit(a, x)) return;
                if (x.currentHp < minHp) { t = x; minHp = x.currentHp; }
            });
            if (t && (!bestGrind || (a.attack || 0) > (bestGrind.attacker.attack || 0))) bestGrind = { attacker: a, target: t };
        });
        if (bestGrind) {
            applyAttack(bestGrind.attacker, bestGrind.target);
            acted.add(bestGrind.attacker.id);
            continue;
        }
        break;
    }
    clearHighlights();
    gameState.selectedUnit = null;
    // 技能用完后:随机释放两个法术
    setTimeout(() => yoggCastRandomSpells(yogg), 300);
}

// 大雪怪:每受1伤在周围3×3召唤一个冰雪精灵
function spawnIceSprites(unit, damage) {
    for (let dmg = 0; dmg < damage; dmg++) {
        const dirs = [[-1,-1],[-1,0],[-1,1],[0,-1],[0,1],[1,-1],[1,0],[1,1]];
        const shuffled = dirs.sort(() => Math.random() - 0.5);
        for (const [dr, dc] of shuffled) {
            const nr = unit.row + dr, nc = unit.col + dc;
            if (!isValidPosition(nr, nc)) continue;
            if (gameState.units.some(u => u.row === nr && u.col === nc)) continue;
            if (isBlueBase(nr, nc) || isRedBase(nr, nc)) continue;
            const sprite = {
                id: 'sprite_' + Date.now() + '_' + Math.random(),
                name: '冰雪精灵', attack: 1, maxHp: 1, currentHp: 1,
                moveRange: 11, attackRange: 2, team: unit.team,
                row: nr, col: nc, artwork: 'ice-sprite', freeze: true, oneShot: true,
                armor: 0
            };
            gameState.units.push(sprite);
            renderUnit(sprite);
            break;
        }
    }
}

// 混乱触须/导演:随机释放法术(伤害类→随机敌人,增益类→随机队友;按字段自动分类,新法术自动纳入)
function castRandomSpell(spellCard, caster) {
    const team = caster.team;
    const allies = gameState.units.filter(u => u.team === team && !u._removing);
    const enemies = gameState.units.filter(u => u.team !== team && !u.ghost && !u._removing);
    // 伤害类:带 spellDamage/logDamage/lgtDamage/missileLaunch 字段的法术;其余为增益类
    const isDamage = !!(spellCard.spellDamage || spellCard.logDamage || spellCard.lgtDamage || spellCard.missileLaunch || spellCard.rollingStone);
    if (isDamage) {
        if (!enemies.length) return;
        if (spellCard.missileLaunch) {
            // 导弹:随机消灭一个攻击力≥5的敌人
            const valid = enemies.filter(e => (e.attack || 0) >= 5);
            if (!valid.length) return;
            const t = valid[Math.floor(Math.random() * valid.length)];
            if (!t._removing && !t.ghost) removeUnit(t);
            return;
        }
        if (spellCard.rollingStone) {
            // 滚石:随机消灭一个攻击力≤2的敌人
            const valid = enemies.filter(e => (e.attack || 0) <= 2);
            if (!valid.length) return;
            const t = valid[Math.floor(Math.random() * valid.length)];
            if (!t._removing && !t.ghost) removeUnit(t);
            return;
        }
        const t = enemies[Math.floor(Math.random() * enemies.length)];
        if (spellCard.log) castLogSpell(spellCard, t.row, t.col);
        else if (spellCard.bigLightning) castBigLightning(spellCard, t.row, t.col);
        else castSpell(spellCard, t.row, t.col); // 火球等
    } else {
        if (!allies.length) return;
        const t = allies[Math.floor(Math.random() * allies.length)];
        if (spellCard.rage) castRageSpell(spellCard, t.row, t.col);
        else if (spellCard.leftover) applyLeftover(t);
        else if (spellCard.stoneWall) applyStoneWall(t);
        else if (spellCard.heal) castHealSpell(spellCard, t.row, t.col);
        else if (spellCard.magicShield) applyMagicShield(t);
        else if (spellCard.evilMoon) castEvilMoon(spellCard, t.row, t.col);
        else if (spellCard.shieldSpell) applyShieldSpell(t);
        else castSpell(spellCard, t.row, t.col); // 兜底:以友军位置施放
    }
}

// 导演:技能用完后随机释放两个法术(增益→随机友军,伤害→随机敌人)
function yoggCastRandomSpells(yogg) {
    const spells = cardLibrary.filter(c => c.spell);
    if (!spells.length) return;
    for (let i = 0; i < 2; i++) {
        const s = spells[Math.floor(Math.random() * spells.length)];
        castRandomSpell(s, yogg);
    }
}

// 特斯拉电磁塔:从地底现形时释放5×5紫色电圈(从中心扩散,触碰敌人3伤)
function teslaEmergence(unit) {
    const board = document.getElementById('gameBoard');
    const ring = document.createElement('div');
    ring.className = 'tesla-ring';
    ring.style.position = 'absolute';
    const w = 5 * cellW, h = 5 * cellH;
    ring.style.left = ((unit.col - 2) * cellW) + 'px';
    ring.style.top = ((unit.row - 2) * cellH) + 'px';
    ring.style.width = w + 'px';
    ring.style.height = h + 'px';
    board.appendChild(ring);
    setTimeout(() => { if (ring.parentNode) ring.parentNode.removeChild(ring); }, 700);
    // 电圈扩散触碰敌人:3伤
    setTimeout(() => {
        gameState.units.forEach(e => {
            if (e.team === unit.team || e.ghost || e._removing) return;
            if (Math.max(Math.abs(e.row - unit.row), Math.abs(e.col - unit.col)) <= 2) {
                const dmg = Math.max(0, 3 - Math.max(0, (e.armor || 0)));
                e.currentHp -= dmg;
                updateUnitHp(e);
                showCritText(e.row, e.col, '电圈');
                if (e.currentHp <= 0) removeUnit(e);
            }
        });
    }, 300);
}

// 滚木连锁击退:沿滚动方向推1格(推土机式--挡路的敌人一起被推;霸体/建筑/魔法护盾/阴兵挡路则停止)
function logPushChain(unit, dir) {
    const chain = [unit];
    let blocked = false;
    for (let i = 0; i < 8; i++) {
        const front = chain[chain.length - 1];
        const nr = front.row + dir, nc = front.col;
        if (!isValidPosition(nr, nc)) { blocked = true; break; }
        if (isBlueBase(nr, nc) || isRedBase(nr, nc)) { blocked = true; break; }
        const blocker = gameState.units.find(u => u.row === nr && u.col === nc && !u._removing);
        if (blocker) {
            if (blocker.ghost || blocker.building || blocker._magicShield || isImmuneToKnockback(blocker)) { blocked = true; break; }
            chain.push(blocker);
            continue;
        }
        break;
    }
    if (blocked) return;
    for (let i = chain.length - 1; i >= 0; i--) {
        const u = chain[i];
        const oc = gameState.board[u.row][u.col];
        const el = oc ? oc.querySelector('.unit') : null;
        const nr = u.row + dir;
        if (el && oc && gameState.board[nr]) {
            oc.removeChild(el);
            gameState.board[nr][u.col].appendChild(el);
        }
        u.row = nr;
    }
}

// 天鹰火炮:敌方累计消耗25能量后开启
function checkEagleArtillery() {
    gameState.units.forEach(u => {
        if (!u.eagleArtillery || u._eagleActive) return;
        const enemySpent = gameState.energySpent[u.team === 'red' ? 'blue' : 'red'] || 0;
        if (enemySpent >= 25) {
            u._eagleActive = true;
            u._eagleAttacks = 0;
            if (window.playSfx) window.playSfx('eagle_activate');
            showHeroDeployText(u, '天鹰火炮已开启', '#000', 2000);
        }
    });
}

// 天鹰火炮:双击进入攻击模式(全图敌人标红,自身5×5盲区)
// 天鹰火炮:双击进入攻击模式(全图选点,可点空格/友军格;自身5×5盲区)
function enterEagleTargetMode(eagle) {
    clearHighlights();
    eagle._eagleTargeting = true;
    markEagleTargets(eagle);
}
function markEagleTargets(eagle) {
    for (let r = 0; r < BOARD_ROWS; r++) {
        for (let c = 0; c < BOARD_COLS; c++) {
            if (isBlueBase(r, c) || isRedBase(r, c)) continue;
            // 盲区:自身5×5内不可攻击
            if (Math.max(Math.abs(r - eagle.row), Math.abs(c - eagle.col)) <= 2) continue;
            gameState.board[r][c].classList.add('tank-target');
        }
    }
}

// 天鹰火炮攻击:红色炮弹冲向天空 → 2 秒后从目标格上空落下 → 炮火爆炸
function eagleArtilleryAttack(eagle, target) {
    eagle._eagleAttacks = (eagle._eagleAttacks || 0) + 1;
    clearHighlights();
    sendSkillFx('eagleStrike', eagle, target.row, target.col);
    showEagleStrikeSequence({ row: eagle.row, col: eagle.col }, { row: target.row, col: target.col }, () => {
        applyEagleBarrage(eagle, target);
    });
    // 每回合可攻击 3 次:次数未用完时保留选点状态,可以连续开炮
    if ((eagle._eagleAttacks || 0) < 3) {
        eagle._eagleTargeting = true;
        gameState.selectedUnit = eagle;
        markEagleTargets(eagle);
    } else {
        eagle._eagleTargeting = false;
        gameState.selectedUnit = null;
    }
}

// 炮弹飞行:先向上冲入天空消失,2 秒后从目标格上方落下
function showEagleStrikeSequence(from, to, onHit) {
    const board = document.getElementById('gameBoard');
    if (!board) { if (onHit) onHit(); return; }
    const fx = from.col * cellW + cellW / 2;
    const fy = from.row * cellH + cellH / 2;
    // ① 红色圆形炮弹垂直向上飞,飞出棋盘后消失
    if (window.playSfx) window.playSfx('eagle_fire');
    const up = document.createElement('div');
    up.className = 'eagle-shell';
    up.style.left = (fx - 6) + 'px';
    up.style.top = (fy - 6) + 'px';
    board.appendChild(up);
    requestAnimationFrame(() => {
        requestAnimationFrame(() => {
            up.style.transform = 'translateY(-' + (fy + 90) + 'px)';
            up.style.opacity = '0';
        });
    });
    setTimeout(() => { if (up.parentNode) up.remove(); }, 700);
    // ② 2 秒后从目标格上空垂直落下
    setTimeout(() => {
        const tx = to.col * cellW + cellW / 2;
        const ty = to.row * cellH + cellH / 2;
        const fall = document.createElement('div');
        fall.className = 'eagle-shell';
        fall.style.left = (tx - 6) + 'px';
        fall.style.top = (ty - 300) + 'px';
        fall.style.transition = 'top 0.42s cubic-bezier(0.35, 0, 0.9, 0.5)';
        board.appendChild(fall);
        requestAnimationFrame(() => {
            requestAnimationFrame(() => { fall.style.top = (ty - 6) + 'px'; });
        });
        setTimeout(() => { if (fall.parentNode) fall.remove(); }, 480);
        setTimeout(() => { if (window.playSfx) window.playSfx('eagle_impact'); if (onHit) onHit(); }, 430);
    }, 2000);
}

// 炮火爆炸:5×5 火球 + 冲击环 + 火星 + 上升浓烟
function showEagleBarrageFX(row, col) {
    const board = document.getElementById('gameBoard');
    if (!board) return;
    const cx = col * cellW + cellW / 2;
    const cy = row * cellH + cellH / 2;
    const wrap = document.createElement('div');
    wrap.className = 'eagle-boom';
    wrap.style.left = (cx - 2.5 * cellW) + 'px';
    wrap.style.top = (cy - 2.5 * cellH) + 'px';
    wrap.style.width = (5 * cellW) + 'px';
    wrap.style.height = (5 * cellH) + 'px';
    wrap.innerHTML = '<div class="eagle-boom-flash"></div>' +
        '<div class="eagle-boom-core"></div>' +
        '<div class="eagle-boom-ring"></div>' +
        '<div class="eagle-boom-ring second"></div>';
    for (let i = 0; i < 9; i++) {
        const fire = document.createElement('div');
        fire.className = 'eagle-fire';
        fire.style.left = (18 + Math.random() * 64) + '%';
        fire.style.top = (18 + Math.random() * 64) + '%';
        fire.style.width = (12 + Math.random() * 16) + 'px';
        fire.style.height = fire.style.width;
        fire.style.animationDelay = (Math.random() * 0.12) + 's';
        wrap.appendChild(fire);
    }
    for (let i = 0; i < 7; i++) {
        const smoke = document.createElement('div');
        smoke.className = 'eagle-smoke';
        smoke.style.left = (14 + Math.random() * 70) + '%';
        smoke.style.top = (24 + Math.random() * 50) + '%';
        smoke.style.animationDelay = (0.08 + Math.random() * 0.25) + 's';
        wrap.appendChild(smoke);
    }
    for (let i = 0; i < 12; i++) {
        const spark = document.createElement('div');
        spark.className = 'eagle-spark';
        const ang = Math.random() * Math.PI * 2;
        const dist = 18 + Math.random() * 46;
        spark.style.left = '50%';
        spark.style.top = '50%';
        spark.style.setProperty('--dx', (Math.cos(ang) * dist).toFixed(1) + 'px');
        spark.style.setProperty('--dy', (Math.sin(ang) * dist).toFixed(1) + 'px');
        spark.style.animationDelay = (Math.random() * 0.1) + 's';
        wrap.appendChild(spark);
    }
    board.appendChild(wrap);
    setTimeout(() => { if (wrap.parentNode) wrap.remove(); }, 1500);
}

// 结算:目标格 5×5 内敌人受 4 伤
function applyEagleBarrage(eagle, target) {
    showEagleBarrageFX(target.row, target.col);
    const hitDmg = eagle._crogDebuffed ? 1 : 4;
    gameState.units.slice().forEach(u => {
        if (u.team === eagle.team || u.ghost || u._removing) return;
        if (Math.max(Math.abs(u.row - target.row), Math.abs(u.col - target.col)) <= 2) {
            const dmg = Math.max(0, hitDmg - Math.max(0, (u.armor || 0)));
            u.currentHp -= dmg;
            updateUnitHp(u);
            showCritText(u.row, u.col, '炮击');
            if (u.currentHp <= 0) removeUnit(u);
        }
    });
    syncOnlineNow();
}

// ===== 吕布技能栏 =====
function openLvbuSkillModal(lvbu) {
    gameState._lvbuSelected = lvbu;
    document.getElementById('lvbuSkill1Btn').disabled = !!(lvbu._lvbuS1Used);
    document.getElementById('lvbuSkill2Btn').disabled = !!(lvbu._lvbuS2Used);
    document.getElementById('lvbuSkill3Btn').disabled = !!(lvbu._lvbuS3Used);
    document.getElementById('lvbuSkillModal').classList.remove('hidden');
}
function closeLvbuSkillModalFunc() {
    document.getElementById('lvbuSkillModal').classList.add('hidden');
    gameState._lvbuSelected = null;
}

// 技能1 方天画斩:前方2×3(前两行×中间3列)敌人3伤 + 附魔(真伤,无视护甲护盾)
function lvbuSkill1(lvbu) {
    // 联机:方天画斩动画同步
    sendSkillFx('lvbuSweep', lvbu);
    showLvbuS1Fx(lvbu);

    lvbu._lvbuS1Used = 1;
    closeLvbuSkillModalFunc();
    const dir = lvbu.team === 'red' ? -1 : 1;
    let hit = false;
    for (let d = 1; d <= 2; d++) {
        for (let dc = -1; dc <= 1; dc++) {
            const nr = lvbu.row + dir * d, nc = lvbu.col + dc;
            if (!isValidPosition(nr, nc)) continue;
            const u = gameState.units.find(x => x.row === nr && x.col === nc);
            if (u && u.team !== lvbu.team && !u.ghost && !u._removing) {
                const dmg = Math.max(0, 3 - Math.max(0, (u.armor || 0)));
                u.currentHp -= dmg;
                updateUnitHp(u);
                showCritText(u.row, u.col, '画斩');
                if (u.currentHp <= 0) removeUnit(u);
                hit = true;
            }
        }
    }
    // 附魔:命中敌人则附魔(后续所有攻击真伤);未命中不附魔
    if (hit) {
        lvbu._enchant = true;
        lvbu._enchantTurns = 2;
    }
    showHeroDeployText(lvbu, '方天画斩', '#c0392b', 1200);
    clearHighlights();
    gameState.selectedUnit = null;
}

// 技能2 贪狼之握:前方3×3汲取1伤 + 每吸1个+2护盾(最多6个)
function lvbuSkill2(lvbu) {
    // 联机:贪狼之握动画同步
    sendSkillFx('lvbuSlash', lvbu);

    lvbu._lvbuS2Used = 1;
    closeLvbuSkillModalFunc();
    const dir = lvbu.team === 'red' ? -1 : 1;
    let count = 0;
    for (let d = 1; d <= 3; d++) {
        for (let dc = -1; dc <= 1; dc++) {
            const nr = lvbu.row + dir * d, nc = lvbu.col + dc;
            if (!isValidPosition(nr, nc)) continue;
            const u = gameState.units.find(x => x.row === nr && x.col === nc);
            if (u && u.team !== lvbu.team && !u.ghost && !u._removing) {
                u.currentHp -= 1;
                updateUnitHp(u);
                showCritText(u.row, u.col, '汲取');
                if (u.currentHp <= 0) removeUnit(u);
                count++;
            }
        }
    }
    if (count > 0) {
        lvbu._lvbuShield = (lvbu._lvbuShield || 0) + Math.min(6, count) * 2;
        const el = gameState.board[lvbu.row][lvbu.col].querySelector('.unit');
        if (el) el.classList.add('guard-shield');
    }
    showHeroDeployText(lvbu, '贪狼之握', '#8e44ad', 1200);
    clearHighlights();
    gameState.selectedUnit = null;
}

// 技能3 神魔降世:7格内选择释放点 → 跳圆心,5径圆(切比雪夫≤2)内敌人4伤,圈内护甲+1,圈持续到敌方回合结束
function enterLvbuLanding(lvbu) {
    closeLvbuSkillModalFunc();
    clearHighlights();
    lvbu._lvbuLanding = true;
    for (let r = 0; r < BOARD_ROWS; r++) {
        for (let c = 0; c < BOARD_COLS; c++) {
            if (isBlueBase(r, c) || isRedBase(r, c)) continue;
            if (Math.max(Math.abs(r - lvbu.row), Math.abs(c - lvbu.col)) <= 7) {
                gameState.board[r][c].classList.add('tank-target');
            }
        }
    }
}

// 神魔降世落地动画(纯视觉,联机重放用——原版:红色范围+白色旋转特效)
function showLvbuLandingVisual(row, col) {
    for (let dr = -2; dr <= 2; dr++) {
        for (let dc = -2; dc <= 2; dc++) {
            const nr = row + dr, nc = col + dc;
            if (isValidPosition(nr, nc)) gameState.board[nr][nc].classList.add('lvbu-zone');
        }
    }
    setTimeout(() => {
        for (let dr = -2; dr <= 2; dr++) {
            for (let dc = -2; dc <= 2; dc++) {
                const nr = row + dr, nc = col + dc;
                if (isValidPosition(nr, nc)) gameState.board[nr][nc].classList.remove('lvbu-zone');
            }
        }
    }, 1500);
    if (typeof showLvbuStompFX === 'function') showLvbuStompFX(row, col);
}

function lvbuLanding(lvbu, row, col) {
    // 联机:神魔降世动画同步
    sendSkillFx('lvbuLanding', lvbu, row, col);
    lvbu._lvbuLanding = false;
    lvbu._lvbuS3Used = 1;
    clearHighlights();
    gameState.selectedUnit = null;
    const board = document.getElementById('gameBoard');
    // 红色圆范围显示(直径5:切比雪夫≤2)
    for (let dr = -2; dr <= 2; dr++) {
        for (let dc = -2; dc <= 2; dc++) {
            const nr = row + dr, nc = col + dc;
            if (isValidPosition(nr, nc)) gameState.board[nr][nc].classList.add('lvbu-zone');
        }
    }
    // 落地后:攻击 + 白色旋转特效 + 圈内护甲+1
    const doLand = () => {
        lvbu.row = row; lvbu.col = col;
        renderUnit(lvbu);
        // 落地:红色八戟插地 + 一圈红色劈砍
        showLvbuStompFX(row, col);
        showLvbuSpinSlash(row, col);
        // 圆圈内敌人4伤
        gameState.units.slice().forEach(u => {
            if (u.team === lvbu.team || u.ghost || u._removing) return;
            if (Math.max(Math.abs(u.row - row), Math.abs(u.col - col)) <= 2) {
                const dmg = Math.max(0, 4 - Math.max(0, (u.armor || 0)));
                u.currentHp -= dmg;
                updateUnitHp(u);
                showCritText(u.row, u.col, '神魔降世');
                if (u.currentHp <= 0) removeUnit(u);
            }
        });
        // 圈内护甲+1(持续到敌方回合结束)
        lvbu._lvbuZoneArmor = true;
        lvbu.armor = (lvbu.armor || 0) + 1;
        showHeroDeployText(lvbu, '神魔降世', '#c0392b', 1200);
    };
    // 跳跃动画:吕布从原位跳到圆心(减速清晰可见)
    const oldCell = gameState.board[lvbu.row][lvbu.col];
    const el = oldCell ? oldCell.querySelector('.unit') : null;
    if (el) {
        const fromRow = lvbu.row, fromCol = lvbu.col;
        oldCell.removeChild(el);
        el.style.position = 'absolute';
        el.style.zIndex = '45';
        el.style.pointerEvents = 'none';
        el.style.left = (fromCol * cellW) + 'px';
        el.style.top = (fromRow * cellH) + 'px';
        el.style.animation = 'lvbuJump 0.7s ease-in-out';
        board.appendChild(el);
        void el.offsetLeft; // 强制 reflow,确保初始位置渲染后再启动过渡
        el.style.transition = 'left 0.7s ease-in, top 0.7s ease-in';
        requestAnimationFrame(() => {
            el.style.left = (col * cellW) + 'px';
            el.style.top = (row * cellH) + 'px';
        });
        setTimeout(() => {
            el.style.cssText = '';
            if (el.parentNode) el.parentNode.removeChild(el);
            gameState.board[row][col].appendChild(el);
            doLand();
        }, 720);
    } else {
        doLand();
    }
}

// 吕布一技能:方天画戟从左到右横扫,半圆红色月牙覆盖前方范围
function showLvbuS1Fx(lvbu) {
    const board = document.getElementById("gameBoard");
    if (!board || !lvbu) return;
    const dir = lvbu.team === "red" ? -1 : 1;
    const w = 3.2 * cellW, h = 2.3 * cellH;
    const beam = document.createElement("div");
    beam.className = "lvbu-sweep" + (dir > 0 ? " lvbu-sweep-down" : "");
    beam.style.left = ((lvbu.col - 1.1) * cellW) + "px";
    beam.style.top = (dir < 0 ? (lvbu.row - 2.2) * cellH : (lvbu.row + 0.2) * cellH) + "px";
    beam.style.width = w + "px";
    beam.style.height = h + "px";
    beam.style.clipPath = "inset(0 100% 0 0)";
    beam.style.transition = "clip-path 0.45s linear, opacity 0.25s ease-out";
    board.appendChild(beam);
    setTimeout(() => { beam.style.clipPath = "inset(0 0 0 0)"; }, 30);
    setTimeout(() => { beam.style.opacity = "0"; }, 520);
    setTimeout(() => beam.remove(), 800);
    // 方天画戟从左侧扫到右侧
    const hal = document.createElement("div");
    hal.className = "lvbu-sweep-halberd";
    hal.style.left = ((lvbu.col + 0.5) * cellW) + "px";
    hal.style.top = ((lvbu.row + 0.5 + (dir < 0 ? -0.45 : 0.45)) * cellH) + "px";
    const a0 = dir < 0 ? -150 : 150;
    const a1 = dir < 0 ? -30 : 30;
    hal.style.transform = "rotate(" + a0 + "deg)";
    board.appendChild(hal);
    setTimeout(() => { hal.style.transform = "rotate(" + a1 + "deg)"; }, 30);
    setTimeout(() => hal.remove(), 700);
}

// 吕布三技能落地:刀气绕身转一整圈(不显示戟本体)
function showLvbuSpinSlash(row, col) {
    const board = document.getElementById("gameBoard");
    if (!board) return;
    const cx = col * cellW + cellW / 2;
    const cy = row * cellH + cellH / 2;
    const size = 7 * Math.max(cellW, cellH);
    for (let k = 0; k < 2; k++) {
        const arc = document.createElement("div");
        arc.className = "lvbu-spin-arc";
        arc.style.width = size + "px";
        arc.style.height = size + "px";
        arc.style.left = (cx - size / 2) + "px";
        arc.style.top = (cy - size / 2) + "px";
        arc.style.zIndex = "45";
        arc.style.animationDelay = (k * 0.06) + "s";
        if (k === 1) arc.style.opacity = "0.75";
        board.appendChild(arc);
        setTimeout(() => arc.remove(), 1400);
    }
}

// 吕布三技能落地:一圈八道红色劈砍 + 冲击环
function showLvbuImpactSlash(row, col) {
    const board = document.getElementById("gameBoard");
    if (!board) return;
    const cx = col * cellW + cellW / 2;
    const cy = row * cellH + cellH / 2;
    // 扩散冲击环(覆盖5×5)
    const ring = document.createElement("div");
    ring.className = "lvbu-impact-ring";
    const rw = 5 * cellW, rh = 5 * cellH;
    ring.style.width = rw + "px";
    ring.style.height = rh + "px";
    ring.style.left = (cx - rw / 2) + "px";
    ring.style.top = (cy - rh / 2) + "px";
    ring.style.zIndex = "45";
    board.appendChild(ring);
    setTimeout(() => ring.remove(), 700);
    // 一圈八道劈砍刀光
    for (let i = 0; i < 8; i++) {
        const ang = i * 45;
        const arc = document.createElement("div");
        arc.className = "lvbu-slash-arc";
        arc.style.setProperty("--arc-rot", ang + "deg");
        arc.style.left = cx + "px";
        arc.style.top = cy + "px";
        arc.style.zIndex = "46";
        board.appendChild(arc);
        setTimeout(() => arc.remove(), 700);
    }
}

// 吕布三技能:红色八戟插地(5×5,比马斑大一圈)
function showLvbuStompFX(row, col) {
    const board = document.getElementById("gameBoard");
    if (!board) return;
    const W = 5 * cellW, H = 5 * cellH;
    const wrap = document.createElement("div");
    wrap.className = "madara-stomp-area lvbu-stomp-area";
    wrap.style.position = "absolute";
    wrap.style.left = ((col - 2) * cellW) + "px";
    wrap.style.top = ((row - 2) * cellH) + "px";
    wrap.style.width = W + "px";
    wrap.style.height = H + "px";
    wrap.style.zIndex = "44";
    const cx = W / 2, cy = H / 2, rx = W * 0.45, ry = H * 0.45;
    const pts = [];
    for (let i = 0; i < 8; i++) {
        const ang = (i * 45) * Math.PI / 180;
        pts.push({ x: cx + Math.cos(ang) * rx, y: cy + Math.sin(ang) * ry, a: i * 45 });
    }
    const svgNS = "http://www.w3.org/2000/svg";
    const svg = document.createElementNS(svgNS, "svg");
    svg.setAttribute("class", "madara-stomp-chains");
    svg.setAttribute("width", W);
    svg.setAttribute("height", H);
    svg.setAttribute("viewBox", "0 0 " + W + " " + H);
    for (let i = 0; i < 8; i++) {
        const p = pts[i], q = pts[(i + 1) % 8];
        const line = document.createElementNS(svgNS, "line");
        line.setAttribute("x1", p.x); line.setAttribute("y1", p.y);
        line.setAttribute("x2", q.x); line.setAttribute("y2", q.y);
        line.setAttribute("class", "madara-stomp-chain");
        svg.appendChild(line);
    }
    wrap.appendChild(svg);
    pts.forEach((p) => {
        const hb = document.createElement("div");
        hb.className = "madara-stomp-halberd";
        hb.style.left = (p.x - 2) + "px";
        hb.style.top = (p.y - 58) + "px";
        const rad = p.a * Math.PI / 180;
        const leanZ = Math.cos(rad) * 26;
        const tiltX = -Math.sin(rad) * 28;
        hb.style.transform = "rotateZ(" + leanZ.toFixed(1) + "deg) rotateX(" + tiltX.toFixed(1) + "deg)";
        const head = document.createElement("div");
        head.className = "madara-halberd-head";
        head.style.left = "50%";
        head.style.top = "0px";
        head.style.transformOrigin = "50% 100%";
        head.style.transform = "translate(-50%, -100%)";
        hb.appendChild(head);
        wrap.appendChild(hb);
    });
    board.appendChild(wrap);
    setTimeout(() => wrap.remove(), 1700);
}

// 吕布大招白色旋转特效(转一圈)
function showLvbuSlash(lvbu) {
    const board = document.getElementById('gameBoard');
    const s = document.createElement('div');
    s.className = 'lvbu-slash';
    s.style.position = 'absolute';
    s.style.left = (lvbu.col * cellW + cellW / 2 - 36) + 'px';
    s.style.top = (lvbu.row * cellH + cellH / 2 - 36) + 'px';
    board.appendChild(s);
    setTimeout(() => { if (s.parentNode) s.parentNode.removeChild(s); }, 600);
}

// ===== 迈特凯·死门 =====
// 冲撞攻击:冲到敌人面前撞击3伤
function guyChargeAttack(guy, target) {
    if (guy._guyCharges >= 4) {
        clearHighlights();
        gameState.selectedUnit = null;
        return;
    }
    // 冲撞动画:死门凯冲到敌人面前(相邻格)
    const board = document.getElementById('gameBoard');
    const oldCell = gameState.board[guy.row][guy.col];
    const el = oldCell.querySelector('.unit');
    let landR = guy.row, landC = guy.col;
    const dirR = Math.sign(target.row - guy.row), dirC = Math.sign(target.col - guy.col);
    const nr = target.row - dirR, nc = target.col - dirC;
    if (isValidPosition(nr, nc) && !gameState.units.some(u => u.id !== guy.id && u.row === nr && u.col === nc)) {
        landR = nr; landC = nc;
    }
    if (el) {
        oldCell.removeChild(el);
        el.style.position = 'absolute';
        el.style.zIndex = '45';
        el.style.transform = 'none';
        el.style.transition = 'left 0.3s ease-in, top 0.3s ease-in';
        el.style.left = (guy.col * cellW + cellW / 2 - 10) + 'px';
        el.style.top = (guy.row * cellH + cellH / 2 - 10) + 'px';
        board.appendChild(el);
        void el.offsetLeft;
        requestAnimationFrame(() => {
            el.style.left = (landC * cellW + cellW / 2 - 10) + 'px';
            el.style.top = (landR * cellH + cellH / 2 - 10) + 'px';
        });
        setTimeout(() => {
            el.style.cssText = '';
            if (el.parentNode) el.parentNode.removeChild(el);
            gameState.board[landR][landC].appendChild(el);
            guy.row = landR; guy.col = landC;
            renderUnit(guy);
            // 撞击伤害
            const dmg = Math.max(0, (guy.attack || 3) - Math.max(0, (target.armor || 0) - (guy.armorPen || 0)));
            target.currentHp -= dmg;
            updateUnitHp(target);
            // 冲撞触发敌方反击(敌方存活且在攻击范围内,一回合最多1次)
            triggerCounter(guy, target);

            if (target.currentHp <= 0) removeUnit(target);
            finishGuyCharge(guy);
        }, 320);
    } else {
        guy.row = landR; guy.col = landC;
        renderUnit(guy);
        const dmg = Math.max(0, (guy.attack || 3) - Math.max(0, (target.armor || 0) - (guy.armorPen || 0)));
        target.currentHp -= dmg;
        updateUnitHp(target);
        triggerCounter(guy, target);
        if (target.currentHp <= 0) removeUnit(target);
        finishGuyCharge(guy);
    }
    // 联机实时同步:技能释放后立即同步(对面实时可见)
    syncOnlineNow();
}

// 冲撞结算:次数+能量(每撞2次+1能量,上限4)
function finishGuyCharge(guy) {
    guy._guyCharges = (guy._guyCharges || 0) + 1;
    if (guy._guyCharges % 2 === 0) {
        guy.guyEnergy = Math.min(guy.guyMaxEnergy || 4, (guy.guyEnergy || 0) + 1);
        const el = gameState.board[guy.row][guy.col].querySelector('.unit');
        if (el) renderEnergyBar(guy, el);
        showHeroDeployText(guy, '能量+1', '#3498db', 800);
    }
    if (guy._guyCharges >= 4) gameState.attackedUnits.add(guy.id);
    clearHighlights();
    gameState.selectedUnit = null;
}

// ===== 死门凯:天驱 / 冲刺普攻 / 夕象 =====
function guyLinePath(r0, c0, r1, c1) {
    const steps = Math.max(Math.abs(r1 - r0), Math.abs(c1 - c0));
    const path = [];
    if (steps === 0) return [[r0, c0]];
    for (let i = 0; i <= steps; i++) {
        const r = Math.round(r0 + (r1 - r0) * i / steps);
        const c = Math.round(c0 + (c1 - c0) * i / steps);
        if (!path.some(p => p[0] === r && p[1] === c)) path.push([r, c]);
    }
    return path;
}
function guyImmuneToPush(u) {
    return !u || u.ghost || u._removing || u.building || u.treeBound || isImmuneToKnockback(u);
}
// 天驱选点:5格内任意格(敌人/队友/空格)
function guySkyTargeting(guy) {
    if (!guy || !guy.guyDeathGate) return;
    if ((guy._guySkyUses || 0) >= 3) { showHeroDeployText(guy, "天驱已用完", "#888888", 900); return; }
    closeGuySkillModalFunc();
    clearHighlights();
    gameState.selectedUnit = guy;
    guy._guySkyTargeting = true;
    for (let r = guy.row - 5; r <= guy.row + 5; r++) {
        for (let c = guy.col - 5; c <= guy.col + 5; c++) {
            if (!isValidPosition(r, c)) continue;
            if (Math.max(Math.abs(r - guy.row), Math.abs(c - guy.col)) > 5) continue;
            if (r === guy.row && c === guy.col) continue;
            gameState.board[r][c].classList.add("pierce-target");
        }
    }
}
// 执行天驱:路径敌人3伤并击退到落点外;命中+1能量;之后获得一次冲刺普攻
function guySkyDrive(guy, row, col) {
    if (!guy || !guy.guyDeathGate) return;
    guy._guySkyTargeting = false;
    clearHighlights();
    gameState.selectedUnit = null;
    guy._guySkyUses = (guy._guySkyUses || 0) + 1;
    const path = guyLinePath(guy.row, guy.col, row, col);
    const dr = Math.sign(row - guy.row), dc = Math.sign(col - guy.col);
    const hits = [];
    path.forEach((p, idx) => {
        if (idx === 0) return;
        const e = gameState.units.find(u => u.row === p[0] && u.col === p[1] && u.team !== guy.team && !u.ghost && !u._removing);
        if (e) hits.push(e);
    });
    hits.forEach(e => {
        if (tryUnitDodge(e)) return;
        const dmg = Math.max(0, 3 - Math.max(0, (e.armor || 0) - (guy.armorPen || 0)));
        e.currentHp -= dmg;
        updateUnitHp(e);
        showCritText(e.row, e.col, "天驱");
        if (e.currentHp <= 0) removeUnit(e);
    });
    // 路径上的敌人全部沿冲刺方向击退(连锁),霸体/树缠/建筑免疫
    hits.forEach(e => {
        if (!e || e.currentHp <= 0 || e._removing) return;
        if (guyImmuneToPush(e)) return;
        chainPush(e, dr, dc, null);
        // 仍压在落点上时再推一格
        if (e.row === row && e.col === col) chainPush(e, dr, dc, null);
    });
    // 落点被占则就近找空格
    let landR = row, landC = col;
    if (gameState.units.some(u => u.id !== guy.id && u.row === landR && u.col === landC)) {
        let best = null, bd = Infinity;
        for (let rr = row - 3; rr <= row + 3; rr++) {
            for (let cc = col - 3; cc <= col + 3; cc++) {
                if (!isValidPosition(rr, cc)) continue;
                if (gameState.units.some(u => u.row === rr && u.col === cc)) continue;
                if (isBlueBase(rr, cc) || isRedBase(rr, cc)) continue;
                const d = Math.abs(rr - row) + Math.abs(cc - col);
                if (d < bd) { bd = d; best = { row: rr, col: cc }; }
            }
        }
        if (best) { landR = best.row; landC = best.col; }
    }
    const oldRow = guy.row, oldCol = guy.col;
    const oldCell = gameState.board[oldRow][oldCol];
    const el = oldCell.querySelector(".unit");
    if (el) {
        oldCell.removeChild(el);
        gameState.board[landR][landC].appendChild(el);
        slideUnitElement(el, oldRow, oldCol, landR, landC, 260);
    }
    guy.row = landR; guy.col = landC;
    // 命中奖励能量(每次技能最多1点)
    if (hits.length > 0 && !guy._guySkyEnergyGained) {
        guy._guySkyEnergyGained = true;
        guy.guyEnergy = Math.min(guy.guyMaxEnergy || 4, (guy.guyEnergy || 0) + 1);
        const uel = gameState.board[guy.row][guy.col].querySelector(".unit");
        if (uel) renderEnergyBar(guy, uel);
        showHeroDeployText(guy, "天驱 · 能量+1", "#3498db", 900);
    } else if (hits.length > 0) {
        showHeroDeployText(guy, "天驱", "#c0392b", 800);
    } else {
        showHeroDeployText(guy, "天驱", "#c0392b", 800);
    }
    // 获得一次冲刺普攻
    guy._guyDashAtk = true;
    if (typeof syncOnlineNow === "function") syncOnlineNow();
}
// 冲刺普攻:冲到目标身前,路径敌人受普攻伤害(无击退,可对空)
function guyDashBasicAttack(guy, target) {
    if (!guy || !target) return;
    guy._guyDashAtk = false;
    clearHighlights();
    gameState.selectedUnit = null;
    const path = guyLinePath(guy.row, guy.col, target.row, target.col);
    path.forEach((p, idx) => {
        if (idx === 0) return;
        const e = gameState.units.find(u => u.row === p[0] && u.col === p[1] && u.team !== guy.team && !u.ghost && !u._removing);
        if (!e) return;
        const dmg = Math.max(0, (guy.attack || 2) - Math.max(0, (e.armor || 0) - (guy.armorPen || 0)));
        e.currentHp -= dmg;
        updateUnitHp(e);
        showCritText(e.row, e.col, "冲刺");
        if (e.currentHp <= 0) removeUnit(e);
    });
    // 落在目标旁边(不压住目标)
    const dr = Math.sign(target.row - guy.row), dc = Math.sign(target.col - guy.col);
    let landR = target.row - dr, landC = target.col - dc;
    if (!isValidPosition(landR, landC) || gameState.units.some(u => u.id !== guy.id && u.row === landR && u.col === landC)) {
        landR = guy.row; landC = guy.col;
    }
    const oldRow = guy.row, oldCol = guy.col;
    const el = gameState.board[oldRow][oldCol].querySelector(".unit");
    if (el) {
        gameState.board[oldRow][oldCol].removeChild(el);
        gameState.board[landR][landC].appendChild(el);
        slideUnitElement(el, oldRow, oldCol, landR, landC, 220);
    }
    guy.row = landR; guy.col = landC;
    gameState.attackedUnits.add(guy.id);
    if (typeof syncOnlineNow === "function") syncOnlineNow();
}
// 夕象:前方竖向3×5真空波,4伤,可对空
function guyElephantWave(guy) {
    if (!guy || !guy.guyDeathGate) return;
    if (guy._guyElephantUsed) {
        showHeroDeployText(guy, "夕象本回合已用", "#888888", 900);
        return;
    }
    guy._guyElephantUsed = true;
    closeGuySkillModalFunc();
    clearHighlights();
    gameState.selectedUnit = null;
    const dir = guy.team === "red" ? -1 : 1;
    let hits = 0;
    for (let d = 1; d <= 5; d++) {
        for (let dc = -1; dc <= 1; dc++) {
            const r = guy.row + dir * d, c = guy.col + dc;
            if (!isValidPosition(r, c)) continue;
            const e = gameState.units.find(u => u.row === r && u.col === c && u.team !== guy.team && !u.ghost && !u._removing);
            if (!e) continue;
            if (tryUnitDodge(e)) return;
            e.currentHp -= 4;
            updateUnitHp(e);
            showCritText(e.row, e.col, "夕象");
            hits++;
            if (e.currentHp <= 0) removeUnit(e);
        }
    }
    showGuyElephantWaveFx(guy);
    if (hits > 0) {
        guy.guyEnergy = Math.min(guy.guyMaxEnergy || 4, (guy.guyEnergy || 0) + 1);
        const uel = gameState.board[guy.row][guy.col].querySelector(".unit");
        if (uel) renderEnergyBar(guy, uel);
        showHeroDeployText(guy, "夕象 · 能量+1", "#3498db", 900);
    }
    gameState.attackedUnits.add(guy.id);
    if (typeof syncOnlineNow === "function") syncOnlineNow();
}
// 夕象视觉:白灰色真空波
function showGuyElephantWaveFx(guy) {
    const board = document.getElementById("gameBoard");
    if (!board) return;
    const dir = guy.team === "red" ? -1 : 1;
    const wave = document.createElement("div");
    wave.className = "guy-elephant-wave" + (dir > 0 ? " down" : "");
    wave.style.left = ((guy.col - 1) * cellW) + "px";
    wave.style.top = (dir < 0 ? (guy.row - 5) * cellH : (guy.row + 1) * cellH) + "px";
    wave.style.width = (3 * cellW) + "px";
    wave.style.height = (5 * cellH) + "px";
    board.appendChild(wave);
    setTimeout(() => wave.remove(), 700);
}

// 双击:3格内有敌人 → 进入奥义选敌(爆衣且4能量则弹技能框)
function guyDoubleClick(guy) {
    if (!guy || !guy.guyDeathGate) return false;
    openGuySkillModal(guy);
    return true;
}

function enterGuyUltimateTarget(guy, type) {
    clearHighlights();
    guy._guyUltTargeting = type;
    const range = type === 'night' ? 3 : 3;
    gameState.units.forEach(u => {
        if (u.team === guy.team || u.ghost || u._removing) return;
        if (Math.max(Math.abs(u.row - guy.row), Math.abs(u.col - guy.col)) <= range) {
            gameState.board[u.row][u.col].classList.add('tank-target');
        }
    });
}

// 夕象伍足:绕圈3圈每圈2伤 → 四道白光各1伤 → 米字形+粗白光3伤
// 夕象伍足动画(纯视觉,联机重放用——原版:绕圈红影+四道白光+米字+粗白光)
function showGuyElephantVisual(guy, target) {
    const board = document.getElementById('gameBoard');
    if (!board || !target) return;
    const oldCell = gameState.board[guy.row] && gameState.board[guy.row][guy.col];
    const el = oldCell ? oldCell.querySelector('.unit') : null;
    if (el && oldCell) { oldCell.removeChild(el); el.style.position = 'absolute'; el.style.zIndex = '40'; el.style.transform = 'none'; board.appendChild(el); }
    const cx = target.col * cellW + cellW / 2, cy = target.row * cellH + cellH / 2;
    const radius = 46;
    const totalSteps = 3 * 20;
    for (let i = 1; i <= totalSteps; i++) {
        setTimeout(() => {
            const ang = (i / 20) * Math.PI * 2;
            const x = cx + Math.cos(ang) * radius - 10;
            const y = cy + Math.sin(ang) * radius - 10;
            if (el) { el.style.left = x + 'px'; el.style.top = y + 'px'; }
            const trail = document.createElement('div');
            trail.className = 'guy-trail';
            trail.style.left = (x + 10 - 4) + 'px';
            trail.style.top = (y + 10 - 4) + 'px';
            board.appendChild(trail);
            setTimeout(() => { if (trail.parentNode) trail.parentNode.removeChild(trail); }, 500);
        }, i * 22);
    }
    const lastStep = totalSteps * 22 + 200;
    setTimeout(() => {
        for (let d = 1; d <= 4; d++) {
            setTimeout(() => { if (typeof showGuyBeam === 'function') showGuyBeam(target, d, 'thin'); }, (d - 1) * 150);
        }
        setTimeout(() => {
            if (typeof showGuyBeam === 'function') showGuyBeam(target, 0, 'cross');
            setTimeout(() => { if (typeof showGuyBeam === 'function') showGuyBeam(target, 0, 'thick'); }, 600);
        }, 700);
        setTimeout(() => {
            if (el && el.parentNode) el.remove();
            const c2 = gameState.board[guy.row] && gameState.board[guy.row][guy.col];
            if (c2 && typeof renderUnit === 'function') renderUnit(guy);
        }, 2800);
    }, lastStep);
}

function guyElephantStomp(guy, target) {
    // 持续技能动画标记:回合结束前优先放完
    gameState._skillAnimating = true;
    // 联机:夕象伍足动画同步
    sendSkillFx('elephant', guy, target.row, target.col);

    guy._guyUltTargeting = null;
    guy.guyEnergy = 0;
    clearHighlights();
    gameState.selectedUnit = null;
    const board = document.getElementById('gameBoard');
    const bonus = guy._guyAwakened ? 2 : 0; // 爆衣技能每段+2
    // 死门凯图标绕敌人跑3圈
    const el = gameState.board[guy.row][guy.col].querySelector('.unit');
    const oldCell = gameState.board[guy.row][guy.col];
    if (el) { oldCell.removeChild(el); el.style.position = 'absolute'; el.style.zIndex = '45'; el.style.pointerEvents = 'none'; board.appendChild(el); }
    const cx = target.col * cellW + cellW / 2, cy = target.row * cellH + cellH / 2;
    const radius = 46;
    const totalSteps = 3 * 20;
    for (let i = 1; i <= totalSteps; i++) {
        setTimeout(() => {
            const ang = (i / 20) * Math.PI * 2;
            const x = cx + Math.cos(ang) * radius - 10;
            const y = cy + Math.sin(ang) * radius - 10;
            if (el) { el.style.left = x + 'px'; el.style.top = y + 'px'; }
            // 红色拖尾:每步在图标位置留下红色残影(逐渐淡出)
            const trail = document.createElement('div');
            trail.className = 'guy-trail';
            trail.style.left = (x + 10 - 4) + 'px';
            trail.style.top = (y + 10 - 4) + 'px';
            board.appendChild(trail);
            setTimeout(() => { if (trail.parentNode) trail.parentNode.removeChild(trail); }, 500);
            if (i % 20 === 0) {
                // 每圈结束对敌人2伤
                if (!target._removing) {
                    target.currentHp -= 2 + bonus;
                    updateUnitHp(target);
                    if (target.currentHp <= 0) { removeUnit(target); }
                }
            }
        }, i * 22);
    }
    // 图标消失 → 四道白光依次插入(每道1伤)→ 米字形 → 粗白光3伤
    const lastStep = totalSteps * 22 + 200;
    // 图标恢复:演出被打断(目标提前死亡/回合结束清场)时也必须把凯画回去,
    // 否则图标会「隐身」直到下一次整体重绘
    const _restoreGuyIcon = () => {
        try {
            if (!guy || guy._removing || guy.currentHp <= 0) return;
            // 回合已结束/棋盘已清空:不要再把图标画回去,否则会留下一个“幽灵”图标
            if (gameState.units.indexOf(guy) < 0) return;
            const cell = gameState.board[guy.row] && gameState.board[guy.row][guy.col];
            if (!cell) return;
            let cellHas = false;
            document.querySelectorAll('.unit[data-unit-id="' + guy.id + '"]').forEach(node => {
                if (!cellHas && node.parentNode === cell) {
                    cellHas = true;
                    node.style.position = '';
                    node.style.left = '';
                    node.style.top = '';
                    node.style.zIndex = '';
                    node.style.pointerEvents = '';
                } else if (node.parentNode) {
                    node.parentNode.removeChild(node);
                }
            });
            if (!cellHas) renderUnit(guy);
        } catch (e) {}
    };
    const _guyAnimEnd = () => {
        _restoreGuyIcon();
        try { gameState._skillAnimating = false; } catch (e) {}
        try { if (typeof syncOnlineNow === 'function') syncOnlineNow(); } catch (e) {}
    };
    // 兜底:不管内部分支怎么提前 return,演出时长到了就把图标画回来
    setTimeout(_guyAnimEnd, lastStep + 2600);
    setTimeout(() => {
        if (el && el.parentNode) el.parentNode.removeChild(el);
        if (target._removing) { _guyAnimEnd(); return; }
        for (let d = 1; d <= 4; d++) {
            setTimeout(() => {
                if (target._removing) { _guyAnimEnd(); return; }
                showGuyBeam(target, d, 'thin');
                target.currentHp -= 1 + bonus;
                updateUnitHp(target);
                if (target.currentHp <= 0) removeUnit(target);
            }, d * 350);
        }
        setTimeout(() => {
            if (target._removing) { _guyAnimEnd(); return; }
            showGuyBeam(target, 0, 'cross');
            setTimeout(() => {
                // 最后一段白光后恢复死门凯图标
                _restoreGuyIcon();
                if (target._removing) { _guyAnimEnd(); return; }
                showGuyBeam(target, 0, 'thick');
                target.currentHp -= 3 + bonus;
                updateUnitHp(target);
                showCritText(target.row, target.col, '夕象伍足');
                if (target.currentHp <= 0) removeUnit(target);
                // 动画结束:清除标记并同步(对方立即看到死亡)
                _guyAnimEnd();
            }, 600);
        }, 4 * 350 + 300);
    }, lastStep);
    // 保持一回合4次冲撞总限制(不因奥义重置)
}

// 白光特效:细光柱/米字形/粗光柱
function showGuyBeam(target, dir, type) {
    const board = document.getElementById('gameBoard');
    const cx = target.col * cellW + cellW / 2, cy = target.row * cellH + cellH / 2;
    if (type === 'thin') {
        const b = document.createElement('div');
        b.className = 'guy-beam';
        b.style.position = 'absolute';
        // 四道白光各有角度(30/75/120/165度,不相互垂直),从敌人中心向各自方向放射插入
        const angle = [30, 75, 120, 165][(dir - 1) % 4] || 45;
        b.style.left = (cx - 3) + 'px';
        b.style.top = (cy - 70) + 'px';
        b.style.width = '6px';
        b.style.height = '140px';
        b.style.transformOrigin = '50% 50%';
        b.style.transform = 'rotate(' + angle + 'deg)';
        board.appendChild(b);
        setTimeout(() => b.remove(), 500);
    } else if (type === 'cross') {
        // 米字形:4方向白光
        [[-1,0],[1,0],[0,-1],[0,1]].forEach(p => {
            const b = document.createElement('div');
            b.className = 'guy-beam-cross';
            b.style.position = 'absolute';
            const len = 70;
            if (p[0] !== 0) { b.style.left = (cx - 3) + 'px'; b.style.top = (cy + (p[0] > 0 ? 0 : -len)) + 'px'; b.style.height = len + 'px'; }
            else { b.style.top = (cy - 3) + 'px'; b.style.left = (cx + (p[1] > 0 ? 0 : -len)) + 'px'; b.style.width = len + 'px'; b.style.height = '6px'; }
            board.appendChild(b);
            setTimeout(() => b.remove(), 500);
        });
    } else {
        const b = document.createElement('div');
        b.className = 'guy-beam-thick';
        b.style.position = 'absolute';
        b.style.left = (cx - 8) + 'px';
        b.style.top = ((target.row - 8) * cellH) + 'px';
        b.style.height = (9 * cellH) + 'px';
        board.appendChild(b);
        setTimeout(() => b.remove(), 600);
    }
}

// 夜凯:冲上去踢一脚10伤,敌未死则死门凯死亡
// 夜凯动画(纯视觉,联机重放用——原版:冲上去踢+粗白光)
function showNightGuyVisual(guy, target) {
    const board = document.getElementById('gameBoard');
    if (!board || !target) return;
    const oldCell = gameState.board[guy.row] && gameState.board[guy.row][guy.col];
    const el = oldCell ? oldCell.querySelector('.unit') : null;
    const dirR = Math.sign(target.row - guy.row), dirC = Math.sign(target.col - guy.col);
    const nr = target.row - dirR, nc = target.col - dirC;
    const landR = isValidPosition(nr, nc) ? nr : guy.row, landC = isValidPosition(nr, nc) ? nc : guy.col;
    if (el && oldCell) {
        oldCell.removeChild(el);
        el.style.position = 'absolute'; el.style.zIndex = '45'; el.style.transform = 'none';
        el.style.transition = 'left 0.35s ease-in, top 0.35s ease-in';
        el.style.left = (guy.col * cellW + cellW / 2 - 10) + 'px';
        el.style.top = (guy.row * cellH + cellH / 2 - 10) + 'px';
        board.appendChild(el);
        void el.offsetLeft;
        requestAnimationFrame(() => { el.style.left = (landC * cellW + cellW / 2 - 10) + 'px'; el.style.top = (landR * cellH + cellH / 2 - 10) + 'px'; });
    }
    setTimeout(() => { if (typeof showGuyBeam === 'function') showGuyBeam(target, 0, 'thick'); }, 400);
    setTimeout(() => {
        if (el && el.parentNode) el.remove();
        const c2 = gameState.board[guy.row] && gameState.board[guy.row][guy.col];
        if (c2 && typeof renderUnit === 'function') renderUnit(guy);
    }, 1200);
}

function guyNightGuy(guy, target) {
    // 联机:夜凯动画同步
    sendSkillFx('night', guy, target.row, target.col);
    guy._guyUltTargeting = null;
    guy.guyEnergy = 0;
    clearHighlights();
    gameState.selectedUnit = null;
    const bonus = 2;
    // 冲上去踢
    const oldCell = gameState.board[guy.row][guy.col];
    const el = oldCell.querySelector('.unit');
    const dirR = Math.sign(target.row - guy.row), dirC = Math.sign(target.col - guy.col);
    const nr = target.row - dirR, nc = target.col - dirC;
    let landR = guy.row, landC = guy.col;
    if (isValidPosition(nr, nc) && !gameState.units.some(u => u.id !== guy.id && u.row === nr && u.col === nc)) { landR = nr; landC = nc; }
    if (el) {
        oldCell.removeChild(el);
        el.style.position = 'absolute';
        el.style.zIndex = '45';
        el.style.transform = 'none';
        el.style.transition = 'left 0.35s ease-in, top 0.35s ease-in';
        el.style.left = (guy.col * cellW + cellW / 2 - 10) + 'px';
        el.style.top = (guy.row * cellH + cellH / 2 - 10) + 'px';
        document.getElementById('gameBoard').appendChild(el);
        void el.offsetLeft;
        requestAnimationFrame(() => { el.style.left = (landC * cellW + cellW / 2 - 10) + 'px'; el.style.top = (landR * cellH + cellH / 2 - 10) + 'px'; });
        setTimeout(() => {
            el.style.cssText = '';
            if (el.parentNode) el.parentNode.removeChild(el);
            gameState.board[landR][landC].appendChild(el);
            guy.row = landR; guy.col = landC;
            renderUnit(guy);
            // 踢击伤害(夜凯10伤+爆衣2;血量越低伤害越高:每低1血+1,基准5血)
            const hpBonus = Math.max(0, 5 - (guy.currentHp || 0));
            const dmg = Math.max(0, (10 + bonus + hpBonus) - Math.max(0, (target.armor || 0)));
            target.currentHp -= dmg;
            updateUnitHp(target);
            showCritText(target.row, target.col, '夜凯');
            const killed = target.currentHp <= 0;
            if (killed) removeUnit(target);
            // 敌未死 → 死门凯死亡
            if (!killed && !guy._removing) {
                showHeroDeployText(guy, '夜凯', '#c0392b', 1500);
                removeUnit(guy);
            }
        }, 380);
    }
}

// 爆衣状态:血量≤5时获得攻击+2、技能每段+2、红色呼吸光晕
function guyCheckAwaken(guy) {
    const _awakenAt = gbScaleHp(5);
    if (!guy._guyAwakened && guy.currentHp <= _awakenAt) {
        guy._guyAwakened = true;
        guy.attack += 2; // 永久攻击力加成
        const el = gameState.board[guy.row][guy.col].querySelector('.unit');
        if (el) el.classList.add('guy-awakened');
        showHeroDeployText(guy, '爆衣', '#e74c3c', 2000);
    }
}

// 死门凯技能框(爆衣+4能量双击)
function openGuySkillModal(guy) {
    gameState._guySelected = guy;
    const m = document.getElementById("guySkillModal");
    const sky = document.getElementById("guySkyBtn");
    const ele = document.getElementById("guyElephantBtn");
    const b1 = document.getElementById("guySkill1Btn");
    const b2 = document.getElementById("guySkill2Btn");
    const energyFull = (guy.guyEnergy || 0) >= (guy.guyMaxEnergy || 4);
    if (sky) {
        const left = 3 - (guy._guySkyUses || 0);
        sky.textContent = "天驱（冲刺3伤+击退）剩余 " + left + "/3";
        sky.disabled = left <= 0;
    }
    if (ele) { ele.textContent = guy._guyElephantUsed ? "夕象（本回合已用）" : "夕象（前方3×5真空波4伤）"; ele.disabled = !!guy._guyElephantUsed; }
    if (b1) { b1.textContent = "夕象伍足（4能量，3格内选敌）"; b1.disabled = !energyFull; }
    if (b2) { b2.textContent = "夜凯（爆衣+4能量）"; b2.disabled = !(guy._guyAwakened && energyFull); }
    m.classList.remove("hidden");
}
function closeGuySkillModalFunc() {
    document.getElementById('guySkillModal').classList.add('hidden');
    gameState._guySelected = null;
}

// 通用闪避判定:赛伊德(每回合首次受击翻滚)与 H1000(每回合首次伤害)
// 普攻/技能伤害/技能效果都可调用;返回 true 表示本次已闪避
function tryUnitDodge(unit) {
    if (!unit || unit._removing || unit.ghost) return false;
    if (unit.dodge && !unit.dodgeUsed) {
        unit.dodgeUsed = true;
        showDodgeText(unit.row, unit.col);
        if (typeof syncOnlineNow === "function") syncOnlineNow();
        return true;
    }
    if (unit.cyberAgent && unit._agentTier === 1000 && unit._dodgeSeq !== gameState._turnSeq) {
        unit._dodgeSeq = gameState._turnSeq;
        unit._dodgeUsedTurn = true;
        const el = gameState.board[unit.row] && gameState.board[unit.row][unit.col] ? gameState.board[unit.row][unit.col].querySelector(".unit") : null;
        if (el) { el.classList.add("agent-dodge"); setTimeout(() => el.classList.remove("agent-dodge"), 420); }
        showDodgeText(unit.row, unit.col);
        if (typeof syncOnlineNow === "function") syncOnlineNow();
        return true;
    }
    return false;
}

// [脑机特工]H1000 被动·闪避:每回合免疫第一次伤害(每回合1次)
function h1000TryDodge(unit) {
    if (!unit || !unit.cyberAgent || unit._agentTier !== 1000) return false;
    if (unit._dodgeSeq === gameState._turnSeq) return false;
    unit._dodgeSeq = gameState._turnSeq;
    unit._dodgeUsedTurn = true;
    showCritText(unit.row, unit.col, "闪避");
    const el = gameState.board[unit.row] && gameState.board[unit.row][unit.col] ? gameState.board[unit.row][unit.col].querySelector(".unit") : null;
    if (el) {
        el.classList.add("agent-dodge");
        setTimeout(() => el.classList.remove("agent-dodge"), 420);
    }
    if (typeof syncOnlineNow === "function") syncOnlineNow();
    return true;
}

// 死门凯被动·毅力:致命伤害时免疫,回复3血并清除负面(一局一次)
function tryGuyGrit(unit) {
    if (!unit || !unit.guyDeathGate || unit._gritUsed) return false;
    unit._gritUsed = true;
    unit.currentHp = Math.min(unit.maxHp || gbScaleHp(10), gbScaleHp(3));
    unit.frozen = false;
    unit.stunned = false;
    unit.treeBound = false;
    unit._knockedDown = false;
    unit._asleep = false;
    unit.burnTurns = 0;
    unit.poisonTurns = 0;
    unit.poisonLevel = 0;
    unit._blindedTurns = 0;
    unit.grabbed = null;
    // 位置异常(被技能移出棋盘/收集中)或已被标记移除时,先修复再渲染,避免毅力触发后「隐身」
    unit._removing = false;
    if (!gameState.board || !gameState.board[unit.row] || !gameState.board[unit.row][unit.col]) {
        let _placed = false;
        const _rows = gameState.board ? gameState.board.length : 0;
        const _mid = Math.floor(_rows / 2);
        const _ownHalf = (r) => unit.team === "red" ? r >= _mid : r < _mid;
        for (let _pass = 0; _pass < 2 && !_placed; _pass++) {
            for (let _r = 0; _r < _rows && !_placed; _r++) {
                if (_pass === 0 && !_ownHalf(_r)) continue;
                for (let _c = 0; _c < (gameState.board[_r] ? gameState.board[_r].length : 0) && !_placed; _c++) {
                    if (!gameState.board[_r][_c] || gameState.board[_r][_c].querySelector(".unit")) continue;
                    unit.row = _r; unit.col = _c; _placed = true;
                }
            }
        }
    }
    if (!gameState.units.includes(unit)) gameState.units.push(unit);
    try { renderUnit(unit); } catch (e) {}
    var _gritEl = document.querySelector('.unit[data-unit-id="' + unit.id + '"]');
    if (!_gritEl) { try { renderUnit(unit); } catch (e) {} _gritEl = document.querySelector('.unit[data-unit-id="' + unit.id + '"]'); }
    if (_gritEl) {
        _gritEl.classList.remove("has-attacked");
        _gritEl.style.opacity = "";
        _gritEl.style.display = "";
    }
    updateUnitHp(unit);
    showHeroDeployText(unit, "毅力", "#c0392b", 1500);
    if (typeof syncOnlineNow === "function") syncOnlineNow();
    return true;
}

// 移除单位
function removeUnit(unit) {
    // 选中的单位死了:立刻收掉它的移动/攻击高亮,避免绿格子留在棋盘上
    try {
        if (unit && gameState && gameState.selectedUnit === unit) {
            gameState.selectedUnit = null;
            if (typeof clearHighlights === 'function') clearHighlights();
        }
    } catch (e) {}
    // 支援战车:不可被击败(除非 4 兵全灭后的自毁)
    if (unit.supportTank && !unit._tankScrapped) return;
    // 英雄:任何攻击/技能/秒杀都不能击败英雄本体
    if (unit.heroUnit && !unit._allowHeroDeath) {
        if (!(unit.currentHp > 0)) unit.currentHp = unit.maxHp || 1;
        return;
    }
    // 金铲铲海克斯:己方单位阵亡 → 魂之挽歌(全队攻击 +1,整局累计)
    if (gameState.gbMode && !unit._hexDeathCounted && typeof window.gbOnUnitDeath === 'function') {
        unit._hexDeathCounted = true;
        try { window.gbOnUnitDeath(unit); } catch (e) {}
    }
    // 神风特攻机:阵亡时先俯冲自爆,炸完再真正移除
    if (unit.kamikaze && !unit._kamikazeDived) {
        unit._kamikazeDived = true;
        kamikazeDeathDive(unit);
        return;
    }
    // 特勤兵:检查战车是否报废
    if (unit.specSoldier) { const sid = unit.squadId; setTimeout(() => specCheckTank(sid), 0); }
    // 死门凯毅力:致命伤害前拦下
    if (unit && unit.currentHp <= 0 && tryGuyGrit(unit)) return;
    // 暗夜女巫阵亡:上下左右各召唤1只蝙蝠
    if (unit.nightWitch && !unit._batsSpawned) {
        unit._batsSpawned = true;
        summonNightBats(unit, [[-1, 0], [1, 0], [0, -1], [0, 1]]);
    }
    // 精英哥布林:最后一只阵亡 → 原地留旗(旗帜到期后整队复活一次)
    if (unit.goblinSquadMember && !unit._goblinFlagged) {
        unit._goblinFlagged = true;
        const alive = gameState.units.filter(u => u.squadId === unit.squadId && u.id !== unit.id && !u._removing && u.currentHp > 0).length;
        const squad = gameState.goblinSquads ? gameState.goblinSquads[unit.squadId] : null;
        if (alive === 0 && squad && !squad.revived) {
            createGoblinFlag(unit.row, unit.col, unit.team, unit.squadId);
        }
    }

// 石墙守护:无敌期间不可被移除(秒杀类兜底)
if (unit._stoneWallProtect) {
    unit.currentHp = unit._stoneWallHpBase;
    return;
}
// 防重复移除/递归死循环(导弹/爆炸/连锁移除时同一单位只处理一次)
if (unit._removing) return;
// 摄像机不可被摧毁
if (unit.camera) return;
unit._removing = true;
// 海月阵亡/幻境目标阵亡:立即结束水月幻境
if (gameState.haiyueIllusion && gameState.haiyueIllusion.active && (unit.id === gameState.haiyueIllusion.ownerId || unit.id === gameState.haiyueIllusion.targetId)) {
    setTimeout(() => { if (gameState.haiyueIllusion) endHaiyueIllusion(); }, 300);
}
// 暗影世界单位死亡:立即结束暗影世界
if (gameState.shadow && gameState.shadow.active && unit._shadowClone) {
    const sh = gameState.shadow;
    sh.result = (unit.id === sh.ownerId) ? 'enemy' : 'mushroom';
    const sc = gameState.board[unit.row] && gameState.board[unit.row][unit.col];
    const sel = sc ? sc.querySelector('.unit') : null;
    if (sel) sel.remove();
    gameState.units = gameState.units.filter(x => x !== unit);
    setTimeout(() => exitShadowWorld(), 500);
    return;
}
// 镜像世界单位死亡:现实世界对应单位损失50%最大生命
if (gameState.mirror && gameState.mirror.active && unit._mirrorClone) {
    mirrorRealDamage(unit);
    const mc = gameState.board[unit.row] && gameState.board[unit.row][unit.col];
    const mel = mc ? mc.querySelector('.unit') : null;
    if (mel) mel.remove();
    gameState.units = gameState.units.filter(x => x !== unit);
    return;
}
// 冰川菇:死亡时冰冻全屏敌方1回合并造成1点伤害(双击自毁时已标记不重复)
if (unit.glacierShroom && !unit._glacierBurst) {
    unit._glacierBurst = true;
    glacierBurst(unit);
}
// 觉醒女巫的骷髅死亡:女巫回复2点生命(可超上限最多6点)
if (unit.skeleton && unit.summonerId) {
    const w = gameState.units.find(x => x.id === unit.summonerId && !x._removing && x.currentHp > 0);
    if (w) {
        healUnit(w, 2, 6, true);
    }
}
// 秽土转生:敌方回合阵亡立即复活并回满能量
if (unit._edoMark && !unit._edoRevived && gameState.currentTurn !== unit.team) {
    unit._edoReviveQueued = true;
    setTimeout(() => edoRevive(unit), 60);
}
// 太乙大变活人:保护期内死亡立即排队复活
if (gameState.taiyiProtect && gameState.taiyiProtect.active) taiyiQueueRevive(unit);
// 骷髅巨人:原地留下炸弹
if (unit.skeletonGiant) createSkeletonBomb(unit);
// 记录阵亡单位(供蜂医"专业救援"复活)
if (gameState.graveyard && unit.team && !unit._revivedOnce && !unit._taiyiReviveQueued && !unit._edoReviveQueued) {
    gameState.graveyard.push(Object.assign({}, unit, { _removing: false, diedTurn: gameState.turnNumber }));
    if (gameState.graveyard.length > 40) gameState.graveyard.shift();
}
// 地狱之塔激光:塔死亡或激光目标死亡时移除对应激光线
gameState.units.forEach(u => {
    if (u.infernoTower && u._infernoLaserEl && (u.id === unit.id || u._infernoLaserTarget === unit.id)) {
        if (u._infernoLaserEl.parentNode) u._infernoLaserEl.parentNode.removeChild(u._infernoLaserEl);
        u._infernoLaserEl = null;
        u._infernoLaserTarget = null;
    }
});
// 气球兵:死亡时以所在格为中心3×3敌军3伤(只炸一次)
if (unit.balloon && !unit._balloonExploded) {
    unit._balloonExploded = true;
    if (gameState.gbMode) {
        // 金铲铲:亡语改为在原地留一颗炸弹,3 秒后炸(3×3)
        showCritText(unit.row, unit.col, '留炸弹!');
        createSkeletonBomb(unit, { radius: 1, baseDmg: 3 + (unit._gbUndeadTier || 0), kind: 'balloon' });
    } else {
        showCritText(unit.row, unit.col, '爆炸!');
        gameState.units.slice().forEach(e => {
            if (e.team === unit.team || e.ghost || e._removing) return;
            if (Math.max(Math.abs(e.row - unit.row), Math.abs(e.col - unit.col)) <= 1) {
                e.currentHp -= 3;
                updateUnitHp(e);
                if (e.currentHp <= 0) removeUnit(e);
            }
        });
    }
}
if (unit.stormDragon && window.playSfx) window.playSfx('storm_dragon_death');
// 风暴龙王:亡语为全体友军提供护盾与雷电之力
if (unit.stormDragon) {
    stormDragonDeath(unit);
}
// 齐柏林飞艇:亡语大爆炸(5×5单位10伤+火场3回合)
if (unit.zeppelin) {
    zeppelinDeathrattle(unit);
}
// 毁灭菇:死亡时爆炸(敌方攻击致死触发;双击引爆已标记 _doomExploded 防重复)
if (unit.doomShroom && !unit._doomExploded) {
    doomShroomExplode(unit);
    return;
}
// 精英骑士死亡:金色法阵消失(嘲讽结束)
if (unit.eliteKnight) {
    gameState.knightZones = gameState.knightZones.filter(z => z.owner !== unit.id);
    renderKnightZones();
}
    // 清除死亡单位的中毒徽章等残留特效
    const deathCell = gameState.board[unit.row] ? gameState.board[unit.row][unit.col] : null;
    if (deathCell) {
        const pb = deathCell.querySelector('.poison-badge');
        if (pb) pb.remove();
    }
    // 阴兵无敌兜底:任何伤害/移除都杀不死(除非大哥死亡级联),被打自动回满血
    if (unit.ghost && !unit._bossKill) {
        unit.currentHp = unit.maxHp;
        return;
    }
    // 戈仑石人:死亡分裂成两个小石头人(一左一右,不递归分裂)
    if (unit.golem) {
        // 分裂冲击:3×3 范围内敌人受3伤并被连锁击退1格(建筑受伤害但不可击退)
        gameState.units.slice().forEach(e => {
            if (e === unit || e.ghost || e._removing || e.team === unit.team) return;
            if (Math.max(Math.abs(e.row - unit.row), Math.abs(e.col - unit.col)) > 1) return;
            e.currentHp -= 3;
            updateUnitHp(e);
            if (e.currentHp <= 0) { removeUnit(e); return; }
            const dr = Math.sign(e.row - unit.row), dc = Math.sign(e.col - unit.col);
            if (dr !== 0 || dc !== 0) chainPush(e, dr, dc, new Set());
        });
        [[0,-1],[0,1]].forEach(p => {
            const nr = unit.row + p[0], nc = unit.col + p[1];
            if (!isValidPosition(nr, nc)) return;
            if (gameState.units.some(u => u.row === nr && u.col === nc)) return;
            if (isBlueBase(nr, nc) || isRedBase(nr, nc)) return;
            const mini = { id: 'golem_mini_' + Date.now() + '_' + Math.random(), cardId: 'golem_mini', name: '小石头人', attack: 1, maxHp: 6, currentHp: 6, armor: 0, moveRange: 3, attackRange: 2, artwork: 'golem-mini', team: unit.team, row: nr, col: nc, golemMini: true };
            gameState.units.push(mini);
            renderUnit(mini);
        });
    }
    // 小石头人:死亡时对周围3×3敌人造成2伤并连锁击退1格(建筑受伤害但不可击退)
    if (unit.golemMini) {
        gameState.units.slice().forEach(e => {
            if (e === unit || e.ghost || e._removing || e.team === unit.team) return;
            if (Math.max(Math.abs(e.row - unit.row), Math.abs(e.col - unit.col)) > 1) return;
            e.currentHp -= 2;
            updateUnitHp(e);
            if (e.currentHp <= 0) { removeUnit(e); return; }
            const dr = Math.sign(e.row - unit.row), dc = Math.sign(e.col - unit.col);
            if (dr !== 0 || dc !== 0) chainPush(e, dr, dc, new Set());
        });
    }
    // 黑绝:队友死亡,黑绝回归本体(保留附身时血量)
    if (unit._possessed && unit.zetsu) {
        const z = unit.zetsu;
        const _zRow = unit.row, _zCol = unit.col, _zHp = Math.max(1, z.currentHp), _zTeam = unit.team;
        // 延后到宿主移除之后再生成黑绝,避免新单位被当成宿主一起删掉
        setTimeout(() => {
            const zUnit = { id: 'black_zetsu_' + Date.now() + '_' + Math.random(), cardId: 'black_zetsu', name: '黑绝', attack: 2, maxHp: 7, currentHp: _zHp, armor: 0, moveRange: 10, attackRange: 2, artwork: 'black_zetsu', team: _zTeam, row: _zRow, col: _zCol, blackZetsu: true, _possessed: false, zetsu: null,
                // 金铲铲:解除附身后的黑绝本场不再附身,靠自己的技能打
                _gbStar: unit._zetsuStar || 0, _gbPossessLocked: !!unit._zetsuStar };
            gameState.units.push(zUnit);
            renderUnit(zUnit);
        }, 0);

        releaseZetsu(unit);
    }
    // 条子:警车被摧毁时,车内警察全部出来(不再回警车,独立行动)
    if (unit.copSpawn && unit.copHps) {
        var dirs = [[-1,-1],[-1,1],[1,-1],[1,1]];
        unit.copHps.forEach((hp, i) => {
            if (hp == null) return;
            var nr = unit.row + dirs[i][0], nc = unit.col + dirs[i][1];
            if (!isValidPosition(nr, nc) || gameState.units.some(u => u.row === nr && u.col === nc)) { nr = unit.row; nc = unit.col; }
            var ranged = i === 0 || i === 3;
            var cop = {id:'cop_'+i+'_'+Date.now()+'_'+Math.random(),name:ranged?'警察(远程)':'警察(近战)',attack:ranged?4:2,maxHp:3,currentHp:hp,armor:1,armorPen:ranged?0:1,meleeAttack:ranged?0:2,meleeRange:1,moveRange:7,attackRange:ranged?6:1,team:unit.team,row:nr,col:nc,artwork:ranged?'cop-r':'cop-m',cop:true,copCar:null,copIndex:i};
            gameState.units.push(cop);renderUnit(cop);
        });
    }
    // 骷髅士兵(非大哥)死亡→阴兵状态(数值不变、无敌、不消失)--任何死亡途径统一处理
    if (unit.skullSoldier && !unit.ghost && !unit.skullBoss) {
        // 大哥已死:骷髅直接死亡(不再变阴兵,防止延迟伤害中大哥先死后续骷髅逃过级联)
        const bossAlive = gameState.units.some(u => u.id === unit.skullBossId);
        if (!bossAlive) {
            // 走正常移除流程
        } else {
            unit.ghost = true;
            unit.currentHp = unit.maxHp;
            // 重置移除标记:阴兵仍存活在场上,大哥死亡级联时可正常移除
            unit._removing = false;
            makeGhostVisual(unit);
            return;
        }
    }
    // 骷髅大哥死亡:所有阴兵状态的骷髅也死亡(活着的保留)
    if (unit.skullBoss) {
        gameState.units.filter(u => u.skullSoldier && u.ghost && u.skullBossId === unit.id).forEach(g => { g._bossKill = true; removeUnit(g); });
    }
    // 警察阵亡:记录到警车(不复活)
    if (unit.cop && unit.copCar) {
        var copCar = gameState.units.find(function(u) { return u.id === unit.copCar; });
        if (copCar && copCar.copHps) copCar.copHps[unit.copIndex] = null;
    }
    // 战车死亡:给老太加攻击次数
    if (unit.tankMaster) {
        var m = gameState.units.find(function(u) { return u.id === unit.tankMaster; });
        if (m && !m._demuTankBonus) {
            m._demuTankBonus = true;
            m.demuBonusAttacks = (m.demuBonusAttacks || 0) + 1;
            showHeroDeployText(m, '我的战车!你要给它陪葬!', '#1a1a1a', 2000);
        }
    }
    // 主将死亡:战车一起死
    if (unit.tankSpawn) {
        gameState.units.filter(function(u) { return u.tankMaster === unit.id; }).forEach(function(t) {
            removeUnit(t);
        });
    }
    const cell = gameState.board[unit.row][unit.col];
    const unitElement = cell.querySelector('.unit');
    if (unitElement) {
        cell.removeChild(unitElement);
    }
    gameState.units = gameState.units.filter(function(u) { return u.id !== unit.id; });
}
// 更新单位血量显示
// 金铲铲单位血量整体放大,固定血量阈值(如死门凯 5 血爆衣)需要同步放大
function gbScaleHp(v) {
    const m = (gameState && gameState.gbMode) ? (gameState._gbHpMult || 1) : 1;
    return Math.max(1, Math.round(v * m));
}
// 金铲铲:给单位挂上「技能伤害加成」拦截器
// 技能窗口内(施法后约 2.6 秒),施法者对敌方造成的伤害会追加 _gbSkillDmgBonus
// 护盾外观(血手等装备)
function gbShieldVisual(u) {
    try {
        if (!u) return;
        const el = document.querySelector('.unit[data-unit-id="' + u.id + '"]');
        if (!el) return;
        if ((u._gbShield || 0) > 0.5) el.classList.add('gb-shielded');
        else el.classList.remove('gb-shielded');
    } catch (e) {}
}

function gbHookSkillDamage(u) {
    if (!u || u._gbDmgHooked) return;
    u._gbDmgHooked = true;
    let _hp = u.currentHp;
    Object.defineProperty(u, 'currentHp', {
        configurable: true,
        enumerable: true,
        get: function () { return _hp; },
        set: function (v) {
            try {
                const src = gameState._gbSkillSrc;
                if (src && src !== u && src.team !== u.team && v < _hp && !gameState._gbBasicAtk) {
                    const bonus = src._gbSkillDmgBonus || 0;
                    if (bonus > 0 && Date.now() <= (gameState._gbSkillWin || 0)) {
                        v = v - bonus;
                    }
                    // 装备:技能增伤 / 技能减伤
                    const _pct = src._gbSkillPct || 0;
                    const _res = u._gbSkillResist || 0;
                    if ((_pct || _res) && Date.now() <= (gameState._gbSkillWin || 0)) {
                        const raw = Math.max(0, _hp - v);
                        v = _hp - Math.max(0, Math.round(raw * (1 + _pct) * (1 - _res)));
                    }
                }
            } catch (e) {}
            // 海克斯:守夜人(受伤 -20%)/ 处刑者(残血增伤)/ 死战不退(首次致命留 1 血)
            try {
                if (gameState.gbMode && v < _hp && _hp > 0 && typeof window.gbHexDamageAdjust === 'function') {
                    v = window.gbHexDamageAdjust(u, _hp, v);
                }
            } catch (e) {}
            // 护盾:先扣盾再掉血(血手等装备)
            try {
                if (gameState.gbMode && v < _hp) {
                    const sh = u._gbShield || 0;
                    if (sh > 0) {
                        const dmg = _hp - v;
                        const absorb = Math.min(sh, dmg);
                        u._gbShield = Math.round((sh - absorb) * 10) / 10;
                        v = _hp - (dmg - absorb);
                        if (u._gbShield <= 0) u._gbShield = 0;
                        try { gbShieldVisual(u); } catch (e2) {}
                    }
                }
            } catch (e) {}
            _hp = v;
        }
    });
}
// ===== 觉醒公主:蓄力(金铲铲 8 秒实时 / 普通模式隔一个己方回合) =====
const PRINCESS_CHARGE_MS = 8000;
// 冰系冰冻:金铲铲里改为 3 秒实时,到点由 gbExpireTimedEffects 解除
const GB_FREEZE_MS = 3000;
function princessCharging(u) {
    if (!u || !u.princess) return false;
    if (gameState.gbMode) return Date.now() < (u._princessChargeUntil || 0);
    return (u._princessCd || 0) > 0;
}
function startPrincessCharge(u) {
    if (!u || !u.princess) return;
    u._princessChargeUntil = Date.now() + PRINCESS_CHARGE_MS;
    u._princessCd = gameState.gbMode ? 0 : 2;
}
// 冰冻统一入口(保留原有 _wasFrozen / 小雪花加成语义)
// 冰冻时长:寒冰射手每次攻击 0.5 秒,其余默认 3 秒
function freezeMsByAttacker(a) {
    return (a && a.cardId === 'ice_shooter') ? 500 : GB_FREEZE_MS;
}

function freezeWithGbTimer(u, ms) {
    if (!u) return;
    // 疾行之靴:每场战斗免疫一次控制
    if (gameState.gbMode && u._gbItemFlags && u._gbItemFlags.ccimmune && !u._ccImmuneUsed) {
        u._ccImmuneUsed = true;
        try { showHeroDeployText(u, '免疫控制', '#16a085', 900); } catch (e) {}
        u.frozen = false;
        return;
    }
    if (gameState.gbMode) {
        let real = ms || GB_FREEZE_MS;
        try { if (typeof window.gbCcMs === 'function') real = window.gbCcMs(u, real); } catch (e) {}
        if (real <= 0) { u.frozen = false; return; }
        u._gbFrozenUntil = Date.now() + real;
    }
    return;
}

// 血条:长度固定,按竖线分格显示;一格代表 5 点血
const HP_PER_SEG = 5;
function hpSegCount(maxHp) {
    const raw = Math.max(1, Math.ceil((maxHp || 1) / HP_PER_SEG));
    // 血条很短,格子超过 32 个就画不出线了,密度到此封顶
    return Math.min(32, raw);
}
// 把分格样式写进血条里的 .unit-hp-seg(widthPx = 未缩放时的血条宽度)
function hpSegApply(hpBar, maxHp, widthPx) {
    if (!hpBar) return;
    const segEl = hpBar.querySelector('.unit-hp-seg');
    if (!segEl) return;
    const segs = hpSegCount(maxHp);
    const stamp = segs + ':' + (widthPx || '');
    if (segEl.dataset.hpStamp === stamp) return;
    segEl.dataset.hpStamp = stamp;
    const w = widthPx || hpBar.clientWidth || 28;
    const segPx = w / segs;
    const line = Math.max(0.35, Math.min(1, segPx * 0.45));
    const alpha = segs <= 10 ? 0.55 : (segs <= 22 ? 0.42 : 0.26);
    segEl.style.backgroundImage = 'linear-gradient(to right, rgba(0,0,0,' + alpha + ') 0 ' +
        line.toFixed(2) + 'px, rgba(0,0,0,0) ' + line.toFixed(2) + 'px)';
    segEl.style.backgroundSize = (100 / segs).toFixed(4) + '% 100%';
}

function updateUnitHp(unit) {
    // 石墙守护:无敌期间任何伤害都恢复(冰冻等效果不受影响)
    if (unit._stoneWallProtect && unit.currentHp < unit._stoneWallHpBase) {
        unit.currentHp = unit._stoneWallHpBase;
    }
    // 按单位id查找元素(单位可能被特效移出格子,如地爆天星收集阶段)
    const uel = document.querySelector('.unit[data-unit-id="' + unit.id + '"]');
    if (unit.dummy) {
        const hpText = uel ? uel.querySelector('.dummy-hp') : null;
        if (hpText) hpText.textContent = unit.currentHp + '/' + unit.maxHp;
    }
    const hpFill = uel ? uel.querySelector('.unit-hp-fill') : null;
    if (hpFill) {
        const percentage = Math.max(0, (unit.currentHp / unit.maxHp) * 100);
        hpFill.style.width = `${percentage}%`;
        hpFill.style.background = (uel && uel.classList.contains('blue')) ? '#3498db' : '#e74c3c';
    }
    // 血量上限会随装备/增益变化,分格数量跟着更新
    if (uel) hpSegApply(uel.querySelector('.unit-hp-bar'), unit.maxHp, gameState.gbMode ? 22 : 28);
    // 最后一排的血条要放到头顶,否则会被棋盘 overflow 裁掉
    if (uel && Array.isArray(gameState.board)) {
        const onLastRow = unit.row === gameState.board.length - 1;
        if (uel.classList.contains('hp-bar-top') !== onLastRow) uel.classList.toggle('hp-bar-top', onLastRow);
    }
    if (unit.heroUnit) clearHeroDebuffs(unit);
    if (unit.stormPower && (unit._shieldHp || 0) <= 0) clearStormPower(unit);
    // 凋零半血变身:降为正常单位(不再是飞行单位)
    if (unit.wither && unit.currentHp <= (unit.maxHp || 8) / 2 && unit.flying) {
        unit.flying = false;
    }
    // 半血触发(渡鸦/典狱长等):无论普通攻击/技能/法术/秒杀,只要血量越过半血即触发一次
    if (!unit._halfHpChecked && (unit.halfHpText || unit.halfHpSmoke) && unit.maxHp && unit.currentHp <= unit.maxHp / 2) {
        unit._halfHpChecked = true;
        showHalfHpText(unit);
    }
}

// 渲染单位
function renderUnit(unit) {
    const cell = gameState.board[unit.row][unit.col];

    // 清理旧位置残留的单位 DOM(直接改坐标后渲染会留旧图标)
    // 顺带记录旧格子:直接改 row/col 再 renderUnit 的单位(位移技/冲锋等)也要平移过渡,不能瞬移
    let _slideFrom = null;
    let _slideRect = null;
    document.querySelectorAll('.unit[data-unit-id="' + unit.id + '"]').forEach(el => {
        if (el.parentNode !== cell) {
            const oCell = el.parentNode;
            if (gameState.gbMode && !_slideRect) { try { _slideRect = el.getBoundingClientRect(); } catch (e) {} }
            if (!_slideFrom && oCell && oCell.dataset && oCell.dataset.row != null && oCell.dataset.col != null) {
                const orr = parseInt(oCell.dataset.row, 10);
                const occ = parseInt(oCell.dataset.col, 10);
                if (!isNaN(orr) && !isNaN(occ)) _slideFrom = { r: orr, c: occ };
            }
            el.parentNode.removeChild(el);
        }
    });

    // 移除已存在的单位(同格重绘:金铲铲里要把正在滑动的位移接过去,否则会瞬间跳到格心)
    let _sameCellRect = null;
    const existingUnit = cell.querySelector('.unit');
    if (existingUnit) {
        if (gameState.gbMode) { try { _sameCellRect = existingUnit.getBoundingClientRect(); } catch (e) {} }
        cell.removeChild(existingUnit);
    }

    const unitElement = document.createElement('div');
    const artworkClass = unit.artwork ? `art-${unit.artwork}` : '';
    unitElement.className = `unit ${unit.team} ${artworkClass}`;
    // 最后一排单位的血条放到头顶,避免被棋盘 overflow 裁掉
    if (Array.isArray(gameState.board) && unit.row === gameState.board.length - 1) {
        unitElement.classList.add('hp-bar-top');
    }
    if (unit.rainbow) unitElement.classList.add('rainbow-glow');
    if (unit.stormPower && (unit._shieldHp || 0) > 0) applyStormAura(unitElement);
    if (unit.heroUnit && ((unit.team === 'red' && isRedBase(unit.row, unit.col)) || (unit.team === 'blue' && isBlueBase(unit.row, unit.col)))) unitElement.classList.add('hero-in-base');
    // 被击倒:保持击倒特效(旋转倾斜)直到恢复
    if (unit._knockedDown) unitElement.classList.add('knocked-down');
    unitElement.dataset.unitId = unit.id;

    // 金铲铲:图标左上角标注星级(1/2/3 颗星),一眼看出强度
    if (gameState.gbMode && unit._gbStar) {
        const _stars = Math.max(1, Math.min(3, unit._gbStar | 0));
        const starEl = document.createElement('div');
        starEl.className = 'gb-unit-stars star-' + _stars;
        starEl.textContent = '\u2605'.repeat(_stars);
        starEl.title = _stars + ' 星';
        unitElement.appendChild(starEl);
    }

    // 训练木偶头顶血量
    if (unit.dummy) {
        const hpEl = document.createElement('div');
        hpEl.className = 'dummy-hp';
        hpEl.textContent = unit.currentHp + '/' + unit.maxHp;
        unitElement.appendChild(hpEl);
    }

    // 艾琳头顶计数
    if (unit.erin) {
        const cntEl = document.createElement('div');
        cntEl.className = 'erin-counter';
        cntEl.textContent = (unit.erinCount||0) + (unit.erinShield > 0 ? ' 🛡' + unit.erinShield : '');
        unitElement.appendChild(cntEl);
    }

    // 摄像机没有血量显示;其他单位正常显示血条
    if (!unit.camera) {
        const hpBar = document.createElement('div');
        hpBar.className = 'unit-hp-bar';
        const hpFill = document.createElement('div');
        hpFill.className = 'unit-hp-fill';
        hpFill.style.width = `${Math.max(0, (unit.currentHp / unit.maxHp) * 100)}%`;
        const hpPct = (unit.currentHp / unit.maxHp) * 100;
        hpFill.style.background = unit.team === 'blue' ? '#3498db' : '#e74c3c';
        hpBar.appendChild(hpFill);
        const hpSeg = document.createElement('div');
        hpSeg.className = 'unit-hp-seg';
        hpBar.appendChild(hpSeg);
        unitElement.appendChild(hpBar);
        hpSegApply(hpBar, unit.maxHp, gameState.gbMode ? 22 : 28);
        // 杨戬韧性条
        if (unit.yangjian) {
            const resBar = document.createElement('div');
            resBar.className = 'yj-res-bar' + ((unit._yjResilience || 0) >= (unit._yjResMax || 8) ? ' yj-res-full' : '');
            const resFill = document.createElement('div');
            resFill.className = 'yj-res-fill';
            resFill.style.width = Math.min(100, ((unit._yjResilience || 0) / (unit._yjResMax || 8)) * 100) + '%';
            resBar.appendChild(resFill);
            unitElement.appendChild(resBar);
        }
    }
    if (unit.yangjian && unit._yjTransformed) unitElement.classList.add('yj-transformed');
    if ((unit._blindedTurns || 0) > 0) unitElement.classList.add('gb-blinded');
    if (unit._edoMark) unitElement.classList.add('edo-marked');
    if (unit._asleep) unitElement.classList.add('asleep');
    if (unit._blackRod) setTimeout(() => renderBlackRod(unit), 0);
    if (unit._asleep) setTimeout(() => renderSleepZzz(unit), 0);
    if (unit._knockedDown) unitElement.classList.add('knocked-down');
    // 太乙蓄力光晕:重渲染时恢复,避免回合切换后消失
    if (unit.taiyi && unit._tyS1Armed) {
        const tyAura = document.createElement('div');
        tyAura.className = 'ty-charge-aura';
        unitElement.appendChild(tyAura);
    }

    // 标记已攻击的单位
    if (gameState.attackedUnits.has(unit.id)) {
        unitElement.classList.add('has-attacked');
    }

    // 阴兵半透明特效(重渲染后保留,防移动/攻击后丢失)
    if (unit.ghost && !unit._gbHero) unitElement.classList.add('skull-ghost');

    cell.appendChild(unitElement);
    // 金铲铲:掘地矿工在地下时保持隐藏(重绘也不能冒出来)
    try { if (unit._gbDigging) unitElement.classList.add('gb-burrowed'); } catch (e) {}
    if (!_slideFrom && _sameCellRect && gameState.gbMode) {
        try { slideUnitSmooth(unitElement, unit, unit.row, unit.col, _sameCellRect); } catch (e) {}
    }
    if (_slideFrom && (_slideFrom.r !== unit.row || _slideFrom.c !== unit.col)) {
        if (gameState.gbMode && unit.moveRange) {
            slideUnitSmooth(unitElement, unit, _slideFrom.r, _slideFrom.c, _slideRect);
        } else {
            slideUnitElement(unitElement, _slideFrom.r, _slideFrom.c, unit.row, unit.col);
        }
    }

    // 马斑/佩恩能量条(嵌在单位内部,跟随移动)
    if (unit.madaraMaxEnergy || unit.painMaxEnergy || unit.hashiMaxEnergy || unit.solveMaxEnergy || unit.guyMaxEnergy || unit.sasukeMaxEnergy) renderEnergyBar(unit, unitElement);

    // 铠大招紫色特效
    if (unit.kaiUltActive) unitElement.classList.add('kai-ult');

    // 冰冻/烟雾可见性
    if (unit.frozen) updateFrozenVisual(unit);
    if (unit.burnTurns > 0) updateBurnVisual(unit);
    if (unit.witherTurns > 0) updateWitherVisual(unit);
    if (unit.grabbed) {
        unitElement.classList.add('grabbed-dot');
        const dot = document.createElement('div');
        dot.className = 'grab-dot';
        unitElement.appendChild(dot);
    }
    if (unit.patroller && unit._grabbing) unitElement.style.display = 'none';
    if (unit.royalGuard) unitElement.classList.add('awakened');
    if (unit.royalGuard && unit.guardShield > 0) unitElement.classList.add('guard-shield');
    if (unit.eliteKnight && unit._knightShield > 0) unitElement.classList.add('guard-shield');
    if (unit._shieldHp > 0) unitElement.classList.add('guard-shield');
    if (unit.guyDeathGate && unit._guyAwakened) unitElement.classList.add('guy-awakened');
    if (unit._rageAttack) unitElement.classList.add('raging');
    if (unit._stoneWallProtect) unitElement.classList.add('stone-bubble');
    if (unit._magicShield) unitElement.classList.add('magic-shield');
    if (unit.teslaHidden) unitElement.classList.add('tesla-hidden');
    if (unit.skeleton) unitElement.classList.add('skeleton-glow');
    if (unit.stormPower) unitElement.classList.add('storm-power');
    if (unit.superKnight) unitElement.classList.add('awakened');
    if (unit.madaraSolve && unit._susanooActive) renderSusanooVisual(unit);
    if (unit.sasuke && unit._sasukeSusanoo) unitElement.classList.add('sasuke-susanoo');
    if (unit._possessed) {
        unitElement.classList.add('zetsu-possessed');
        if (unit.zetsu && unit.zetsu.revealed) unitElement.classList.add('zetsu-revealed');
    }
    // 陨石包裹期间:该单位对双方都不可见(重渲染时也保持)
    unitElement.style.visibility = unit._meteorHidden ? 'hidden' : '';
    updateSmokeVisibility();
}

// 金卡登场漂浮文字
function showHeroDeployText(unit, message, color, duration) {
    if (!unit || unit.row === undefined || unit.col === undefined) return;
    if (!message) return;
    // 联机:登场/技能文字同步(对面也显示;接收播放时不重复发送)
    if (gameState.onlineMode && !window._fxSyncing && typeof ws !== 'undefined' && ws && ws.readyState === 1) {
        ws.send(JSON.stringify({ type: 'fx', fx: { kind: 'deployText', row: unit.row, col: unit.col, msg: message, color: color || '#f1c40f', duration: duration || 3500 } }));
    }
    const cell = gameState.board[unit.row][unit.col];
    const text = document.createElement('div');
    text.className = 'hero-deploy-text';
    text.textContent = message || '你掉进陷阱了!';
    if (color) text.style.color = color;
    const ms = duration || 3500;
    text.style.animation = `heroFloat ${ms}ms ease-out forwards`;
    cell.appendChild(text);
    setTimeout(() => { if (text.parentNode) text.remove(); }, ms);
}

// 雷斯亲卫队
function summonLeisiGuards(leisi) {
    // 金铲铲:雷斯亲卫队减为 2 个(左右各一个盾兵);普通模式仍是 4 个
    var _leisiOffsets = gameState.gbMode
        ? [[0,-1,'leisi_shield',2,4,2],[0,1,'leisi_inf',3,3,1]]
        : [[0,-2,'leisi_inf',3,3,1],[0,-1,'leisi_shield',2,4,2],[0,1,'leisi_shield',2,4,2],[0,2,'leisi_inf',3,3,1]];
    var usedSpots = new Set();
    _leisiOffsets.forEach(function(p) {
        // 预定格被占/越界时就近找格,不再直接丢人
        var spot = nearbyFreeSpot(leisi.row + p[0], leisi.col + p[1], usedSpots, leisi.team);
        if (!spot) return;
        usedSpots.add(spot.row + ',' + spot.col);
        var nr = spot.row, nc = spot.col;
        var isShield=p[2]==='leisi_shield';
        var guard={id:p[2]+'_'+Date.now()+'_'+Math.random(),name:isShield?'亲卫队盾兵':'步兵亲卫队',attack:p[3],maxHp:p[4],currentHp:p[4],armor:p[5],armorPen:0,moveRange:4,attackRange:5,team:leisi.team,row:nr,col:nc,artwork:isShield?'leisi-shield':'leisi-inf',guard:true,leisiMaster:leisi.id,_gbOwnerKey:leisi._gbKey||leisi._gbAiKey||null};
        gameState.units.push(guard);renderUnit(guard);
    });
}

// 条子召唤警察
function spawnCops(car) {
    if (car.copsSpawned) return;
    var hps = car.copHps || [3,3,3,3];
    if (!car.copHps) car.copHps = hps;
    var dirs = [[-1,-1],[-1,1],[1,-1],[1,1]];
    var types = ['ranged','melee','melee','ranged'];
    var spawned = 0;
    const used = new Set();
    for (var i = 0; i < 4; i++) {
        if (hps[i] == null) continue;
        // 预定格被占/越界时就近找格,警察不会被吞掉
        var spot = nearbyFreeSpot(car.row + dirs[i][0], car.col + dirs[i][1], used, car.team);
        if (!spot) continue;
        used.add(spot.row + ',' + spot.col);
        var nr = spot.row, nc = spot.col;
        var ranged = types[i] === 'ranged';
        var cop = {id:'cop_'+i+'_'+Date.now()+'_'+Math.random(),name:ranged?'警察(远程)':'警察(近战)',attack:ranged?4:2,maxHp:3,currentHp:hps[i],armor:1,armorPen:ranged?0:1,meleeAttack:ranged?0:2,meleeRange:1,moveRange:7,attackRange:ranged?6:1,team:car.team,row:nr,col:nc,artwork:ranged?'cop-r':'cop-m',cop:true,copCar:car.id,copIndex:i};
        gameState.units.push(cop);renderUnit(cop);
        spawned++;
    }
    if (spawned > 0) car.copsSpawned = true;
}

// 警察回警车动画
function animateCopReturn(cop, car) {
    const copEl = gameState.board[cop.row][cop.col].querySelector('.unit');
    if (!copEl) return;
    const board = document.getElementById('gameBoard');
    copEl.style.position = 'absolute';
    copEl.style.left = (cop.col * cellW + cellW/2 - 10) + 'px';
    copEl.style.top = (cop.row * cellH + cellH/2 - 10) + 'px';
    copEl.style.transition = 'all 900ms ease-in';
    copEl.style.zIndex = '30';
    board.appendChild(copEl);
    setTimeout(() => {
        copEl.style.left = (car.col * cellW + cellW/2 - 10) + 'px';
        copEl.style.top = (car.row * cellH + cellH/2 - 10) + 'px';
        copEl.style.opacity = '0';
    }, 50);
    setTimeout(() => { if (copEl.parentNode) copEl.parentNode.removeChild(copEl); }, 1000);
}

// 召唤典狱长亲卫队
function summonWardenGuards(warden) {
    // 金铲铲:亲卫队减为 2 个(左右各一个);普通模式仍是 4 个
    const offsets = gameState.gbMode
        ? [[0,-1],[0,1]]
        : [[0,-2],[0,-1],[0,2],[0,1]];  // 左2、左1、右2、右1
    const team = warden.team;
    const isRaven = warden.summonGuardType === 'raven_guard';
    const guardStats = isRaven ? {
        name: '渡鸦亲卫队', attack: 5, maxHp: 4, currentHp: 4,
        armor: 1, armorPen: 1, moveRange: 4, attackRange: 2, artwork: 'raven-guard'
    } : {
        name: '亲卫队', attack: 2, maxHp: 5, currentHp: 5,
        armor: 1, moveRange: 3, attackRange: 4, critChance: 0.5, artwork: 'guard'
    };
    const guardUsed = new Set();
    offsets.forEach(([dr, dc]) => {
        // 预定格被占/越界时就近找格,不再把亲卫队吞掉
        const spot = nearbyFreeSpot(warden.row + dr, warden.col + dc, guardUsed, team);
        if (!spot) return;
        guardUsed.add(spot.row + ',' + spot.col);
        const row = spot.row;
        const col = spot.col;

        const guard = {
            id: `guard_${Date.now()}_${Math.random()}`,
            team, row, col, artwork: null,
            _gbOwnerKey: warden._gbKey || warden._gbAiKey || null,
            ...guardStats
        };
        gameState.units.push(guard);
        renderUnit(guard);
    });
}

// 半血触发文字
function showHalfHpText(unit) {
    // 联机:半血提示同步
    sendSkillFx('halfHpText', unit);

    if (!('halfHpTriggered' in unit)) return; // 仅典狱长有此属性
    if (unit.halfHpTriggered) return;
    unit.halfHpTriggered = true;
    unit.critChance = 1.0;
    const cell = gameState.board[unit.row][unit.col];
    const text = document.createElement('div');
    text.className = 'hero-deploy-text';
    text.textContent = unit.halfHpText || '典狱长实力受损!';
    text.style.color = '#e74c3c';
    cell.appendChild(text);
    setTimeout(() => { if (text.parentNode) text.remove(); }, 2000);
    if (unit.halfHpSmoke) {
        // 金铲铲:以自身为中心 5×5(半径 2);普通模式按卡面半径
        const _smokeR = gameState.gbMode ? 2 : unit.halfHpSmoke;
        deploySmoke(unit.row, unit.col, _smokeR, unit.team);
    }
}

// 更新冰冻视觉效果
function updateFrozenVisual(unit) {
    const cell = gameState.board[unit.row][unit.col];
    const unitEl = cell.querySelector('.unit');
    if (!unitEl) return;
    if (unit.frozen) {
        unitEl.classList.add('frozen');
    } else {
        unitEl.classList.remove('frozen');
    }
}

// 更新燃烧视觉效果
// 霸体:免疫冰冻(马斑无双状态等)
function isImmuneToFreeze(unit) {
    if (unit && unit.yangjian && unit._yjTransformed && (unit._gbYjUntil || 0) > Date.now()) return true;   // 法天象地(金铲铲)
    return !!unit.inMusou || (unit.madaraSolve && unit._susanooActive) || (unit.sasuke && unit._sasukeSusanoo);
}

function updateBurnVisual(unit) {
    // 灼烧立即解除冰冻
    if (unit.frozen) {
        unit.frozen = false;
        updateFrozenVisual(unit);
    }
    const cell = gameState.board[unit.row][unit.col];
    const unitEl = cell.querySelector('.unit');
    if (!unitEl) return;
    if (unit.burnTurns > 0) {
        unitEl.classList.add('burning');
    } else {
        unitEl.classList.remove('burning');
    }
}

// ===== 解斑机制 =====
// 双击主入口:技能→能量→须佐→特殊须佐
function activateSolveAbility(m) {
    // 冰冻/树缠状态:可开特殊须佐(不耗能)
    if (!m._susanooActive && (m.frozen || m.treeBound) && !m._solveSpecialUsed) {
        solveActivateSusanoo(m, true);
        return;
    }
    // 敌方回合受击后可开特殊须佐(一局一次)
    if (!m._susanooActive && m._solveCanSpecial && !m._solveSpecialUsed) {
        solveActivateSusanoo(m, true);
        return;
    }
    // 须佐状态:技能1子弹 / 技能2十字斩(特殊须佐同样可用)
    if (m._susanooActive) {
        if ((m._solveSkillsUsed||0) === 0) { solveSusanooBullets(m); return; }
        if ((m._solveSkillsUsed||0) === 1) { solveSusanooCross(m); return; }
        clearHighlights();
        gameState.selectedUnit = null;
        return;
    }
    // 非须佐:木龙 → 火遁 → 4能量开须佐 → 查克拉
    if ((m._solveSkillsUsed||0) === 0) {
        m._solvePhase = 'dragon';
        enterSolveDragonSelect(m);
        return;
    }
    if ((m._solveSkillsUsed||0) === 1) {
        solveFireBlast(m);
        return;
    }
    if ((m.solveEnergy||0) >= 4) {
        solveActivateSusanoo(m, false);
        return;
    }
    // 查克拉:+2能量
    m.solveEnergy = Math.min(m.solveMaxEnergy || 4, (m.solveEnergy || 0) + 2);
    renderEnergyBar(m, gameState.board[m.row][m.col].querySelector('.unit'));
    showHeroDeployText(m, '查克拉', '#2980b9', 1000);
    clearHighlights();
    gameState.selectedUnit = null;
}
// 木龙选敌模式:3×8(前方三数列)敌人标红 + 范围提示
function enterSolveDragonSelect(m) {
    clearHighlights();
    // 显示 3×8 范围提示
    document.querySelectorAll('.dragon-range').forEach(el => el.remove());
    const dir = m.team === 'red' ? -1 : 1;
    const board = document.getElementById('gameBoard');
    for (let rr = 1; rr <= 8; rr++) {
        for (let dc = -1; dc <= 1; dc++) {
            const nr = m.row + dir * rr, nc = m.col + dc;
            if (!isValidPosition(nr, nc)) continue;
            const rg = document.createElement('div');
            rg.className = 'dragon-range';
            board.appendChild(rg);
            rg.style.left = (nc * cellW) + 'px';
            rg.style.top = (nr * cellH) + 'px';
        }
    }
    gameState.units.forEach(u => {
        if (u.team === m.team || u.ghost) return;
        const dR = Math.abs(u.row - m.row), dC = Math.abs(u.col - m.col);
        if (dR <= 8 && dC <= 1) gameState.board[u.row][u.col].classList.add('tank-target');
    });
}
// 木龙之术:木龙冲(路径3伤)→ 俯冲3×3四伤 → 树缠 → 解斑落地
function solveWoodDragon(m, target) {
    // 联机:木龙动画同步
    sendSkillFx('woodDragon', m, target ? target.row : m.row, target ? target.col : m.col);

    m._solvePhase = null;
    document.querySelectorAll('.dragon-range').forEach(el => el.remove());
    clearHighlights();
    gameState.selectedUnit = null;
    gameState.attackedUnits.add(m.id);
    m._solveSkillsUsed = (m._solveSkillsUsed||0) + 1;
    // 木龙特效出来时显示技能名
    showHeroDeployText(m, '木遁·木龙之术', '#8b5a2b', 1000);
    const dir = m.team === 'red' ? -1 : 1;
    const board = document.getElementById('gameBoard');
    // 木龙从解斑处逐渐伸长飞出(体型/拖尾随飞行变长),头飞向被选敌人
    const d = document.createElement('div');
    d.className = 'wood-dragon' + (dir === 1 ? ' blue' : '');
    d.style.position = 'absolute';
    d.style.left = Math.max(0, (m.col * cellW + cellW / 2 - 9)) + 'px';
    if (dir === -1) {
        // 红方:底部锚定解斑格(bottom = 距容器底距离),向上生长
        d.style.bottom = (BOARD_ROWS * cellH - (m.row + 1) * cellH) + 'px';
        d.style.top = 'auto';
    } else {
        // 蓝方:顶部锚定解斑格,向下生长
        d.style.top = (m.row * cellH) + 'px';
    }
    d.style.height = '0px';
    board.appendChild(d);
    // 解斑骑乘木龙:跟随木龙中央靠前位置(前端25%处)
    const cell = gameState.board[m.row][m.col];
    const el = cell.querySelector('.unit');
    if (el) {
        cell.removeChild(el);
        el.style.position = 'absolute';
        el.style.transform = 'none';
        el.style.left = (m.col * cellW + cellW / 2 - 10) + 'px';
        el.style.zIndex = '42';
        el.style.pointerEvents = 'none';
        board.appendChild(el);
    }
    let hitAny = false;
    // 路径伤害:3×8 竖向范围内敌人 3 伤(木龙经过时)
    const r0 = Math.min(m.row, target.row), r1 = Math.max(m.row, target.row);
    gameState.units.slice().forEach(u => {
        if (u.team === m.team || u.ghost) return;
        if (u.row >= r0 - 1 && u.row <= r1 + 1 && Math.abs(u.col - m.col) <= 1) {
            u.currentHp -= 3;
            updateUnitHp(u);
            hitAny = true;
            if (u.currentHp <= 0) removeUnit(u);
        }
    });
    // 生长动画:木龙从解斑处逐渐伸长到目标(解斑不骑乘,避免重绘闪动)
    const distPx = Math.abs(target.row - m.row) * cellH;
    const animStart = performance.now();
    const animDur = 750;
    const stepGrow = (now) => {
        const p = Math.min(1, (now - animStart) / animDur);
        const h = distPx * p;
        d.style.height = h + 'px';
        // 解斑骑乘:木龙中央靠前(前端25%)
        if (el) {
            if (dir === -1) el.style.top = ((m.row + 1) * cellH - h * 0.75 - cellH / 2 + 10) + 'px';
            else el.style.top = (m.row * cellH + h * 0.75 - cellH / 2 + 10) + 'px';
        }
        if (p < 1) requestAnimationFrame(stepGrow);
        else finishDragon();
    };
    const finishDragon = () => {
        // 俯冲 3×3 四伤 + 树缠 + 解斑落地
        const boom = document.createElement('div');
        boom.className = 'solve-dive';
        boom.style.position = 'absolute';
        boom.style.left = (target.col * cellW) + 'px';
        boom.style.top = (target.row * cellH) + 'px';
        boom.style.width = (3 * cellW) + 'px';
        boom.style.height = (3 * cellH) + 'px';
        board.appendChild(boom);
        setTimeout(() => boom.remove(), 500);
        gameState.units.slice().forEach(u => {
            if (u.team === m.team || u.ghost || u._removing) return;
            if (Math.max(Math.abs(u.row - target.row), Math.abs(u.col - target.col)) <= 1) {
                u.currentHp -= 4;
                updateUnitHp(u);
                hitAny = true;
                if (u.currentHp <= 0) { removeUnit(u); return; }
                if (u.treeBoundTurns === undefined || u.treeBoundTurns <= 0) {
                    applyTreeBind(u, 2, true);
                }
            }
        });
        // 木龙消失、解斑落地目标面前
        if (d.parentNode) d.parentNode.removeChild(d);
        const landR = target.row - dir, landC = target.col;
        if (!isValidPosition(landR, landC)) { m.row = target.row + dir; m.col = target.col; } else { m.row = landR; m.col = landC; }
        if (el) {
            el.style.cssText = '';
            if (el.parentNode) el.parentNode.removeChild(el);
            gameState.board[m.row][m.col].appendChild(el);
        }
        renderUnit(m);
        if (hitAny) {
            m.solveEnergy = Math.min(m.solveMaxEnergy || 4, (m.solveEnergy || 0) + 1);
            renderEnergyBar(m, gameState.board[m.row][m.col].querySelector('.unit'));
        }
    };
    requestAnimationFrame(stepGrow);
    // 联机实时同步:技能释放后立即同步(对面实时可见)
    syncOnlineNow();
}
// 火遁·豪火灭却:前方3×3 3伤 + 后方3×3 2伤(3×6竖向),树缠额外2伤
function solveFireBlast(m) {
    clearHighlights();
    gameState.selectedUnit = null;
    gameState.attackedUnits.add(m.id);
    m._solveSkillsUsed = (m._solveSkillsUsed||0) + 1;
    const dir = m.team === 'red' ? -1 : 1;
    showHeroDeployText(m, '火遁·豪火灭却', '#e67e22', 1200);
    let hitAny = false;
    // 火焰统一消失时刻(技能开始 + 4.3s,两段一起消失)
    const fireEndAt = performance.now() + 3800;
    const board = document.getElementById('gameBoard');
    // 解斑突出火球 → 火球飞向前方 → 变地上火焰
    const fireball = document.createElement('div');
    fireball.className = 'solve-fireball';
    fireball.style.position = 'absolute';
    fireball.style.left = (m.col * cellW + cellW / 2 - 9) + 'px';
    fireball.style.top = (m.row * cellH + cellH / 2 - 9) + 'px';
    fireball.style.transition = 'left 0.45s ease-in, top 0.45s ease-in';
    board.appendChild(fireball);
    // 火球飞向第一段中心(前方3格)
    requestAnimationFrame(() => {
        fireball.style.left = (m.col * cellW + cellW / 2 - 9) + 'px';
        fireball.style.top = ((m.row + dir * 3) * cellH + cellH / 2 - 9) + 'px';
    });
    // 火球到达:变成地上火焰 3×3 + 3伤
    setTimeout(() => {
        if (fireball.parentNode) fireball.parentNode.removeChild(fireball);
        renderSolveFire(m, 1, 3, dir, fireEndAt);
        hitAny = dealSolveFire(m, 1, 3, dir, 3, hitAny) || hitAny;
    }, 500);
    // 第二段:火焰延长为 3×6(前方火保留)+ 后方2伤(间隔加长)
    setTimeout(() => {
        renderSolveFire(m, 4, 6, dir, fireEndAt);
        hitAny = dealSolveFire(m, 4, 6, dir, 2, hitAny) || hitAny;
        if (hitAny) {
            m.solveEnergy = Math.min(m.solveMaxEnergy || 4, (m.solveEnergy || 0) + 1);
            renderEnergyBar(m, gameState.board[m.row][m.col].querySelector('.unit'));
        }
    }, 1600);
}
// 火焰视觉:范围内格子显示火焰(统一到技能结束时刻一起消失)
function renderSolveFire(m, offStart, offEnd, dir, fireEndAt) {
    const board = document.getElementById('gameBoard');
    for (let off = offStart; off <= offEnd; off++) {
        for (let dc = -1; dc <= 1; dc++) {
            const nr = m.row + dir * off, nc = m.col + dc;
            if (!isValidPosition(nr, nc)) continue;
            const f = document.createElement('div');
            f.className = 'solve-fire';
            f.style.position = 'absolute';
            board.appendChild(f);
            f.style.left = (nc * cellW) + 'px';
            f.style.top = (nr * cellH) + 'px';
            const remain = fireEndAt ? Math.max(200, fireEndAt - performance.now()) : 2700;
            setTimeout(() => { if (f.parentNode) f.parentNode.removeChild(f); }, remain);
        }
    }
}
// 火焰伤害(含树缠额外2伤)
function dealSolveFire(m, offStart, offEnd, dir, dmg, hitAny) {
    for (let off = offStart; off <= offEnd; off++) {
        gameState.units.slice().forEach(u => {
            if (u.team === m.team || u.ghost || u._removing) return;
            const rowOff = (u.row - m.row) * dir;
            if (rowOff === off && Math.abs(u.col - m.col) <= 1) {
                u.currentHp -= dmg;
                updateUnitHp(u);
                hitAny = true;
                if (u.currentHp <= 0) { removeUnit(u); return; }
                // 树缠敌人额外2伤
                if (u.treeBound) {
                    u.currentHp -= 2;
                    updateUnitHp(u);
                    if (u.currentHp <= 0) removeUnit(u);
                }
            }
        });
    }
    return hitAny;
}
// 开启须佐能乎
function solveActivateSusanoo(m, special) {
    if (m._susanooActive) return;
    // 联机:须佐能乎动画同步
    sendSkillFx('susanoo', m);
    if (!special) {
        m.solveEnergy = Math.max(0, (m.solveEnergy || 0) - 4);
    } else {
        m._solveSpecialUsed = true;
    }
    m._susanooActive = true;
    m._susanooSpecial = special;
    m._solveSkillsUsed = 0;
    m._solveCanSpecial = false;
    // 须佐霸体:开启时解除冰冻(冰冻状态也能开须佐,开后可正常释放须佐技能)
    if (m.frozen) {
        m.frozen = false;
        updateFrozenVisual(m);
    }
    // 开启须佐:把3×3范围内的敌人挤出范围(霸体/建筑免疫)
    gameState.units.slice().forEach(u => {
        if (u.team === m.team || u.ghost || u._removing) return;
        if (Math.max(Math.abs(u.row - m.row), Math.abs(u.col - m.col)) <= 1) {
            const dr = Math.sign(u.row - m.row), dc = Math.sign(u.col - m.col);
            if (dr === 0 && dc === 0) return;
            flingUnit(u, dr, dc, 2);
        }
    });
    showHeroDeployText(m, '完全体须佐能乎', '#3498db', 2500);
    // 移动范围 6
    m.moveRange = 6;
    renderSusanooVisual(m);
    renderEnergyBar(m, gameState.board[m.row][m.col].querySelector('.unit'));
    clearHighlights();
    gameState.selectedUnit = null;
}
// 须佐 3×3 蓝色特效
function renderSusanooVisual(m) {
    document.querySelectorAll('.susanoo-cell').forEach(el => { if (el.dataset.owner === m.id) el.remove(); });
    if (!m._susanooActive) return;
    const board = document.getElementById('gameBoard');
    for (let dr = -1; dr <= 1; dr++) {
        for (let dc = -1; dc <= 1; dc++) {
            const nr = m.row + dr, nc = m.col + dc;
            if (!isValidPosition(nr, nc)) continue;
            const cell = document.createElement('div');
            cell.className = 'susanoo-cell';
            cell.dataset.owner = m.id;
            cell.style.position = 'absolute';
            board.appendChild(cell);
            cell.style.left = (nc * cellW) + 'px';
            cell.style.top = (nr * cellH) + 'px';
        }
    }
}
    // 须佐技能1:前方竖向3×5 四颗蓝色子弹(并排≤2列、纵向错开、穿透),每颗2伤
    function solveSusanooBullets(m) {
        clearHighlights();
        gameState.selectedUnit = null;
        gameState.attackedUnits.add(m.id);
        m._solveSkillsUsed = (m._solveSkillsUsed||0) + 1;
        const dir = m.team === 'red' ? -1 : 1;
        const board = document.getElementById('gameBoard');
        // 4颗子弹分布在两列(colOff: 0,0,1,1),纵向稍微错开
        const colOffs = [0, 0, 1, 1];
        for (let i = 0; i < 4; i++) {
            const colOff = colOffs[i];
            const bullet = document.createElement('div');
            bullet.className = 'solve-bullet';
            bullet.style.position = 'absolute';
            bullet.style.left = ((m.col + colOff) * cellW + cellW / 2 - 6) + 'px';
            bullet.style.top = (m.row * cellH + cellH / 2 - 6 + i * 8) + 'px';
            bullet.style.transition = 'top 0.7s linear';
            board.appendChild(bullet);
            // 目标行:前方5行
            const targetRow = m.row + dir * 5;
            setTimeout(() => {
                bullet.style.top = (targetRow * cellH + cellH / 2 - 6 + i * 8) + 'px';
            }, 40);
            // 对路径上敌人造成伤害(穿透:3×5 竖向)
            gameState.units.slice().forEach(u => {
                if (u.team === m.team || u.ghost || u._removing) return;
                const rOff = (u.row - m.row) * dir;
                if (rOff >= 1 && rOff <= 5 && Math.abs(u.col - (m.col + colOff)) <= 1) {
                    u.currentHp -= 2;
                    updateUnitHp(u);
                    if (u.currentHp <= 0) removeUnit(u);
                }
            });
            setTimeout(() => bullet.remove(), 800);
        }
    }
// 须佐技能2:前方5×5十字斩(蓝色×)
function solveSusanooCross(m) {
    clearHighlights();
    gameState.selectedUnit = null;
    gameState.attackedUnits.add(m.id);
    m._solveSkillsUsed = (m._solveSkillsUsed||0) + 1;
    const dir = m.team === 'red' ? -1 : 1;
    const board = document.getElementById('gameBoard');
    // 十字斩:从须佐处发射,飞向前方5×5区域并放大
    const cross = document.createElement('div');
    cross.className = 'solve-cross';
    cross.textContent = '×';
    cross.style.position = 'absolute';
    const fromL = m.col * cellW + cellW / 2 - 20;
    const fromT = m.row * cellH + cellH / 2 - 20;
    const toL = (m.col - 2) * cellW;
    const toT = (dir === -1 ? (m.row - 5) * cellH : m.row * cellH);
    cross.style.left = fromL + 'px';
    cross.style.top = fromT + 'px';
    cross.style.width = '40px';
    cross.style.height = '40px';
    cross.style.fontSize = '50px';
    cross.style.opacity = '0.6';
    cross.style.transition = 'left 0.35s ease-out, top 0.35s ease-out, width 0.35s ease-out, height 0.35s ease-out, font-size 0.35s ease-out, opacity 0.35s ease-out';
    board.appendChild(cross);
    requestAnimationFrame(() => {
        cross.style.left = toL + 'px';
        cross.style.top = toT + 'px';
        cross.style.width = (5 * cellW) + 'px';
        cross.style.height = (5 * cellH) + 'px';
        cross.style.fontSize = '175px';
        cross.style.opacity = '1';
    });
    // 到达目标区域后造成伤害
    setTimeout(() => {
        gameState.units.slice().forEach(u => {
            if (u.team === m.team || u.ghost || u._removing) return;
            const rOff = (u.row - m.row) * dir;
            if (rOff >= 1 && rOff <= 5 && Math.abs(u.col - m.col) <= 2) {
                u.currentHp -= 3;
                updateUnitHp(u);
                if (u.currentHp <= 0) removeUnit(u);
            }
        });
    }, 400);
    setTimeout(() => cross.remove(), 900);
}
// 终极奥义:蓝色大剑插入5×5区域,3次×3伤
function solveUltimateAttack(m, target) {
    m._solvePhase = null;
    clearHighlights();
    gameState.selectedUnit = null;
    const board = document.getElementById('gameBoard');
    // 计算 5×5 范围内敌人的中间位置(单敌则瞄准该敌)
    let sumR = 0, sumC = 0, cnt = 0;
    gameState.units.forEach(u => {
        if (u.team === m.team || u.ghost || u._removing) return;
        if (Math.max(Math.abs(u.row - target.row), Math.abs(u.col - target.col)) <= 2) {
            sumR += u.row; sumC += u.col; cnt++;
        }
    });
    const cR = cnt > 0 ? Math.round(sumR / cnt) : target.row;
    const cC = cnt > 0 ? Math.round(sumC / cnt) : target.col;
    const sword = document.createElement('div');
    sword.className = 'solve-sword';
    sword.style.position = 'absolute';
    // 蓝色大剑:剑身 + 剑尖 + 剑格 + 剑柄
    const blade = document.createElement('div');
    blade.className = 'solve-sword-blade';
    const tip = document.createElement('div');
    tip.className = 'solve-sword-tip';
    const guard = document.createElement('div');
    guard.className = 'solve-sword-guard';
    const handle = document.createElement('div');
    handle.className = 'solve-sword-handle';
    blade.appendChild(tip);
    sword.appendChild(blade);
    sword.appendChild(guard);
    sword.appendChild(handle);
    // 剑头朝下、剑柄在上:从空中下落砸向敌人(落点=敌人中间位置)
    const landT = (cR - 2) * cellH;
    const startT = Math.max(0, (cR - 9) * cellH);
    sword.style.left = ((cC - 2) * cellW) + 'px';
    sword.style.top = startT + 'px';
    sword.style.width = (5 * cellW) + 'px';
    sword.style.height = (5 * cellH) + 'px';
    sword.style.transition = 'top 0.55s ease-in';
    board.appendChild(sword);
    // 大剑从空中落下
    requestAnimationFrame(() => {
        sword.style.top = landT + 'px';
    });
    // 落地后造成伤害(3次×3伤,以敌人中间位置为中心5×5)
    setTimeout(() => {
        for (let hit = 0; hit < 3; hit++) {
            setTimeout(() => {
                gameState.units.slice().forEach(u => {
                    if (u.team === m.team || u.ghost || u._removing) return;
                    if (Math.max(Math.abs(u.row - cR), Math.abs(u.col - cC)) <= 2) {
                        u.currentHp -= 3;
                        updateUnitHp(u);
                        if (u.currentHp <= 0) removeUnit(u);
                    }
                });
            }, hit * 300);
        }
    }, 600);
    setTimeout(() => sword.remove(), 1900);
}

// 解斑反击:火球自动追踪敌人(无论多远),3×3火焰+3伤(无第二段、不加能量)
function solveCounterFire(m, enemy, onDone) {
    const board = document.getElementById('gameBoard');
    const fireball = document.createElement('div');
    fireball.className = 'solve-fireball';
    fireball.style.position = 'absolute';
    fireball.style.left = (m.col * cellW + cellW / 2 - 9) + 'px';
    fireball.style.top = (m.row * cellH + cellH / 2 - 9) + 'px';
    fireball.style.transition = 'left 0.6s ease-in, top 0.6s ease-in';
    board.appendChild(fireball);
    requestAnimationFrame(() => {
        fireball.style.left = (enemy.col * cellW + cellW / 2 - 9) + 'px';
        fireball.style.top = (enemy.row * cellH + cellH / 2 - 9) + 'px';
    });
    setTimeout(() => {
        if (fireball.parentNode) fireball.parentNode.removeChild(fireball);
        const fireEndAt = performance.now() + 2500;
        // 以敌人为中心 3×3 火焰
        for (let dr = -1; dr <= 1; dr++) {
            for (let dc = -1; dc <= 1; dc++) {
                const nr = enemy.row + dr, nc = enemy.col + dc;
                if (!isValidPosition(nr, nc)) continue;
                const f = document.createElement('div');
                f.className = 'solve-fire';
                f.style.position = 'absolute';
                board.appendChild(f);
                f.style.left = (nc * cellW) + 'px';
                f.style.top = (nr * cellH) + 'px';
                const remain = Math.max(200, fireEndAt - performance.now());
                setTimeout(() => { if (f.parentNode) f.parentNode.removeChild(f); }, remain);
            }
        }
        // 伤害:3×3 内敌人 3伤 + 树缠额外2(不加能量)
        gameState.units.slice().forEach(u => {
            if (u.team === m.team || u.ghost || u._removing) return;
            if (Math.max(Math.abs(u.row - enemy.row), Math.abs(u.col - enemy.col)) <= 1) {
                u.currentHp -= 3;
                updateUnitHp(u);
                if (u.currentHp <= 0) { removeUnit(u); return; }
                if (u.treeBound) {
                    u.currentHp -= 2;
                    updateUnitHp(u);
                    if (u.currentHp <= 0) removeUnit(u);
                }
            }
        });
        // 豪火灭却释放完后:自动开启特殊须佐(一局一次,无需手动双击)
        if (onDone) onDone();
    }, 650);
}

// ===== 治疗精灵机制 =====
// 跳向目标:3×3内友方+2血、敌方-1伤,随后消失
function healFairyJump(attacker, target) {
    clearHighlights();
    gameState.selectedUnit = null;
    gameState.attackedUnits.add(attacker.id);
    // 以目标为中心 3×3
    gameState.units.slice().forEach(u => {
        if (Math.max(Math.abs(u.row - target.row), Math.abs(u.col - target.col)) > 1) return;
        if (u.team === attacker.team) {
            u.currentHp = Math.min((u.maxHp || 1), (u.currentHp || 0) + 2);
            updateUnitHp(u);
            showCritText(u.row, u.col, '回复');
        } else if (!u.ghost && !u._removing) {
            u.currentHp -= 1;
            updateUnitHp(u);
            showCritText(u.row, u.col, '治愈');
            if (u.currentHp <= 0) removeUnit(u);
        }
    });
    // 奶豆消失(一次性)
    removeUnit(attacker);
}

// ===== 觉醒超级骑士机制 =====
// 霸体免疫击退
function isImmuneToKnockback(unit) {
    if (unit && unit._gbItemFlags && unit._gbItemFlags.mountain) return true;   // 山岳之靴
    if (unit && unit.yangjian && unit._yjTransformed && (unit._gbYjUntil || 0) > Date.now()) return true;   // 法天象地(金铲铲霸体)
    return !!unit.heroUnit || !!unit.inMusou || (unit.yangjian && unit._yjTransformed) || (unit.madaraSolve && unit._susanooActive) || (unit.sasuke && unit._sasukeSusanoo);
}
// 须佐连锁推:推 unit 沿 (dr,dc) 1格,挡路单位连锁推开(霸体/建筑免疫)
function susanooPush(unit, dr, dc) {
    if (!unit || unit._removing || unit.ghost || isImmuneToKnockback(unit) || unit.building) return false;
    const tr = unit.row + dr, tc = unit.col + dc;
    if (!isValidPosition(tr, tc)) return false;
    if (isBlueBase(tr, tc) || isRedBase(tr, tc)) return false;
    const blocker = gameState.units.find(u => u.id !== unit.id && u.row === tr && u.col === tc);
    if (blocker) {
        if (!susanooPush(blocker, dr, dc)) return false;
    }
    const oldCell = gameState.board[unit.row][unit.col];
    const newCell = gameState.board[tr][tc];
    const fromR = unit.row, fromC = unit.col;
    const el = oldCell.querySelector('.unit');
    if (el) { oldCell.removeChild(el); newCell.appendChild(el); }
    unit.row = tr; unit.col = tc;
    slideUnitElement(el, fromR, fromC, tr, tc);
    return true;
}
// 击飞:无视中间障碍,强制飞到方向 dist 格外(落点无效则向前回溯找最近可站格)
function flingUnit(unit, dr, dc, dist) {
    if (!unit || unit._removing || unit.ghost || isImmuneToKnockback(unit) || unit.building) return false;
    let nr = unit.row + dr * dist, nc = unit.col + dc * dist;
    nr = Math.max(0, Math.min(BOARD_ROWS - 1, nr));
    nc = Math.max(0, Math.min(BOARD_COLS - 1, nc));
    while (nr !== unit.row || nc !== unit.col) {
        if (!isBlueBase(nr, nc) && !isRedBase(nr, nc) && !gameState.units.some(u => u.id !== unit.id && u.row === nr && u.col === nc)) break;
        nr -= dr; nc -= dc;
    }
    if (nr !== unit.row || nc !== unit.col) {
        const oldCell = gameState.board[unit.row][unit.col];
        const newCell = gameState.board[nr][nc];
        const fromR = unit.row, fromC = unit.col;
        const el = oldCell.querySelector('.unit');
        if (el) { oldCell.removeChild(el); newCell.appendChild(el); }
        unit.row = nr; unit.col = nc;
        slideUnitElement(el, fromR, fromC, nr, nc);
        queueStatusFxSync();
        return true;
    }
    return false;
}
// 击退:向 (dr,dc) 方向推 dist 格(碰壁/阻挡停在最近可站位置)
function knockbackUnit(unit, dr, dc, dist) {
    if (!unit || unit._removing || unit.ghost || isImmuneToKnockback(unit) || unit.building) return false;
    let nr = unit.row, nc = unit.col;
    for (let i = 0; i < dist; i++) {
        const tr = nr + dr, tc = nc + dc;
        if (!isValidPosition(tr, tc)) break;
        if (gameState.units.some(u => u.id !== unit.id && u.row === tr && u.col === tc)) break;
        if (isBlueBase(tr, tc) || isRedBase(tr, tc)) break;
        nr = tr; nc = tc;
    }
    if (nr !== unit.row || nc !== unit.col) {
        const oldCell = gameState.board[unit.row][unit.col];
        const newCell = gameState.board[nr][nc];
        const fromR = unit.row, fromC = unit.col;
        const el = oldCell.querySelector('.unit');
        if (el) { oldCell.removeChild(el); newCell.appendChild(el); }
        unit.row = nr; unit.col = nc;
        slideUnitElement(el, fromR, fromC, nr, nc);
        queueStatusFxSync();
        return true;
    }
    return false;
}
// 连锁击退1格:落点被占用时推着挡路单位一起走(不能推则整条失败)
function chainPush(unit, dr, dc, movedSet) {
    if (!unit || unit._removing || unit.ghost || isImmuneToKnockback(unit) || unit.building) return false;
    const tr = unit.row + dr, tc = unit.col + dc;
    if (!isValidPosition(tr, tc)) return false;
    if (isBlueBase(tr, tc) || isRedBase(tr, tc)) return false;
    const blocker = gameState.units.find(u => u.id !== unit.id && u.row === tr && u.col === tc);
    if (blocker) {
        if (!chainPush(blocker, dr, dc, movedSet)) return false;
    }
    const oldCell = gameState.board[unit.row][unit.col];
    const fromR = unit.row, fromC = unit.col;
    const el = oldCell.querySelector('.unit');
    if (el) { oldCell.removeChild(el); gameState.board[tr][tc].appendChild(el); }
    unit.row = tr; unit.col = tc;
    slideUnitElement(el, fromR, fromC, tr, tc);
    queueStatusFxSync();
    if (movedSet) movedSet.add(unit.id);
    return true;
}
// 觉醒皇家巨人:攻击时爆发以自身为中心5×5冲击波(范围内敌人远离自身击退1格并受1伤,建筑/霸体免疫击退)
function royalGiantShockwave(attacker) {
    if (!attacker || attacker._removing || attacker.ghost) return;
    const targets = gameState.units.filter(u =>
        u && !u._removing && !u.ghost && u.team !== attacker.team &&
        Math.abs(u.row - attacker.row) <= 2 && Math.abs(u.col - attacker.col) <= 2
    );
    const moved = new Set();
    targets.forEach(u => {
        u.currentHp -= 1;
        updateUnitHp(u);
        if (u.currentHp <= 0) { removeUnit(u); return; }
        if (moved.has(u.id)) return; // 已被连锁推走,不重复推
        const dr = Math.sign(u.row - attacker.row);
        const dc = Math.sign(u.col - attacker.col);
        if (dr !== 0 || dc !== 0) chainPush(u, dr, dc, moved);
    });
}

// ===== 宇智波佐助[须佐能乎]机制 =====
function openSasukeSkillModal(unit) {
    gameState._sasukeSelected = unit;
    const s1 = document.getElementById('sasukeSkill1Btn');
    const s2 = document.getElementById('sasukeSkill2Btn');
    const s3 = document.getElementById('sasukeSkill3Btn');
    if (s1) s1.disabled = (unit._sasukeS1Cd || 0) > 0 || !!unit._sasukeSusanoo;
    if (s2) s2.disabled = (unit._sasukeS2Cd || 0) > 0;
    if (s3) s3.disabled = (unit.sasukeEnergy || 0) < 4;
    document.getElementById('sasukeSkillModal').classList.remove('hidden');
}
function closeSasukeSkillModalFunc() {
    const m = document.getElementById('sasukeSkillModal');
    if (m) m.classList.add('hidden');
    gameState._sasukeSelected = null;
}

// 技能1:须佐能乎——霸体(+2护甲,免疫冰冻/击退),紫色呼吸特效,持续到敌方回合结束
function sasukeSkillArmor(unit) {
    closeSasukeSkillModalFunc();
    if (!unit || unit._sasukeSusanoo) return;
    unit._sasukeSusanoo = true;
    unit._sasukeS1Cd = 2;
    unit._sasukeMoveBonus = (unit._sasukeMoveBonus || 0) + 3;
    unit._sasukeArmorBase = unit.armor || 0;
    unit.armor = (unit.armor || 0) + 2;
    if (unit.frozen) { unit.frozen = false; updateFrozenVisual(unit); }
    if (unit.treeBound) { unit.treeBound = false; if (typeof updateTreeVisual === 'function') updateTreeVisual(unit); }
    const el = (gameState.board[unit.row] && gameState.board[unit.row][unit.col]) ? gameState.board[unit.row][unit.col].querySelector('.unit') : null;
    if (el) el.classList.add('sasuke-susanoo');
    sendSkillFx('sasukeSusanoo', unit);
    showHeroDeployText(unit, '须佐能乎', '#000000', 1500);
    renderEnergyBar(unit, el);
    clearHighlights();
    gameState.selectedUnit = null;
}
function sasukeEndSusanoo(unit) {
    if (!unit || !unit._sasukeSusanoo) return;
    unit._sasukeSusanoo = false;
    unit.armor = Math.max(0, (unit.armor || 0) - 2);
    const el = (gameState.board[unit.row] && gameState.board[unit.row][unit.col]) ? gameState.board[unit.row][unit.col].querySelector('.unit') : null;
    if (el) el.classList.remove('sasuke-susanoo');
}

// 须佐期间普攻:向目标方向突进最多3格 + 3伤穿甲1,随后须佐消失
function sasukeDashSlash(attacker, target) {
    const dr = Math.sign(target.row - attacker.row);
    const dc = Math.sign(target.col - attacker.col);
    // 朝目标方向突进最多3格,可穿过目标(落点为路径上最后一个空格)
    let r = attacker.row, c = attacker.col, lastFree = null;
    for (let i = 0; i < 3; i++) {
        const nr = r + dr, nc = c + dc;
        if (!isValidPosition(nr, nc)) break;
        if (isBlueBase(nr, nc) || isRedBase(nr, nc)) break;
        const occ = gameState.units.find(u => u.id !== attacker.id && u.row === nr && u.col === nc);
        if (occ && occ.id !== target.id) break;
        r = nr; c = nc;
        if (!occ) lastFree = { row: nr, col: nc };
    }
    if (lastFree) {
        const oldCell = gameState.board[attacker.row][attacker.col];
        const fromR = attacker.row, fromC = attacker.col;
        const el = oldCell.querySelector('.unit');
        if (el) { oldCell.removeChild(el); gameState.board[lastFree.row][lastFree.col].appendChild(el); }
        attacker.row = lastFree.row;
        attacker.col = lastFree.col;
        slideUnitElement(el, fromR, fromC, lastFree.row, lastFree.col);
    }
    if (target && !target._removing) {
        const effArmor = Math.max(0, (target.armor || 0) - 1);
        const dmg = Math.max(0, 3 - effArmor);
        target.currentHp -= dmg;
        updateUnitHp(target);
        showCritText(target.row, target.col, '突进斩');
        if (target.currentHp <= 0) removeUnit(target);
        // 技能命中敌人:+1能量
        attacker.sasukeEnergy = Math.min(attacker.sasukeMaxEnergy || 4, (attacker.sasukeEnergy || 0) + 1);
        renderEnergyBar(attacker, gameState.board[attacker.row][attacker.col].querySelector('.unit'));
    }
    sasukeEndSusanoo(attacker);
}

// 技能2:炎遁·加具土命——第一段(5×5内选点,3×3黑炎2伤)
function enterSasukeFlame1(unit) {
    closeSasukeSkillModalFunc();
    clearHighlights();
    gameState.selectedUnit = unit;
    unit._sasukeFlameStage = 1;
    for (let r = unit.row - 3; r <= unit.row + 3; r++) {
        for (let c = unit.col - 3; c <= unit.col + 3; c++) {
            if (isValidPosition(r, c)) gameState.board[r][c].classList.add('pierce-target');
        }
    }
}
// 黑炎落点(两段)
function sasukeFlameCast(unit, row, col, stage) {
    clearHighlights();
    sendSkillFx('sasukeFlame', unit, row, col);
    if (stage === 1) {
        unit._sasukeS2Cd = 2;
        const hits = sasukeFlameHit(unit, row, col, 1, 2);
        sasukeAddFlame(unit, row, col, 1);
        unit._sasukeFlameHit = (unit._sasukeFlameHit || false) || hits > 0;
        showHeroDeployText(unit, '加具土命', '#000000', 1000);
        unit._sasukeFlameStage = 2;
        for (let r = row - 2; r <= row + 2; r++) {
            for (let c = col - 2; c <= col + 2; c++) {
                if (isValidPosition(r, c)) gameState.board[r][c].classList.add('pierce-target');
            }
        }
        return;
    }
    // 第二段:5×5黑炎3伤
    const hits2 = sasukeFlameHit(unit, row, col, 2, 3);
    sasukeAddFlame(unit, row, col, 2);
    unit._sasukeFlameHit = (unit._sasukeFlameHit || false) || hits2 > 0;
    unit._sasukeFlameStage = 0;
    if (unit._sasukeFlameHit) {
        unit.sasukeEnergy = Math.min(unit.sasukeMaxEnergy || 4, (unit.sasukeEnergy || 0) + 1);
        renderEnergyBar(unit, gameState.board[unit.row][unit.col].querySelector('.unit'));
    }
    unit._sasukeFlameHit = false;
    gameState.selectedUnit = null;
}
// 黑炎伤害(无视护甲)
function sasukeFlameHit(unit, row, col, radius, dmg) {
    let hits = 0;
    gameState.units.slice().forEach(u => {
        if (u.team === unit.team || u.ghost || u._removing) return;
        if (Math.max(Math.abs(u.row - row), Math.abs(u.col - col)) <= radius) {
            u.currentHp -= dmg;
            updateUnitHp(u);
            showCritText(u.row, u.col, '黑炎');
            if (u.currentHp <= 0) removeUnit(u);
            hits++;
        }
    });
    return hits;
}
// 登记黑炎区域(持续到敌方回合结束)
function sasukeAddFlame(unit, row, col, radius) {
    if (!gameState.sasukeFlames) gameState.sasukeFlames = [];
    gameState.sasukeFlames.push({ row, col, r: radius, team: unit.team, owner: unit.id });
    renderSasukeFlames();
}
function renderSasukeFlames() {
    document.querySelectorAll('.black-flame').forEach(el => el.remove());
    if (!gameState.sasukeFlames) return;
    gameState.sasukeFlames.forEach(fz => {
        for (let r = fz.row - fz.r; r <= fz.row + fz.r; r++) {
            for (let c = fz.col - fz.r; c <= fz.col + fz.r; c++) {
                if (!isValidPosition(r, c)) continue;
                const cover = document.createElement('div');
                cover.className = 'black-flame';
                if (r === fz.row && c === fz.col) cover.classList.add('black-flame-core');
                // 金铲铲:换成逼真的分层黑炎(普通模式维持原样式)
                if (gameState.gbMode) {
                    cover.classList.add('black-flame-gb');
                    cover.style.setProperty('--fd', (-Math.random() * 1.2).toFixed(2) + 's');
                    cover.style.setProperty('--fe', (-Math.random() * 1.7).toFixed(2) + 's');
                }
                gameState.board[r][c].appendChild(cover);
            }
        }
    });
}

// 技能3(大招):须佐能乎·贯——先进入选敌模式
function enterSasukeUltTargetMode(unit) {
    closeSasukeSkillModalFunc();
    clearHighlights();
    gameState.selectedUnit = unit;
    unit._sasukeUltTargeting = true;
    gameState.units.forEach(u => {
        if (u.team !== unit.team && !u.ghost && !u._removing) {
            gameState.board[u.row][u.col].classList.add('sasuke-ult-target');
        }
    });
}
// 选定敌人后释放:朝所选敌人的主轴方向,路径3×4,箭矢飞行后推人+伤害,爆炸后才生成黑炎
function sasukeUltimateAt(unit, target) {
    if ((unit.sasukeEnergy || 0) < 4) return;
    unit.sasukeEnergy -= 4;
    renderEnergyBar(unit, gameState.board[unit.row][unit.col].querySelector('.unit'));
    let dirR = unit.team === 'red' ? -1 : 1, dirC = 0;
    const dr = target.row - unit.row, dc = target.col - unit.col;
    if (Math.abs(dr) >= Math.abs(dc)) {
        dirR = Math.sign(dr) || (unit.team === 'red' ? -1 : 1);
        dirC = 0;
    } else {
        dirR = 0;
        dirC = Math.sign(dc);
    }
    // 3(宽)×4(长)路径
    const perpR = dirC, perpC = -dirR;
    const pathSet = new Set();
    for (let k = 1; k <= 4; k++) {
        for (let m = -1; m <= 1; m++) {
            const r = unit.row + dirR * k + perpR * m;
            const c = unit.col + dirC * k + perpC * m;
            if (isValidPosition(r, c)) pathSet.add(r + ',' + c);
        }
    }
    const inPath = u => pathSet.has(u.row + ',' + u.col);
    const norm = dirR * dirR + dirC * dirC;
    const proj = (r, c) => ((r - unit.row) * dirR + (c - unit.col) * dirC) / norm;
    const endRow = unit.row + dirR * 4, endCol = unit.col + dirC * 4;
    const FLIGHT = 1500;
    sendSkillFx('sasukeArrow', unit, target.row, target.col);
    showSasukeArrow(unit, dirR, dirC, FLIGHT);
    showHeroDeployText(unit, '须佐能乎·贯', '#000000', 1800);
    clearHighlights();
    gameState.selectedUnit = null;
    // 箭矢抵达:推送路径敌人 + 路径上敌人受3次2伤
    setTimeout(() => {
        if (gameState.gameOver) return;
        let enemies = gameState.units.filter(u => u.team !== unit.team && !u.ghost && !u._removing && inPath(u));
        // 连锁推开:沿途挡路的敌人被一起推到路径末端(建筑/霸体免疫)
        enemies.sort((a, b) => proj(b.row, b.col) - proj(a.row, a.col));
        const movedSet = new Set();
        enemies.forEach(e => {
            for (let step = 0; step < 6 && proj(e.row, e.col) < 4; step++) {
                if (!chainPush(e, dirR, dirC, movedSet)) break;
            }
        });
        // 路径上敌人受3次2伤(以推之前的快照为准)
        enemies.forEach(e => {
            if (e._removing || e.ghost) return;
            for (let i = 0; i < 3 && !e._removing; i++) {
                e.currentHp -= 2;
                updateUnitHp(e);
                if (e.currentHp <= 0) removeUnit(e);
            }
            showCritText(e.row, e.col, '贯');
        });
        // 箭矢爆炸
        showSasukeBoom(unit, dirR, dirC);
    }, FLIGHT);
    // 爆炸后才生成3×3黑炎(含爆炸3伤)
    setTimeout(() => {
        if (gameState.gameOver) return;
        sasukeFlameHit(unit, endRow, endCol, 1, 3);
        sasukeAddFlame(unit, endRow, endCol, 1);
    }, FLIGHT + 650);
}
// 大招箭矢/紫巨人视觉(箭矢飞向朝向,速度可调)
function showSasukeArrow(unit, dirR, dirC, duration) {
    const board = document.getElementById('gameBoard');
    if (!board) return;
    const cx = unit.col * cellW + cellW / 2;
    const cy = unit.row * cellH + cellH / 2;
    const L = 4 * cellH;
    const h = 2 * cellH;
    // 紫色人形须佐(立于骨架身后,即朝向相反侧)
    const human = document.createElement('div');
    human.className = 'sasuke-humanoid';
    human.innerHTML = '<div class="sh-head"></div><div class="sh-body"></div><div class="sh-arms"></div>';
    human.style.position = 'absolute';
    human.style.left = (cx - 16 - dirC * cellW * 0.55) + 'px';
    human.style.top = (cy - 20 - dirR * cellH * 0.55) + 'px';
    board.appendChild(human);
    // 紫色箭矢(绕骨架中心旋转到朝向,并缓慢飞向路径末端)
    const wrap = document.createElement('div');
    wrap.className = 'sasuke-arrow-wrap';
    wrap.style.left = cx + 'px';
    wrap.style.top = cy + 'px';
    wrap.style.transform = 'rotate(' + (Math.atan2(dirC, -dirR) * 180 / Math.PI) + 'deg)';
    const arrow = document.createElement('div');
    arrow.className = 'sasuke-arrow';
    arrow.style.height = h + 'px';
    arrow.style.top = (-0.3 * cellH) + 'px';
    arrow.style.transition = 'top ' + (duration || 1400) + 'ms linear';
    wrap.appendChild(arrow);
    board.appendChild(wrap);
    requestAnimationFrame(() => { arrow.style.top = (-L) + 'px'; });
    setTimeout(() => { human.remove(); wrap.remove(); }, (duration || 1400) + 300);
}
// 箭矢抵达末端的爆炸
function showSasukeBoom(unit, dirR, dirC) {
    const board = document.getElementById('gameBoard');
    if (!board) return;
    const ex = unit.col * cellW + cellW / 2 + dirC * 4 * cellW;
    const ey = unit.row * cellH + cellH / 2 + dirR * 4 * cellH;
    const boom = document.createElement('div');
    boom.className = 'sasuke-boom';
    boom.style.position = 'absolute';
    boom.style.left = (ex - 8) + 'px';
    boom.style.top = (ey - 8) + 'px';
    board.appendChild(boom);
    setTimeout(() => boom.remove(), 700);
}

// 技能框按钮绑定
(function wireSasukeSkillModal() {
    const m = document.getElementById('sasukeSkillModal');
    if (!m) return;
    const b1 = document.getElementById('sasukeSkill1Btn');
    const b2 = document.getElementById('sasukeSkill2Btn');
    const b3 = document.getElementById('sasukeSkill3Btn');
    const bc = document.getElementById('closeSasukeSkillModal');
    if (b1) b1.addEventListener('click', () => { const u = gameState._sasukeSelected; if (u) sasukeSkillArmor(u); });
    if (b2) b2.addEventListener('click', () => { const u = gameState._sasukeSelected; if (u) enterSasukeFlame1(u); });
    if (b3) b3.addEventListener('click', () => { const u = gameState._sasukeSelected; if (u) enterSasukeUltTargetMode(u); });
    if (bc) bc.addEventListener('click', closeSasukeSkillModalFunc);
    m.addEventListener('click', (e) => { if (e.target === m) closeSasukeSkillModalFunc(); });
})();

// 跃击:跳向敌人砸4伤,前方2×3敌人击退1格(霸体免疫)
function superKnightLeap(attacker, target) {
    const board = document.getElementById('gameBoard');
    // 跳跃动画:图标飞向敌人
    const cell = gameState.board[attacker.row][attacker.col];
    const el = cell.querySelector('.unit');
    const fromR = attacker.row, fromC = attacker.col;
    const finish = () => {
        // 4伤
        if (target && !target._removing && !target.ghost) {
            target.currentHp -= 4;
            updateUnitHp(target);
            showCritText(target.row, target.col, '跃击');
            if (target.currentHp <= 0) removeUnit(target);
        }
        // 落点 3×3 敌军全部向远离超骑方向击飞1格(含目标,霸体免疫)
        const fromR2 = attacker.row, fromC2 = attacker.col;
        for (let dr = -1; dr <= 1; dr++) {
            for (let dc = -1; dc <= 1; dc++) {
                const nr = target.row + dr, nc = target.col + dc;
                if (!isValidPosition(nr, nc)) continue;
                const u = gameState.units.find(e => e.row === nr && e.col === nc && e.team !== attacker.team && !e.ghost);
                if (!u) continue;
                const kdr = Math.sign(u.row - fromR2), kdc = Math.sign(u.col - fromC2);
                if (kdr === 0 && kdc === 0) continue;
                flingUnit(u, kdr, kdc, 1);
            }
        }
        // 落地:敌人旁空位(敌人死则占敌人格)
        let landR = target.row, landC = target.col;
        if (target && target.currentHp > 0) {
            let found = false;
            for (let rr2 = 1; rr2 <= 2 && !found; rr2++) {
                for (let dr2 = -rr2; dr2 <= rr2 && !found; dr2++) {
                    for (let dc2 = -rr2; dc2 <= rr2 && !found; dc2++) {
                        if (Math.max(Math.abs(dr2), Math.abs(dc2)) !== rr2) continue;
                        const lr = target.row + dr2, lc = target.col + dc2;
                        if (!isValidPosition(lr, lc)) continue;
                        if (gameState.units.some(u2 => u2.id !== attacker.id && u2.row === lr && u2.col === lc)) continue;
                        if (isBlueBase(lr, lc) || isRedBase(lr, lc)) continue;
                        landR = lr; landC = lc; found = true;
                    }
                }
            }
        }
        attacker.row = landR; attacker.col = landC;
        if (el) {
            el.style.cssText = '';
            if (el.parentNode) el.parentNode.removeChild(el);
            gameState.board[landR][landC].appendChild(el);
        }
        renderUnit(attacker);
        clearHighlights();
        gameState.selectedUnit = null;
    };
    if (!el) { finish(); return; }
    cell.removeChild(el);
    el.style.position = 'absolute';
    el.style.transform = 'none';
    el.style.left = (fromC * cellW + cellW / 2 - 10) + 'px';
    el.style.top = (fromR * cellH + cellH / 2 - 10) + 'px';
    el.style.transition = 'left 0.35s ease-in, top 0.35s ease-in';
    el.style.zIndex = '40';
    el.style.pointerEvents = 'none';
    board.appendChild(el);
    requestAnimationFrame(() => {
        el.style.left = (target.col * cellW + cellW / 2 - 10) + 'px';
        el.style.top = (target.row * cellH + cellH / 2 - 10) + 'px';
    });
    setTimeout(finish, 380);
}

// ===== 镜机制 =====
// 攻击后以敌人为对称点召唤分身(动画:冲过去重叠→召唤分身→镜倒退、分身走向对称位)
function mirrorSummonClone(mirror, target) {
    const er = target.row, ec = target.col;
    const fromR = mirror.row, fromC = mirror.col;
    // 对称中心 = 被攻击的敌人
    mirror._mirrorCenter = { row: er, col: ec };
    // 对称位置(关于敌人镜像)
    const cr = er + (er - fromR), cc = ec + (ec - fromC);
    if (!isValidPosition(cr, cc)) return;
    const hadClone = !!mirror._mirrorClone;
    mirror._mirrorClone = { row: cr, col: cc };
    const board = document.getElementById('gameBoard');
    const cell = gameState.board[fromR][fromC];
    const el = cell.querySelector('.unit');
    if (!el) { renderMirrorClone(mirror); return; }
    cell.removeChild(el);
    el.style.position = 'absolute';
    el.style.transform = 'none';
    el.style.left = (fromC * cellW + cellW / 2 - 10) + 'px';
    el.style.top = (fromR * cellH + cellH / 2 - 10) + 'px';
    el.style.transition = 'left 0.45s ease-in, top 0.45s ease-in';
    el.style.zIndex = '40';
    el.style.pointerEvents = 'none';
    board.appendChild(el);
    // 分身元素:已有分身则同步镜像移动;否则冲刺重叠后创建
    let cloneDiv = document.querySelector('.mirror-clone[data-owner="' + mirror.id + '"]');
    // 1. 镜冲向敌人(0.45s);分身(若已有)从对称位镜像移动到敌人处(与镜同步反向同距)
    requestAnimationFrame(() => {
        el.style.left = (ec * cellW + cellW / 2 - 10) + 'px';
        el.style.top = (er * cellH + cellH / 2 - 10) + 'px';
        if (cloneDiv) {
            cloneDiv.style.left = (ec * cellW + cellW / 2 - 14) + 'px';
            cloneDiv.style.top = (er * cellH + cellH / 2 - 14) + 'px';
        }
    });
    // 2. 到达敌人(重叠):第一次攻击在此处创建分身(重叠处)
    setTimeout(() => {
        if (!cloneDiv) {
            cloneDiv = document.createElement('div');
            cloneDiv.className = 'mirror-clone';
            cloneDiv.dataset.owner = mirror.id;
            cloneDiv.textContent = '镜';
            cloneDiv.style.position = 'absolute';
            cloneDiv.style.transform = 'none';
            cloneDiv.style.left = (ec * cellW + cellW / 2 - 14) + 'px';
            cloneDiv.style.top = (er * cellH + cellH / 2 - 14) + 'px';
            cloneDiv.style.transition = 'left 0.45s ease-in, top 0.45s ease-in';
            cloneDiv.style.zIndex = '40';
            cloneDiv.style.pointerEvents = 'none';
            board.appendChild(cloneDiv);
        }
        // 3. 镜倒退回原位;分身镜像移动:从敌人处(或重叠处)走到对称位置(反向同距)
        requestAnimationFrame(() => {
            el.style.left = (fromC * cellW + cellW / 2 - 10) + 'px';
            el.style.top = (fromR * cellH + cellH / 2 - 10) + 'px';
            cloneDiv.style.left = (cc * cellW + cellW / 2 - 14) + 'px';
            cloneDiv.style.top = (cr * cellH + cellH / 2 - 14) + 'px';
        });
        // 4. 动画结束:镜挂回原位、分身挂到对称位置
        setTimeout(() => {
            el.style.cssText = '';
            if (el.parentNode) el.parentNode.removeChild(el);
            const ncell = gameState.board[fromR][fromC];
            ncell.appendChild(el);
            if (cloneDiv.parentNode) cloneDiv.parentNode.removeChild(cloneDiv);
            renderUnit(mirror);
            renderMirrorClone(mirror);
        }, 470);
    }, 450);
}
// 渲染分身(半透明镜图标)
function renderMirrorClone(mirror) {
    document.querySelectorAll('.mirror-clone').forEach(el => { if (el.dataset.owner === mirror.id) el.remove(); });
    const cl = mirror._mirrorClone;
    if (!cl || !gameState.board[cl.row] || !gameState.board[cl.row][cl.col]) return;
    const div = document.createElement('div');
    div.className = 'mirror-clone';
    div.dataset.owner = mirror.id;
    div.textContent = '镜';
    gameState.board[cl.row][cl.col].appendChild(div);
}
function removeMirrorClone(mirror) {
    document.querySelectorAll('.mirror-clone').forEach(el => { if (el.dataset.owner === mirror.id) el.remove(); });
    if (mirror) mirror._mirrorClone = null;
}
// 双击分身:互换位置
function mirrorSwapWithClone(mirror) {
    const cl = mirror._mirrorClone;
    if (!cl) return;
    const mr = mirror.row, mc = mirror.col;
    mirror.row = cl.row; mirror.col = cl.col;
    cl.row = mr; cl.col = mc;
    renderUnit(mirror);
    renderMirrorClone(mirror);
    clearHighlights();
    gameState.selectedUnit = null;
}
// 技能选敌模式:4格内敌人标红
function enterMirrorSkillMode(mirror) {
    clearHighlights();
    gameState.units.forEach(u => {
        if (u.team === mirror.team || u.ghost) return;
        if (Math.max(Math.abs(u.row - mirror.row), Math.abs(u.col - mirror.col)) <= 4) {
            gameState.board[u.row][u.col].classList.add('tank-target');
        }
    });
}
// 技能开始:冲撞2伤+定身,创造圆形法阵
function mirrorSkillStart(mirror, target) {
    // 联机:镜大招动画同步
    sendSkillFx('mirrorSkill', mirror, target.row, target.col);
    // 开启法阵台词(黄色,2秒渐隐)
    showHeroDeployText(mirror, '怀八荒,入九重', '#f1c40f', 2000);
    mirror._mirrorSkillMode = false;
    mirror._mirrorSkillCd = 2;
    mirror._mirrorSkillTargetId = target.id;
    removeMirrorClone(mirror);
    const er = target.row, ec = target.col;
    let mr = er, mc = ec - 3, cr = er, cc = ec + 3;
    if (!isValidPosition(mr, mc)) { mr = er; mc = ec + 3; cr = er; cc = ec - 3; }
    const fromR = mirror.row, fromC = mirror.col;
    // 动画:镜冲向敌人(重叠)→ 冲撞2伤+定身 → 镜向左走3格、分身从敌人处向右走3格 → 法阵
    const board = document.getElementById('gameBoard');
    const cell = gameState.board[fromR][fromC];
    const el = cell.querySelector('.unit');
    const buildShards = () => {
        const radius = Math.max(1, Math.abs(mirror.row - target.row) + Math.abs(mirror.col - target.col));
        const shards = [];
        for (let dr = -radius; dr <= radius; dr++) {
            for (let dc = -radius; dc <= radius; dc++) {
                const dist = Math.sqrt(dr * dr + dc * dc);
                if (Math.abs(dist - radius) > 0.5) continue;
                const nr = er + dr, nc = ec + dc;
                if (!isValidPosition(nr, nc)) continue;
                if (isBlueBase(nr, nc) || isRedBase(nr, nc)) continue;
                shards.push({ row: nr, col: nc });
            }
        }
        mirror._mirrorShards = shards;
        renderMirrorShards(mirror);
        clearHighlights();
        gameState.selectedUnit = null;
    };
    if (!el) {
        // 兜底:瞬移放置
        mirror.row = mr; mirror.col = mc;
        renderUnit(mirror);
        mirror._mirrorClone = { row: cr, col: cc };
        renderMirrorClone(mirror);
        if (target && !target._removing && !target.ghost) {
            target.currentHp -= 2;
            updateUnitHp(target);
            showCritText(target.row, target.col, '镜冲撞');
            if (!(target.yangjian && target._yjTransformed)) target.stunned = true;
            target.stunnedTurns = 1;
            if (target.currentHp <= 0) removeUnit(target);
        }
        buildShards();
        // 联机:兜底路径同步(伤害/定身/位移)
        if (gameState.onlineMode && typeof syncOnlineNow === 'function') syncOnlineNow();
        return;
    }
    cell.removeChild(el);
    el.style.position = 'absolute';
    el.style.transform = 'none';
    el.style.left = (fromC * cellW + cellW / 2 - 10) + 'px';
    el.style.top = (fromR * cellH + cellH / 2 - 10) + 'px';
    el.style.transition = 'left 0.45s ease-in, top 0.45s ease-in';
    el.style.zIndex = '40';
    el.style.pointerEvents = 'none';
    board.appendChild(el);
    // 1. 镜冲向敌人(重叠)
    requestAnimationFrame(() => {
        el.style.left = (ec * cellW + cellW / 2 - 10) + 'px';
        el.style.top = (er * cellH + cellH / 2 - 10) + 'px';
    });
    // 2. 到达敌人:冲撞 2 伤 + 定身;分身从敌人处出现
    setTimeout(() => {
        if (target && !target._removing && !target.ghost) {
            target.currentHp -= 2;
            updateUnitHp(target);
            showCritText(target.row, target.col, '镜冲撞');
            if (!(target.yangjian && target._yjTransformed)) target.stunned = true;
            target.stunnedTurns = 1;
            if (target.currentHp <= 0) removeUnit(target);
        }
        const cloneDiv = document.createElement('div');
        cloneDiv.className = 'mirror-clone';
        cloneDiv.dataset.owner = mirror.id;
        cloneDiv.textContent = '镜';
        cloneDiv.style.position = 'absolute';
        cloneDiv.style.transform = 'none';
        cloneDiv.style.left = (ec * cellW + cellW / 2 - 14) + 'px';
        cloneDiv.style.top = (er * cellH + cellH / 2 - 14) + 'px';
        cloneDiv.style.transition = 'left 0.45s ease-in, top 0.45s ease-in';
        cloneDiv.style.zIndex = '40';
        cloneDiv.style.pointerEvents = 'none';
        board.appendChild(cloneDiv);
        // 3. 镜向左走3格 + 分身向右走3格
        requestAnimationFrame(() => {
            el.style.left = (mc * cellW + cellW / 2 - 10) + 'px';
            el.style.top = (mr * cellH + cellH / 2 - 10) + 'px';
            cloneDiv.style.left = (cc * cellW + cellW / 2 - 14) + 'px';
            cloneDiv.style.top = (cr * cellH + cellH / 2 - 14) + 'px';
        });
        // 4. 到达:归位 + 法阵生成
        setTimeout(() => {
            mirror.row = mr; mirror.col = mc;
            el.style.cssText = '';
            if (el.parentNode) el.parentNode.removeChild(el);
            gameState.board[mr][mc].appendChild(el);
            mirror._mirrorClone = { row: cr, col: cc };
            if (cloneDiv.parentNode) cloneDiv.parentNode.removeChild(cloneDiv);
            renderUnit(mirror);
            renderMirrorClone(mirror);
            buildShards();
            // 联机:动画完成后同步(伤害/定身/位移/法阵)
            if (gameState.onlineMode && typeof syncOnlineNow === 'function') syncOnlineNow();
        }, 470);
    }, 450);
}
// 镜大招纯视觉(联机接收方重放,无伤害结算)
function showMirrorSkillVisual(mirror, target) {
    if (!mirror || !target || target.row === undefined) return;
    const er = target.row, ec = target.col;
    const mr = mirror.row, mc = mirror.col;
    const radius = Math.max(1, Math.abs(mr - er) + Math.abs(mc - ec));
    const shards = [];
    for (let dr = -radius; dr <= radius; dr++) {
        for (let dc = -radius; dc <= radius; dc++) {
            const dist = Math.sqrt(dr * dr + dc * dc);
            if (Math.abs(dist - radius) > 0.5) continue;
            const nr = er + dr, nc = ec + dc;
            if (!isValidPosition(nr, nc)) continue;
            if (isBlueBase(nr, nc) || isRedBase(nr, nc)) continue;
            shards.push({ row: nr, col: nc });
        }
    }
    mirror._mirrorShards = shards;
    renderMirrorShards(mirror);
    // 冲撞视觉:单位向敌人闪一下(0.35s后复位)
    const board = document.getElementById('gameBoard');
    const cell = gameState.board[mr] && gameState.board[mr][mc];
    const el = cell ? cell.querySelector('.unit') : null;
    if (el && board) {
        el.style.transition = 'left 0.3s ease-in, top 0.3s ease-in';
        el.style.zIndex = '40';
        el.style.left = (ec * cellW + cellW / 2 - 10) + 'px';
        el.style.top = (er * cellH + cellH / 2 - 10) + 'px';
        setTimeout(() => { el.style.cssText = ''; renderUnit(mirror); }, 350);
    }
}
// 渲染镜片
function renderMirrorShards(mirror) {
    document.querySelectorAll('.mirror-shard').forEach(el => { if (el.dataset.owner === mirror.id) el.remove(); });
    (mirror._mirrorShards || []).forEach(s => {
        const div = document.createElement('div');
        div.className = 'mirror-shard';
        div.dataset.owner = mirror.id;
        div.textContent = '◇';
        gameState.board[s.row][s.col].appendChild(div);
    });
}
// 换位:镜与分身互换(经过敌人),敌人2伤穿甲1 + 镜片1真伤,回1血
function mirrorSwapOnce(mirror) {
    // 换位进行中锁:位置到了才能进行下一次换位
    if (mirror._mirrorSwapping) return;
    mirror._mirrorSwapping = true;
    const cl = mirror._mirrorClone;
    const target = gameState.units.find(u => u.id === mirror._mirrorSkillTargetId);
    if (!cl || !mirror._mirrorShards || mirror._mirrorShards.length === 0 || !target || target._removing || target.ghost) {
        mirror._mirrorSwapping = false;
        mirrorSkillEnd(mirror);
        return;
    }
    // 镜与分身互相飞向对方位置(必然经过中间的敌人)
    const board = document.getElementById('gameBoard');
    const unitEl = gameState.board[mirror.row][mirror.col].querySelector('.unit');
    const cloneEl = document.querySelector('.mirror-clone[data-owner="' + mirror.id + '"]');
    let remaining = 0;
    const finish = () => {
        if (--remaining > 0) return;
        mirror._mirrorSwapping = false;
        const mr2 = mirror.row, mc2 = mirror.col;
        mirror.row = cl.row; mirror.col = cl.col;
        cl.row = mr2; cl.col = mc2;
        renderUnit(mirror);
        renderMirrorClone(mirror);
        // 敌人 2 伤(穿甲1)+ 镜片 1 真伤 + 回血
        if (target.currentHp > 0) {
            const dmg = Math.max(0, 2 - Math.max(0, (target.armor || 0) - 1));
            target.currentHp -= dmg;
            updateUnitHp(target);
            showCritText(target.row, target.col, '换位');
            const shard = mirror._mirrorShards.shift();
            if (shard) {
                const fly = document.createElement('div');
                fly.className = 'mirror-shard-fly';
                fly.textContent = '◇';
                fly.style.left = (shard.col * cellW) + 'px';
                fly.style.top = (shard.row * cellH) + 'px';
                document.getElementById('gameBoard').appendChild(fly);
                setTimeout(() => {
                    fly.style.left = (target.col * cellW) + 'px';
                    fly.style.top = (target.row * cellH) + 'px';
                }, 30);
                setTimeout(() => fly.remove(), 400);
                target.currentHp -= 1;
                updateUnitHp(target);
            }
            mirror.currentHp = Math.min((mirror.maxHp || 4) + 1, (mirror.currentHp || 0) + 1);
            updateUnitHp(mirror);
            if (target.currentHp <= 0) {
                removeUnit(target);
                mirrorSkillEnd(mirror);
                return;
            }
        }
        renderMirrorShards(mirror);
        if (mirror._mirrorShards.length === 0) mirrorSkillEnd(mirror);
    };
    if (unitEl) {
        remaining++;
        const cell = gameState.board[mirror.row][mirror.col];
        cell.removeChild(unitEl);
        unitEl.style.position = 'absolute';
        unitEl.style.transform = 'none';
        unitEl.style.left = (mirror.col * cellW + cellW / 2 - 10) + 'px';
        unitEl.style.top = (mirror.row * cellH + cellH / 2 - 10) + 'px';
        unitEl.style.transition = 'left 0.25s ease-in, top 0.25s ease-in';
        unitEl.style.zIndex = '40';
        unitEl.style.pointerEvents = 'none';
        board.appendChild(unitEl);
        requestAnimationFrame(() => {
            unitEl.style.left = (cl.col * cellW + cellW / 2 - 10) + 'px';
            unitEl.style.top = (cl.row * cellH + cellH / 2 - 10) + 'px';
        });
        setTimeout(finish, 280);
    }
    if (cloneEl) {
        remaining++;
        cloneEl.style.position = 'absolute';
        cloneEl.style.transform = 'none';
        cloneEl.style.left = (cl.col * cellW + cellW / 2 - 14) + 'px';
        cloneEl.style.top = (cl.row * cellH + cellH / 2 - 14) + 'px';
        cloneEl.style.transition = 'left 0.25s ease-in, top 0.25s ease-in';
        cloneEl.style.zIndex = '40';
        cloneEl.parentNode.removeChild(cloneEl);
        board.appendChild(cloneEl);
        requestAnimationFrame(() => {
            cloneEl.style.left = (mirror.col * cellW + cellW / 2 - 14) + 'px';
            cloneEl.style.top = (mirror.row * cellH + cellH / 2 - 14) + 'px';
        });
        setTimeout(finish, 280);
    }
    if (remaining === 0) finish();
}
// 技能结束:剩余镜片自动攻击最近敌人
function mirrorSkillEnd(mirror) {
    if (mirror._mirrorShards && mirror._mirrorShards.length > 0) {
        mirror._mirrorShards.forEach(s => {
            const ne = gameState.units.filter(u => u.team !== mirror.team && !u.ghost && !u._removing)
                .sort((a, b) => (Math.abs(a.row - s.row) + Math.abs(a.col - s.col)) - (Math.abs(b.row - s.row) + Math.abs(b.col - s.col)))[0];
            if (ne) {
                ne.currentHp -= 1;
                updateUnitHp(ne);
                showCritText(ne.row, ne.col, '镜片');
                if (ne.currentHp <= 0) removeUnit(ne);
            }
        });
    }
    mirror._mirrorShards = [];
    mirror._mirrorSkillTargetId = null;
    mirror._mirrorSkillMode = false;
    removeMirrorClone(mirror);
    // 确保技能结束后场上留下的是本体(不透明图标)
    renderUnit(mirror);
    document.querySelectorAll('.mirror-shard').forEach(el => { if (el.dataset.owner === mirror.id) el.remove(); });
    clearHighlights();
    gameState.selectedUnit = null;
}

// 三个火枪手:②号在部署格,①号左下,③号右下(被占则就近)
function spawnThreeMusketeers(row, col, team) {
    const sid = "m3_" + Date.now() + "_" + Math.random().toString(36).slice(2, 5);
    const used = new Set();
    const spots = [
        { label: "2", row: row, col: col },
        { label: "1", row: row + 1, col: col - 1 },
        { label: "3", row: row + 1, col: col + 1 }
    ];
    spots.forEach((sp, idx) => {
        const spot = specFindSpot(sp.row, sp.col, used, team);
        if (!spot) return;
        used.add(spot.row + "," + spot.col);
        const u = {
            id: "musketeer3_" + sid + "_" + idx,
            cardId: "three_musketeers",
            name: "火枪手" + sp.label,
            artwork: "musketeer" + sp.label,
            team: team, row: spot.row, col: spot.col,
            attack: 3, maxHp: 6, currentHp: 6, armor: 0, armorPen: 0,
            moveRange: 4, attackRange: 5,
            meleeAttack: 4, meleeRange: 1, meleeDiagonal: true,
            threeMusketeerMember: true, squadId: sid
        };
        gameState.units.push(u);
        renderUnit(u);
    });
    if (typeof syncOnlineNow === "function") syncOnlineNow();
}

// ===== 精英冰人机制 =====
// 制造冰场(5×5,随自身移动,持续到敌方回合结束)
function activateEliteIceSkill(unit) {
    if (unit._iceSkillActive) return;
    unit._iceSkillActive = true;
    gameState.iceFields = gameState.iceFields.filter(f => f.owner !== unit.id);
    gameState.iceFields.push({ row: unit.row, col: unit.col, team: unit.team, owner: unit.id });
    renderIceFields();
    freezeEnemiesInIce(gameState.iceFields[gameState.iceFields.length - 1]);
    clearHighlights();
    gameState.selectedUnit = null;
}
// 渲染冰场(5×5 蓝色冰面)
function renderIceFields() {
    document.querySelectorAll('.ice-field').forEach(el => el.remove());
    gameState.iceFields.forEach(f => {
        for (let dr = -2; dr <= 2; dr++) {
            for (let dc = -2; dc <= 2; dc++) {
                const nr = f.row + dr, nc = f.col + dc;
                if (!isValidPosition(nr, nc)) continue;
                const ic = document.createElement('div');
                ic.className = 'ice-field';
                ic.style.position = 'absolute';
                gameState.board[nr][nc].appendChild(ic);
            }
        }
    });
}
// 冰冻冰场内所有敌人
function freezeEnemiesInIce(ice) {
    gameState.units.forEach(u => {
        if (u.team === ice.team || u.ghost || u.frozen || isImmuneToFreeze(u)) return;
        const d = Math.max(Math.abs(u.row - ice.row), Math.abs(u.col - ice.col));
        if (d <= 2) {
            u.frozen = true;
            // 金铲铲没有回合切换:冰冻改为 4 秒
            if (gameState.gbMode) u._gbFrozenUntil = Date.now() + 4000;
            updateFrozenVisual(u);
            buffSnowflakes(ice.team);
            notifyWinterSquash(u);
        }
    });
}
// 冰川菇:冰冻全屏敌方单位1回合并造成1点伤害
function glacierBurst(unit) {
    if (!unit) return;
    unit._glacierBurst = true;
    sendSkillFx('glacier', unit);
    const team = unit.team;
    gameState.units.slice().forEach(e => {
        if (e.team === team || e.ghost || e._removing) return;
        if (!isImmuneToFreeze(e)) {
            const _wasFrozen = !!e.frozen;
            e.frozen = true;
            updateFrozenVisual(e);
            notifyWinterSquash(e);
            if (!_wasFrozen) buffSnowflakes(team);
        }
        e.currentHp -= 1;
        updateUnitHp(e);
        if (e.currentHp <= 0) removeUnit(e);
    });
    showCritText(unit.row, unit.col, '冰川爆发');
    showGlacierFX();
    syncOnlineNow();
}
function showGlacierFX() {
    const board = document.getElementById('gameBoard');
    if (!board) return;
    const el = document.createElement('div');
    el.className = 'glacier-flash';
    el.style.position = 'absolute';
    el.style.left = '0';
    el.style.top = '0';
    el.style.width = '100%';
    el.style.height = '100%';
    el.style.zIndex = '35';
    el.style.pointerEvents = 'none';
    board.appendChild(el);
    setTimeout(() => el.remove(), 900);
}
// 小雪花:有敌人被冰冻时,永久+2攻击/+2生命(无上限)
function buffSnowflakes(team) {
    gameState.units.forEach(u => {
        if (!u.littleSnowflake || u.team !== team || u._removing) return;
        u.attack += 2;
        u.maxHp += 2;
        u.currentHp += 2;
        updateUnitHp(u);
        showCritText(u.row, u.col, '雪花+2');
    });
}
// 灼烧:立即解除冰冻
function thawIfBurned(unit) {
    if (unit.frozen) {
        unit.frozen = false;
        updateFrozenVisual(unit);
    }
}

// ===== 黑绝机制 =====
// 附身:加成队友
function possessUnit(card, host) {
    // 金铲铲:按黑绝星级给不同加成(一星 +3/+8,二星 +5/+11,三星 +8/+20,暴击 +10%/星)
    const _star = (gameState.gbMode && card && card._gbStar) ? card._gbStar : 0;
    const buff = _star
        ? { atk: _star >= 3 ? 8 : (_star === 2 ? 5 : 3),
            hp:  _star >= 3 ? 20 : (_star === 2 ? 11 : 8),
            crit: 0.1 * _star, move: 3 }
        : { atk: 2, hp: 2, crit: 0.25, move: 3 };
    host._possessed = true;
    host._zetsuBuff = buff;          // 记录加成,解除时按原值扣回
    host._zetsuStar = _star;
    host.zetsu = { currentHp: 7, maxHp: 7, revealed: false };
    host.attack = (host.attack || 0) + buff.atk;
    host.critChance = (host.critChance || 0) + buff.crit;
    host.maxHp = (host.maxHp || 1) + buff.hp;
    host.currentHp = (host.currentHp || 0) + buff.hp;
    host.moveRange = (host.moveRange || 0) + buff.move;
    updateUnitHp(host);
    const el = gameState.board[host.row] && gameState.board[host.row][host.col] ? gameState.board[host.row][host.col].querySelector('.unit') : null;
    if (el) el.classList.add('zetsu-possessed');
    showHeroDeployText(host, '黑绝附身 +' + buff.atk + '/+' + buff.hp, '#000', 1200);
}
// 收回附身加成
function releaseZetsu(unit) {
    if (!unit._possessed || !unit.zetsu) return;
    const b = unit._zetsuBuff || { atk: 2, hp: 2, crit: 0.25, move: 3 };
    unit.attack = Math.max(0, (unit.attack || 0) - b.atk);
    unit.critChance = Math.max(0, (unit.critChance || 0) - b.crit);
    unit.maxHp = Math.max(1, (unit.maxHp || 1) - b.hp);
    unit.currentHp = Math.min(unit.currentHp, unit.maxHp);
    unit.moveRange = Math.max(0, (unit.moveRange || 0) - b.move);
    unit._possessed = false;
    unit._zetsuBuff = null;
    unit.zetsu = null;
    updateUnitHp(unit);
    const el = gameState.board[unit.row] && gameState.board[unit.row][unit.col] ? gameState.board[unit.row][unit.col].querySelector('.unit') : null;
    if (el) { el.classList.remove('zetsu-possessed', 'zetsu-revealed'); }
}
// 黑绝技能:6格内敌人标红
function enterZetsuSkillMode(unit) {
    clearHighlights();
    gameState.units.forEach(u => {
        if (u.team === unit.team || u.ghost) return;
        if (u.flying) return; // 黑绝不能对空
        const d = Math.abs(u.row - unit.row) + Math.abs(u.col - unit.col);
        if (d <= 6) gameState.board[u.row][u.col].classList.add('tank-target');
    });
}
// 黑绝跳跃爆炸:跳过去→爆炸3伤(无溅射)→留在敌人旁边
function zetsuJumpAttack(unit, target) {
    unit._zetsuTargeting = false;
    unit._zetsuSkillUsed = true;
    clearHighlights();
    gameState.selectedUnit = null;
    const board = document.getElementById('gameBoard');
    const cell = gameState.board[unit.row][unit.col];
    const el = cell.querySelector('.unit');
    const fromR = unit.row, fromC = unit.col;
    if (!el) {
        unit.row = target.row; unit.col = target.col;
        renderUnit(unit);
        zetsuBoom(unit, target);
        return;
    }
    cell.removeChild(el);
    el.style.position = 'absolute';
    el.style.transform = 'none';
    el.style.left = (fromC * cellW + cellW / 2 - 10) + 'px';
    el.style.top = (fromR * cellH + cellH / 2 - 10) + 'px';
    el.style.transition = 'left 0.4s ease-in, top 0.4s ease-in';
    el.style.zIndex = '40';
    el.style.pointerEvents = 'none';
    board.appendChild(el);
    requestAnimationFrame(() => {
        el.style.left = (target.col * cellW) + 'px';
        el.style.top = (target.row * cellH) + 'px';
    });
    // 跳到敌人身上(0.4s动画)→ 停留1.5秒 → 爆炸 → 从敌人身上落下到旁边
    setTimeout(() => {
        // 停留 1.5 秒(黑绝踩在敌人身上)
        setTimeout(() => {
            zetsuBoom(unit, target);
            // 落点:目标死亡占目标格,否则敌人旁最近空位
            let landR = target.row, landC = target.col;
            if (target.currentHp > 0) {
                let found = false;
                for (let rr = 1; rr <= 3 && !found; rr++) {
                    for (let dr2 = -rr; dr2 <= rr && !found; dr2++) {
                        for (let dc2 = -rr; dc2 <= rr && !found; dc2++) {
                            if (Math.max(Math.abs(dr2), Math.abs(dc2)) !== rr) continue;
                            const lr = target.row + dr2, lc = target.col + dc2;
                            if (!isValidPosition(lr, lc)) continue;
                            if (gameState.units.some(u => u.id !== unit.id && u.row === lr && u.col === lc)) continue;
                            if (isBlueBase(lr, lc) || isRedBase(lr, lc)) continue;
                            landR = lr; landC = lc; found = true;
                        }
                    }
                }
            }
            unit.row = landR; unit.col = landC;
            el.style.cssText = '';
            if (el.parentNode) el.parentNode.removeChild(el);
            const ncell = gameState.board[unit.row][unit.col];
            ncell.appendChild(el);
            renderUnit(unit);
        }, 1500);
    }, 400);
}
// 黑绝爆炸:黑色特效 + 3伤(无溅射)
function zetsuBoom(unit, target) {
    if (!target || target._removing || target.ghost) return;
    const board = document.getElementById('gameBoard');
    const boom = document.createElement('div');
    boom.className = 'zetsu-explosion';
    boom.style.left = (target.col * cellW) + 'px';
    boom.style.top = (target.row * cellH) + 'px';
    boom.style.width = cellW + 'px';
    boom.style.height = cellH + 'px';
    board.appendChild(boom);
    setTimeout(() => boom.remove(), 500);
    target.currentHp -= 3;
    updateUnitHp(target);
    if (target.currentHp <= 0) removeUnit(target);
}

// 凋零毒:黑色毒雾(每回合1伤,不可叠加)
function applyWitherEffect(unit, attacker) {
    if (unit.ghost) return;
    if (!unit.witherTurns) {
        unit.witherTurns = 3;
        updateWitherVisual(unit);
    }
    // 金铲铲:实时对战,改为真实时间 3 秒、每秒 1 点真伤(伤害随星级提升)
    if (gameState.gbMode && typeof window.gbApplyWitherFrom === 'function') {
        try { window.gbApplyWitherFrom(attacker, unit); } catch (e) {}
    }
}
function updateWitherVisual(unit) {
    const cell = gameState.board[unit.row] ? gameState.board[unit.row][unit.col] : null;
    if (!cell) return;
    // 黑色毒雾覆盖层(明显特效)
    let fx = cell.querySelector('.wither-fx');
    if (unit.witherTurns > 0) {
        if (!fx) {
            fx = document.createElement('div');
            fx.className = 'wither-fx';
            cell.appendChild(fx);
        }
    } else if (fx) {
        fx.remove();
    }
    const unitEl = cell.querySelector('.unit');
    if (unitEl) {
        if (unit.witherTurns > 0) unitEl.classList.add('withering');
        else unitEl.classList.remove('withering');
    }
}

// 查克拉:立即获得2格能量(蓝色字,1.5秒渐隐)
function activateChakra(unit) {
    // 头顶有能量条的单位均可获得查克拉(佩恩/马斑/植物人/解斑/死门凯/佐助)
    if (!unit.shinraRange && !unit.madaraMaxEnergy && !unit.hashiMaxEnergy && !unit.solveMaxEnergy && !unit.guyMaxEnergy && !unit.sasukeMaxEnergy) return;
    const maxE = unit.hashiMaxEnergy || unit.madaraMaxEnergy || unit.painMaxEnergy || unit.solveMaxEnergy || unit.guyMaxEnergy || unit.sasukeMaxEnergy || 4;
    if (unit.hashirama) unit.hashiEnergy = Math.min(maxE, (unit.hashiEnergy || 0) + 2);
    else if (unit.madaraMaxEnergy) unit.madaraEnergy = Math.min(maxE, (unit.madaraEnergy || 0) + 2);
    else if (unit.solveMaxEnergy) unit.solveEnergy = Math.min(maxE, (unit.solveEnergy || 0) + 2);
    else if (unit.guyMaxEnergy) unit.guyEnergy = Math.min(maxE, (unit.guyEnergy || 0) + 2);
    else if (unit.sasukeMaxEnergy) unit.sasukeEnergy = Math.min(maxE, (unit.sasukeEnergy || 0) + 2);
    else unit.painEnergy = Math.min(maxE, (unit.painEnergy || 0) + 2);
    const el = gameState.board[unit.row][unit.col].querySelector('.unit');
    if (el) renderEnergyBar(unit, el);
    showHeroDeployText(unit, '查克拉', '#3498db', 1500);
    unit.chakraCd = 2;
}

// 佩恩技能伤害加成:狂暴+剩饭+黑绝附身攻击加成
function painSkillBonus(pain) {
    let b = (pain._rageAttack || 0) + (pain._leftoverBuff || 0);
    if (pain._possessed && pain.zetsu) b += 2; // 黑绝附身:技能伤害+2
    return b;
}

// 联机技能动画事件发送(对面播放同样技能动画)
// 音效:本地播放,同时广播给对手(联机时对方也听得到)
function sfxBoth(name, volume) {
    if (!name) return;
    if (window.playSfx) { try { window.playSfx(name, volume); } catch (e) {} }
    if (gameState.onlineMode && !window._fxSyncing && typeof ws !== 'undefined' && ws && ws.readyState === 1) {
        try { ws.send(JSON.stringify({ type: 'fx', fx: { kind: 'sfx', name: name } })); } catch (e) {}
    }
}

// 攻击音效节流:同一单位同一音效最短间隔,避免连击时太吵
function sfxThrottled(unit, name, minGapMs) {
    if (!unit || !name) return false;
    const now = Date.now();
    if (!unit._sfxAt) unit._sfxAt = {};
    if (now - (unit._sfxAt[name] || 0) < minGapMs) return false;
    unit._sfxAt[name] = now;
    try { sfxBoth(name); } catch (e) {}
    return true;
}

function sendSkillFx(kind, unit, targetRow, targetCol) {
    if (gameState.onlineMode && !window._fxSyncing && typeof ws !== 'undefined' && ws && ws.readyState === 1) {
        ws.send(JSON.stringify({ type: 'fx', fx: { kind: 'skill', skill: kind, row: unit ? unit.row : (targetRow || 0), col: unit ? unit.col : (targetCol || 0), fromR: unit ? unit.row : 0, fromC: unit ? unit.col : 0, toR: targetRow !== undefined ? targetRow : (unit ? unit.row : 0), toC: targetCol !== undefined ? targetCol : (unit ? unit.col : 0), team: unit ? unit.team : 'red' } }));
    }
}

// Pain 技能激活(双击 → 弹出技能栏,三个技能可自选释放)
function activatePainAbility(pain) {
    const canChibaku = (pain.painEnergy || 0) >= (pain.painMaxEnergy || 4);
    const canBansho = !pain._banshoUsed;
    const canShinra = !pain._shinraUsed && pain.abilityTimer <= 0;
    if (!canChibaku && !canBansho && !canShinra) {
        clearHighlights();
        gameState.selectedUnit = null;
        return;
    }
    openPainSkillModal(pain);
}

function openPainSkillModal(pain) {
    gameState._painSelected = pain;
    const b1 = document.getElementById('painSkill1Btn');
    const b2 = document.getElementById('painSkill2Btn');
    const b3 = document.getElementById('painSkill3Btn');
    if (b1) b1.disabled = !!pain._banshoUsed;
    if (b2) b2.disabled = !!pain._shinraUsed || pain.abilityTimer > 0;
    if (b3) b3.disabled = (pain.painEnergy || 0) < (pain.painMaxEnergy || 4);
    const m = document.getElementById('painSkillModal');
    if (m) m.classList.remove('hidden');
}
function closePainSkillModalFunc() {
    const m = document.getElementById('painSkillModal');
    if (m) m.classList.add('hidden');
    gameState._painSelected = null;
}
// 使用技能后的收尾(标记已攻击/清高亮/同步)
function painAfterSkill(pain) {
    if (pain._banshoUsed && pain._shinraUsed && !pain._chibakuBonus && (pain.painEnergy || 0) < (pain.painMaxEnergy || 4)) {
        gameState.attackedUnits.add(pain.id);
    }
    clearHighlights();
    gameState.selectedUnit = null;
    syncOnlineNow();
}
function painUseBansho(pain) {
    closePainSkillModalFunc();
    if (!pain || pain._banshoUsed) return;
    banshoTenin(pain);
    pain._banshoUsed = true;
    if (pain._chibakuBonus) pain._chibakuBonus--;
    painAfterSkill(pain);
}
function painUseShinra(pain) {
    closePainSkillModalFunc();
    if (!pain || pain._shinraUsed || pain.abilityTimer > 0) return;
    shinraTensei(pain);
    pain._shinraUsed = true;
    if (pain._chibakuBonus) pain._chibakuBonus--;
    painAfterSkill(pain);
}
function painUseChibaku(pain) {
    closePainSkillModalFunc();
    if (!pain || (pain.painEnergy || 0) < (pain.painMaxEnergy || 4)) return;
    chibakuTensei(pain);
    pain._chibakuBonus = 2;
    clearHighlights();
    gameState.selectedUnit = null;
    syncOnlineNow();
}
// 技能框按钮绑定
(function wirePainSkillModal() {
    const m = document.getElementById('painSkillModal');
    if (!m) return;
    const b1 = document.getElementById('painSkill1Btn');
    const b2 = document.getElementById('painSkill2Btn');
    const b3 = document.getElementById('painSkill3Btn');
    const bc = document.getElementById('closePainSkillModal');
    if (b1) b1.addEventListener('click', () => { const u = gameState._painSelected; if (u) painUseBansho(u); });
    if (b2) b2.addEventListener('click', () => { const u = gameState._painSelected; if (u) painUseShinra(u); });
    if (b3) b3.addEventListener('click', () => { const u = gameState._painSelected; if (u) painUseChibaku(u); });
    if (bc) bc.addEventListener('click', closePainSkillModalFunc);
    m.addEventListener('click', (e) => { if (e.target === m) closePainSkillModalFunc(); });
})();

// 神罗天征范围特效(纯视觉,联机重放用——对面看到原版动画)
function removeShinraField() {
    const f = gameState._shinraField;
    if (f && f.el && f.el.parentNode) f.el.remove();
    gameState._shinraField = null;
}
function showShinraVisual(row, col, radius, team) {
    if (window.playSfx) window.playSfx('pain_shinra');
    // 神罗文字(接收方重放时也显示)
    const cell = gameState.board[row] && gameState.board[row][col];
    if (cell && !cell.querySelector('.hero-deploy-text')) {
        const t = document.createElement('div');
        t.className = 'hero-deploy-text';
        t.textContent = '神罗天征';
        t.style.color = '#f2f7ff';
        t.style.animation = 'heroFloat 2.5s ease-out forwards';
        cell.appendChild(t);
        setTimeout(() => { if (t.parentNode) t.remove(); }, 2500);
    }
    const board = document.getElementById('gameBoard');
    if (!board) return;
    removeShinraField();
    const wCells = radius * 2 + 1;
    const wrap = document.createElement('div');
    wrap.className = 'shinra-field';
    wrap.style.left = ((col - radius) * cellW) + 'px';
    wrap.style.top = ((row - radius) * cellH) + 'px';
    wrap.style.width = (wCells * cellW) + 'px';
    wrap.style.height = (wCells * cellH) + 'px';
    // 地面投影:让球看起来真的悬在棋盘上
    const ground = document.createElement('div');
    ground.className = 'shinra-ground';
    wrap.appendChild(ground);
    // 立体球体(核心)
    const wrapW = wCells * cellW, wrapH = wCells * cellH;
    const orbSize = Math.max(20, Math.round(Math.min(wrapW, wrapH) * 0.62));
    const orb = document.createElement('div');
    orb.className = 'shinra-orb';
    orb.style.width = orbSize + 'px';
    orb.style.height = orbSize + 'px';
    orb.style.left = (wrapW / 2) + 'px';
    orb.style.top = (wrapH / 2 - orbSize * 0.10) + 'px';
    wrap.appendChild(orb);
    // 贴地扩散的冲击环(倾斜成椭圆,和球体形成立体感)
    for (let i = 0; i < 3; i++) {
        const ring = document.createElement('div');
        ring.className = 'shinra-ring';
        ring.style.animationDelay = (i * 0.38) + 's';
        wrap.appendChild(ring);
    }
    // 灰白尘粒向外飘散
    for (let i = 0; i < 26; i++) {
        const p = document.createElement('div');
        p.className = 'shinra-particle';
        const ang = Math.random() * Math.PI * 2;
        const dist = 30 + Math.random() * 60;
        p.style.left = (50 + (Math.random() * 8 - 4)) + '%';
        p.style.top = (50 + (Math.random() * 8 - 4)) + '%';
        p.style.setProperty('--dx', (Math.cos(ang) * dist).toFixed(1) + 'px');
        p.style.setProperty('--dy', (Math.sin(ang) * dist).toFixed(1) + 'px');
        p.style.animationDelay = (Math.random() * 0.8).toFixed(2) + 's';
        p.style.animationDuration = (1.4 + Math.random() * 0.8).toFixed(2) + 's';
        wrap.appendChild(p);
    }
    board.appendChild(wrap);
    // 持续到敌方回合结束(不自动消失)
    const _owner = gameState.units.find(u => u.row === row && u.col === col && u.team === (team || gameState.currentTurn));
    gameState._shinraField = { el: wrap, team: team || gameState.currentTurn, row: row, col: col, radius: radius, ownerId: _owner ? _owner.id : null };
}

// 神罗天征视觉跟随施法者移动
function syncShinraFieldToOwner(unit) {
    const f = gameState._shinraField;
    if (!f || !unit || f.ownerId !== unit.id) return;
    f.row = unit.row;
    f.col = unit.col;
    if (f.el) {
        f.el.style.left = ((unit.col - f.radius) * cellW) + "px";
        f.el.style.top = ((unit.row - f.radius) * cellH) + "px";
    }
}

function shinraTickOnce(team, row, col, radius, baseDmg) {
    const _base = (baseDmg == null || !(baseDmg > 0)) ? 1 : baseDmg;
    let hits = 0;
    gameState.units.slice().forEach(u => {
        if (u.team === team || u.ghost || u._removing) return;
        if (isUnitUntargetable(u)) return;   // 陨石升空/包裹中的单位不吃范围技能
        if (isHeroShieldedFrom(u)) return; // 英雄只吃疯狂大炮
        if (Math.max(Math.abs(u.row - row), Math.abs(u.col - col)) > radius) return;
        // 穿甲1点:每跳1伤,无视1点护甲
        // 神罗天征为持续多段伤害,不再单独判定闪避(避免同一轮被连续闪避)
        const dmg = Math.max(0, _base - Math.max(0, (u.armor || 0) - 1));
        if (dmg <= 0) return;
        u.currentHp -= dmg;
        updateUnitHp(u);
        showCritText(u.row, u.col, '神罗');
        if (u.currentHp <= 0) removeUnit(u);
        hits++;
    });
    // 大本营:每次跳伤只结算一次
    if (team === 'red') {
        let baseHit = false;
        for (let r = 0; r <= 2; r++) for (let c = 10; c <= 13; c++) {
            if (Math.max(Math.abs(r - row), Math.abs(c - col)) <= radius) baseHit = true;
        }
        if (baseHit) { damageBase(true, 1); updateBaseHpDisplay(); hits++; }
    } else {
        let baseHit = false;
        for (let r = 25; r <= 27; r++) for (let c = 10; c <= 13; c++) {
            if (Math.max(Math.abs(r - row), Math.abs(c - col)) <= radius) baseHit = true;
        }
        if (baseHit) { damageBase(false, 1); updateBaseHpDisplay(); hits++; }
    }
    return hits;
}
function shinraTensei(pain) {
    // 已被黑棒插住的敌人:延长到神罗天征结束
    gameState.units.forEach(u => { if (u._blackRod) u._rodWithShinra = true; });
    sendSkillFx('shinra', pain);
    const radius = pain.shinraRange;
    showShinraVisual(pain.row, pain.col, radius, pain.team);
    pain._shinraHits = 0;
    if (gameState.gbMode) {
        // 金铲铲:持续 5 秒,每 0.5 秒 2 点(穿甲1);释放期间佩恩定身,离开范围的敌人不再受伤
        const ticks = 10, gap = 500, per = 2;
        pain._gbRootedUntil = Date.now() + ticks * gap;
        for (let t = 0; t < ticks; t++) {
            setTimeout(() => {
                if (!pain || pain._removing) return;
                pain._shinraHits += shinraTickOnce(pain.team, pain.row, pain.col, radius, per);
                checkGameOver();
            }, t * gap);
        }
        setTimeout(() => {
            const f = gameState._shinraField;
            if (f && f.ownerId === pain.id) removeShinraField();
        }, ticks * gap + 200);
        pain.abilityTimer = 2;
        pain.shinraSkipNext = true;
        setTimeout(() => {
            if (!pain || pain._removing) return;
            if (pain._shinraHits > 0) {
                pain.painEnergy = Math.min(pain.painMaxEnergy, (pain.painEnergy || 0) + 1);
                try { renderEnergyBar(pain, gameState.board[pain.row] && gameState.board[pain.row][pain.col] ? gameState.board[pain.row][pain.col].querySelector('.unit') : null); } catch (e) {}
            }
        }, ticks * gap + 60);
        return;
    }
    // 己方回合:4次伤害,每次1点(穿甲1)
    for (let t = 0; t < 4; t++) {
        setTimeout(() => {
            if (!pain || pain._removing) return;
            pain._shinraHits += shinraTickOnce(pain.team, pain.row, pain.col, radius);
        }, t * 220);
    }
    pain.abilityTimer = 2;
    pain.shinraSkipNext = true;
    setTimeout(() => {
        if (!pain || pain._removing) return;
        if (pain._shinraHits > 0) {
            pain.painEnergy = Math.min(pain.painMaxEnergy, (pain.painEnergy || 0) + 1);
            renderEnergyBar(pain, gameState.board[pain.row] && gameState.board[pain.row][pain.col] ? gameState.board[pain.row][pain.col].querySelector('.unit') : null);
        }
        checkGameOver();
    }, 950);
}

// 万象天引动画(纯视觉,联机重放用——原版:文字+敌人被拉向佩恩)
function showBanshoVisual(pain) {
    if (window.playSfx) window.playSfx('pain_bansho');
    const board = document.getElementById('gameBoard');
    if (!board) return;
    const team = pain.team;
    const forward = team === 'red' ? -1 : 1;
    const banshoText = document.createElement('div');
    banshoText.className = 'hero-deploy-text';
    banshoText.textContent = '万象天引';
    banshoText.style.color = '#8b0000';
    banshoText.style.animation = 'heroFloat 1.5s ease-out forwards';
    gameState.board[pain.row][pain.col].appendChild(banshoText);
    setTimeout(() => { if (banshoText.parentNode) banshoText.remove(); }, 1500);
    gameState.units.filter(uu => uu.team !== team && !uu._removing).forEach(u => {
        if (Math.abs(u.row - pain.row) <= 3 && Math.abs(u.col - pain.col) <= 3) {
            const oldCell = gameState.board[u.row] && gameState.board[u.row][u.col];
            const el = oldCell ? oldCell.querySelector('.unit') : null;
            if (!el) return;
            el.style.transition = 'left 0.4s ease-in, top 0.4s ease-in';
            el.style.left = (pain.col * cellW + cellW / 2 - 10) + 'px';
            el.style.top = (pain.row * cellH + cellH / 2 - 10) + 'px';
            setTimeout(() => { if (el.parentNode) el.remove(); }, 500);
        }
    });
    // 动画结束:重渲染所有单位(还原被移动的元素,避免对方视角卡住)
    setTimeout(() => { gameState.units.forEach(u => { const c = gameState.board[u.row] && gameState.board[u.row][u.col]; if (c) renderUnit(u); }); }, 900);
}

// 佩恩:黑棒插住(无法行动/攻击/反击)
function applyBlackRod(unit) {
    if (!unit || unit._removing || unit.ghost) return;
    if (tryUnitDodge(unit)) return;
    unit._blackRod = true;
    // 金铲铲里没有回合切换:黑棒固定插住 3 秒(不能移动/攻击/反击)
    if (gameState.gbMode) unit._gbBlackRodUntil = Date.now() + 3000;
    renderBlackRod(unit);
    showCritText(unit.row, unit.col, "黑棒");
}
function renderBlackRod(unit) {
    const cell = gameState.board[unit.row] && gameState.board[unit.row][unit.col];
    if (!cell) return;
    cell.querySelectorAll(".black-rod").forEach(el => el.remove());
    if (!unit._blackRod) return;
    const host = cell.querySelector(".unit") || cell;
    const wrap = document.createElement("div");
    wrap.className = "black-rod";
    const bar = document.createElement("i");
    bar.style.transform = "translate(-50%, -50%) rotate(-45deg)";
    wrap.appendChild(bar);
    host.appendChild(wrap);
}
function clearBlackRod(unit) {
    if (!unit) return;
    unit._blackRod = false;
    const cell = gameState.board[unit.row] && gameState.board[unit.row][unit.col];
    if (!cell) return;
    cell.querySelectorAll(".black-rod").forEach(el => el.remove());
}

function banshoTenin(pain) {
    // 联机:万象天引动画同步
    if (window.playSfx) window.playSfx('pain_bansho');
    sendSkillFx('bansho', pain);
    const team = pain.team;
    const forward = team === 'red' ? -1 : 1;
    // 拉扯前方 5x5
    pain._banshoHits = 0;
    // 万象天引文字
    if (pain._banshoText) pain._banshoText.remove();
    const banshoText = document.createElement('div');
    banshoText.className = 'hero-deploy-text';
    banshoText.textContent = '万象天引';
    banshoText.style.color = '#8b0000';
    banshoText.style.animation = 'heroFloat 1.5s ease-out forwards';
    gameState.board[pain.row][pain.col].appendChild(banshoText);
    pain._banshoText = banshoText;
    setTimeout(() => { if (pain._banshoText === banshoText) { banshoText.remove(); pain._banshoText = null; } }, 1500);
    for (let dr = 0; dr <= pain.banshoRange * 2; dr++) {
        for (let dc = -pain.banshoRange; dc <= pain.banshoRange; dc++) {
            const tr = pain.row + forward * (dr + 1);
            const tc = pain.col + dc;
            if (!isValidPosition(tr, tc)) continue;
            const u = gameState.units.find(uu => uu.row === tr && uu.col === tc && uu.team !== team && !uu.ghost && !isHeroShieldedFrom(uu));
            if (!u) continue;
            // 伤害+能量(无论拉没拉到)
            // 闪避:免伤、不插黑棒、也不被拉
            if (tryUnitDodge(u)) continue;
            u.currentHp -= pain._crogDebuffed ? 1 : (pain.banshoDamage + painSkillBonus(pain));
            updateUnitHp(u);
            showCritText(u.row, u.col, '万象');
            if (u.currentHp <= 0) { removeUnit(u); }
            else { u._banshoMarked = true; }
            pain._banshoHits++;
            // 尝试拉到最近空位
            let placed = false;
            for (let pr = 1; pr <= dr + 1; pr++) {
                const nr = pain.row + forward * pr;
                if (!isValidPosition(nr, u.col)) break;
                if (gameState.units.some(uu => uu.row === nr && uu.col === u.col)) continue;
                if (isBlueBase(nr, u.col) || isRedBase(nr, u.col)) continue;
                const oldCell = gameState.board[u.row][u.col];
                const newCell = gameState.board[nr][u.col];
                const unitEl = oldCell.querySelector('.unit');
                const fromR = u.row, fromC = u.col;
                if (unitEl) { oldCell.removeChild(unitEl); newCell.appendChild(unitEl); }
                u.row = nr;
                slideUnitElement(unitEl, fromR, fromC, nr, u.col);
                placed = true;
                break;
            }
        }
    }
    // 被拉到位后再插黑棒,确保插在图标当前位置
    gameState.units.forEach(u => {
        if (u.team === team || u.ghost || u._removing || u.currentHp <= 0) return;
        if (!u._banshoMarked) return;
        applyBlackRod(u);
        u._banshoMarked = false;
    });
    pain.abilityPhase = 0;
    if (pain._banshoHits > 0) { pain.painEnergy = Math.min(pain.painMaxEnergy, (pain.painEnergy || 0) + 1); renderEnergyBar(pain, gameState.board[pain.row][pain.col].querySelector(".unit")); }
    pain._banshoHits = 0;
}

// ===== 马斑技能(重做) =====
// 马斑命中施加燃烧:普通模式持续2回合,每回合1点真实伤害
// 金铲铲:改成实时 3 秒、每秒 1 点真伤(可刷新,伤害随星级)
function applyMadaraBurn(u, src) {
    if (!u || u._removing || u.ghost) return;
    u.burnTurns = 2;
    u.burnDamage = 1;
    updateBurnVisual(u);
    if (gameState.gbMode && typeof window.gbApplyBurnFrom === 'function') {
        try { window.gbApplyBurnFrom(src || null, u); } catch (e) {}
    }
}
// 天下无双期间 / 陨石演出期间:马斑不能用技能
function madaraSkillsLocked(m) {
    if (!m) return true;
    if (m.inMusou) return true;
    if (m._madaraMeteorUntil && Date.now() < m._madaraMeteorUntil) return true;
    if (gameState._meteorAnimating) return true;
    return false;
}

function openMadaraSkillModal(madara) {
    gameState._madaraSelected = madara;
    const attacked = gameState.attackedUnits.has(madara.id);
    const b1 = document.getElementById('madaraSkill1Btn');
    const b3 = document.getElementById('madaraSkill3Btn');
    const b4 = document.getElementById('madaraSkill4Btn');
    const b5 = document.getElementById('madaraSkill5Btn');
    const _locked = madaraSkillsLocked(madara);
    if (_locked) {
        [b1, b3, b4, b5, document.getElementById('madaraSkill2Btn')].forEach(btn => { if (btn) btn.disabled = true; });
        try { showHeroDeployText(madara, '无双/陨石中', '#f1c40f', 900); } catch (e) {}
        const m0 = document.getElementById('madaraSkillModal');
        if (m0) m0.classList.remove('hidden');
        return;
    }
    if (b1) { b1.textContent = attacked ? '乱舞' : '破军'; b1.disabled = !!madara._madaraS1Used; }
    if (b3) b3.disabled = !!madara._madaraS2Used;
    if (b4) b4.disabled = !(madara._madaraAirborne && !madara._madaraStompUsed);
    if (b5) b5.disabled = (madara.madaraEnergy || 0) < 4 || !!madara.inMusou;
    const m = document.getElementById('madaraSkillModal');
    if (m) m.classList.remove('hidden');
}
function closeMadaraSkillModalFunc() {
    const m = document.getElementById('madaraSkillModal');
    if (m) m.classList.add('hidden');
    gameState._madaraSelected = null;
}
// 一技能:破军(未普攻)/乱舞(本回合先普攻)
function madaraUseS1(madara) {
    closeMadaraSkillModalFunc();
    if (!madara || madara._madaraS1Used) return;
    if (madaraSkillsLocked(madara)) return;
    if (gameState.attackedUnits.has(madara.id)) {
        madaraRanbu(madara);
    } else {
        madara._madaraDirMode = true;
        enterMadaraDirMode(madara);
    }
}
function enterMadaraDirMode(madara) {
    clearHighlights();
    gameState.selectedUnit = madara;
    [[-1,0],[1,0],[0,-1],[0,1]].forEach(([dr,dc]) => {
        for (let k = 1; k <= 3; k++) {
            const r = madara.row + dr*k, c = madara.col + dc*k;
            if (isValidPosition(r,c)) gameState.board[r][c].classList.add('pierce-target');
        }
    });
}
function madaraPoJunCast(madara, dirR, dirC) {
    madara._madaraDirMode = false;
    sendSkillFx('madaraPoJun', madara, madara.row + dirR * 3, madara.col + dirC * 3);
    madara._madaraS1Used = true;
    let hit = false;
    for (let k = 1; k <= 3; k++) {
        const r = madara.row + dirR*k, c = madara.col + dirC*k;
        if (!isValidPosition(r,c)) continue;
        const u = gameState.units.find(x => x.row === r && x.col === c && x.team !== madara.team && !x.ghost && !x._removing);
        if (u) {
            u.currentHp -= 3;
            updateUnitHp(u);
            showCritText(u.row, u.col, '破军');
            applyMadaraBurn(u, madara);
            if (u.currentHp <= 0) removeUnit(u);
            hit = true;
        }
    }
    showMadaraPoJunFX(madara, dirR, dirC);
    if (hit && !madara.inMusou) {
        madara.madaraEnergy = Math.min(madara.madaraMaxEnergy, (madara.madaraEnergy||0) + 1);
        renderEnergyBar(madara, gameState.board[madara.row][madara.col].querySelector('.unit'));
    }
    clearHighlights();
    gameState.selectedUnit = null;
    syncOnlineNow();
}
// 乱舞:5×5内每圈对敌人各造成2伤(戟转到目标时才结算,转3圈=3次)
function madaraRanbu(madara) {
    madara._madaraS1Used = true;
    sendSkillFx('madaraRanbu', madara);
    madara._madaraS1Stage2Ready = true;
    showMadaraRanbuFX(madara);
    const PERIOD = 700;   // 与CSS每圈时长一致
    const ROUNDS = 3;
    let hit = false;
    const inRange = e => !e._removing && !e.ghost && Math.max(Math.abs(e.row - madara.row), Math.abs(e.col - madara.col)) <= 2;
    const angleOf = e => {
        // 角度:0=正上,顺时针;戟是一条线,取 mod 180 即首次掠过的时刻
        let a = Math.atan2(e.col - madara.col, -(e.row - madara.row)) * 180 / Math.PI;
        a = ((a % 180) + 180) % 180;
        return a;
    };
    for (let r = 0; r < ROUNDS; r++) {
        gameState.units.filter(e => e.team !== madara.team && !e.ghost && !e._removing && Math.max(Math.abs(e.row - madara.row), Math.abs(e.col - madara.col)) <= 2)
            .forEach(e => {
                const delay = r * PERIOD + (angleOf(e) / 360) * PERIOD;
                setTimeout(() => {
                    if (!inRange(e)) return;
                    e.currentHp -= 2;
                    updateUnitHp(e);
                    applyMadaraBurn(e, madara);
                    showCritText(e.row, e.col, '乱舞');
                    if (e.currentHp <= 0) removeUnit(e);
                    hit = true;
                }, delay);
            });
    }
    setTimeout(() => {
        if (hit && !madara.inMusou) {
            madara.madaraEnergy = Math.min(madara.madaraMaxEnergy, (madara.madaraEnergy||0) + 1);
            renderEnergyBar(madara, gameState.board[madara.row][madara.col].querySelector('.unit'));
        }
        if (madara._madaraS1Stage2Ready && !madara._madaraS1Stage2Used && !madara._removing) {
            gameState.selectedUnit = madara;
            madaraEnterStage2(madara);
        } else {
            clearHighlights();
            gameState.selectedUnit = null;
        }
        syncOnlineNow();
    }, ROUNDS * PERIOD + 120);
}
// 乱舞第二段:选4格内敌人 → 跃到其前方 → 火柱3×3 3伤
function madaraUseStage2(madara) {
    closeMadaraSkillModalFunc();
    if (!madara || !madara._madaraS1Stage2Ready || madara._madaraS1Stage2Used) return;
    if (madaraSkillsLocked(madara)) return;
    madaraEnterStage2(madara);
}
// 进入乱舞第二段选格模式(乱舞结束后自动调用)
function madaraEnterStage2(madara) {
    if (!madara || madara._removing) return;
    madara._madaraStage2Mode = true;
    gameState.selectedUnit = madara;
    clearHighlights();
    for (let r = madara.row - 3; r <= madara.row + 3; r++) {
        for (let c = madara.col - 3; c <= madara.col + 3; c++) {
            if (!isValidPosition(r, c)) continue;
            if (isBlueBase(r, c) || isRedBase(r, c)) continue;
            if (Math.max(Math.abs(r - madara.row), Math.abs(c - madara.col)) > 3) continue;
            gameState.board[r][c].classList.add('pierce-target');
        }
    }
}
function madaraLeapPillar(madara, target) {
    madara._madaraStage2Mode = false;
    madara._madaraS1Stage2Used = true;
    clearHighlights();
    gameState.selectedUnit = null;
    const oldCell = gameState.board[madara.row][madara.col];
    const unitEl = oldCell.querySelector('.unit');
    for (const [dr,dc] of [[-1,0],[1,0],[0,-1],[0,1]]) {
        const nr = target.row + dr, nc = target.col + dc;
        if (!isValidPosition(nr,nc)) continue;
        if (isBlueBase(nr,nc) || isRedBase(nr,nc)) continue;
        if (gameState.units.some(u => u.id !== madara.id && u.row === nr && u.col === nc)) continue;
        const mr = madara.row, mc = madara.col;
        madara.row = nr; madara.col = nc;
        if (unitEl) { oldCell.removeChild(unitEl); gameState.board[nr][nc].appendChild(unitEl); }
        slideUnitElement(unitEl, mr, mc, nr, nc);
        break;
    }
    // 等马斑滑行到位后再放火柱
    setTimeout(() => { showFirePillar(target.row, target.col, { big: true }); }, 360);
    setTimeout(() => {
        let hit = false;
        gameState.units.slice().forEach(e => {
            if (e.team === madara.team || e.ghost || e._removing) return;
            if (Math.max(Math.abs(e.row - target.row), Math.abs(e.col - target.col)) <= 1) {
                e.currentHp -= 3;
                updateUnitHp(e);
                applyMadaraBurn(e, madara);
                if (e.currentHp <= 0) removeUnit(e);
                hit = true;
            }
        });
        syncOnlineNow();
    }, 800);
    syncOnlineNow();
}
// 二技能·绝空(第一段):跳起变空中单位
// 绝空落地选格:3格内空格标红
function madaraMarkStompTargets(madara) {
    if (!madara || madara._removing || !madara._madaraAirborne || madara._madaraStompUsed) return;
    if (gameState.currentTurn === madara.team) gameState.selectedUnit = madara;
    for (let r = madara.row - 3; r <= madara.row + 3; r++) {
        for (let c = madara.col - 3; c <= madara.col + 3; c++) {
            if (!isValidPosition(r, c)) continue;
            if (isBlueBase(r, c) || isRedBase(r, c)) continue;
            if (Math.max(Math.abs(r - madara.row), Math.abs(c - madara.col)) > 3) continue;
            const occ = gameState.units.find(u => u.row === r && u.col === c && !u._removing && !u.ghost);
            // 空格永远可落;本回合已普攻过的马斑,敌人所在格也可以落(落地时把该单位挤到旁边)
            if (occ && !(gameState.attackedUnits.has(madara.id) && occ.team !== madara.team)) continue;
            gameState.board[r][c].classList.add('stomp-target');
        }
    }
}
function madaraJueKong(madara) {
    closeMadaraSkillModalFunc();
    if (!madara || madara._madaraS2Used) return;
    if (madaraSkillsLocked(madara)) return;
    madara._madaraS2Used = true;
    madara._madaraAirborne = true;
    madara.flying = true;
    // 防止释放绝空的同一次点击立刻触发第二段
    madara._madaraStompReadyAt = performance.now() + 350;
    // 落地选格模式:3格内空格标红,与普通移动区分
    setTimeout(() => {
        madaraMarkStompTargets(madara);
    }, 400);
    // 空中阶段获得一次额外普通攻击,且不会被不对空单位反击
    gameState.attackedUnits.delete(madara.id);
    madara._airAttackBonus = true;
    sendSkillFx('madaraJump', madara);
    showMadaraJumpFX(madara);
    clearHighlights();
    gameState.selectedUnit = madara;
    showActionMode(madara);
    syncOnlineNow();
}
// 绝空第二段:选3格内任意格(空格/敌人)为落点 → 落下践踏3×3 2伤
function madaraUseStomp(madara) {
    closeMadaraSkillModalFunc();
    if (!madara || !madara._madaraAirborne || madara._madaraStompUsed) return;
    if (madaraSkillsLocked(madara)) return;
    madara._madaraStompMode = true;
    gameState.selectedUnit = madara;
    clearHighlights();
    for (let r = madara.row - 3; r <= madara.row + 3; r++) {
        for (let c = madara.col - 3; c <= madara.col + 3; c++) {
            if (!isValidPosition(r, c)) continue;
            if (isBlueBase(r, c) || isRedBase(r, c)) continue;
            if (Math.max(Math.abs(r - madara.row), Math.abs(c - madara.col)) > 3) continue;
            gameState.board[r][c].classList.add('pierce-target');
        }
    }
}
function madaraStomp(madara, land) {
    madara._madaraStompMode = false;
    madara._madaraStompUsed = true;
    madara._madaraAirborne = false;
    madara.flying = false;
    clearHighlights();
    gameState.selectedUnit = null;
    // 先落位:马斑从空中落到棋盘,落地瞬间再爆出戟插地特效与践踏伤害
    setTimeout(() => {
        const oldCell = gameState.board[madara.row][madara.col];
        const unitEl = oldCell.querySelector(".unit");
        // 落点有存活单位:先把它挤到最近的空格,保证马斑落在选择的格子上
        const occupant = gameState.units.find(x => x.id !== madara.id && x.row === land.row && x.col === land.col && !x._removing);
        if (occupant) {
            let best = null, bd = Infinity;
            for (let rr = 0; rr < BOARD_ROWS; rr++) {
                for (let cc = 0; cc < BOARD_COLS; cc++) {
                    if (rr === land.row && cc === land.col) continue;
                    if (isBlueBase(rr, cc) || isRedBase(rr, cc)) continue;
                    if (gameState.units.some(x => x.id !== occupant.id && x.row === rr && x.col === cc)) continue;
                    const d = Math.abs(rr - land.row) + Math.abs(cc - land.col);
                    if (d < bd) { bd = d; best = { row: rr, col: cc }; }
                }
            }
            if (best) { occupant.row = best.row; occupant.col = best.col; renderUnit(occupant); }
        }
        // 马斑落在玩家选择的落点
        if (unitEl) {
            const destCell = gameState.board[land.row][land.col];
            if (destCell !== oldCell) {
                oldCell.removeChild(unitEl);
                destCell.appendChild(unitEl);
            }
        }
        madara.row = land.row;
        madara.col = land.col;
        // 下落动画:从上方两格落到地面
        if (unitEl) {
            unitEl.style.transition = "none";
            unitEl.style.translate = "0px " + (-2 * cellH) + "px";
            void unitEl.offsetWidth;
            unitEl.style.transition = "translate 190ms cubic-bezier(0.4, 0, 1, 1)";
            unitEl.style.translate = "0px 0px";
            setTimeout(() => {
                unitEl.style.transition = "";
                unitEl.style.translate = "";
            }, 230);
        }
        // 落地瞬间:戟插地特效 + 践踏伤害
        setTimeout(() => {
            showMadaraStompFX(land.row, land.col);
            sendSkillFx("madaraStomp", madara, land.row, land.col);
            let hit = false;
            gameState.units.slice().forEach(e => {
                if (e.team === madara.team || e.ghost || e._removing) return;
                if (Math.max(Math.abs(e.row - land.row), Math.abs(e.col - land.col)) <= 1) {
                    e.currentHp -= 2;
                    updateUnitHp(e);
                    if (e.currentHp <= 0) removeUnit(e);
                    hit = true;
                }
            });
            if (hit && !madara.inMusou) {
                madara.madaraEnergy = Math.min(madara.madaraMaxEnergy, (madara.madaraEnergy || 0) + 1);
                const uel = gameState.board[madara.row][madara.col].querySelector(".unit");
                if (uel) renderEnergyBar(madara, uel);
            }
            syncOnlineNow();
        }, 190);
    }, 500);
    syncOnlineNow();
}
// ===== 神风特攻机 =====
function openKamikazeSkillModal(u) {
    if (!u) return;
    gameState._kamiSelected = u;
    const b = document.getElementById('kamikazeBombBtn');
    if (b) b.disabled = !!u._bombUsed;
    const m = document.getElementById('kamikazeModal');
    if (m) m.classList.remove('hidden');
}
function closeKamikazeModal() {
    const m = document.getElementById('kamikazeModal');
    if (m) m.classList.add('hidden');
    gameState._kamiSelected = null;
}
// 投弹:💣从机上落下 → 落地后以自身为中心 5×5 爆炸 4 伤
function kamikazeDropBomb(u) {
    if (!u || u._removing || u._bombUsed) return;
    u._bombUsed = true;
    closeKamikazeModal();
    sendSkillFx('kamikazeBomb', u);
    showKamikazeBombDrop(u.row, u.col);
    // 落地之后才有爆炸与伤害
    setTimeout(() => {
        showKamikazeBoom(u.row, u.col);
        gameState.units.slice().forEach(e => {
            if (e.team === u.team || e.ghost || e._removing) return;
            if (Math.max(Math.abs(e.row - u.row), Math.abs(e.col - u.col)) > 2) return;
            e.currentHp -= 4;
            updateUnitHp(e);
            if (e.currentHp <= 0) removeUnit(e);
        });
        syncOnlineNow();
    }, 560);
}
// 炸弹下落(纯视觉:💣 从机上落到棋盘)
function showKamikazeBombDrop(row, col) {
    const board = document.getElementById('gameBoard');
    if (!board) return;
    const cx = col * cellW + cellW / 2, cy = row * cellH + cellH / 2;
    const bomb = document.createElement('div');
    bomb.className = 'kamikaze-bomb';
    bomb.textContent = '💣';
    bomb.style.left = cx + 'px';
    bomb.style.top = (cy - 160) + 'px';
    board.appendChild(bomb);
    requestAnimationFrame(() => {
        bomb.style.transition = 'top 0.5s cubic-bezier(0.4, 0, 0.9, 0.6)';
        bomb.style.top = cy + 'px';
    });
    setTimeout(() => { if (bomb.parentNode) bomb.remove(); }, 580);
}
// 阵亡喊话(红色,2 秒后渐变消失)
function showKamikazeShout(row, col) {
    const cell = gameState.board[row] && gameState.board[row][col];
    if (!cell) return;
    const el = document.createElement('div');
    el.className = 'kamikaze-shout';
    el.textContent = '天闹黑卡！板载！';
    cell.appendChild(el);
    setTimeout(() => { if (el.parentNode) el.classList.add("fade"); }, 2000);
    setTimeout(() => { if (el.parentNode) el.remove(); }, 2700);
}

// 爆炸特效(5×5 冲击波 + 火球)
function showKamikazeBoom(row, col) {
    const board = document.getElementById('gameBoard');
    if (!board) return;
    const wrap = document.createElement('div');
    wrap.className = 'kamikaze-boom';
    wrap.style.width = (5 * cellW) + 'px';
    wrap.style.height = (5 * cellH) + 'px';
    wrap.style.left = (col * cellW + cellW / 2) + 'px';
    wrap.style.top = (row * cellH + cellH / 2) + 'px';
    wrap.innerHTML = '<div class="kamikaze-boom-core"></div><div class="kamikaze-boom-ring"></div><div class="kamikaze-boom-ring" style="animation-delay:.1s"></div>';
    board.appendChild(wrap);
    setTimeout(() => { if (wrap.parentNode) wrap.remove(); }, 900);
}
// 阵亡:喊话 → 俯冲最近敌人 → 自爆(3×3 内 5 伤)
function kamikazeDeathDive(unit) {
    const enemies = gameState.units.filter(e => e.team !== unit.team && !e.ghost && !e._removing && e.currentHp > 0);
    showKamikazeShout(unit.row, unit.col);
    if (!enemies.length) {
        sendSkillFx('kamikazeDive', unit, unit.row, unit.col);
        setTimeout(() => removeUnit(unit), 500);
        return;
    }
    let nearest = null, best = Infinity;
    enemies.forEach(e => {
        const d = Math.max(Math.abs(e.row - unit.row), Math.abs(e.col - unit.col)) + (e.building ? 0.5 : 0);
        if (d < best) { best = d; nearest = e; }
    });
    unit._diveTargetR = nearest ? nearest.row : unit.row;
    unit._diveTargetC = nearest ? nearest.col : unit.col;
    sendSkillFx('kamikazeDive', unit, unit._diveTargetR, unit._diveTargetC);
    const el = gameState.board[unit.row] && gameState.board[unit.row][unit.col] ? gameState.board[unit.row][unit.col].querySelector('.unit[data-unit-id="' + unit.id + '"]') : null;
    setTimeout(() => {
        if (el && nearest) {
            el.style.transition = 'translate 0.6s cubic-bezier(0.45, 0, 1, 0.6)';
            el.style.translate = ((nearest.col - unit.col) * cellW) + 'px ' + ((nearest.row - unit.row) * cellH) + 'px';
        }
    }, 420);
    setTimeout(() => {
        const tr = nearest ? nearest.row : unit.row, tc = nearest ? nearest.col : unit.col;
        showKamikazeBoom(tr, tc);
        gameState.units.slice().forEach(e => {
            if (e.team === unit.team || e.ghost || e._removing) return;
            if (Math.max(Math.abs(e.row - tr), Math.abs(e.col - tc)) > 1) return;
            e.currentHp -= 5;
            updateUnitHp(e);
            if (e.currentHp <= 0) removeUnit(e);
        });
        if (el && el.parentNode) el.remove();
        removeUnit(unit);
        syncOnlineNow();
    }, 1050);
}

// 视觉:天下无双开启炸气(红色冲击波扩散)
function showMadaraQiBlast(row, col) {
    const board = document.getElementById('gameBoard');
    if (!board) return;
    [0, 110].forEach((delay, i) => {
        setTimeout(() => {
            const ring = document.createElement('div');
            ring.className = 'madara-qi-blast';
            ring.style.width = (5 * cellW) + 'px';
            ring.style.height = (5 * cellH) + 'px';
            ring.style.left = (col * cellW + cellW / 2) + 'px';
            ring.style.top = (row * cellH + cellH / 2) + 'px';
            if (i === 1) ring.style.opacity = '0.75';
            board.appendChild(ring);
            setTimeout(() => { if (ring.parentNode) ring.remove(); }, 760);
        }, delay);
    });
}

// 视觉:破军戟击
function showMadaraPoJunFX(madara, dirR, dirC) {
    const board = document.getElementById('gameBoard');
    if (!board) return;
    const el = document.createElement('div');
    el.className = 'madara-halberd';
    el.style.position = 'absolute';
    el.style.zIndex = '44';
    if (dirR !== 0) {
        el.classList.add('dir-' + (dirR < 0 ? 'up' : 'down'));
        el.style.width = (cellW*0.96) + 'px';
        el.style.height = (3*cellH) + 'px';
        el.style.left = (madara.col*cellW + cellW/2 - cellW*0.48) + 'px';
        el.style.top = ((dirR < 0 ? madara.row-3 : madara.row+1)*cellH) + 'px';
    } else if (dirC !== 0) {
        el.classList.add('dir-' + (dirC < 0 ? 'left' : 'right'));
        el.style.height = (cellH*0.96) + 'px';
        el.style.width = (3*cellW) + 'px';
        el.style.top = (madara.row*cellH + cellH/2 - cellH*0.48) + 'px';
        el.style.left = ((dirC < 0 ? madara.col-3 : madara.col+1)*cellW) + 'px';
    }
    const core = document.createElement('div');
    core.className = 'madara-drill-core';
    el.appendChild(core);
    board.appendChild(el);
    setTimeout(() => el.remove(), 520);
}
// 视觉:乱舞红戟环绕三圈(带红色渐变拖尾)
function showMadaraRanbuFX(madara) {
    const board = document.getElementById('gameBoard');
    if (!board) return;
    const wrap = document.createElement('div');
    wrap.className = 'madara-ranbu';
    wrap.style.position = 'absolute';
    wrap.style.left = (madara.col*cellW + cellW/2) + 'px';
    wrap.style.top = (madara.row*cellH + cellH/2) + 'px';
    wrap.style.zIndex = '44';
    // 红色拖尾:一整片由粗到细均匀收缩的扇形
    const sheet = document.createElement('div');
    sheet.className = 'madara-ranbu-sheet';
    wrap.appendChild(sheet);
    // 戟是两端的长兵器:另一侧也要有对称拖尾
    const sheetOpp = document.createElement('div');
    sheetOpp.className = 'madara-ranbu-sheet';
    sheetOpp.style.animationDelay = '-0.35s';
    wrap.appendChild(sheetOpp);
    // 主戟
    const spin = document.createElement('div');
    spin.className = 'madara-ranbu-blade';
    wrap.appendChild(spin);
    board.appendChild(wrap);
    setTimeout(() => wrap.remove(), 2300);
}
// 视觉:绝空起跳
function showMadaraJumpFX(madara) {
    const board = document.getElementById('gameBoard');
    if (!board) return;
    const el = document.createElement('div');
    el.className = 'madara-jump';
    el.textContent = '绝空';
    el.style.position = 'absolute';
    el.style.left = (madara.col*cellW) + 'px';
    el.style.top = (madara.row*cellH) + 'px';
    el.style.width = cellW + 'px';
    el.style.height = cellH + 'px';
    el.style.zIndex = '45';
    board.appendChild(el);
    setTimeout(() => el.remove(), 900);
}
// 视觉:践踏
function showMadaraStompFX(row, col) {
    const board = document.getElementById('gameBoard');
    if (!board) return;
    const W = 3 * cellW, H = 3 * cellH;
    const wrap = document.createElement('div');
    wrap.className = 'madara-stomp-area';
    wrap.style.position = 'absolute';
    wrap.style.left = ((col - 1) * cellW) + 'px';
    wrap.style.top = ((row - 1) * cellH) + 'px';
    wrap.style.width = W + 'px';
    wrap.style.height = H + 'px';
    wrap.style.zIndex = '44';
    const cx = W / 2, cy = H / 2, rx = W * 0.44, ry = H * 0.44;
    const pts = [];
    for (let i = 0; i < 8; i++) {
        const a = (i * 45) * Math.PI / 180;
        pts.push({ x: cx + Math.cos(a) * rx, y: cy + Math.sin(a) * ry, a: i * 45 });
    }
    // 锁链:连接八把戟
    const svgNS = 'http://www.w3.org/2000/svg';
    const svg = document.createElementNS(svgNS, 'svg');
    svg.setAttribute('class', 'madara-stomp-chains');
    svg.setAttribute('width', W);
    svg.setAttribute('height', H);
    svg.setAttribute('viewBox', '0 0 ' + W + ' ' + H);
    for (let i = 0; i < 8; i++) {
        const p = pts[i], q = pts[(i + 1) % 8];
        const line = document.createElementNS(svgNS, 'line');
        line.setAttribute('x1', p.x); line.setAttribute('y1', p.y);
        line.setAttribute('x2', q.x); line.setAttribute('y2', q.y);
        line.setAttribute('class', 'madara-stomp-chain');
        svg.appendChild(line);
    }
    wrap.appendChild(svg);
    // 八把竖插的戟
    pts.forEach((p) => {
        const h = document.createElement('div');
        h.className = 'madara-stomp-halberd';
        h.style.left = (p.x - 2) + 'px';
        h.style.top = (p.y - 40) + 'px';
        // 戟身立起来,只做轻微外倾,保持立体插地感
        // 立体插地:整根戟向自己所在的方位倾斜(左右 rotateZ + 前后 rotateX)
        const rad = p.a * Math.PI / 180;
        const leanZ = Math.cos(rad) * 24;
        const tiltX = -Math.sin(rad) * 26;
        h.style.transform = 'rotateZ(' + leanZ.toFixed(1) + 'deg) rotateX(' + tiltX.toFixed(1) + 'deg)';
        const head = document.createElement('div');
        head.className = 'madara-halberd-head';
        head.style.left = '50%';
        head.style.top = '0px';
        head.style.transformOrigin = '50% 100%';
        head.style.transform = 'translate(-50%, -100%)';
        h.appendChild(head);
        wrap.appendChild(h);
    });
    board.appendChild(wrap);
    setTimeout(() => wrap.remove(), 1500);
}

// 技能框按钮绑定
(function wireMadaraSkillModal() {
    const m = document.getElementById('madaraSkillModal');
    if (!m) return;
    const g = id => document.getElementById(id);
    const s = () => gameState._madaraSelected;
    if (g('madaraSkill1Btn')) g('madaraSkill1Btn').addEventListener('click', () => { const u=s(); if(u) madaraUseS1(u); });
    if (g('madaraSkill2Btn')) g('madaraSkill2Btn').addEventListener('click', () => { const u=s(); if(u) madaraUseStage2(u); });
    if (g('madaraSkill3Btn')) g('madaraSkill3Btn').addEventListener('click', () => { const u=s(); if(u) madaraJueKong(u); });
    if (g('madaraSkill4Btn')) g('madaraSkill4Btn').addEventListener('click', () => { const u=s(); if(u) madaraUseStomp(u); });
    if (g('madaraSkill5Btn')) g('madaraSkill5Btn').addEventListener('click', () => { const u=s(); closeMadaraSkillModalFunc(); if (u && (u.madaraEnergy||0) >= 4 && !u.inMusou) activateMusou(u); });
    if (g('closeMadaraSkillModal')) g('closeMadaraSkillModal').addEventListener('click', closeMadaraSkillModalFunc);
    m.addEventListener('click', (e) => { if (e.target === m) closeMadaraSkillModalFunc(); });
})();

// 朵莉亚技能框事件
(function wireDoriaSkillModal() {
    const m = document.getElementById('doriaSkillModal');
    if (!m) return;
    const sel = () => gameState._doriaSelected;
    const b1 = document.getElementById('doriaSkill1Btn');
    if (b1) b1.addEventListener('click', () => { const u = sel(); if (u) doriaSong(u); });
    const b2 = document.getElementById('doriaSkill2Btn');
    if (b2) b2.addEventListener('click', () => { const u = sel(); if (u) doriaLeapMode(u); });
    const b3 = document.getElementById('doriaSkill3Btn');
    if (b3) b3.addEventListener('click', () => { const u = sel(); if (u) doriaHeavenMode(u); });
    const c = document.getElementById('closeDoriaSkillModal');
    if (c) c.addEventListener('click', closeDoriaSkillModal);
    m.addEventListener('click', (e) => { if (e.target === m) closeDoriaSkillModal(); });
})();

// 英雄技能框事件
(function wireHeroSkillModal() {
    const m = document.getElementById('heroSkillModal','doriaSkillModal');
    if (!m) return;
    const closeBtn = document.getElementById('closeHeroSkillModal');
    if (closeBtn) closeBtn.addEventListener('click', closeHeroSkillModal);
    m.addEventListener('click', (e) => { if (e.target === m) closeHeroSkillModal(); });
})();

// 神风特攻机技能框事件
(function wireKamikazeModal() {
    const m = document.getElementById('kamikazeModal');
    if (!m) return;
    const sel = () => gameState._kamiSelected;
    const bombBtn = document.getElementById('kamikazeBombBtn');
    if (bombBtn) bombBtn.addEventListener('click', () => { const u = sel(); if (u) kamikazeDropBomb(u); });
    const closeBtn = document.getElementById('closeKamikazeModal');
    if (closeBtn) closeBtn.addEventListener('click', closeKamikazeModal);
    m.addEventListener('click', (e) => { if (e.target === m) closeKamikazeModal(); });
})();

// 马斑天下无双
function activateMusou(madara) {
    gameState.attackedUnits.delete(madara.id);
    if (window.playSfx) window.playSfx('madara_musou');
    madara.inMusou = true;
    madara.musouAttacks = 0;
    madara._musouMeteorDone = false;
    madara.moveRange += madara.musouMove;
    madara.attack *= 2;
    madara.madaraEnergy = Math.max(0, (madara.madaraEnergy||0) - 4);
    renderEnergyBar(madara, gameState.board[madara.row][madara.col].querySelector('.unit'));
    

    // 炸气不产出能量:锁定开启瞬间的能量值
    const _musouEnergyLock = madara.madaraEnergy;
    // 开启瞬间:先炸气(红色冲击波),对 5×5(半径2)内所有敌方单位造成 2 点伤害
    showMadaraQiBlast(madara.row, madara.col);
    sendSkillFx('madaraQiBlast', madara);
    gameState.units.slice().forEach(e => {
        if (e.team === madara.team || e.ghost || e._removing) return;
        if (Math.max(Math.abs(e.row - madara.row), Math.abs(e.col - madara.col)) > 2) return;
        if (e.currentHp > 0) {
            e.currentHp -= 2;
            updateUnitHp(e);
            if (e.currentHp <= 0) removeUnit(e);
        }
    });
    setTimeout(() => {
        if (!madara || madara._removing) return;
        if (madara.madaraEnergy !== _musouEnergyLock) {
            madara.madaraEnergy = _musouEnergyLock;
            const me = gameState.board[madara.row] && gameState.board[madara.row][madara.col] ? gameState.board[madara.row][madara.col].querySelector('.unit') : null;
            if (me) renderEnergyBar(madara, me);
        }
    }, 320);
    syncOnlineNow();
// 显示文字
    const cell = gameState.board[madara.row][madara.col];
    const unitEl = cell.querySelector('.unit');
    if (unitEl) {
        unitEl.classList.add('kai-ult');
        unitEl.classList.add('musou-form');
    }
    // 联机:无双文字同步
    if (gameState.onlineMode && !window._fxSyncing && typeof ws !== 'undefined' && ws.readyState === 1) {
        ws.send(JSON.stringify({ type: 'fx', fx: { kind: 'deployText', row: madara.row, col: madara.col, msg: '天下无双', color: '#f1c40f' } }));
    }
    // 逐字出现:每 0.5 秒一个字,全部出现后 1 秒淡出
    const text = document.createElement('div');
    text.className = 'musou-text';
    cell.appendChild(text);
    const _musouChars = ['天', '下', '无', '双'];
    _musouChars.forEach((ch, i) => {
        setTimeout(() => {
            if (!text.parentNode) return;
            const sp = document.createElement('span');
            sp.className = 'musou-char';
            sp.textContent = ch;
            text.appendChild(sp);
        }, i * 300);
    });
    setTimeout(() => {
        if (!text.parentNode) return;
        text.classList.add('musou-fade');
        setTimeout(() => { if (text.parentNode) text.remove(); }, 650);
    }, 3 * 300 + 1200);
    // 保持选中,立即显示行动范围
    gameState.selectedUnit = madara;
    clearHighlights();
    showActionMode(madara);
}

// 马斑跳跃重击 + 火柱
function madaraJumpAndPillar(madara) {
    const enemies = gameState.units.filter(e => e.team !== madara.team);
    if (enemies.length === 0) return;
    let nearest = null, minDist = Infinity;
    enemies.forEach(e => {
        const d = Math.max(Math.abs(e.row - madara.row), Math.abs(e.col - madara.col));
        if (d <= 4 && d < minDist) { nearest = e; minDist = d; }
    });
    if (!nearest) return;

    // 延迟0.8s等反击环放完再跳
    setTimeout(() => {
    const oldCell = gameState.board[madara.row][madara.col];
    const unitEl = oldCell.querySelector('.unit');
    const dirs = [[-1,0],[1,0],[0,-1],[0,1],[0,0]];
    let placed = false;
    for (const [dr, dc] of dirs) {
        const nr = nearest.row + dr, nc = nearest.col + dc;
        if (!isValidPosition(nr, nc)) continue;
        if (gameState.units.some(u => u.row === nr && u.col === nc)) continue;
        if (isBlueBase(nr, nc) || isRedBase(nr, nc)) continue;
        const mr2 = madara.row, mc2 = madara.col;
        madara.row = nr; madara.col = nc;
        const newCell = gameState.board[nr][nc];
        if (unitEl) { oldCell.removeChild(unitEl); newCell.appendChild(unitEl); }
        slideUnitElement(unitEl, mr2, mc2, nr, nc);
        placed = true; break;
    }

    // 重击
    nearest.currentHp -= 1;
    updateUnitHp(nearest);
    if (nearest.burnTurns <= 0) nearest.burnTurns = 3;
    updateBurnVisual(nearest);
    if (nearest.currentHp <= 0) removeUnit(nearest);

    // 火柱(无论跳跃成功与否都显示)
    showFirePillar(nearest.row, nearest.col, { big: true });

    // 火柱伤害
    setTimeout(() => {
        let hitAny = false;
        gameState.units.forEach(e => {
            if (e.team === madara.team || e.ghost) return;
            const d = Math.max(Math.abs(e.row - nearest.row), Math.abs(e.col - nearest.col));
            if (d <= 1) {
                e.currentHp -= 3;
                updateUnitHp(e);
                if (e.currentHp <= 0) removeUnit(e);
                hitAny = true;
            }
        });
        if (hitAny && !madara.inMusou) {
            madara.madaraEnergy = Math.min(madara.madaraMaxEnergy, (madara.madaraEnergy || 0) + 1);
            renderEnergyBar(madara, gameState.board[madara.row][madara.col].querySelector('.unit'));
        }
    }, 800);
    }, 800);
}

// 火柱特效
function showFirePillar(row, col, opts) {
    opts = opts || {};
    // 联机:火柱动画同步(蓝柱变体由调用方自行同步)
    if (!opts.noFx) sendSkillFx('firePillar', null, row, col);

    const board = document.getElementById('gameBoard');
    if (!board) return;
    const w = 3 * cellW;        // 3格宽
    const baseH = 3 * cellH;    // 3×3 伤害范围
    const riseH = 4 * cellH;    // 冲天高度
    const wrap = document.createElement('div');
    wrap.className = 'fire-pillar-wrap';
    if (opts.blue) wrap.classList.add('blue-fire');
    if (opts.big) wrap.classList.add('fire-pillar-big');
    wrap.style.position = 'absolute';
    wrap.style.left = ((col - 1) * cellW) + 'px';
    wrap.style.top = ((row - 1) * cellH - riseH) + 'px';
    wrap.style.width = w + 'px';
    wrap.style.height = (baseH + riseH) + 'px';
    wrap.style.zIndex = '26';
    wrap.style.pointerEvents = 'none';
    // 底部火焰扩散云(与主柱连成一体)
    const flare = document.createElement('div');
    flare.className = 'fire-pillar-flare';
    flare.style.position = 'absolute';
    flare.style.left = '0';
    flare.style.bottom = '0';
    flare.style.width = '100%';
    flare.style.height = (baseH * 0.62) + 'px';
    wrap.appendChild(flare);
    // 主火柱:从底部一直冲到顶部,底部埋进扩散云
    const colEl = document.createElement('div');
    colEl.className = 'fire-pillar-column';
    colEl.style.position = 'absolute';
    colEl.style.left = '14%';
    colEl.style.bottom = (baseH * 0.10) + 'px';
    colEl.style.width = '72%';
    colEl.style.height = ((baseH + riseH) * 0.98) + 'px';
    wrap.appendChild(colEl);
    // 中心亮芯
    const core = document.createElement('div');
    core.className = 'fire-pillar-core2';
    core.style.position = 'absolute';
    core.style.left = '38%';
    core.style.bottom = (baseH * 0.12) + 'px';
    core.style.width = '24%';
    core.style.height = ((baseH + riseH) * 0.95) + 'px';
    wrap.appendChild(core);
    // 上升火舌粒子
    for (let i = 0; i < 12; i++) {
        const p = document.createElement('div');
        p.className = 'fire-pillar-spark';
        p.style.left = (8 + Math.random() * 84) + '%';
        p.style.animationDelay = (Math.random() * 0.7).toFixed(2) + 's';
        p.style.animationDuration = (0.8 + Math.random() * 0.7).toFixed(2) + 's';
        const s = 4 + Math.random() * 7;
        p.style.width = s + 'px';
        p.style.height = s + 'px';
        wrap.appendChild(p);
    }
    board.appendChild(wrap);
    setTimeout(() => wrap.remove(), 1600);
}

// 飞镖弹射动画
function animateShuriken(attacker, shurikenTargets) {
    const board = document.getElementById('gameBoard');
    const shuriken = document.createElement('div');
    shuriken.textContent = '⎯';
    shuriken.style.cssText = 'position:absolute;color:#27ae60;font-size:18px;font-weight:900;z-index:25;pointer-events:none;animation:shurikenSpin 0.4s linear infinite;transition:left 0.3s,top 0.3s';
    let startX = attacker.col * cellW + cellW / 2;
    let startY = attacker.row * cellH + cellH / 2;
    shuriken.style.left = startX + 'px';
    shuriken.style.top = startY + 'px';
    board.appendChild(shuriken);

    let delay = 100;
    for (let i = 0; i < shurikenTargets.length; i++) {
        const id = shurikenTargets[i];
        const u = gameState.units.find(e => e.id === id);
        if (!u) continue;
        ((unit, d) => {
            setTimeout(() => {
                shuriken.style.left = (unit.col * cellW + cellW / 2) + 'px';
                shuriken.style.top = (unit.row * cellH + cellH / 2) + 'px';
            }, d);
            setTimeout(() => {
                const dmg = 2;
                unit.currentHp -= dmg;
                updateUnitHp(unit);
                if (unit.currentHp <= 0) removeUnit(unit);
            }, d + 300);
        })(u, delay);
        delay += 500;
    }

    const totalDelay = delay + 300;
    setTimeout(() => { shuriken.style.left = startX + 'px'; shuriken.style.top = startY + 'px'; }, delay);
    setTimeout(() => {
        shuriken.remove();
        attacker.currentHp = Math.min(attacker.maxHp, attacker.currentHp + 2);
        updateUnitHp(attacker);
    }, totalDelay);
}

// 雷诺沙尘暴特效
function showSandstorm(unit) {
    // 联机:沙暴动画同步
    sendSkillFx('sandstorm', unit);

    const board = document.getElementById('gameBoard');
    const storm = document.createElement('div');
    storm.className = 'sandstorm';
    const fromTop = unit.team === 'red';
    storm.style.top = fromTop ? '690px' : '-200px';
    board.appendChild(storm);
    setTimeout(() => {
        storm.style.top = fromTop ? '-200px' : '690px';
    }, 100);
    setTimeout(() => storm.remove(), 2500);
}

// 矿工地道特效(弯曲土道)
function showMinerTunnel(miner) {
    // 联机:矿工隧道动画同步
    sendSkillFx('minerTunnel', miner);

    const board = document.getElementById('gameBoard');
    const cs = cellW;
    const baseR = miner.team === 'red' ? 26 : 1;
    const baseC = 11;
    // 分段弯曲路径(距离越远弯越多,1-6弯,只朝前180°转弯)
    const dist = Math.max(Math.abs(miner.row - baseR), Math.abs(miner.col - baseC));
    const bends = Math.max(1, Math.min(6, Math.floor(dist / 5) + 1));
    const steps = bends;
    const rStep = (miner.row - baseR) / (steps + 1);
    const cStep = (miner.col - baseC) / (steps + 1);
    const points = [[baseC * cs + cs/2, baseR * cs + cs/2]];
    // 前进方向的垂直方向
    const forwardLen = Math.sqrt(rStep*rStep + cStep*cStep) || 1;
    const pr = -cStep / forwardLen, pc = rStep / forwardLen; // 垂直矢量
    const wobble = Math.min(3, Math.floor(dist / 8) + 1);
    for (let i = 1; i <= steps; i++) {
        const cr = baseR + rStep * i;
        const cc = baseC + cStep * i;
        const offset = (Math.random() * 2 - 1) * wobble;
        const rr = Math.round(Math.max(0, Math.min(29, cr + pr * offset)));
        const rc = Math.round(Math.max(0, Math.min(29, cc + pc * offset)));
        points.push([rc * cs + cs/2, rr * cs + cs/2]);
    }
    points.push([miner.col * cs + cs/2, miner.row * cs + cs/2]);
    let delay = 0;
    for (let i = 1; i < points.length; i++) {
        ((x1, y1, x2, y2, d) => {
            setTimeout(() => {
                const dx = x2 - x1, dy = y2 - y1;
                const len = Math.sqrt(dx*dx + dy*dy);
                const angle = Math.atan2(dy, dx) * 180 / Math.PI;
                const seg = document.createElement('div');
                seg.className = 'miner-tunnel';
                seg.style.left = x1 + 'px';
                seg.style.top = y1 + 'px';
                seg.style.width = len + 'px';
                seg.style.transform = 'rotate(' + angle + 'deg)';
                seg.style.transformOrigin = '0 0';
                board.appendChild(seg);
                setTimeout(() => seg.remove(), 1500);
            }, d);
        })(points[i-1][0], points[i-1][1], points[i][0], points[i][1], delay);
        delay += 300;
    }
}

function showElectricBullet(unit, lineTargets, allChainTargets) {
    const board = document.getElementById('gameBoard');
    const cs = cellW;
    const forward = unit.team === 'red' ? -1 : 1;

    // 子弹
    const bullet = document.createElement('div');
    bullet.className = 'electric-bullet';
    bullet.style.left = (unit.col * cs + 6) + 'px';
    bullet.style.top = (unit.row * cs + 6) + 'px';
    board.appendChild(bullet);

    // 飞向路径末端
    let destR = unit.team === 'red' ? 0 : 29, destC = unit.col;
    const totalDist = Math.abs(destR - unit.row);

    setTimeout(() => {
        bullet.style.transition = 'all 0.8s linear';
        bullet.style.left = (destC * cs + 6) + 'px';
        bullet.style.top = (destR * cs + 6) + 'px';
    }, 50);

    // 顺序伤害:子弹经过敌人时扣血
    lineTargets.forEach((u, i) => {
        const dist = Math.max(Math.abs(u.row - unit.row), Math.abs(u.col - unit.col));
        const delay = (dist / totalDist) * 800 + 100;
        setTimeout(() => {
            u.currentHp -= unit.attack;
            updateUnitHp(u);
            if (u.currentHp <= 0) removeUnit(u);
        }, delay);
    });

    // 闪电链特效:按传播深度分层并行播放(同层同时、层间120ms,敌人多也快速完成)
    allChainTargets.forEach((ct, i) => {
        const pFrom = ct.from, pTo = ct.to;
        const delay = 1000 + (ct.depth || 0) * 120;
        setTimeout(() => {
            const x1 = pFrom.col * cs + cs / 2, y1 = pFrom.row * cs + cs / 2;
            const x2 = pTo.col * cs + cs / 2, y2 = pTo.row * cs + cs / 2;
            const dx = x2 - x1, dy = y2 - y1;
            const len = Math.sqrt(dx * dx + dy * dy);
            const angle = Math.atan2(dy, dx) * 180 / Math.PI;
            const line = document.createElement('div');
            line.className = 'lightning-line';
            line.style.left = x1 + 'px';
            line.style.top = y1 + 'px';
            line.style.width = len + 'px';
            line.style.transform = 'rotate(' + angle + 'deg)';
            line.style.transformOrigin = '0 0';
            board.appendChild(line);
            setTimeout(() => line.remove(), 700);
            // 链伤害在线出现时造成
            pTo.currentHp -= unit.chainDamage;
            updateUnitHp(pTo);
            if (pTo.currentHp <= 0) removeUnit(pTo);
        }, delay);
    });

    setTimeout(() => { bullet.remove(); }, 1000);
}

// 地爆天星黑球落点:本局棋盘正中央(普通 24×28 → 11,13;金铲铲 15×15 → 7,7)
function chibakuCenter() {
    const rows = (gameState.board && gameState.board.length) || 28;
    const cols = (gameState.board && gameState.board[0] && gameState.board[0].length) || 24;
    const bd = document.getElementById('gameBoard');
    const w = (bd && bd.offsetWidth) || cols * cellW;
    const h = (bd && bd.offsetHeight) || rows * cellH;
    // r/c 给落点用(格子索引),x/y 给黑球用(棋盘像素中心)
    return { r: Math.floor((rows - 1) / 2), c: Math.floor((cols - 1) / 2), x: w / 2, y: h / 2 };
}

// 地爆天星动画(纯视觉,联机重放用——对面看到原版:黑球上升+敌人被吸走环绕)
function showChibakuVisual(pain) {
    if (window.playSfx) window.playSfx('pain_chibaku');
    const board = document.getElementById('gameBoard');
    if (!board) return;
    const ball = document.createElement('div');
    ball.className = 'chibaku-ball';
    ball.style.left = (pain.col * cellW) + 'px';
    ball.style.top = (pain.row * cellH) + 'px';
    board.appendChild(ball);
    const _ccV = chibakuCenter();
    const bx = _ccV.x - 25, by = _ccV.y - 25;
    setTimeout(() => { ball.style.left = bx + 'px'; ball.style.top = by + 'px'; }, 100);
    const enemies = gameState.units.filter(e => e.team !== pain.team && !e._removing && !isHeroShieldedFrom(e, pain));
    if (enemies.length === 0) { setTimeout(() => { if (ball.parentNode) ball.remove(); }, 4000); return; }
    enemies.forEach((e, i) => {
        const oldCell = gameState.board[e.row] && gameState.board[e.row][e.col];
        const el = oldCell ? oldCell.querySelector('.unit') : null;
        if (!el) return;
        oldCell.removeChild(el);
        el.style.position = 'absolute';
        el.style.transform = 'none';
        el.style.left = (e.col * cellW + cellW / 2 - 10) + 'px';
        el.style.top = (e.row * cellH + cellH / 2 - 10) + 'px';
        el.style.transition = 'all 3s ease-in';
        el.style.zIndex = '30';
        board.appendChild(el);
        const angle = (i / enemies.length) * Math.PI * 2;
        const rad = 0.9;
        const bcx = bx + 25, bcy = by + 25;
        const tx = bcx + Math.cos(angle) * rad * cellW - 10;
        const ty = bcy + Math.sin(angle) * rad * cellH - 10;
        const startDelay = 300 + i * 80;
        setTimeout(() => { el.style.left = tx + 'px'; el.style.top = ty + 'px'; }, startDelay);
    });
    setTimeout(() => { if (ball.parentNode) ball.remove(); }, 6000);
    // 动画结束:重渲染所有单位(还原被移动的元素,避免对方视角卡在动画最后一刻)
    setTimeout(() => { gameState.units.forEach(u => { const c = gameState.board[u.row] && gameState.board[u.row][u.col]; if (c) renderUnit(u); }); }, 6400);
}

// 木龙之术动画(纯视觉,联机重放用——原版:木龙从施法者长向目标+落地爆炸)
function showWoodDragonVisual(m, target) {
    const board = document.getElementById('gameBoard');
    if (!board || !target) return;
    const dir = target.row < m.row ? 1 : -1;
    const d = document.createElement('div');
    d.className = 'wood-dragon' + (dir === 1 ? ' blue' : '');
    d.style.position = 'absolute';
    d.style.left = Math.max(0, (m.col * cellW + cellW / 2 - 9)) + 'px';
    if (dir === 1) { d.style.bottom = (BOARD_ROWS * cellH - (m.row + 1) * cellH) + 'px'; d.style.top = 'auto'; }
    else d.style.top = (m.row * cellH) + 'px';
    d.style.height = '0px';
    board.appendChild(d);
    const dist = Math.abs(target.row - m.row);
    const h = dist * cellH;
    setTimeout(() => { d.style.height = h + 'px'; }, 50);
    setTimeout(() => {
        const boom = document.createElement('div');
        boom.className = 'wood-boom';
        boom.style.position = 'absolute';
        boom.style.left = (target.col * cellW) + 'px';
        boom.style.top = (target.row * cellH) + 'px';
        boom.style.width = (3 * cellW) + 'px';
        boom.style.height = (3 * cellH) + 'px';
        board.appendChild(boom);
        setTimeout(() => { if (boom.parentNode) boom.remove(); }, 500);
    }, 700);
    setTimeout(() => { if (d.parentNode) d.remove(); }, 1500);
}

// 英雄保护:英雄(含金铲铲玩家英雄)不会被技能命中/选中,只有疯狂大炮例外
function isHeroShieldedFrom(unit, attacker) {
    if (!unit) return false;
    if (!unit.heroUnit && !unit._gbHero) return false;
    return !(attacker && attacker.crazyCannon);
}

// 地爆天星
function chibakuTensei(pain) {
    // 持续技能动画标记:回合结束前优先放完(防动画中途跳回合导致单位异常)
    gameState._chibakuAnimating = true;
    // 战斗结束(金铲铲结算/下一回合)会让令牌失效,动画回调不再往棋盘上摆残影
    gameState._chibakuToken = (gameState._chibakuToken || 0) + 1;
    const _chiToken = gameState._chibakuToken;
    // 联机:地爆天星动画同步
    if (window.playSfx) window.playSfx('pain_chibaku');
    sendSkillFx('chibaku', pain);
    pain.painEnergy = 0;
    renderEnergyBar(pain, gameState.board[pain.row][pain.col].querySelector('.unit'));
    const board = document.getElementById('gameBoard');
    const ball = document.createElement('div');
    ball.className = 'chibaku-ball';
    ball.style.left = (pain.col * cellW) + 'px';
    ball.style.top = (pain.row * cellH) + 'px';
    board.appendChild(ball);
    const _ccT = chibakuCenter();
    const bx = _ccT.x - 25, by = _ccT.y - 25;
    setTimeout(() => { ball.style.left = bx + 'px'; ball.style.top = by + 'px'; }, 100);

    // 收集敌方,移入board层飞行
    // 英雄站大本营/金铲铲出生位,不能被吸(只有疯狂大炮例外)
    const enemies = gameState.units.filter(e => e.team !== pain.team && !isHeroShieldedFrom(e, pain));
    if (enemies.length === 0) { setTimeout(() => ball.remove(), 4000); return; }
    const flyTime = 3200; // 飞行时间
    const enemyElements = [];

    enemies.forEach((e, i) => {
        const oldCell = gameState.board[e.row][e.col];
        const el = oldCell.querySelector('.unit');
        if (!el) return;
        e._chibakuHidden = true;   // 被黑球吸住期间不可选中
        enemyElements.push({ unit: e, el: el });
        // 脱离cell,挂到board上
        oldCell.removeChild(el);
        el.style.position = 'absolute';
        el.style.transform = 'none';
        el.style.left = (e.col * cellW + cellW / 2 - 10) + 'px';
        el.style.top = (e.row * cellH + cellH/2 - 10) + 'px';
        el.style.transition = 'all 3s ease-in';
        el.style.zIndex = '30';
        board.appendChild(el);

        // 环绕黑球分布(以球中心为圆心)
        const angle = (i / enemies.length) * Math.PI * 2;
        const rad = 0.9;
        const bcx = bx + 25, bcy = by + 25;
        const tx = bcx + Math.cos(angle) * rad * cellW - 10;
        const ty = bcy + Math.sin(angle) * rad * cellH - 10;
        const startDelay = 300 + i * 80;
        setTimeout(() => {
            el.style.left = tx + 'px';
            el.style.top = ty + 'px';
        }, startDelay);
        // 吸引过程中两次伤害(每次1点+加成)
        [0.33, 0.66].forEach(frac => {
            setTimeout(() => {
                if (e._removing || e.currentHp <= 0) return;
                e.currentHp -= pain._crogDebuffed ? 1 : (1 + (gameState.gbMode ? 1 : 0) + painSkillBonus(pain));
                updateUnitHp(e);
                if (e.currentHp <= 0) {
                    removeUnit(e);
                    if (el.parentNode) el.parentNode.removeChild(el);
                }
            }, startDelay + Math.floor(flyTime * frac));
        });
    });

    // 等所有敌人到位后再伤害+下落
    const lastStart = 300 + (enemyElements.length - 1) * 80;
    const landTime = lastStart + flyTime + 300;

    // 落地位置生成
    function genLandingSpots(count) {
        const spots = []; const taken = new Set();
        taken.add(pain.row + ',' + pain.col);
        // 其他单位位置也加入(防落点与骷髅等单位重叠)
        var enemyIdSet = new Set(enemies.map(function(e){ return e.id; }));
        gameState.units.forEach(function(u){ if (!enemyIdSet.has(u.id)) taken.add(u.row + ',' + u.col); });
        for (let ring = 0; ring < 20 && spots.length < count; ring++) {
            for (let dr = -ring; dr <= ring; dr++) {
                for (let dc = -ring; dc <= ring; dc++) {
                    if (spots.length >= count) break;
                    if (Math.max(Math.abs(dr), Math.abs(dc)) !== ring) continue;
                    const nr = _ccT.r + dr, nc = _ccT.c + dc;
                    if (!isValidPosition(nr, nc)) continue;
                    if (isBlueBase(nr, nc) || isRedBase(nr, nc)) continue;
                    if (taken.has(nr + ',' + nc)) continue;
                    taken.add(nr + ',' + nc);
                    spots.push({ r: nr, c: nc });
                }
            }
        }
        return spots;
    }

    // 统一伤害+落地(先伤害,再为幸存者分配落点)
    setTimeout(() => {
        if (gameState._chibakuToken !== _chiToken) {
            try { ball.remove(); } catch (e) {}
            enemyElements.forEach(ee => { try { ee.unit._chibakuHidden = false; } catch (e) {} try { if (ee.el && ee.el.parentNode) ee.el.remove(); } catch (e) {} });
            return;
        }
        // 先统一扣血
        enemyElements.forEach(ee => {
            ee.unit.currentHp -= pain._crogDebuffed ? 1 : (4 + painSkillBonus(pain)); updateUnitHp(ee.unit);
        });
        // 筛选幸存者
        const survivors = enemyElements.filter(ee => ee.unit.currentHp > 0);
        // 为幸存者生成不重叠落点
        const spots = genLandingSpots(survivors.length);
        // 移除死亡单位(吸引途中已移除的跳过)
        enemyElements.forEach(ee => {
            if (ee.unit.currentHp <= 0) {
                if (gameState.units.some(u => u.id === ee.unit.id)) removeUnit(ee.unit);
                ee.el.remove();
            }
        });
        // 落地:解除不可选中
        enemyElements.forEach(ee => { try { ee.unit._chibakuHidden = false; } catch (e) {} });
        // 幸存者下落
        survivors.forEach((ee, i) => {
            const s = spots[i];
            if (!s) return;
            ee.unit.row = s.r; ee.unit.col = s.c;
            const nc2 = gameState.board[s.r][s.c];
            ee.el.style.cssText = '';
            ee.el.parentNode?.removeChild(ee.el);
            nc2.appendChild(ee.el);
        });
    }, landTime);

    showHeroDeployText(pain, '地爆天星', '#1a1a2e', landTime - 500);
    setTimeout(() => ball.remove(), landTime + 200);
    // 动画结束:清除标记并同步(对方立即看到死亡,防复活)
    setTimeout(() => { gameState._chibakuAnimating = false; if (gameState.onlineMode && typeof syncOnlineNow === 'function') syncOnlineNow(); }, landTime + 300);
}
// 马斑攻击特效:红色>箭头
function showMadaraAttackFX(attacker, target) {
    // 联机:马斑攻击动画同步
    sendSkillFx('madaraFx', attacker, target.row, target.col);

    const board = document.getElementById('gameBoard');
    const arrow = document.createElement('div');
    arrow.textContent = '>';
    const angle = attacker.team === 'red' ? -90 : 90; // 红方向上,蓝方向下
    arrow.style.cssText = 'position:absolute;color:#e74c3c;font-size:28px;font-weight:900;z-index:25;pointer-events:none;text-shadow:0 0 4px rgba(231,76,60,0.8);transform:rotate('+angle+'deg)';
    board.appendChild(arrow);

    const cellSize = cellW; const cH = cellH;
    const startX = attacker.col * cellSize + cellSize / 2;
    const startY = attacker.row * cellH + cellH / 2;
    const endX = target.col * cellSize + cellSize / 2;
    const endY = target.row * cellH + cellH / 2;

    const duration = 300;
    const start = performance.now();
    function animate(now) {
        const t = Math.min(1, (now - start) / duration);
        arrow.style.left = (startX + (endX - startX) * t - 6) + 'px';
        arrow.style.top = (startY + (endY - startY) * t - 7) + 'px';
        if (t < 1) {
            requestAnimationFrame(animate);
        } else {
            arrow.remove();
        }
    }
    requestAnimationFrame(animate);
}

// 马斑反击特效:红色环绕圈
function showCounterFX(madara) {
    // 联机:马斑反击动画同步
    sendSkillFx('madaraCounter', madara);

    const board = document.getElementById('gameBoard');
    const ring = document.createElement('div');
    ring.className = 'counter-ring';
    const cellSize = cellW; const cH = cellH;
    ring.style.left = (madara.col * cellSize + cellSize / 2 - 18) + 'px';
    ring.style.top = (madara.row * cH + cH / 2 - 18) + 'px';
    board.appendChild(ring);
    setTimeout(() => ring.remove(), 1500);
}

// 陨石
function showMeteorButton(u, fromEndTurn, visualOnly) {
    // 陨石演出期间锁住马斑技能
    try { if (u) u._madaraMeteorUntil = Date.now() + 9200; } catch (e) {}
    const board = document.getElementById('gameBoard');
    if (window.playSfx) window.playSfx('madara_meteor');
    if (fromEndTurn && !visualOnly) gameState._meteorAnimating = true;
    if (!board) return;
    if (!visualOnly) sendSkillFx('madaraMeteor', u);
    const centerRow = u.row, centerCol = u.col, radius = 2;
    const RISE = 110;
    const RISE_MS = 2800;
    const wrapSet = gameState.units.filter(e => e.team !== u.team && !e.ghost && !e._removing &&
        Math.max(Math.abs(e.row - centerRow), Math.abs(e.col - centerCol)) <= radius);
    const elOf = it => {
        const cell = gameState.board[it.row] ? gameState.board[it.row][it.col] : null;
        return cell ? cell.querySelector(`.unit[data-unit-id="${it.id}"]`) : null;
    };
    const lift = (on, durMs) => {
        [u, ...wrapSet].forEach(it => {
            const el = elOf(it);
            if (el) { el.style.transition = `transform ${durMs}ms ease-in-out`; el.style.transform = on ? `translate(-50%, calc(-50% - ${RISE}px))` : ''; }
        });
    };
    // 陨石包裹罩
    const wrapEl = document.createElement('div');
    wrapEl.className = 'meteor-wrap';
    wrapEl.style.position = 'absolute';
    wrapEl.style.left = ((centerCol - radius) * cellW) + 'px';
    wrapEl.style.top = ((centerRow - radius) * cellH) + 'px';
    wrapEl.style.width = (5 * cellW) + 'px';
    wrapEl.style.height = (5 * cellH) + 'px';
    board.appendChild(wrapEl);
    // 陨石本体覆盖层:保证火焰在球体后方,球体始终可见
    const bodyCover = document.createElement('div');
    bodyCover.className = 'meteor-body-cover';
    wrapEl.appendChild(bodyCover);
    // 3D岩石表面:陨石坑 + 缓慢自转
    const meteorSurface = document.createElement('div');
    meteorSurface.className = 'meteor-surface';
    for (let i = 0; i < 11; i++) {
        const cr = document.createElement('div');
        cr.className = 'meteor-crater';
        const cs = 10 + Math.random() * 22;
        cr.style.width = cs + 'px';
        cr.style.height = (cs * 0.85) + 'px';
        cr.style.left = (12 + Math.random() * 66) + '%';
        cr.style.top = (12 + Math.random() * 64) + '%';
        cr.style.opacity = (0.35 + Math.random() * 0.5).toFixed(2);
        meteorSurface.appendChild(cr);
    }
    wrapEl.appendChild(meteorSurface);
    // ① 包裹:1伤 + 双方都看不到被包裹的单位(标记,重渲染也保持)
    wrapSet.forEach(e => { e._meteorHidden = true; const el = elOf(e); if (el) el.style.visibility = 'hidden'; });
    if (!visualOnly) wrapSet.forEach(e => { e.currentHp -= 1; updateUnitHp(e); if (e.currentHp <= 0) removeUnit(e); });
    // ② 上升到空中(2秒):2伤
    setTimeout(() => {
        lift(true, RISE_MS);
        wrapEl.style.transition = `top ${RISE_MS}ms ease-out`;
        wrapEl.style.top = ((centerRow - radius) * cellH - RISE) + 'px';
        if (!visualOnly) wrapSet.forEach(e => { if (e._removing) return; e.currentHp -= 2; updateUnitHp(e); if (e.currentHp <= 0) removeUnit(e); });
    }, 700);
    // ③ 蓝色循环呼吸特效(浅、范围大;挂在马斑图标上,随其升降)
    setTimeout(() => {
        const uel = elOf(u);
        if (!uel) return;
        const wrapAura = document.createElement('div');
        wrapAura.style.position = 'absolute';
        wrapAura.style.left = '50%';
        wrapAura.style.top = '50%';
        wrapAura.style.transform = 'translate(-50%, -50%)';
        wrapAura.style.width = (9 * cellW) + 'px';
        wrapAura.style.height = (9 * cellH) + 'px';
        wrapAura.style.pointerEvents = 'none';
        const aura = document.createElement('div');
        aura.className = 'madara-blue-aura';
        aura.style.width = '100%';
        aura.style.height = '100%';
        wrapAura.appendChild(aura);
        uel.appendChild(wrapAura);
        setTimeout(() => wrapAura.remove(), 3000);
    }, 1800);
    // ④ 蓝色大戟(头朝下)插入陨石:插进去的部分被裁掉,2伤
    setTimeout(() => {
        const meteorTopY = (centerRow - radius) * cellH - RISE;
        const clipWin = document.createElement('div');
        clipWin.style.position = 'absolute';
        clipWin.style.left = (centerCol * cellW + cellW / 2 - 10) + 'px';
        clipWin.style.top = '0px';
        clipWin.style.width = '20px';
        clipWin.style.height = Math.max(0, meteorTopY) + 'px';
        clipWin.style.overflow = 'hidden';
        clipWin.style.zIndex = '46';
        clipWin.style.pointerEvents = 'none';
        board.appendChild(clipWin);
        const hal = document.createElement('div');
        hal.className = 'madara-blue-halberd';
        hal.style.position = 'absolute';
        hal.style.left = '5px';
        hal.style.width = '10px';
        hal.style.height = '260px';
        hal.style.top = (meteorTopY - 40 - 260) + 'px'; // 戟尖在陨石上方 40px
        hal.style.transition = 'top 1s ease-in';
        clipWin.appendChild(hal);
        void hal.offsetWidth;
        hal.style.top = (meteorTopY + 70 - 260) + 'px'; // 戟尖没入陨石 70px(被裁掉)
        setTimeout(() => clipWin.remove(), 1800);
        // 戟插入时给陨石添加裂痕:从插入点向下呈锯齿状分叉
        const crackEl = document.createElement('div');
        crackEl.className = 'meteor-crack';
        const svgNS = 'http://www.w3.org/2000/svg';
        const crackSvg = document.createElementNS(svgNS, 'svg');
        crackSvg.setAttribute('viewBox', '0 0 100 100');
        crackSvg.setAttribute('preserveAspectRatio', 'none');
        crackSvg.classList.add('meteor-crack-svg');
        const makeCrack = (startX, startY, baseAng, depth, delay) => {
            let x = startX, y = startY, ang = baseAng;
            let d = 'M ' + x.toFixed(1) + ' ' + y.toFixed(1);
            let total = 0;
            const steps = 3 + Math.floor(Math.random() * 3);
            for (let k = 0; k < steps; k++) {
                ang += (Math.random() * 1.1 - 0.55);
                if (ang > 2.5) ang = 2.5;
                if (ang < 0.62) ang = 0.62;
                const len = 10 + Math.random() * 12;
                const px = x, py = y;
                x += Math.cos(ang) * len;
                y += Math.sin(ang) * len;
                x = Math.max(4, Math.min(96, x));
                // 裂痕只延到陨石一半高度,不再贯穿到底
                y = Math.min(50, y);
                total += Math.hypot(x - px, y - py);
                d += ' L ' + x.toFixed(1) + ' ' + y.toFixed(1);
                if (y >= 49.5) break;
            }
            const p = document.createElementNS(svgNS, 'path');
            p.setAttribute('d', d);
            p.setAttribute('fill', 'none');
            p.setAttribute('stroke', 'rgba(255,96,48,0.95)');
            p.setAttribute('stroke-width', depth === 0 ? '1.5' : '1');
            p.setAttribute('stroke-linecap', 'round');
            p.setAttribute('stroke-linejoin', 'round');
            // 从插入点开始逐段生长,不要一次整条出现
            p.style.strokeDasharray = total.toFixed(1);
            p.style.strokeDashoffset = total.toFixed(1);
            const dur = Math.max(0.22, Math.min(0.5, total / 90));
            p.style.animation = 'crackGrow ' + dur.toFixed(2) + 's ease-out ' + delay.toFixed(2) + 's forwards';
            crackSvg.appendChild(p);
            if (depth < 2 && Math.random() < 0.7) {
                makeCrack(x, y, ang + (Math.random() < 0.5 ? -0.8 : 0.8), depth + 1, delay + 0.14 + Math.random() * 0.08);
            }
        };
        for (let i = 0; i < 7; i++) {
            const ang = 0.62 + (i / 6) * (2.5 - 0.62) + (Math.random() * 0.18 - 0.09);
            makeCrack(50 + (Math.random() * 6 - 3), 2, ang, 0, 0.4 + i * 0.045);
        }
        const spark = document.createElementNS(svgNS, 'circle');
        spark.setAttribute('cx', '50'); spark.setAttribute('cy', '2'); spark.setAttribute('r', '4');
        spark.setAttribute('fill', 'rgba(255,180,90,0.85)');
        crackSvg.appendChild(spark);
        crackEl.appendChild(crackSvg);
        wrapEl.appendChild(crackEl);
        if (!visualOnly) wrapSet.forEach(e => { if (e._removing) return; e.currentHp -= 2; updateUnitHp(e); if (e.currentHp <= 0) removeUnit(e); });
    }, 5000);
    // ⑤ 一起坠落
    setTimeout(() => {
        lift(false, 1400);
        wrapEl.style.transition = 'top 1.4s ease-in';
        wrapEl.style.top = ((centerRow - radius) * cellH) + 'px';
        // 白色空气流拖尾:随陨石一起下落
        const trail = document.createElement('div');
        trail.className = 'meteor-air-trail';
        for (let i = 0; i < 7; i++) {
            const s = document.createElement('div');
            s.className = 'meteor-air-streak';
            s.style.left = (8 + i * 13) + '%';
            s.style.height = (110 + Math.random() * 130) + 'px';
            s.style.animationDelay = (Math.random() * 0.18).toFixed(2) + 's';
            s.style.opacity = (0.35 + Math.random() * 0.5).toFixed(2);
            trail.appendChild(s);
        }
        wrapEl.appendChild(trail);
    }, 6100);
    // ⑥ 坠地:3次×2伤 + 恢复可见
    setTimeout(() => {
        wrapEl.classList.add('meteor-boom');
        // 砸地:冲击波 + 尘土 + 闪光
        const impact = document.createElement('div');
        impact.className = 'meteor-impact';
        impact.style.left = ((centerCol - radius) * cellW) + 'px';
        impact.style.top = ((centerRow - radius) * cellH) + 'px';
        impact.style.width = (5 * cellW) + 'px';
        impact.style.height = (5 * cellH) + 'px';
        impact.innerHTML = '<div class="meteor-shock"></div><div class="meteor-dust"></div><div class="meteor-impact-flash"></div>';
        board.appendChild(impact);
        setTimeout(() => impact.remove(), 1100);
        setTimeout(() => wrapEl.remove(), 700);
        for (let i = 0; i < 3; i++) {
            if (visualOnly) break;
            setTimeout(() => {
                wrapSet.forEach(e => {
                    if (e._removing || e.ghost) return;
                    e.currentHp -= 2;
                    updateUnitHp(e);
                    if (e.currentHp <= 0) removeUnit(e);
                });
            }, i * 260);
        }
        wrapSet.forEach(e => {
            e._meteorHidden = false;
            if (e._removing) return;
            const el = elOf(e);
            if (el) { el.style.visibility = ''; el.style.transition = ''; el.style.transform = ''; }
        });
        const uel = elOf(u);
        if (uel) { uel.style.transition = ''; uel.style.transform = ''; }
    }, 7600);
    // 回合结束触发时:陨石结束后才开放敌方回合操作/倒计时
    if (fromEndTurn && !visualOnly) setTimeout(() => { gameState._meteorAnimating = false; }, 8200);
}

// 铠大招:不灭魔躯
function activateKaiUlt(kai) {
    kai.kaiUltUsed = true;
    kai.kaiUltActive = true;
    kai.kaiUltDuration = 2;
    kai.armor += kai.kaiUltArmor;
    kai.attack += kai.kaiUltAttack;
    kai.currentHp += kai.kaiUltHp;
    kai.maxHp += kai.kaiUltHp;
    kai.critChance = 1.0;
    const cell = gameState.board[kai.row][kai.col];
    showHeroDeployText(kai, '不灭魔躯', '#e74c3c', 2000);
    const unitEl = cell.querySelector('.unit');
    if (unitEl) unitEl.classList.add('kai-ult');
    gameState.attackedUnits.delete(kai.id);
    clearHighlights();
    gameState.selectedUnit = null;
}

// 烟雾弹特效
// ===== 蜂医 =====
function openBeeMedicSkillModal(medic) {
    gameState._beeMedicSelected = medic;
    const b1 = document.getElementById('beeSkill1Btn');
    const b2 = document.getElementById('beeSkill2Btn');
    const b3 = document.getElementById('beeSkill3Btn');
    const b4 = document.getElementById('beeSkill4Btn');
    if (b1) b1.disabled = !!medic._beeS1Used;
    if (b2) b2.disabled = !!medic._beeS2Used;
    if (b3) b3.disabled = (medic._beeS3Cd || 0) > 0;
    if (b4) b4.disabled = !!medic._beeS4Used;
    const list = document.getElementById('beeRescueList');
    if (list) { list.style.display = 'none'; list.innerHTML = ''; }
    const m = document.getElementById('beeMedicModal');
    if (m) m.classList.remove('hidden');
}
function closeBeeMedicSkillModalFunc() {
    const m = document.getElementById('beeMedicModal');
    if (m) m.classList.add('hidden');
    gameState._beeMedicSelected = null;
}
// 激素枪:选4格内单位(敌我均可)
function beeHormoneMode(medic) {
    closeBeeMedicSkillModalFunc();
    if (!medic || medic._beeS1Used) return;
    medic._beeHormoneMode = true;
    gameState.selectedUnit = medic;
    clearHighlights();
    gameState.units.forEach(u => {
        if (u.ghost || u._removing) return;
        if (Math.max(Math.abs(u.row - medic.row), Math.abs(u.col - medic.col)) <= 4) {
            gameState.board[u.row][u.col].classList.add('sasuke-ult-target');
        }
    });
}
function beeApplyHormone(u) {
    healUnit(u, 3, 0, false);
    u._regenTurns = 3;
    u._regenAmount = 1;
    updateUnitHp(u);
    showCritText(u.row, u.col, '激素');
}
function beeHormoneShoot(medic, target) {
    medic._beeHormoneMode = false;
    medic._beeS1Used = true;
    clearHighlights();
    gameState.selectedUnit = null;
    if (target.team === medic.team) {
        beeApplyHormone(target);
        // 绿色治疗烟雾:激素枪打中烟内友军
        let converted = null;
        (gameState.beeSmokes || []).forEach(s => {
            if (s.noHormone || s.heal) return;
            if (s.cells.some(c => c.r === target.row && c.c === target.col)) { s.heal = true; converted = s; }
        });
        if (converted) {
            renderBeeSmokes();
            gameState.units.forEach(u => {
                if (u.team !== medic.team || u.ghost || u._removing) return;
                if (converted.cells.some(c => c.r === u.row && c.c === u.col)) beeApplyHormone(u);
            });
        }
    } else {
        const dmg = Math.max(0, 2 - Math.max(0, (target.armor || 0) - 1));
        target.currentHp -= dmg;
        updateUnitHp(target);
        showCritText(target.row, target.col, '激素枪');
        if (target.currentHp <= 0) removeUnit(target);
    }
    syncOnlineNow();
}
// 蜂巢烟雾弹:8格内选点 → 5×5 烟雾
function beeSmokeBombMode(medic) {
    // 金铲铲:烟雾弹没有视野/命中意义,禁用
    if (gameState.gbMode) return;
    closeBeeMedicSkillModalFunc();
    if (!medic || medic._beeS2Used) return;
    medic._beeS2Mode = true;
    gameState.selectedUnit = medic;
    clearHighlights();
    for (let r = medic.row - 8; r <= medic.row + 8; r++) {
        for (let c = medic.col - 8; c <= medic.col + 8; c++) {
            if (!isValidPosition(r, c)) continue;
            if (isBlueBase(r, c) || isRedBase(r, c)) continue;
            if (Math.max(Math.abs(r - medic.row), Math.abs(c - medic.col)) > 8) continue;
            gameState.board[r][c].classList.add('pierce-target');
        }
    }
}
function beeDeploySmokeBomb(medic, row, col) {
    if (!medic) return;
    // 金铲铲:自动施放,3×3、不占回合次数
    const _gb = !!gameState.gbMode;
    medic._beeS2Mode = false;
    if (!_gb) medic._beeS2Used = true;
    if (!_gb) sendSkillFx('beeSmokeBomb', medic, row, col);
    clearHighlights();
    if (!_gb) gameState.selectedUnit = null;
    const _rad = _gb ? 1 : 2;
    const _ms = _gb ? 5000 : 8000;
    const makeSmoke = () => {
        const cells = [];
        for (let r = row - _rad; r <= row + _rad; r++) {
            for (let c = col - _rad; c <= col + _rad; c++) {
                if (isValidPosition(r, c)) cells.push({ r, c });
            }
        }
        const zone = { team: medic.team, heal: false, cells };
        if (_gb) {
            zone._gbExpireAt = Date.now() + _ms;
            setTimeout(() => { try { gbPurgeSmoke(); } catch (e) {} }, _ms + 80);
        }
        gameState.beeSmokes.push(zone);
        renderBeeSmokes();
        syncOnlineNow();
    };
    const board = document.getElementById('gameBoard');
    if (!board) { makeSmoke(); return; }
    // 灰色烟雾弹飞向目标格
    const fromL = medic.col * cellW + cellW / 2 - 6;
    const fromT = medic.row * cellH + cellH / 2 - 6;
    const toL = col * cellW + cellW / 2 - 6;
    const toT = row * cellH + cellH / 2 - 6;
    const dot = document.createElement('div');
    dot.className = 'bee-smoke-bomb';
    dot.style.position = 'absolute';
    dot.style.left = fromL + 'px';
    dot.style.top = fromT + 'px';
    dot.style.zIndex = '45';
    board.appendChild(dot);
    let done = false;
    const finish = () => {
        if (done) return;
        done = true;
        if (dot.parentNode) dot.remove();
        makeSmoke();
    };
    tweenEl(dot, fromL, fromT, toL, toT, 0, 500, finish);
    // 兼底:即使动画帧被节流也保证烟雾弹出
    setTimeout(finish, 750);
}
// 烟幕:前方 5×13 大范围烟雾(无人机飞过逐步展开,不能配合激素枪)
function beeSmokeScreen(medic) {
    if (!medic) return;
    // 金铲铲:自动施放,3 列 × 6 行竖向烟幕,不占回合次数
    const _gb = !!gameState.gbMode;
    closeBeeMedicSkillModalFunc();
    if (!_gb && (medic._beeS3Cd || 0) > 0) return;
    if (!_gb) {
        medic._beeS3Cd = 2;
        sendSkillFx('beeSmokeScreen', medic);
    }
    const dir = medic.team === 'red' ? -1 : 1;
    const rows = [];
    const cols = [];
    if (_gb) {
        for (let k = 1; k <= 6; k++) rows.push(medic.row + dir * k);
        for (let c = medic.col - 1; c <= medic.col + 1; c++) cols.push(c);
    } else {
        for (let k = 1; k <= 13; k++) rows.push(medic.row + dir * k);
        cols.push(medic.col - 2, medic.col - 1, medic.col, medic.col + 1, medic.col + 2);
    }
    const zone = { team: medic.team, heal: false, noHormone: true, cells: [] };
    if (_gb) {
        zone._gbExpireAt = Date.now() + 9000;
        setTimeout(() => { try { gbPurgeSmoke(); } catch (e) {} }, 9080);
    }
    gameState.beeSmokes.push(zone);
    clearHighlights();
    if (!_gb) gameState.selectedUnit = null;
    const board = document.getElementById('gameBoard');
    if (!board) {
        rows.forEach(r => cols.forEach(c => { if (isValidPosition(r, c)) zone.cells.push({ r, c }); }));
        renderBeeSmokes();
        syncOnlineNow();
        return;
    }
    // 黑色方形无人机飞过区域,飞过处出现烟幕
    const drone = document.createElement('div');
    drone.className = 'bee-drone';
    drone.style.position = 'absolute';
    drone.style.left = (medic.col * cellW + cellW / 2 - 5) + 'px';
    drone.style.top = (medic.row * cellH + cellH / 2 - 5) + 'px';
    drone.style.zIndex = '45';
    drone.style.transition = 'top 0.11s linear';
    board.appendChild(drone);
    let i = 0;
    const step = () => {
        if (i >= rows.length) {
            drone.remove();
            syncOnlineNow();
            return;
        }
        const r = rows[i];
        cols.forEach(c => { if (isValidPosition(r, c)) zone.cells.push({ r, c }); });
        drone.style.top = (r * cellH + cellH / 2 - 5) + 'px';
        renderBeeSmokes();
        i++;
        setTimeout(step, 110);
    };
    step();
}
// 专业救援:列出上一回合己方阵亡单位
function beeOpenRescue(medic) {
    const list = document.getElementById('beeRescueList');
    if (!list) return;
    medic._beeRescueOpen = true;
    list.style.display = 'block';
    list.innerHTML = '';
    const dead = (gameState.graveyard || []).filter(g => g.team === medic.team && g.diedTurn >= gameState.turnNumber - 1);
    if (!dead.length) {
        list.innerHTML = '<p style="color:#888;font-size:12px;">上一回合没有己方阵亡单位</p>';
        return;
    }
    const groups = [];
    dead.forEach(g => {
        const key = g.cardId || g.name;
        let grp = groups.find(x => x.key === key);
        if (!grp) { grp = { key, name: g.name, records: [] }; groups.push(grp); }
        grp.records.push(g);
    });
    groups.forEach(grp => {
        const btn = document.createElement('button');
        btn.className = 'skill-btn';
        btn.textContent = '复活：' + grp.name + ' ×' + grp.records.length + '（30%血）';
        btn.addEventListener('click', () => beeRevive(medic, grp.key));
        list.appendChild(btn);
    });
}
function beeRevive(medic, cardKey) {
    if (!medic) return;
    const dead = (gameState.graveyard || []).filter(g => g.team === medic.team && (g.cardId || g.name) === cardKey && g.diedTurn >= gameState.turnNumber - 1);
    if (!dead.length) return;
    const g = dead[dead.length - 1];
    // 优先在死亡位置复活,被占则向周围扩散找空位
    let dest = null;
    if (isValidPosition(g.row, g.col) && !isBlueBase(g.row, g.col) && !isRedBase(g.row, g.col)
        && !gameState.units.some(u => u.row === g.row && u.col === g.col)) {
        dest = { row: g.row, col: g.col };
    } else {
        for (let rad = 1; rad <= 4 && !dest; rad++) {
            for (let dr = -rad; dr <= rad && !dest; dr++) {
                for (let dc = -rad; dc <= rad && !dest; dc++) {
                    if (Math.max(Math.abs(dr), Math.abs(dc)) !== rad) continue;
                    const r = g.row + dr, c = g.col + dc;
                    if (!isValidPosition(r, c)) continue;
                    if (isBlueBase(r, c) || isRedBase(r, c)) continue;
                    if (gameState.units.some(u => u.row === r && u.col === c)) continue;
                    dest = { row: r, col: c };
                }
            }
        }
    }
    if (!dest) return;
    const u = Object.assign({}, g, {
        id: (g.cardId || 'revived') + '_revive_' + Date.now() + '_' + Math.random(),
        row: dest.row, col: dest.col, _removing: false, ghost: false
    });
    u.maxHp = g.maxHp;
    u.currentHp = Math.max(1, Math.ceil((g.maxHp || 1) * 0.3));
    u._revivedOnce = true;
    noteFriendlyRevive(u.team);
    delete u.diedTurn;
    delete u._meteorHidden;
    gameState.graveyard = gameState.graveyard.filter(x => x !== g);
    gameState.units.push(u);
    renderUnit(u);
    medic._beeS4Used = true;
    showCritText(dest.row, dest.col, '复活');
    closeBeeMedicSkillModalFunc();
    syncOnlineNow();
}
// 蜂烟渲染(复用 .smoke-cover 的视野遮挡逻辑;已存在的格子不重建,避免淡入动画重播)
function renderBeeSmokes() {
    const needed = new Map();
    (gameState.beeSmokes || []).forEach(s => {
        s.cells.forEach(({ r, c }) => {
            const key = r + ',' + c;
            const prev = needed.get(key);
            if (!prev) needed.set(key, { team: s.team, heal: !!s.heal });
            else if (s.heal) prev.heal = true;
        });
    });
    // 移除已失效的蜂烟
    document.querySelectorAll('.bee-smoke').forEach(el => {
        const cell = el.parentElement;
        if (!cell || !cell.dataset || cell.dataset.row === undefined) { el.remove(); return; }
        const key = cell.dataset.row + ',' + cell.dataset.col;
        if (!needed.has(key)) el.remove();
    });
    // 添加/更新
    needed.forEach((info, key) => {
        const parts = key.split(',');
        const r = parseInt(parts[0], 10), c = parseInt(parts[1], 10);
        const cell = gameState.board[r] && gameState.board[r][c];
        if (!cell) return;
        let cv = cell.querySelector('.bee-smoke');
        if (!cv) {
            if (cell.querySelector('.smoke-cover')) return;
            cv = document.createElement('div');
            cv.className = 'smoke-cover bee-smoke' + (gameState.gbMode ? ' gb-smoke' : '');
            cell.appendChild(cv);
        } else if (gameState.gbMode) {
            cv.classList.add('gb-smoke');
        }
        cv.dataset.smokeTeam = info.team;
        cv.classList.toggle('heal-smoke', !!info.heal);
    });
    updateSmokeVisibility();
}
// 联机重放:蜂巢烟雾弹灰点飞行
function showBeeSmokeBombFx(fromR, fromC, toR, toC) {
    const board = document.getElementById('gameBoard');
    if (!board) return;
    const fromL = fromC * cellW + cellW / 2 - 6;
    const fromT = fromR * cellH + cellH / 2 - 6;
    const toL = toC * cellW + cellW / 2 - 6;
    const toT = toR * cellH + cellH / 2 - 6;
    const dot = document.createElement('div');
    dot.className = 'bee-smoke-bomb';
    dot.style.position = 'absolute';
    dot.style.left = fromL + 'px';
    dot.style.top = fromT + 'px';
    dot.style.zIndex = '45';
    board.appendChild(dot);
    tweenEl(dot, fromL, fromT, toL, toT, 0, 500, () => dot.remove());
    setTimeout(() => { if (dot.parentNode) dot.remove(); }, 750);
}
// 联机重放:蜂医烟幕无人机飞行
function showBeeDroneFx(fromR, fromC, team) {
    const board = document.getElementById('gameBoard');
    if (!board) return;
    const dir = team === 'red' ? -1 : 1;
    const drone = document.createElement('div');
    drone.className = 'bee-drone';
    drone.style.position = 'absolute';
    drone.style.left = (fromC * cellW + cellW / 2 - 5) + 'px';
    drone.style.top = (fromR * cellH + cellH / 2 - 5) + 'px';
    drone.style.zIndex = '45';
    drone.style.transition = 'top 0.11s linear';
    board.appendChild(drone);
    for (let k = 1; k <= 13; k++) {
        setTimeout(() => {
            drone.style.top = ((fromR + dir * k) * cellH + cellH / 2 - 5) + 'px';
        }, k * 110);
    }
    setTimeout(() => drone.remove(), 13 * 110 + 300);
}

// 技能框按钮绑定
(function wireBeeMedicModal() {
    const m = document.getElementById('beeMedicModal');
    if (!m) return;
    const g = id => document.getElementById(id);
    const sel = () => gameState._beeMedicSelected;
    if (g('beeSkill1Btn')) g('beeSkill1Btn').addEventListener('click', () => { const u = sel(); if (u) beeHormoneMode(u); });
    if (g('beeSkill2Btn')) g('beeSkill2Btn').addEventListener('click', () => { const u = sel(); if (u) beeSmokeBombMode(u); });
    if (g('beeSkill3Btn')) g('beeSkill3Btn').addEventListener('click', () => { const u = sel(); if (u) beeSmokeScreen(u); });
    if (g('beeSkill4Btn')) g('beeSkill4Btn').addEventListener('click', () => { const u = sel(); if (u) beeOpenRescue(u); });
    if (g('closeBeeMedicModal')) g('closeBeeMedicModal').addEventListener('click', closeBeeMedicSkillModalFunc);
    m.addEventListener('click', (e) => { if (e.target === m) closeBeeMedicSkillModalFunc(); });
})();

function zepApplyDamage(target, amount, attacker, ignoreArmor) {
    let dmg = amount;
    if (!ignoreArmor) {
        const armor = Math.max(0, (target.armor || 0) - ((attacker && attacker.armorPen) || 0));
        dmg = Math.max(0, amount - armor);
    }
    if (dmg <= 0) return 0;
    target.currentHp -= dmg;
    updateUnitHp(target);
    if (target.currentHp <= 0) removeUnit(target);
    return dmg;
}

function zepAlive(zep) {
    return zep && zep.zeppelin && !zep._removing && !zep.ghost && zep.currentHp > 0;
}

function openZeppelinSkillModal(zep) {
    gameState._zepSelected = zep;
    zep._zepBombMode = false;
    zep._zepFireMode = false;
    const b1 = document.getElementById('zepSkill1Btn');
    const b2 = document.getElementById('zepSkill2Btn');
    const b3 = document.getElementById('zepSkill3Btn');
    if (b1) b1.disabled = (zep._zepS1Count || 0) >= 3;
    if (b2) b2.disabled = !!zep._zepS2Used;
    if (b3) b3.disabled = !!zep._zepS3Used;
    const m = document.getElementById('zeppelinModal');
    if (m) m.classList.remove('hidden');
}

function closeZeppelinSkillModalFunc() {
    const m = document.getElementById('zeppelinModal');
    if (m) m.classList.add('hidden');
    gameState._zepSelected = null; gameState._hashiSelected = null; gameState._stormSelected = null;
}

function zepHighlightBuildings(zep) {
    gameState.units.forEach(u => {
        if (u.team === zep.team || !u.building || u.ghost || u._removing) return;
        if (Math.max(Math.abs(u.row - zep.row), Math.abs(u.col - zep.col)) <= 6) {
            gameState.board[u.row][u.col].classList.add('pierce-target');
        }
    });
}

function zepBombMode(zep) {
    closeZeppelinSkillModalFunc();
    if (!zepAlive(zep) || (zep._zepS1Count || 0) >= 3) return;
    zep._zepFireMode = false;
    zep._zepBombMode = true;
    gameState.selectedUnit = zep;
    clearHighlights();
    zepHighlightBuildings(zep);
}

function zepDropBomb(zep, building) {
    if (!zepAlive(zep) || !building || (zep._zepS1Count || 0) >= 3) return;
    zep._zepBombMode = false;
    zep._zepS1Count = (zep._zepS1Count || 0) + 1;
    sendSkillFx('zepBomb', zep, building.row, building.col);
    showZepBombFx(building.row, building.col);
    zepApplyDamage(building, 5, zep);
    building._disabledTurns = Math.max(building._disabledTurns || 0, 1);
    gameState.units.slice().forEach(e => {
        if (e === building || e.team === zep.team || e.ghost || e._removing) return;
        if (Math.max(Math.abs(e.row - building.row), Math.abs(e.col - building.col)) <= 1) {
            zepApplyDamage(e, 3, zep);
        }
    });
    clearHighlights();
    if (typeof syncOnlineNow === 'function') syncOnlineNow();
    if (zepAlive(zep) && (zep._zepS1Count || 0) < 3) {
        gameState.selectedUnit = zep;
        zep._zepBombMode = true;
        zepHighlightBuildings(zep);
    } else {
        gameState.selectedUnit = null;
    }
}

function zepFireMode(zep) {
    closeZeppelinSkillModalFunc();
    if (!zepAlive(zep) || zep._zepS2Used) return;
    zep._zepBombMode = false;
    zep._zepFireMode = true;
    gameState.selectedUnit = zep;
    clearHighlights();
    for (let r = zep.row - 5; r <= zep.row + 5; r++) {
        for (let c = zep.col - 5; c <= zep.col + 5; c++) {
            if (!isValidPosition(r, c)) continue;
            if (isBlueBase(r, c) || isRedBase(r, c)) continue;
            if (Math.max(Math.abs(r - zep.row), Math.abs(c - zep.col)) > 5) continue;
            gameState.board[r][c].classList.add('pierce-target');
        }
    }
}

function zepDropFire(zep, row, col) {
    if (!zepAlive(zep) || zep._zepS2Used) return;
    zep._zepFireMode = false;
    zep._zepS2Used = true;
    sendSkillFx('zepFire', zep, row, col);
    showZepFireFx(row, col);
    gameState.units.slice().forEach(e => {
        if (e.team === zep.team || e.ghost || e._removing) return;
        if (Math.max(Math.abs(e.row - row), Math.abs(e.col - col)) <= 2) {
            zepApplyDamage(e, 3, zep);
            if (!e._removing && e.currentHp > 0) {
                e.burnTurns = 3;
                e.burnDamage = 1;
                updateBurnVisual(e);
            }
        }
    });
    clearHighlights();
    gameState.selectedUnit = null;
    if (typeof syncOnlineNow === 'function') syncOnlineNow();
}

function zepDarts(zep) {
    if (!zepAlive(zep) || zep._zepS3Used) return;
    zep._zepS3Used = true;
    zep._zepBombMode = false;
    zep._zepFireMode = false;
    closeZeppelinSkillModalFunc();
    sendSkillFx('zepDarts', zep);
    showZepDartsFx(zep.row, zep.col);
    gameState.units.slice().forEach(e => {
        if (e.team === zep.team || e.ghost || e._removing) return;
        if (Math.max(Math.abs(e.row - zep.row), Math.abs(e.col - zep.col)) <= 3) {
            e.armor = 0;
            zepApplyDamage(e, 1, zep, true);
            if (!e._removing) updateBurnVisual(e);
        }
    });
    clearHighlights();
    gameState.selectedUnit = null;
    if (typeof syncOnlineNow === 'function') syncOnlineNow();
}

function zeppelinDeathrattle(zep) {
    if (zep._zepDeathDone) return;
    zep._zepDeathDone = true;
    sendSkillFx('zepDeath', zep);
    showZepDeathFx(zep.row, zep.col);
    gameState.units.slice().forEach(u => {
        if (u === zep || u.ghost || u._removing) return;
        if (Math.max(Math.abs(u.row - zep.row), Math.abs(u.col - zep.col)) <= 2) {
            u.currentHp -= 10;
            updateUnitHp(u);
            if (u.currentHp <= 0) removeUnit(u);
        }
    });
    if (!gameState.fireZones) gameState.fireZones = [];
    gameState.fireZones.push({ row: zep.row, col: zep.col, radius: 2, turns: 3, team: zep.team, enemyOnly: true });
    renderFireZones();
    gameState.units.forEach(u => {
        if (u.team === zep.team || u.ghost || u._removing) return;
        if (Math.max(Math.abs(u.row - zep.row), Math.abs(u.col - zep.col)) <= 2) {
            u.burnTurns = Math.max(u.burnTurns || 0, 3);
            u.burnDamage = 1;
            updateBurnVisual(u);
        }
    });
}

// ===== 齐柏林飞艇特效 =====
function zepBoard() { return document.getElementById('gameBoard'); }

function showZepBombFx(row, col) {
    const board = zepBoard();
    if (!board) return;
    const wrap = document.createElement('div');
    wrap.className = 'zep-bomb-wrap';
    wrap.style.left = ((col - 1) * cellW) + 'px';
    wrap.style.top = ((row - 1) * cellH) + 'px';
    wrap.style.width = (3 * cellW) + 'px';
    wrap.style.height = (3 * cellH) + 'px';
    wrap.innerHTML = '<div class="zep-bomb-core"></div><div class="zep-bomb-ring"></div>';
    board.appendChild(wrap);
    setTimeout(() => wrap.remove(), 900);
}

function showZepFireFx(row, col) {
    const board = zepBoard();
    if (!board) return;
    const wrap = document.createElement('div');
    wrap.className = 'zep-fire-wrap';
    wrap.style.left = ((col - 2) * cellW) + 'px';
    wrap.style.top = ((row - 2) * cellH) + 'px';
    wrap.style.width = (5 * cellW) + 'px';
    wrap.style.height = (5 * cellH) + 'px';
    for (let i = 0; i < 14; i++) {
        const f = document.createElement('div');
        f.className = 'zep-fire-flame';
        f.style.left = (Math.random() * 100) + '%';
        f.style.top = (Math.random() * 100) + '%';
        f.style.animationDelay = (Math.random() * 0.35) + 's';
        f.style.width = (8 + Math.random() * 12) + 'px';
        f.style.height = (14 + Math.random() * 20) + 'px';
        wrap.appendChild(f);
    }
    const shell = document.createElement('div');
    shell.className = 'zep-fire-shell';
    wrap.appendChild(shell);
    board.appendChild(wrap);
    setTimeout(() => wrap.remove(), 1400);
}

function showZepDartsFx(row, col) {
    const board = zepBoard();
    if (!board) return;
    const wrap = document.createElement('div');
    wrap.className = 'zep-darts-wrap';
    wrap.style.left = ((col - 3) * cellW) + 'px';
    wrap.style.top = ((row - 3) * cellH) + 'px';
    wrap.style.width = (7 * cellW) + 'px';
    wrap.style.height = (7 * cellH) + 'px';
    // 7×7 每格都落弹(每格 2 枚),确保特效铺满整个技能范围
    for (let r = 0; r < 7; r++) {
        for (let c = 0; c < 7; c++) {
            for (let k = 0; k < 2; k++) {
                const d = document.createElement('div');
                d.className = 'zep-dart';
                const jx = (k === 0 ? 0.3 : 0.7) + (Math.random() - 0.5) * 0.18;
                d.style.left = (((c + jx) / 7) * 100) + '%';
                d.style.top = ((r * cellH) - 26) + 'px';
                d.style.height = (16 + Math.random() * 10) + 'px';
                d.style.animationDelay = (r * 0.028 + c * 0.012 + k * 0.06) + 's';
                wrap.appendChild(d);
            }
            // 每格命中闪光,强化覆盖感
            const hit = document.createElement('div');
            hit.className = 'zep-dart-hit';
            hit.style.left = (((c + 0.5) / 7) * 100) + '%';
            hit.style.top = (((r + 0.5) / 7) * 100) + '%';
            hit.style.animationDelay = (0.16 + r * 0.028 + c * 0.012) + 's';
            wrap.appendChild(hit);
        }
    }
    board.appendChild(wrap);
    setTimeout(() => wrap.remove(), 1600);
}

function showZepDeathFx(row, col) {
    const board = zepBoard();
    if (!board) return;
    const wrap = document.createElement('div');
    wrap.className = 'zep-death-wrap';
    wrap.style.left = ((col - 2) * cellW) + 'px';
    wrap.style.top = ((row - 2) * cellH) + 'px';
    wrap.style.width = (5 * cellW) + 'px';
    wrap.style.height = (5 * cellH) + 'px';
    const core = document.createElement('div');
    core.className = 'zep-death-core';
    const shock = document.createElement('div');
    shock.className = 'zep-death-shock';
    const smoke = document.createElement('div');
    smoke.className = 'zep-death-smoke';
    wrap.appendChild(core);
    wrap.appendChild(shock);
    wrap.appendChild(smoke);
    for (let i = 0; i < 18; i++) {
        const f = document.createElement('div');
        f.className = 'zep-death-ember';
        f.style.left = (Math.random() * 100) + '%';
        f.style.top = (Math.random() * 100) + '%';
        f.style.animationDelay = (Math.random() * 0.4) + 's';
        wrap.appendChild(f);
    }
    board.appendChild(wrap);
    setTimeout(() => wrap.remove(), 1800);
}

(function wireZeppelinModal() {
    const m = document.getElementById('zeppelinModal');
    if (!m) return;
    const g = id => document.getElementById(id);
    const sel = () => gameState._zepSelected;
    if (g('zepSkill1Btn')) g('zepSkill1Btn').addEventListener('click', () => { const u = sel(); if (u) zepBombMode(u); });
    if (g('zepSkill2Btn')) g('zepSkill2Btn').addEventListener('click', () => { const u = sel(); if (u) zepFireMode(u); });
    if (g('zepSkill3Btn')) g('zepSkill3Btn').addEventListener('click', () => { const u = sel(); if (u) zepDarts(u); });
    if (g('closeZeppelinModal')) g('closeZeppelinModal').addEventListener('click', closeZeppelinSkillModalFunc);
    m.addEventListener('click', (e) => { if (e.target === m) closeZeppelinSkillModalFunc(); });
})();

// ===== 千手柱间 重做:技能栏/木人/树界/火之意志 =====
function openHashiramaSkillModal(u) {
    gameState._hashiSelected = u;
    const up = (u.hashiEnergy || 0) >= 4;
    const b1 = document.getElementById('hashiSkill1Btn');
    const b2 = document.getElementById('hashiSkill2Btn');
    const b3 = document.getElementById('hashiSkill3Btn');
    if (b1) { b1.textContent = up ? '木遁·木人之术·轰龙击' : '木遁·木人之术'; b1.disabled = !!u._hashiS1Used; }
    if (b2) { b2.textContent = up ? '木遁·花树界降临' : '木遁·树界降临'; b2.disabled = !!u._hashiS2Used; }
    if (b3) {
        b3.textContent = (u.hashiEnergy || 0) >= 4 ? '火之意志' : '火之意志（需4能量）';
        b3.disabled = !!u._hashiS3Used || (u.hashiEnergy || 0) < 4;
    }
    const m = document.getElementById('hashiramaModal');
    if (m) m.classList.remove('hidden');
}

function closeHashiramaSkillModalFunc() {
    const m = document.getElementById('hashiramaModal');
    if (m) m.classList.add('hidden');
    gameState._hashiSelected = null; gameState._stormSelected = null;
}

// 柱间技能命中回能(每次技能最多+1)
function hashiGainEnergy(u, n) {
    if (!u || !u.hashirama || u._removing || u.currentHp <= 0) return;
    u.hashiEnergy = Math.min(6, (u.hashiEnergy || 0) + (n || 1));
    const cell = gameState.board[u.row] && gameState.board[u.row][u.col];
    renderEnergyBar(u, cell ? cell.querySelector('.unit') : null);
}

// 木人(3×3 纯视觉,出现在植物人身后)
function showHashiWoodGolem(u) {
    const board = document.getElementById('gameBoard');
    if (!board) return;
    const behind = u.team === 'red' ? 1 : -1;
    const gr = u.row + behind * 2;
    if (!isValidPosition(gr, u.col)) return;
    const el = document.createElement('div');
    el.className = 'hashi-wood-golem';
    el.innerHTML = '';
    el.style.left = ((u.col - 1) * cellW) + 'px';
    el.style.top = ((gr - 1) * cellH) + 'px';
    el.style.width = (3 * cellW) + 'px';
    el.style.height = (3 * cellH) + 'px';
    board.appendChild(el);
    setTimeout(() => el.remove(), 1300);
}

// 蓝色光柱绘制:给定左/上/宽/高,画一整根连续光柱
function buildHashiBluePillar(left, top, w, baseH, riseH) {
    const board = document.getElementById('gameBoard');
    if (!board) return null;
    const wrap = document.createElement('div');
    wrap.className = 'fire-pillar-wrap hashi-blue-big';
    wrap.style.position = 'absolute';
    wrap.style.left = left + 'px';
    wrap.style.top = (top - riseH) + 'px';
    wrap.style.width = w + 'px';
    wrap.style.height = (baseH + riseH) + 'px';
    wrap.style.zIndex = '27';
    wrap.style.pointerEvents = 'none';

    // 底部扩散云:与主柱同色,避免圆底和柱身断开
    const flare = document.createElement('div');
    flare.className = 'hashi-blue-flare';
    flare.style.position = 'absolute';
    flare.style.left = '0';
    flare.style.bottom = '0';
    flare.style.width = '100%';
    flare.style.height = (baseH * 0.55) + 'px';
    wrap.appendChild(flare);

    // 主柱:从底部一直冲到顶部,底部埋进扩散云里
    const col = document.createElement('div');
    col.className = 'hashi-blue-column';
    col.style.position = 'absolute';
    col.style.left = '16%';
    col.style.bottom = (baseH * 0.10) + 'px';
    col.style.width = '68%';
    col.style.height = ((baseH + riseH) * 0.98) + 'px';
    wrap.appendChild(col);

    // 中心亮芯
    const core = document.createElement('div');
    core.className = 'hashi-blue-core';
    core.style.position = 'absolute';
    core.style.left = '38%';
    core.style.bottom = (baseH * 0.12) + 'px';
    core.style.width = '24%';
    core.style.height = ((baseH + riseH) * 0.95) + 'px';
    wrap.appendChild(core);

    for (let i = 0; i < 22; i++) {
        const p = document.createElement('div');
        p.className = 'fire-pillar-spark';
        p.style.left = (4 + Math.random() * 92) + '%';
        p.style.animationDelay = (Math.random() * 0.7).toFixed(2) + 's';
        p.style.animationDuration = (0.8 + Math.random() * 0.7).toFixed(2) + 's';
        const s = 4 + Math.random() * 8;
        p.style.width = s + 'px';
        p.style.height = s + 'px';
        wrap.appendChild(p);
    }
    board.appendChild(wrap);
    setTimeout(() => wrap.remove(), 1700);
    return wrap;
}

// 技能一:前方 5×5 的冲天柱
function showHashiBluePillars(u) {
    const r0 = u.team === 'red' ? u.row - 5 : u.row + 1;
    return buildHashiBluePillar((u.col - 2) * cellW, r0 * cellH, 5 * cellW, 5 * cellH, 5 * cellH);
}

// 防反:敌人脚下 5×5 的冲天柱
function showHashiBluePillarAt(row, col) {
    return buildHashiBluePillar((col - 2) * cellW, (row - 2) * cellH, 5 * cellW, 5 * cellH, 5 * cellH);
}

function hashiSkill1(u) {
    closeHashiramaSkillModalFunc();
    if (!u || u._hashiS1Used) return;
    u._hashiS1Used = true;
    const up = (u.hashiEnergy || 0) >= 4;
    if (up) {
        sendSkillFx('hashiDragon', u);
        goldenDragonAttack(u);
    } else {
        sendSkillFx('hashiGolem', u);
        showHashiWoodGolem(u);
        showHashiBluePillars(u);
        const dir = u.team === 'red' ? -1 : 1;
        let hitAny = false;
        for (let step = 1; step <= 5; step++) {
            const r = u.row + dir * step;
            for (let dc = -2; dc <= 2; dc++) {
                const c = u.col + dc;
                gameState.units.slice().forEach(e => {
                    if (e.team === u.team || e.ghost || e._removing) return;
                    if (e.row === r && e.col === c) {
                        hitAny = true;
                        e.currentHp -= rollCrit(u, 3);
                        updateUnitHp(e);
                        if (e.currentHp <= 0) removeUnit(e);
                    }
                });
            }
        }
        if (hitAny) hashiGainEnergy(u);
    }
    clearHighlights();
    gameState.selectedUnit = null;
    if (typeof syncOnlineNow === 'function') syncOnlineNow();
}

function hashiBindMode(u) {
    closeHashiramaSkillModalFunc();
    if (!u || u._hashiS2Used) return;
    u._hashiBindMode = true;
    gameState.selectedUnit = u;
    clearHighlights();
    gameState.units.forEach(e => {
        if (e.team === u.team || e.ghost || e._removing) return;
        if (Math.max(Math.abs(e.row - u.row), Math.abs(e.col - u.col)) <= 5) {
            gameState.board[e.row][e.col].classList.add('sasuke-ult-target');
        }
    });
}

function hashiBindApply(u, target) {
    u._hashiBindMode = false;
    u._hashiS2Used = true;
    const flower = (u.hashiEnergy || 0) >= 4;
    sendSkillFx(flower ? 'hashiFlower' : 'hashiBind', u, target.row, target.col);
    showTreeEffect(target);
    showHeroDeployText(target, flower ? '花树界降临' : '树界降临', '#8b5a2b', 1200);
    target.currentHp -= rollCrit(u, 3);
    updateUnitHp(target);
    hashiGainEnergy(u);
    if (target.currentHp <= 0) removeUnit(target);
    if (!target._removing && target.currentHp > 0) {
        applyTreeBind(target, 1);
    }
    if (flower) {
        showGoldPollen(target);
        gameState.units.forEach(e => {
            if (e.team === u.team || e.ghost || e._removing) return;
            if (Math.max(Math.abs(e.row - target.row), Math.abs(e.col - target.col)) <= 1) {
                e.poisonTurns = Math.max(e.poisonTurns || 0, 3);
                e.poisonLevel = 1;
                e._hashiSlow = 2;
                e._hashiSlowTurns = 1;
                updatePoisonVisual(e);
            }
        });
    }
    clearHighlights();
    gameState.selectedUnit = null;
    if (typeof syncOnlineNow === 'function') syncOnlineNow();
}

// 黑点穿击:两个黑点从敌人左下/右上对穿
function showHashiBlackDots(target) {
    const board = document.getElementById('gameBoard');
    if (!board || !target) return;
    const cx = target.col * cellW + cellW / 2;
    const cy = target.row * cellH + cellH / 2;
    const dx = cellW * 0.95, dy = cellH * 0.95;
    const fire = (sx, sy, ex, ey) => {
        const d = document.createElement('div');
        d.className = 'hashi-black-dot';
        d.style.left = (sx - 10) + 'px';
        d.style.top = (sy - 10) + 'px';
        board.appendChild(d);
        requestAnimationFrame(() => {
            d.style.transition = 'left 0.4s linear, top 0.4s linear';
            d.style.left = (ex - 10) + 'px';
            d.style.top = (ey - 10) + 'px';
        });
        setTimeout(() => {
            const t = gameState.units.find(x => x.id === target.id);
            if (t && !t._removing && t.currentHp > 0) {
                t.currentHp -= 2;
                updateUnitHp(t);
                if (t.currentHp <= 0) removeUnit(t);
            }
            d.remove();
        }, 400);
        setTimeout(() => d.remove(), 650);
    };
    fire(cx + dx, cy + dy, cx - dx, cy - dy);
    fire(cx - dx, cy - dy, cx + dx, cy + dy);
}

function hashiSkill3(u) {
    closeHashiramaSkillModalFunc();
    if (!u || u._hashiS3Used || (u.hashiEnergy || 0) < 4) return;
    u._hashiS3Used = true;
    const dir = u.team === 'red' ? -1 : 1;
    const energy = u.hashiEnergy || 0;
    const hits = energy >= 5 ? (energy === 6 ? 5 : 4) : 3;
    showHeroDeployText(u, '火之意志!!', '#e74c3c', 3000);
    // 选前方5×5内最近的敌人:先黑点对穿
    let nearest = null, best = Infinity;
    gameState.units.forEach(e => {
        if (e.team === u.team || e.ghost || e._removing) return;
        const dr = (e.row - u.row) * dir;
        if (dr < 1 || dr > 5) return;
        if (Math.abs(e.col - u.col) > 2) return;
        const d = dr * 10 + Math.abs(e.col - u.col);
        if (d < best) { best = d; nearest = e; }
    });
    if (nearest) {
        sendSkillFx('hashiDots', u, nearest.row, nearest.col);
        showHashiBlackDots(nearest);
    }
    // 黑点穿完后再落佛手
    activateHashiramaSkill(u, { delay: 900, skipText: true });
    clearHighlights();
    gameState.selectedUnit = null;
}

(function wireHashiramaModal() {
    const m = document.getElementById('hashiramaModal');
    if (!m) return;
    const g = id => document.getElementById(id);
    const sel = () => gameState._hashiSelected;
    if (g('hashiSkill1Btn')) g('hashiSkill1Btn').addEventListener('click', () => { const u = sel(); if (u) hashiSkill1(u); });
    if (g('hashiSkill2Btn')) g('hashiSkill2Btn').addEventListener('click', () => { const u = sel(); if (u) hashiBindMode(u); });
    if (g('hashiSkill3Btn')) g('hashiSkill3Btn').addEventListener('click', () => { const u = sel(); if (u) hashiSkill3(u); });
    if (g('closeHashiramaModal')) g('closeHashiramaModal').addEventListener('click', closeHashiramaSkillModalFunc);
    m.addEventListener('click', (e) => { if (e.target === m) closeHashiramaSkillModalFunc(); });
})();

// ===== 脑机特工:H47 / H800 附带部署 + 近战击倒 + 麻醉毒针 =====
function cyberAgentFree(r, c) {
    if (!isValidPosition(r, c)) return false;
    if (!(gameState.board[r] && gameState.board[r][c])) return false;   // 金铲铲棋盘 15×15
    if (isBlueBase(r, c) || isRedBase(r, c)) return false;
    if (gameState.units.some(u => u.row === r && u.col === c && !u._removing)) return false;
    return true;
}
function findAgentSpot(r0, c0, used) {
    const ok = (r, c) => cyberAgentFree(r, c) && !used.has(r + "," + c);
    if (ok(r0, c0)) return { row: r0, col: c0 };
    for (let rad = 1; rad <= 4; rad++) {
        let best = null, bd = Infinity;
        for (let dr = -rad; dr <= rad; dr++) {
            for (let dc = -rad; dc <= rad; dc++) {
                if (Math.max(Math.abs(dr), Math.abs(dc)) !== rad) continue;
                const r = r0 + dr, c = c0 + dc;
                if (!ok(r, c)) continue;
                const d = Math.abs(r - r0) + Math.abs(c - c0);
                if (d < bd) { bd = d; best = { row: r, col: c }; }
            }
        }
        if (best) return best;
    }
    return null;
}
function spawnCyberAgents(h1000) {
    if (!h1000) return;
    const baseCard = cardLibrary.find(c => c.id === "cyber_agent");
    if (!baseCard) return;
    const used = new Set([h1000.row + "," + h1000.col]);
    const defs = [
        { tier: 47, dr: 0, dc: -2, armor: 0, name: "[脑机特工]H47" },
        { tier: 800, dr: 0, dc: 2, armor: 1, name: "[脑机特工]H800" }
    ];
    defs.forEach(d => {
        const spot = findAgentSpot(h1000.row + d.dr, h1000.col + d.dc, used);
        if (!spot) return;
        used.add(spot.row + "," + spot.col);
        const nu = createUnitFromCard(baseCard, h1000.team, spot.row, spot.col);
        nu.id = "agent_" + d.tier + "_" + Date.now() + "_" + Math.random().toString(36).slice(2, 5);
        nu.name = d.name;
        nu.attack = 3;
        nu.armorPen = 1;
        nu.attackRange = 5;
        nu.maxHp = 7;
        nu.currentHp = 7;
        nu.armor = d.armor;
        nu.moveRange = 6;
        nu.cyberAgent = true;
        nu._agentTier = d.tier;
        gameState.units.push(nu);
        renderUnit(nu);
    });
    if (typeof syncOnlineNow === "function") syncOnlineNow();
}
// 登场台词:入侵者 你越界了(黑字,2秒渐隐)
function showAgentDeployLine(unit) {
    const board = document.getElementById("gameBoard");
    if (!board || !unit) return;
    const el = document.createElement("div");
    el.className = "agent-deploy-line";
    el.textContent = "入侵者 你越界了";
    el.style.left = (unit.col * cellW + cellW / 2) + "px";
    el.style.top = (unit.row * cellH) + "px";
    board.appendChild(el);
    setTimeout(() => el.remove(), 2600);
}

// 近战击倒:2格内非空中敌人
function cyberAgentMelee(agent, target) {
    if (!agent || !target) return;
    if (tryUnitDodge(target)) { gameState.attackedUnits.add(agent.id); return; }
    clearHighlights();
    gameState.selectedUnit = null;
    const dmg = Math.max(0, 4 - Math.max(0, (target.armor || 0) - (agent.armorPen || 0)));
    target.currentHp -= dmg;
    updateUnitHp(target);
    showCritText(target.row, target.col, "近战4");
    const tEl = gameState.board[target.row] && gameState.board[target.row][target.col] ? gameState.board[target.row][target.col].querySelector(".unit") : null;
    if (target.currentHp > 0) {
        if (!(target.yangjian && target._yjTransformed)) {
            target._knockedDown = true;
            if (gameState.gbMode) {
                let _kms = 1200;
                try { if (typeof window.gbCcMs === 'function') _kms = window.gbCcMs(target, _kms); } catch (e) {}
                target._gbKnockUntil = Date.now() + _kms;
            }
            if (tEl) tEl.classList.add("knocked-down");
            showCritText(target.row, target.col, "击倒");
        }
    } else {
        removeUnit(target);
    }
    gameState.attackedUnits.add(agent.id);
    if (typeof syncOnlineNow === "function") syncOnlineNow();
}
// 麻醉毒针:睡眠到其回合结束
function enterAgentSleepMode(agent) {
    if (!agent || !agent.cyberAgent) return;
    if (agent._agentSleepUsed) { showHeroDeployText(agent, "本回合已用", "#888888", 800); return; }
    agent._agentSleepTargeting = true;
    clearHighlights();
    gameState.units.forEach(e => {
        if (e.team === agent.team || e.ghost || e._removing) return;
        if (Math.max(Math.abs(e.row - agent.row), Math.abs(e.col - agent.col)) <= 6) {
            gameState.board[e.row][e.col].classList.add("tank-target");
        }
    });
    gameState.selectedUnit = agent;
}
// 睡眠 zzz:右上角循环飘出(由小到大,最大的消失后小z再接上)
function renderSleepZzz(unit) {
    if (!unit) return;
    const cell = gameState.board[unit.row] && gameState.board[unit.row][unit.col];
    if (!cell) return;
    const old = cell.querySelector(".sleep-zzz");
    if (old) old.remove();
    if (!unit._asleep) return;
    const wrap = document.createElement("div");
    wrap.className = "sleep-zzz";
    ["z", "z", "z"].forEach((ch, i) => {
        const z = document.createElement("span");
        z.className = "sleep-z sleep-z" + (i + 1);
        z.textContent = ch;
        z.style.animationDelay = (i * 0.45) + "s";
        wrap.appendChild(z);
    });
    cell.appendChild(wrap);
}
function clearSleepZzz(unit) {
    if (!unit) return;
    const cell = gameState.board[unit.row] && gameState.board[unit.row][unit.col];
    if (!cell) return;
    const el = cell.querySelector(".sleep-zzz");
    if (el) el.remove();
}

function fireAgentNeedle(agent, target) {
    if (!agent || !target) return;
    agent._agentSleepTargeting = false;
    agent._agentSleepUsed = true;
    clearHighlights();
    gameState.selectedUnit = null;
    // 绿色小箭矢(沿用吹箭哥布林的特效)
    if (typeof showBulletFx === "function") showBulletFx(agent.row, agent.col, target.row, target.col, "spike", agent, target);
    target._asleep = true;
    showCritText(target.row, target.col, "麻醉");
    renderSleepZzz(target);
    const el = gameState.board[target.row] && gameState.board[target.row][target.col] ? gameState.board[target.row][target.col].querySelector(".unit") : null;
    if (el) el.classList.add("asleep");
    if (typeof syncOnlineNow === "function") syncOnlineNow();
}

// ===== 暗夜女巫:召唤蝙蝠 =====
function nightBatFree(r, c) {
    if (!isValidPosition(r, c)) return false;
    if (isBlueBase(r, c) || isRedBase(r, c)) return false;
    if (gameState.units.some(u => u.row === r && u.col === c && !u._removing)) return false;
    return true;
}
function findBatSpot(r0, c0, used) {
    const ok = (r, c) => nightBatFree(r, c) && !used.has(r + "," + c);
    if (ok(r0, c0)) return { row: r0, col: c0 };
    for (let rad = 1; rad <= 4; rad++) {
        let best = null, bd = Infinity;
        for (let dr = -rad; dr <= rad; dr++) {
            for (let dc = -rad; dc <= rad; dc++) {
                if (Math.max(Math.abs(dr), Math.abs(dc)) !== rad) continue;
                const r = r0 + dr, c = c0 + dc;
                if (!ok(r, c)) continue;
                const d = Math.abs(r - r0) + Math.abs(c - c0);
                if (d < bd) { bd = d; best = { row: r, col: c }; }
            }
        }
        if (best) return best;
    }
    return null;
}
function summonNightBats(witch, offsets) {
    if (!witch || witch._removing) return;
    const used = new Set();
    offsets.forEach(off => {
        const spot = findBatSpot(witch.row + off[0], witch.col + off[1], used);
        if (!spot) return;
        used.add(spot.row + "," + spot.col);
        const bat = {
            id: "bat_" + Date.now() + "_" + Math.random().toString(36).slice(2, 6),
            cardId: "night_bat",
            name: "蝙蝠",
            artwork: "night_bat",
            team: witch.team,
            row: spot.row, col: spot.col,
            attack: 1, maxHp: 1, currentHp: 1,
            moveRange: 7, attackRange: 1,
            meleeAttack: 1, meleeRange: 1, meleeDiagonal: true,
            flying: true, armor: 0, armorPen: 0,
            nightBat: true,
            summonerId: witch.id
        };
        gameState.units.push(bat);
        renderUnit(bat);
    });
    if (typeof syncOnlineNow === "function") syncOnlineNow();
}
// 己方回合结束:左右各1只蝙蝠
function nightWitchTurnEnd(team) {
    gameState.units.slice().forEach(u => {
        if (u.nightWitch && u.team === team && !u._removing && u.currentHp > 0) {
            summonNightBats(u, [[0, -1], [0, 1]]);
        }
    });
}

// ===== 星际军阀 =====
// 取军阀所属阵营的卡组:联机取本机队伍,人机红方玩家/蓝方AI,其他模式红方玩家
function warlordDeckFor(team) {
    if (!team) return null;
    if (gameState.onlineMode) {
        if (typeof onlineTeam === "undefined" || !onlineTeam) return null;
        return team === onlineTeam ? (gameState.battleDeck || null) : null;
    }
    if (team === "red") return gameState.battleDeck || null;
    if (team === "blue") return gameState.aiDeck || null;
    return null;
};

function applyWarlordBuff(warlord) {
    const team = warlord.team;
    const friends = () => gameState.units.filter(u => u && u.team === team && !u.ghost && !u._removing && u.currentHp > 0 && !u._gbHero);
    // 1.5 秒红色呼吸特效(先不加成)
    friends().forEach(u => {
        const el = gameState.board[u.row] && gameState.board[u.row][u.col] ? gameState.board[u.row][u.col].querySelector(".unit") : null;
        if (el) el.classList.add("warlord-buff-glow");
    });
    if (typeof syncOnlineNow === "function") syncOnlineNow();
    setTimeout(() => {
        // 金铲铲:战吼按军阀星级放大 —— 一星 +3/+3,二星 +4/+4,三星 +6/+6(普通模式仍是 +1/+1)
        const add = (gameState.gbMode && warlord._gbStar)
            ? (warlord._gbStar >= 3 ? 6 : (warlord._gbStar === 2 ? 4 : 3))
            : 1;
        const buffDeck = (deck) => {
            (deck || []).forEach(c => {
                if (!c || c.spell) return;
                c.attack = (c.attack || 0) + add;
                c.hp = (c.hp || 0) + add;
            });
        };
        friends().forEach(u => {
            const el = gameState.board[u.row] && gameState.board[u.row][u.col] ? gameState.board[u.row][u.col].querySelector(".unit") : null;
            if (el) el.classList.remove("warlord-buff-glow");
            u.attack = (u.attack || 0) + add;
            if (typeof u.meleeAttack === "number" && u.meleeAttack > 0) u.meleeAttack += add;
            u.maxHp = (u.maxHp || 1) + add;
            u.currentHp = (u.currentHp || 1) + add;
            // 记录来自战吼的加成,金铲铲里拖回上阵台再放上来要带上(不会二次叠加)
            u._bcAtk = (u._bcAtk || 0) + add;
            u._bcHp = (u._bcHp || 0) + add;
            try { if (typeof gbNoteBattlecry === 'function') gbNoteBattlecry(u); } catch (e) {}
            updateUnitHp(u);
            showWarlordBuffText(u, add);
        });
        // 只强化军阀自己这一方的牌:绝不碰对方卡组
        const ownDeck = warlordDeckFor(team);
        if (ownDeck && !gameState.gbMode) buffDeck(ownDeck);
        if (typeof updateDeployModalCards === "function" && gameState.deployMode) updateDeployModalCards();
        if (typeof syncOnlineNow === "function") syncOnlineNow();
    }, 1500);
}

// 友军头顶 +N +N(0.7 秒淡出)
function showWarlordBuffText(u, add) {
    const board = document.getElementById("gameBoard");
    if (!board || !u) return;
    const n = (typeof add === 'number' && add > 0) ? add : 1;
    const el = document.createElement("div");
    el.className = "warlord-buff-text";
    el.textContent = "+" + n + " +" + n;
    el.style.left = (u.col * cellW + cellW / 2) + "px";
    el.style.top = (u.row * cellH + cellH / 2 - 6) + "px";
    board.appendChild(el);
    setTimeout(() => el.remove(), 750);
}

// ===== 加速部队特勤组 =====
// 通用「就近找空格」:目标格被占/越界时,在附近找可用格
// 金铲铲棋盘只有 15×15(BOARD_ROWS 仍是 28),所以除了 isValidPosition 还要确认格子在 DOM 里
// team 给了就限制在该方半场,避免亲卫队被挤到对面
function nearbyFreeSpot(r0, c0, used, team, maxRad) {
    const ROWS = (gameState.board && gameState.board.length) || BOARD_ROWS;
    const half = Math.floor(ROWS / 2);
    const inHalf = (r) => {
        if (!team) return true;
        if (gameState.gbMode) return team === 'blue' ? (r < half) : (r >= half);
        return team === 'blue' ? (r < Math.floor(BOARD_ROWS / 2)) : (r >= Math.floor(BOARD_ROWS / 2));
    };
    const ok = (r, c) => {
        if (!isValidPosition(r, c)) return false;
        const cell = gameState.board[r] && gameState.board[r][c];
        if (!cell) return false;
        if (isBlueBase(r, c) || isRedBase(r, c)) return false;
        if (gameState.units.some(u => u.row === r && u.col === c && !u._removing)) return false;
        if (used && used.has(r + ',' + c)) return false;
        if (!inHalf(r)) return false;
        return true;
    };
    if (ok(r0, c0)) return { row: r0, col: c0 };
    const radMax = maxRad || (gameState.gbMode ? 6 : 4);
    for (let rad = 1; rad <= radMax; rad++) {
        let best = null, bd = Infinity;
        for (let dr = -rad; dr <= rad; dr++) {
            for (let dc = -rad; dc <= rad; dc++) {
                if (Math.max(Math.abs(dr), Math.abs(dc)) !== rad) continue;
                const r = r0 + dr, c = c0 + dc;
                if (!ok(r, c)) continue;
                const d = Math.abs(r - r0) + Math.abs(c - c0);
                if (d < bd) { bd = d; best = { row: r, col: c }; }
            }
        }
        if (best) return best;
    }
    return null;
}

function specFree(r, c, used, team) {
    if (!isValidPosition(r, c)) return false;
    if (!(gameState.board[r] && gameState.board[r][c])) return false;   // 金铲铲棋盘 15×15,常量仍是 28
    if (isBlueBase(r, c) || isRedBase(r, c)) return false;
    if (gameState.units.some(u => u.row === r && u.col === c && !u._removing)) return false;
    if (used.has(r + "," + c)) return false;
    return true;
}
function specFindSpot(r0, c0, used, team) {
    return nearbyFreeSpot(r0, c0, used, team || null, 4);
}
function spawnSpecSquad(row, col, team) {
    const sid = "spec_" + Date.now() + "_" + Math.random().toString(36).slice(2, 5);
    if (!gameState.specSquads) gameState.specSquads = {};
    gameState.specSquads[sid] = { soldiers: [], tankId: null, team: team };
    const used = new Set();
    const corners = [[0, 0], [0, 2], [2, 0], [2, 2]];
    corners.forEach((off, idx) => {
        const spot = specFindSpot(row + off[0], col + off[1], used, team);
        if (!spot) return;
        used.add(spot.row + "," + spot.col);
        const soldier = {
            id: "spec_soldier_" + sid + "_" + idx,
            cardId: "spec_squad",
            name: "加速部队兵",
            artwork: "spec_squad",
            team: team, row: spot.row, col: spot.col,
            attack: 4, maxHp: 6, currentHp: 6, armor: 1, armorPen: 2,
            moveRange: 4, attackRange: 7, critChance: 0.33,
            specSoldier: true, squadId: sid, _specFirstCrit: true
        };
        gameState.units.push(soldier);
        renderUnit(soldier);
        gameState.specSquads[sid].soldiers.push(soldier.id);
    });
    const tankSpot = specFindSpot(row + 1, col + 1, used, team);
    if (tankSpot) {
        const tank = {
            id: "spec_tank_" + sid,
            cardId: "support_tank",
            name: "支援战车",
            artwork: "support_tank",
            team: team, row: tankSpot.row, col: tankSpot.col,
            attack: 3, maxHp: 999, currentHp: 999, armor: 0, armorPen: 1,
            moveRange: 5, attackRange: 5,
            supportTank: true, squadId: sid, _tankAttacks: 0, invulnerable: true
        };
        gameState.units.push(tank);
        renderUnit(tank);
        gameState.specSquads[sid].tankId = tank.id;
    }
    if (typeof syncOnlineNow === "function") syncOnlineNow();
}
function specCheckTank(squadId) {
    const sq = gameState.specSquads && gameState.specSquads[squadId];
    if (!sq) return;
    const alive = gameState.units.some(u => u.squadId === squadId && u.specSoldier && !u._removing && u.currentHp > 0);
    if (alive) return;
    const tank = gameState.units.find(u => u.id === sq.tankId);
    if (tank) {
        tank._tankScrapped = true;
        tank.supportTank = false;
        showCritText(tank.row, tank.col, "报废");
        removeUnit(tank);
    }
    delete gameState.specSquads[squadId];
}

// ===== 铁索连环 =====
function chainGroupOf(unit) {
    if (!unit || !unit._chainGid) return [unit];
    const ids = (gameState.chainGroups && gameState.chainGroups[unit._chainGid]) || [];
    return ids.map(id => gameState.units.find(u => u.id === id)).filter(Boolean);
}
function castChainBond(a, b) {
    if (!a || !b) return;
    if (!gameState.chainGroups) gameState.chainGroups = {};
    let gid = a._chainGid || b._chainGid;
    if (!gid) {
        gid = "chain_" + Date.now() + "_" + Math.random().toString(36).slice(2, 5);
        gameState.chainGroups[gid] = [];
    } else {
        const other = (a._chainGid && b._chainGid && a._chainGid !== b._chainGid) ? b._chainGid : null;
        if (other && gameState.chainGroups[other]) {
            gameState.chainGroups[other].forEach(id => {
                if (!gameState.chainGroups[gid].includes(id)) gameState.chainGroups[gid].push(id);
                const u = gameState.units.find(x => x.id === id);
                if (u) u._chainGid = gid;
            });
            delete gameState.chainGroups[other];
        }
    }
    [a, b].forEach(u => {
        if (!u) return;
        if (!gameState.chainGroups[gid].includes(u.id)) gameState.chainGroups[gid].push(u.id);
        u._chainGid = gid;
        u._chainTurns = 2;
        renderChainVisual(u);
    });
    chainGroupOf(a).forEach(u => { u._chainTurns = 2; renderChainVisual(u); });
    showCritText(a.row, a.col, "铁索");
    if (typeof syncOnlineNow === "function") syncOnlineNow();
}
function renderChainVisual(unit) {
    if (!unit) return;
    const cell = gameState.board[unit.row] && gameState.board[unit.row][unit.col];
    if (!cell) return;
    cell.querySelectorAll(".chain-bond").forEach(el => el.remove());
    if (!unit._chainGid) return;
    const host = cell.querySelector(".unit") || cell;
    const wrap = document.createElement("div");
    wrap.className = "chain-bond";
    for (let i = 0; i < 2; i++) {
        const bar = document.createElement("i");
        bar.style.transform = "translate(-50%, -50%) rotate(" + (i === 0 ? 34 : -34) + "deg)";
        wrap.appendChild(bar);
    }
    host.appendChild(wrap);
}
function clearChainBond(unit) {
    if (!unit) return;
    const gid = unit._chainGid;
    const cell = gameState.board[unit.row] && gameState.board[unit.row][unit.col];
    if (cell) cell.querySelectorAll(".chain-bond").forEach(el => el.remove());
    unit._chainGid = null;
    unit._chainTurns = 0;
    if (gid && gameState.chainGroups && gameState.chainGroups[gid]) {
        gameState.chainGroups[gid] = gameState.chainGroups[gid].filter(id => {
            const u = gameState.units.find(x => x.id === id);
            return u && u._chainGid === gid;
        });
        if (gameState.chainGroups[gid].length <= 1) {
            gameState.chainGroups[gid].forEach(id => {
                const u = gameState.units.find(x => x.id === id);
                if (u) { u._chainGid = null; u._chainTurns = 0; const c = gameState.board[u.row] && gameState.board[u.row][u.col]; if (c) c.querySelectorAll(".chain-bond").forEach(el => el.remove()); }
            });
            delete gameState.chainGroups[gid];
        }
    }
}
function chainEcho(target, dmg, attacker) {
    if (!target || !target._chainGid || !dmg || dmg <= 0) return;
    const group = chainGroupOf(target).filter(u => u.id !== target.id && !u._removing && u.currentHp > 0);
    group.forEach(u => {
        if (tryUnitDodge(u)) return;
        u.currentHp -= dmg;
        updateUnitHp(u);
        showCritText(u.row, u.col, "连环");
        if (attacker) {
            if (attacker.wither) applyWitherEffect(u, attacker);
            if (attacker.blowdart) {
                u.poisonTurns = 3;
                u.poisonHits = (u.poisonHits || 0) + 1;
                u.poisonLevel = Math.max(u.poisonLevel || 0, u.poisonHits >= 5 ? 3 : (u.poisonHits >= 3 ? 2 : 1));
                updatePoisonVisual(u);
            }
            if (attacker.fireAttack) { u.burnTurns = 3; u.burnDamage = attacker.burnDamage || 2; updateBurnVisual(u); }
            if (attacker.freeze && !isImmuneToFreeze(u)) { u.frozen = true; freezeWithGbTimer(u, freezeMsByAttacker(attacker)); updateFrozenVisual(u); notifyWinterSquash(u); }
        }
        if (u.currentHp <= 0) removeUnit(u);
    });
}
function tickChainBonds() {
    gameState.units.slice().forEach(u => {
        if (!u._chainGid) return;
        u._chainTurns = (u._chainTurns || 0) - 1;
        if (u._chainTurns <= 0) clearChainBond(u);
    });
}

// ===== 精英哥布林:2×2 小队 + 旗帜复活 =====
function goblinCellFree(r, c, team) {
    if (!isValidPosition(r, c)) return false;
    if (!(gameState.board[r] && gameState.board[r][c])) return false;
    if (isBlueBase(r, c) || isRedBase(r, c)) return false;
    if (gameState.units.some(u => u.row === r && u.col === c && !u._removing)) return false;
    if ((gameState.flags || []).some(f => f.row === r && f.col === c)) return false;
    return true;
}
// 目标格被占/越界时,就近找空格(半场限制与占用判定交给 nearbyFreeSpot)
function goblinFindSpot(r0, c0, used, team) {
    const spot = nearbyFreeSpot(r0, c0, used, team || null, 5);
    if (!spot) return null;
    if ((gameState.flags || []).some(f => f.row === spot.row && f.col === spot.col)) return null;
    return spot;
}
// 生成小队:部署格=左上角;右侧/下方越界或占用则就近放
function spawnGoblinSquad(row, col, team, squadId) {
    const id = squadId || ("goblin_" + Date.now() + "_" + Math.random().toString(36).slice(2, 6));
    if (!gameState.goblinSquads) gameState.goblinSquads = {};
    if (!gameState.goblinSquads[id]) gameState.goblinSquads[id] = { id: id, team: team, revived: false };
    // 蓝方朝自己大本营(向上)铺开,红方向下;贴边时反向铺,绝不越过分界线
    const ROWS = (gameState.board && gameState.board.length) || BOARD_ROWS;
    const COLS = (gameState.board && gameState.board[0] && gameState.board[0].length) || BOARD_COLS;
    const half = Math.floor(ROWS / 2);
    const redMin = half, blueMax = half - 1;
    let useUp = team === 'blue';
    if (useUp && row < 1) useUp = false;
    if (!useUp && row > ROWS - 2) useUp = true;
    const offsets = useUp
        ? [[0, 0], [0, 1], [-1, 0], [-1, 1]]
        : [[0, 0], [0, 1], [1, 0], [1, 1]];
    let ar;
    if (team === 'blue') {
        ar = useUp ? Math.max(1, Math.min(row, blueMax)) : Math.max(0, Math.min(row, blueMax - 1));
    } else {
        ar = useUp ? Math.max(redMin + 1, Math.min(row, ROWS - 1)) : Math.max(redMin, Math.min(row, ROWS - 2));
    }
    const ac = Math.max(0, Math.min(col, COLS - 2));
    const used = new Set();
    offsets.forEach((off, idx) => {
        const spot = goblinFindSpot(ar + off[0], ac + off[1], used, team);
        if (!spot) return;
        used.add(spot.row + "," + spot.col);
        const g = {
            id: "gob_" + id + "_" + idx + "_" + Math.random().toString(36).slice(2, 5),
            cardId: "elite_goblin",
            name: "精英哥布林",
            artwork: "elite_goblin",
            team: team,
            row: spot.row, col: spot.col,
            attack: 2, maxHp: 2, currentHp: 2,
            moveRange: 7, attackRange: 2,
            armor: 0, armorPen: 0,
            goblinSquadMember: true,
            squadId: id
        };
        gameState.units.push(g);
        renderUnit(g);
    });
    if (typeof syncOnlineNow === "function") syncOnlineNow();
}
// 最后一只哥布林死亡:原地插旗
function createGoblinFlag(row, col, team, squadId) {
    if (!gameState.flags) gameState.flags = [];
    if (gameState.flags.some(f => f.row === row && f.col === col)) return;
    gameState.flags.push({ row: row, col: col, team: team, squadId: squadId, turnsLeft: 1 });
    renderGoblinFlags();
    if (typeof showCritText === "function") showCritText(row, col, "旗帜");
}
function renderGoblinFlags() {
    document.querySelectorAll(".goblin-flag").forEach(el => el.remove());
    (gameState.flags || []).forEach(f => {
        const cell = gameState.board[f.row] && gameState.board[f.row][f.col];
        if (!cell) return;
        const el = document.createElement("div");
        el.className = "goblin-flag art-elite_goblin_flag";
        cell.appendChild(el);
    });
}
// 回合结束:旗帜到期 → 以旗帜为左上角复活四只
function processGoblinFlags(prevTurn) {
    if (!gameState.flags || !gameState.flags.length) return;
    const expire = gameState.flags.filter(f => f.team === prevTurn);
    if (!expire.length) return;
    expire.forEach(f => {
        const squad = gameState.goblinSquads ? gameState.goblinSquads[f.squadId] : null;
        const alive = gameState.units.some(u => u.squadId === f.squadId && !u._removing && u.currentHp > 0);
        // 先移除旗帜,腾出左上角格子
        gameState.flags = gameState.flags.filter(x => x !== f);
        renderGoblinFlags();
        if (squad && !squad.revived && !alive) {
            squad.revived = true;
            spawnGoblinSquad(f.row, f.col, f.team, f.squadId);
        }
    });
    renderGoblinFlags();
}

// ===== 觉醒女巫 =====
const SKELETON_TOKEN_CARD = { id: 'skeleton_token', name: '骷髅', attack: 1, hp: 1, moveRange: 9, attackRange: 1, artwork: 'skeleton' };

function witchSummonSkeletons(witch) {
    if (!witch || witch._removing || witch.currentHp <= 0) return;
    const dirs = [[-1, 0], [1, 0], [0, -1], [0, 1]];
    const isFree = (r, c) => isValidPosition(r, c)
        && !isBlueBase(r, c) && !isRedBase(r, c)
        && !(r === witch.row && c === witch.col)
        && !gameState.units.some(u => u.row === r && u.col === c && !u._removing);
    const used = new Set();
    // 目标格被占:在周围逐圈找最近的空格,仍要召唤(而不是跳过)
    const pickSpot = (r0, c0) => {
        if (isFree(r0, c0) && !used.has(r0 + "," + c0)) return [r0, c0];
        for (let rad = 1; rad <= 4; rad++) {
            let best = null, bd = Infinity;
            for (let dr = -rad; dr <= rad; dr++) {
                for (let dc = -rad; dc <= rad; dc++) {
                    if (Math.max(Math.abs(dr), Math.abs(dc)) !== rad) continue;
                    const r = r0 + dr, c = c0 + dc;
                    if (!isFree(r, c) || used.has(r + "," + c)) continue;
                    const d = Math.abs(r - r0) + Math.abs(c - c0);
                    if (d < bd) { bd = d; best = [r, c]; }
                }
            }
            if (best) return best;
        }
        return null;
    };
    let count = 0;
    dirs.forEach(([dr, dc], idx) => {
        const spot = pickSpot(witch.row + dr, witch.col + dc);
        if (!spot) return;
        const r = spot[0], c = spot[1];
        used.add(r + "," + c);
        if (!isFree(r, c)) return;
        const sk = createUnitFromCard(SKELETON_TOKEN_CARD, witch.team, r, c);
        sk.id = "skel_" + witch.id + "_" + Date.now() + "_" + idx;
        sk.skeleton = true;
        sk.summonerId = witch.id;
        gameState.units.push(sk);
        renderUnit(sk);
        count++;
    });
    if (count > 0) {
        if (typeof showSkillFlashFx === "function") showSkillFlashFx(witch.row, witch.col, "#a55bff", 30);
        if (typeof syncOnlineNow === "function") syncOnlineNow();
    }
}

// ===== 飓风法术 =====
function showHurricaneFx(row, col) {
    const board = document.getElementById('gameBoard');
    if (!board) return;
    const wrap = document.createElement('div');
    wrap.className = 'hurricane-fx';
    wrap.style.left = ((col - 3) * cellW) + 'px';
    wrap.style.top = ((row - 3) * cellH) + 'px';
    wrap.style.width = (7 * cellW) + 'px';
    wrap.style.height = (7 * cellH) + 'px';
    for (let i = 0; i < 4; i++) {
        const ring = document.createElement('div');
        ring.className = 'hurricane-ring';
        ring.style.animationDelay = (i * 0.18) + 's';
        wrap.appendChild(ring);
    }
    board.appendChild(wrap);
    setTimeout(() => wrap.remove(), 1700);
}

function castHurricane(card, row, col) {
    sendSkillFx('hurricane', null, row, col);
    showHurricaneFx(row, col);
    const enemies = gameState.units.filter(u => {
        if (u.team === gameState.currentTurn || u.ghost || u._removing) return false;
        return Math.max(Math.abs(u.row - row), Math.abs(u.col - col)) <= 3;
    });
    // 范围伤害 1 点(可对空)
    enemies.slice().forEach(u => {
        u.currentHp -= 1;
        updateUnitHp(u);
        if (u.currentHp <= 0) removeUnit(u);
    });
    // 吸引:冰冻可被吸,霸体/树缠免疫
    const movable = enemies.filter(u => !u._removing && u.currentHp > 0 && !isImmuneToKnockback(u) && !u.treeBound);
    const occupied = new Set();
    gameState.units.forEach(u => {
        if (u._removing) return;
        if (movable.includes(u)) return;
        occupied.add(u.row + ',' + u.col);
    });
    movable.sort((a, b) => {
        const da = Math.max(Math.abs(a.row - row), Math.abs(a.col - col));
        const db = Math.max(Math.abs(b.row - row), Math.abs(b.col - col));
        return da - db;
    });
    movable.forEach(u => {
        let r = u.row, c = u.col, guard = 0;
        while ((r !== row || c !== col) && guard++ < 12) {
            const dr = Math.sign(row - r), dc = Math.sign(col - c);
            const cands = [];
            if (dr && dc) cands.push([r + dr, c + dc]);
            if (dr) cands.push([r + dr, c]);
            if (dc) cands.push([r, c + dc]);
            let moved = false;
            for (const [nr, nc] of cands) {
                if (!isValidPosition(nr, nc)) continue;
                if (isBlueBase(nr, nc) || isRedBase(nr, nc)) continue;
                if (occupied.has(nr + ',' + nc)) continue;
                r = nr; c = nc; moved = true;
                break;
            }
            if (!moved) break;
        }
        if (r !== u.row || c !== u.col) {
            occupied.add(r + ',' + c);
            animateUnitPush(u, { row: r, col: c }, 0, 1500);
        } else {
            occupied.add(r + ',' + c);
        }
    });
    clearHighlights();
    gameState.selectedUnit = null;
    setTimeout(() => { if (typeof syncOnlineNow === 'function') syncOnlineNow(); }, 1600);
}

// ===== 风暴龙王 =====
function healUnit(unit, amount, maxExtra, showText) {
    if (!unit || unit._removing || unit.currentHp <= 0) return 0;
    let amt = amount;
    if ((unit._healReduceTurns || 0) > 0) amt = Math.floor(amount * 0.5);
    const cap = (unit.maxHp || 1) + (maxExtra || 0);
    const before = unit.currentHp;
    unit.currentHp = Math.min(cap, unit.currentHp + amt);
    const healed = unit.currentHp - before;
    if (healed > 0) {
        updateUnitHp(unit);
        if (showText) showCritText(unit.row, unit.col, '回复');
    }
    return healed;
}

function openStormDragonModal(u) {
    gameState._stormSelected = u;
    const b1 = document.getElementById('stormSkill1Btn');
    const b2 = document.getElementById('stormSkill2Btn');
    if (b1) b1.disabled = !!u._stormS1Used;
    if (b2) {
        b2.disabled = !!u._stormS2Used || (u._stormS2Cd || 0) > 0;
        b2.textContent = (u._stormS2Cd || 0) > 0 ? '风暴吐息（冷却中）' : '风暴吐息';
    }
    const m = document.getElementById('stormDragonModal');
    if (m) m.classList.remove('hidden');
}
function closeStormDragonModalFunc() {
    const m = document.getElementById('stormDragonModal');
    if (m) m.classList.add('hidden');
    gameState._stormSelected = null;
}

function showStormCracks(row, col) {
    const board = document.getElementById('gameBoard');
    if (!board) return;
    const w = 5 * cellW, h = 5 * cellH;
    const wrap = document.createElement('div');
    wrap.className = 'storm-crack-wrap';
    wrap.style.left = ((col - 2) * cellW) + 'px';
    wrap.style.top = ((row - 2) * cellH) + 'px';
    wrap.style.width = w + 'px';
    wrap.style.height = h + 'px';
    const cx = w / 2, cy = h / 2;
    const svgNS = 'http://www.w3.org/2000/svg';
    const svg = document.createElementNS(svgNS, 'svg');
    svg.setAttribute('class', 'storm-crack-svg');
    svg.setAttribute('width', w);
    svg.setAttribute('height', h);
    svg.setAttribute('viewBox', '0 0 ' + w + ' ' + h);
    const rand = (a, b) => a + Math.random() * (b - a);
    for (let i = 0; i < 9; i++) {
        const ang = (i * 40 + rand(-7, 7)) * Math.PI / 180;
        const len = rand(cellW * 1.6, cellW * 2.6);
        let d = 'M' + cx.toFixed(1) + ',' + cy.toFixed(1);
        const segs = 4;
        for (let s2 = 1; s2 <= segs; s2++) {
            const px = cx + Math.cos(ang) * len * (s2 / segs);
            const py = cy + Math.sin(ang) * len * (s2 / segs);
            const perp = ang + Math.PI / 2;
            const jitter = rand(-4.5, 4.5);
            const x = px + Math.cos(perp) * jitter;
            const y = py + Math.sin(perp) * jitter;
            d += ' L' + x.toFixed(1) + ',' + y.toFixed(1);
        }
        const path = document.createElementNS(svgNS, 'path');
        path.setAttribute('d', d);
        path.setAttribute('class', 'storm-crack-path');
        path.dataset.i = i;
        svg.appendChild(path);
        // 分叉:从裂缝中段再裂出一小段
        const midX = cx + Math.cos(ang) * len * 0.55;
        const midY = cy + Math.sin(ang) * len * 0.55;
        const bang = ang + (Math.random() > 0.5 ? rand(0.35, 0.7) : rand(-0.7, -0.35));
        const blen = len * rand(0.25, 0.45);
        const bd = 'M' + midX.toFixed(1) + ',' + midY.toFixed(1) + ' L' + (midX + Math.cos(bang) * blen).toFixed(1) + ',' + (midY + Math.sin(bang) * blen).toFixed(1);
        const bp = document.createElementNS(svgNS, 'path');
        bp.setAttribute('d', bd);
        bp.setAttribute('class', 'storm-crack-path storm-crack-branch');
        bp.dataset.i = i;
        svg.appendChild(bp);
    }
    wrap.appendChild(svg);
    board.appendChild(wrap);
    // 从龙王处一节一节向外延伸:按虚线偏移逐段画出
    [...svg.querySelectorAll('path')].forEach(p => {
        const idx = parseInt(p.dataset.i || '0', 10);
        const isBranch = p.classList.contains('storm-crack-branch');
        let len = 0;
        try { len = p.getTotalLength(); } catch (e) { len = 80; }
        p.style.strokeDasharray = len;
        p.style.strokeDashoffset = len;
        p.style.setProperty('--len', len);
        const delay = idx * 0.018 + (isBranch ? 0.09 : 0);
        p.style.animation = 'stormCrackDraw ' + (isBranch ? 0.1 : 0.18) + 's linear ' + delay + 's forwards';
    });
    setTimeout(() => wrap.remove(), 2100);
}

function stormClaw(u) {
    closeStormDragonModalFunc();
    if (!u || u._stormS1Used) return;
    u._stormS1Used = true;
    sendSkillFx('stormClaw', u);
    showStormCracks(u.row, u.col);
    gameState.units.slice().forEach(e => {
        if (e.team === u.team || e.ghost || e._removing) return;
        if (Math.max(Math.abs(e.row - u.row), Math.abs(e.col - u.col)) <= 2) {
            let dmg = 3;
            if (e._shieldHp > 0) {
                const absorbed = Math.min(e._shieldHp, dmg);
                e._shieldHp -= absorbed;
                dmg -= absorbed;
                if (e._shieldHp <= 0) { const el = gameState.board[e.row][e.col].querySelector('.unit'); if (el) el.classList.remove('guard-shield'); }
            }
            e.currentHp -= dmg;
            updateUnitHp(e);
            if (e.currentHp <= 0) removeUnit(e);
        }
    });
    clearHighlights();
    gameState.selectedUnit = null;
    if (typeof syncOnlineNow === 'function') syncOnlineNow();
}

function showStormDomain(domain) {
    const board = document.getElementById('gameBoard');
    if (!board) return;
    const wrap = document.createElement('div');
    wrap.className = 'storm-domain';
    wrap.dataset.domainId = domain.id;
    wrap.style.left = ((domain.col - 2) * cellW) + 'px';
    wrap.style.top = ((domain.row - 2) * cellH) + 'px';
    wrap.style.width = (5 * cellW) + 'px';
    wrap.style.height = (5 * cellH) + 'px';
    for (let i = 0; i < 12; i++) {
        const b = document.createElement('div');
        b.className = 'storm-bolt';
        b.style.left = (Math.random() * 92) + '%';
        b.style.top = (Math.random() * 70) + '%';
        b.style.height = (30 + Math.random() * 70) + 'px';
        b.style.animationDelay = (Math.random() * 0.6) + 's';
        b.style.animationDuration = (0.5 + Math.random() * 0.6) + 's';
        wrap.appendChild(b);
    }
    board.appendChild(wrap);
}
function renderStormDomains() {
    document.querySelectorAll('.storm-domain').forEach(el => el.remove());
    (gameState.stormDomains || []).forEach(d => showStormDomain(d));
}
function removeStormDomainFx(domain) {
    document.querySelectorAll('.storm-domain').forEach(el => {
        if (el.dataset.domainId === domain.id) el.remove();
    });
}
function stormDomainDamage(domain, dmg) {
    gameState.units.slice().forEach(e => {
        if (e.team === domain.team || e.ghost || e._removing) return;
        if (Math.max(Math.abs(e.row - domain.row), Math.abs(e.col - domain.col)) <= 2) {
            e.currentHp -= dmg;
            updateUnitHp(e);
            if (typeof showLightningStrike === 'function') showLightningStrike(e);
            if (e.currentHp <= 0) removeUnit(e);
        }
    });
}
function stormBreath(u) {
    closeStormDragonModalFunc();
    if (!u || u._stormS2Used || (u._stormS2Cd || 0) > 0) return;
    u._stormS2Used = true;
    u._stormS2Cd = 2;
    sendSkillFx('stormBreath', u);
    const domain = { id: 'storm_' + u.id + '_' + Date.now(), row: u.row, col: u.col, team: u.team, ownerId: u.id };
    if (!gameState.stormDomains) gameState.stormDomains = [];
    gameState.stormDomains.push(domain);
    showStormDomain(domain);
    for (let wave = 0; wave < 3; wave++) {
        setTimeout(() => {
            if (domain.removed) return;
            stormDomainDamage(domain, 2);
        }, wave * 300);
    }
    clearHighlights();
    gameState.selectedUnit = null;
    if (typeof syncOnlineNow === 'function') syncOnlineNow();
}

function stormDragonDeath(unit) {
    const shield = Math.round((unit.maxHp || 30) * 0.25);
    const allies = [];
    gameState.units.forEach(u => {
        if (u.team !== unit.team || u._removing) return;
        u._shieldHp = (u._shieldHp || 0) + shield;
        u.stormPower = true;
        const el = gameState.board[u.row] && gameState.board[u.row][u.col] ? gameState.board[u.row][u.col].querySelector('.unit') : null;
        if (el) el.classList.add('guard-shield');
        showCritText(u.row, u.col, '+' + shield + '盾');
        allies.push(u);
    });
    // 雷电包裹 + 落雷特效(依次落下,更有冲击力)
    allies.forEach((u, i) => setTimeout(() => showStormPowerFx(u), i * 90));
}

// 风暴龙王亡语:给友军套上雷电外壳(持续到护盾消失)
function showStormPowerFx(u) {
    if (!u || u._removing) return;
    const cell = gameState.board[u.row] && gameState.board[u.row][u.col];
    if (!cell) return;
    const el = cell.querySelector(".unit");
    if (el) applyStormAura(el);
}
// 给单位图标挂上雷电外壳(可重复调用,不会叠加)
function applyStormAura(el) {
    if (!el) return;
    el.classList.add("storm-powered");
    if (el.querySelector(".storm-buff-aura")) return;
    const aura = document.createElement("div");
    aura.className = "storm-buff-aura";
    for (let i = 0; i < 3; i++) {
        const arc = document.createElement("div");
        arc.className = "storm-arc arc-" + i;
        aura.appendChild(arc);
    }
    el.appendChild(aura);
}
// 护盾消失后移除特效
function clearStormPower(u) {
    if (!u) return;
    u.stormPower = false;
    const el = document.querySelector('.unit[data-unit-id="' + u.id + '"]');
    if (el) {
        el.classList.remove("storm-powered");
        const aura = el.querySelector(".storm-buff-aura");
        if (aura) aura.remove();
    }
}


(function wireStormDragonModal() {
    const m = document.getElementById('stormDragonModal');
    if (!m) return;
    const g = id => document.getElementById(id);
    const sel = () => gameState._stormSelected;
    if (g('stormSkill1Btn')) g('stormSkill1Btn').addEventListener('click', () => { const u = sel(); if (u) stormClaw(u); });
    if (g('stormSkill2Btn')) g('stormSkill2Btn').addEventListener('click', () => { const u = sel(); if (u) stormBreath(u); });
    if (g('closeStormDragonModal')) g('closeStormDragonModal').addEventListener('click', closeStormDragonModalFunc);
    m.addEventListener('click', (e) => { if (e.target === m) closeStormDragonModalFunc(); });
})();

// ===== 约瑟夫 / 摄像机 / 镜像世界 =====
const CAMERA_TOKEN_CARD = { id: 'camera_token', name: '摄像机', attack: 0, hp: 1, moveRange: 0, attackRange: 0, artwork: 'camera', camera: true };

function spawnJosephCamera(j) {
    if (!j || j._removing) return;
    const count = gameState.units.filter(u => u.camera && u.cameraOwnerTeam === j.team && !u._removing).length;
    if (count >= 4) return;
    if (!j._cameraSpawned) j._cameraSpawned = 0;
    const dir = j.team === 'red' ? -1 : 1;
    const targetRow = j.row + dir * 3;
    let best = null, bestD = Infinity;
    for (let r = 0; r < BOARD_ROWS; r++) {
        for (let c = 0; c < BOARD_COLS; c++) {
            if (isBlueBase(r, c) || isRedBase(r, c)) continue;
            if (gameState.units.some(u => u.row === r && u.col === c && !u._removing)) continue;
            const d = Math.abs(r - targetRow) + Math.abs(c - j.col);
            if (d < bestD) { bestD = d; best = { row: r, col: c }; }
        }
    }
    if (!best) return;
    const cam = createUnitFromCard(CAMERA_TOKEN_CARD, j.team, best.row, best.col);
    cam.id = 'cam_' + j.id + '_' + Date.now() + '_' + (j._cameraSpawned++);
    cam.camera = true;
    cam.cameraOwnerTeam = j.team;
    cam.cameraOwnerId = j.id;
    cam.photo = null;
    gameState.units.push(cam);
    renderUnit(cam);
    if (typeof syncOnlineNow === 'function') syncOnlineNow();
}

function takeCameraPhoto(cam) {
    if (!cam || cam.camera === undefined) return;
    if (gameState.mirror && gameState.mirror.active) {
        showHeroDeployText(cam, '镜像中无法拍照', '#888888', 900);
        return;
    }
    if (cam.photo) {
        showHeroDeployText(cam, '已有照片', '#f1c40f', 900);
        return;
    }
    cam.photo = {
        units: JSON.parse(JSON.stringify(gameState.units)),
        redBaseHp: gameState.redBaseHp,
        blueBaseHp: gameState.blueBaseHp
    };
    const el = gameState.board[cam.row] && gameState.board[cam.row][cam.col] ? gameState.board[cam.row][cam.col].querySelector('.unit') : null;
    if (el) el.classList.add('camera-photo');
    showHeroDeployText(cam, '咔嚓!', '#f1c40f', 900);
}

function openJosephModal(j) {
    gameState._josephSelected = j;
    const hasPhoto = gameState.units.some(u => u.camera && u.cameraOwnerTeam === j.team && u.photo);
    const b = document.getElementById('josephMirrorBtn');
    if (b) {
        b.disabled = !hasPhoto;
        b.textContent = hasPhoto ? '进入镜像世界' : '进入镜像世界（无照片）';
    }
    const m = document.getElementById('josephModal');
    if (m) m.classList.remove('hidden');
}
function closeJosephModal() {
    const m = document.getElementById('josephModal');
    if (m) m.classList.add('hidden');
    gameState._josephSelected = null;
}

function enterMirrorWorld(j) {
    closeJosephModal();
    if (!j || gameState.mirror) return;
    if ((gameState.shadow && gameState.shadow.active) || (gameState.haiyueIllusion && gameState.haiyueIllusion.active)) {
        showHeroDeployText(j, '已有幻境展开中', '#888888', 1000);
        return;
    }
    const cam = gameState.units.find(u => u.camera && u.cameraOwnerTeam === j.team && u.photo);
    if (!cam) return;
    const snap = cam.photo;
    const realAll = JSON.parse(JSON.stringify(gameState.units));
    const realJoseph = realAll.find(u => u.id === j.id) || JSON.parse(JSON.stringify(j));
    const realUnits = realAll.filter(u => u.id !== j.id);
    const mirrorUnits = snap.units.map(u => Object.assign({}, u, { _mirrorClone: true }));
    gameState.mirror = {
        active: true,
        ownerId: j.id,
        team: j.team,
        cameraId: cam.id,
        realUnits: realUnits,
        realJoseph: realJoseph,
        mirrorUnits: mirrorUnits,
        savedBaseHp: { red: gameState.redBaseHp, blue: gameState.blueBaseHp },
        turnsLeft: 4,
        view: 'mirror',
        savedMoveUsed: gameState.moveUsed[j.id] || 0
    };
    gameState.units = JSON.parse(JSON.stringify(mirrorUnits));
    gameState.units.forEach(u => { if (!u.joseph) u._mirrorFrozen = true; });
    // 镜像中的约瑟夫:刷新移动状态并获得额外8格移动(仅镜像)
    let mjIn = gameState.units.find(u => u.id === j.id);
    if (!mjIn) {
        mjIn = Object.assign({}, j, { _mirrorClone: true });
        gameState.units.push(mjIn);
    }
    mjIn._baseMoveRange = mjIn._baseMoveRange || (j.moveRange || 3);
    mjIn.moveRange = mjIn._baseMoveRange + 8;
    gameState.moveUsed[mjIn.id] = 0;
    gameState.redBaseHp = snap.redBaseHp;
    gameState.blueBaseHp = snap.blueBaseHp;
    document.body.classList.add('mirror-view');
    const t = document.getElementById('mirrorToggleBtn');
    if (t) { t.classList.remove('hidden'); t.textContent = '切换到现实世界'; }
    const sb = document.getElementById('skipBtn');
    if (sb) sb.style.display = 'none';
    refreshBoard();
    updateBaseHpDisplay();
    if (typeof syncOnlineNow === 'function') syncOnlineNow();
}

function mirrorRealDamage(u) {
    const m = gameState.mirror;
    if (!m || !m.realUnits) return;
    const real = m.realUnits.find(x => x.id === u.id);
    if (!real) return;
    real.currentHp -= Math.round((u.maxHp || real.maxHp || 1) * 0.5);
    showCritText(u.row, u.col, '现实受创');
    if (real.currentHp <= 0) {
        // 现实单位已死亡:直接从现实名单移除,幻境结束后不会再出来
        real._realDead = true;
        m.realUnits = m.realUnits.filter(x => x.id !== real.id);
        if ((m.localView || m.view) === 'real') {
            gameState.units = gameState.units.filter(x => x.id !== real.id);
            const rcell = gameState.board[real.row] && gameState.board[real.row][real.col];
            const rel = rcell ? rcell.querySelector('.unit') : null;
            if (rel) rel.remove();
        }
    }
}

function refreshBoard() {
    initBoard();
    if (typeof renderSkeletonBombs === 'function') renderSkeletonBombs();
    if (typeof renderNitroZones === 'function') renderNitroZones();
    (gameState.units || []).forEach(u => renderUnit(u));
    if (typeof renderFireZones === 'function') renderFireZones();
    if (typeof renderBeeSmokes === 'function') renderBeeSmokes();
    if (typeof renderSasukeFlames === 'function') renderSasukeFlames();
}

function toggleMirrorView() {
    const m = gameState.mirror;
    if (!m || !m.active) return;
    const cur = m.localView || m.view;
    if (cur === 'mirror') {
        m.mirrorUnits = JSON.parse(JSON.stringify(gameState.units));
        m.localView = 'real';
        gameState.units = JSON.parse(JSON.stringify(m.realUnits)).filter(u => !u._realDead && u.currentHp > 0);
        gameState.redBaseHp = m.savedBaseHp.red;
        gameState.blueBaseHp = m.savedBaseHp.blue;
        document.body.classList.remove('mirror-view');
        const t = document.getElementById('mirrorToggleBtn');
        if (t) t.textContent = '切换到镜像世界';
    } else {
        m.realUnits = JSON.parse(JSON.stringify(gameState.units));
        m.localView = 'mirror';
        gameState.units = JSON.parse(JSON.stringify(m.mirrorUnits));
        document.body.classList.add('mirror-view');
        const t = document.getElementById('mirrorToggleBtn');
        if (t) t.textContent = '切换到现实世界';
    }
    // 只有房主(镜像发起方)的视图会随同步发送
    if (!gameState.onlineMode || (typeof onlineTeam !== 'undefined' && onlineTeam === m.team)) {
        m.view = m.localView;
    }
    const sb = document.getElementById('skipBtn');
    if (sb) {
        const lv = m.localView || m.view;
        if (lv === 'mirror') sb.style.display = 'none';
        else sb.style.display = (!gameState.onlineMode || gameState.currentTurn === onlineTeam) ? '' : 'none';
    }
    refreshBoard();
    updateBaseHpDisplay();
    if (!gameState.onlineMode || (typeof onlineTeam !== 'undefined' && onlineTeam === m.team)) {
        if (typeof syncOnlineNow === 'function') syncOnlineNow();
    }
}

function exitMirrorWorld() {
    const m = gameState.mirror;
    if (!m || !m.active) return;
    // 如果当前在现实视图,先把现实世界的最新状态存起来
    if ((m.localView || m.view) === 'real') {
        m.realUnits = JSON.parse(JSON.stringify(gameState.units));
    }
    // 记录镜像中约瑟夫的位置(现实视图下从镜像数组里找)
    let jPos = null;
    const mj = (gameState.units || []).find(u => u.id === m.ownerId) || (m.mirrorUnits || []).find(u => u.id === m.ownerId);
    if (mj) jPos = { row: mj.row, col: mj.col };
    // 还原现实单位并结算镜像击杀
    const real = (m.realUnits || []).map(u => Object.assign({}, u));
    gameState.units = real.filter(u => !u._realDead && u.currentHp > 0);
    // 照片消失
    const cam = gameState.units.find(u => u.id === m.cameraId);
    if (cam) { cam.photo = null; const el = gameState.board[cam.row] && gameState.board[cam.row][cam.col] ? gameState.board[cam.row][cam.col].querySelector('.unit') : null; if (el) el.classList.remove('camera-photo'); }
    // 约瑟夫回到现实,位置=镜像位置(找不到就就近)
    let jReal = gameState.units.find(u => u.id === m.ownerId);
    if (!jReal && m.realJoseph) {
        jReal = Object.assign({}, m.realJoseph);
        gameState.units.push(jReal);
    }
    if (jReal && jPos) {
        let r = jPos.row, c = jPos.col;
        if (!isValidPosition(r, c) || gameState.units.some(u => u.id !== jReal.id && u.row === r && u.col === c)) {
            let best = null, bd = Infinity;
            for (let rr = 0; rr < BOARD_ROWS; rr++) for (let cc = 0; cc < BOARD_COLS; cc++) {
                if (isBlueBase(rr, cc) || isRedBase(rr, cc)) continue;
                if (gameState.units.some(u => u.id !== jReal.id && u.row === rr && u.col === cc)) continue;
                const d = Math.abs(rr - r) + Math.abs(cc - c);
                if (d < bd) { bd = d; best = { row: rr, col: cc }; }
            }
            if (best) { r = best.row; c = best.col; }
        }
        jReal.row = r; jReal.col = c;
    }
    gameState.redBaseHp = m.savedBaseHp.red;
    gameState.blueBaseHp = m.savedBaseHp.blue;
    // 恢复现实世界中约瑟夫原本的移动消耗
    const rjMove = gameState.units.find(u => u.id === m.ownerId);
    if (rjMove) gameState.moveUsed[rjMove.id] = m.savedMoveUsed || 0;
    gameState.mirror = null;
    gameState.haiyueIllusion = null;
    { const hl = document.getElementById('haiyueIllusionLayer'); if (hl) hl.remove(); const hb = document.getElementById('haiyueToggleBtn'); if (hb) hb.classList.add('hidden'); document.body.classList.remove('haiyue-illusion-on'); }
    gameState.shadow = null;
    document.body.classList.remove('mirror-view');
    document.body.classList.remove('shadow-view');
    const t = document.getElementById('mirrorToggleBtn');
    if (t) t.classList.add('hidden');
    const sb = document.getElementById('skipBtn');
    if (sb) sb.style.display = (!gameState.onlineMode || gameState.currentTurn === onlineTeam) ? '' : 'none';
    refreshBoard();
    updateBaseHpDisplay();
    if (typeof syncOnlineNow === 'function') syncOnlineNow();
}

(function wireJoseph() {
    const mb = document.getElementById('josephMirrorBtn');
    if (mb) mb.addEventListener('click', () => { const j = gameState._josephSelected; if (j) enterMirrorWorld(j); });
    const cb = document.getElementById('closeJosephModal');
    if (cb) cb.addEventListener('click', closeJosephModal);
    const tb = document.getElementById('mirrorToggleBtn');
    if (tb) tb.addEventListener('click', (e) => { e.stopPropagation(); toggleMirrorView(); });
    const stb = document.getElementById('shadowToggleBtn');
    if (stb) stb.addEventListener('click', (e) => { e.stopPropagation(); toggleShadowView(); });
    const jm = document.getElementById('josephModal');
    if (jm) jm.addEventListener('click', (e) => { if (e.target === jm) closeJosephModal(); });
})();

// ===== 科迪琉斯 / 暗影世界 =====
function cordeliusShadowMode(u) {
    if (!u || u._shadowUsed || gameState.shadow) return;
    u._shadowMode = true;
    gameState.selectedUnit = u;
    clearHighlights();
    gameState.units.forEach(e => {
        if (e.team === u.team || e.ghost || e._removing || e.building) return;
        if (Math.max(Math.abs(e.row - u.row), Math.abs(e.col - u.col)) <= 6) {
            gameState.board[e.row][e.col].classList.add('sasuke-ult-target');
        }
    });
}

function startShadowWorld(u, enemy) {
    if (!u || !enemy) return;
    // 同时只能展开一个幻境(镜像/暗影/水月)
    if ((gameState.mirror && gameState.mirror.active) || (gameState.haiyueIllusion && gameState.haiyueIllusion.active)) {
        showHeroDeployText(u, '已有幻境展开中', '#888888', 1000);
        return;
    }
    u._shadowUsed = true;
    u._shadowMode = false;
    const realAll = JSON.parse(JSON.stringify(gameState.units));
    const m0 = realAll.find(x => x.id === u.id) || u;
    const e0 = realAll.find(x => x.id === enemy.id) || enemy;
    const realUnits = realAll.filter(x => x.id !== u.id && x.id !== enemy.id);
    const mushroom = Object.assign({}, m0, {
        _shadowClone: true,
        maxHp: (m0.maxHp || 6) + 3,
        currentHp: (m0.currentHp || 6) + 3,
        attack: (m0.attack || 4) + 2,
        moveRange: (m0.moveRange || 4) + 4
    });
    const foe = Object.assign({}, e0, {
        _shadowClone: true,
        attack: Math.max(0, (e0.attack || 1) - 1),
        maxHp: Math.max(1, (e0.maxHp || 1) - 2),
        currentHp: Math.max(1, (e0.currentHp || 1) - 2),
        moveRange: Math.max(1, (e0.moveRange || 1) - 2)
    });
    gameState.shadow = {
        active: true,
        ownerId: u.id,
        enemyId: enemy.id,
        team: u.team,
        realUnits: realUnits,
        realMushroom: m0,
        realEnemy: e0,
        shadowUnits: [mushroom, foe],
        turnsLeft: 4,
        view: 'shadow',
        localView: 'shadow',
        result: null
    };
    gameState.units = JSON.parse(JSON.stringify([mushroom, foe]));
    document.body.classList.add('shadow-view');
    const t = document.getElementById('shadowToggleBtn');
    if (t) { t.classList.remove('hidden'); t.textContent = '切换到现实世界'; }
    const sb = document.getElementById('skipBtn');
    if (sb) sb.style.display = 'none';
    refreshBoard();
    updateBaseHpDisplay();
}

function exitShadowWorld() {
    const sh = gameState.shadow;
    if (!sh || !sh.active) return;
    if ((sh.localView || sh.view) === 'real') sh.realUnits = JSON.parse(JSON.stringify(gameState.units));
    let mPos = null, ePos = null;
    const sm = (sh.shadowUnits || []).find(x => x.id === sh.ownerId);
    const se = (sh.shadowUnits || []).find(x => x.id === sh.enemyId);
    const curM = (gameState.units || []).find(x => x.id === sh.ownerId);
    const curE = (gameState.units || []).find(x => x.id === sh.enemyId);
    if (curM || sm) mPos = { row: (curM || sm).row, col: (curM || sm).col };
    if (curE || se) ePos = { row: (curE || se).row, col: (curE || se).col };
    let units = (sh.realUnits || []).map(x => Object.assign({}, x));
    if (sh.result !== 'enemy' && sh.realMushroom) units.push(Object.assign({}, sh.realMushroom));
    if (sh.result !== 'mushroom' && sh.realEnemy) units.push(Object.assign({}, sh.realEnemy));
    const place = (id, pos) => {
        const u = units.find(x => x.id === id);
        if (!u || !pos) return;
        let r = pos.row, c = pos.col;
        if (!isValidPosition(r, c) || units.some(x => x.id !== id && x.row === r && x.col === c)) {
            let best = null, bd = Infinity;
            for (let rr = 0; rr < BOARD_ROWS; rr++) for (let cc = 0; cc < BOARD_COLS; cc++) {
                if (isBlueBase(rr, cc) || isRedBase(rr, cc)) continue;
                if (units.some(x => x.id !== id && x.row === rr && x.col === cc)) continue;
                const d = Math.abs(rr - r) + Math.abs(cc - c);
                if (d < bd) { bd = d; best = { row: rr, col: cc }; }
            }
            if (best) { r = best.row; c = best.col; }
        }
        u.row = r; u.col = c;
    };
    place(sh.ownerId, mPos);
    place(sh.enemyId, ePos);
    gameState.units = units;
    gameState.shadow = null;
    document.body.classList.remove('shadow-view');
    const t = document.getElementById('shadowToggleBtn');
    if (t) t.classList.add('hidden');
    const sb = document.getElementById('skipBtn');
    if (sb) sb.style.display = (!gameState.onlineMode || gameState.currentTurn === onlineTeam) ? '' : 'none';
    refreshBoard();
    updateBaseHpDisplay();
    if (typeof syncOnlineNow === 'function') syncOnlineNow();
}

function toggleShadowView() {
    const sh = gameState.shadow;
    if (!sh || !sh.active) return;
    const cur = sh.localView || sh.view;
    if (cur === 'shadow') {
        sh.shadowUnits = JSON.parse(JSON.stringify(gameState.units));
        sh.localView = 'real';
        gameState.units = JSON.parse(JSON.stringify(sh.realUnits));
        document.body.classList.remove('shadow-view');
        const t = document.getElementById('shadowToggleBtn');
        if (t) t.textContent = '切换到暗影世界';
    } else {
        sh.realUnits = JSON.parse(JSON.stringify(gameState.units));
        sh.localView = 'shadow';
        gameState.units = JSON.parse(JSON.stringify(sh.shadowUnits));
        document.body.classList.add('shadow-view');
        const t = document.getElementById('shadowToggleBtn');
        if (t) t.textContent = '切换到现实世界';
    }
    // 跳过回合按钮:暗影视图隐藏,现实视图恢复
    const sb = document.getElementById('skipBtn');
    if (sb) {
        const lv = sh.localView || sh.view;
        if (lv === 'shadow') sb.style.display = 'none';
        else sb.style.display = (!gameState.onlineMode || gameState.currentTurn === onlineTeam) ? '' : 'none';
    }
    refreshBoard();
    updateBaseHpDisplay();
}

// ===== 小种子 =====
function seedTransform(unit) {
    if (!unit || unit._removing) return;
    const pool = (gameState.cardCollection || []).filter(c => c.id !== 'little_seed' && !c.spell && !c.trainingOnly);
    if (!pool.length) return;
    const card = pool[Math.floor(Math.random() * pool.length)];
    const nu = createUnitFromCard(card, unit.team, unit.row, unit.col);
    nu.id = unit.id;
    // 换掉旧单位
    const cell = gameState.board[unit.row] && gameState.board[unit.row][unit.col];
    const oldEl = cell ? cell.querySelector('.unit') : null;
    if (oldEl) oldEl.remove();
    const idx = gameState.units.indexOf(unit);
    if (idx >= 0) gameState.units[idx] = nu; else gameState.units.push(nu);
    renderUnit(nu);
    // 继承原卡的全部能力:登场效果、护卫队、摄像机、穿甲等
    if (nu.joseph) { nu.armorPen = 999; }
    if (typeof runDeployEffects === 'function') runDeployEffects(nu);
    if (nu.joseph) spawnJosephCamera(nu);
    // 觉醒皇家卫队:变身时同样召唤6名卫兵,本体消失
    if (nu.royalGuard) {
        spawnRoyalGuards(nu);
        const gcell = gameState.board[nu.row] && gameState.board[nu.row][nu.col];
        const gel = gcell ? gcell.querySelector('.unit') : null;
        if (gel) gel.remove();
        gameState.units = gameState.units.filter(x => x.id !== nu.id);
    }
    showHeroDeployText(nu, '变身:' + card.name, '#27ae60', 1500);
    if (typeof syncOnlineNow === 'function') syncOnlineNow();
}

// ===== 夏尔2c =====
function openChar2cModal(u) {
    gameState._char2cSelected = u;
    const b = document.getElementById('charSkill1Btn');
    if (b) { b.disabled = !!u._charSkillUsed; b.textContent = u._charSkillUsed ? '75mm M1897野战炮（已使用）' : '75mm M1897野战炮'; }
    const m = document.getElementById('char2cModal');
    if (m) m.classList.remove('hidden');
}
function closeChar2cModal() {
    const m = document.getElementById('char2cModal');
    if (m) m.classList.add('hidden');
    gameState._char2cSelected = null;
}
function char2cShellMode(u) {
    closeChar2cModal();
    if (!u || u._charSkillUsed) return;
    u._charSkillMode = true;
    gameState.selectedUnit = u;
    clearHighlights();
    for (let r = u.row - 8; r <= u.row + 8; r++) {
        for (let c = u.col - 8; c <= u.col + 8; c++) {
            if (!isValidPosition(r, c)) continue;
            if (isBlueBase(r, c) || isRedBase(r, c)) continue;
            if (Math.max(Math.abs(r - u.row), Math.abs(c - u.col)) > 8) continue;
            gameState.board[r][c].classList.add('pierce-target');
        }
    }
}
function showCharShellFx(fr, fc, tr, tc) {
    const board = document.getElementById('gameBoard');
    if (!board) return;
    const dot = document.createElement('div');
    dot.className = 'char-shell-dot';
    dot.style.left = (fc * cellW + cellW / 2 - 5) + 'px';
    dot.style.top = (fr * cellH + cellH / 2 - 5) + 'px';
    board.appendChild(dot);
    requestAnimationFrame(() => {
        dot.style.left = (tc * cellW + cellW / 2 - 5) + 'px';
        dot.style.top = (tr * cellH + cellH / 2 - 5) + 'px';
    });
    setTimeout(() => {
        dot.remove();
        const blast = document.createElement('div');
        blast.className = 'char-blast';
        blast.style.left = ((tc - 2) * cellW) + 'px';
        blast.style.top = ((tr - 2) * cellH) + 'px';
        blast.style.width = (5 * cellW) + 'px';
        blast.style.height = (5 * cellH) + 'px';
        board.appendChild(blast);
        setTimeout(() => blast.remove(), 700);
    }, 360);
}
function fireCharShell(u, row, col) {
    if (!u || u._charSkillUsed) return;
    u._charSkillMode = false;
    u._charSkillUsed = true;
    sendSkillFx('charShell', u, row, col);
    showCharShellFx(u.row, u.col, row, col);
    setTimeout(() => {
        gameState.units.slice().forEach(e => {
            if (e.ghost || e._removing) return;
            if (Math.max(Math.abs(e.row - row), Math.abs(e.col - col)) > 2) return;
            const dmg = Math.max(0, 4 - Math.max(0, (e.armor || 0) - 3));
            if (dmg <= 0) return;
            e.currentHp -= dmg;
            updateUnitHp(e);
            if (e.currentHp <= 0) removeUnit(e);
        });
        if (typeof syncOnlineNow === 'function') syncOnlineNow();
    }, 380);
    clearHighlights();
    gameState.selectedUnit = null;
    if (typeof syncOnlineNow === 'function') syncOnlineNow();
}
(function wireChar2cModal() {
    const m = document.getElementById('char2cModal');
    if (!m) return;
    const g = id => document.getElementById(id);
    if (g('charSkill1Btn')) g('charSkill1Btn').addEventListener('click', () => { const u = gameState._char2cSelected; if (u) char2cShellMode(u); });
    if (g('closeChar2cModal')) g('closeChar2cModal').addEventListener('click', closeChar2cModal);
    m.addEventListener('click', (e) => { if (e.target === m) closeChar2cModal(); });
})();

function deploySmoke(centerRow, centerCol, radius, team) {
    const _gb = !!(gameState && gameState.gbMode);
    for (let r = centerRow - radius; r <= centerRow + radius; r++) {
        for (let c = centerCol - radius; c <= centerCol + radius; c++) {
            if (!isValidPosition(r, c)) continue;
            const cell = gameState.board[r][c];
            let cover = cell.querySelector('.smoke-cover');
            if (!cover) {
                cover = document.createElement('div');
                cover.className = 'smoke-cover' + (_gb ? ' gb-smoke' : '');
                cell.appendChild(cover);
            } else if (_gb) {
                cover.classList.add('gb-smoke');
            }
            cover.dataset.smokeTeam = team;
        }
    }
    updateSmokeVisibility();
    const zone = { row: centerRow, col: centerCol, radius: radius, team: team, turns: _gb ? 999 : 3 };
    // 金铲铲没有回合概念:烟雾按实时秒数过期
    if (_gb) {
        zone._gbExpireAt = Date.now() + (GB_SMOKE_MS || 8000);
        setTimeout(() => { try { gbPurgeSmoke(); } catch (e) {} }, (GB_SMOKE_MS || 8000) + 80);
    }
    gameState.smokeZones.push(zone);
}

// 金铲铲:清理到期的烟雾(烟雾弹/烟幕/蜂巢烟雾)
const GB_SMOKE_MS = 5000;
function gbPurgeSmoke() {
    if (!gameState || !gameState.gbMode) return;
    const now = Date.now();
    const before = (gameState.smokeZones || []).length;
    gameState.smokeZones = (gameState.smokeZones || []).filter(sz => !sz._gbExpireAt || sz._gbExpireAt > now);
    const beeBefore = (gameState.beeSmokes || []).length;
    gameState.beeSmokes = (gameState.beeSmokes || []).filter(s => !s._gbExpireAt || s._gbExpireAt > now);
    if (gameState.smokeZones.length !== before || gameState.beeSmokes.length !== beeBefore) {
        clearExpiredSmoke();
        renderBeeSmokes();
    }
}

// 更新烟雾中单位的可见性(烟幕归属方可见全部单位,对方看不到任何单位)
function updateSmokeVisibility() {
    const viewTeam = (gameState.onlineMode && typeof onlineTeam !== 'undefined' && onlineTeam) ? onlineTeam : gameState.currentTurn;
    // 金铲铲:烟雾只是淡淡一层,双方都能看见里面的兵(只封目标,不封视野)
    if (gameState.gbMode) {
        gameState.units.forEach(unit => {
            const el = document.querySelector(`.unit[data-unit-id="${unit.id}"]`);
            if (el) el.style.zIndex = '20';
        });
        return;
    }
    gameState.units.forEach(unit => {
        const cell = gameState.board[unit.row] ? gameState.board[unit.row][unit.col] : null;
        if (!cell) return;
        const covers = cell.querySelectorAll('.smoke-cover');
        const unitEl = cell.querySelector(`.unit[data-unit-id="${unit.id}"]`);
        if (!unitEl) return;
        if (covers.length === 0) { unitEl.style.zIndex = '10'; return; }
        // 当前视角能看到:自身(或所属队)放的烟幕内的单位;敌方烟幕内的单位看不到
        let visible = false;
        covers.forEach(cv => { if (cv.dataset.smokeTeam === viewTeam) visible = true; });
        unitEl.style.zIndex = visible ? '20' : '10';
    });
}

// 溅射伤害
// 普通攻击命中后的附加效果(反击也调用,继承燃烧/凋零毒/吹箭毒/溅射等特性)
function applyOnHitEffects(atk, hit) {
    if (!atk || !hit || hit._removing) return;
    // 喷火兵燃烧
    if (atk.fireAttack) {
        hit.burnTurns = 3;
        hit.burnDamage = atk.burnDamage || 2;
        updateBurnVisual(hit);
        showCritText(hit.row, hit.col, '火焰');
    }
    // 凋零毒
    if (atk.wither) applyWitherEffect(hit, atk);
    // 吹箭毒
    if (atk.blowdart) {
        hit.poisonTurns = 3;
        hit.poisonHits = (hit.poisonHits || 0) + 1;
        hit.poisonLevel = Math.max(hit.poisonLevel || 0, hit.poisonHits >= 5 ? 3 : (hit.poisonHits >= 3 ? 2 : 1));
        updatePoisonVisual(hit);
        if (gameState.gbMode && typeof window.gbApplyPoisonFrom === 'function') {
            try { window.gbApplyPoisonFrom(atk, hit, hit.poisonLevel); } catch (e) {}
        }
    }
    // 溅射(轻型坦克等)
    if (atk.splashRadius) applySplashDamage(hit, atk);
    // 冰系:冰冻目标
    if (atk.freeze && hit.currentHp > 0 && !isImmuneToFreeze(hit)) {
        const wasFrozen = !!hit.frozen;
        hit.frozen = true;
        freezeWithGbTimer(hit, freezeMsByAttacker(atk));
        updateFrozenVisual(hit);
        showCritText(hit.row, hit.col, '冰冻');
        notifyWinterSquash(hit);
        if (!wasFrozen) buffSnowflakes(atk.team);
        if (hit.percentAttack && (hit.charcoalCount || 0) < (hit.charcoalMax || 2)) summonCharcoal(hit);
    }
    // 觉醒公主:命中点 3×3 内敌人冰冻
    if (atk.princess) {
        gameState.units.forEach(u => {
            if (u.team === atk.team || u.ghost || u._removing || u.frozen) return;
            if (Math.max(Math.abs(u.row - hit.row), Math.abs(u.col - hit.col)) > 1) return;
            if (isImmuneToFreeze(u)) return;
            u.frozen = true;
            freezeWithGbTimer(u);
            updateFrozenVisual(u);
            showCritText(u.row, u.col, '冰冻');
            notifyWinterSquash(u);
        });
    }
    // 雷电飞龙:连锁闪电
    if (atk.chainAttack) applyChainAttack(atk, hit);
}

function applySplashDamage(target, attacker) {
    const radius = attacker.splashRadius;
    gameState.units.forEach(u => {
        if (u.id === target.id) return;
        if (u.team === attacker.team || u.ghost) return;
        // 风暴龙王:普通攻击的溅射不打空中单位(技能可以)
        if (attacker.stormDragon && u.flying) return;
        const dist = Math.max(Math.abs(u.row - target.row), Math.abs(u.col - target.col));
        if (dist <= radius) {
            if (attacker.wither) applyWitherEffect(u, attacker);
            const penArmor = Math.max(0, (u.armor || 0) - (attacker.armorPen || 0));
            u.currentHp -= Math.max(0, attacker.attack - penArmor);
            updateUnitHp(u);
            if (u.currentHp <= 0) removeUnit(u);
        }
    });
}

// 暴击文字特效
function showCritText(row, col, msg) {
    const cell = gameState.board[row][col];
    const text = document.createElement('div');
    text.className = 'crit-text';
    text.textContent = msg || '暴击!';
    cell.appendChild(text);
    setTimeout(() => { if (text.parentNode) text.remove(); }, 800);
    // 联机:伤害/状态文字同步(对面也显示;接收播放时不重复发送)
    if (gameState.onlineMode && !window._fxSyncing && typeof ws !== 'undefined' && ws && ws.readyState === 1) {
        ws.send(JSON.stringify({ type: 'fx', fx: { kind: 'critText', row, col, msg: msg || '暴击!' } }));
    }
}

// 火焰区域渲染
// 渲染风阵特效
function renderWindZones() {
    document.querySelectorAll('.wind-cover').forEach(c => c.remove());
    gameState.windZones.forEach(z => {
        for (let dr = -2; dr <= 2; dr++) {
            for (let dc = -2; dc <= 2; dc++) {
                const nr = z.row + dr, nc = z.col + dc;
                if (!isValidPosition(nr, nc)) continue;
                const cover = document.createElement('div');
                cover.className = 'wind-cover';
                gameState.board[nr][nc].appendChild(cover);
            }
        }
    });
}

function renderFireZones() {
    document.querySelectorAll('.fire-zone').forEach(fz => fz.remove());
    gameState.fireZones.forEach(fz => {
        const rad = fz.radius || 1;
        for (let r = fz.row - rad; r <= fz.row + rad; r++) {
            for (let c = fz.col - rad; c <= fz.col + rad; c++) {
                if (!isValidPosition(r, c)) continue;
                const cover = document.createElement('div');
                cover.className = 'fire-zone';
                if (rad > 1) cover.classList.add('fire-zone-big');
                gameState.board[r][c].appendChild(cover);
            }
        }
    });
}

// 检查单位是否踏入火焰区域
function checkFireZoneBurn(unit) {
    gameState.fireZones.forEach(fz => {
        if (fz.enemyOnly && unit.team === fz.team) return;
        const d = Math.max(Math.abs(unit.row - fz.row), Math.abs(unit.col - fz.col));
        if (d <= (fz.radius || 1)) {
            if (!(unit.burnTurns > 0)) unit.burnTurns = 3;
            unit.burnDamage = 1;
            updateBurnVisual(unit);
        }
    });
}

// 雷电飞龙连锁攻击(收集后动画伤害)
function applyChainAttack(attacker, target) {
    const hit = [target.id];
    const chainTargets = [];
    let current = target, count = 0;
    while (count < attacker.chainMax - 1) {
        let next = null, minDist = Infinity;
        gameState.units.forEach(e => {
            if (e.team === attacker.team || hit.includes(e.id)) return;
            const d = Math.max(Math.abs(e.row - current.row), Math.abs(e.col - current.col));
            if (d <= attacker.chainDist && d < minDist) { next = e; minDist = d; }
        });
        if (!next) break;
        hit.push(next.id);
        chainTargets.push({ from: current, to: next });
        current = next;
        count++;
    }
    // 动画+延迟伤害
    showDragonChain(attacker, target, chainTargets);
}

// 飞龙闪电链特效
function showDragonChain(attacker, target, chainTargets) {
    // 联机:雷龙链动画同步
    sendSkillFx('dragonChain', attacker, target.row, target.col);

    const board = document.getElementById('gameBoard');
    const cs = cellW;
    chainTargets.forEach((ct, i) => {
        const pFrom = ct.from, pTo = ct.to;
        const delay = 300 + i * 350;
        setTimeout(() => {
            const x1 = pFrom.col * cs + cs / 2, y1 = pFrom.row * cs + cs / 2;
            const x2 = pTo.col * cs + cs / 2, y2 = pTo.row * cs + cs / 2;
            const dx = x2 - x1, dy = y2 - y1;
            const len = Math.sqrt(dx * dx + dy * dy);
            const angle = Math.atan2(dy, dx) * 180 / Math.PI;
            const line = document.createElement('div');
            line.className = 'dragon-chain';
            line.style.left = x1 + 'px';
            line.style.top = y1 + 'px';
            line.style.width = len + 'px';
            line.style.transform = 'rotate(' + angle + 'deg)';
            line.style.transformOrigin = '0 0';
            board.appendChild(line);
            setTimeout(() => line.remove(), 700);
            // 线连到时造成伤害
            pTo.currentHp -= attacker.attack;
            updateUnitHp(pTo);
            if (pTo.currentHp <= 0) removeUnit(pTo);
        }, delay);
    });
}

// 厂长召唤木炭
function summonCharcoal(manager) {
    manager.charcoalCount = (manager.charcoalCount || 0) + 1;
    const offsets = [[-1,0],[1,0],[0,-1],[0,1],[0,0]];
    const team = manager.team;
    for (const [dr, dc] of offsets) {
        const nr = manager.row + dr, nc = manager.col + dc;
        if (!isValidPosition(nr, nc)) continue;
        if (gameState.units.some(u => u.row === nr && u.col === nc)) continue;
        if (isBlueBase(nr, nc) || isRedBase(nr, nc)) continue;
        const charcoal = {
            id: 'charcoal_' + Date.now(), name: '木炭',
            attack: 0, maxHp: 9999, currentHp: 9999,
            moveRange: 4, attackRange: 2, team, row: nr, col: nc,
            percentAttack: 0.5, charcoal: true, charcoalTurns: 1,
            artwork: 'charcoal'
        };
        gameState.units.push(charcoal);
        renderUnit(charcoal);
        break;
    }
    clearHighlights();
    gameState.selectedUnit = null;
}

// 疾风紧急回避装置
function activateGaleSkill(gale) {
    gale.galeSkillActive = true;
    gale.galeSkillTurns = 2;
    gale.galeAnchor = { row: gale.row, col: gale.col };
    gale.moveRange += 10;
    // 本回合已攻击过:解除攻击标记,但紧急回避额度只剩1次(本回合总共最多2次)
    if (gameState.attackedUnits.has(gale.id)) {
        gameState.attackedUnits.delete(gale.id);
        gale._galeAttacks = 1;
    } else {
        gale._galeAttacks = 0;
    }
    const cell = gameState.board[gale.row][gale.col];
    showHeroDeployText(gale, '紧急回避装置', '#e74c3c', 2000);
    // 弹力绳特效
    drawGaleRope(gale);
    clearHighlights();
    gameState.selectedUnit = null;
}

function drawGaleRope(gale) {
    if (!gale.galeAnchor) return;
    document.querySelectorAll('.gale-rope').forEach(r => r.remove());
    const board = document.getElementById('gameBoard');
    const x1 = gale.galeAnchor.col * cellW + cellW/2, y1 = gale.galeAnchor.row * cellH + cellH/2;
    const x2 = gale.col * cellW + cellW/2, y2 = gale.row * cellH + cellH/2;
    [0.5, -0.5].forEach(off => {
        const rope = document.createElement('div');
        rope.className = 'gale-rope';
        const dx = x2 - x1, dy = y2 - y1;
        const len = Math.sqrt(dx*dx + dy*dy);
        const angle = Math.atan2(dy, dx) * 180 / Math.PI;
        rope.style.left = (x1 + off) + 'px';
        rope.style.top = (y1 + off) + 'px';
        rope.style.width = len + 'px';
        rope.style.transform = 'rotate(' + angle + 'deg)';
        rope.style.transformOrigin = '0 0';
        board.appendChild(rope);
    });
}


// ===== 金铲铲:克莱尔「紧急回避装置」=====
// 技能持续 7 秒,持续结束才进入 15 秒冷却(t=22s 才能再放)。
// 持续期间阵亡 → 拉回技能起始格并开始 8 秒复活;复活期间不能移动/攻击,
// 累计吃到 7 点伤害则直接死亡、无法复活。(普通模式逻辑不动)
const GB_GALE_ACTIVE_MS = 7000;
const GB_GALE_REVIVE_MS = 8000;
const GB_GALE_REVIVE_KILL = 7;
const GB_GALE_CD_MS = 15000;

function gbGaleRemoveRope() {
    try { document.querySelectorAll('.gale-rope').forEach(r => r.remove()); } catch (e) {}
}

function gbGaleSetCd(u) {
    if (!u || u._gbGaleDead) return;
    try {
        if (!u._skillReady) u._skillReady = {};
        const cut = (u._gbCdCutMs || 0) + (u._gbItemCdMs || 0) + (gameState._gbHexCdCutMs || 0);
        const floor = Math.max(1500, gameState._gbHexCdFloorMs || 1500);
        u._skillReady['gbskill:0'] = Date.now() + Math.max(floor, GB_GALE_CD_MS - cut);
        if (typeof paintSkillCdBadge === 'function') paintSkillCdBadge(u);
    } catch (e) {}
}

// 血量拦截:所有伤害最终都写 currentHp,这里只处理克莱尔的两条特例
function gbGaleInstallGuard(u) {
    if (!u || u._gbGaleGuard) return;
    u._gbGaleGuard = true;
    let _hp = u.currentHp;
    Object.defineProperty(u, 'currentHp', {
        configurable: true, enumerable: true,
        get() { return _hp; },
        set(v) {
            if (typeof v !== 'number' || isNaN(v)) return;
            const now = Date.now();
            // 复活中:受伤累计,满 7 点直接死
            if (u._gbGaleReviveUntil && now < u._gbGaleReviveUntil) {
                const d = Math.max(0, _hp - v);
                if (d > 0) {
                    u._gbGaleRevDmg = (u._gbGaleRevDmg || 0) + d;
                    if (u._gbGaleRevDmg >= GB_GALE_REVIVE_KILL) {
                        u._gbGaleDead = true;
                        u._gbGaleReviveUntil = 0;
                        u.galeReviving = false;
                        _hp = 0;
                        gbGaleRemoveRope();
                        try {
                            const c = gameState.board[u.row] && gameState.board[u.row][u.col];
                            const el = c ? c.querySelector('.unit') : null;
                            if (el) el.classList.remove('reviving');
                        } catch (e) {}
                        try { showCritText(u.row, u.col, '无法复活'); } catch (e) {}
                        return;
                    }
                }
                _hp = Math.max(1, v > 0 ? v : 1);   // 复活中不会被打死,但伤害照记
                return;
            }
            // 技能持续期间致死 → 拉回起始格 + 8 秒复活
            if (v <= 0 && u._gbGaleActiveUntil > now) {
                _hp = 1;
                try { gbGaleStartRevive(u); } catch (e) {}
                return;
            }
            _hp = v;
        }
    });
}

function gbGaleActivate(u) {
    if (!u || u._removing) return;
    gbGaleInstallGuard(u);
    u._gbGaleActiveUntil = Date.now() + GB_GALE_ACTIVE_MS;
    u._gbGaleDead = false;
    u._gbGaleReviveUntil = 0;
    u._gbGaleRevDmg = 0;
    u.galeSkillActive = true;
    u.galeSkillTurns = 1;
    u.galeAnchor = { row: u.row, col: u.col };
    try { showHeroDeployText(u, '紧急回避装置', '#e74c3c', 1600); } catch (e) {}
    try { drawGaleRope(u); } catch (e) {}
    const token = (u._gbGaleToken = (u._gbGaleToken || 0) + 1);
    setTimeout(() => {
        if (!u || u._removing || u._gbGaleToken !== token) return;
        // 持续结束:清掉技能窗口,并进入 15 秒冷却(即使这 7 秒里阵亡过、正在复活)
        u._gbGaleActiveUntil = 0;
        u.galeSkillActive = false;
        u.galeSkillTurns = 0;
        u.galeAnchor = null;
        gbGaleRemoveRope();
        gbGaleSetCd(u);
    }, GB_GALE_ACTIVE_MS);
}

function gbGaleStartRevive(u) {
    if (!u || u._removing) return;
    if (u._gbGaleReviveUntil && Date.now() < u._gbGaleReviveUntil) return;
    const anchor = u.galeAnchor || { row: u.row, col: u.col };
    const occupied = (r, c) => gameState.units.some(o => o && o !== u && !o._removing && o.row === r && o.col === c);
    let tr = anchor.row, tc = anchor.col;
    if (!gameState.board[tr] || !gameState.board[tr][tc] || occupied(tr, tc)) {
        let done = false;
        for (let ring = 1; ring <= 6 && !done; ring++) {
            for (let dr = -ring; dr <= ring && !done; dr++) {
                for (let dc = -ring; dc <= ring && !done; dc++) {
                    if (Math.max(Math.abs(dr), Math.abs(dc)) !== ring) continue;
                    const nr = anchor.row + dr, nc = anchor.col + dc;
                    if (!gameState.board[nr] || !gameState.board[nr][nc]) continue;
                    if (occupied(nr, nc)) continue;
                    tr = nr; tc = nc; done = true;
                }
            }
        }
    }
    try {
        const oldCell = gameState.board[u.row] && gameState.board[u.row][u.col];
        const unitEl = oldCell ? oldCell.querySelector('.unit') : null;
        if (unitEl && oldCell) oldCell.removeChild(unitEl);
        u.row = tr; u.col = tc;
        const nc2 = gameState.board[tr] && gameState.board[tr][tc];
        if (unitEl && nc2) nc2.appendChild(unitEl);
    } catch (e) {}
    try { renderUnit(u); } catch (e) {}
    u._gbGaleReviveUntil = Date.now() + GB_GALE_REVIVE_MS;
    u._gbGaleRevDmg = 0;
    u._gbGaleActiveUntil = 0;
    u.galeSkillActive = false;
    u.galeSkillTurns = 0;
    u.galeAnchor = null;
    u.galeReviving = true;
    gbGaleRemoveRope();
    try { showHeroDeployText(u, '复活中', '#e74c3c', 1600); } catch (e) {}
    try {
        const c = gameState.board[u.row] && gameState.board[u.row][u.col];
        const el = c ? c.querySelector('.unit') : null;
        if (el) el.classList.add('reviving');
    } catch (e) {}
    const token = (u._gbGaleRevToken = (u._gbGaleRevToken || 0) + 1);
    setTimeout(() => {
        if (!u || u._removing || u._gbGaleDead) return;
        if (u._gbGaleRevToken !== token) return;
        u._gbGaleReviveUntil = 0;
        u._gbGaleRevDmg = 0;
        u.galeReviving = false;
        u.currentHp = u.maxHp || 1;
        try { updateUnitHp(u); } catch (e) {}
        try {
            const c = gameState.board[u.row] && gameState.board[u.row][u.col];
            const el = c ? c.querySelector('.unit') : null;
            if (el) el.classList.remove('reviving');
        } catch (e) {}
        try { showCritText(u.row, u.col, '复活'); } catch (e) {}
    }, GB_GALE_REVIVE_MS);
}

// 技能结束后进入 15 秒冷却
// 闪避文字特效
function showDodgeText(row, col) {
    // 联机:闪避字同步
    sendSkillFx('dodgeText', null, row, col);

    const cell = gameState.board[row][col];
    const text = document.createElement('div');
    text.className = 'dodge-text';
    text.textContent = '闪避';
    cell.appendChild(text);
    setTimeout(() => { text.classList.add('fading'); }, 1000);
    setTimeout(() => { if (text.parentNode) text.remove(); }, 1500);
}

// 清除过期烟雾
function clearExpiredSmoke() {
    const activeZones = new Set();
    gameState.smokeZones.forEach(sz => {
        for (let r = sz.row - sz.radius; r <= sz.row + sz.radius; r++) {
            for (let c = sz.col - sz.radius; c <= sz.col + sz.radius; c++) {
                if (isValidPosition(r, c)) activeZones.add(r + ',' + c);
            }
        }
    });
    // 蜂医烟雾的格子也算作有效烟雾(避免被误清)
    (gameState.beeSmokes || []).forEach(s => s.cells.forEach(c => activeZones.add(c.r + ',' + c.c)));
    document.querySelectorAll('.smoke-cover').forEach(cv => {
        const cell = cv.parentElement;
        const row = parseInt(cell.dataset.row);
        const col = parseInt(cell.dataset.col);
        if (!activeZones.has(row + ',' + col)) cv.remove();
    });
    updateSmokeVisibility();
}

// 马斑/佩恩能量条
function renderEnergyBar(unit, container) {
    if (!container) return;
    let bar = container.querySelector('.madara-energy-bar');
    if (!bar) {
        bar = document.createElement('div');
        bar.className = 'madara-energy-bar';
        container.appendChild(bar);
    }
    bar.innerHTML = '';
    const maxE = unit.madaraMaxEnergy || unit.painMaxEnergy || unit.hashiMaxEnergy || unit.solveMaxEnergy || unit.guyMaxEnergy || unit.sasukeMaxEnergy || 0;
    const curE = unit.madaraEnergy || unit.painEnergy || unit.hashiEnergy || unit.solveEnergy || unit.guyEnergy || unit.sasukeEnergy || 0;
    for (let i = 0; i < maxE; i++) {
        const dot = document.createElement('div');
        dot.className = i < curE ? 'energy-dot filled' : 'energy-dot';
        bar.appendChild(dot);
    }
}

// 兜底清理:没有选中单位、也没在施法时,棋盘上不该有移动/攻击高亮(死单位/切回合/弹窗取消等遗漏)
function pruneStrayHighlights() {
    try {
        if (!gameState || gameState.gbMode || gameState.gameOver) return;
        if (gameState.selectedUnit) return;
        if (gameState._spellCasting || gameState._chainCasting || gameState._meteorAnimating) return;
        if (gameState.deployMode) return;
        if (document.querySelector('.cell.movable, .cell.attackable')) clearHighlights();
    } catch (e) {}
}
if (typeof window !== 'undefined' && !window._hlPruneTimer) {
    window._hlPruneTimer = setInterval(pruneStrayHighlights, 600);
}

// 清除高亮
function clearHighlights() {
    document.querySelectorAll('.cell').forEach(cell => {
        cell.classList.remove('movable', 'attackable', 'selected', 'tank-target', 'chakra-target', 'pierce-target', 'sasuke-ult-target', 'stomp-target', 'ally-target');
    });
}

// 检查是否有效位置
function isValidPosition(row, col) {
    // 金铲铲模式棋盘为 15×15
    if (gameState && gameState.gbMode) return row >= 0 && row < 15 && col >= 0 && col < 15;
    return row >= 0 && row < BOARD_ROWS && col >= 0 && col < BOARD_COLS;
}

// 检查格子是否被敌方烟雾覆盖
function isCellSmokedFor(row, col, team) {
    const cell = gameState.board[row]?.[col];
    if (!cell) return false;
    // 视野精灵:让渡鸦的烟雾弹失效
    if (gameState.units.some(u => u.row === row && u.col === col && u.spyEye)) return false;
    const covers = cell.querySelectorAll('.smoke-cover');
    for (const cv of covers) {
        if (cv.dataset.smokeTeam !== team) return true;
    }
    return false;
}

// 大本营伤害:若己方场上存在美须藤,由其按出现顺序承担(护甲生效,溢出传给下一株/大本营)
function damageBase(isBlueBase, amount) {
    if (amount <= 0) return;
    const team = isBlueBase ? 'blue' : 'red';
    let remaining = amount;
    const vines = gameState.units.filter(u => u.beautyVine && u.team === team && !u._removing);
    for (const v of vines) {
        if (remaining <= 0) break;
        const taken = Math.max(0, remaining - (v.armor || 0));
        v.currentHp -= taken;
        updateUnitHp(v);
        if (v.currentHp <= 0) {
            const overflow = -v.currentHp;
            v.currentHp = 0;
            removeUnit(v);
            remaining = overflow;
        } else {
            remaining = 0;
        }
    }
    if (remaining > 0) {
        if (isBlueBase) gameState.blueBaseHp -= remaining;
        else gameState.redBaseHp -= remaining;
    }
    updateBaseHpDisplay();
}
// 检查是否是蓝方大本营
function isBlueBase(row, col) {
    return row >= 0 && row <= 2 && col >= 10 && col <= 13;
}

// 检查是否是红方大本营
function isRedBase(row, col) {
    return row >= 25 && row <= 27 && col >= 10 && col <= 13;
}

// 更新能量显示
function updateEnergyDisplay() {
    const redMax = gameState.redMaxEnergy || gameState.maxEnergy;
    const blueMax = gameState.blueMaxEnergy || gameState.maxEnergy;
    const redPercentage = (gameState.redEnergy / redMax) * 100;
    const bluePercentage = (gameState.blueEnergy / blueMax) * 100;

    redEnergyBar.style.width = `${redPercentage}%`;
    blueEnergyBar.style.width = `${bluePercentage}%`;

    redEnergyText.textContent = `能量: ${gameState.redEnergy}/${redMax}`;
    blueEnergyText.textContent = `能量: ${gameState.blueEnergy}/${blueMax}`;
}

// 更新大本营血量显示
function updateBaseHpDisplay() {
    const redPercentage = Math.min(100, (gameState.redBaseHp / 50) * 100);
    const bluePercentage = Math.min(100, (gameState.blueBaseHp / 50) * 100);

    redBaseHpBar.style.width = `${redPercentage}%`;
    blueBaseHpBar.style.width = `${bluePercentage}%`;

    redHpText.textContent = gameState.redBaseHp;
    blueHpText.textContent = gameState.blueBaseHp;

    // 更新棋盘上的基地 HP 覆盖数字
    const blueOverlay = document.getElementById('blueBaseOverlay');
    const redOverlay = document.getElementById('redBaseOverlay');
    if (blueOverlay) blueOverlay.textContent = gameState.blueBaseHp;
    if (redOverlay) redOverlay.textContent = gameState.redBaseHp;
}

// 开始计时器
function startTimer() {
    stopTimer();
    // 训练模式不限时(避免回合自动切换导致单位消失)
    if (gameState.maxEnergy >= 500) return;
    gameState.timer = 45;
    updateTimerDisplay();

    timerInterval = setInterval(() => {
        gameState.timer--;
        updateTimerDisplay();

        if (gameState.timer <= 0) {
            // 持续技能动画播放中:重置倒计时,优先放完技能再跳过回合
            if (gameState._chibakuAnimating || gameState._skillAnimating) {
                gameState.timer = 1;
                updateTimerDisplay();
                return;
            }
            // 联机模式:倒计时到0自动跳过回合(无条件,含操作方超时)
            endTurn();
            return;
        }
    }, 1000);
}

// 停止计时器
function stopTimer() {
    if (timerInterval) {
        clearInterval(timerInterval);
        timerInterval = null;
    }
}

// 更新计时器显示
function updateTimerDisplay() {
    timerDisplay.textContent = `${gameState.timer}秒`;

    if (gameState.timer <= 10) {
        timerDisplay.classList.add('warning');
    } else {
        timerDisplay.classList.remove('warning');
    }
}

// 结束回合
function endTurn() {
    // 陨石演出中:禁止结束回合/跳过
    if (gameState._meteorAnimating) return;
    stopTimer();
    clearHighlights();
    gameState.selectedUnit = null;
    gameState.deployMode = false;
    gameState._chainCasting = null;
    gameState._chainPick = [];
    // 回合结束:关闭所有技能弹窗/清空选中(防对方回合残留误操作)
    ['deepBlueSkillModal','lvbuSkillModal','yoggSkillModal','guySkillModal','shangboleSkillModal','sasukeSkillModal','painSkillModal','madaraSkillModal','kamikazeModal','heroSkillModal','doriaSkillModal','heroSkillModal','doriaSkillModal','beeMedicModal','zeppelinModal','hashiramaModal','haiyueModal','yangjianModal','taiyiModal','gabrielModal','agentSkillModal','reviveModal','stormDragonModal','josephModal','char2cModal'].forEach(id => { const m = document.getElementById(id); if (m) m.classList.add('hidden'); });
    gameState._deepBlueSelected = null; gameState._lvbuSelected = null; gameState._guySelected = null; gameState._yoggSelected = null; gameState._shangboleSelected = null; gameState._sasukeSelected = null; gameState._painSelected = null; gameState._madaraSelected = null; gameState._beeMedicSelected = null; gameState._zepSelected = null; gameState._hashiSelected = null; gameState._stormSelected = null;
    // 战车:结束回合重置锁定模式
    gameState.units.forEach(u => { u._targeting = false; u._witherTargeting = false; u._witherCharged = false; u._zetsuSkillUsed = false; u._zetsuTargeting = false; u._sasukeUltTargeting = false; u._sasukeFlameStage = 0; });

    const prevTurn = gameState.currentTurn;
    // 设置开启时:自动攻击 / 自动移动(可组合)
    autoActBeforeEndTurn(prevTurn);
    // 召唤物(骷髅/骷髅海小兵/蝙蝠)无论设置如何都会自动行动
    autoActForMinions(prevTurn);
    // 皮尔斯:回合结束时未拾取的弹壳自动拾取并攻击敌人
    autoPickupShellsOnTurnEnd(prevTurn);
    // 暗夜女巫:己方回合结束左右各召唤1只蝙蝠
    nightWitchTurnEnd(prevTurn);
    // 精英哥布林旗帜:经过该方一个回合后整队复活
    processGoblinFlags(prevTurn);
    // 骷髅巨人炸弹:当前回合结束时爆炸
    explodeSkeletonBombs(prevTurn);

    // 切换回合
    if (gameState.currentTurn === 'red') {
        gameState.currentTurn = 'blue';
        // 蓝方能量与红方同步(turnNumber,不再+1):玩家1→AI1→玩家2→AI2
        gameState.blueEnergy = Math.min(gameState.maxEnergy >= 500 ? (gameState.blueMaxEnergy || gameState.maxEnergy) : gameState.turnNumber, gameState.blueMaxEnergy || gameState.maxEnergy);
        // 能量收集器加成(只有能量收集器提供能量;被冰冻的收集器不产出)
        const blueBoost = gameState.units.filter(u => u.team === 'blue' && u.energyBoost && !u.frozen).length;
        gameState.blueEnergy = Math.min(gameState.blueEnergy + blueBoost, gameState.blueMaxEnergy || gameState.maxEnergy);
        // 金圆券补贴:本回合少获得 5 点(不为负,只影响这一次)
        if (gameState._energyDebt && gameState._energyDebt.blue) {
            gameState.blueEnergy = Math.max(0, gameState.blueEnergy - gameState._energyDebt.blue);
            gameState._energyDebt.blue = 0;
        }
    } else {
        gameState.currentTurn = 'red';
        gameState.turnNumber++;
        gameState.redEnergy = Math.min(gameState.maxEnergy >= 500 ? (gameState.redMaxEnergy || gameState.maxEnergy) : gameState.turnNumber, gameState.redMaxEnergy || gameState.maxEnergy);
        const redBoost = gameState.units.filter(u => u.team === 'red' && u.energyBoost && !u.frozen).length;
        gameState.redEnergy = Math.min(gameState.redEnergy + redBoost, gameState.redMaxEnergy || gameState.maxEnergy);
        // 金圆券补贴:本回合少获得 5 点(不为负,只影响这一次)
        if (gameState._energyDebt && gameState._energyDebt.red) {
            gameState.redEnergy = Math.max(0, gameState.redEnergy - gameState._energyDebt.red);
            gameState._energyDebt.red = 0;
        }
    }

    // 击倒:敌方回合结束(轮到己方回合)时被击倒单位站起
    gameState.units.forEach(u => {
        if (u._asleep && u.team === prevTurn) {
            u._asleep = false;
            clearSleepZzz(u);
            const ael = gameState.board[u.row] && gameState.board[u.row][u.col] ? gameState.board[u.row][u.col].querySelector(".unit") : null;
            if (ael) ael.classList.remove("asleep");
        }
        if (u._blackRod && u.team === prevTurn) {
            const delay = (gameState._shinraField || u._rodWithShinra) ? 400 : 0;
            setTimeout(() => { clearBlackRod(u); u._rodWithShinra = false; }, delay);
        }
        if (u._knockedDown && u.team === prevTurn) {
            u._knockedDown = false;
            const kel = gameState.board[u.row] ? gameState.board[u.row][u.col].querySelector('.unit') : null;
            if (kel) kel.classList.remove('knocked-down');
        }
    });
    // 击倒:被击倒单位在其回合无法行动(进入其回合时标记为已攻击)
    gameState.units.forEach(u => {
        if (u._knockedDown && u.team === gameState.currentTurn) gameState.attackedUnits.add(u.id);
    });
    // 小种子:下一个己方回合随机变身
    gameState.units.filter(u => u.seed && u.team === gameState.currentTurn && u._seedArmed).forEach(u => seedTransform(u));
    // 觉醒女巫:己方回合开始,上下左右各召唤1个骷髅
    gameState.units.filter(u => u.witch && u.team === gameState.currentTurn && !u._removing).forEach(w => witchSummonSkeletons(w));
    // 钢刺网:网方回合开始时,网内敌人受2真伤(无视护甲)
    spikeNetTick();
    // 地狱之塔:激光连住的目标每个回合自动灼烧(当前倍率真伤),同一目标每次自动翻倍
    gameState.units.forEach(u => {
        if (u.infernoTower && u._infernoLaserTarget) {
            const t = gameState.units.find(x => x.id === u._infernoLaserTarget && !x._removing);
            if (t && t.team !== u.team) {
                t.currentHp -= (u._infernoMult || 1);
                updateUnitHp(t);
                showCritText(t.row, t.col, '灼烧');
                showInfernoLaser(u, t);
                if (t.currentHp <= 0) removeUnit(t);
                // 同一目标每次灼烧后翻倍(1→2→4…,全自动无需手动攻击)
                u._infernoMult = Math.min(32, (u._infernoMult || 1) * 2);
            }
        }
    });
    // 深蓝钢刺网冷却递减(己方回合结束-1:碎了后1个己方回合+1个敌方回合不可用,再下个己方回合可用)
    gameState.units.forEach(u => {
        if (u.deepBlue && u.team === prevTurn && u._spikeNetCd > 0) u._spikeNetCd--;
    });
    // 深蓝钩锁:己方回合结束重置(每回合可使用一次)
    gameState.units.forEach(u => {
        if (u.deepBlue && u.team === prevTurn) u._hookUsedThisTurn = false;
    });
    // 尚博勒:慢行特区/传送每回合一次重置;视野减速应用与恢复
    gameState.units.forEach(u => {
        if (u.shangbole && u.team === prevTurn) { u._spyEyeUsedThisTurn = false; u._teleportUsedThisTurn = false; u._teleportedThisTurn = false; u._pistolAttacked = false; u._sniperAttacked = false; u._basicAtkUsed = false; }
        // 视野减速:上一回合被减速单位回合结束恢复移动
        if (u._slowMove && u.team === prevTurn) {
            u.moveRange = u.baseMoveRange || u.moveRange;
            u._slowMove = 0;
            const sel = gameState.board[u.row] ? gameState.board[u.row][u.col].querySelector('.unit') : null;
            if (sel) sel.classList.remove('slowed');
        }
        // 视野减速:被减速单位回合开始时移动-2
        if (u._slowMove && u.team === gameState.currentTurn) {
            u.baseMoveRange = u.baseMoveRange || u.moveRange;
            u.moveRange = Math.max(1, u.baseMoveRange - 2);
            const sel = gameState.board[u.row] ? gameState.board[u.row][u.col].querySelector('.unit') : null;
            if (sel) sel.classList.add('slowed');
        }
    });

    // 黑绝显现持续到敌方回合结束:敌方回合结束(轮到己方回合)时解除显现
    gameState.units.forEach(u => {
        if (u._possessed && u.zetsu && u.zetsu.revealed && u.team === gameState.currentTurn) {
            u.zetsu.revealed = false;
            const uel3 = gameState.board[u.row][u.col].querySelector('.unit');
            if (uel3) uel3.classList.remove('zetsu-revealed');
        }
    });

    // 精英冰人冰场:冰冻冰场内敌人(敌方回合开始)+ 每回合对场内敌人造成1伤;敌方回合结束冰场消失
    gameState.iceFields.forEach(f => freezeEnemiesInIce(f));
    gameState.iceFields.forEach(f => {
        gameState.units.forEach(u => {
            if (u.team === f.team || u.ghost) return;
            const d = Math.max(Math.abs(u.row - f.row), Math.abs(u.col - f.col));
            if (d <= 2) {
                u.currentHp -= 1;
                updateUnitHp(u);
                if (u.currentHp <= 0) removeUnit(u);
            }
        });
    });
    if (gameState.iceFields.length > 0) {
        const gone = gameState.iceFields.filter(f => f.team === gameState.currentTurn);
        if (gone.length > 0) {
            gameState.iceFields = gameState.iceFields.filter(f => f.team !== gameState.currentTurn);
            gameState.units.forEach(u => {
                if (u.eliteIce && u._iceSkillActive && gone.some(f => f.owner === u.id)) u._iceSkillActive = false;
            });
            renderIceFields();
        }
    }

    // 凋零:己方回合开始回1血(敌方回合不回)
    gameState.units.forEach(u => {
        if (u.wither && u.team === gameState.currentTurn && u.currentHp < (u.maxHp || 8)) {
            u.currentHp = Math.min(u.maxHp || 8, u.currentHp + 1);
            updateUnitHp(u);
            showCritText(u.row, u.col, '回血');
        }
    });

    // 特斯拉电磁塔:攻击范围内无敌人则缩进地底(半透明,不可被攻击);从地底现形时释放5×5紫色电圈
    gameState.units.forEach(u => {
        if (u.tesla) {
            const wasHidden = !!u._wasHidden;
            const hasEnemy = gameState.units.some(e => e.team !== u.team && !e.ghost && (Math.abs(e.row - u.row) + Math.abs(e.col - u.col)) <= (u.attackRange || 5));
            u.teslaHidden = !hasEnemy;
            // 从地底现形 → 紫色电圈扩散(触碰敌人3伤)
            if (wasHidden && !u.teslaHidden) teslaEmergence(u);
            u._wasHidden = u.teslaHidden;
            const telEl = gameState.board[u.row] ? gameState.board[u.row][u.col].querySelector('.unit') : null;
            if (telEl) telEl.classList.toggle('tesla-hidden', u.teslaHidden);
        }
    });

    // 镜:分身消失(本回合未攻击则回合结束消失)、技能冷却递减
    gameState.units.forEach(u => {
        if (u.mirror) {
            if (u._mirrorClone && !u._mirrorAttacked) removeMirrorClone(u);
            u._mirrorAttacked = false;
            if (u._mirrorSkillCd > 0) u._mirrorSkillCd--;
            // 镜技能:回合结束时自动结束(剩余镜片自动攻击最近敌人)
            if (u._mirrorSkillTargetId) {
                mirrorSkillEnd(u);
            }
        }
    });

    // 解斑:须佐结束 + 技能次数重置 + 受击反击标记清除(保留 _solveCanSpecial:敌方回合受击后己方回合仍可双击开特殊须佐)
    gameState.units.forEach(u => {
        if (!u.madaraSolve) return;
        u._solveSkillsUsed = 0;
        u._solveCountered = false;
        // 兜底:敌方回合(蓝方)结束时血量比回合开始时低 → 视为受击(覆盖技能/闪电/毒/溅射等间接伤害),可双击开特殊须佐
        if (prevTurn === 'blue' && !u._susanooActive && u.currentHp < (u._hpAtTurnStart !== undefined ? u._hpAtTurnStart : u.maxHp)) {
            u._solveCanSpecial = true;
        }
        u._hpAtTurnStart = u.currentHp;
        if (u._susanooActive && u.team === prevTurn) {
            u._susanooActive = false;
            u.moveRange = 5;
            renderSusanooVisual(u);
            if (u._susanooSpecial) {
                // 特殊须佐:直接结束
                u._susanooSpecial = false;
            } else if (!gameState.gameOver) {
                // 普通须佐结束:自动终极奥义(以最近敌人为目标)
                let nearestE = null, nearestD = Infinity;
                gameState.units.forEach(e => {
                    if (e.team === u.team || e.ghost || e._removing) return;
                    const d = Math.max(Math.abs(e.row - u.row), Math.abs(e.col - u.col));
                    if (d < nearestD) { nearestD = d; nearestE = e; }
                });
                u._solvePhase = null;
                if (nearestE) solveUltimateAttack(u, nearestE);
            }
        }
    });
    // 宇智波佐助[须佐能乎]:技能次数重置 + 须佐能乎结束
    gameState.units.forEach(u => {
        if (!u.sasuke) return;
        if (u.team === prevTurn) {
            if (u._sasukeS1Cd > 0) u._sasukeS1Cd--;
            if (u._sasukeS2Cd > 0) u._sasukeS2Cd--;
            u._sasukeMoveBonus = 0;
            u._sasukeFlameStage = 0;
        } else if (u._sasukeSusanoo) {
            sasukeEndSusanoo(u);
        }
    });
    // 蜂医:技能次数重置
    gameState.units.forEach(u => {
        if (!u.beeMedic) return;
        if (u.team === prevTurn) {
            u._beeS1Used = false; u._beeS2Used = false; u._beeS4Used = false;
            if (u._beeS3Cd > 0) u._beeS3Cd--;
            u._beeHormoneMode = false; u._beeS2Mode = false; u._beeRescueOpen = false;
        }
    });
    // 齐柏林飞艇:技能次数重置 / 建筑失效解除 / 卡牌冷却递减
    gameState.units.forEach(u => {
        if (u.zeppelin && u.team === prevTurn) {
            u._zepS1Count = 0;
            u._zepS2Used = false;
            u._zepS3Used = false;
            u._zepBombMode = false;
            u._zepFireMode = false;
        }
        if ((u._disabledTurns || 0) > 0 && u.team === prevTurn) u._disabledTurns--;
    });
    // 彩卡冷却按卡递减(只减自己的卡组)
    const myTeamForCd = (gameState.onlineMode && typeof onlineTeam !== 'undefined' && onlineTeam) ? onlineTeam : 'red';
    if (prevTurn === myTeamForCd) {
        gameState.battleDeck.forEach(c => { if ((c._cd || 0) > 0) c._cd--; });
    }
    // 镜像世界:持续4个半回合(己方1+敌方1+己方1+敌方1)
    if (gameState.mirror && gameState.mirror.active) {
        gameState.mirror.turnsLeft--;
        if (gameState.mirror.turnsLeft <= 0) setTimeout(() => exitMirrorWorld(), 60);
    }
    // 暗影世界:同样4个半回合
    if (gameState.shadow && gameState.shadow.active) {
        gameState.shadow.turnsLeft--;
        if (gameState.shadow.turnsLeft <= 0) setTimeout(() => exitShadowWorld(), 60);
    }
    // 小王子:移动计数/攻击数重置 + 技能冷却递减
    gameState.units.forEach(u => {
        if (u.prince && u.team === prevTurn) {
            const moved = gameState.moveUsed[u.id] || 0;
            if (moved <= 2) u._princeMax = Math.min(5, (u._princeMax || 1) + 1);
            else u._princeMax = 1;
            u._princeAttacks = 0;
            if (u._princeSkillCd > 0) u._princeSkillCd--;
        }
    });
    // 黑炎:持续到敌方回合结束(敌方回合结束时清除)
    if (gameState.sasukeFlames && gameState.sasukeFlames.length) {
        const before = gameState.sasukeFlames.length;
        gameState.sasukeFlames = gameState.sasukeFlames.filter(fz => fz.team === prevTurn);
        if (gameState.sasukeFlames.length !== before) renderSasukeFlames();
    }
    // 精英骑士技能冷却递减(按己方回合计:用后第1个己方回合不可用,第2个可用)
    gameState.units.forEach(u => {
        if (u.eliteKnight && u.team === prevTurn && u._tauntSkillCd > 0) u._tauntSkillCd--;
    });
    // 皮尔斯大招冷却递减(己方回合结束-1:用后第1个己方回合不可用,第2个可用)
    gameState.units.forEach(u => {
        if (u.pierce && u.team === prevTurn && u._pierceSkillCd > 0) u._pierceSkillCd--;
    });
    // 尤格萨隆:每回合技能使用标记重置
    gameState.units.forEach(u => {
        if (u.yogg && u.team === prevTurn) u._yoggSkillUsedThisTurn = false;
    });
    // 尤格-萨隆:跳过回合(倒计时结束)时,剩余待放法术一次性释放完
    if (gameState._saronQueue && gameState._saronQueue.length > 0) {
        gameState._saronSkip = true;
        gameState._saronQueue.forEach(q => {
            if (q.unit && !q.unit._removing) castRandomSpell(q.spell, q.unit);
        });
        gameState._saronQueue = [];
        gameState._saronSkip = false;
    }
    // 克罗格·环形山之王:己方回合结束时,敌方所有在场卡牌攻/血变为1(永久,克罗格死亡也不恢复)
    gameState.units.forEach(u => {
        if (u.crog && u.team === prevTurn) {
            gameState.units.forEach(e => {
                if (e.team !== u.team && !e._crogDebuffed && !e.ghost && !e._removing) {
                    e._crogDebuffed = true;
                    e.attack = 1;
                    e.maxHp = 1;
                    e.currentHp = 1;
                    updateUnitHp(e);
                    showCritText(e.row, e.col, '削弱');
                }
            });
        }
    });
    // 命运之手:下回合法术0费,己方回合结束清除
    if (gameState._fateFreeSpells) { gameState._fateFreeSpells = false; gameState._fateFreeUsed = 0; }
    // 吕布回合处理
    gameState.units.forEach(u => {
        if (!u.lvbu) return;
        if (prevTurn === u.team) {
            // 己方回合结束:技能次数重置、附魔回合递减、神魔降世圈移除(敌方回合结束时)
            u._lvbuS1Used = 0;
            u._lvbuS2Used = 0;
            u._lvbuS3Used = 0;
            if (u._enchantTurns > 0) {
                u._enchantTurns--;
                if (u._enchantTurns <= 0) u._enchant = false;
            }
        } else {
            // 敌方回合结束:附魔重置(下个己方回合需技能1重新命中)、贪狼护盾50%转血、神魔降世圈结束
            u._enchant = false;
            if (u._lvbuShield > 0) {
                const heal = Math.floor(u._lvbuShield * 0.5);
                u.currentHp = Math.min(u.maxHp, u.currentHp + heal);
                updateUnitHp(u);
                u._lvbuShield = 0;
                const lsel = gameState.board[u.row][u.col].querySelector('.unit');
                if (lsel) lsel.classList.remove('guard-shield');
            }
            if (u._lvbuZoneArmor) {
                u._lvbuZoneArmor = false;
                u.armor = Math.max(0, (u.armor || 0) - 1);
                document.querySelectorAll('.lvbu-zone').forEach(el => el.classList.remove('lvbu-zone'));
            }
        }
    });
    // 狂暴法术:持续一个回合,己方回合结束加成与特效消失
    gameState.units.forEach(u => {
        if (u.team === prevTurn) {
            u._rageAttack = 0;
            u._rageMove = 0;
            u._healMove = 0;
            const el = gameState.board[u.row][u.col].querySelector('.unit');
            if (el) el.classList.remove('raging');
        }
    });
    // 石墙守护:下一个敌方回合结束,无敌与泡泡消失
    gameState.units.forEach(u => {
        if (u._stoneWallProtect && u.team !== prevTurn) {
            u._stoneWallProtect = 0;
            const el = gameState.board[u.row][u.col].querySelector('.unit');
            if (el) el.classList.remove('stone-bubble');
        }
    });
    gameState.rageZones = gameState.rageZones.filter(z => z.team !== prevTurn);
    renderRageZones();
    // 精英骑士法阵视觉只显示1回合(嘲讽效果保留在 _tauntedIds 快照中)
    if (gameState.knightZones.length > 0) {
        gameState.knightZones = [];
        renderKnightZones();
    }
    gameState.units.forEach(u => { if (u.superKnight) u._skAttacks = 0; });
    // 天鹰火炮:每回合攻击次数重置
    gameState.units.forEach(u => { if (u.eagleArtillery) u._eagleAttacks = 0; });
    // 疯狂大炮:每回合基地攻击次数重置
    gameState.units.forEach(u => { if (u.crazyCannon) u._ccBaseAttacked = false; });
    // 铁索连环:回合结束递减
    tickChainBonds();
    // 脑机特工:回合结束重置毒针次数
    gameState.units.forEach(u => {
        if (u.cyberAgent && u.team === prevTurn) u._agentSleepUsed = false;
        if (u.specSoldier && u.team === prevTurn) u._specFirstCrit = true;
        if (u.supportTank && u.team === prevTurn) u._tankAttacks = 0;
    });
// 迈特凯·死门:回合结束冲撞次数重置 + 自动扣1血(到5停止)+ 爆衣检查
    gameState.units.forEach(u => {
        if (!u.guyDeathGate) return;
        if (u.team === prevTurn) {
            u._guyCharges = 0;
            u._guySkyUses = 0;
            u._guyDashAtk = false;
            u._guySkyEnergyGained = false;
            u._guyElephantUsed = false;
            if (u.currentHp > 5) {
                u.currentHp -= 1;
                updateUnitHp(u);
            }
            guyCheckAwaken(u);
        }
    });

    // 重置移动和攻击状态
    gameState.moveUsed = {};
    gameState.attackedUnits.clear();
        gameState._counteredThisTurn = {};

    // 重置远程暴击和闪避标记
    // 天下无双结束
    gameState.units.forEach(u => {
        if (u.inMusou && u.team === prevTurn) {
            u.inMusou = false;
            u._musouBaseAttacked = false;
            u.moveRange -= u.musouMove;
            u.attack = Math.floor(u.attack / 2);
            const ue = gameState.board[u.row][u.col].querySelector('.unit');
            if (ue) ue.classList.remove('kai-ult', 'musou-form');
            if (!u._musouMeteorDone) { showMeteorButton(u, true); u._musouMeteorDone = true; }
            u.madaraEnergy = 0;
            renderEnergyBar(u, gameState.board[u.row][u.col].querySelector('.unit'));
        }
    });
    // 木炭消失
    gameState.units = gameState.units.filter(u => {
        if (u.charcoal) {
            u.charcoalTurns = (u.charcoalTurns || 1) - 1;
            if (u.charcoalTurns <= 0) {
                const parent = gameState.units.find(pu => pu.percentAttack && pu.team === u.team);
                if (parent) parent.charcoalCount = Math.max(0, (parent.charcoalCount||1) - 1);
                removeUnit(u);
                return false;
            }
        }
        return true;
    });
    // 疾风技能冷却+持续
    gameState.units.forEach(u => {
        if (u.galeSkillCD > 0) u.galeSkillCD--;
        if (u.galeReviving && u.team === prevTurn) { u.galeReviving = false; u.galeSkillCD = 2; const re = gameState.board[u.row][u.col].querySelector('.unit'); if (re) re.classList.remove('reviving'); }
        if (u.galeSkillActive && u.team === prevTurn) {
            u.galeSkillTurns = (u.galeSkillTurns || 2) - 1;
            u._galeAttacks = 0;
            if (u.galeSkillTurns <= 0) {
                u.galeSkillActive = false;
                u.moveRange -= 10;
                u.galeAnchor = null;
                document.querySelectorAll('.gale-rope').forEach(r => r.remove());
            }
        }
        if (u.galeSkillActive && u.galeAnchor) drawGaleRope(u);
    });

    gameState.units.forEach(u => { u.kaiAttacks = 0; u.kaiShurikenDone = false; u.electricHit = []; u._banshoUsed = false; u._shinraUsed = false; u._chibakuBonus = 0; });
    // 马斑:技能次数重置 / 空中落地
    gameState.units.forEach(u => {
        if (!u.madaraMaxEnergy) return;
        if (u.team === prevTurn) {
            u._madaraS1Used = false; u._madaraS1Stage2Ready = false; u._madaraS1Stage2Used = false;
            u._madaraS2Used = false; u._madaraStompUsed = false;
            u._madaraDirMode = false; u._madaraStage2Mode = false; u._madaraStompMode = false;
        } else if (u._madaraAirborne) {
            u._madaraAirborne = false; u.flying = false;
        }
    });
    gameState.units.forEach(u => { if (u.kamikaze && u.team === prevTurn) u._bombUsed = false; });
    // 猕猴桃:敌方回合结束后金箍棒再打 3 次并消失
    kiwiEndEnemyTurn(prevTurn);
    // 朵莉亚水池:每回合治疗 / 过期清除
    tickDoriaPools();
    gameState.units.forEach(u => { if (u.doria && (u._doriaS3Cd || 0) > 0) u._doriaS3Cd -= 1; });
    gameState.units.forEach(u => { if (u.doria && u.team === gameState.currentTurn) { u._doriaS1Used = false; u._doriaS2Used = false; } });
    gameState.units.forEach(u => { if (u.heroUnit) clearHeroDebuffs(u); });
    // 英雄技能:己方回合开始时恢复
    gameState.units.forEach(u => { if (u.heroUnit && u.team === gameState.currentTurn) u._subsidyUsed = false; });
    // 永恒书卷:敌方回合结束后解除圣光
    gameState.units.forEach(u => { if (u._divineShield && u.team !== prevTurn) clearDivineShield(u); });
    // 希特勒闪击:回合结束恢复原价 / 技能次数重置
    clearBlitzDiscount(prevTurn);
    gameState.units.forEach(u => { if (u.hitler && u.team === gameState.currentTurn) u._blitzUsed = false; });
    gameState.units.forEach(u => { if (u.guardian && u.team === gameState.currentTurn) u._guardianUsed = false; });
    // 酒:敌方回合结束后仍未攻击则失效
    gameState.units.forEach(u => { if (u._wineBonus && u.team !== prevTurn) consumeWineBuff(u); });
    gameState.units.forEach(u => { if (u.tankSpawn) { u.demuBonusAttacks = 0; u.demuAttacksUsed = 0; u._demuDamaged = false; u._demuTankBonus = false; } });

    // 铠大招冷却递减
    gameState.units.forEach(u => { if (u.kaiUltCooldown > 0) u.kaiUltCooldown--; });

    // 铠大招持续2回合后结束
    gameState.units.forEach(u => {
        if (u.kaiUltActive) {
            u.kaiUltDuration--;
            if (u.kaiUltDuration <= 0) {
                u.kaiUltActive = false;
                u.kaiUltCooldown = 1;
                u.armor -= u.kaiUltArmor;
                u.attack -= u.kaiUltAttack;
                u.critChance = 0.5;
                const unitEl = gameState.board[u.row][u.col].querySelector('.unit');
                if (unitEl) unitEl.classList.remove('kai-ult');
            }
        }
    });

    gameState.units.forEach(u => { u.rangedCritUsed = false; u.dodgeUsed = false; });
    gameState.units.forEach(u => { if (u.team === prevTurn) { u.frozen = false; updateFrozenVisual(u); } });

    // 凋零毒:每回合1点伤害(不可叠加)
    gameState.units.forEach(u => {
        if (u.witherTurns > 0 && !u.ghost) {
            u.currentHp -= 1;
            updateUnitHp(u);
            u.witherTurns--;
            if (u.witherTurns <= 0) updateWitherVisual(u);
            if (u.currentHp <= 0) removeUnit(u);
        }
    });

    // 燃烧伤害:每回合灼烧1点
    gameState.units.forEach(u => {
        if (u.burnTurns > 0 && !u.ghost) {
            u.currentHp -= (u.burnDamage || 1);
            updateUnitHp(u);
            u.burnTurns--;
            if (u.burnTurns <= 0) updateBurnVisual(u);
            if (u.currentHp <= 0) removeUnit(u);
        }
    });

    // 黑炎:范围内敌人每回合受1点燃烧伤害(无视护甲)
    if (gameState.sasukeFlames && gameState.sasukeFlames.length) {
        gameState.sasukeFlames.forEach(fz => {
            gameState.units.slice().forEach(u => {
                if (u.team === fz.team || u.ghost || u._removing) return;
                if (Math.max(Math.abs(u.row - fz.row), Math.abs(u.col - fz.col)) <= fz.r) {
                    u.currentHp -= 1;
                    updateUnitHp(u);
                    if (u.currentHp <= 0) removeUnit(u);
                }
            });
        });
    }

    // 激素枪持续回复:每回合回1,持续3回合
    gameState.units.forEach(u => {
        if (u._regenTurns > 0 && !u._removing) {
            u.currentHp = Math.min(u.maxHp, u.currentHp + (u._regenAmount || 1));
            u._regenTurns--;
            updateUnitHp(u);
        }
    });

    // 中毒结算:每回合扣血(无视护甲),连续计数未命中则重置
    gameState.units.slice().forEach(u => {
        if (u.poisonTurns > 0 && u.poisonLevel && !u.ghost) {
            u.currentHp -= (u.poisonLevel === 3 ? 5 : (u.poisonLevel === 2 ? 2 : 1));
            updateUnitHp(u);
            if (u.currentHp <= 0) removeUnit(u);
        }
        if (u.poisonTurns > 0) {
            u.poisonTurns--;
            if (u.poisonTurns <= 0) { u.poisonLevel = 0; u.poisonHits = 0; }
            updatePoisonVisual(u);
        }
        u.goblinHitThisTurn = false;
    });

    // 风暴吐息领域:持续到敌方回合结束,结束时再劈两轮
    if (gameState.stormDomains && gameState.stormDomains.length) {
        gameState.stormDomains = gameState.stormDomains.filter(d => {
            if (d.team === prevTurn) return true; // 自己回合结束保留
            d.removed = true;
            for (let wave = 0; wave < 2; wave++) {
                setTimeout(() => stormDomainDamage(d, 2), wave * 320);
            }
            removeStormDomainFx(d);
            return false;
        });
    }
    // 雷电之力:雷电单位4格内的敌人每回合受1点真伤
    gameState.units.slice().forEach(e => {
        if (e.ghost || e._removing || e.currentHp <= 0) return;
        const near = gameState.units.some(a => a.stormPower && a.team !== e.team && !a._removing && a.currentHp > 0 &&
            Math.max(Math.abs(a.row - e.row), Math.abs(a.col - e.col)) <= 4);
        if (near) {
            e.currentHp -= 1;
            updateUnitHp(e);
            if (typeof showLightningStrike === 'function') showLightningStrike(e);
            if (e.currentHp <= 0) removeUnit(e);
        }
    });
    // 定身清除(轮到该方回合结束时解除,下回合可行动)
    gameState.units.forEach(u => { if (u.stunned && u.team === prevTurn) { u.stunnedTurns--; if (u.stunnedTurns <= 0) u.stunned = false; } });
    // 大树缠绕特效:固定2回合计时,到点消失
    gameState.units.forEach(u => { if (u.treeBound) { u.treeBoundTurns--; if (u.treeBoundTurns <= 0) { u.treeBound = false; updateTreeVisual(u); } } });
    // 查克拉冷却:己方回合结束时递减(用过后下一个己方回合不可用,再下一个可用)
    gameState.units.forEach(u => { if (u.chakraCd > 0 && u.team === prevTurn) u.chakraCd--; });
    // 战车导弹:敌方回合结束时轰炸标记的3×3区域(5伤,标记的是格子),己方回合结束保留标记
    if (gameState.missileMarks.length > 0) {
        const remainingMarks = [];
        gameState.missileMarks.forEach(m => {
            if (m.team === prevTurn) { remainingMarks.push(m); return; }
            showMissile(m);
            gameState.units.slice().forEach(u => {
                if (u.team === m.team || u.ghost) return;
                const dist = Math.max(Math.abs(u.row - m.row), Math.abs(u.col - m.col));
                if (dist <= 1) {
                    var dmg = 5;
                    // 骷髅大哥护盾:抵挡导弹(与普攻一致,任何伤害都挡)
                    if (u.skullBoss && u.skullShield && dmg > 0) {
                        u.skullShield = false;
                        dmg = 0;
                        showHeroDeployText(u, '护盾抵挡', '#b39ddb', 1000);
                        updateSkullShieldVisual(u);
                    }
                    if (u.ghost) dmg = 0;
                    u.currentHp -= dmg;
                    updateUnitHp(u);
                    if (u.currentHp <= 0) removeUnit(u);
                }
            });
        });
        gameState.missileMarks = remainingMarks;
        renderMissileMarks();
    }

    // 警察回警车(动画+回1血),全部阵亡则警车消失
    gameState.units.filter(u => u.copSpawn && !u._removing).forEach(car => {
        var cops = gameState.units.filter(u => u.cop && u.copCar === car.id);
        if (cops.length > 0) {
            cops.forEach(cop => {
                animateCopReturn(cop, car);
                cop.currentHp = Math.min(cop.maxHp, (cop.currentHp || 0) + 1);
                if (car.copHps) car.copHps[cop.copIndex] = cop.currentHp;
            });
            car.copsSpawned = false;
            gameState.units = gameState.units.filter(u => !(u.cop && u.copCar === car.id));
        } else if (car.copHps && car.copHps.every(h => h == null)) {
            // 4个警察全部阵亡,警车跟着消失
            removeUnit(car);
        }
    });

    // 神罗天征持续伤害(己方回合末跳过,敌方回合末伤害+清特效)
    gameState.units.forEach(u => {
        if (u.shinraRange && u.abilityTimer > 0) {
            // 伤害改由神罗力场在施放时/敌方回合结束时各结算4次(见 shinraTickOnce)
            u.shinraSkipNext = false;
            u.abilityTimer--;
            if (u.abilityTimer <= 0) {
                u.abilityPhase = 1;
                if (u.shinraCovers) {
                    u.shinraCovers.forEach(c => { if (c.parentNode) c.remove(); });
                    u.shinraCovers = [];
                }
                if (u._shinraText) { u._shinraText.remove(); u._shinraText = null; }
            }
        }
    });

    // 回合序号(用于每回合一次的判定)
    gameState._turnSeq = (gameState._turnSeq || 0) + 1;
    // 更新UI
    updateEnergyDisplay();
    updateTurnIndicator();

    // 重新渲染所有单位
    gameState.units.forEach(unit => {
        renderUnit(unit);
    });
    // 自动移动:重绘后补播平移特效
    replayAutoSlides();

    // 火焰区域递减+重绘
    gameState.fireZones = gameState.fireZones.filter(fz => { fz.turns--; return fz.turns > 0; });
    renderFireZones();

    // 风阵递减+重绘
    gameState.windZones.forEach(z => z.turns--);
    gameState.windZones = gameState.windZones.filter(z => z.turns > 0);
    renderWindZones();

    // 弹坑递减+重绘
    gameState.craters.forEach(c => c.turns--);
    gameState.craters = gameState.craters.filter(c => c.turns > 0);
    renderCraters();

    // 小喷菇每回合限制重置
    gameState.shroomCount = { red: 0, blue: 0 };

    // 巡视者:咬住回合递减,3回合后自动消失
    gameState.units.forEach(u => {
        if (u.grabbed) {
            u.grabbed.turns--;
            if (u.grabbed.turns <= 0) {
                const p = gameState.units.find(x => x.id === u.grabbed.by);
                u.grabbed = null;
                updateGrabVisual(u);
                if (p && !p._removing) removeUnit(p);
            }
        }
    });

    // 艾琳回合重置(技能未用完结束回合则保留数字)
    gameState.units.forEach(u => {
        if (u.blowdart) u.blowdartAttacksUsed = 0;
        if (u._jadeBreakTurns > 0 && u.team === prevTurn) {
            u._jadeBreakTurns = 0;
            if (!u._removing && u.currentHp > 0) {
                u.currentHp = 0;
                showCritText(u.row, u.col, '玉碎');
                removeUnit(u);
            }
        }
        if (u.gabriel) {
            if (u.team === prevTurn) { u._gbS1Used = false; u._gbS2Used = false; u._gbS1Mode = false; u._gbS2Mode = false; u._gbS3Mode = false; }
            if (u.team === gameState.currentTurn) {
                if ((u._gbS3Cd || 0) > 0) { u._gbS3Cd--; u._gbS3Left = (u._gbS3Cd > 0) ? 0 : 6; }
                else { u._gbS3Left = 6; }
            }
        }
        if (u._edoMark && u.team !== prevTurn) {
            u._edoMark = false;
            const eel = gameState.board[u.row] && gameState.board[u.row][u.col] ? gameState.board[u.row][u.col].querySelector('.unit') : null;
            if (eel) eel.classList.remove('edo-marked');
        }
        if (u._blindedTurns > 0 && u.team === prevTurn) {
            u._blindedTurns--;
            if (u._blindedTurns <= 0) {
                const bel = gameState.board[u.row] && gameState.board[u.row][u.col] ? gameState.board[u.row][u.col].querySelector('.unit') : null;
                if (bel) bel.classList.remove('gb-blinded');
            }
        }
        if (u.taiyi) {
            if (u.team === prevTurn) { u._tyS2Used = false; u._tyS2Mode = false; }
            if (u.team === gameState.currentTurn) {
                if ((u._tyS1Cd || 0) > 0) u._tyS1Cd--;
                if ((u._tyS3Cd || 0) > 0) u._tyS3Cd--;
                if (u._tyS1Armed) u._tyS1Power = 8;
            }
        }
        if (u.yangjian) {
            if (u.team === prevTurn) {
                u._yjS1Used = false;
                u._yjS2Used = false;
                u._yjS3Stage = 0;
                u._yjLaserChain = false;
                u._yjS1Mode = false;
            }
            if (u.team === gameState.currentTurn && (u._yjS1Cd || 0) > 0) u._yjS1Cd--;
            if (u._yjTransformed) {
                u._yjTransformTurns = (u._yjTransformTurns || 0) - 1;
                if (u._yjTransformTurns <= 0) yjRevert(u);
            }
        }
        if (u.hashirama) { u.hashiAttacksUsed = 0; u.hashiBlocksUsed = 0; }
        if (u.princess && u.team === prevTurn && (u._princessCd || 0) > 0) u._princessCd--;
        if (u.cordelius && u.team === prevTurn) { u._shadowUsed = false; u._shadowMode = false; }
        if (u.char2c && u.team === prevTurn) { u._char2cAttacks = 0; u._charSkillUsed = false; u._charSkillMode = false; }
        if (u._aiSkilledThisTurn && u.team === prevTurn) u._aiSkilledThisTurn = false;
        if (u.stormDragon && u.team === prevTurn) {
            u._stormS1Used = false;
            u._stormS2Used = false;
            if (u._stormS2Cd > 0) u._stormS2Cd--;
        }
        if (u._healReduceTurns > 0 && u.team === prevTurn) u._healReduceTurns--;
        if (u.hashirama && u.team === prevTurn) {
            u._hashiS1Used = false;
            u._hashiS2Used = false;
            u._hashiS3Used = false;
            u._hashiBindMode = false;
        }
        if (u._hashiSlowTurns > 0 && u.team === prevTurn) {
            u._hashiSlowTurns--;
            if (u._hashiSlowTurns <= 0) u._hashiSlow = 0;
        }
        if (u.erin) {
            u.erinAttacksUsed = 0;
            if (u.erinSkillActive) {
                u.erinSkillActive = false;
                u.attackRange = 5;
                u.moveRange = 6;
                u.erinSkillAttacks = 0;
            }
            if (u.erinBonusPending) { u.erinBonusPending = false; } else { u.erinMoveBonus = 0; }
        }
    });
    // 海月:己方回合开始补技能一/冷却递减;己方回合结束清印记与模式
    gameState.units.forEach(u => {
        if (u.haiyue && u.team === gameState.currentTurn && !u._removing) {
            if ((u._haiyueS3Cd || 0) > 0) u._haiyueS3Cd--;
            if (gameState.haiyueIllusion && gameState.haiyueIllusion.active) u.haiyueS1Charges = 3;
            else u.haiyueS1Charges = Math.min(3, (u.haiyueS1Charges || 0) + 1);
        }
        if (u.haiyue && u.team === prevTurn) { u._haiyueS2Used = false; u._haiyueOrbMode = false; u._haiyueIllusionMode = false; }
        if ((u._haiyueMarkTurns || 0) > 0 && u.team === prevTurn) haiyueClearMark(u);
    });
    // 水月幻境:每过一个回合半场递减
    if (gameState.haiyueIllusion && gameState.haiyueIllusion.active) {
        gameState.haiyueIllusion.halvesLeft--;
        if (gameState.haiyueIllusion.halvesLeft <= 0) endHaiyueIllusion();
    }

    // 液氮领域:每个回合结束冰冻范围内敌人,敌方回合结束后消失
    if (gameState.nitroZones && gameState.nitroZones.length) {
        gameState.nitroZones.forEach(z => {
            // 只在己方回合结束时冻结;敌方回合结束时领域消失,不再补冻
            if (prevTurn !== z.team) return;
            gameState.units.forEach(e => {
                if (e.team === z.team || e.ghost || e._removing || e.flying) return;
                if (Math.max(Math.abs(e.row - z.row), Math.abs(e.col - z.col)) > 2) return;
                if (isImmuneToFreeze(e)) return;
                e.frozen = true;
                if (gameState.gbMode) freezeWithGbTimer(e, 2000);
                updateFrozenVisual(e);
                notifyWinterSquash(e);
            });
        });
        gameState.nitroZones = gameState.nitroZones.filter(z => prevTurn === z.team);
        renderNitroZones();
    }
    // 太乙保护:敌方回合结束解除
    if (gameState.taiyiProtect && gameState.taiyiProtect.active && prevTurn !== gameState.taiyiProtect.team) removeTaiyiProtect();

    // 神罗天征力场:敌方回合结束时再造成4次1点伤害,然后消失
    if (gameState._shinraField && prevTurn !== gameState._shinraField.team) {
        const f = gameState._shinraField;
        for (let t = 0; t < 4; t++) {
            setTimeout(() => { shinraTickOnce(f.team, f.row, f.col, f.radius); }, t * 220);
        }
        removeShinraField();
    }

    // 艾琳黄圈递减+重绘
    gameState.erinRings.forEach(r => r.turns--);
    gameState.erinRings = gameState.erinRings.filter(r => r.turns > 0);
    renderErinRings();

    // 烟雾区域递减+清除
    gameState.smokeZones = gameState.smokeZones.filter(sz => {
        sz.turns--;
        return sz.turns > 0;
    });
    clearExpiredSmoke();
    // 蜂医烟雾:持续到敌方回合结束
    if (gameState.beeSmokes && gameState.beeSmokes.length) {
        const beforeBee = gameState.beeSmokes.length;
        gameState.beeSmokes = gameState.beeSmokes.filter(s => s.team === prevTurn);
        if (gameState.beeSmokes.length !== beforeBee) clearExpiredSmoke();
    }

    // 开始新回合计时(联机模式:只有当前回合操作方计时,等待方不显示倒计时)
    // 陨石演出中:倒计时与AI行动延后到陨石结束
    if (gameState._meteorAnimating) {
        stopTimer();
        timerDisplay.textContent = '';
        const waitMeteor = () => {
            if (gameState._meteorAnimating) { setTimeout(waitMeteor, 150); return; }
            if (!gameState.onlineMode || gameState.currentTurn === onlineTeam) {
                startTimer();
            } else {
                stopTimer();
                timerDisplay.textContent = '对方回合';
            }
            if (gameState.aiMode && !gameState.onlineMode && gameState.currentTurn === 'blue') {
                setTimeout(aiTurn, 500);
            }
        };
        setTimeout(waitMeteor, 150);
    } else {
        if (!gameState.onlineMode || gameState.currentTurn === onlineTeam) {
            startTimer();
        } else {
            stopTimer();
            timerDisplay.textContent = '对方回合';
        }
        // AI模式:蓝色回合自动AI行动(联机模式绝无AI)
        if (gameState.aiMode && !gameState.onlineMode && gameState.currentTurn === 'blue') {
            setTimeout(aiTurn, 500);
        }
    }
    // 兜底:回合切换后不允许残留上一回合的高亮
    try { clearHighlights(); } catch (e) {}
}

// 更新回合指示器
function updateTurnIndicator() {
    if (gameState.currentTurn === 'red') {
        redTurnIndicator.classList.add('active');
        blueTurnIndicator.classList.remove('active');
    } else {
        blueTurnIndicator.classList.add('active');
        redTurnIndicator.classList.remove('active');
    }
    // AI模式下蓝方回合隐藏跳过按钮
    if (gameState.aiMode && gameState.currentTurn === 'blue') {
        skipBtn.style.display = 'none';
    } else {
        skipBtn.style.display = '';
    }
    // 联机模式:不是自己的回合隐藏跳过按钮(只有自己回合能跳过)
    if (gameState.onlineMode) {
        skipBtn.style.display = gameState.currentTurn === onlineTeam ? '' : 'none';
    }
    // 水月幻境期间隐藏跳过按钮
    if (gameState.haiyueIllusion && gameState.haiyueIllusion.active && (gameState.haiyueIllusion.localView || gameState.haiyueIllusion.view) === 'illusion') skipBtn.style.display = 'none';
}

// 打开部署弹窗
function openDeployModal(row, col) {
    if (inSpecialWorldView()) return;
    gameState.deployMode = true;
    gameState.deployPosition = null;

    // 保存目标部署位置
    gameState.deployTargetRow = row;
    gameState.deployTargetCol = col;

    // 更新弹窗中的卡牌列表
    updateDeployModalCards();

    deployModal.classList.remove('hidden');
}

// 更新部署弹窗中的卡牌
// 第六张:下一张牌的虚影预览
function appendNextCardPreview(container) {
    if (!container) return;
    const nextId = (gameState._deckCycle || [])[0];
    if (!nextId) return;
    const card = gameState.battleDeck.find(c => c.id === nextId);
    if (!card) return;
    const el = document.createElement('div');
    el.className = 'battle-deck-card next-card-preview' + (card.rainbow ? ' rainbow' : '') + ((card.hero || card.rarity === 'gold') ? ' hero' : '');
    el.innerHTML = `
        ${card.artwork ? `<div class="card-artwork art-${card.artwork}"></div>` : ''}
        <h4>${card.name}</h4>
        <div class="cost">下一张</div>
    `;
    container.appendChild(el);
}

function updateDeployModalCards() {
    battleDeckGrid.innerHTML = '';

    const currentEnergy = gameState.currentTurn === 'red' ? gameState.redEnergy : gameState.blueEnergy;

    // 敌方半场只显示矿工
    const targetRow = gameState.deployTargetRow;
    const targetCol = gameState.deployTargetCol;
    const isEnemyHalf = (gameState.currentTurn === 'red' && targetRow <= 13) || (gameState.currentTurn === 'blue' && targetRow >= 14);

    gameState.battleDeck.forEach((card, index) => {
        if (gameState.handIds && !gameState.handIds.includes(card.id)) return;
        // 目标格有友方单位:只显示法术卡(黑绝不再通过部署框附身)
        const targetHasUnit = gameState.units.some(u => u.row === targetRow && u.col === targetCol);
        if (targetHasUnit) {
            if (!card.spell) return;
        } else if (isEnemyHalf && !card.miner && !card.spell) {
            return;
        }
        const cardElement = document.createElement('div');
        let cardCost = card.reviveCarrot ? 0 : cardRealCost(card);
        if (card.grandWizard) cardCost = gwCostFor(gameState.currentTurn);
        if (card.yogg) cardCost = getYoggCost();
        if (card.chaosTentacle && gameState._freeTentacles > 0) cardCost = 0;
        const zepCdLeft = (card.zeppelin || card.stormDragon || card.grandWizard || card.id === 'reynolds' || card.id === 'reynolds_jackson' || card.id === 'yogg' || card.id === 'yogg_fate' || card.id === 'yogg_saron' || card.id === 'guff') ? (card._cd || 0) : 0;
        cardElement.className = `battle-deck-card ${currentEnergy < cardCost || zepCdLeft > 0 ? 'disabled' : ''}${card.rainbow ? ' rainbow' : ''}${(card.hero || card.rarity === 'gold') ? ' hero' : ''}${(card.rarity && card.rarity !== 'gold') ? ' rarity-' + card.rarity : ''}`;
        cardElement.dataset.index = index;
        cardElement.dataset.cost = cardCost;

        cardElement.innerHTML = `
            ${card.artwork ? `<div class="card-artwork art-${card.artwork}"></div>` : ''}
            <h4>${card.name}${card.yogg ? ` (${cardCost})` : (card.chaosTentacle && gameState._freeTentacles > 0 ? ' (免费)' : '')}</h4>
            ${card.yoggFate ? `<div class="cost" style="color:#9b59b6;">${Math.max(0, 10 - (gameState._fateWheelProgress||0)) > 0 ? '还需 ' + Math.max(0, 10 - (gameState._fateWheelProgress||0)) + ' 个法术开启命运之轮' : '命运之轮已就绪!'}</div>` : ''}
            <div class="cost">${card.reviveCarrot ? '?' : cardCost} 能量</div>
            ${zepCdLeft > 0 ? `<div class="cost" style="color:#e74c3c;">冷却 ${zepCdLeft} 回合</div>` : ''}
        `;

        battleDeckGrid.appendChild(cardElement);
    });

    appendNextCardPreview(battleDeckGrid);
    // 后手能量卡:仅蓝方回合且未使用时显示(独立于卡组,红方永远看不到)
    if (gameState.currentTurn === 'blue' && gameState._blueEnergyCardLeft) {
        const eCardEl = document.createElement('div');
        eCardEl.className = 'battle-deck-card';
        eCardEl.dataset.energyCard = '1';
        eCardEl.dataset.cost = '0';
        eCardEl.innerHTML = '<div class="card-artwork art-energy_card"></div><h4>能量卡</h4><div class="cost">0 能量</div>';
        battleDeckGrid.appendChild(eCardEl);
    }

    if (gameState.battleDeck.length === 0) {
        battleDeckGrid.innerHTML = '<p style="color: #7f8c8d;">出战卡组为空</p>';
    }
}

// 关闭部署弹窗
function closeDeployModalFunc() {
    deployModal.classList.add('hidden');
    gameState.deployMode = false;
    gameState.deployPosition = null;
    gameState.deployTargetRow = null;
    gameState.deployTargetCol = null;
}

// 渲染卡包界面
function renderCardCollection() {
    // 金铲铲卡池视图:只显示铲铲能用的牌 + 铲铲数值
    if (window._gbCardPoolView) { try { renderGbCardPool(); return; } catch (e) {} }
    const _gbTabs = document.getElementById('gbPoolTabs');
    if (_gbTabs) _gbTabs.classList.add('hidden');
    const totalEl = document.getElementById('totalCardCount');
    if (totalEl) totalEl.textContent = '总卡数：' + (gameState.cardCollection || []).length;
    cardGrid.innerHTML = '';

    gameState.cardCollection.forEach(card => {
        if (card.heroUnit) return; // 英雄在英雄卡标签页单独出战
        const cardElement = document.createElement('div');
        cardElement.className = 'card-item' + ((card.hero || card.rarity === 'gold') ? ' hero' : '') + (card.rainbow ? ' rainbow' : '') + ((card.rarity && card.rarity !== 'gold') ? ' rarity-' + card.rarity : '');

        cardElement.innerHTML = `
            ${card.artwork ? `<div class="card-artwork art-${card.artwork}"></div>` : ''}
            <div class="card-cost-badge">${card.reviveCarrot ? '?' : card.cost}</div>
            <h4>${card.name}</h4>
            <div class="card-actions">
                <button class="card-info-btn" data-card-id="${card.id}">信息</button>
                <button class="card-add-btn" data-card-id="${card.id}">出战</button>
            </div>
        `;

        // 信息按钮
        cardElement.querySelector('.card-info-btn').addEventListener('click', (e) => {
            e.stopPropagation();
            showCardInfo(card);
        });

        // 出战按钮
        const isDeployed = gameState.battleDeck.some(c => c.id === card.id);
        cardElement.querySelector('.card-add-btn').addEventListener('click', (e) => {
            e.stopPropagation();
            const btn = e.target;
            if (isDeployed) return;
            if (gameState.battleDeck.length >= 10) { alert('出战卡组已满(最多10张)'); return; }
            if (gameState.battleDeck.some(c => c.id === card.id)) { alert('每种卡只能带一张!'); return; }
            btn.textContent = '已出战';
            btn.disabled = true;
            addToBattleDeck(card);
        });
        if (isDeployed) {
            const btn = cardElement.querySelector('.card-add-btn');
            btn.textContent = '已出战';
            btn.disabled = true;
        }

        // 点击卡牌本身也显示信息
        cardElement.addEventListener('click', () => {
            if (window.playCardSfx) window.playCardSfx();
            showCardInfo(card);
        });

        cardGrid.appendChild(cardElement);
    });
}

// ===== 卡包:金铲铲卡池视图 =====
function gbPoolList() {
    try {
        if (window.__gbDebug && typeof window.__gbDebug.pool === 'function') return window.__gbDebug.pool();
    } catch (e) {}
    return (typeof cardLibrary !== 'undefined' ? cardLibrary : []).filter(c =>
        !c.spell && !c.heroUnit && !c.trainingOnly && (c.hp || 0) >= 1);
}

function gbCardCost(card) {
    try {
        if (window.__gbDebug && typeof window.__gbDebug.costOf === 'function') return window.__gbDebug.costOf(card);
    } catch (e) {}
    const c = Math.max(1, (card && card.cost) || 1);
    return Math.max(1, Math.min(6, Math.round(1 + 6 * Math.sqrt((c - 1) / 24))));
}

// 星级系数(与 gb.js STAR_MULT 一致)
function gbStarMult(star) {
    try {
        if (window.__gbDebug && window.__gbDebug.starMult) return window.__gbDebug.starMult[star] || 1;
    } catch (e) {}
    return ({ 1: 1, 2: 1.8, 3: 3.2 })[star] || 1;
}

// 金铲铲数值:攻击 ×星级,生命 ×星级 ×4.4(与 GB_HP_MULT 一致)
function gbCardStats(card, star) {
    const st = star || 1;
    const base = (gameState && gameState._gbHpMult) || 4.4;
    const sm = gbStarMult(st);
    let _atkBase = card.attack || 0;
    try {
        if (window.__gbDebug && typeof window.__gbDebug.atkBase === 'function') _atkBase = window.__gbDebug.atkBase(card);
    } catch (e) {}
    return {
        star: st,
        atk: Math.round(_atkBase * sm * 10) / 10,
        hp: Math.max(1, Math.round((card.hp || 1) * sm * base))
    };
}

function gbItemListAll() {
    try { if (window.__gbDebug && window.__gbDebug.itemList) return window.__gbDebug.itemList.slice(); } catch (e) {}
    return [];
}
function gbItemsMap() {
    try { if (window.__gbDebug && window.__gbDebug.items) return window.__gbDebug.items; } catch (e) {}
    return {};
}
function gbItemNameById(id) {
    const m = gbItemsMap();
    return (m[id] && m[id].name) || id;
}
function gbItemIconById(id, size) {
    try {
        if (window.__gbDebug && typeof window.__gbDebug.itemIcon === 'function') return window.__gbDebug.itemIcon(id, size);
    } catch (e) {}
    return '';
}
function gbHexListAll() {
    try { if (window.__gbDebug && window.__gbDebug.hexList) return window.__gbDebug.hexList.slice(); } catch (e) {}
    return [];
}

window._gbPoolTab = 'star1';

// 一张卡所属的所有羁绊(名称 + 配色 + 档位)
function gbTraitsOfCard(card) {
    const out = [];
    try {
        const traits = (window.__gbDebug && window.__gbDebug.traits) || null;
        if (!card || !traits) return out;
        Object.keys(traits).forEach(id => {
            const def = traits[id];
            let ok = false;
            try { ok = def.member ? !!def.member(card) : false; } catch (e) { ok = false; }
            if (card.id === 'normal_person') ok = true;   // 非常普通的人:视作所有羁绊成员
            if (ok) out.push({ name: def.name, color: def.color || '#7f8c8d', tiers: def.tiers || [] });
        });
    } catch (e) {}
    return out;
}

function gbPoolTabUI() {
    const tabs = document.getElementById('gbPoolTabs');
    if (!tabs) return;
    tabs.classList.remove('hidden');
    tabs.querySelectorAll('.gb-pool-tab').forEach(b => b.classList.toggle('active', b.dataset.pool === window._gbPoolTab));
}

function renderGbCardPool() {
    const totalEl = document.getElementById('totalCardCount');
    gbPoolTabUI();
    cardGrid.innerHTML = '';
    const tab = window._gbPoolTab || 'star1';
    if (tab === 'items') { renderGbItems(totalEl); return; }
    if (tab === 'hexes') { renderGbHexes(totalEl); return; }
    const star = tab === 'star2' ? 2 : (tab === 'star3' ? 3 : 1);
    const starName = star === 1 ? '一星' : (star === 2 ? '二星' : '三星');
    const pool = gbPoolList().slice().sort((a, b) => {
        const ca = gbCardCost(a), cb = gbCardCost(b);
        if (ca !== cb) return ca - cb;
        return (a.cost || 0) - (b.cost || 0);
    });
    if (totalEl) totalEl.textContent = '金铲铲卡池：' + pool.length + ' 张(' + starName + '数值)';
    pool.forEach(card => {
        const cost = gbCardCost(card);
        const st = gbCardStats(card, star);
        const cardElement = document.createElement('div');
        cardElement.className = 'card-item' + ((card.hero || card.rarity === 'gold') ? ' hero' : '') + (card.rainbow ? ' rainbow' : '') + ((card.rarity && card.rarity !== 'gold') ? ' rarity-' + card.rarity : '');
        cardElement.innerHTML = `
            ${card.artwork ? `<div class="card-artwork art-${card.artwork}"></div>` : ''}
            <div class="card-cost-badge">${cost}</div>
            <h4>${card.name}<span class="gb-star-tag">${star}★</span></h4>
            <div class="gb-pool-stats">攻 ${st.atk} · 血 ${st.hp}${card.armor ? ' · 甲 ' + card.armor : ''}</div>
            ${gbCardTraitsHTML(card)}
            <div class="card-actions"><button class="card-info-btn">信息</button></div>
        `;
        cardElement.querySelector('.card-info-btn').addEventListener('click', (e) => {
            e.stopPropagation();
            showGbCardInfo(card, star);
        });
        cardElement.addEventListener('click', () => {
            if (window.playCardSfx) window.playCardSfx();
            showGbCardInfo(card, star);
        });
        cardGrid.appendChild(cardElement);
    });
}

// 羁绊小标签(超过 4 个时折叠成 +N)
function gbCardTraitsHTML(card) {
    const list = gbTraitsOfCard(card);
    if (!list.length) return '<div class="gb-card-traits"><span class="gb-card-trait none">无羁绊</span></div>';
    const show = list.slice(0, 4).map(t =>
        '<span class="gb-card-trait" style="--tc:' + t.color + '" title="' +
        t.name + ' ' + (t.tiers || []).join('/') + '">' + t.name + '</span>'
    ).join('');
    const more = list.length > 4
        ? '<span class="gb-card-trait more" title="' + list.slice(4).map(t => t.name).join(' / ') + '">+' + (list.length - 4) + '</span>'
        : '';
    return '<div class="gb-card-traits">' + show + more + '</div>';
}

// 装备页:基础件在上,合成件在下,合成件显示配方
function renderGbItems(totalEl) {
    const list = gbItemListAll();
    const bases = list.filter(it => it.base);
    const combos = list.filter(it => it.recipe && !it.base);
    if (totalEl) totalEl.textContent = '金铲铲装备：' + bases.length + ' 基础 + ' + combos.length + ' 合成';
    bases.concat(combos).forEach(it => {
        const d = document.createElement('div');
        d.className = 'card-item gb-item-card' + (it.recipe && !it.base ? ' gb-item-combo' : '');
        const recipeTxt = (it.recipe && !it.base)
            ? '<div class="gb-item-recipe">合成：' + it.recipe.map(gbItemNameById).join(' + ') + '</div>'
            : '<div class="gb-item-recipe gb-item-base">基础装备</div>';
        d.innerHTML =
            '<div class="gb-item-head">' +
            '<span class="gb-item-icon" style="--ic:' + (it.color || '#7f8c8d') + '">' + gbItemIconById(it.id, 22) + '</span>' +
            '<span class="gb-item-title">' + it.name + '</span></div>' +
            '<div class="gb-item-desc">' + (it.desc || '') + '</div>' + recipeTxt;
        d.addEventListener('click', () => { if (window.playCardSfx) window.playCardSfx(); });
        cardGrid.appendChild(d);
    });
}

// 海克斯页:按白银 / 黄金 / 棱彩分组,显示效果
function renderGbHexes(totalEl) {
    const list = gbHexListAll();
    if (totalEl) totalEl.textContent = '金铲铲海克斯：' + list.length + ' 个';
    const tiers = [['silver', '白银'], ['gold', '黄金'], ['prism', '棱彩']];
    tiers.forEach(pair => {
        const tier = pair[0], name = pair[1];
        const sub = list.filter(x => x.tier === tier);
        if (!sub.length) return;
        const head = document.createElement('div');
        head.className = 'gb-hex-tier gb-hex-' + tier;
        head.textContent = name + ' 海克斯 · ' + sub.length + ' 个';
        cardGrid.appendChild(head);
        sub.forEach(hex => {
            const d = document.createElement('div');
            d.className = 'card-item gb-hex-card gb-hex-' + tier;
            d.innerHTML =
                '<div class="gb-hex-name">' + hex.name + '</div>' +
                '<div class="gb-hex-desc">' + (hex.desc || '') + '</div>';
            d.addEventListener('click', () => { if (window.playCardSfx) window.playCardSfx(); });
            cardGrid.appendChild(d);
        });
    });
}

// 金铲铲数值版卡牌信息(覆盖普通数值)
function showGbCardInfo(card, star) {
    showCardInfo(card);
    const st = gbCardStats(card, star || 1);
    try { cardAttack.textContent = st.atk; } catch (e) {}
    try {
        const hpLabel = document.querySelector('#cardHp').parentElement.querySelector('.label');
        if (hpLabel) hpLabel.textContent = '生命值(铲铲' + st.star + '星):';
        cardHp.textContent = st.hp + (card.armor ? ` (护甲 ${card.armor})` : '');
    } catch (e) {}
    try { cardCost.textContent = gbCardCost(card); } catch (e) {}
    try {
        const lbl = document.querySelector('#cardCost').parentElement.querySelector('.label');
        if (lbl) lbl.textContent = '铲铲费用:';
    } catch (e) {}
}

// 显示卡牌信息
function showCardInfo(card) {
    cardName.textContent = card.name;
    cardAttack.textContent = card.attack;
    cardMove.textContent = card.moveRange;

    // HP + 护甲
    const hpLabel = document.querySelector('#cardHp').parentElement.querySelector('.label');
    hpLabel.textContent = '生命值:';
    let hpText = `${card.hp}`;
    if (card.armor) hpText += `(护甲 ${card.armor})`;
    cardHp.textContent = hpText;

    // 攻击范围
    if (card.meleeAttack) {
        cardRange.textContent = `远:${card.attackRange}格 ${card.attack}伤  近:${card.meleeRange}格 ${card.meleeAttack}伤`;
    } else {
        cardRange.textContent = card.attackRange;
    }

    // 特殊属性汇集
    const features = [];
    if (card.critChance) features.push(`暴击 ${Math.round(card.critChance*100)}%`);
    if (card.rangedCrit) features.push('首次远程必暴击');
    if (card.armorPen) features.push(card.armorPen >= 999 ? '穿甲无限(真实伤害)' : '穿甲 ' + card.armorPen);
    if (card.splashRadius) features.push(`溅射 ${card.splashRadius}格`);
    if (card.chargeDamage) features.push(`冲锋≥${card.chargeMove}格 伤${card.chargeDamage}`);
    if (card.dodge) features.push('闪避');
    if (card.counterAttack) features.push(`反击${card.counterAttack}伤`+(card.counterBurn?`+燃烧3回合`:``));
    if (card.executionRange) features.push(`处决≤${card.executionRange}格`);
    if (card.summon) features.push('召唤亲卫队');
    if (card.oneShot) features.push('一次性');
    if (card.freeze) features.push('冰冻1回合');
    if (card.shinraRange) features.push(`神罗天征${card.shinraRange}格/万象天引`);
    if (card.aoeAttack) features.push('前方3格AoE+燃烧');
    if (card.madaraMaxEnergy) features.push(`能量${card.madaraMaxEnergy}格→天下无双/陨石`);
    if (card.kaiShurikenRange) features.push(`双攻/飞镖弹射${card.kaiShurikenMax}人+回血`);
    if (card.lineAttack) features.push(`直线3列射击/闪电链${card.chainDamage}伤`);
    if (card.hero) features.push('金卡');
    if (card.tankSpawn) features.push('召唤战车×2(攻3/护甲2/血6,限老太周围4格)');
    if (card.erin) features.push('双发连击/黄圈/计数技能/保命装');
    if (card.doomShroom) features.push('双击引爆:9×9爆炸7伤+留弹坑4回合');
    if (card.smallShroom) features.push('每回合限1个/不可移动');
    if (card.patroller) features.push('咬住敌人3回合不能移动');
    if (card.royalGuard) features.push('部署6卫兵/3伤护盾/移动≥3冲锋翻倍');
    if (card.prince) features.push('攻击上限每回合最多+1(移动≤2格触发,永久叠加至5)/双击召唤皇家护卫冲锋(3×6推敌+3伤)');
    if (card.littleSnowflake) features.push('敌人被冰冻时永久+2攻/+2血(无上限)');
    if (card.meleeDiagonal) features.push('近战含斜向');
    if (card.id === 'ice_shooter') features.push('不可移动·攻击附带冰冻(敌人1回合无法行动)');
    if (card.glacierShroom) features.push('不可移动·双击/死亡:全屏冰冻1回合+1伤,双击自毁');
    if (card.beautyVine) features.push('不可移动·为大本营承担所有伤害(多株按出现顺序)');
    if (card.beeMedic) features.push('双击技能栏:激素枪/蜂巢烟雾弹/烟幕/专业救援');
    if (card.nurseGiant) features.push('造成伤害等量治疗己方大本营');
    if (card.supernovaGiant) features.push('击杀敌人时秒杀场上所有同种敌人');
    if (card.zeppelin) features.push('空中单位·双击技能栏(高爆炸弹/燃烧弹/金属飞镖)·亡语5×5爆炸10伤+火场·打出后冷却3回合');
    if (card.hashirama) features.push('普攻2伤/攻距2·双击技能栏(木人5×5蓝光柱/树界镇压/火之意志)·能量≥4时技能升级');
    if (card.hogRider) features.push('只能攻击建筑/大本营');
    if (card.golem) features.push('死亡分裂小石人·只能攻击建筑/大本营');
    if (card.royalGiant) features.push('只能攻击建筑/大本营,攻击时5×5冲击波:击退1格+1伤');
    if (card.eliteKnight) features.push('7×7法阵嘲讽+3伤护盾');
    if (card.fisherman) features.push('双击拉敌人到身前+可再普攻');
    if (card.spell) {
        if (card.rage) features.push(`法术·狂暴:${card.rageRadius*2+1}×${card.rageRadius*2+1}友军攻+${card.rageAttack}/移+${card.rageMove}`);
        else if (card.log) features.push(`法术·滚木:竖向3×${card.logRange}滚动 ${card.logDamage}伤穿甲${card.logPen}+击退`);
        else if (card.leftover) features.push('法术·剩饭:选友军攻+1/血+1永久');
        else if (card.stoneWall) features.push('法术·石墙:友军下回合无敌');
        else if (card.bigLightning) features.push(`法术·大闪电:7×7内血最高${card.lgtCount}敌 ${card.lgtDamage}伤`);
        else if (card.jadeBreak) features.push('法术·玉碎:友军攻+4/穿甲+1/血+4/移+3,回合结束阵亡');
        else if (card.spellDamage || card.baseDamage) {
            const _r = (card.spellRadius || 1) * 2 + 1;
            features.push(`法术·${_r}×${_r}范围${card.spellDamage || 0}伤${card.baseDamage ? '/基地' + card.baseDamage + '伤' : ''}`);
        }
    }
    if (card.yogg) features.push('混沌统治/诱引狂乱/触须攒聚/用完才能普攻');
    if (card.yoggSaron) features.push('登场:每用法术随机放1个');
    if (card.chaosTentacle) features.push('部署自动释放随机法术');
    if (card.reynoldsHeal) features.push('登场大本营回满');
    if (card.magicShield) features.push('法术·魔盾:友军免疫法术伤害/效果');
    if (card.heal) features.push(`法术·治疗:3×3友军回${card.healAmount}血+1移`);
    if (card.evilMoon) features.push('法术·邪月:8队友变高费卡');
    if (card.shieldSpell) features.push(`法术·护盾:友军+${card.shieldAmount}伤护盾`);
    if (card.eagleArtillery) features.push('建筑·天鹰:敌方耗30能量开启/全图3炮');
    if (card.dirtyRat) features.push('打出召唤敌方牌库随机卡');
    if (card.crog) features.push('己方回合末敌方攻/血变1永久');
    if (card.yoggFate) features.push('释放10个法术转动命运之轮');
    if (card.lvbu) features.push('三技能栏/真伤附魔/低血增伤30%');
    if (card.missileLaunch) features.push('法术·导弹:消灭攻≥5敌人');
    if (card.crazyCannon) features.push('每回合直击基地一次+普攻一次');
    if (card.rollingStone) features.push('法术·滚石:消灭攻≤2敌人');
    if (card.viralSpread) features.push('法术·病传:全友军狂热+攻/血+1');
    if (card.guyDeathGate) features.push('冲撞4次/夕象伍足/爆衣夜凯');
    if (card.milk) features.push('法术·牛奶:清除队友负面状态');

    const costLabel = document.querySelector('#cardCost').parentElement.querySelector('.label');
    if (features.length > 0) {
        costLabel.textContent = '特性:';
        cardCost.textContent = `💰${card.reviveCarrot ? '?' : card.cost}  |  ${features.join(' · ')}`;
    } else {
        costLabel.textContent = '能量花费:';
        cardCost.textContent = card.reviveCarrot ? '?' : card.cost;
    }

    cardInfoPanel.classList.remove('hidden');

    // 卡牌介绍
    const descEl = document.getElementById('cardDesc');
    if (card.description && descEl) {
        descEl.textContent = card.description + (card.leisiSpawn ? '(亲卫队×4:盾兵攻2/血4/护甲2,步兵攻3/血3/护甲1,射程5/移动4)' : '') + (card.copSpawn ? '(双击出警×4:远程攻4/射程6,近战攻2/穿甲1,护甲1/移动7,回合结束回警车+回1血)' : '') + (card.windForm ? '(攻击命中形成风阵:5×5范围,友军+4移动/敌军-3移动,持续4回合,不可叠加)' : '');
        descEl.style.display = '';
    } else if (descEl) {
        descEl.style.display = 'none';
    }
}

// 显示单位信息(双击棋盘上的单位)
function showUnitInfo(unit, keepSelection) {
    // 查看信息不残留选中(防止关闭信息框后再点击被误判为双击触发技能);单击卡牌时保留选中与高亮
    if (!keepSelection && gameState.selectedUnit) {
        clearHighlights();
        gameState.selectedUnit = null;
    }
    const used = gameState.moveUsed[unit.id] || 0;
    const windMod = getWindMoveMod(unit) + (unit.erinMoveBonus||0);
    const remaining = Math.max(0, unit.moveRange - used + windMod - (unit._hashiSlow||0));

    cardName.textContent = unit.name;
    cardAttack.textContent = unit.attack;
    cardHp.textContent = `${unit.currentHp} / ${unit.maxHp}`;
    cardMove.textContent = `${unit.moveRange}(剩余 ${remaining})` + (windMod ? (windMod > 0 ? ` [风阵+${windMod}]` : ` [风阵${windMod}]`) : '');

    // 攻击范围信息
    if (unit.meleeAttack) {
        cardRange.textContent = `远:${unit.attackRange}格 ${unit.attack}伤  近:${unit.meleeRange}格 ${unit.meleeAttack}伤`;
    } else {
        cardRange.textContent = unit.attackRange;
    }
    cardCost.textContent = gameState.attackedUnits.has(unit.id) ? '已攻击' : '可攻击';

    // 状态区:护甲 / 冲锋 / 暴击
    const statContainer = document.querySelector('#cardCost').parentElement;
    const labelEl = statContainer.querySelector('.label');
    const extras = [];
    if (unit.armor) extras.push(`护甲:${unit.armor}`);
    if (unit.chargeDamage) extras.push(`冲锋 ≥${unit.chargeMove}格 伤${unit.chargeDamage}`);
    if (unit.rangedCrit) extras.push(`远程首击暴击×2`);
    if (unit.critChance) extras.push(`远程 ${Math.round(unit.critChance*100)}% 暴击`);
    if (unit.armorPen) extras.push(`穿甲:${unit.armorPen}`);
    if (unit.splashRadius) extras.push(`溅射:${unit.splashRadius}格`);
    if (unit.frozen) extras.push('❄冻结中');
    if (unit.burnTurns > 0) extras.push(`🔥燃烧 ${unit.burnTurns}回合`);
    if (extras.length > 0) {
        labelEl.textContent = '特性:';
        cardCost.textContent = extras.join(' | ');
    } else {
        labelEl.textContent = '状态:';
    }

    cardInfoPanel.classList.remove('hidden');
}

// 添加到出战卡组
function addToBattleDeck(card) {
    // 限制卡组大小(最多10张)
    if (gameState.battleDeck.length >= 10) {
        alert('出战卡组已满(最多10张)');
        return;
    }

    // 每种卡只能带一张(彩卡可以带多张不同的,但同一张不能重复)
    const alreadyHasCard = gameState.battleDeck.some(c => c.id === card.id);
    if (alreadyHasCard) {
        alert('每种卡只能带一张!');
        return;
    }

    gameState.battleDeck.push({ ...card, _cd: 0 });
    gameState.battleDeck.sort((a, b) => (a.cost || 0) - (b.cost || 0));
    updateBattleDeckDisplay();

    // 关闭信息面板
    cardInfoPanel.classList.add('hidden');
}

// 更新出战卡组显示
function updateBattleDeckDisplay() {
    deckCount.textContent = gameState.battleDeck.length;
    // 平均能量花费 = 10 张卡花费总和 / 10(复活萝卜按 0 计算)
    const _avgSum = (gameState.battleDeck || []).reduce((a, c) => a + (c.reviveCarrot ? 0 : (c.cost || 0)), 0);
    const _avgEl = document.getElementById('deckAvgCost');
    if (_avgEl) _avgEl.textContent = (_avgSum / 10).toFixed(1);

    deckList.innerHTML = '';

    // 通用:卡牌放进槽位,角标与叉子挂在槽位上(像卡包一样压在卡牌边缘)
    function buildSlot(cardHtml, opts) {
        const slot = document.createElement('div');
        slot.className = 'deck-slot';
        const cardEl = document.createElement('div');
        cardEl.className = opts.cardClass;
        cardEl.innerHTML = cardHtml;
        slot.appendChild(cardEl);
        if (opts.badge !== undefined && opts.badge !== null) {
            const b = document.createElement('div');
            b.className = 'card-cost-badge';
            b.textContent = opts.badge;
            slot.appendChild(b);
        }
        if (opts.onRemove) {
            const rm = document.createElement('button');
            rm.className = 'remove-btn';
            rm.textContent = '×';
            rm.title = opts.removeTitle || '移除';
            rm.addEventListener('click', (e) => { e.stopPropagation(); opts.onRemove(rm); });
            slot.appendChild(rm);
        }
        return slot;
    }

    // 英雄卡:单独一张钻卡展示在卡组最前
    if (gameState.heroCard) {
        const hc = gameState.heroCard;
        const html = `
            ${hc.artwork ? `<div class="card-artwork art-${hc.artwork}"></div>` : `<div class="card-artwork"></div>`}
            <h4>${hc.name}</h4>
            <div class="deck-card-stats">英雄 · 血${hc.hp || 0} · 移${hc.moveRange || 0}</div>
        `;
        const slot = buildSlot(html, {
            cardClass: 'battle-deck-card deck-card-visual diamond hero-slot',
            badge: null,
            onRemove: () => {
                gameState.heroCard = null;
                updateBattleDeckDisplay();
                if (typeof renderHeroGrid === "function") renderHeroGrid();
            }
        });
        deckList.appendChild(slot);
    }

    if (gameState.battleDeck.length === 0 && !gameState.heroCard) {
        deckList.innerHTML = '<p style="color: #7f8c8d;">点击左侧卡牌添加到出战卡组</p>';
        return;
    }

    gameState.battleDeck.forEach((card, index) => {
        const cardClass = 'battle-deck-card deck-card-visual' +
            (card.rainbow ? ' rainbow' : '') +
            ((card.hero || card.rarity === 'gold') ? ' hero' : '') +
            ((card.rarity && card.rarity !== 'gold') ? ' rarity-' + card.rarity : '');

        const stats = card.spell
            ? '法术卡'
            : '攻' + (card.attack || 0) + ' · 血' + (card.hp || 0) + (card.armor ? ' · 甲' + card.armor : '');
        const html = `
            ${card.artwork ? `<div class="card-artwork art-${card.artwork}"></div>` : `<div class="card-artwork"></div>`}
            <h4>${card.name}</h4>
            <div class="deck-card-stats">${stats}</div>
        `;
        const slot = buildSlot(html, {
            cardClass: cardClass,
            badge: card.reviveCarrot ? '?' : card.cost,
            onRemove: (rm) => {
                rm.textContent = '已移除';
                rm.disabled = true;
                setTimeout(() => { removeFromBattleDeck(index); }, 400);
            }
        });
        deckList.appendChild(slot);
    });
}

// 从出战卡组移除
function removeFromBattleDeck(index) {
    gameState.battleDeck.splice(index, 1);
    gameState.battleDeck.sort((a, b) => (a.cost || 0) - (b.cost || 0));
    updateBattleDeckDisplay();
    renderCardCollection();
}

// 切换卡包标签页
function switchTab(tabName) {
    const isCollection = tabName === 'collection';
    const isHero = tabName === 'hero';
    cardCollectionTab.classList.toggle('active', isCollection);
    heroTab.classList.toggle('active', isHero);
    battleDeckTab.classList.toggle('active', !isCollection && !isHero);
    cardCollection.classList.toggle('hidden', !isCollection);
    heroCards.classList.toggle('hidden', !isHero);
    battleDeck.classList.toggle('hidden', isCollection || isHero);
    if (tabName === 'deck' && typeof updateBattleDeckDisplay === 'function') updateBattleDeckDisplay();
    // 关闭信息面板
    cardInfoPanel.classList.add('hidden');
}

// 英雄卡列表
function renderHeroGrid() {
    const grid = document.getElementById('heroGrid');
    if (!grid) return;
    grid.innerHTML = '';
    const heroes = (gameState.cardCollection || cardLibrary).filter(c => c.heroUnit);
    heroes.forEach(card => {
        const el = document.createElement('div');
        el.className = 'card-item diamond';
        const selected = gameState.heroCard && gameState.heroCard.id === card.id;
        el.innerHTML = `
            ${card.artwork ? `<div class="card-artwork art-${card.artwork}"></div>` : ''}
            <h4>${card.name}</h4>
            <div class="card-actions">
                <button class="card-info-btn">信息</button>
                <button class="card-add-btn"${selected ? ' disabled' : ''}>${selected ? '已出战' : '出战'}</button>
            </div>
        `;
        el.querySelector('.card-info-btn').addEventListener('click', (e) => { e.stopPropagation(); showCardInfo(card); });
        el.querySelector('.card-add-btn').addEventListener('click', (e) => {
            e.stopPropagation();
            gameState.heroCard = card;
            renderHeroGrid();
            if (typeof updateBattleDeckDisplay === 'function') updateBattleDeckDisplay();
            showHeroDeployText({ row: gameState.currentTurn === 'red' ? 26 : 1, col: 11 }, '英雄已出战', '#f1c40f', 1200);
        });
        el.addEventListener('click', () => showCardInfo(card));
        grid.appendChild(el);
    });
    const info = document.getElementById('heroPickInfo');
    if (info) info.textContent = gameState.heroCard ? ('当前出战英雄:' + gameState.heroCard.name) : '尚未选择英雄';
}

// 英雄:在大本营内时加金色描边
function updateHeroBaseClass(unit) {
    if (!unit || !unit.heroUnit) return;
    const el = document.querySelector('.unit[data-unit-id="' + unit.id + '"]');
    if (!el) return;
    const inOwnBase = (unit.team === 'red' && isRedBase(unit.row, unit.col)) || (unit.team === 'blue' && isBlueBase(unit.row, unit.col));
    el.classList.toggle('hero-in-base', !!inOwnBase);
}

// ===== 朵莉亚 =====
function openDoriaSkillModal(u) {
    if (!u || u._removing) return;
    gameState._doriaSelected = u;
    const b1 = document.getElementById('doriaSkill1Btn');
    const b2 = document.getElementById('doriaSkill2Btn');
    const b3 = document.getElementById('doriaSkill3Btn');
    if (b1) b1.disabled = !!u._doriaS1Used;
    if (b2) b2.disabled = !!u._doriaS2Used;
    if (b3) {
        const cd = u._doriaS3Cd || 0;
        b3.textContent = cd > 0 ? ('天籁 (冷却 ' + cd + ')') : '天籁';
        b3.disabled = cd > 0;
    }
    const m = document.getElementById('doriaSkillModal');
    if (m) m.classList.remove('hidden');
}
function closeDoriaSkillModal() {
    const m = document.getElementById('doriaSkillModal');
    if (m) m.classList.add('hidden');
    gameState._doriaSelected = null;
}

// 一技能 · 欢歌:4 段水波逐段扩散,每段对范围内敌人 1 伤
function doriaSong(u) {
    if (!u || u._removing) return;
    if (u._doriaS1Used) { showHeroDeployText(u, '本回合已使用', '#888888', 900); return; }
    if (u.team !== gameState.currentTurn) return;
    u._doriaS1Used = true;
    closeDoriaSkillModal();
    sendSkillFx("doriaSong", u);
    const radii = [1, 1.6, 2, 2];
    const inPool = isDoriaInOwnPool(u);
    radii.forEach((rad, i) => {
        setTimeout(() => {
            if (u._removing) return;
            showDoriaWave(u, rad / 2, i);
            const hitR = Math.min(2, Math.ceil(rad - 0.001));
            gameState.units.slice().forEach(e => {
                if (e.team === u.team || e.ghost || e._removing || e.currentHp <= 0) return;
                if (Math.max(Math.abs(e.row - u.row), Math.abs(e.col - u.col)) > hitR) return;
                e.currentHp -= 1;
                updateUnitHp(e);
                if (e.currentHp <= 0) removeUnit(e);
            });
            // 最后一段:在水池中释放时,3 格内敌人连锁击退 1 格
            if (i === radii.length - 1 && inPool) {
                gameState.units.slice().forEach(e => {
                    if (e.team === u.team || e.ghost || e._removing || e.building) return;
                    const d = Math.max(Math.abs(e.row - u.row), Math.abs(e.col - u.col));
                    if (d === 0 || d > 3) return;
                    const dr = Math.sign(e.row - u.row), dc = Math.sign(e.col - u.col);
                    chainPush(e, dr, dc, new Set());
                });
            }
            syncOnlineNow();
        }, i * 260);
    });
}

// 水波视觉:一圈向外扩散的蓝色波纹
function showDoriaWave(u, scale, idx) {
    const board = document.getElementById('gameBoard');
    if (!board) return;
    const el = document.createElement('div');
    el.className = 'doria-wave';
    const size = 5 * cellW * scale;
    el.style.width = size + "px";
    el.style.height = (5 * cellH * scale) + "px";
    el.style.left = (u.col * cellW + cellW / 2) + "px";
    el.style.top = (u.row * cellH + cellH / 2) + "px";
    el.style.animationDelay = (idx * 0.02) + "s";
    board.appendChild(el);
    setTimeout(() => { if (el.parentNode) el.remove(); }, 620);
}

// 二技能 · 逐浪:进入选格模式
function doriaLeapMode(u) {
    if (!u || u._removing) return;
    if (u._doriaS2Used) { showHeroDeployText(u, '本回合已使用', '#888888', 900); return; }
    if (u.team !== gameState.currentTurn) return;
    closeDoriaSkillModal();
    gameState._doriaLeapMode = true;
    gameState.selectedUnit = u;
    clearHighlights();
    for (let r = u.row - 4; r <= u.row + 4; r++) {
        for (let c = u.col - 4; c <= u.col + 4; c++) {
            if (!isValidPosition(r, c)) continue;
            if (Math.max(Math.abs(r - u.row), Math.abs(c - u.col)) > 4) continue;
            gameState.board[r][c].classList.add('pierce-target');
        }
    }
}
function doriaLeap(u, row, col) {
    gameState._doriaLeapMode = false;
    if (u && !u._removing) u._doriaS2Used = true;
    clearHighlights();
    if (!u || u._removing) return;
    // 目标格有敌人则挤开
    const occ = gameState.units.find(x => x.id !== u.id && x.row === row && x.col === col && !x._removing);
    if (occ) {
        let best = null, bd = Infinity;
        for (let rr = 0; rr < BOARD_ROWS; rr++) {
            for (let cc = 0; cc < BOARD_COLS; cc++) {
                if (rr === row && cc === col) continue;
                if (isBlueBase(rr, cc) || isRedBase(rr, cc)) continue;
                if (gameState.units.some(x => x.row === rr && x.col === cc)) continue;
                const d = Math.abs(rr - row) + Math.abs(cc - col);
                if (d < bd) { bd = d; best = { row: rr, col: cc }; }
            }
        }
        if (best) { occ.row = best.row; occ.col = best.col; renderUnit(occ); }
    }
    const fromRow = u.row, fromCol = u.col;
    const oldCell = gameState.board[u.row][u.col];
    const el = oldCell.querySelector('.unit[data-unit-id="' + u.id + '"]') || oldCell.querySelector(".unit");
    if (el) { if (el.parentNode) el.parentNode.removeChild(el); }
    u.row = row; u.col = col;
    renderUnit(u);
    const nel = gameState.board[row][col].querySelector(".unit");
    if (nel) slideUnitElement(nel, fromRow, fromCol, row, col);
    createDoriaPool(u, row, col);
    sendSkillFx("doriaLeap", u, row, col);
    syncOnlineNow();
}

// 水池
function createDoriaPool(u, row, col) {
    if (!gameState.doriaPools) gameState.doriaPools = [];
    gameState.doriaPools = gameState.doriaPools.filter(p => p.ownerId !== u.id);
    gameState.doriaPools.push({ row: row, col: col, team: u.team, ownerId: u.id });
    renderDoriaPools();
}
function isDoriaInOwnPool(u) {
    if (!u || !gameState.doriaPools) return false;
    return gameState.doriaPools.some(p => p.team === u.team && Math.abs(u.row - p.row) <= 1 && Math.abs(u.col - p.col) <= 1);
}
function renderDoriaPools() {
    document.querySelectorAll(".doria-pool").forEach(e => e.remove());
    (gameState.doriaPools || []).forEach(p => {
        for (let dr = -1; dr <= 1; dr++) {
            for (let dc = -1; dc <= 1; dc++) {
                const r = p.row + dr, c = p.col + dc;
                if (!isValidPosition(r, c)) continue;
                const cell = gameState.board[r] && gameState.board[r][c];
                if (!cell) continue;
                const el = document.createElement('div');
                el.className = 'doria-pool';
                cell.appendChild(el);
            }
        }
    });
}
// 每回合:池内友军回 1 血;离开水池的池子维持 1 回合后消失
function tickDoriaPools() {
    if (!gameState.doriaPools || !gameState.doriaPools.length) return;
    gameState.doriaPools.forEach(p => {
        const owner = gameState.units.find(x => x.id === p.ownerId && !x._removing);
        const ownerIn = owner && Math.abs(owner.row - p.row) <= 1 && Math.abs(owner.col - p.col) <= 1;
        gameState.units.forEach(u => {
            if (u._removing || u.team !== p.team) return;
            if (Math.abs(u.row - p.row) > 1 || Math.abs(u.col - p.col) > 1) return;
            if (u.currentHp <= 0 || u.currentHp >= u.maxHp) return;
            u.currentHp = Math.min(u.maxHp, u.currentHp + 1);
            updateUnitHp(u);
            showCritText(u.row, u.col, '+1');
        });
        if (!owner) { p.gone = true; return; }
        if (ownerIn) { p.turnsLeft = undefined; }
        else { p.turnsLeft = (p.turnsLeft === undefined) ? 1 : p.turnsLeft - 1; if (p.turnsLeft < 1) p.gone = true; }
    });
    gameState.doriaPools = gameState.doriaPools.filter(p => !p.gone);
    renderDoriaPools();
}

// 三技能 · 天籁:清空 6 格内友军的技能与卡牌冷却
function doriaHeavenMode(u) {
    if (!u || u._removing) return;
    if ((u._doriaS3Cd || 0) > 0) return;
    closeDoriaSkillModal();
    gameState._doriaHeavenMode = true;
    gameState.selectedUnit = u;
    clearHighlights();
    gameState.units.forEach(e => {
        if (e.team !== u.team || e.ghost || e._removing) return;
        if (Math.max(Math.abs(e.row - u.row), Math.abs(e.col - u.col)) > 6) return;
        gameState.board[e.row][e.col].classList.add('sasuke-ult-target');
    });
}
function doriaHeavenCast(u, target) {
    gameState._doriaHeavenMode = false;
    if (!u || u._removing || (u._doriaS3Cd || 0) > 0) { clearHighlights(); return; }
    clearHighlights();
    if (!u || !target) return;
    let maxCd = 0;
    // 扫描该单位所有冷却类字段(Cd / Cooldown 结尾的数字)一并清零
    Object.keys(target).forEach(k => {
        if (/(Cd|Cooldown)$/.test(k) && typeof target[k] === "number" && target[k] > 0) {
            maxCd = Math.max(maxCd, target[k]);
            target[k] = 0;
        }
    });
    // 技能使用标记:清空后本回合可再次使用
    const skillUsedFlags = ["_doriaS1Used", "_doriaS2Used", "_banshoUsed", "_beeS1Used", "_beeS2Used", "_beeS4Used",
        "_charSkillUsed", "_gbS1Used", "_gbS2Used", "_guyElephantUsed", "_haiyueS2Used", "_hashiS1Used", "_hashiS2Used",
        "_hashiS3Used", "_lvbuS1Used", "_lvbuS2Used", "_lvbuS3Used", "_madaraS1Used", "_madaraS1Stage2Used",
        "_madaraS2Used", "_madaraStompUsed", "_shinraUsed", "_solveSkillsUsed", "_solveSpecialUsed", "_stormS1Used",
        "_stormS2Used", "_tyS2Used", "_yjS1Used", "_yjS2Used", "_yoggSkill1Used", "_yoggSkill2Used", "_yoggSkill3Used",
        "_yoggSkillUsedThisTurn", "_agentSleepUsed", "_shadowUsed"];
    skillUsedFlags.forEach(k => { if (target[k]) { target[k] = false; maxCd = Math.max(maxCd, 1); } });
    // 弹药类技能:补满次数
    const ammoFull = { _gbS3Left: 6, _haiyueOrbsLeft: 3, haiyueS1Charges: 3 };
    Object.keys(ammoFull).forEach(k => {
        if (typeof target[k] === "number" && target[k] < ammoFull[k]) { target[k] = ammoFull[k]; maxCd = Math.max(maxCd, 1); }
    });
    const deckCard = (gameState.battleDeck || []).find(c => c.id === target.cardId);
    if (deckCard && deckCard._cd > 0) { maxCd = Math.max(maxCd, deckCard._cd); deckCard._cd = 0; }
    if (maxCd > 0) {
        u._doriaS3Cd = Math.max(u._doriaS3Cd || 0, maxCd);
        showHeroDeployText(target, '冷却已清空', '#5ac8ff', 1200);
        showCritText(u.row, u.col, '冷却 ' + maxCd);
    } else {
        showHeroDeployText(target, '没有可清空的冷却', '#888888', 1200);
    }
    sendSkillFx("doriaHeaven", u, target.row, target.col);
    syncOnlineNow();
}

// 部署时自带能量:头顶有能量条的单位开局+2格
function grantStartEnergy(u) {
    if (!u) return;
    const pairs = [["madaraEnergy","madaraMaxEnergy"],["hashiEnergy","hashiMaxEnergy"],["painEnergy","painMaxEnergy"],["sasukeEnergy","sasukeMaxEnergy"],["solveEnergy","solveMaxEnergy"],["guyEnergy","guyMaxEnergy"]];
    pairs.forEach(([cur, max]) => {
        if (typeof u[max] === "number" && u[max] > 0) {
            u[cur] = Math.min(u[max], Math.max(u[cur] || 0, 2));
        }
    });
}

// 英雄技能:大守护者 · 永恒书卷
function guardianShieldMode(unit) {
    if (!unit || unit._removing) return;
    if (unit._guardianUsed) { showHeroDeployText(unit, "本回合已使用", "#888888", 900); return; }
    if (unit.team !== gameState.currentTurn) return;
    const curE = unit.team === "red" ? gameState.redEnergy : gameState.blueEnergy;
    if (curE < 3) { showHeroDeployText(unit, "能量不足(需3点)", "#e74c3c", 1200); return; }
    closeHeroSkillModal();
    gameState._guardianMode = unit.id;
    gameState.selectedUnit = unit;
    clearHighlights();
    gameState.units.forEach(u => {
        if (u.team !== unit.team || u.ghost || u._removing) return;
        gameState.board[u.row][u.col].classList.add('sasuke-ult-target');
    });
}
function guardianCastShield(unit, target) {
    gameState._guardianMode = null;
    clearHighlights();
    if (!unit || !target || target._removing) return;
    if (unit.team !== gameState.currentTurn) return;
    const curE = unit.team === "red" ? gameState.redEnergy : gameState.blueEnergy;
    if (curE < 3) return;
    if (unit.team === "red") gameState.redEnergy -= 3;
    else gameState.blueEnergy -= 3;
    updateEnergyDisplay();
    unit._guardianUsed = true;
    applyDivineShield(target);
    sendSkillFx("divineShield", unit, target.row, target.col);
    syncOnlineNow();
}
// 圣光:期间免疫所有伤害(生命值只能上升不能下降)
function applyDivineShield(u) {
    if (!u || u._removing) return;
    if (u._divineShield) { showHeroDeployText(u, "已受守护", "#f1c40f", 900); return; }
    let hpVal = u.currentHp;
    Object.defineProperty(u, "currentHp", {
        get() { return hpVal; },
        set(v) { if (u._divineShield && v < hpVal) return; hpVal = v; },
        enumerable: true,
        configurable: true
    });
    u._divineShield = true;
    const el = document.querySelector('.unit[data-unit-id="' + u.id + '"]');
    if (el) el.classList.add('divine-shield');
    showHeroDeployText(u, '永恒书卷', '#f7d774', 1400);
}
function clearDivineShield(u) {
    if (!u || !u._divineShield) return;
    const cur = u.currentHp;
    u._divineShield = false;
    Object.defineProperty(u, "currentHp", { value: cur, writable: true, enumerable: true, configurable: true });
    const el = document.querySelector('.unit[data-unit-id="' + u.id + '"]');
    if (el) el.classList.remove('divine-shield');
}

// 英雄技能:希特勒 · 闪击
function heroBlitz(unit) {
    if (!unit || unit._removing) return;
    if (unit._blitzUsed) { showHeroDeployText(unit, "本回合已使用", "#888888", 900); return; }
    if (unit.team !== gameState.currentTurn) return;
    const team = unit.team;
    const curE = team === "red" ? gameState.redEnergy : gameState.blueEnergy;
    if (curE < 1) { showHeroDeployText(unit, "能量不足(需1点)", "#e74c3c", 1200); return; }
    const pool = (gameState.battleDeck || []).filter(c => c && !c.heroUnit && c.cost > 0);
    if (!pool.length) { showHeroDeployText(unit, "没有可减费的卡牌", "#888888", 1000); return; }
    unit._blitzUsed = true;
    if (team === "red") gameState.redEnergy = Math.max(0, gameState.redEnergy - 1);
    else gameState.blueEnergy = Math.max(0, gameState.blueEnergy - 1);
    updateEnergyDisplay();
    const pick = pool[Math.floor(Math.random() * pool.length)];
    pick._blitzDiscount = 2;
    showHeroDeployText(unit, "闪击", "#f1c40f", 1400);
    if (typeof updateDeployModalCards === "function" && !document.getElementById("deployModal").classList.contains("hidden")) updateDeployModalCards();
    syncOnlineNow();
}
// 取卡牌当前实际花费(含闪击减费)
function cardRealCost(card) {
    if (!card) return 0;
    let c = card.cost || 0;
    if (card._blitzDiscount) c = Math.max(0, c - card._blitzDiscount);
    return c;
}
// 清除某方卡组的闪击减费
function clearBlitzDiscount(team) {
    (gameState.battleDeck || []).forEach(c => { if (c && c._blitzDiscount) delete c._blitzDiscount; });
}

// 英雄技能栏
function openHeroSkillModal(unit) {
    if (!unit || unit._removing) return;
    gameState._heroSelected = unit;
    const title = document.getElementById('heroSkillTitle');
    const list = document.getElementById('heroSkillList');
    if (!list) return;
    if (title) title.textContent = unit.name + ' · 技能';
    list.innerHTML = "";
    const team = unit.team;
    const curE = team === 'red' ? gameState.redEnergy : gameState.blueEnergy;
    const skills = [];
    if (unit.chiang) skills.push({ name: '金圆券补贴', cost: 2, tip: '本回合+5能量,下个己方回合少3点', used: !!unit._subsidyUsed, noEnergy: curE < 2 });
    if (unit.hitler) skills.push({ name: '闪击', cost: 1, tip: '随机一张卡本回合少2费,打出或回合结束恢复', used: !!unit._blitzUsed, noEnergy: curE < 1 });
    if (unit.guardian) skills.push({ name: '永恒书卷', cost: 3, tip: '友军免疫所有伤害直到敌方回合结束', used: !!unit._guardianUsed, noEnergy: curE < 3 });
    skills.forEach(sk => {
        const btn = document.createElement('button');
        btn.className = 'skill-btn';
        btn.textContent = sk.name + ' (' + sk.cost + '能量)';
        btn.disabled = sk.used || sk.noEnergy;
        const tip = document.createElement("div");
        tip.style.cssText = 'color:#7f8c8d;font-size:0.8rem;margin:2px 0 10px;';
        tip.textContent = sk.used ? "本回合已使用" : (sk.noEnergy ? "能量不足(需" + sk.cost + "点)" : sk.tip);
        btn.addEventListener('click', () => { closeHeroSkillModal(); heroUseSkill(unit); });
        list.appendChild(btn);
        list.appendChild(tip);
    });
    const m = document.getElementById('heroSkillModal','doriaSkillModal');
    if (m) m.classList.remove('hidden');
}
function closeHeroSkillModal() {
    const m = document.getElementById('heroSkillModal','doriaSkillModal');
    if (m) m.classList.add('hidden');
    gameState._heroSelected = null;
}

// 英雄技能:蒋介石 · 金圆券补贴
function heroUseSkill(unit) {
    if (!unit || unit._removing) return;
    if (unit.hitler) { heroBlitz(unit); return; }
    if (unit.guardian) { guardianShieldMode(unit); return; }
    if (unit.chiang) {
        if (unit._subsidyUsed) { showHeroDeployText(unit, "本回合已使用", "#888888", 900); return; }
        if (unit.team !== gameState.currentTurn) { showHeroDeployText(unit, "不是己方回合", "#888888", 900); return; }
        const team = unit.team;
        const curE = team === "red" ? gameState.redEnergy : gameState.blueEnergy;
        // 技能需要 2 点能量,不够则无法使用
        if (curE < 2) { showHeroDeployText(unit, "能量不足(需2点)", "#e74c3c", 1200); return; }
        unit._subsidyUsed = true;
        const maxE = team === "red" ? (gameState.redMaxEnergy || gameState.maxEnergy) : (gameState.blueMaxEnergy || gameState.maxEnergy);
        // 先支付 2 点,再获得 5 点
        if (team === "red") gameState.redEnergy = Math.min(maxE, Math.max(0, gameState.redEnergy - 2) + 5);
        else gameState.blueEnergy = Math.min(maxE, Math.max(0, gameState.blueEnergy - 2) + 5);
        if (!gameState._energyDebt) gameState._energyDebt = { red: 0, blue: 0 };
        gameState._energyDebt[team] = (gameState._energyDebt[team] || 0) + 3;
        updateEnergyDisplay();
        showHeroDeployText(unit, "金圆券补贴", "#f1c40f", 1500);
        syncOnlineNow();
    }
}

// 英雄血量护盾:任何攻击/技能/持续伤害/秒杀都削不掉英雄的血量,
// 只有大本营结算(疯狂大炮打基地)走 heroHpOverride 才能改。
function applyHeroHpShield(u) {
    if (!u || u._heroHpShielded) return;
    u._heroHpShielded = true;
    let _hp = u.currentHp;
    Object.defineProperty(u, 'currentHp', {
        configurable: true, enumerable: true,
        get() { return _hp; },
        set(v) {
            if (!(typeof v === 'number') || isNaN(v)) return;
            if (v < _hp && !u._heroDmgAllowed) return; // 降血一律拦下
            _hp = v;
        }
    });
}
// 唯一放行口:大本营/英雄血量结算
function heroHpOverride(u, v) {
    if (!u) return;
    u._heroDmgAllowed = true;
    try { u.currentHp = v; } finally { u._heroDmgAllowed = false; }
}

// 英雄:免疫所有负面状态(冰冻/燃烧/凋零/中毒/眩晕/树缠/击倒/睡眠/黑棒/致盲)
function clearHeroDebuffs(u) {
    if (!u || !u.heroUnit || u._removing) return;
    u.burnTurns = 0; u.burnDamage = 0;
    u.poisonTurns = 0; u.poisonLevel = 0; u.poisonHits = 0;
    u.witherTurns = 0;
    u.frozen = false; u.stunned = false; u.treeBound = false;
    u._knockedDown = false; u._asleep = false; u._blackRod = false;
    u._blindedTurns = 0;
    const el = document.querySelector('.unit[data-unit-id="' + u.id + '"]');
    if (el) {
        el.classList.remove('burning', 'poisoned', 'withering', 'frozen', 'stunned', 'knocked-down', 'asleep', 'tree-bound', 'gb-blinded');
        el.style.translate = '';
    }
    const cell = gameState.board[u.row] && gameState.board[u.row][u.col];
    if (cell) cell.querySelectorAll(".poison-badge, .wither-fx, .sleep-zzz, .black-rod, .frozen-fx").forEach(e => e.remove());
}

// 英雄:开局自动部署到己方大本营中
function deployHeroUnits() {
    const hero = gameState.heroCard;
    if (!hero) return;
    [{ team: 'red', row: 26, col: 11 }, { team: 'blue', row: 1, col: 11 }].forEach((sp, i) => {
        const u = createUnitFromCard(hero, sp.team, sp.row, sp.col);
        u.id = hero.id + '_' + sp.team + '_' + Date.now() + '_' + i;
        u.heroUnit = true;
        u.inBase = true;
        // 英雄免疫负面状态:这些属性写入直接失效
        const immuneKeys = ["frozen", "stunned", "treeBound", "_knockedDown", "_asleep", "_blackRod", "burnTurns", "burnDamage", "poisonTurns", "poisonLevel", "poisonHits", "witherTurns", "_blindedTurns"];
        immuneKeys.forEach(k => {
            Object.defineProperty(u, k, {
                get() { return false; },
                set() { /* 英雄不受负面状态 */ },
                configurable: true
            });
        });
        applyHeroHpShield(u);
        gameState.units.push(u);
        renderUnit(u);
        const el = gameState.board[sp.row] && gameState.board[sp.row][sp.col] ? gameState.board[sp.row][sp.col].querySelector(".unit") : null;
        if (el) el.classList.add('hero-in-base');
    });
}

// 移动端:首次进入提示轻触屏幕开启声音
(function () {
    const isMobile = /Android|iPhone|iPad|iPod|HarmonyOS|Mobile/i.test(navigator.userAgent);
    if (!isMobile) return;
    const el = document.getElementById("audioHint");
    if (!el) return;
    let unlocked = false;
    function hide() { if (unlocked) return; unlocked = true; el.style.display = "none"; }
    setTimeout(() => { if (!unlocked) el.style.display = "block"; }, 1200);
    ['pointerdown','touchstart','click'].forEach(ev => document.addEventListener(ev, hide, { once: true, capture: true }));
    setTimeout(hide, 12000);
})();

// 音效目录自检:部署到线上时若漏传 audio/sfx,给一条 3 秒自动消失的小提示
(function () {
    setTimeout(async () => {
        try {
            const r = await fetch("audio/sfx/madara_deploy.mp3", { cache: "no-store" });
            if (r.ok) return;
        } catch (e) {
            return;
        }
        const t = document.createElement("div");
        t.id = "sfxProbeToast";
        t.textContent = "音效文件未找到:请把 audio/sfx 目录一起上传";
        t.style.cssText = "position:fixed;left:50%;top:14px;transform:translateX(-50%);z-index:99999;background:rgba(0,0,0,0.8);color:#fff;padding:8px 14px;border-radius:16px;font-size:13px;pointer-events:none;transition:opacity .5s;";
        document.body.appendChild(t);
        setTimeout(() => { t.style.opacity = "0"; }, 2500);
        setTimeout(() => t.remove(), 3100);
    }, 1500);
})();

// 部署音效映射:开局预下载,避免首次部署卡顿
const DEPLOY_SFX_BY_CARD = {
    madara: 'madara_deploy',
    yogg: 'yogg_deploy',
    yogg_saron: 'yogg_saron_deploy',
    yogg_fate: 'yogg_fate_deploy',
    reynolds: 'reynolds_deploy',
    reynolds_jackson: 'reynolds_jackson_deploy',
    spec_squad: 'spec_squad_deploy',
    guff: 'guff_deploy',
    dirty_rat: 'dirty_rat_deploy',
    undead_giant: 'undead_giant_deploy',
    asala_soldier: 'asala_deploy',
    dragon_baby: 'dragon_baby_deploy',
    blowdart_goblin: 'blowdart_goblin_deploy',
    hog_rider: 'hog_rider_deploy',
    golem: 'golem_deploy',
    heal_fairy: 'heal_fairy_deploy',
    fisherman: 'fisherman_deploy',
    shangbole: 'shangbole_deploy'
};
function preloadDeckSfx() {
    if (!window.preloadSfx) return;
    const list = [];
    (gameState.battleDeck || []).forEach(c => { const n = DEPLOY_SFX_BY_CARD[c.id]; if (n) list.push(n); });
    if (gameState.heroCard) { const hn = DEPLOY_SFX_BY_CARD[gameState.heroCard.id]; if (hn) list.push(hn); }
    window.preloadSfx(list);
}

// 开始游戏
function startGame() {
    // 重置游戏状态
    gameState.units = [];
    gameState.gbMode = false;
    gameState.currentTurn = 'red';
    gameState.turnNumber = 1;
    gameState.redEnergy = gameState.maxEnergy >= 500 ? gameState.maxEnergy : 1;
    gameState.blueEnergy = gameState.maxEnergy >= 500 ? gameState.maxEnergy : 1;
    gameState.redBaseHp = 50;
    gameState.blueBaseHp = 50;
    gameState.timer = 45;
    gameState.selectedUnit = null;
    gameState.deployMode = false;
    gameState.moveUsed = {};
    gameState.attackedUnits.clear();
        gameState._counteredThisTurn = {};
    gameState.gameOver = false;
    gameState.winner = null;
    gameState.kiwiStaffs = [];
    gameState.doriaPools = [];
    gameState._doriaLeapMode = false;
    gameState._doriaHeavenMode = false;
    gameState.windZones = [];
    gameState.craters = [];
    gameState.shells = [];
    gameState.flags = [];
    gameState.goblinSquads = {};
    gameState._turnSeq = 0;
    gameState.specSquads = {};
    gameState.chainGroups = {};
    document.querySelectorAll('.chain-bond').forEach(el => el.remove());
    // 新局:手牌攻击/生命恢复卡牌基础值(避免军阀加成跨局残留)
    (gameState.battleDeck || []).forEach(c => {
        const base = cardLibrary.find(x => x.id === c.id);
        if (base) { c.attack = base.attack; c.hp = base.hp; }
    });
    document.querySelectorAll('.goblin-flag').forEach(el => el.remove());
    gameState.knightZones = [];
    gameState.rageZones = [];
    gameState.fireZones = [];
    gameState.stormDomains = [];
    // 重开一局:清理上一局残留的镜像世界/按钮状态
    gameState.mirror = null;
    removeShinraField();
    gameState.haiyueIllusion = null;
    gameState.skeletonBombs = [];
    gameState.nitroZones = [];
    gameState._reviveDiscount = { red: 0, blue: 0 };
    { const _hl = document.getElementById('haiyueIllusionLayer'); if (_hl) _hl.remove(); const _hb = document.getElementById('haiyueToggleBtn'); if (_hb) _hb.classList.add('hidden'); document.body.classList.remove('haiyue-illusion-on'); }
    document.body.classList.remove('mirror-view');
    const _resetMirrorBtn = document.getElementById('mirrorToggleBtn');
    if (_resetMirrorBtn) _resetMirrorBtn.classList.add('hidden');
    const _resetShadowBtn = document.getElementById('shadowToggleBtn');
    if (_resetShadowBtn) _resetShadowBtn.classList.add('hidden');
    const _resetSkipBtn = document.getElementById('skipBtn');
    if (_resetSkipBtn) _resetSkipBtn.style.display = '';
    gameState.sasukeFlames = [];
    gameState.beeSmokes = [];
    gameState.graveyard = [];
    gameState.iceFields = [];
    gameState.spikeNets = [];
    gameState.shroomCount = { red: 0, blue: 0 };
    gameState._zepCd = { red: 0, blue: 0 };
    gameState.battleDeck.forEach(c => { c._cd = 0; });
    gameState.spellsCastThisGame = 0;
    // 全量清理残留状态(确保新局与上一局完全无关)
    gameState.energySpent = { red: 0, blue: 0 };
    gameState._fateWheelProgress = 0;
    gameState._fateFreeSpells = false;
    gameState._fateFreeUsed = 0;
    gameState._spellCasting = null;
    gameState.deployPosition = null;
    gameState._stoneWallTargeting = false;
    gameState._missileTargeting = false;
    gameState._eagleActive = false;
    gameState._guyUltTargeting = null;
    gameState._shangboleSelected = null;
    gameState._deepBlueSelected = null;
    gameState._lvbuSelected = null;
    gameState._yoggSelected = null;
    gameState._guySelected = null;
    gameState.abilityPhase = 0;
    // 关闭所有弹窗(防残留)
    ['deployModal','spellModal','deepBlueSkillModal','lvbuSkillModal','yoggSkillModal','guySkillModal','shangboleSkillModal','sasukeSkillModal','painSkillModal','madaraSkillModal','kamikazeModal','heroSkillModal','doriaSkillModal','heroSkillModal','doriaSkillModal','beeMedicModal','zeppelinModal','hashiramaModal','haiyueModal','yangjianModal','stormDragonModal','josephModal','char2cModal'].forEach(id => { const m = document.getElementById(id); if (m) m.classList.add('hidden'); });

    // 后手补偿:蓝方(后手)拥有能量卡标记(0费,整局一次,+1能量)——不污染卡组,红方(先手)永远看不到
    gameState._blueEnergyCardLeft = gameState.maxEnergy < 500;

// 更新显示
    updateEnergyDisplay();
    updateBaseHpDisplay();
    updateTurnIndicator();
    updateTimerDisplay();

    // 预加载本局可能用到的音效
    preloadDeckSfx();
    // 初始化棋盘
    initBoard();
    // 英雄:开局自动部署在己方大本营
    deployHeroUnits();

    // 切换界面 - 确保正确进入游戏界面
    startScreen.classList.add('hidden');
    cardPackScreen.classList.add('hidden');
    gameScreen.classList.remove('hidden');
    // 进入对局:立即切换战斗BGM(训练营/人机/联机/普通对局统一)
    if (window.chessMusic && window.chessMusic.setScene) window.chessMusic.setScene('battle');
    if (window.chessMusic && window.chessMusic.restartBattle) window.chessMusic.restartBattle();
    positionChatMessages();

    // 开始计时(联机模式:只有当前回合操作方计时,等待方不显示倒计时)
    if (!gameState.onlineMode || gameState.currentTurn === onlineTeam) {
        startTimer();
    } else {
        stopTimer();
        timerDisplay.textContent = '对方回合';
    }

    // 新对局:能量上限回到基础值(避免古夫加成叠加到下一局)
    gameState.redMaxEnergy = gameState.maxEnergy;
    gameState.blueMaxEnergy = gameState.maxEnergy;
    // 新对局:清空所有卡牌的冷却(两张雷诺各自独立)
    (gameState.battleDeck || []).forEach(c => { c._cd = 0; });
    initHandRotation();
    // 手机端适配:按视口宽度缩放游戏界面(棋盘+UI整体缩小,保证完整显示)
    fitGameScreen();
}

// 手机端适配:根据视口宽度动态缩放游戏界面(桌面基准宽度960px,窄屏等比缩小)
function fitGameScreen() {
    const screen = document.getElementById("gameScreen");
    if (!screen) return;
    // 金铲铲模式用自己的侧栏适配(避免窗口缩放把它覆盖)
    if (gameState.gbMode) return;
    if (screen.classList.contains("hidden")) return;
    const vw = window.innerWidth;
    const vh = window.innerHeight;
    // 复位后测量 1 倍内容尺寸
    screen.style.transform = "";
    screen.style.position = "";
    screen.style.left = "";
    screen.style.top = "";
    screen.style.width = "";
    screen.style.height = "";
    screen.style.transformOrigin = "";
    document.body.style.overflow = "";
    const board = document.getElementById("gameBoard");
    const boardW = board ? (board.offsetWidth || 720) : 720;
    const boardH = board ? (board.offsetHeight || 728) : 728;
    const w = Math.max(screen.scrollWidth || 0, boardW + 24, 360);
    const h = Math.max(screen.scrollHeight || 0, boardH + 340, 640);
    const isSmall = vw < 900;
    screen.style.setProperty("--icon-boost", "1");
    if (isSmall) {
        // 手机:宽高都要装下(否则棋盘只看到一半),用固定容器 + 缩放
        const scale = Math.max(0.2, Math.min(1, vw / w, vh / h));
        screen.style.position = "fixed";
        screen.style.left = "0";
        screen.style.top = "0";
        screen.style.width = w + "px";
        screen.style.height = h + "px";
        screen.style.transformOrigin = "top left";
        const offsetX = Math.max(0, (vw - w * scale) / 2);
        screen.style.transform = "translate(" + offsetX.toFixed(2) + "px, 0px) scale(" + scale + ")";
        document.body.style.overflow = "hidden";
        screen.style.setProperty("--icon-boost", scale > 0 ? (1 / scale).toFixed(4) : "1");
        return;
    }
    // 桌面:保持文档流,只在宽度不够时按宽度缩放;高度不够时允许页面滚动
    const scale = Math.max(0.2, Math.min(1, vw / w));
    if (scale < 0.999) {
        screen.style.transformOrigin = "top center";
        screen.style.transform = "scale(" + scale + ")";
        screen.style.setProperty("--icon-boost", (1 / scale).toFixed(4));
    }
}
// 离开对局:恢复被缩放容器占用的样式
function resetGameScreenFit() {
    const screen = document.getElementById("gameScreen");
    if (!screen) return;
    screen.style.transform = "";
    screen.style.position = "";
    screen.style.left = "";
    screen.style.top = "";
    screen.style.width = "";
    screen.style.height = "";
    screen.style.transformOrigin = "";
    document.body.style.overflow = "";
}
window.addEventListener('resize', fitGameScreen);

// 返回初始界面
function goToStartScreen() {
    if (window.stopAllSfx) { try { window.stopAllSfx(); } catch (e) {} }
    resetGameScreenFit();
    stopTimer();
    cardInfoPanel.classList.add('hidden');
    startScreen.classList.remove('hidden');
    cardPackScreen.classList.add('hidden');
    gameScreen.classList.add('hidden');
    gameOverModal.classList.add('hidden');
    // 退出清理:关闭联机连接/重置模式/清空聊天(确保新局与上局无关)
    if (typeof ws !== 'undefined' && ws) { try { ws.close(); } catch (e) {} }
    gameState.onlineMode = false;
    gameState.aiMode = false;
    const cm = document.getElementById('chatMessages');
    if (cm) cm.innerHTML = '';
    // 回到主界面:切回菜单BGM
    if (window.chessMusic && window.chessMusic.setScene) window.chessMusic.setScene('menu');
}

// 非训练营对局:必须携带 1 名英雄
function requireHeroSelected() {
    if (gameState.heroCard) return true;
    alert('请先在卡包 → 英雄卡中选择 1 名英雄出战，才能进入对局(训练营除外)!');
    return false;
}

// 音频自检:检查音量设置、文件是否可访问、能否实际播放
async function runAudioDiagnostics() {
    const body = document.getElementById("audioDiagBody");
    if (!body) return;
    body.innerHTML = "检测中...";
    const lines = [];
    const vol = (typeof window.chessSfxVolume === "number") ? window.chessSfxVolume : 0.8;
    const gains = (function () { try { return JSON.parse(localStorage.getItem("chessSfxGains") || "{}"); } catch (e) { return {}; } })();
    const zeroList = Object.keys(gains).filter(k => gains[k] === 0);
    lines.push("卡牌音效总音量: " + Math.round(vol * 100) + "%" + (vol <= 0 ? " (静音!)" : ""));
    lines.push("单独调过音量的条目: " + Object.keys(gains).length + " 个" + (zeroList.length ? "，其中静音 " + zeroList.length + " 个" : ""));
    const names = Object.keys(window.SFX_FILES || {});
    const bad = [];
    for (const n of names) {
        const url = window.SFX_FILES[n];
        try {
            const r = await fetch(url, { cache: "no-store" });
            if (!r.ok) bad.push(n + " (" + r.status + ")");
        } catch (e) { bad.push(n + " (网络错误)"); }
    }
    lines.push("音效文件: 共 " + names.length + " 个，" + (bad.length ? ("缺失 " + bad.length + " 个") : "全部可访问"));
    if (bad.length) lines.push("缺失清单: " + bad.slice(0, 8).join("、") + (bad.length > 8 ? " 等" : ""));
    // 实测播放一次
    let playResult = "未测试";
    await new Promise(resolve => {
        try {
            const a = new Audio(window.SFX_FILES.madara_deploy || "audio/sfx/madara_deploy.mp3");
            a.volume = 0.9;
            a.addEventListener("playing", () => { playResult = "播放成功"; resolve(); }, { once: true });
            a.addEventListener("error", () => { playResult = "播放失败(文件错误)"; resolve(); }, { once: true });
            a.play().catch(err => { playResult = "播放被浏览器拦截: " + (err && err.name ? err.name : err); resolve(); });
            setTimeout(resolve, 2500);
        } catch (e) { playResult = "异常: " + String(e); resolve(); }
    });
    lines.push("实际播放测试: " + playResult);
    body.innerHTML = lines.map(t => "<div>" + t + "</div>").join("");
}
function openAudioDiag() {
    const m = document.getElementById("audioDiagModal");
    if (m) m.classList.remove("hidden");
    runAudioDiagnostics();
}
function closeAudioDiag() {
    const m = document.getElementById("audioDiagModal");
    if (m) m.classList.add("hidden");
}

// ===== 单卡音效设置 =====
const SFX_NAME_LABELS = {
    madara_deploy: '马斑 · 登场',
    madara_musou: '马斑 · 天下无双',
    madara_meteor: '马斑 · 奥义陨石',
    yogg_deploy: '脱困古神·尤格-萨隆 · 登场',
    yogg_saron_deploy: '尤格-萨隆 · 登场',
    yogg_fate_deploy: '尤格-萨隆·命运主宰 · 登场',
    reynolds_deploy: '孤胆游侠雷诺 · 登场',
    reynolds_jackson_deploy: '雷诺·杰克逊 · 登场',
    spec_squad_deploy: '加速部队特勤组 · 登场',
    guff_deploy: '野性之心古夫 · 登场',
    storm_dragon_death: '风暴龙王 · 死亡',
    eagle_fire: '天鹰火炮 · 发射',
    eagle_impact: '天鹰火炮 · 落地爆炸',
    eagle_activate: '天鹰火炮 · 激活',
    dirty_rat_deploy: '卑劣的脏鼠 · 登场',
    undead_giant_deploy: '亡灵巨人 · 登场',
    undead_giant_attack: '亡灵巨人 · 攻击',
    asala_deploy: '阿萨拉士兵 · 登场',
    asala_attack: '阿萨拉士兵 · 攻击',
    dragon_baby_deploy: '觉醒飞龙宝宝 · 登场',
    blowdart_goblin_deploy: '觉醒吹箭哥布林 · 登场',
    blowdart_goblin_attack: '觉醒吹箭哥布林 · 攻击',
    hog_rider_deploy: '野猪骑士 · 登场',
    golem_deploy: '戈仑石人 · 登场',
    heal_fairy_deploy: '治疗精灵 · 登场',
    fisherman_deploy: '渔夫 · 登场',
    pain_shinra: '佩恩天道 · 神罗天征',
    pain_bansho: '佩恩天道 · 万象天引',
    pain_chibaku: '佩恩天道 · 地爆天星',
    shangbole_deploy: '尚博勒 · 登场'
};
function getSfxGainMap() {
    try {
        const raw = localStorage.getItem("chessSfxGains");
        return raw ? JSON.parse(raw) : {};
    } catch (e) { return {}; }
}
function setSfxGain(name, val) {
    const map = getSfxGainMap();
    map[name] = Math.max(0, Math.min(2, val));
    try { localStorage.setItem("chessSfxGains", JSON.stringify(map)); } catch (e) {}
}
function renderSfxSettingsList() {
    const list = document.getElementById("sfxSettingsList");
    if (!list) return;
    list.innerHTML = "";
    const names = Object.keys(window.SFX_FILES || {});
    const gains = getSfxGainMap();
    if (!names.length) { list.innerHTML = "<p style=\"color:#7f8c8d;\">暂无可调整的音效</p>"; return; }
    names.forEach(name => {
        const row = document.createElement("div");
        row.className = "sfx-row";
        const cur = (typeof gains[name] === "number") ? gains[name] : 1;
        const pct = Math.round(cur * 100);
        row.innerHTML = `
            <span class="sfx-name">${SFX_NAME_LABELS[name] || name}</span>
            <input type="range" min="0" max="200" step="5" value="${pct}">
            <span class="sfx-val">${pct === 0 ? "静音" : pct + "%"}</span>
            <button class="sfx-play">试听</button>
        `;
        const slider = row.querySelector("input");
        const valEl = row.querySelector(".sfx-val");
        slider.addEventListener("input", () => {
            const p = Math.max(0, Math.min(200, parseInt(slider.value, 10) || 0));
            valEl.textContent = p === 0 ? "静音" : p + "%";
            setSfxGain(name, p / 100);
        });
        row.querySelector(".sfx-play").addEventListener("click", () => {
            if (window.previewSfx) window.previewSfx(name);
        });
        list.appendChild(row);
    });
}
function openSfxSettings() {
    renderSfxSettingsList();
    const m = document.getElementById("sfxSettingsModal");
    if (m) m.classList.remove("hidden");
}
function closeSfxSettings() {
    if (window.stopAllSfx) { try { window.stopAllSfx(); } catch (e) {} }
    const m = document.getElementById("sfxSettingsModal");
    if (m) m.classList.add("hidden");
}

// 重新开始
function restartGame() {
    gameOverModal.classList.add('hidden');
    startGame();
}

// 事件监听
startBtn.addEventListener('click', () => {
    cardInfoPanel.classList.add('hidden');
    document.getElementById('howToScreen').classList.add('hidden');
    startScreen.classList.add('hidden');
    document.getElementById('modeSelectScreen').classList.remove('hidden');
});

cardPackBtn.addEventListener('click', () => {
    cardInfoPanel.classList.add('hidden');
    document.getElementById('howToScreen').classList.add('hidden');
    startScreen.classList.add('hidden');
    if (typeof renderHeroGrid === 'function') renderHeroGrid();
    cardPackScreen.classList.remove('hidden');
    gameScreen.classList.add('hidden');
    renderCardCollection();
    updateBattleDeckDisplay();
});
backBtn.addEventListener('click', goToStartScreen);
exitBtn.addEventListener('click', goToStartScreen);
// 跳过回合按钮(联机模式只能跳过自己的回合,轮到对方时点击无效)
skipBtn.addEventListener('click', () => {
    if (gameState.onlineMode && gameState.currentTurn !== onlineTeam) return;
    // 持续技能动画播放中:等动画放完再跳回合
    if (gameState._chibakuAnimating || gameState._skillAnimating) {
        showHeroDeployText({ row: gameState.currentTurn === 'red' ? 20 : 5, col: 12 }, '技能播放中...', '#888888', 800);
        return;
    }
    endTurn();
});
restartBtn.addEventListener('click', restartGame);
closeDeployModal.addEventListener('click', closeDeployModalFunc);

// 查克拉选择模式:能使用查克拉的友方单位标绿(能量未满、未冷却)
function enterChakraTargetMode() {
    clearHighlights();
    gameState._chakraTargeting = true;
    gameState.selectedUnit = null;
    gameState.units.forEach(u => {
        const isChakraChar = !!(u.madaraMaxEnergy || u.hashiMaxEnergy || u.painMaxEnergy || u.solveMaxEnergy || u.guyMaxEnergy || u.sasukeMaxEnergy);
        if (!isChakraChar || u.team !== gameState.currentTurn || u._removing) return;
        const maxE = u.hashiMaxEnergy || u.madaraMaxEnergy || u.painMaxEnergy || u.solveMaxEnergy || u.guyMaxEnergy || u.sasukeMaxEnergy || 4;
        const curE = (u.hashiEnergy !== undefined ? u.hashiEnergy : (u.madaraEnergy !== undefined ? u.madaraEnergy : (u.painEnergy !== undefined ? u.painEnergy : (u.solveEnergy !== undefined ? u.solveEnergy : (u.guyEnergy !== undefined ? u.guyEnergy : (u.sasukeEnergy || 0))))));
        if (curE >= maxE) return; // 能量已满不可用
        if (u.chakraCd) return; // 冷却中不可用
        gameState.board[u.row][u.col].classList.add('chakra-target');
    });
}

// 法术按钮:打开法术面板(含查克拉牌)
function openSpellModal() {
    const grid = document.getElementById('spellModalGrid');
    grid.innerHTML = '';
    const curE = gameState.currentTurn === 'red' ? gameState.redEnergy : gameState.blueEnergy;
    // 查克拉牌:手牌有查克拉角色时显示(0费,不占卡牌库)
    const hasChakraChar = gameState.battleDeck.some(c => c.madaraMaxEnergy || c.hashiMaxEnergy || c.painMaxEnergy || c.solveMaxEnergy || c.guyMaxEnergy || c.sasukeMaxEnergy);
    if (hasChakraChar) {
        const el = document.createElement('div');
        el.className = 'battle-deck-card';
        el.innerHTML = `<div class="card-artwork art-chakra"></div><h4>查克拉</h4><div class="cost">0 能量</div>`;
        el.addEventListener('click', () => {
            document.getElementById('spellModal').classList.add('hidden');
            enterChakraTargetMode();
        });
        grid.appendChild(el);
    }
    gameState.battleDeck.forEach((card, index) => {
        if (!card.spell) return;
        if (gameState.handIds && !gameState.handIds.includes(card.id)) return;
        const el = document.createElement('div');
        el.className = `battle-deck-card ${curE < card.cost ? 'disabled' : ''}${(card.hero || card.rarity === 'gold') ? ' hero' : ''}${(card.rarity && card.rarity !== 'gold') ? ' rarity-' + card.rarity : ''}`;
        el.innerHTML = `
            ${card.artwork ? `<div class="card-artwork art-${card.artwork}"></div>` : ''}
            <h4>${card.name}</h4>
            <div class="cost">${card.reviveCarrot ? '?' : card.cost} 能量</div>
        `;
        el.addEventListener('click', () => {
            if (window.playCardSfx) window.playCardSfx();
            if (curE < card.cost) return;
            document.getElementById('spellModal').classList.add('hidden');
            startSpellCasting(card);
        });
        grid.appendChild(el);
    });
    // 法术栏不放"下一张"预览(那是部署框的轮换提示,法术栏只列法术)
    if (!grid.children.length) grid.innerHTML = '<p style="color: #7f8c8d;">卡组中没有法术卡</p>';
    document.getElementById('spellModal').classList.remove('hidden');
}

// 进入法术施放模式:可选格子复用移动/攻击范围配色(空格+队友绿色 movable、敌人红色 attackable;友军目标法术不标敌人)
function startSpellCasting(card) {
    if (inSpecialWorldView()) return;
    if (card && card.reviveCarrot) { openReviveCarrotModal(card); return; }
    // 铁索连环:进入两次选目标模式
    if (card && card.chainBond) {
        const alive = gameState.units.filter(u => !u.ghost && !u._removing).length;
        if (alive < 2) {
            showHeroDeployText({ row: gameState.currentTurn === "red" ? 20 : 6, col: 12 }, "至少需要2个单位", "#888888", 1200);
            gameState._spellCasting = null;
            return;
        }
        gameState._chainCasting = card;
        gameState._chainPick = [];
        clearHighlights();
        gameState.units.forEach(u => {
            if (u.ghost || u._removing) return;
            gameState.board[u.row][u.col].classList.add("tank-target");
        });
        gameState.selectedUnit = null;
        return;
    }
    gameState._spellCasting = card;
    clearHighlights();
    gameState.selectedUnit = null;
    const friendlyTarget = !!(card.stoneWall || card.leftover || card.magicShield || card.shieldSpell || card.milk || card.jadeBreak || card.edo || card.wine); // 只能选友军的法术
    for (let r = 0; r < BOARD_ROWS; r++) {
        for (let c = 0; c < BOARD_COLS; c++) {
            if (isBlueBase(r, c) || isRedBase(r, c)) continue;
            const u = gameState.units.find(x => x.row === r && x.col === c);
            if (friendlyTarget && u && u.team !== gameState.currentTurn && !u.ghost && !u._removing) {
                continue; // 友军目标法术:敌人格子不高亮
            }
            if (u && u.team !== gameState.currentTurn && !u.ghost && !u._removing) {
                gameState.board[r][c].classList.add('attackable');
            } else {
                gameState.board[r][c].classList.add('movable');
            }
        }
    }
}

// 法术按钮与面板事件
document.getElementById('spellBtn').addEventListener('click', () => {
    if (gameState._spellCasting) {
        // 再次点击:取消施放模式
        gameState._spellCasting = null;
        clearHighlights();
        return;
    }
    openSpellModal();
});
document.getElementById('closeSpellModal').addEventListener('click', () => {
    document.getElementById('spellModal').classList.add('hidden');
});

// 脑机特工技能框绑定
(function wireAgentSkill() {
    const b = document.getElementById("agentSleepBtn");
    const c = document.getElementById("closeAgentSkillModal");
    const m = document.getElementById("agentSkillModal");
    if (b) b.addEventListener("click", () => {
        if (!canActNow()) return;
        const a = gameState._agentSelected;
        if (!a) return;
        closeAgentSkillModal();
        enterAgentSleepMode(a);
    });
    if (c) c.addEventListener("click", closeAgentSkillModal);
    if (m) m.addEventListener("click", (e) => { if (e.target === m) closeAgentSkillModal(); });
})();
// 尤格萨隆技能框
const yoggSkillModal = document.getElementById('yoggSkillModal');
document.getElementById('yoggSkill1Btn').addEventListener('click', () => {
    if (!canActNow()) return;
    const y = gameState._yoggSelected;
    if (!y) return;
    closeYoggSkillModalFunc();
    enterYoggChaosMode(y);
});
document.getElementById('yoggSkill2Btn').addEventListener('click', () => {
    if (!canActNow()) return;
    const y = gameState._yoggSelected;
    if (!y) return;
    closeYoggSkillModalFunc();
    yoggFrenzy(y);
});
document.getElementById('yoggSkill3Btn').addEventListener('click', () => {
    if (!canActNow()) return;
    const y = gameState._yoggSelected;
    if (!y) return;
    closeYoggSkillModalFunc();
    yoggSkill3(y);
});
document.getElementById('closeYoggSkillModal').addEventListener('click', closeYoggSkillModalFunc);

// 弹窗遮罩点击关闭(防止面板挡住棋盘导致点击失效)
deployModal.addEventListener('click', (e) => { if (e.target === deployModal) closeDeployModalFunc(); });
spellModal.addEventListener('click', (e) => { if (e.target === spellModal) spellModal.classList.add('hidden'); });
yoggSkillModal.addEventListener('click', (e) => { if (e.target === yoggSkillModal) closeYoggSkillModalFunc(); });
// 吕布技能栏
const lvbuSkillModal = document.getElementById('lvbuSkillModal');
document.getElementById('lvbuSkill1Btn').addEventListener('click', () => {
    if (!canActNow()) return;
    const lv = gameState._lvbuSelected;
    if (!lv) return;
    lvbuSkill1(lv);
});
document.getElementById('lvbuSkill2Btn').addEventListener('click', () => {
    if (!canActNow()) return;
    const lv = gameState._lvbuSelected;
    if (!lv) return;
    lvbuSkill2(lv);
});
document.getElementById('lvbuSkill3Btn').addEventListener('click', () => {
    if (!canActNow()) return;
    const lv = gameState._lvbuSelected;
    if (!lv) return;
    enterLvbuLanding(lv);
});
document.getElementById('closeLvbuSkillModal').addEventListener('click', closeLvbuSkillModalFunc);
lvbuSkillModal.addEventListener('click', (e) => { if (e.target === lvbuSkillModal) closeLvbuSkillModalFunc(); });
// 死门凯技能框
document.getElementById('guySkyBtn').addEventListener('click', () => {
    if (!canActNow()) return;
    const g = gameState._guySelected;
    if (!g) return;
    guySkyTargeting(g);
});
document.getElementById('guyElephantBtn').addEventListener('click', () => {
    if (!canActNow()) return;
    const g = gameState._guySelected;
    if (!g) return;
    guyElephantWave(g);
});
document.getElementById('guySkill1Btn').addEventListener('click', () => {
    if (!canActNow()) return;
    const g = gameState._guySelected;
    if (!g) return;
    closeGuySkillModalFunc();
    enterGuyUltimateTarget(g, 'elephant');
});
document.getElementById('guySkill2Btn').addEventListener('click', () => {
    if (!canActNow()) return;
    const g = gameState._guySelected;
    if (!g) return;
    closeGuySkillModalFunc();
    enterGuyUltimateTarget(g, 'night');
});
document.getElementById('closeGuySkillModal').addEventListener('click', closeGuySkillModalFunc);
document.getElementById('guySkillModal').addEventListener('click', (e) => { if (e.target === document.getElementById('guySkillModal')) closeGuySkillModalFunc(); });


// 模式选择按钮
const modeSelectScreen = document.getElementById('modeSelectScreen');
document.getElementById('howToBtn').addEventListener('click', () => {
    // 记录来源界面(主界面或模式选择)
    gameState._howToFrom = (!startScreen.classList.contains('hidden')) ? 'start' : 'mode';
    // 隐藏所有其他界面,再显示玩法介绍
    [startScreen, modeSelectScreen, cardPackScreen, gameScreen, document.getElementById('lobbyScreen')].forEach(s => { if (s) s.classList.add('hidden'); });
    document.getElementById('howToScreen').classList.remove('hidden');
});
document.getElementById('howToBackBtn').addEventListener('click', () => {
    document.getElementById('howToScreen').classList.add('hidden');
    if (gameState._howToFrom === 'start') startScreen.classList.remove('hidden');
    else modeSelectScreen.classList.remove('hidden');
});
document.getElementById('trainingBtn').addEventListener('click', () => {
    gameState.aiMode = false;
    gameState.trainingMode = true;
    gameState.maxEnergy = 500;
    gameState.redMaxEnergy = 500;
    gameState.blueMaxEnergy = 500;
    gameState.redEnergy = 500;
    gameState.blueEnergy = 500;
    modeSelectScreen.classList.add('hidden');
    startGame();
});
document.getElementById('aiBattleBtn').addEventListener('click', () => {
    if (gameState.battleDeck.length < 10) {
        alert('人机对战需要携带至少10张卡牌才能开局,请先在卡包中添加卡牌!');
        return;
    }
    if (gameState.battleDeck.some(c => c.trainingOnly)) {
        alert('出战卡组包含训练木偶,仅可在训练营模式使用,请先在卡组中移除!');
        return;
    }
    if (!requireHeroSelected()) return;
    gameState.aiMode = true;
    gameState.trainingMode = false;
    gameState.maxEnergy = 20;
    gameState.redMaxEnergy = 20;
    gameState.blueMaxEnergy = 20;
    modeSelectScreen.classList.add('hidden');
    gameState.aiDeck = pickAIDeck();
    initAiHand();
    startGame();
    setTimeout(aiTurn, 1000);
});
document.getElementById('modeBackBtn').addEventListener('click', () => {
    modeSelectScreen.classList.add('hidden');
    startScreen.classList.remove('hidden');
});

function pickAIDeck() {
    // 英雄卡不进入 AI 卡组(AI 不能把英雄当普通卡牌出)
    const pool = cardLibrary.filter(c => !c.trainingOnly && !c.heroUnit);
    const shuffle = [...pool].sort(() => Math.random() - 0.5);
    const low = shuffle.filter(c => c.cost <= 3);
    const mid = shuffle.filter(c => c.cost >= 4 && c.cost <= 6);
    const high = shuffle.filter(c => c.cost >= 7);
    const take = (arr, n) => { const s = [...arr].sort(() => Math.random() - 0.5); return s.slice(0, n); };
    // 费用曲线:低费×3 / 中费×4 / 高费×3,避免全大费或全低费
    const deck = [...take(low, 3), ...take(mid, 4), ...take(high, 3)];
    if (deck.length < 10) {
        const used = new Set(deck.map(c => c.id));
        const rest = [...pool].filter(c => !used.has(c.id)).sort(() => Math.random() - 0.5);
        deck.push(...rest.slice(0, 10 - deck.length));
    }
    return deck.map(c => ({ ...c }));
}

// AI尝试使用简单技能(无需复杂选目标的):精英骑士法阵/毁灭菇引爆/精英冰人冰场/渔夫拉钩
// 在范围内找敌人最密集的落点(用于AI选技能落点)
function aiBestClusterCell(u, range) {
    let best = null, bestScore = 0;
    for (let r = u.row - range; r <= u.row + range; r++) {
        for (let c = u.col - range; c <= u.col + range; c++) {
            if (!isValidPosition(r, c)) continue;
            if (isBlueBase(r, c) || isRedBase(r, c)) continue;
            if (Math.max(Math.abs(r - u.row), Math.abs(c - u.col)) > range) continue;
            if (gameState.units.some(e => e.row === r && e.col === c)) continue;
            let score = 0;
            gameState.units.forEach(e => {
                if (e.team === u.team || e.ghost || e._removing) return;
                if (Math.max(Math.abs(e.row - r), Math.abs(e.col - c)) <= 1) score += 1;
            });
            if (score > bestScore) { bestScore = score; best = { row: r, col: c }; }
        }
    }
    return bestScore > 0 ? best : null;
}
// AI尝试使用技能(每回合每个单位最多一次)
function aiUseSkill(u) {
    if (!u || u._removing || u._aiSkilledThisTurn) return false;
    const mark = () => { u._aiSkilledThisTurn = true; return true; };
    if (u.eliteKnight && !u._tauntSkillCd) {
        activateEliteKnightSkill(u);
        return mark();
    }
    if (u.doomShroom && !u._doomExploded) {
        doomShroomExplode(u);
        return mark();
    }
    if (u.eliteIce && !u._iceSkillActive) {
        activateEliteIceSkill(u);
        return mark();
    }
    if (u.gabriel) {
        // 一技能:致盲最近的敌人(6格内)
        if (!u._gbS1Used) {
            let t = null, best = Infinity;
            gameState.units.forEach(e => {
                if (e.team === u.team || e.ghost || e._removing) return;
                const d = Math.max(Math.abs(e.row - u.row), Math.abs(e.col - u.col));
                if (d <= 6 && d < best) { best = d; t = e; }
            });
            if (t) { gbFire1(u, t); return mark(); }
        }
        // 二技能:朝敌人最密集处丢液氮罐
        if (!u._gbS2Used) {
            const tgt = aiBestClusterCell(u, 7);
            if (tgt) { gbThrowCan(u, tgt.row, tgt.col); return mark(); }
        }
        // 三技能:榴弹轰炸敌群
        if ((u._gbS3Cd || 0) <= 0 && (u._gbS3Left || 0) > 0) {
            const tgt = aiBestClusterCell(u, 8);
            if (tgt) { gbGrenade(u, tgt.row, tgt.col); return mark(); }
        }
        return false;
    }
    if (u.fisherman && !u._fisherTargeting) {
        // 渔夫:拉最近敌人到身前
        let nearest = null, best = Infinity;
        gameState.units.forEach(e => {
            if (e.team === u.team || e.ghost || e._removing || e.building || e.flying) return;
            const d = Math.max(Math.abs(e.row - u.row), Math.abs(e.col - u.col));
            if (d <= 11 && d < best) { best = d; nearest = e; }
        });
        if (nearest) {
            u._fisherTargeting = true;
            fishermanHook(u, nearest);
            u._fisherTargeting = false;
            return mark();
        }
        return false;
    }
    return false;
}
function initAiHand() {
    const ids = (gameState.aiDeck || []).map(c => c.id);
    for (let i = ids.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [ids[i], ids[j]] = [ids[j], ids[i]];
    }
    gameState.aiHandIds = ids.slice(0, 5);
    gameState._aiDeckCycle = ids.slice(5);
}
function rotateAiHand(cardId) {
    if (!gameState.aiHandIds || !cardId) return;
    const idx = gameState.aiHandIds.indexOf(cardId);
    if (idx < 0) return;
    gameState.aiHandIds.splice(idx, 1);
    if (gameState._aiDeckCycle && gameState._aiDeckCycle.length) {
        gameState.aiHandIds.push(gameState._aiDeckCycle.shift());
        gameState._aiDeckCycle.push(cardId);
    } else {
        gameState.aiHandIds.push(cardId);
    }
}
function aiCardCost(card) {
    if (!card) return 0;
    if (card.reviveCarrot) return 3;
    if (card.grandWizard) return gwCostFor("blue");
    if (card.yogg) return getYoggCost();
    return card.cost || 0;
}
function aiSpellIsAuto(card) {
    if (!card || !card.spell) return false;
    if (card.reviveCarrot || card.edo || card.jadeBreak) return false;
    return !!(card.spellDamage || card.logDamage || card.lgtDamage || card.missileLaunch || card.rollingStone || card.rage || card.leftover || card.stoneWall || card.heal || card.magicShield || card.evilMoon || card.shieldSpell);
}
function aiDeployCard(card) {
    if (!card || card.heroUnit) return false;
    const cost = aiCardCost(card);
    if (gameState.blueEnergy < cost) return false;
    // 黑绝:优先附身己方未附身单位
    if (card.blackZetsu) {
        const hosts = gameState.units.filter(u => u.team === "blue" && !u._possessed && !u.blackZetsu && !u._removing);
        if (hosts.length > 0) {
            const host = hosts[Math.floor(Math.random() * hosts.length)];
            gameState.blueEnergy -= cost; updateEnergyDisplay();
            possessUnit(card, host);
            rotateAiHand(card.id);
            return true;
        }
    }
    const spots = [];
    for (let r = 3; r <= 13; r++) {
        for (let c = 10; c <= 19; c++) {
            if (gameState.units.some(u => u.row === r && u.col === c)) continue;
            if (isBlueBase(r, c) || isRedBase(r, c)) continue;
            spots.push([r, c]);
        }
    }
    if (!spots.length) return false;
    const spot = spots[Math.floor(Math.random() * spots.length)];
    const unit = createUnitFromCard(card, "blue", spot[0], spot[1]);
    gameState.units.push(unit);
    renderUnit(unit);
    gameState.blueEnergy -= cost;
    updateEnergyDisplay();
    runDeployEffects(unit);
    rotateAiHand(card.id);
    return true;
}
// 单次花费:优先下高费单位,其次放自动法术;能花就返回 true
function aiSpendOnce() {
    const deck = gameState.aiDeck || [];
    if (!gameState.aiHandIds || !gameState.aiHandIds.length) initAiHand();
    const hand = (gameState.aiHandIds || []).map(id => deck.find(c => c.id === id)).filter(c => c && !c.heroUnit);
    if (!hand.length) return false;
    const energy = gameState.blueEnergy || 0;
    const fieldCount = (id) => gameState.units.filter(u => u.team === "blue" && u.cardId === id && !u._removing).length;
    const affordable = hand.filter(c => aiCardCost(c) <= energy);
    if (!affordable.length) return false;
    const blueUnits = gameState.units.filter(u => u.team === "blue" && !u._removing).length;
    // 1) 部署单位(高费优先,尽量把能量花光)
    const unitCards = affordable
        .filter(c => !c.spell && !c.trainingOnly && !c.heroUnit && fieldCount(c.id) < 2)
        .sort((a, b) => aiCardCost(b) - aiCardCost(a));
    if (unitCards.length && blueUnits < 16) {
        if (aiDeployCard(unitCards[0])) return true;
    }
    // 2) 释放法术
    const spellCards = affordable
        .filter(c => aiSpellIsAuto(c))
        .sort((a, b) => aiCardCost(b) - aiCardCost(a));
    if (spellCards.length) {
        const sc = spellCards[0];
        const caster = gameState.units.find(u => u.team === "blue" && !u._removing) || { team: "blue", row: 15, col: 12 };
        gameState.blueEnergy -= aiCardCost(sc);
        updateEnergyDisplay();
        castRandomSpell(sc, caster);
        rotateAiHand(sc.id);
        return true;
    }
    return false;
}
function aiSpendLoop(budget) {
    if (gameState.gameOver || gameState.currentTurn !== "blue") return;
    if (budget <= 0) { aiMoveAndAttack(); return; }
    let acted = false;
    try { acted = aiSpendOnce(); } catch (e) { acted = false; }
    if (acted) setTimeout(() => aiSpendLoop(budget - 1), 430);
    else aiMoveAndAttack();
}
function aiTurn() {
    if (gameState._meteorAnimating) { setTimeout(aiTurn, 200); return; }
    if (gameState.gameOver || gameState.currentTurn !== "blue") return;
    if (!gameState.aiDeck || !gameState.aiDeck.length) { aiMoveAndAttack(); return; }
    if (!gameState.aiHandIds || !gameState.aiHandIds.length) initAiHand();
    // 每回合最多 8 次花费动作(下兵/法术),尽量把能量花光
    aiSpendLoop(8);
}

function aiMoveAndAttack() {
    if (gameState.gameOver) return;
    const aiUnits = gameState.units.filter(u => u.team === "blue");
    // 第一阶段:移动(所有AI单位先走位,不攻击)
    aiUnits.forEach(u => {
        if (gameState.attackedUnits.has(u.id)) return;
        // 被击倒:无法行动(不移动不攻击)
        if (u._knockedDown) { gameState.attackedUnits.add(u.id); return; }
        // 冰冻/眩晕/树缠:本回合无法行动
        if (u.frozen || u.stunned || u.treeBound) { gameState.attackedUnits.add(u.id); return; }
        // 技能:先用技能,但仍可继续移动与攻击(技能不再直接结束该单位回合)
        aiUseSkill(u);
        const tk = getTaunter(u);
        // 没有攻击能力的辅助单位:照样向前走位
        if (!u.attack && !u.percentAttack && !u.meleeAttack) {
            aiMoveUnit(u, tk);
            return;
        }
        const atkRng = u.attackRange || 1;
        // 已能攻击到敌人/大本营:原地等待攻击阶段
        let canAtk = false;
        gameState.units.forEach(e => {
            if (e.team === "red" && (!tk || e.id === tk.id) && !e.ghost && !isUnitUntargetable(e)) {
                if (u.hogRider && !e.building) return;
                if ((u.golem || u.golemMini) && !e.building) return;
                if (u.royalGiant && !e.building) return;
                if (u.balloon && !e.building) return;
                if (e.flying && !canHitAirUnit(u)) return;
                if (e.teslaHidden) return;
                if (Math.max(Math.abs(e.row-u.row), Math.abs(e.col-u.col)) <= atkRng) canAtk = true;
            }
        });
        if (!canAtk && !u.inMusou) {
            for (let r = 25; r <= 27; r++) for (let c = 10; c <= 13; c++) {
                if (Math.max(Math.abs(r-u.row), Math.abs(c-u.col)) <= atkRng) canAtk = true;
            }
        }
        if (canAtk) return;
        aiMoveUnit(u, tk);
    });
    // 第二阶段:攻击(延迟800ms,给玩家看清移动)
    setTimeout(() => {
        if (gameState.gameOver) return;
        aiUnits.forEach(u => {
            if (gameState.attackedUnits.has(u.id)) return;
            // 被击倒:无法行动
            if (u._knockedDown) { gameState.attackedUnits.add(u.id); return; }
            // 冰冻/眩晕/树缠:本回合无法行动
            if (u.frozen || u.stunned || u.treeBound) { gameState.attackedUnits.add(u.id); return; }
            const tk = getTaunter(u);
            aiUseSkill(u);
            if (!u.attack && !u.percentAttack && !u.meleeAttack) { gameState.attackedUnits.add(u.id); return; }
            const atkRng = u.attackRange || 1;
            // 攻击范围内敌方单位
            let nearest = null, minD = Infinity;
            gameState.units.filter(e => e.team === "red" && (!tk || e.id === tk.id) && !isUnitUntargetable(e)).forEach(e => {
                if (u.hogRider && !e.building) return;
                if ((u.golem || u.golemMini) && !e.building) return;
                if (u.royalGiant && !e.building) return;
                if (u.balloon && !e.building) return;
                if (e.flying && !canHitAirUnit(u)) return;
                if (e.teslaHidden) return;
                const d = Math.max(Math.abs(e.row-u.row), Math.abs(e.col-u.col));
                if (d <= atkRng && d < minD) { nearest = e; minD = d; }
            });
            if (nearest) {
                gameState.selectedUnit = u;
                attackUnit(nearest);
                gameState.selectedUnit = null;
                gameState.attackedUnits.add(u.id);
                return;
            }
            // 攻击范围内红方大本营(无双状态不打大本营)
            let inBaseRange = false;
            for (let r = 25; r <= 27; r++) for (let c = 10; c <= 13; c++) {
                const d = Math.max(Math.abs(r-u.row), Math.abs(c-u.col));
                if (d <= atkRng) { inBaseRange = true; break; }
            }
            if (inBaseRange && !u.inMusou) {
                gameState.selectedUnit = u;
                attackBase(false);
                gameState.selectedUnit = null;
                gameState.attackedUnits.add(u.id);
                return;
            }
            gameState.attackedUnits.add(u.id);
        });
        // 第三阶段:结束回合(再延迟800ms)
        setTimeout(() => { if (!gameState.gameOver) endTurn(); }, 800);
    }, 800);
}
// AI移动:朝最近红方单位/大本营走
function aiMoveUnit(u, tk) {
    let targetR = 26, targetC = 11;
    let closestEnemy = null, cDist = Infinity;
    gameState.units.filter(e => e.team === 'red' && (!tk || e.id === tk.id)).forEach(e => {
        if (u.hogRider && !e.building) return;
        if ((u.golem || u.golemMini) && !e.building) return;
                if (u.royalGiant && !e.building) return;
                if (u.balloon && !e.building) return;
        if (e.flying && !canHitAirUnit(u)) return;
        if (e.teslaHidden) return;
        const d = Math.max(Math.abs(e.row-u.row), Math.abs(e.col-u.col));
        if (d < cDist) { closestEnemy = e; cDist = d; }
    });
    if (closestEnemy) { targetR = closestEnemy.row; targetC = closestEnemy.col; }
    const oldR = u.row, oldC = u.col, rng = u.moveRange;
    let br = u.row, bc = u.col, bd = Infinity;
    // 直接朝大本营走
    for (let dr = -rng; dr <= rng; dr++) for (let dc = -rng; dc <= rng; dc++) {
        if (Math.abs(dr)+Math.abs(dc) > rng) continue;
        const nr = u.row+dr, nc = u.col+dc;
        if (!isValidPosition(nr, nc)) continue;
        if (gameState.units.some(e => e.row===nr && e.col===nc)) continue;
        if (isBlueBase(nr, nc) || isRedBase(nr, nc)) continue;
        const d = Math.abs(nr-26)+Math.abs(nc-11);
        if (d < bd) { br = nr; bc = nc; bd = d; }
    }
    if (br !== oldR || bc !== oldC) {
        const oc = gameState.board[oldR][oldC], ncell = gameState.board[br][bc];
        const el = oc.querySelector('.unit');
        if (el) { oc.removeChild(el); ncell.appendChild(el); }
        u.row = br; u.col = bc;
        // AI 移动同样播放平移动画
        slideUnitElement(el, oldR, oldC, br, bc);
        gameState.moveUsed[u.id] = (gameState.moveUsed[u.id]||0) + (Math.abs(br-oldR)+Math.abs(bc-oldC));
        syncShinraFieldToOwner(u);
        // AI 移动:冰场跟随本体
        if (u.eliteIce && u._iceSkillActive) {
            gameState.iceFields.forEach(f => { if (f.owner === u.id) { f.row = br; f.col = bc; } });
            renderIceFields();
            if (!gameState.gbMode) freezeEnemiesInIce(gameState.iceFields.find(f => f.owner === u.id));
        }
        // 皮尔斯:移动路线拾取弹壳
        if (u.pierce) {
            const path = [];
            const steps = Math.max(Math.abs(br-oldR), Math.abs(bc-oldC));
            for (let i = 0; i <= steps; i++) {
                const pr = Math.round(oldR + (br-oldR) * i / steps);
                const pc = Math.round(oldC + (bc-oldC) * i / steps);
                if (!path.some(p => p[0] === pr && p[1] === pc)) path.push([pr, pc]);
            }
            let guard = 0;
            while (guard < 30 && gameState.shells.length > 0) {
                const idx = gameState.shells.findIndex(s => path.some(p => p[0] === s.row && p[1] === s.col));
                if (idx === -1) break;
                gameState.shells.splice(idx, 1);
                renderShells();
                pierceShellAutoAttack(u);
                guard++;
            }
        }
    }
}


// 双击棋盘上的单位显示信息面板
function handleCellDblClick(e) {
    const cell = e.currentTarget;
    const row = parseInt(cell.dataset.row);
    const col = parseInt(cell.dataset.col);
    const unit = gameState.units.find(u => u.row === row && u.col === col);
    if (unit) {
        if (unit.camera) { takeCameraPhoto(unit); return; }
        showUnitInfo(unit);
    }
}

// 长按棋盘单位显示卡牌式信息
let longPressTimer = null;
gameBoard.addEventListener('mousedown', startLongPress);
gameBoard.addEventListener('touchstart', startLongPress, {passive:true});
gameBoard.addEventListener('mouseup', cancelLongPress);
gameBoard.addEventListener('touchend', cancelLongPress);
gameBoard.addEventListener('mouseleave', cancelLongPress);

function startLongPress(e) {
    const cell = e.target.closest('.cell');
    if (!cell) return;
    const row = parseInt(cell.dataset.row);
    const col = parseInt(cell.dataset.col);
    const unit = gameState.units.find(u => u.row === row && u.col === col);
    if (!unit) return;
    longPressTimer = setTimeout(() => showUnitCardInfo(unit), 1500);
}
function cancelLongPress() { if (longPressTimer) { clearTimeout(longPressTimer); longPressTimer = null; } }

function showUnitCardInfo(unit) {
    cardName.textContent = unit.name;
    cardAttack.textContent = unit.attack;

    document.querySelector('#cardHp').parentElement.querySelector('.label').textContent = '生命值:';
    cardHp.textContent = (unit.currentHp < unit.maxHp ? unit.currentHp + ' / ' + unit.maxHp : String(unit.maxHp));

    cardMove.textContent = unit.moveRange;
    if (unit.meleeAttack) {
        cardRange.textContent = '远:' + unit.attackRange + '格 ' + unit.attack + '伤  近:' + unit.meleeRange + '格 ' + unit.meleeAttack + '伤';
    } else {
        cardRange.textContent = unit.attackRange;
    }

    const extras = [];
    if (unit.armor) extras.push('护甲:' + unit.armor);
    if (unit.flying) extras.push('空中单位');
    document.querySelector('#cardCost').parentElement.querySelector('.label').textContent = '状态:';
    cardCost.textContent = (gameState.attackedUnits.has(unit.id) ? '已攻击' : '可攻击') + (extras.length ? ' | ' + extras.join(' · ') : '');

    const descEl = document.getElementById('cardDesc');
    if (descEl) descEl.textContent = (unit.currentHp < unit.maxHp ? '已受伤' : '满血') + ' | ' + (unit.team === 'red' ? '红方' : '蓝方');

    cardInfoPanel.classList.remove('hidden');
}

// 部署弹窗卡牌点击--事件委托:在父容器上统一监听,取代逐卡牌绑定的 addEventListener
battleDeckGrid.addEventListener('click', (e) => {
    const card = e.target.closest('.battle-deck-card');
    if (!card) return;
    if (window.playCardSfx) window.playCardSfx();

    // AI模式:蓝色回合由AI控制,玩家不能替AI部署
    if (gameState.aiMode && gameState.currentTurn === 'blue') return;
    // 联机模式:只能在自己的回合部署(轮到对方时不能替对方部署)
    if (gameState.onlineMode && gameState.currentTurn !== onlineTeam) return;

    // 后手能量卡:蓝方+1能量,整局一次用完消失
    if (card.dataset.energyCard) {
        if (gameState.currentTurn === 'blue') {
            gameState.blueEnergy = Math.min(gameState.blueEnergy + 1, gameState.blueMaxEnergy || gameState.maxEnergy);
            updateEnergyDisplay();
            showHeroDeployText({ row: gameState.deployTargetRow, col: gameState.deployTargetCol, team: 'blue' }, '+1能量', '#3498db', 1000);
        }
        gameState._blueEnergyCardLeft = false;
        closeDeployModalFunc();
        return;
    }
    const index = parseInt(card.dataset.index);
    const cost = parseInt(card.dataset.cost);
    const currentEnergy = gameState.currentTurn === 'red' ? gameState.redEnergy : gameState.blueEnergy;

    if (currentEnergy < cost) return;

    // 同名英雄唯一:场上已有存活同名单位则不能部署(脱困古神·尤格-萨隆;雷诺家族互斥)
    const deckCard = gameState.battleDeck[index];
    if (isUniqueGroupBlocked(deckCard)) {
        showHeroDeployText({ row: gameState.deployTargetRow, col: gameState.deployTargetCol, team: gameState.currentTurn }, '已有同名单位存活', '#e74c3c', 1200);
        return;
    }

    gameState.deployPosition = index;
    deployUnit(gameState.deployTargetRow, gameState.deployTargetCol);
    closeDeployModalFunc();
});

// 卡包排序:按费用 / 按稀有度 / 金铲铲卡池
window._gbCardPoolView = false;
function setSortActive(which) {
    const costBtn = document.getElementById('sortByCostBtn');
    const rareBtn = document.getElementById('sortByRarityBtn');
    const gbBtn = document.getElementById('sortByGbBtn');
    if (costBtn) costBtn.classList.toggle('active', which === 'cost');
    if (rareBtn) rareBtn.classList.toggle('active', which === 'rarity');
    if (gbBtn) gbBtn.classList.toggle('active', which === 'gb');
}
document.getElementById('sortByCostBtn').addEventListener('click', () => {
    window._gbCardPoolView = false;
    gameState.cardCollection.sort((a, b) => (a.cost || 0) - (b.cost || 0));
    setSortActive('cost');
    renderCardCollection();
});
const _gbPoolTabsEl = document.getElementById('gbPoolTabs');
if (_gbPoolTabsEl) _gbPoolTabsEl.addEventListener('click', (e) => {
    const btn = e.target.closest ? e.target.closest('.gb-pool-tab') : null;
    if (!btn) return;
    window._gbPoolTab = btn.dataset.pool || 'star1';
    renderCardCollection();
});
const _gbSortBtn = document.getElementById('sortByGbBtn');
if (_gbSortBtn) _gbSortBtn.addEventListener('click', () => {
    window._gbCardPoolView = true;
    setSortActive('gb');
    renderCardCollection();
});
document.getElementById('sortByRarityBtn').addEventListener('click', () => {
    window._gbCardPoolView = false;
    const rank = { white: 0, green: 1, blue: 2, purple: 3, gold: 4, rainbow: 5 };
    const rarityOf = c => c.rarity || (c.rainbow ? 'rainbow' : (c.hero ? 'gold' : 'white'));
    gameState.cardCollection.sort((a, b) => {
        const ra = rank[rarityOf(a)] || 0;
        const rb = rank[rarityOf(b)] || 0;
        if (ra !== rb) return ra - rb;
        return (a.cost || 0) - (b.cost || 0);
    });
    setSortActive('rarity');
    renderCardCollection();
});

// 卡包标签切换
cardCollectionTab.addEventListener('click', () => switchTab('collection'));
battleDeckTab.addEventListener('click', () => switchTab('deck'));
heroTab.addEventListener('click', () => { renderHeroGrid(); switchTab('hero'); });

window.addEventListener('resize', () => { if (typeof positionChatMessages === 'function') positionChatMessages(); });

// 聊天消息定位到棋盘右侧
function positionChatMessages() {
    const cont = gameBoard.parentElement;
    const boardRect = gameBoard.getBoundingClientRect();
    const contRect = cont.getBoundingClientRect();
    chatMessages.style.left = Math.max(4, (boardRect.right - contRect.left) + 8) + 'px';
    chatMessages.style.right = 'auto';
}

// 聊天系统
const chatBtn = document.getElementById('chatBtn');
const chatOptions = document.getElementById('chatOptions');
const chatMessages = document.getElementById('chatMessages');
let chatLastSend = 0;
chatBtn.addEventListener('click', (e) => {
    e.stopPropagation();
    chatOptions.classList.toggle('hidden');
});
document.querySelectorAll('.chat-option').forEach(btn => {
    btn.addEventListener('click', (e) => {
        e.stopPropagation();
        sendChatMessage(btn.dataset.text);
        chatOptions.classList.add('hidden');
    });
});
function sendChatMessage(text) {
    const now = Date.now();
    if (now - chatLastSend < 500) return; // 0.5秒冷却
    chatLastSend = now;
    const msg = document.createElement('div');
    msg.className = 'chat-msg';
    msg.textContent = text;
    chatMessages.appendChild(msg);
    setTimeout(() => {
        msg.classList.add('chat-msg-out');
        setTimeout(() => { if (msg.parentNode) msg.parentNode.removeChild(msg); }, 500);
    }, 1500); // 1.5秒后渐变消失
    // 联机模式:聊天消息同步给对方
    if (gameState.onlineMode && typeof ws !== 'undefined' && ws && ws.readyState === 1) {
        ws.send(JSON.stringify({ type: 'chat', text }));
    }
}

// 点击页面其他地方关闭卡牌信息面板 + 点击棋盘外空白取消选中
var outsideClickCancel = () => {
    if (gameState.selectedUnit) {
        clearHighlights();
        gameState.selectedUnit = null;
    }
};
document.addEventListener('click', (e) => {
    if (e.target.closest('.card-info-panel') || e.target.closest('.card-info-btn') || e.target.closest('.cell') || e.target.closest('.battle-deck-card') || e.target.closest('.deck-card') || e.target.closest('#deployModal') || e.target.closest('button')) return;
    cardInfoPanel.classList.add('hidden');
    outsideClickCancel();
});

// 初始化
initPreviewBoard();

// 导出用于调试
window.gameState = gameState;

// ===== 海月 UI 绑定 =====
(function wireHaiyue() {
    const b1 = document.getElementById('haiyueSkill1Btn');
    const b2 = document.getElementById('haiyueSkill2Btn');
    const b3 = document.getElementById('haiyueSkill3Btn');
    const cb = document.getElementById('closeHaiyueModal');
    const tb = document.getElementById('haiyueToggleBtn');
    if (b1) b1.addEventListener('click', () => { const u = gameState._haiyueSelected; if (u) haiyueSkill1(u); });
    if (b2) b2.addEventListener('click', () => { const u = gameState._haiyueSelected; if (u) haiyueSkill2(u); });
    if (b3) b3.addEventListener('click', () => { const u = gameState._haiyueSelected; if (u) haiyueSkill3(u); });
    if (cb) cb.addEventListener('click', closeHaiyueSkillModal);
    if (tb) tb.addEventListener('click', (e) => { e.stopPropagation(); toggleHaiyueIllusionView(); });
})();

// ===== 杨戬 UI 绑定 =====
(function wireYangjian() {
    const b1 = document.getElementById('yjSkill1Btn');
    const b2 = document.getElementById('yjSkill2Btn');
    const b3 = document.getElementById('yjSkill3Btn');
    const cb = document.getElementById('closeYangjianModal');
    if (b1) b1.addEventListener('click', () => { const u = gameState._yjSelected; if (u) yangjianSkill1(u); });
    if (b2) b2.addEventListener('click', () => { const u = gameState._yjSelected; if (u) yangjianSkill2(u); });
    if (b3) b3.addEventListener('click', () => { const u = gameState._yjSelected; if (u) yangjianSkill3(u); });
    if (cb) cb.addEventListener('click', closeYangjianSkillModal);
})();
// 复活萝卜弹窗关闭
(function wireReviveCarrot() {
    const cb = document.getElementById('closeReviveModal');
    if (cb) cb.addEventListener('click', closeReviveCarrotModal);
})();
// ===== 太乙真人 UI 绑定 =====
(function wireTaiyi() {
    const b1 = document.getElementById('tySkill1Btn');
    const b2 = document.getElementById('tySkill2Btn');
    const b3 = document.getElementById('tySkill3Btn');
    const cb = document.getElementById('closeTaiyiModal');
    if (b1) b1.addEventListener('click', () => { const u = gameState._tySelected; if (u) taiyiSkill1(u); });
    if (b2) b2.addEventListener('click', () => { const u = gameState._tySelected; if (u) taiyiSkill2(u); });
    if (b3) b3.addEventListener('click', () => { const u = gameState._tySelected; if (u) taiyiSkill3(u); });
    if (cb) cb.addEventListener('click', closeTaiyiSkillModal);
})();
// ===== 加布里埃尔 UI 绑定 =====
(function wireGabriel() {
    const b1 = document.getElementById('gbSkill1Btn');
    const b2 = document.getElementById('gbSkill2Btn');
    const b3 = document.getElementById('gbSkill3Btn');
    const cb = document.getElementById('closeGabrielModal');
    if (b1) b1.addEventListener('click', () => { const u = gameState._gbSelected; if (u) gbSkill1(u); });
    if (b2) b2.addEventListener('click', () => { const u = gameState._gbSelected; if (u) gbSkill2(u); });
    if (b3) b3.addEventListener('click', () => { const u = gameState._gbSelected; if (u) gbSkill3(u); });
    if (cb) cb.addEventListener('click', closeGabrielSkillModal);
})();

// ===== 设置界面(自动攻击 + 音量) =====
(function wireSettings() {
    const btn = document.getElementById("settingsBtn");
    const m = document.getElementById("settingsModal");
    const auto = document.getElementById("settingAutoAttack");
    const autoMove = document.getElementById("settingAutoMove");
    const vol = document.getElementById("settingVolume");
    const volVal = document.getElementById("settingVolumeValue");
    const sfxSlider = document.getElementById("settingSfxVolume");
    const sfxVal = document.getElementById("settingSfxVolumeValue");
    const close = document.getElementById("closeSettingsBtn");
    if (!btn || !m) return;
    try { auto.checked = localStorage.getItem("chessAutoAttack") === "on"; } catch (e) {}
    try { if (autoMove) autoMove.checked = localStorage.getItem("chessAutoMove") === "on"; } catch (e) {}
    let v = 1;
    try { const sv = parseFloat(localStorage.getItem("chessVolume")); if (!isNaN(sv)) v = Math.max(0, Math.min(1, sv)); } catch (e) {}
    if (vol) { vol.value = Math.round(v * 100); if (volVal) volVal.textContent = Math.round(v * 100) + "%"; }
    let sv = 0.8;
    try { const raw = parseFloat(localStorage.getItem('chessSfxVolume')); if (!isNaN(raw)) sv = Math.max(0, Math.min(1, raw)); } catch (e) {}
    window.chessSfxVolume = sv;
    if (sfxSlider) { sfxSlider.value = Math.round(sv * 100); }
    if (sfxVal) sfxVal.textContent = (Math.round(sv * 100) === 0 ? "0%(静音)" : Math.round(sv * 100) + "%");
    if (window.chessMusic && window.chessMusic.setVolume) window.chessMusic.setVolume(v);
    btn.addEventListener("click", () => m.classList.remove("hidden"));
    if (close) close.addEventListener("click", () => m.classList.add("hidden"));
    const openSfxBtn = document.getElementById("openSfxSettingsBtn");
    const diagBtn = document.getElementById("openAudioDiagBtn");
    if (diagBtn) diagBtn.addEventListener("click", () => {
        const sm = document.getElementById("settingsModal");
        if (sm) sm.classList.add("hidden");
        openAudioDiag();
    });
    const closeDiag = document.getElementById("closeAudioDiagBtn");
    if (closeDiag) closeDiag.addEventListener("click", () => closeAudioDiag());
    if (openSfxBtn) openSfxBtn.addEventListener("click", () => {
        const sm = document.getElementById("settingsModal");
        if (sm) sm.classList.add("hidden");
        openSfxSettings();
    });
    const closeSfxBtn = document.getElementById("closeSfxSettingsBtn");
    if (closeSfxBtn) closeSfxBtn.addEventListener("click", () => closeSfxSettings());
    const resetSfxBtn = document.getElementById("resetSfxSettingsBtn");
    if (resetSfxBtn) resetSfxBtn.addEventListener("click", () => { try { localStorage.removeItem("chessSfxGains"); } catch (e) {} renderSfxSettingsList(); });
    const sfxModalEl = document.getElementById("sfxSettingsModal");
    if (sfxModalEl) sfxModalEl.addEventListener("click", (e) => { if (e.target === sfxModalEl) closeSfxSettings(); });
    const audioTestBtn = document.getElementById("settingAudioTest");
    if (audioTestBtn) audioTestBtn.addEventListener("click", () => {
        try { if (window.chessMusic && window.chessMusic.play) window.chessMusic.play(); } catch (e) {}
        try { if (window.chessMusic && !window.chessMusic.isEnabled()) window.chessMusic.toggle(); } catch (e) {}
        if (window.playSfx) window.playSfx("madara_musou", 1, true); // 测试时不受静音影响
        const tip = document.getElementById("settingSfxVolumeValue");
        if (tip) { const old = tip.textContent; tip.textContent = "已播放"; setTimeout(() => { tip.textContent = old; }, 900); }
    });
    m.addEventListener("click", (e) => { if (e.target === m) m.classList.add("hidden"); });
    if (autoMove) autoMove.addEventListener("change", () => {
        try { localStorage.setItem("chessAutoMove", autoMove.checked ? "on" : "off"); } catch (e) {}
    });
    if (auto) auto.addEventListener("change", () => {
        try { localStorage.setItem("chessAutoAttack", auto.checked ? "on" : "off"); } catch (e) {}
    });
    if (sfxSlider) sfxSlider.addEventListener('input', () => {
        const p = Math.max(0, Math.min(100, parseInt(sfxSlider.value, 10) || 0));
        window.chessSfxVolume = p / 100;
        if (sfxVal) sfxVal.textContent = (p === 0 ? '0%(静音)' : p + '%');
        try { localStorage.setItem('chessSfxVolume', String(p / 100)); } catch (e) {}
    });
    if (vol) vol.addEventListener("input", () => {
        const p = Math.max(0, Math.min(100, parseInt(vol.value, 10) || 0));
        if (volVal) volVal.textContent = p + "%";
        if (window.chessMusic && window.chessMusic.setVolume) window.chessMusic.setVolume(p / 100);
    });
})();


// ===== 技能实时冷却(普通模式):无冷却技能统一 8 秒,原有 n 回合冷却按 8+(n-1)*3 秒 =====
const SKILL_CD_BASE_MS = 8000;
const SKILL_CD_STEP_MS = 3000;
// 函数名 -> 原回合冷却数(0/1 表示原本没有冷却)
const SKILL_CD_FUNCS = {
    haiyueSkill1: 0, haiyueSkill2: 0, haiyueSkill3: 3,
    yangjianSkill1: 0, yangjianSkill2: 0, yangjianSkill3: 0,
    taiyiSkill1: 0, taiyiSkill2: 0, taiyiSkill3: 0,
    deepBlueHook: 0, deepBlueSpike: 2,
    yoggSkill3: 0, yoggChaos: 0, yoggFrenzy: 0,
    lvbuSkill1: 0, lvbuSkill2: 0,
    guySkyDrive: 0, guyElephantStomp: 0, guyChargeAttack: 0,
    sasukeUltimateAt: 0,
    beeHormoneShoot: 0, beeRevive: 0,
    char2cShellMode: 0,
    stormBreath: 1,
    doriaSong: 0, doriaLeap: 0, doriaHeavenCast: 0,
    madaraUseS1: 0, madaraUseStomp: 0, activateMusou: 0,
    painUseShinra: 2, banshoTenin: 0, chibakuTensei: 0,
    activateEliteKnightSkill: 2, activateEliteIceSkill: 0,
    activateKaiUlt: 0, activateChakra: 0, activateGaleSkill: 0,
    activateErinSkill: 0, activateHashiramaSkill: 0,
    heroUseSkill: 0,
    gbFire1: 0, kiwiThrow: 0,
    shangboleSwitchForm: 0, enterShangboleSpyMode: 0, teleportShangbole: 0
};

function skillCdDurationMs(turns) {
    const n = Math.max(0, turns | 0);
    return SKILL_CD_BASE_MS + n * SKILL_CD_STEP_MS;
}
// 单位某个技能剩余冷却(毫秒)
function skillCdLeftMs(u, name) {
    if (!u || !u._skillReady) return 0;
    const at = name ? u._skillReady[name] : Math.max(0, ...Object.values(u._skillReady));
    return at ? Math.max(0, at - Date.now()) : 0;
}
function skillCdBlocked(u, name) {
    if (!u || !gameState.gbMode) return false;
    const left = skillCdLeftMs(u, name);
    if (left <= 0) return false;
    try { showHeroDeployText(u, '技能冷却 ' + Math.ceil(left / 1000) + 's', '#95a5a6', 900); } catch (e) {}
    return true;
}
function skillCdApply(u, name, turns) {
    if (!u || !gameState.gbMode) return;
    if (!u._skillReady) u._skillReady = {};
    // 羁绊(忍者)+ 海克斯(冷却核心/时间领主)可缩短实时技能冷却
    const _cut = (u._gbCdCutMs || 0) + (u._gbItemCdMs || 0) + (gameState._gbHexCdCutMs || 0);
    const _floor = Math.max(1500, gameState._gbHexCdFloorMs || 1500);
    const _cdMs = Math.max(_floor, skillCdDurationMs(turns) - _cut);
    u._skillReady[name] = Date.now() + _cdMs;
    paintSkillCdBadge(u);
}
function paintSkillCdBadge(u) {
    try {
        if (!u || !gameState.gbMode || !gameState.board) return;
        const row = gameState.board[u.row];
        if (!row || !row[u.col]) return;
        const el = row[u.col].querySelector('.unit');
        if (!el) return;
        let b = el.querySelector('.skill-cd-badge');
        const left = skillCdLeftMs(u);
        if (left > 0) {
            if (!b) { b = document.createElement('div'); b.className = 'skill-cd-badge'; el.appendChild(b); }
            b.textContent = Math.ceil(left / 1000) + 's';
        } else if (b) { b.remove(); }
    } catch (e) {}
}
function installSkillCooldowns() {
    Object.keys(SKILL_CD_FUNCS).forEach(name => {
        const orig = window[name];
        if (typeof orig !== 'function' || orig.__cdWrapped) return;
        const turns = SKILL_CD_FUNCS[name];
        const wrapped = function () {
            const args = arguments;
            let u = null;
            for (let i = 0; i < args.length; i++) {
                const a = args[i];
                if (a && typeof a === 'object' && a.team && a.row != null) { u = a; break; }
            }
            if (!u) u = gameState.selectedUnit;
            // 多段技能续接(如须佐火遁第二段):只放行不重新扣冷却
            const stage = args.length > 3 && typeof args[3] === 'number' ? args[3] : 0;
            if (stage > 1) return orig.apply(this, args);
            if (skillCdBlocked(u, name)) return false;
            const r = orig.apply(this, args);
            skillCdApply(u, name, turns);
            return r;
        };
        wrapped.__cdWrapped = true;
        wrapped.__cdOrig = orig;
        window[name] = wrapped;
    });
}
window.addEventListener('load', () => { try { installSkillCooldowns(); } catch (e) {} });
setInterval(() => {
    try {
        if (!gameState || !gameState.gbMode || !gameState.units) return;
        gameState.units.forEach(u => { if (u && u._skillReady) paintSkillCdBadge(u); });
    } catch (e) {}
}, 500);

// ===== 喷火特效:朝目标方向喷出火焰 =====
function fireFlameJet(atk, target) {
    try {
        if (!atk) return;
        const board = document.getElementById('gameBoard');
        if (!board) return;
        const aEl = document.querySelector('.unit[data-unit-id="' + atk.id + '"]');
        if (!aEl) return;
        const ar = aEl.getBoundingClientRect();
        const ax = ar.left + ar.width / 2;
        const ay = ar.top + ar.height / 2;
        let tr = null;
        if (target) {
            const tEl = document.querySelector('.unit[data-unit-id="' + target.id + '"]');
            if (tEl) tr = tEl.getBoundingClientRect();
            else if (gameState.board[target.row] && gameState.board[target.row][target.col]) {
                tr = gameState.board[target.row][target.col].getBoundingClientRect();
            }
        }
        if (!tr) return;
        const tx = tr.left + tr.width / 2;
        const ty = tr.top + tr.height / 2;
        const dx = tx - ax, dy = ty - ay;
        const dist = Math.max(20, Math.hypot(dx, dy));
        const ang = Math.atan2(dy, dx) * 180 / Math.PI;
        const size = Math.max(16, ar.width);
        const jet = document.createElement('div');
        jet.className = 'flame-jet';
        jet.style.left = ax + 'px';
        jet.style.top = ay + 'px';
        jet.style.width = (dist * 1.02 + size * 0.5) + 'px';
        jet.style.height = (size * 0.95) + 'px';
        jet.style.transform = 'translateY(-50%) rotate(' + ang + 'deg)';
        jet.innerHTML = '<div class="fj-glow"></div><div class="fj-core"></div><div class="fj-muzzle"></div>';
        document.body.appendChild(jet);
        const N = 18;
        for (let i = 0; i < N; i++) {
            const p = document.createElement('div');
            p.className = 'fj-p';
            const r = size * (0.10 + Math.random() * 0.18);
            p.style.width = r + 'px';
            p.style.height = r + 'px';
            p.style.left = '0px';
            p.style.top = (50 + (Math.random() - 0.5) * 26) + '%';
            const spread = (Math.random() - 0.5) * size * 0.55;
            const reach = dist * (0.7 + Math.random() * 0.5);
            const dur = 240 + Math.random() * 260;
            const delay = Math.random() * 90;
            p.animate([
                { transform: 'translate(0px,' + (spread * 0.15) + 'px) scale(0.45)', opacity: 0.95 },
                { transform: 'translate(' + (reach * 0.55) + 'px,' + (spread * 0.65) + 'px) scale(1.25)', opacity: 0.9, offset: 0.5 },
                { transform: 'translate(' + reach + 'px,' + spread + 'px) scale(0.3)', opacity: 0 }
            ], { duration: dur, delay: delay, easing: 'cubic-bezier(.18,.72,.32,1)', fill: 'forwards' });
            jet.appendChild(p);
        }
        const hit = document.createElement('div');
        hit.className = 'fj-hit';
        hit.style.left = tx + 'px';
        hit.style.top = ty + 'px';
        hit.style.width = (size * 1.5) + 'px';
        hit.style.height = (size * 1.5) + 'px';
        document.body.appendChild(hit);
        setTimeout(() => hit.remove(), 520);
        setTimeout(() => jet.remove(), 640);
    } catch (e) {}
}
