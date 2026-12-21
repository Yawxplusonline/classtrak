import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';
import * as XLSX from 'xlsx';
import { Document, Packer, Paragraph, TextRun } from 'docx';
import { CaComponent } from './types';
import { calculateFinalCa } from './ca-calculator';

export function exportCaPdf(components: CaComponent[], studentName: string) {
  const doc = new jsPDF();
  doc.setFontSize(16);
  doc.text('ClassTraK — Continuous Assessment (CA) Sheet', 14, 18);
  doc.setFontSize(11);
  doc.text(`Student: ${studentName} | Final CA: ${calculateFinalCa(components)} / 40`, 14, 26);

  autoTable(doc, {
    startY: 32,
    head: [['Component', 'Obtained', 'Possible']],
    body: components.map((c) => [c.name, String(c.obtained), String(c.possible)]),
  });
  doc.save('ClassTraK_CA_Sheet.pdf');
}

export function exportCaExcel(components: CaComponent[]) {
  const rows = components.map((c) => ({
    Component: c.name,
    Obtained: c.obtained,
    Possible: c.possible,
  }));
  rows.push({
    Component: 'FINAL CA (OUT OF 40)',
    Obtained: calculateFinalCa(components),
    Possible: 40,
  });
  const ws = XLSX.utils.json_to_sheet(rows);
  const wb = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(wb, ws, 'CA Sheet');
  XLSX.writeFile(wb, 'ClassTraK_CA_Sheet.xlsx');
}

export async function exportCaWord(components: CaComponent[], studentName: string) {
  const doc = new Document({
    sections: [
      {
        children: [
          new Paragraph({
            children: [
              new TextRun({ text: 'ClassTraK — CA Report', bold: true, size: 28 }),
            ],
          }),
          new Paragraph(`Student: ${studentName} | Final CA: ${calculateFinalCa(components)} / 40`),
          ...components.map(
            (c) => new Paragraph(`${c.name}: ${c.obtained} / ${c.possible}`)
          ),
        ],
      },
    ],
  });
  const blob = await Packer.toBlob(doc);
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = 'ClassTraK_CA_Sheet.docx';
  a.click();
  URL.revokeObjectURL(url);
}
