"use client";

import { useState } from "react";
import { generatePdf } from "../../utils/pdfGenerator";
import { generateDocx } from "../../utils/docxGenerator";
import { modifyPdf } from "../../utils/pdfModifier";
import { parseDocument } from "../../utils/pdfParser";
import styles from "../create/create.module.css";
import modifyStyles from "./modify.module.css";

export default function ModifyDocument() {
  const [fileToModify, setFileToModify] = useState(null);
  const [originalBytes, setOriginalBytes] = useState(null); // raw file bytes
  const [isParsing, setIsParsing] = useState(false);
  const [isGenerating, setIsGenerating] = useState(false);
  const [isModifiedMode, setIsModifiedMode] = useState(false);
  const [keepOriginalContent, setKeepOriginalContent] = useState(true);
  const [keepOriginalOutput, setKeepOriginalOutput] = useState(true);

  const [formData, setFormData] = useState({
    subject: "",
    enrollmentNo: "",
    practicalNo: "",
    practicalNoAlign: "left",
    aim: "",
    code: "",
    footerText: "",
    footerAlign: "center",
    includePageNum: false,
  });
  const [outputImages, setOutputImages] = useState([]);
  const [outputFormat, setOutputFormat] = useState("pdf");

  const handleFileUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    setFileToModify(file);
    setIsParsing(true);

    // Store original bytes for in-place modification
    const bytes = await file.arrayBuffer();
    setOriginalBytes(new Uint8Array(bytes));

    try {
      const parsedData = await parseDocument(file);
      setFormData((prev) => ({ ...prev, ...parsedData }));
      setIsModifiedMode(true);
    } catch (err) {
      console.error("Error parsing document:", err);
      alert("Could not parse document. Please enter details manually.");
      setIsModifiedMode(true);
    } finally {
      setIsParsing(false);
    }
  };

  const handleInputChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData((prev) => ({ ...prev, [name]: type === "checkbox" ? checked : value }));
  };

  const handleImageUpload = (e) => {
    const files = Array.from(e.target.files);
    const newImages = [];

    files.forEach((file) => {
      const reader = new FileReader();
      reader.onload = (event) => {
        newImages.push({
          file,
          dataUrl: event.target.result,
        });
        if (newImages.length === files.length) {
          setOutputImages((prev) => [...prev, ...newImages]);
        }
      };
      reader.readAsDataURL(file);
    });
  };

  const removeImage = (index) => {
    setOutputImages((prev) => prev.filter((_, i) => i !== index));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsGenerating(true);
    try {
      let fileBytes;
      let mimeType;
      let extension;

      if (keepOriginalContent && originalBytes && fileToModify?.name.endsWith(".pdf")) {
        // In-place modification — preserve all original content
        fileBytes = await modifyPdf(originalBytes, {
          subject: formData.subject,
          enrollmentNo: formData.enrollmentNo,
          footerText: formData.footerText,
          footerAlign: formData.footerAlign,
          includePageNum: formData.includePageNum,
        });
        mimeType = "application/pdf";
        extension = "pdf";
      } else if (!keepOriginalContent && keepOriginalOutput && outputImages.length === 0 && originalBytes && isPdfFile) {
        // User wants to keep original output but change header/footer — use in-place modification
        fileBytes = await modifyPdf(originalBytes, {
          subject: formData.subject,
          enrollmentNo: formData.enrollmentNo,
          footerText: formData.footerText,
          footerAlign: formData.footerAlign,
          includePageNum: formData.includePageNum,
        });
        mimeType = "application/pdf";
        extension = "pdf";
      } else if (outputFormat === "pdf") {
        fileBytes = await generatePdf(formData, outputImages);
        mimeType = "application/pdf";
        extension = "pdf";
      } else {
        fileBytes = await generateDocx(formData, outputImages);
        mimeType = "application/vnd.openxmlformats-officedocument.wordprocessingml.document";
        extension = "docx";
      }

      const blob = new Blob([fileBytes], { type: mimeType });
      const url = URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      link.download = `Modified_Practical_${formData.practicalNo || "file"}.${extension}`;
      link.click();
      URL.revokeObjectURL(url);
    } catch (error) {
      console.error(`Error generating file:`, error);
      alert(`Failed to generate file. Please try again.`);
    } finally {
      setIsGenerating(false);
    }
  };

  const isPdfFile = fileToModify?.name?.endsWith(".pdf");

  return (
    <div className={`glass-container animate-fade-in ${styles.formContainer}`}>
      <h1 className="gradient-text">Modify a Document</h1>

      {!isModifiedMode ? (
        <div className={modifyStyles.uploadSection}>
          <p style={{ marginBottom: "2rem" }}>
            Upload your existing PDF or Word Document. We will automatically extract its details.
          </p>
          <div className={modifyStyles.uploadBox}>
            <input
              type="file"
              accept=".pdf,.docx"
              onChange={handleFileUpload}
              className={modifyStyles.fileInput}
              id="file-upload"
            />
            <label htmlFor="file-upload" className={modifyStyles.uploadLabel}>
              <div className={modifyStyles.uploadIcon}>📄</div>
              <span>{isParsing ? "Extracting text..." : "Click or drag to upload document"}</span>
            </label>
          </div>
        </div>
      ) : (
        <div className="animate-fade-in">
          <p style={{ marginBottom: "2rem" }}>
            Review the extracted data. Edit the fields you want to change.
          </p>

          {/* Keep original content toggle — only for PDF files */}
          {isPdfFile && (
            <div
              className={modifyStyles.keepOriginalToggle}
              style={{
                display: "flex",
                alignItems: "center",
                gap: "0.75rem",
                padding: "1rem",
                marginBottom: "1.5rem",
                background: "rgba(99, 102, 241, 0.1)",
                border: "1px solid rgba(99, 102, 241, 0.3)",
                borderRadius: "12px",
              }}
            >
              <input
                type="checkbox"
                id="keepOriginal"
                checked={keepOriginalContent}
                onChange={(e) => setKeepOriginalContent(e.target.checked)}
                style={{ width: "18px", height: "18px", accentColor: "#6366f1" }}
              />
              <label htmlFor="keepOriginal" style={{ cursor: "pointer", fontSize: "0.95rem" }}>
                <strong>Keep original content</strong>
                <span style={{ display: "block", fontSize: "0.8rem", color: "var(--text-secondary)", marginTop: "2px" }}>
                  Only change Header &amp; Footer. All body content, images, and formatting are preserved.
                </span>
              </label>
            </div>
          )}

          <form onSubmit={handleSubmit}>
            {/* Header fields — always visible */}
            <div className={styles.grid2}>
              <div className="form-group">
                <label className="form-label">Subject Name &amp; Code</label>
                <input type="text" name="subject" value={formData.subject} onChange={handleInputChange} className="form-input" placeholder="e.g. CE0634 Cloud Computing" />
              </div>

              <div className="form-group">
                <label className="form-label">Enrollment No.</label>
                <input type="text" name="enrollmentNo" value={formData.enrollmentNo} onChange={handleInputChange} className="form-input" placeholder="e.g. IU2341050153(BATCH-B1)" required />
              </div>
            </div>

            {/* Footer fields — always visible */}
            <div className={styles.grid2}>
              <div className="form-group">
                <label className="form-label">Footer Details (Optional)</label>
                <input type="text" name="footerText" value={formData.footerText} onChange={handleInputChange} className="form-input" placeholder="e.g. Custom text" style={{ marginBottom: "0.5rem" }} />
                <label style={{ display: "flex", alignItems: "center", gap: "0.5rem", fontSize: "0.875rem", color: "var(--text-secondary)" }}>
                  <input type="checkbox" name="includePageNum" checked={formData.includePageNum} onChange={handleInputChange} />
                  Include sequential Page Numbers
                </label>
              </div>

              <div className="form-group">
                <label className="form-label">Footer Alignment</label>
                <select name="footerAlign" value={formData.footerAlign} onChange={handleInputChange} className="form-input">
                  <option value="left">Left</option>
                  <option value="center">Center</option>
                  <option value="right">Right</option>
                </select>
              </div>
            </div>

            {/* Fields below are hidden when "Keep original content" is ON */}
            {!keepOriginalContent && (
              <>
                <div className={styles.grid2}>
                  <div className="form-group">
                    <label className="form-label">Practical No. &amp; Alignment</label>
                    <div style={{ display: "flex", gap: "0.5rem" }}>
                      <input type="text" name="practicalNo" value={formData.practicalNo} onChange={handleInputChange} className="form-input" placeholder="e.g. 1" style={{ flex: 2 }} />
                      <select name="practicalNoAlign" value={formData.practicalNoAlign} onChange={handleInputChange} className="form-input" style={{ flex: 1, padding: "0.5rem" }}>
                        <option value="left">Left</option>
                        <option value="center">Center</option>
                        <option value="right">Right</option>
                      </select>
                    </div>
                  </div>
                </div>

                <div className="form-group">
                  <label className="form-label">Aim <span>(Optional)</span></label>
                  <input type="text" name="aim" value={formData.aim} onChange={handleInputChange} className="form-input" placeholder="e.g. Implement Diffie-Hellman Key exchange Method." />
                </div>

                <div className="form-group">
                  <label className="form-label">Code <span>(Optional)</span></label>
                  <textarea name="code" value={formData.code} onChange={handleInputChange} className="form-textarea" placeholder="Paste your code here..." style={{ minHeight: "200px", fontFamily: "monospace" }} />
                </div>

                <div className="form-group">
                  <label className="form-label">Output Images <span>(Optional, upload replacement or additional images)</span></label>
                  <input type="file" multiple accept="image/*" onChange={handleImageUpload} className="form-input" style={{ padding: "0.5rem" }} />

                  {outputImages.length > 0 && (
                    <div className={styles.imagePreviewContainer}>
                      {outputImages.map((img, index) => (
                        <div key={index} className={styles.imagePreviewWrapper}>
                          <img src={img.dataUrl} alt={`Output ${index + 1}`} className={styles.imagePreview} />
                          <button type="button" onClick={() => removeImage(index)} className={styles.removeImageBtn}>
                            ✕
                          </button>
                        </div>
                      ))}
                    </div>
                  )}

                  {outputImages.length === 0 && isPdfFile && (
                    <div
                      style={{
                        display: "flex",
                        alignItems: "center",
                        gap: "0.75rem",
                        padding: "0.75rem 1rem",
                        marginTop: "0.75rem",
                        background: "rgba(52, 211, 153, 0.1)",
                        border: "1px solid rgba(52, 211, 153, 0.3)",
                        borderRadius: "8px",
                      }}
                    >
                      <input
                        type="checkbox"
                        id="keepOutput"
                        checked={keepOriginalOutput}
                        onChange={(e) => setKeepOriginalOutput(e.target.checked)}
                        style={{ width: "16px", height: "16px", accentColor: "#34d399" }}
                      />
                      <label htmlFor="keepOutput" style={{ cursor: "pointer", fontSize: "0.875rem" }}>
                        Keep original output images from the uploaded document
                      </label>
                    </div>
                  )}
                </div>

                <div className="form-group" style={{ display: "flex", alignItems: "center", gap: "1rem", marginTop: "1rem" }}>
                  <label className="form-label" style={{ marginBottom: 0 }}>Export Format:</label>
                  <div style={{ display: "flex", gap: "1rem" }}>
                    <label style={{ cursor: "pointer", display: "flex", alignItems: "center", gap: "0.5rem" }}>
                      <input type="radio" name="format" value="pdf" checked={outputFormat === "pdf"} onChange={(e) => setOutputFormat(e.target.value)} />
                      PDF Document
                    </label>
                    <label style={{ cursor: "pointer", display: "flex", alignItems: "center", gap: "0.5rem" }}>
                      <input type="radio" name="format" value="docx" checked={outputFormat === "docx"} onChange={(e) => setOutputFormat(e.target.value)} />
                      Word Document (.docx)
                    </label>
                  </div>
                </div>
              </>
            )}

            <div style={{ display: "flex", gap: "1rem", marginTop: "1rem" }}>
              <button
                type="button"
                onClick={() => {
                  setIsModifiedMode(false);
                  setKeepOriginalContent(true);
                  setOriginalBytes(null);
                  setFileToModify(null);
                }}
                className="btn btn-secondary"
                style={{ flex: 1 }}
              >
                Reset
              </button>
              <button type="submit" className="btn btn-primary" style={{ flex: 2 }} disabled={isGenerating}>
                {isGenerating
                  ? "Generating..."
                  : keepOriginalContent
                    ? "Generate Modified PDF 📄"
                    : `Generate Modified ${outputFormat.toUpperCase()} 📄`}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
