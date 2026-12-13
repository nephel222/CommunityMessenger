export type SelectorGroups = Record<string, {
    code: string,
    name: string
}>;

export interface SelectorData {
    name: string,
    value: string,
    image?: string,
    iconUrl?: string
};
export type SelectorParts = Record<string, SelectorData>;

export interface SelectorStruct {
    position: {
        x: number,
        y: number
    },
    children?: Record<string, SelectorStruct>
};

export const DEFAULT_SELECTOR_GROUPS: SelectorGroups = {
    character: { code: 'person', name: 'キャラクター'},
    enemy: { code: 'skull', name: 'ボス'},
    movement: { code: 'directions_run', name: '行動'},
    action: { code: 'sports_martial_arts', name: 'アクション'},
    place: { code: 'fort', name: '場所'},
    time: { code: 'schedule', name: '時間'},
    item: { code: 'diamond', name: 'アイテム'},
    weapon: { code: 'swords', name: '武器'},
    basement: { code: 'dictionary', name: '基礎情報'},
    communication: { code: 'chat', name: '会話'},
    users: { code: '3p', name: 'メンション' }
};

const SELECTOR_GROUP_POSITIONS = {
    character: { x: -35, y: 30 },
    user: { x: 0, y: 30},
    enemy: { x: 35, y: 30 },
    movement: { x: -35, y: 10 },
    action: { x: 0, y: 10 },
    place: { x: 35, y: 10 },
    time: { x: -35, y: -10 },
    item: { x: 0, y: -10 },
    weapon: { x: 35, y: -10 },
    basement: { x: -35, y: -30 },
    communication: { x: 35, y: -30 }
} as const;

type SelectorGroupKey = keyof typeof SELECTOR_GROUP_POSITIONS;
type SelectorItemDefinition = readonly [
    key: string,
    group: SelectorGroupKey,
    name: string,
    emoji?: string,
    emojiId?: string
];

const SELECTOR_ITEMS: readonly SelectorItemDefinition[] = [
    ['wylder', 'character', '追跡者', 'wylder'],
    ['guardian', 'character', '守護者', 'guardian'],
    ['ironeye', 'character', '鉄の目', 'ironeye'],
    ['duchess', 'character', 'レディ', 'duchess'],
    ['raider', 'character', '無頼漢', 'raider'],
    ['revenant', 'character', '復習者', 'revenant'],
    ['recluse', 'character', '隠者', 'recluse'],
    ['executor', 'character', '執行者', 'executor'],
    ['scholar', 'character', '学者', 'scholar'],
    ['undertaker', 'character', '葬儀屋', 'undertaker'],

    ['time01', 'time', '一日目'],
    ['time02', 'time', '二日目'],
    ['time03', 'time', '三日目'],
    ['time04', 'time', '先に'],
    ['time05', 'time', '後で'],
    ['time06', 'time', 'から'],
    ['time07', 'time', 'まで'],

    ['movement01', 'movement', '行く'],
    ['movement02', 'movement', '倒す'],
    ['movement03', 'movement', '退く'],
    ['movement04', 'movement', 'スルー'],
    ['movement05', 'movement', 'ヘイト取る'],
    ['movement06', 'movement', '見る'],
    ['movement07', 'movement', '渡す'],
    ['movement08', 'movement', '入手'],
    ['movement09', 'movement', '欲しい'],
    ['movement10', 'movement', '発動する'],
    ['movement11', 'movement', 'ためる'],
    ['movement12', 'movement', 'レベルアップ'],

    ['action01', 'action', 'アーツ'],
    ['action02', 'action', 'スキル'],
    ['action03', 'action', '回復'],
    ['action04', 'action', 'ジャンプ'],
    ['action05', 'action', '致命'],
    ['action06', 'action', '弱攻撃'],
    ['action07', 'action', '強攻撃'],
    ['action08', 'action', 'タメ'],
    ['action09', 'action', '回避'],
    ['action10', 'action', 'ガード'],
    ['action11', 'action', '戦技'],
    ['action12', 'action', '詠唱'],
    ['action13', 'action', 'カウンター'],
    ['action14', 'action', '使用'],
    ['action15', 'action', '取得'],
    ['action16', 'action', 'パリィ'],

    ['place01', 'place', '祝福', 'grace', '1581479580210823280'],
    ['place02', 'place', '霊鷹の止まり木', 'spirit_hawk', '1581479771051786312'],
    ['place03', 'place', '霊脈', 'spiritstream', '1581479792086351982'],
    ['place04', 'place', '坑道', 'mine', '1581479658342326412'],
    ['place05', 'place', '封牢', 'evergaol', '1581479539740119182'],
    ['place06', 'place', '中央砦', 'fort', '1581479560338481222'],
    ['place07', 'place', '大教会', 'grand_church', '1581479599563477022'],
    ['place08', 'place', '小砦', 'small_fort', '1581479719696597042'],
    ['place09', 'place', '大野営地', 'great_camp', '1581479635437359114'],
    ['place10', 'place', '遺跡', 'ruins', '1581479679502852138'],
    ['place11', 'place', '教会', 'church', '1581479516847734827'],
    ['place12', 'place', '魔術師塔', 'sorcerers_rise', '1581479740752134164'],
    ['place13', 'place', 'スカラベ', 'scarab', '1581494403384483940'],
    ['place14', 'place', 'ボス', 'boss', '1581494405603524688'],
    ['place15', 'place', '強ボス', 'nightlord', '1581494707425648722'],
    ['place16', 'place', '侵入者'],
    ['place17', 'place', '地変'],
    ['place18', 'place', '上'],
    ['place19', 'place', '下'],

    ['enemyBoss01', 'enemy', 'グラディウス', 'gladius'],
    ['enemyBoss02', 'enemy', 'エデレ', 'adel'],
    ['enemyBoss03', 'enemy', 'グノスター', 'gnoster'],
    ['enemyBoss04', 'enemy', 'マリス', 'maris'],
    ['enemyBoss05', 'enemy', 'リブラ', 'libra'],
    ['enemyBoss06', 'enemy', 'フルゴール', 'fulghor'],
    ['enemyBoss07', 'enemy', 'カリゴ', 'caligo'],
    ['enemyBoss08', 'enemy', 'ナメレス', 'nameless'],
    ['enemyBoss09', 'enemy', 'ハルモニア'],
    ['enemyBoss10', 'enemy', 'ストラゲス'],
    ['enemy01', 'enemy', '亜人の女王', 'demi_human_queen'],
    ['enemy02', 'enemy', '鈴玉狩り', 'bell_bearing_hunter'],
    // ['enemy03', 'enemy', '貪食ドラゴン'],
    // ['enemy04', 'enemy', '夜の騎兵'],
    ['enemy05', 'enemy', '英雄のガーゴイル', 'valiant_gargoyle'],
    ['enemy06', 'enemy', 'ミミズ顔'],
    // ['enemy07', 'enemy', '百足のデーモン'],
    ['enemy08', 'enemy', '熔鉄デーモン'],
    ['enemy09', 'enemy', '戦場の宿将'],
    ['enemy10', 'enemy', '爛れた樹霊', 'ulcerated_tree_spirit'],
    // ['enemy11', 'enemy', '接ぎ木の君主'],
    ['enemy12', 'enemy', 'ディビアの呼び舟'],
    ['enemy13', 'enemy', '王族の幽鬼', 'royal_revenant'],
    // ['enemy14', 'enemy', '公のフレイディア'],
    ['enemy15', 'enemy', 'ツリーガード'],
    ['enemy16', 'enemy', '忌み鬼'],
    ['enemy17', 'enemy', '古竜', 'ancient_dragon'],
    ['enemy18', 'enemy', '坩堝の騎士', 'lesser_crucible_knight'],
    ['enemy19', 'enemy', '黄金カバ', 'golden_hippopotamus'],
    ['enemy20', 'enemy', '僻地の宿将'],
    ['enemy21', 'enemy', 'ノクスの竜人兵', 'nox_dragonkin'],
    ['enemy22', 'enemy', '竜のツリーガード', 'dragonic_tree_sentinel'],
    ['enemy24', 'enemy', '神肌', 'god_skins'],
    ['enemy25', 'enemy', '降る星の成獣'],
    // ['enemy26', 'enemy', '冷たい谷の踊り子'],
    // ['enemy27', 'enemy', '無名の王'],
    ['enemy28', 'enemy', '死儀霊の鳥', 'death_rite_bird'],
    ['enemy29', 'enemy', '王配の赤狼', 'consort_red_wolf'],
    ['enemy30', 'enemy', '黒き刃の刺客', 'black_knife'],
    ['enemy31', 'enemy', 'ザミュエルの古英雄', 'zamor'],
    ['enemy32', 'enemy', '獅子の混種'],
    ['enemy33', 'enemy', 'ミランダフラワー', 'miranda_blossom'],
    ['enemy34', 'enemy', '老獅子', 'elder_lion'],
    ['enemy35', 'enemy', 'カーリアの親衛騎士', 'carian_knight'],
    ['enemy36', 'enemy', '丘陵の飛竜', 'hill_dragon'],
    ['enemy37', 'enemy', '黒き剣の眷属', 'black_blade_kindred'],
    ['enemy38', 'enemy', '祖霊', 'ancestral_spirit'],
    ['enemy39', 'enemy', '溶岩土竜', 'magma_wyrm'],
    ['enemy40', 'enemy', 'トロル', 'troll'],
    ['enemy41', 'enemy', '黄金樹の化身', 'eldtree_avatar'],
    ['enemy42', 'enemy', '失地騎士', 'banished_knight'],

    ['item01', 'item', '聖杯瓶', 'sacred_flask'],
    ['item02', 'item', '星光の欠片', 'starlight_shard', '1581479389282172998'],
    ['item03', 'item', 'さまよう祝福'],
    ['item04', 'item', '鳥脚の黄金漬け', 'gold-pickled-fowl-foot', '1581479328279953448'],
    ['item05', 'item', 'ゆでエビ'],
    ['item06', 'item', 'ゆでカニ', 'boiled_crab', '1581479289315139730'],
    ['item07', 'item', '苔薬'],
    ['item08', 'item', '壺'],
    ['item09', 'item', '投げ石'],
    ['item10', 'item', '脂'],
    ['item11', 'item', '鍛石【1】'],
    ['item12', 'item', '鍛石【2】', 'smithing_stone_two'],
    ['item13', 'item', '小さなポーチ'],
    ['item14', 'item', '石剣の鍵', 'stonesword_key', '1581479429773852853'],
    ['item15', 'item', 'タリスマン'],

    ['weapon01', 'weapon', '短剣'],
    ['weapon02', 'weapon', '直剣'],
    ['weapon03', 'weapon', '大剣'],
    ['weapon04', 'weapon', '特大剣'],
    ['weapon05', 'weapon', '刺剣'],
    ['weapon06', 'weapon', '重刺剣'],
    ['weapon07', 'weapon', '曲剣'],
    ['weapon08', 'weapon', '大曲剣'],
    ['weapon09', 'weapon', '刀'],
    ['weapon10', 'weapon', '両刃剣'],
    ['weapon11', 'weapon', '斧'],
    ['weapon12', 'weapon', '大斧'],
    ['weapon13', 'weapon', '槌'],
    ['weapon14', 'weapon', 'フレイル'],
    ['weapon15', 'weapon', '大槌'],
    ['weapon16', 'weapon', '特大武器'],
    ['weapon17', 'weapon', '槍'],
    ['weapon18', 'weapon', '大槍'],
    ['weapon19', 'weapon', '斧槍'],
    ['weapon20', 'weapon', '窯'],
    ['weapon21', 'weapon', '鞭'],
    ['weapon22', 'weapon', '拳'],
    ['weapon23', 'weapon', '爪'],
    ['weapon24', 'weapon', '弓'],
    ['weapon25', 'weapon', '大弓'],
    ['weapon26', 'weapon', 'クロスボウ'],
    ['weapon27', 'weapon', 'バリスタ'],
    ['weapon28', 'weapon', '小盾'],
    ['weapon29', 'weapon', '中盾'],
    ['weapon30', 'weapon', '大盾'],
    ['weapon31', 'weapon', '杖'],
    ['weapon32', 'weapon', '聖印'],
    ['weapon33', 'weapon', '魔力', 'magic', '1581479968213573632'],
    ['weapon34', 'weapon', '炎', 'fire', '1581479864899342366'],
    ['weapon35', 'weapon', '雷', 'lightning', '1581479920478064691'],
    ['weapon36', 'weapon', '聖', 'holy', '1581479901557563512'],
    ['weapon37', 'weapon', '毒', 'poison', '1581479988090249247'],
    ['weapon38', 'weapon', '出血', 'bleed', '1581479846155124776'],
    ['weapon39', 'weapon', '冷気', 'frost', '1581479882993569842'],
    ['weapon40', 'weapon', '発狂', 'madness', '1581479945278988358'],
    ['weapon41', 'weapon', '死'],
    ['weapon42', 'weapon', '腐敗', 'rot', '1581480007258214522'],

    ['basement01', 'basement', 'HP'],
    ['basement02', 'basement', 'FP'],
    ['basement03', 'basement', '体力'],
    ['basement04', 'basement', 'ルーン'],
    ['basement05', 'basement', 'レベル'],
    ['basement06', 'basement', 'アーツ'],
    ['basement07', 'basement', '強靭'],
    ['basement08', 'basement', '耐性崩し'],
    ['basement09', 'basement', '無敵'],

    ['communication01', 'communication', '？'],
    ['communication02', 'communication', '！'],
    ['communication03', 'communication', '🤔'],
    ['communication04', 'communication', 'ナイス！'],
    ['communication05', 'communication', 'ごめん！'],
    ['communication06', 'communication', 'ありがとう！']
];

export const DEFAULT_SELECTOR_PARTS: SelectorParts = SELECTOR_ITEMS.reduce<SelectorParts>(
    (parts, [key, group, name, emoji, emojiId]) => {
        const useDisplayName =
            group === 'character'
            || key.startsWith('enemy')
        parts[key] = emoji
            ? {
                name,
                value: useDisplayName ? name : emojiId ? `<:${emoji}:${emojiId}>` : `:${emoji}:`,
                image: `${group}/${emoji}`
            }
            : { name, value: name };
        return parts;
    },
    {}
);

export function createSelectorChildren(
    keys: readonly string[],
    rowSpacing = 10
): Record<string, SelectorStruct> {
    const rowCount = Math.ceil(keys.length / 5);

    return keys.reduce<Record<string, SelectorStruct>>((children, key, index) => {
        const row = Math.floor(index / 5);
        const column = index % 5;
        const columnsInRow = Math.min(5, keys.length - row * 5);

        children[key] = {
            position: {
                x: (column - (columnsInRow - 1) / 2) * 10 * 2,
                y: (row - (rowCount - 1) / 2) * rowSpacing
            }
        };
        return children;
    }, {});
}

function createDefaultSelectorChildren(group: SelectorGroupKey): Record<string, SelectorStruct> {
    const keys = SELECTOR_ITEMS
        .filter(([, itemGroup]) => itemGroup === group)
        .map(([key]) => key);
    return createSelectorChildren(keys);
}

export const DEFAULT_SELECTOR_STRUCTOR: Record<string, SelectorStruct> = {
    character: {
        position: SELECTOR_GROUP_POSITIONS.character,
        children: createDefaultSelectorChildren('character')
    },
    users: {
        position: SELECTOR_GROUP_POSITIONS.user
    },
    enemy: {
        position: SELECTOR_GROUP_POSITIONS.enemy,
        children: createDefaultSelectorChildren('enemy')
    },
    movement: {
        position: SELECTOR_GROUP_POSITIONS.movement,
        children: createDefaultSelectorChildren('movement')
    },
    action: {
        position: SELECTOR_GROUP_POSITIONS.action,
        children: createDefaultSelectorChildren('action')
    },
    place: {
        position: SELECTOR_GROUP_POSITIONS.place,
        children: createDefaultSelectorChildren('place')
    },
    time: {
        position: SELECTOR_GROUP_POSITIONS.time,
        children: createDefaultSelectorChildren('time')
    },
    item: {
        position: SELECTOR_GROUP_POSITIONS.item,
        children: createDefaultSelectorChildren('item')
    },
    weapon: {
        position: SELECTOR_GROUP_POSITIONS.weapon,
        children: createDefaultSelectorChildren('weapon')
    },
    basement: {
        position: SELECTOR_GROUP_POSITIONS.basement,
        children: createDefaultSelectorChildren('basement')
    },
    communication: {
        position: SELECTOR_GROUP_POSITIONS.communication,
        children: createDefaultSelectorChildren('communication')
    }
};
