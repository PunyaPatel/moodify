
import { PDFDocument, rgb, StandardFonts } from "pdf-lib";

async function main() {
  const pdfDoc = await PDFDocument.create();
  const font = await pdfDoc.embedFont(StandardFonts.TimesRoman);
  let page = pdfDoc.addPage();
  const maxWidth = 500;
  let curY = 700;

  function ensureSpace(needed) {
    if (curY - needed < 50) {
      page = pdfDoc.addPage();
      curY = 700;
    }
  }

  function drawWrapped(text, font, size, spacing) {
    if (!text) return;
    // CRITICAL: replace \r chars and tabs
    const sanitizedText = text.replace(/\r/g, "").replace(/\t/g, "    ");
    const lines = sanitizedText.split("\n");
    for (const rawLine of lines) {
      if (rawLine === "") {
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

        ensureSpace(spacing);
        page.drawText(fit, {
          x: 50,
          y: curY,
          size,
          font,
          color: rgb(0, 0, 0),
        });
        curY -= spacing;
        
        // Failsafe: if remaining length doesnt change, break
        const oldLen = remaining.length;
        remaining = remaining.slice(fit.length).trimStart();
        if (remaining.length === oldLen) {
            console.log("Stuck on:", remaining);
            break;
        }
      }
    }
  }

  const text = `[Intro: KR$NA]\r\nHola amigo (Yeah, yeah), kaise ho, theek ho?\r\nMana kiya tha tab bhi (Haan)\r\nHola amigo (It's that dollar sign!)\r\nKaise ho, theek ho? (Seedhe Maut)\n[Verse 1]\r\nAunty ko bolna "I'm sending my love"\r\nIt's the return of the mack\r\nAbhi bhi likhu toh karu murder ye rap (Yeah)\r\nSune tere word hi hai cap\r\nMain toh jaanta ni tujhe, never heard of your rap (Na)\r\nSuna tera crowd bhi na ruke\r\nFan bhi ab gaane tere chaav se na sune\r\nDoubt hai na mujhe, tera daav pe na kuch hai\r\nKare ye clown, dekho now, inka mouth bhi ab chup hai\r\nKare out bhi na mujhe, yahan boundary na kuch hai\r\nChahiye bhaav, khade paav, thoda clout chahiy? tujhe\r\nBetter bow to th? power, mera paav bhi na jhuke\r\nInka baap bana now, bolte baau ji ab mujhe\r\nDilli ke londe ki buddhi garam (Haan), dilli ke launde hai kutti rakam (Haan)\r\nBaaton mein tere na kuch bhi hai dam\r\nHaan, khainch ke maare tere guddi pe hum\r\nDukhti hai nabz, phir na chhupti jalan\r\nTu choot ka ghulam, teri fuddi dharm (Huh)\r\nAaye karne jang, inki chudgi kalam\r\nYe toh khud bhi khatam, kara sudhikaran (Hoo)\r\nBaap ke paise ni khaata\r\nToh kaisa sawaal hai, "Main kaise kamaata?"\r\nMain laashe bichata, ye kehne main aata\r\nPull up with Neena main jaise Masaba (Like damn)\r\nGet set go, ye hai green light gang\r\nKarun main whatever, I feel like man\r\nSaadi inki soorat, mile teen bhai\r\nKara saara scene tight, inko na neend aaye chain\r\nMaine kare kaand, kitne kaam, mera chale naam\r\nGirebaan mein bhi gire bomb, lage Vietnam\r\nDere jaan, dere balidaan, wo bhi sare-aam\r\nMaine kare harm, katleaam, main na pareshaan (Damn)`;

  drawWrapped(text, font, 12, 16);
  console.log("Success with crlf");
}
main().catch(console.error);

