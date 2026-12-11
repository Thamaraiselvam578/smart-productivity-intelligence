import writeXlsxFile, { type Row, type Value } from "write-excel-file/browser";

function toCellValue(value: unknown): Value | undefined {
    if (value === null || value === undefined) return undefined;
    if (typeof value === "number" || typeof value === "boolean" || value instanceof Date) {
        return value;
    }
    return String(value);
}

export async function exportJsonToExcel(
    rows: Array<Record<string, unknown>>,
    sheetName: string,
    fileName: string
): Promise<void> {
    const keys = rows.length > 0 ? Object.keys(rows[0]) : [];
    const headerRow: Row = keys.map((key) => ({
        value: key,
        fontWeight: "bold" as const,
    }));

    const bodyRows: Row[] = rows.map((row) =>
        keys.map((key) => ({
            value: toCellValue(row[key]),
        }))
    );

    const sheetData: Row[] = keys.length > 0 ? [headerRow, ...bodyRows] : [[{ value: "No Data" }]];
    const columns = keys.map((key) => ({
        width: Math.max(14, key.length + 4),
    }));

    await writeXlsxFile(sheetData, {
        sheet: sheetName,
        columns,
    }).toFile(fileName);
}
