import { Document, Paragraph, TextRun, Packer, ImageRun, Header, Footer, AlignmentType, PageNumber, UnderlineType } from "docx";

export async function generateDocx(data, images) {
  const children = [];

  // Practical No.
  const practText = data.practicalNo || "";
  const alignPract = data.practicalNoAlign === "center" ? AlignmentType.CENTER : (data.practicalNoAlign === "right" ? AlignmentType.RIGHT : AlignmentType.LEFT);
  children.push(
    new Paragraph({
      alignment: alignPract,
      children: [
        new TextRun({
          text: practText,
          bold: true,
          size: 32, // 16pt (size is in half-points)
          font: "Times New Roman",
          underline: { type: UnderlineType.SINGLE, color: "000000" }
        }),
      ],
    })
  );
  
  children.push(new Paragraph({ text: "" })); // spacing

  // Aim
  children.push(
    new Paragraph({
      children: [
        new TextRun({
          text: `AIM: ${data.aim}`,
          bold: true,
          size: 28, // 14pt
          font: "Times New Roman",
          underline: { type: UnderlineType.SINGLE, color: "000000" }
        }),
      ],
    })
  );

  children.push(new Paragraph({ text: "" }));

  // Code Header
  children.push(
    new Paragraph({
      children: [
        new TextRun({
          text: "CODE:",
          bold: true,
          size: 24, // 12pt
          font: "Times New Roman"
        }),
      ],
    })
  );

  // Code Content
  const codeText = data.code ? data.code.replace(/\r/g, "").replace(/\t/g, "    ") : "";
  const codeLines = codeText.split('\n');
  for (const line of codeLines) {
      children.push(
          new Paragraph({
              children: [
                   new TextRun({
                       text: line,
                       size: 24, // 12pt
                       font: "Times New Roman",
                       color: "000000"
                   })
              ]
          })
      );
  }

  // Output
  if ((images && images.length > 0) || (data.outputText && data.outputText.trim() !== "")) {
      children.push(new Paragraph({ text: "" }));
      children.push(
          new Paragraph({
              children: [
                  new TextRun({
                     text: "OUTPUT:",
                     bold: true,
                     size: 24,
                     font: "Times New Roman"
                  })
              ]
          })
      );
      
      if (data.outputText && data.outputText.trim() !== "") {
        const outLines = data.outputText.replace(/\r/g, "").replace(/\t/g, "    ").split('\n');
        for (const line of outLines) {
            children.push(
                new Paragraph({
                    children: [
                         new TextRun({
                             text: line,
                             size: 24,
                             font: "Times New Roman",
                             color: "000000"
                         })
                    ]
                })
            );
        }
      }
      
      for (const img of images) {
         try {
             let imageBytes;
             if (img.file && (img.file.type === "image/png" || img.file.type === "image/jpeg" || img.file.type === "image/jpg")) {
                imageBytes = await fetch(img.dataUrl).then(res => res.arrayBuffer());
             } else {
                // Fallback via canvas for unsupported types in MS Word (WebP/HEIC)
                const imgObj = new Image();
                await new Promise((resolve) => {
                  imgObj.onload = resolve;
                  imgObj.onerror = resolve; // skip if fails
                  imgObj.src = img.dataUrl;
                });
                const canvas = document.createElement("canvas");
                canvas.width = imgObj.width;
                canvas.height = imgObj.height;
                const ctx = canvas.getContext("2d");
                ctx.drawImage(imgObj, 0, 0);
                const pngDataUrl = canvas.toDataURL("image/png");
                imageBytes = await fetch(pngDataUrl).then(r => r.arrayBuffer());
             }
             
             children.push(
                 new Paragraph({
                      children: [
                          new ImageRun({
                              data: imageBytes,
                              transformation: {
                                  width: 500, // standard width in docx
                                  height: 300 // provisional height
                              }
                          })
                      ]
                 })
             );
             children.push(new Paragraph({ text: "" }));
         } catch(e) {
             console.error("Docx image block err", e);
         }
      }
  }

  // Construct Footer alignment
  const alignFooter = data.footerAlign === "left" ? AlignmentType.LEFT : (data.footerAlign === "right" ? AlignmentType.RIGHT : AlignmentType.CENTER);
  let footerChildren = [];
  
  if (data.includePageNum && data.footerText) {
      footerChildren.push(new TextRun({ text: `${data.footerText} - Page `, size: 24, font: "Times New Roman" }));
      footerChildren.push(PageNumber.CURRENT);
  } else if (data.includePageNum) {
      footerChildren.push(new TextRun({ text: "Page ", size: 24, font: "Times New Roman" }));
      footerChildren.push(PageNumber.CURRENT);
  } else if (data.footerText) {
      footerChildren.push(new TextRun({ text: data.footerText, size: 24, font: "Times New Roman" }));
  }

  const doc = new Document({
    sections: [
      {
        properties: {
             page: {
                  margin: {
                      top: 1440, // 1 inch
                      right: 1440,
                      bottom: 1440,
                      left: 1440,
                  }
             }
        },
        headers: {
          default: new Header({
            children: [
              new Paragraph({
                alignment: AlignmentType.BETWEEN, // Subject left, Enroll right
                children: [
                  new TextRun({
                    text: data.subject + "                                                                  " + data.enrollmentNo, // Hacky spacing for alignment if BETWEEN doesn't perfectly split non-tabbed text
                    bold: true,
                    size: 24,
                    font: "Times New Roman",
                  }),
                ],
              }),
            ],
          }),
        },
        footers: {
          default: new Footer({
            children: [
              new Paragraph({
                alignment: alignFooter,
                children: footerChildren,
              }),
            ],
          }),
        },
        children: children,
      },
    ],
  });

  const b64string = await Packer.toBase64String(doc);
  // Convert base64 to Uint8Array
  const binaryString = window.atob(b64string);
  const len = binaryString.length;
  const bytes = new Uint8Array(len);
  for (let i = 0; i < len; i++) {
      bytes[i] = binaryString.charCodeAt(i);
  }
  
  return bytes;
}
