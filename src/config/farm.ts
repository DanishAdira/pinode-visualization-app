// 圃場や計測対象を変更した場合、以下を修正する
export const DEVICE_TYPES = [
    { key: 'melon', label: 'メロン', icon: '🍈' },
    { key: 'wilt',  label: '萎れ',   icon: '🥀' },
] as const;

export type DeviceType = typeof DEVICE_TYPES[number]['key'];

export type DeviceTypeDef = typeof DEVICE_TYPES[number];

export const DEVICE_TYPE_KEYS: DeviceType[] = DEVICE_TYPES.map((t) => t.key);

export const DEFAULT_DEVICE_TYPE: DeviceType = DEVICE_TYPE_KEYS[0];

export const isDeviceType = (v: unknown): v is DeviceType =>
    typeof v === 'string' && (DEVICE_TYPE_KEYS as string[]).includes(v);

export const getDeviceTypeDef = (key: DeviceType): DeviceTypeDef =>
    DEVICE_TYPES.find((t) => t.key === key) ?? DEVICE_TYPES[0];

// rows: 上から下への表示順 / cols: 左から右への表示順
export interface FieldLayout {
    rows: number[];
    cols: number[];
}

export const DEFAULT_LAYOUT: FieldLayout = {
    rows: [1, 2, 3],
    cols: [3, 2, 1],
};

export const FIELD_LAYOUTS: Record<string, FieldLayout> = {
    // 'field-B': { rows: [1, 2], cols: [4, 3, 2, 1] },
};

export const getFieldLayout = (fieldID: string): FieldLayout =>
    FIELD_LAYOUTS[fieldID] ?? DEFAULT_LAYOUT;
