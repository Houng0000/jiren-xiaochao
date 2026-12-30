import type { PermanentTag, PersonCard, TagCategory, TimelineNote } from '../types/models';
import { daysAgoIso, uid } from '../utils/dateUtils';

const tag = (label: string, category: TagCategory): PermanentTag => ({ id: uid(), label, category });
const note = (content: string, days: number, archived = false): TimelineNote => ({
  id: uid(),
  content,
  createdAt: daysAgoIso(days),
  ...(archived ? { archived: true } : {}),
});

function person(
  p: Omit<PersonCard, 'id' | 'createdAt' | 'updatedAt'>,
  createdDays: number,
): PersonCard {
  return { ...p, id: uid(), createdAt: daysAgoIso(createdDays), updatedAt: daysAgoIso(createdDays) };
}

/** 每次呼叫都產生新的 ID，避免重複載入時 ID 衝突 */
export function buildSeedPeople(): PersonCard[] {
  return [
    person(
      {
        name: '小琪',
        subtitle: '週三晚上班',
        avatarColor: '1',
        groups: ['美甲客'],
        tags: [tag('對凝膠過敏', 'alert'), tag('怕痛', 'alert'), tag('話少型', 'prefer')],
        relationNote: '陳小姐介紹',
        notes: [
          note('這次想做霧面裸色，指緣不要推太深', 3),
          note('上次做完說很喜歡奶茶色', 24),
          note('曾提過想試法式，但怕麻煩', 60, true),
        ],
      },
      90,
    ),
    person(
      {
        name: '美玲姐',
        subtitle: '美容保養・月會員',
        avatarColor: '0',
        groups: ['美甲客', '美容客'],
        tags: [tag('對酒精過敏', 'alert'), tag('無糖', 'prefer')],
        relationNote: '',
        notes: [note('最近換季皮膚比較乾，護理加強保濕', 12), note('孩子今年要考大學，聊天可以關心一下', 45)],
      },
      120,
    ),
    person(
      {
        name: '阿杰',
        subtitle: '週二、週五早上',
        avatarColor: '2',
        groups: ['健身學員'],
        tags: [tag('右膝舊傷', 'alert'), tag('不吃牛', 'alert')],
        relationNote: '',
        notes: [note('深蹲先用徒手，下週再評估加重', 5), note('反映最近睡不好，訓練量減一點', 19)],
      },
      60,
    ),
    person(
      {
        name: '子萱',
        subtitle: '午休時段',
        avatarColor: '3',
        groups: ['健身學員'],
        tags: [tag('怕痛', 'alert'), tag('無糖', 'prefer')],
        relationNote: '阿杰的同事',
        notes: [note('目標是婚前瘦 3 公斤，已進行到第二個月', 8)],
      },
      40,
    ),
    person(
      {
        name: '雅婷',
        subtitle: '大二活動組',
        avatarColor: '4',
        groups: ['社團幹部'],
        tags: [tag('不吃牛', 'alert'), tag('無糖', 'prefer')],
        relationNote: '不適合跟阿翔排同組',
        notes: [note('迎新場佈已確認，要提醒帶延長線', 3), note('上次開會比較安靜，可以多問她意見', 15)],
      },
      45,
    ),
    person(
      {
        name: '雅婷',
        subtitle: '大三公關組・副組長',
        avatarColor: '5',
        groups: ['社團幹部', '美甲客'],
        tags: [tag('對酒精過敏', 'alert'), tag('話少型', 'prefer')],
        relationNote: '跟雅婷（活動組）是室友',
        notes: [note('贊助廠商聯絡中，預計下週回覆', 7), note('想預約畢業照前的美甲', 45)],
      },
      45,
    ),
    person(
      {
        name: '阿翔',
        subtitle: '大三總務',
        avatarColor: '1',
        groups: ['社團幹部'],
        tags: [tag('不吃牛', 'alert'), tag('話少型', 'prefer')],
        relationNote: '不適合跟雅婷（活動組）排同組',
        notes: [note('預算表已交，記得催發票', 21)],
      },
      30,
    ),
  ];
}
