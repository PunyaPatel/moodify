export async function parseDocument(file) {
  if (file.name.endsWith(".pdf")) {
    return await parsePDF(file);
  } else if (file.name.endsWith(".docx")) {
    return await parseDOCX(file);
  } else {
    throw new Error("Unsupported file format");
  }
}

async function parsePDF(file) {
  const pdfjsLib = await import('pdfjs-dist/build/pdf.min.mjs');
  pdfjsLib.GlobalWorkerOptions.workerSrc = `https://unpkg.com/pdfjs-dist@${pdfjsLib.version}/build/pdf.worker.min.mjs`;

  const arrayBuffer = await file.arrayBuffer();
  const pdf = await pdfjsLib.getDocument({ data: arrayBuffer }).promise;
  
  let fullText = "";
  
  for (let i = 1; i <= pdf.numPages; i++) {
    const page = await pdf.getPage(i);
    const textContent = await page.getTextContent();
    
    // Sort items by Y coordinate (top to bottom), then X (left to right)
    const items = textContent.items.sort((a, b) => {
        if (Math.abs(b.transform[5] - a.transform[5]) < 5) {
            return a.transform[4] - b.transform[4]; 
        }
        return b.transform[5] - a.transform[5];
    });

    let currentY = null;
    let pageText = "";

    for (let item of items) {
        if (currentY !== null && Math.abs(currentY - item.transform[5]) > 5) {
            pageText += "\n";
            if (item.transform[4] > 60) {
               pageText += " ".repeat(Math.max(0, Math.round((item.transform[4] - 50) / 10)));
            }
        } else if (currentY !== null && item.hasEOL) {
            pageText += "\n";
        }
        
        pageText += item.str;
        currentY = item.transform[5];
    }
    
    fullText += pageText + "\n";
  }

  return extractFieldsFromText(fullText);
}

async function parseDOCX(file) {
  const mammoth = (await import('mammoth')).default;
  const arrayBuffer = await file.arrayBuffer();
  // using preserveEmptyParagraphs to help keep spacing
  let options = {
      preserveEmptyParagraphs: true
  };
  const result = await mammoth.extractRawText({ arrayBuffer }, options);
  return extractFieldsFromText(result.value);
}

function extractFieldsFromText(text) {
  const data = {
    subject: "",
    enrollmentNo: "",
    practicalNo: "",
    practicalNoAlign: "left",
    aim: "",
    code: "",
    outputText: "",
    footerText: "",
    footerAlign: "center",
    includePageNum: false,
  };

  const enrollMatch = text.match(/IU\d+[A-Z0-9()-]+/i) || text.match(/[A-Z0-9]{10,}/i);
  if (enrollMatch) data.enrollmentNo = enrollMatch[0];

  const practMatch = text.match(/PRACTICAL[-\s]*(\d+)/i) || text.match(/Practical\s+(\d+)/i);
  if (practMatch) data.practicalNo = practMatch[1];

  const aimMatch = text.match(/AIM[\s:]+(.*?)(?=CODE:|OUTPUT:|PRACTICAL|$)/is);
  if (aimMatch) data.aim = aimMatch[1].replace(/\n/g, ' ').trim();

  const codeMatch = text.match(/CODE[\s:]+(.*?)(?=OUTPUT:|$)/is);
  if (codeMatch) {
      let rawCode = codeMatch[1];
      
      const lines = rawCode.split('\n');
      let cleanedLines = [];
      
      for (let line of lines) {
          if (data.enrollmentNo && line.includes(data.enrollmentNo)) continue;
          
          if (data.enrollmentNo && line.match(/[A-Z0-9]{5,}/) && line.includes(data.enrollmentNo)) continue;
          
          if (line.trim().match(/^Page\s+\d+$/i)) continue;
          
          // Heuristic: If it looks exactly like the header line "Subject        Enrollment" skip
          if (line.includes("BATCH-B") && line.length < 100) continue;

          cleanedLines.push(line);
      }
      
      while(cleanedLines.length > 0 && cleanedLines[cleanedLines.length - 1].trim() === "") {
          cleanedLines.pop();
      }
      while(cleanedLines.length > 0 && cleanedLines[0].trim() === "") {
          cleanedLines.shift();
      }

      data.code = cleanedLines.join('\n');
  }
  
  const lines = text.split('\n').filter(l => l.trim().length > 0);
  if (lines.length > 0) {
    const possibleSubject = lines[0].trim();
    if (possibleSubject.length > 3 && possibleSubject.length < 50) {
      if (data.enrollmentNo && !possibleSubject.includes(data.enrollmentNo)) {
          data.subject = possibleSubject;
      } else if (!data.enrollmentNo) {
          data.subject = possibleSubject;
      }
    }
  }

  return data;
}
