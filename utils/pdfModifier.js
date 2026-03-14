import { PDFDocument, rgb, StandardFonts } from "pdf-lib";

/**
 * Modifies an existing PDF in-place — only changes the header, footer, and
 * optionally the aim.  All other content (code, bullet-points, images,
 * formatting) is preserved exactly as-is.
 *
 * @param {ArrayBuffer|Uint8Array} originalBytes  – the raw bytes of the uploaded PDF
 * @param {object} opts
 * @param {string} opts.subject       – new subject text (header-left)
 * @param {string} opts.enrollmentNo  – new enrollment text (header-right)
 * @param {string} [opts.footerText]  – optional footer text
 * @param {string} [opts.footerAlign] – "left" | "center" | "right"
 * @param {boolean}[opts.includePageNum] – whether to append page numbers
 * @returns {Promise<Uint8Array>} the modified PDF bytes
 */
export async function modifyPdf(originalBytes, opts) {
  const pdfDoc = await PDFDocument.load(originalBytes, { ignoreEncryption: true });

  const timesRomanBold = await pdfDoc.embedFont(StandardFonts.TimesRomanBold);
  const timesRoman     = await pdfDoc.embedFont(StandardFonts.TimesRoman);

  const margin        = 50;
  const headerFontSz  = 12;
  const footerFontSz  = 10;

  const pages = pdfDoc.getPages();

  for (let i = 0; i < pages.length; i++) {
    const page = pages[i];
    const { width, height } = page.getSize();

    /* ---- Override existing header area with new background ---- */
    page.drawRectangle({
      x: 0,
      y: height - margin - 15,
      width,
      height: margin + 15,
      color: rgb(240/255, 244/255, 255/255),
    });

    page.drawLine({
      start: { x: 0, y: height - margin - 15 },
      end: { x: width, y: height - margin - 15 },
      thickness: 2,
      color: rgb(64/255, 112/255, 208/255),
    });

    /* ---- Draw new header ---- */
    if (opts.subject) {
      page.drawText(opts.subject, {
        x: margin,
        y: height - margin,
        size: headerFontSz,
        font: timesRomanBold,
        color: rgb(26/255, 58/255, 124/255),
      });
    }

    if (opts.enrollmentNo) {
      const enrollW = timesRomanBold.widthOfTextAtSize(opts.enrollmentNo, headerFontSz);
      page.drawText(opts.enrollmentNo, {
        x: width - margin - enrollW,
        y: height - margin,
        size: headerFontSz,
        font: timesRomanBold,
        color: rgb(26/255, 58/255, 124/255),
      });
    }

    /* ---- WHITE-OUT existing footer area ---- */
    page.drawRectangle({
      x: 0,
      y: 0,
      width,
      height: margin,
      color: rgb(1, 1, 1),
    });

    /* ---- Draw new footer (if requested) ---- */
    let footerTx = "";
    if (opts.includePageNum && opts.footerText) {
      footerTx = `${opts.footerText} - Page ${i + 1}`;
    } else if (opts.includePageNum) {
      footerTx = `Page ${i + 1}`;
    } else if (opts.footerText) {
      footerTx = opts.footerText;
    }

    if (footerTx) {
      const footerW = timesRoman.widthOfTextAtSize(footerTx, footerFontSz);
      let footerX = (width / 2) - (footerW / 2); // default center
      if (opts.footerAlign === "left")  footerX = margin;
      if (opts.footerAlign === "right") footerX = width - margin - footerW;

      page.drawText(footerTx, {
        x: footerX,
        y: margin / 2,
        size: footerFontSz,
        font: timesRoman,
        color: rgb(0, 0, 0),
      });
    }
  }

  return await pdfDoc.save();
}
