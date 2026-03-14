import { Document, Paragraph, TextRun, Packer, ImageRun, Header, Footer, AlignmentType, PageNumber, TextDirection } from "docx";

export async function generateDocx(data, images) {
  const children = [];

  // Practical No.
  const practText = `PRACTICAL-${data.practicalNo}`;
  const alignPract = data.practicalNoAlign === "center" ? AlignmentType.CENTER : (data.practicalNoAlign === "right" ? AlignmentType.RIGHT : AlignmentType.LEFT);
  children.push(
    new Paragraph({
      alignment: alignPract,
      children: [
        new TextRun({
          text: practText,
          bold: true,
          size: 28, // 14pt (size is in half-points)
          font: "Times New Roman"
        }),
      ],
    })
  );
  
  // Underline for Practical No (simulated with a bottom border on the paragraph in docx, but text underline is easier)
  children[0] = new Paragraph({
       alignment: alignPract,
       children: [
         new TextRun({
             text: practText,
             bold: true,
             size: 28,
             font: "Times New Roman",
             underline: {}
         })
       ]
  });

  children.push(new Paragraph({ text: "" })); // spacing

  // Aim
  children.push(
    new Paragraph({
      children: [
        new TextRun({
          text: `AIM: ${data.aim}`,
          bold: true,
          size: 24, // 12pt
          font: "Times New Roman",
          underline: {}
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
          size: 24,
          font: "Times New Roman"
        }),
      ],
    })
  );

  // Code Content
  const codeLines = data.code ? data.code.split('\n') : [];
  for (const line of codeLines) {
      children.push(
          new Paragraph({
              children: [
                   new TextRun({
                       text: line,
                       size: 20, // 10pt
                       font: "Courier New"
                   })
              ]
          })
      );
  }

  // Output
  if (images && images.length > 0) {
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
      
      for (const img of images) {
         try {
             const imageBytes = await fetch(img.dataUrl).then(res => res.arrayBuffer());
             
             children.push(
                 new Paragraph({
                      children: [
                          new ImageRun({
                              data: imageBytes,
                              transformation: {
                                  width: 500, // standard width in docx
                                  height: 300 // provisional height (docx auto-scales aspect ratio if needed practically, but we give a box)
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
      footerChildren.push(new TextRun({ text: `${data.footerText} - Page `, size: 20, font: "Times New Roman" }));
      footerChildren.push(PageNumber.CURRENT);
  } else if (data.includePageNum) {
      footerChildren.push(new TextRun({ text: "Page ", size: 20, font: "Times New Roman" }));
      footerChildren.push(PageNumber.CURRENT);
  } else if (data.footerText) {
      footerChildren.push(new TextRun({ text: data.footerText, size: 20, font: "Times New Roman" }));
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
