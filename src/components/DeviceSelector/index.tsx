import React, { useEffect, useState } from 'react';
import type { Device, Plant } from '../../types/device';
import type { DeviceType } from '../../config/farm';
import { DEFAULT_DEVICE_TYPE, DEVICE_TYPE_KEYS, getFieldLayout } from '../../config/farm';
import { useDeviceMapping } from '../../hooks/useDeviceMapping';
import SectionGrid from './SectionGrid';
import PlantList from './PlantList';
import DeviceTypeToggle from './DeviceTypeToggle';
import styles from './DeviceSelector.module.css';

interface Props {
    fieldID: string;
    devices: Device[];
    onDeviceSelected: (device: Device | null) => void;
}

// plantNumber が最も若い株を返す
const pickFirstPlant = (plants: Plant[]): Plant =>
    plants.reduce((min, p) => (p.plantNumber < min.plantNumber ? p : min), plants[0]);

const DeviceSelector: React.FC<Props> = ({ fieldID, devices, onDeviceSelected }) => {
    const layout = getFieldLayout(fieldID);
    const { sections, plantsByKey } = useDeviceMapping(devices, layout);

    const [sectionID, setSectionID] = useState<string | null>(null);
    const [plantID, setPlantID]     = useState<string | null>(null);
    const [type, setType]           = useState<DeviceType>(DEFAULT_DEVICE_TYPE);

    const section = sectionID ? sections[sectionID] : null;
    const plant   = sectionID && plantID ? plantsByKey[`${sectionID}#${plantID}`] : null;

    // 初期化: 最初の株を自動選択（plantNumber が最も若い株）
    useEffect(() => {
        if (sectionID || devices.length === 0) return;
        const firstSection = Object.values(sections).find(s => s.plants.length > 0);
        if (!firstSection) return;
        setSectionID(firstSection.sectionID);
        setPlantID(pickFirstPlant(firstSection.plants).plantID);
    }, [devices, sections, sectionID]);

    // 株が変わったら、利用不可の種別にいる場合は利用可能な最初の種別へ自動で切替
    useEffect(() => {
        if (!plant || plant.devices[type]) return;
        const next = DEVICE_TYPE_KEYS.find((k) => plant.devices[k]);
        if (next) setType(next);
    }, [plant, type]);

    // 選択結果を親に通知
    useEffect(() => {
        onDeviceSelected(plant?.devices[type] ?? null);
    }, [plant, type, onDeviceSelected]);

    const handleSectionSelect = (sid: string) => {
        setSectionID(sid);
        const s = sections[sid];
        setPlantID(s?.plants.length ? pickFirstPlant(s.plants).plantID : null);
    };

    return (
        <div className={styles.container}>
            <div>
                <h4 className={styles.sectionTitle}>セクション</h4>
                <SectionGrid
                    layout={layout}
                    sections={sections}
                    selectedSectionID={sectionID}
                    onSelect={handleSectionSelect}
                />
            </div>

            {section && (
                <div>
                    <h4 className={styles.sectionTitle}>株（{section.sectionID}）</h4>
                    <PlantList
                        plants={section.plants}
                        selectedPlantID={plantID}
                        onSelect={setPlantID}
                    />
                </div>
            )}

            {plant && (
                <div>
                    <h4 className={styles.sectionTitle}>カメラ種別</h4>
                    <DeviceTypeToggle plant={plant} selectedType={type} onChange={setType} />
                </div>
            )}
        </div>
    );
};

export default DeviceSelector;
