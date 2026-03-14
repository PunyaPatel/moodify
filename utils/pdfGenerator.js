import { PDFDocument, rgb, StandardFonts } from "pdf-lib";

export async function generatePdf(data, images) {
  // Create a new PDFDocument
  const pdfDoc = await PDFDocument.create();
  
  // Embed standard font
  const timesRomanFont = await pdfDoc.embedFont(StandardFonts.TimesRoman);
  const timesRomanBoldFont = await pdfDoc.embedFont(StandardFonts.TimesRomanBold);
  const courierFont = await pdfDoc.embedFont(StandardFonts.Courier);

  const fontSize = 12;
  const headerFontSize = 12;
  const margin = 50;

  // Add a blank page
  let page = pdfDoc.addPage();
  const { width, height } = page.getSize();
  const maxWidth = width - (margin * 2);
  let currentY = height - margin - 40; // leave space for header

  // Helper to draw wrapped text
  const drawWrappedText = (text, x, y, font, size, lineSpacing = 16) => {
    if (!text) return y;
    const lines = text.split('\n');
    for (let i = 0; i < lines.length; i++) {
        let line = lines[i];
        if (line === '') {
             y -= lineSpacing; // Keep empty lines
             continue;
        }
        while (line.length > 0) {
            let wrappedLine = line;
            let textWidth = font.widthOfTextAtSize(wrappedLine, size);
            
            // Character-based wrapping for safety (handles both monospace and regular without complex logic)
            while (textWidth > maxWidth && wrappedLine.length > 0) {
                wrappedLine = wrappedLine.slice(0, -1);
                textWidth = font.widthOfTextAtSize(wrappedLine, size);
            }
            // Try to break at the last space if it's not a single giant word
            if (wrappedLine.length < line.length) {
                const lastSpace = wrappedLine.lastIndexOf(' ');
                if (lastSpace > 0) {
                    wrappedLine = wrappedLine.substring(0, lastSpace);
                }
            }

            if (y < margin) { page = pdfDoc.addPage(); y = height - margin - 40; }
            page.drawText(wrappedLine, { x, y, size, font, color: rgb(0, 0, 0) });
            y -= lineSpacing;
            line = line.slice(wrappedLine.length).trimStart();
        }
    }
    return y;
  };

  // Practical No.
  const practText = `PRACTICAL-${data.practicalNo}`;
  const practWidth = timesRomanBoldFont.widthOfTextAtSize(practText, fontSize + 2);
  let practX = margin;
  if (data.practicalNoAlign === "center") {
    practX = (width / 2) - (practWidth / 2);
  } else if (data.practicalNoAlign === "right") {
    practX = width - margin - practWidth;
  }
  
  if (currentY < margin) { page = pdfDoc.addPage(); currentY = height - margin - 40; }
  page.drawText(practText, { x: practX, y: currentY, size: fontSize + 2, font: timesRomanBoldFont, color: rgb(0, 0, 0) });
  page.drawLine({
    start: { x: practX, y: currentY - 2 },
    end: { x: practX + practWidth, y: currentY - 2 },
    thickness: 1,
    color: rgb(0, 0, 0)
  });
  currentY -= 20;
  
  // Aim
  const aimText = `AIM: ${data.aim}`;
  const aimWidth = timesRomanBoldFont.widthOfTextAtSize(aimText, fontSize);
  if (currentY < margin) { page = pdfDoc.addPage(); currentY = height - margin - 40; }
  
  // If aim fits on one line, underline it fully. Else just draw text.
  if (aimWidth <= maxWidth) {
      page.drawText(aimText, { x: margin, y: currentY, size: fontSize, font: timesRomanBoldFont, color: rgb(0, 0, 0) });
      page.drawLine({
        start: { x: margin, y: currentY - 2 },
        end: { x: margin + aimWidth, y: currentY - 2 },
        thickness: 1,
        color: rgb(0, 0, 0)
      });
      currentY -= 20;
  } else {
      currentY = drawWrappedText(aimText, margin, currentY, timesRomanBoldFont, fontSize, 20);
  }
  
  // Code
  if (currentY < margin) { page = pdfDoc.addPage(); currentY = height - margin - 40; }
  page.drawText(`CODE:`, { x: margin, y: currentY, size: fontSize, font: timesRomanBoldFont, color: rgb(0, 0, 0) });
  currentY -= 16;
  currentY -= 5;
  currentY = drawWrappedText(data.code, margin, currentY, courierFont, 10, 14);

  // Images Generation (Output)
  currentY -= 20;
  if (images && images.length > 0) {
    if (currentY < margin + 100) {
      page = pdfDoc.addPage();
      currentY = height - margin - 40;
    }

    page.drawText(`OUTPUT:`, { x: margin, y: currentY, size: fontSize, font: timesRomanBoldFont, color: rgb(0, 0, 0) });
    currentY -= 20;

    for (const img of images) {
      try {
        // Detect type from data URL prefix (more reliable than file.type on mobile)
        let dataUrl = img.dataUrl;
        const isPng = dataUrl.startsWith("data:image/png");
        const isJpeg = dataUrl.startsWith("data:image/jpeg") || dataUrl.startsWith("data:image/jpg");

        // If the image is not PNG or JPEG, convert it via canvas
        if (!isPng && !isJpeg) {
          dataUrl = await new Promise((resolve, reject) => {
            const imgEl = new Image();
            imgEl.onload = () => {
              const canvas = document.createElement("canvas");
              canvas.width = imgEl.naturalWidth;
              canvas.height = imgEl.naturalHeight;
              canvas.getContext("2d").drawImage(imgEl, 0, 0);
              resolve(canvas.toDataURL("image/png"));
            };
            imgEl.onerror = reject;
            imgEl.src = dataUrl;
          });
        }

        const imageBytes = await fetch(dataUrl).then(res => res.arrayBuffer());
        let embeddedImage;
        if (isPng || (!isPng && !isJpeg)) {
          embeddedImage = await pdfDoc.embedPng(imageBytes);
        } else {
          embeddedImage = await pdfDoc.embedJpg(imageBytes);
        }

        const imgDims = embeddedImage.scale(0.5);
        let scaledWidth = imgDims.width;
        let scaledHeight = imgDims.height;

        if (scaledWidth > maxWidth) {
          const ratio = maxWidth / scaledWidth;
          scaledWidth *= ratio;
          scaledHeight *= ratio;
        }

        if (currentY - scaledHeight < margin) {
          page = pdfDoc.addPage();
          currentY = height - margin - 40;
        }

        currentY -= scaledHeight;
        page.drawImage(embeddedImage, {
          x: margin,
          y: currentY,
          width: scaledWidth,
          height: scaledHeight,
        });
        
        currentY -= 20;

      } catch(err) {
        console.error("Error embedding image:", err);
      }
    }
  }

  // Header and Footer
  const pages = pdfDoc.getPages();
  for (let i = 0; i < pages.length; i++) {
    const p = pages[i];
    const pDims = p.getSize();
    
    // Draw Header
    p.drawText(data.subject, {
      x: margin,
      y: pDims.height - margin,
      size: headerFontSize,
      font: timesRomanBoldFont,
      color: rgb(0, 0, 0),
    });
    
    const enrollTextWidth = timesRomanBoldFont.widthOfTextAtSize(data.enrollmentNo, headerFontSize);
    p.drawText(data.enrollmentNo, {
      x: pDims.width - margin - enrollTextWidth,
      y: pDims.height - margin,
      size: headerFontSize,
      font: timesRomanBoldFont,
      color: rgb(0, 0, 0),
    });

    let footerTx = "";
    if (data.includePageNum && data.footerText) {
       footerTx = `${data.footerText} - Page ${i + 1}`;
    } else if (data.includePageNum) {
       footerTx = `Page ${i + 1}`;
    } else if (data.footerText) {
       footerTx = data.footerText;
    }

    if (!footerTx) continue;

    const footerWidth = timesRomanFont.widthOfTextAtSize(footerTx, 10);
    
    let footerX = (pDims.width / 2) - (footerWidth / 2); // Default Center
    if (data.footerAlign === "left") {
      footerX = margin;
    } else if (data.footerAlign === "right") {
      footerX = pDims.width - margin - footerWidth;
    }

    p.drawText(footerTx, {
      x: footerX,
      y: margin / 2,
      size: 10,
      font: timesRomanFont,
      color: rgb(0, 0, 0),
    });
  }

  const pdfBytes = await pdfDoc.save();
  return pdfBytes;
}
