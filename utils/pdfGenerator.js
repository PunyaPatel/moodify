import { PDFDocument, rgb, StandardFonts } from "pdf-lib";

function sanitizeWinAnsi(text) {
  if (!text) return "";
  return text
    .replace(/[\u2018\u2019]/g, "'") // Smart single quotes
    .replace(/[\u201C\u201D]/g, '"') // Smart double quotes
    .replace(/[\u2013\u2014]/g, "-") // En and Em dashes
    .replace(/\u2026/g, "...")       // Ellipsis
    .replace(/\u0435/g, "e")         // Cyrillic 'e' to Latin 'e'
    .replace(/\u0430/g, "a")         // Cyrillic 'a' to Latin 'a'
    .replace(/\u043E/g, "o")         // Cyrillic 'o' to Latin 'o'
    .replace(/\u0440/g, "p")         // Cyrillic 'p' to Latin 'p'
    .replace(/\u0441/g, "c")         // Cyrillic 'c' to Latin 'c'
    .replace(/\u0445/g, "x")         // Cyrillic 'x' to Latin 'x'
    .replace(/[^\x00-\x7F\xA0-\xFF]/g, ""); // Strip other unsupported WinAnsi chars
}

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
  function drawWrapped(text, font, size, spacing, isCode = false) {
    if (!text) return;
    const cleanText = sanitizeWinAnsi(text);
    const lines = cleanText.replace(/\r/g, "").replace(/\t/g, "    ").split("\n");
    let isFirstLineInBlock = true;

    for (const rawLine of lines) {
      if (rawLine === "") {
        if (isCode) {
          ensureSpace(spacing);
          page.drawRectangle({
            x: margin - 5, y: curY - 4, width: maxWidth + 10, height: spacing + 2,
            color: rgb(245/255, 250/255, 255/255)
          });
          page.drawLine({ start: { x: margin - 5, y: curY - 4 }, end: { x: margin - 5, y: curY + spacing - 2 }, thickness: 1, color: rgb(123/255, 189/255, 232/255) });
          page.drawLine({ start: { x: margin + maxWidth + 5, y: curY - 4 }, end: { x: margin + maxWidth + 5, y: curY + spacing - 2 }, thickness: 1, color: rgb(123/255, 189/255, 232/255) });
          if (isFirstLineInBlock) {
            page.drawLine({ start: { x: margin - 5, y: curY + spacing - 2 }, end: { x: margin + maxWidth + 5, y: curY + spacing - 2 }, thickness: 1, color: rgb(123/255, 189/255, 232/255) });
            isFirstLineInBlock = false;
          }
        }
        curY -= spacing;
        continue;
      }
      let remaining = rawLine;
      while (remaining.length > 0) {
        let fit = remaining;
        while (font.widthOfTextAtSize(fit, size) > maxWidth && fit.length > 1) {
          fit = fit.slice(0, -1);
        }
        if (fit.length < remaining.length) {
          const lastSp = fit.lastIndexOf(" ");
          if (lastSp > 0) fit = fit.substring(0, lastSp);
        }

        const oldPage = page;
        ensureSpace(spacing);
        if (page !== oldPage && isCode && !isFirstLineInBlock) {
          // close off bottom of page block
          oldPage.drawLine({ start: { x: margin - 5, y: margin + 30 }, end: { x: margin + maxWidth + 5, y: margin + 30 }, thickness: 1, color: rgb(123/255, 189/255, 232/255) });
          isFirstLineInBlock = true;
        }

        if (isCode) {
          page.drawRectangle({
            x: margin - 5, y: curY - 4, width: maxWidth + 10, height: spacing + 2,
            color: rgb(245/255, 250/255, 255/255)
          });
          page.drawLine({ start: { x: margin - 5, y: curY - 4 }, end: { x: margin - 5, y: curY + spacing - 2 }, thickness: 1, color: rgb(123/255, 189/255, 232/255) });
          page.drawLine({ start: { x: margin + maxWidth + 5, y: curY - 4 }, end: { x: margin + maxWidth + 5, y: curY + spacing - 2 }, thickness: 1, color: rgb(123/255, 189/255, 232/255) });
          if (isFirstLineInBlock) {
            page.drawLine({ start: { x: margin - 5, y: curY + spacing - 2 }, end: { x: margin + maxWidth + 5, y: curY + spacing - 2 }, thickness: 1, color: rgb(123/255, 189/255, 232/255) });
            isFirstLineInBlock = false;
          }
        }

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
    if (isCode && !isFirstLineInBlock) {
      page.drawLine({ start: { x: margin - 5, y: curY + spacing - 4 }, end: { x: margin + maxWidth + 5, y: curY + spacing - 4 }, thickness: 1, color: rgb(123/255, 189/255, 232/255) });
    }
  }

  // ========== PRACTICAL NO. ==========
  const practText = sanitizeWinAnsi(data.practicalNo || "");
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
    color: rgb(26/255, 58/255, 124/255),
  });
  // Underline
  page.drawLine({
    start: { x: practX, y: curY - 3 },
    end: { x: practX + practW, y: curY - 3 },
    thickness: 1.2,
    color: rgb(26/255, 58/255, 124/255),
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
      color: rgb(26/255, 58/255, 124/255),
    });
    page.drawLine({
      start: { x: margin, y: curY - 3 },
      end: { x: margin + aimW, y: curY - 3 },
      thickness: 1.2,
      color: rgb(26/255, 58/255, 124/255),
    });
    curY -= aimSize + 10;
  } else {
    drawWrapped(aimText, timesRomanBold, aimSize, aimSize + 4);
  }

  // ========== CODE ==========
  ensureSpace(codeSize + 6);
  page.drawText("CODE:", {
    x: margin,
    y: curY,
    size: codeSize,
    font: timesRomanBold,
    color: rgb(26/255, 58/255, 124/255),
  });
  curY -= codeSize + 6;

  drawWrapped(data.code, timesRoman, codeSize, codeSize + 4, true);

  // ========== OUTPUT ==========
  curY -= 10;
  if ((images && images.length > 0) || (data.outputText && data.outputText.trim() !== "")) {
    ensureSpace(100);
    page.drawText("OUTPUT:", {
      x: margin,
      y: curY,
      size: codeSize,
      font: timesRomanBold,
      color: rgb(26/255, 58/255, 124/255),
    });
    curY -= 20;

    if (data.outputText && data.outputText.trim() !== "") {
      drawWrapped(data.outputText, timesRoman, codeSize, codeSize + 4, true);
    }

    for (const img of images) {
      try {
        const imageBytes = await fetch(img.dataUrl).then((r) => r.arrayBuffer());
        let embedded;
        if (img.file && img.file.type === "image/png") {
          embedded = await pdfDoc.embedPng(imageBytes);
        } else if (
          img.file && (img.file.type === "image/jpeg" || img.file.type === "image/jpg")
        ) {
          embedded = await pdfDoc.embedJpg(imageBytes);
        } else {
          const imgObj = new Image();
          await new Promise((resolve, reject) => {
            imgObj.onload = resolve;
            imgObj.onerror = resolve; // just skip if fails
            imgObj.src = img.dataUrl;
          });
          const canvas = document.createElement("canvas");
          canvas.width = imgObj.width;
          canvas.height = imgObj.height;
          const ctx = canvas.getContext("2d");
          ctx.drawImage(imgObj, 0, 0);
          const pngDataUrl = canvas.toDataURL("image/png");
          const pngBytes = await fetch(pngDataUrl).then(r => r.arrayBuffer());
          embedded = await pdfDoc.embedPng(pngBytes);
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

    p.drawRectangle({
      x: 0,
      y: d.height - margin - 15,
      width: d.width,
      height: margin + 15,
      color: rgb(240/255, 244/255, 255/255),
    });
    
    p.drawLine({
      start: { x: 0, y: d.height - margin - 15 },
      end: { x: d.width, y: d.height - margin - 15 },
      thickness: 2,
      color: rgb(64/255, 112/255, 208/255),
    });

    // Header
    if (data.subject) {
      p.drawText(data.subject, {
        x: margin,
        y: d.height - margin,
        size: headerSize,
        font: timesRomanBold,
        color: rgb(26/255, 58/255, 124/255),
      });
    }
    if (data.enrollmentNo) {
      const ew = timesRomanBold.widthOfTextAtSize(data.enrollmentNo, headerSize);
      p.drawText(data.enrollmentNo, {
        x: d.width - margin - ew,
        y: d.height - margin,
        size: headerSize,
        font: timesRomanBold,
        color: rgb(26/255, 58/255, 124/255),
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
