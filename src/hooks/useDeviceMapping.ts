import { useMemo } from 'react';
import type { Device, Plant, Section } from '../types/device';
import type { FieldLayout } from '../config/farm';
import { getAllSections, parseSectionID } from '../utils/sectionParser';

export interface DeviceMapping {
    sections: Record<string, Section>;
    plantsByKey: Record<string, Plant>; // key = `${sectionID}#${plantID}`
    devicesByID: Record<string, Device>;
}

export function useDeviceMapping(devices: Device[], layout: FieldLayout): DeviceMapping {
    return useMemo(() => {
        const plantsByKey: Record<string, Plant> = {};
        const devicesByID: Record<string, Device> = {};

        for (const d of devices) {
            devicesByID[d.deviceID] = d;
            const key = `${d.sectionID}#${d.plantID}`;
            if (!plantsByKey[key]) {
                plantsByKey[key] = {
                    plantID: d.plantID,
                    plantNumber: d.plantNumber,
                    sectionID: d.sectionID,
                    devices: {},
                };
            }
            plantsByKey[key].devices[d.deviceType] = d;
        }

        const sections: Record<string, Section> = {};
        for (const sid of getAllSections(layout)) {
            const coords = parseSectionID(sid);
            if (!coords) continue;
            sections[sid] = { sectionID: sid, ...coords, plants: [] };
        }
        for (const plant of Object.values(plantsByKey)) {
            const s = sections[plant.sectionID];
            if (s) {
                s.plants.push(plant);
            } else {
                console.warn(
                    `[useDeviceMapping] レイアウトに存在しないセクション "${plant.sectionID}" ` +
                    `(plantID: ${plant.plantID}) は表示されません。src/config/farm.ts を確認してください。`
                );
            }
        }
        for (const s of Object.values(sections)) {
            s.plants.sort((a, b) => b.plantNumber - a.plantNumber);
        }

        return { sections, plantsByKey, devicesByID };
    }, [devices, layout]);
}
