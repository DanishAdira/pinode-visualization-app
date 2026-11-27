import type { FieldLayout } from '../config/farm';

export const toSectionID = (row: number, col: number): string => `N${row}E${col}`;

// レイアウトの表示順（行 → 列）でセクションID一覧を返す
export function getAllSections(layout: FieldLayout): string[] {
    return layout.rows.flatMap((r) => layout.cols.map((c) => toSectionID(r, c)));
}

export function parseSectionID(
    sectionID: string
): { row: number; col: number } | null {
    const m = sectionID.match(/^N(\d+)E(\d+)$/);
    return m ? { row: Number(m[1]), col: Number(m[2]) } : null;
}
