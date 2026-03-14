
import { PDFDocument, rgb, StandardFonts } from "pdf-lib";
import fs from "fs";

async function main() {
  const pdfDoc = await PDFDocument.create();
  const timesRoman = await pdfDoc.embedFont(StandardFonts.TimesRoman);
  
  const page = pdfDoc.addPage();
  const text = "export async function parseDocument(file) {";
  
  page.drawText(text, { x: 50, y: 700, size: 12, font: timesRoman, color: rgb(0,0,0) });
  
  const pdfBytes = await pdfDoc.save();
  fs.writeFileSync("test.pdf", pdfBytes);
  console.log("PDF generated successfully.");
}
main();

