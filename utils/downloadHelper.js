/**
 * Mobile-friendly file download helper.
 * Appends the anchor to the DOM before clicking, and delays URL revocation
 * so the browser has time to initiate the download on slower mobile connections.
 */
export function triggerDownload(blob, filename) {
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  link.style.display = "none";
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  setTimeout(() => URL.revokeObjectURL(url), 150);
}
