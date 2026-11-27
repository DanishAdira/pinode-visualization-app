import type { DeviceType } from '../config/farm';

export type { DeviceType };

export interface Device {
    deviceID: string;
    fieldID: string;
    sectionID: string;
    plantID: string;
    plantNumber: number;
    deviceType: DeviceType;
    wiltDeviceId?: string;
}

export interface Plant {
    plantID: string;
    plantNumber: number;
    sectionID: string;
    devices: Partial<Record<DeviceType, Device>>;
}

export interface Section {
    sectionID: string;
    row: number;
    col: number;
    plants: Plant[];
}
