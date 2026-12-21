import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';
import * as XLSX from 'xlsx';
import { Document, Packer, Paragraph, TextRun } from 'docx';

export interface AttendanceRow {
  name: string;
  indexNumber: string;
  phone: string;
  className: string;
  weekTotal: number;
  monthTotal: number;
  semesterTotal: number;
}

export function exportAttendancePdf(rows: AttendanceRow[]) {
  const doc = new jsPDF();
  doc.setFontSize(15);
  doc.text('ClassTraK — Attendance Sheet', 14, 18);
  autoTable(doc, {
    startY: 26,
    head: [['Name', 'Index', 'Phone', 'Class', 'Week', 'Month', 'Semester']],
    body: rows.map((r) => [
      r.name,
      r.indexNumber,
      r.phone,
      r.className,
      String(r.weekTotal),
      String(r.monthTotal),
      String(r.semesterTotal),
    ]),
  });
  doc.save('ClassTraK_Attendance.pdf');
}

export function exportAttendanceExcel(rows: AttendanceRow[], format: 'xlsx' | 'csv' = 'xlsx') {
  const ws = XLSX.utils.json_to_sheet(rows);
  const wb = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(wb, ws, 'Attendance');
  XLSX.writeFile(wb, `ClassTraK_Attendance.${format}`);
}

export async function exportAttendanceWord(rows: AttendanceRow[]) {
  const doc = new Document({
    sections: [
      {
        children: [
          new Paragraph({
            children: [new TextRun({ text: 'ClassTraK — Attendance Sheet', bold: true, size: 28 })],
          }),
          ...rows.map(
            (r) =>
              new Paragraph(
                `${r.name} (${r.indexNumber}) | ${r.className} | Sem Total: ${r.semesterTotal}`
              )
          ),
        ],
      },
    ],
  });
  const blob = await Packer.toBlob(doc);
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = 'ClassTraK_Attendance.docx';
  a.click();
  URL.revokeObjectURL(url);
}
