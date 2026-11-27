import React from 'react';
import type { Section } from '../../types/device';
import type { FieldLayout } from '../../config/farm';
import { getAllSections } from '../../utils/sectionParser';
import SectionCell from './SectionCell';
import styles from './DeviceSelector.module.css';

interface Props {
    layout: FieldLayout;
    sections: Record<string, Section>;
    selectedSectionID: string | null;
    onSelect: (sectionID: string) => void;
}

const SectionGrid: React.FC<Props> = ({ layout, sections, selectedSectionID, onSelect }) => (
    <div
        className={styles.grid}
        style={{ gridTemplateColumns: `repeat(${layout.cols.length}, 1fr)` }}
    >
        {getAllSections(layout).map((sid) => (
            <SectionCell
                key={sid}
                section={sections[sid]}
                isSelected={selectedSectionID === sid}
                onClick={() => onSelect(sid)}
            />
        ))}
    </div>
);

export default SectionGrid;
