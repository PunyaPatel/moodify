import { PDFDocument, rgb, StandardFonts } from "pdf-lib";

export async function generatePdf(data, images) {
  const pdfDoc = await PDFDocument.create();

  // Embed fonts
  const timesRoman = await pdfDoc.embedFont(StandardFonts.TimesRoman);
  const timesRomanBold = await pdfDoc.embedFont(StandardFonts.TimesRomanBold);

  // Font sizes (in pt)
  const headerSize = 12;
  const practicalSize = 16;
  const aimSize = 14;
  const codeSize = 12;
  const footerSize = 12;
  const margin = 50;

  let page = pdfDoc.addPage();
  const { width, height } = page.getSize();
  const maxWidth = width - margin * 2;
  let curY = height - margin - 40;

  // --- Helper: add new page when needed ---
  function ensureSpace(needed) {
    if (curY - needed < margin) {
      page = pdfDoc.addPage();
      curY = height - margin - 40;
    }
  }

  // --- Helper: draw wrapped text (returns updated curY) ---
  function drawWrapped(text, font, size, spacing) {
    if (!text) return;
    const lines = text.replace(/\t/g, "    ").split("\n");
    for (const rawLine of lines) {
      if (rawLine === "") {
        curY -= spacing;
        continue;
      }
      let remaining = rawLine;
      while (remaining.length > 0) {
        // Find how many chars fit in maxWidth
        let fit = remaining;
        while (font.widthOfTextAtSize(fit, size) > maxWidth && fit.length > 1) {
          fit = fit.slice(0, -1);
        }
        // Try word-break if we had to truncate
        if (fit.length < remaining.length) {
          const lastSp = fit.lastIndexOf(" ");
          if (lastSp > 0) fit = fit.substring(0, lastSp);
        }

        ensureSpace(spacing);
        page.drawText(fit, {
          x: margin,
          y: curY,
          size,
          font,
          color: rgb(0, 0, 0),
        });
        curY -= spacing;
        remaining = remaining.slice(fit.length).trimStart();
      }
    }
  }

  // ========== PRACTICAL NO. ==========
  const practText = `PRACTICAL-${data.practicalNo}`;
  const practW = timesRomanBold.widthOfTextAtSize(practText, practicalSize);
  let practX = margin;
  if (data.practicalNoAlign === "center") practX = (width - practW) / 2;
  else if (data.practicalNoAlign === "right") practX = width - margin - practW;

  ensureSpace(practicalSize + 6);
  page.drawText(practText, {
    x: practX,
    y: curY,
    size: practicalSize,
    font: timesRomanBold,
    color: rgb(0, 0, 0),
  });
  // Underline
  page.drawLine({
    start: { x: practX, y: curY - 3 },
    end: { x: practX + practW, y: curY - 3 },
    thickness: 1.2,
    color: rgb(0, 0, 0),
  });
  curY -= practicalSize + 10;

  // ========== AIM ==========
  const aimText = `AIM: ${data.aim}`;
  const aimW = timesRomanBold.widthOfTextAtSize(aimText, aimSize);

  ensureSpace(aimSize + 6);
  if (aimW <= maxWidth) {
    // Single-line aim with underline
    page.drawText(aimText, {
      x: margin,
      y: curY,
      size: aimSize,
      font: timesRomanBold,
      color: rgb(0, 0, 0),
    });
    page.drawLine({
      start: { x: margin, y: curY - 3 },
      end: { x: margin + aimW, y: curY - 3 },
      thickness: 1.2,
      color: rgb(0, 0, 0),
    });
    curY -= aimSize + 10;
  } else {
    // Multi-line aim (no underline)
    drawWrapped(aimText, timesRomanBold, aimSize, aimSize + 4);
  }

  // ========== CODE ==========
  ensureSpace(codeSize + 6);
  page.drawText("CODE:", {
    x: margin,
    y: curY,
    size: codeSize,
    font: timesRomanBold,
    color: rgb(0, 0, 0),
  });
  curY -= codeSize + 6;

  // Code body — Times New Roman (same font as Aim), black color
  drawWrapped(data.code, timesRoman, codeSize, codeSize + 4);

  // ========== OUTPUT IMAGES ==========
  curY -= 10;
  if (images && images.length > 0) {
    ensureSpace(100);
    page.drawText("OUTPUT:", {
      x: margin,
      y: curY,
      size: codeSize,
      font: timesRomanBold,
      color: rgb(0, 0, 0),
    });
    curY -= 20;

    for (const img of images) {
      try {
        const imageBytes = await fetch(img.dataUrl).then((r) => r.arrayBuffer());
        let embedded;
        if (img.file.type === "image/png") {
          embedded = await pdfDoc.embedPng(imageBytes);
        } else if (
          img.file.type === "image/jpeg" ||
          img.file.type === "image/jpg"
        ) {
          embedded = await pdfDoc.embedJpg(imageBytes);
        } else {
          continue;
        }

        const dims = embedded.scale(0.5);
        let sw = dims.width;
        let sh = dims.height;
        if (sw > maxWidth) {
          const r = maxWidth / sw;
          sw *= r;
          sh *= r;
        }

        ensureSpace(sh + 10);
        curY -= sh;
        page.drawImage(embedded, {
          x: margin,
          y: curY,
          width: sw,
          height: sh,
        });
        curY -= 20;
      } catch (err) {
        console.error("Error embedding image:", err);
      }
    }
  }

  // ========== HEADERS & FOOTERS (all pages) ==========
  const allPages = pdfDoc.getPages();
  for (let i = 0; i < allPages.length; i++) {
    const p = allPages[i];
    const d = p.getSize();

    // Header
    if (data.subject) {
      p.drawText(data.subject, {
        x: margin,
        y: d.height - margin,
        size: headerSize,
        font: timesRomanBold,
        color: rgb(0, 0, 0),
      });
    }
    if (data.enrollmentNo) {
      const ew = timesRomanBold.widthOfTextAtSize(data.enrollmentNo, headerSize);
      p.drawText(data.enrollmentNo, {
        x: d.width - margin - ew,
        y: d.height - margin,
        size: headerSize,
        font: timesRomanBold,
        color: rgb(0, 0, 0),
      });
    }

    // Footer
    let ftx = "";
    if (data.includePageNum && data.footerText)
      ftx = `${data.footerText} - Page ${i + 1}`;
    else if (data.includePageNum) ftx = `Page ${i + 1}`;
    else if (data.footerText) ftx = data.footerText;

    if (!ftx) continue;

    const fw = timesRoman.widthOfTextAtSize(ftx, footerSize);
    let fx = (d.width - fw) / 2;
    if (data.footerAlign === "left") fx = margin;
    if (data.footerAlign === "right") fx = d.width - margin - fw;

    p.drawText(ftx, {
      x: fx,
      y: margin / 2,
      size: footerSize,
      font: timesRoman,
      color: rgb(0, 0, 0),
    });
  }

  return await pdfDoc.save();
}
