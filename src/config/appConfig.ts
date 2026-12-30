/** 集中管理 App 名稱與可調整常數，方便日後改名 */
export const APP_NAME = '記人小抄';
export const APP_TAGLINE = '見面前 10 秒，偷看一下就好';

/** 測試用付費牆旗標：true 時，名單超過 FREE_LIMIT 人會跳出買斷提示（僅模擬預覽） */
export const ENABLE_PAYWALL_MOCK = false;
export const FREE_LIMIT = 5;
export const PAYWALL_PRICE_TEXT = 'NT$100';

export const BACKUP_REMIND_DAYS = 14;

export const STORAGE_KEY = 'jiren-xiaochao:v1';

/** 常用範本標籤 */
export const TEMPLATE_TAGS = [
  { label: '對酒精過敏', category: 'alert' },
  { label: '對凝膠過敏', category: 'alert' },
  { label: '不吃牛', category: 'alert' },
  { label: '怕痛', category: 'alert' },
  { label: '右膝舊傷', category: 'alert' },
  { label: '無糖', category: 'prefer' },
  { label: '話少型', category: 'prefer' },
] as const;

/** 柔和莫蘭迪色盤（背景 / 文字） */
export const AVATAR_COLORS: { bg: string; fg: string }[] = [
  { bg: '#DCE3D8', fg: '#52614D' },
  { bg: '#E7DAD3', fg: '#7A5A4C' },
  { bg: '#D8DFE6', fg: '#4D5C6E' },
  { bg: '#E6DCE4', fg: '#715B6D' },
  { bg: '#EAE3CF', fg: '#76693F' },
  { bg: '#D9E4E3', fg: '#4B6663' },
];
