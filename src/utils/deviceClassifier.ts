import type { Device } from '../types/device';
import type { DeviceType } from '../config/farm';
import { isDeviceType } from '../config/farm';

export function classifyDeviceType(raw: {
    deviceID?: string | null;
    deviceType?: string | null;
    wiltDeviceId?: string | null;
}): DeviceType {
    if (isDeviceType(raw.deviceType)) {
        return raw.deviceType;
    }

    // 旧データ救済: deviceType 未設定の場合は wiltDeviceId の有無で判定
    const fallback: DeviceType = raw.wiltDeviceId ? 'melon' : 'wilt';
    if (raw.deviceType) {
        console.warn(
            `[deviceClassifier] 未定義の deviceType "${raw.deviceType}" (deviceID: ${raw.deviceID}) を ` +
            `"${fallback}" として扱います。src/config/farm.ts の DEVICE_TYPES を確認してください。`
        );
    }
    return fallback;
}

export function normalizeDevice(raw: any): Device {
    return {
        deviceID: raw.deviceID,
        fieldID: raw.fieldID,
        sectionID: raw.sectionID,
        plantID: raw.plantID,
        plantNumber: Number(raw.plantNumber),
        deviceType: classifyDeviceType(raw),
        wiltDeviceId: raw.wiltDeviceId ?? undefined,
    };
}
