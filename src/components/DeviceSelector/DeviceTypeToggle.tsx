import React from 'react';
import type { Plant } from '../../types/device';
import type { DeviceType } from '../../config/farm';
import { DEVICE_TYPES } from '../../config/farm';
import styles from './DeviceSelector.module.css';

interface Props {
    plant: Plant;
    selectedType: DeviceType;
    onChange: (type: DeviceType) => void;
}

const DeviceTypeToggle: React.FC<Props> = ({ plant, selectedType, onChange }) => {
    const availableCount = DEVICE_TYPES.filter((t) => plant.devices[t.key]).length;
    const locked = availableCount <= 1; // 利用可能な種別が1つ以下ならトグル操作不可

    return (
        <div className={styles.toggle}>
            {DEVICE_TYPES.map((t) => {
                const device  = plant.devices[t.key];
                const enabled = !!device;
                const active  = selectedType === t.key;
                const cls = [
                    styles.toggleBtn,
                    active && styles.toggleBtnActive,
                    !enabled && styles.toggleBtnDisabled,
                    locked && enabled && styles.toggleBtnLocked,
                ].filter(Boolean).join(' ');
                return (
                    <button
                        key={t.key}
                        type="button"
                        onClick={() => enabled && !locked && onChange(t.key)}
                        disabled={!enabled || locked}
                        aria-pressed={active}
                        className={cls}
                    >
                        {t.icon} {t.label}
                        {device && <span className={styles.toggleSub}>({device.deviceID})</span>}
                    </button>
                );
            })}
        </div>
    );
};

export default DeviceTypeToggle;
