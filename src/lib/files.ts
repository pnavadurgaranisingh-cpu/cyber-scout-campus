/**
 * Browser-only file helpers: QR decoding, PDF text and OCR.
 * Heavy libraries are loaded on demand, and only from event handlers,
 * so they never run during server rendering.
 */

async function fileToCanvas(file: Blob, maxSide = 1400): Promise<HTMLCanvasElement> {
  const bitmap = await createImageBitmap(file);
  const scale = Math.min(1, maxSide / Math.max(bitmap.width, bitmap.height));
  const canvas = document.createElement("canvas");
  canvas.width = Math.max(1, Math.round(bitmap.width * scale));
  canvas.height = Math.max(1, Math.round(bitmap.height * scale));
  const context = canvas.getContext("2d");
  if (!context) throw new Error("Canvas is not available in this browser.");
  context.fillStyle = "#ffffff";
  context.fillRect(0, 0, canvas.width, canvas.height);
  context.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
  bitmap.close();
  return canvas;
}

/** Reads the content of a QR code in an image. Returns null when no code is found. */
export async function decodeQrImage(file: Blob): Promise<string | null> {
  const { default: jsQR } = await import("jsqr");
  for (const maxSide of [1400, 800, 400]) {
    const canvas = await fileToCanvas(file, maxSide);
    const context = canvas.getContext("2d");
    if (!context) continue;
    const image = context.getImageData(0, 0, canvas.width, canvas.height);
    const result = jsQR(image.data, image.width, image.height, { inversionAttempts: "attemptBoth" });
    if (result?.data) return result.data.trim();
  }
  return null;
}

async function ocr(source: HTMLCanvasElement | Blob): Promise<string> {
  const { createWorker } = await import("tesseract.js");
  const worker = await createWorker("eng");
  try {
    const { data } = await worker.recognize(source);
    return data.text.trim();
  } finally {
    await worker.terminate();
  }
}

async function pdfText(file: Blob): Promise<string> {
  const [pdfjs, worker] = await Promise.all([
    import("pdfjs-dist"),
    import("pdfjs-dist/build/pdf.worker.min.mjs?url"),
  ]);
  pdfjs.GlobalWorkerOptions.workerSrc = worker.default;
  const document_ = await pdfjs.getDocument({ data: new Uint8Array(await file.arrayBuffer()) }).promise;
  const pages = Math.min(document_.numPages, 5);
  const chunks: string[] = [];
  for (let pageNumber = 1; pageNumber <= pages; pageNumber += 1) {
    const page = await document_.getPage(pageNumber);
    const content = await page.getTextContent();
    let line = "";
    for (const item of content.items) {
      if (!("str" in item)) continue;
      line += item.str;
      if (item.hasEOL) {
        chunks.push(line);
        line = "";
      } else if (item.str && !item.str.endsWith(" ")) {
        line += " ";
      }
    }
    if (line.trim()) chunks.push(line);
  }
  let text = chunks.join("\n").trim();

  // Scanned PDFs contain pictures of text: fall back to reading the first page as an image.
  if (text.length < 20) {
    const page = await document_.getPage(1);
    const viewport = page.getViewport({ scale: 2 });
    const canvas = document.createElement("canvas");
    canvas.width = Math.ceil(viewport.width);
    canvas.height = Math.ceil(viewport.height);
    await page.render({ canvas, viewport }).promise;
    text = await ocr(canvas);
  }
  await document_.loadingTask.destroy();
  return text;
}

export const NOTICE_ACCEPT = "image/png,image/jpeg,image/webp,application/pdf";
export const MAX_UPLOAD_BYTES = 10 * 1024 * 1024;

/** Extracts readable text from a notice image or PDF. */
export async function extractNoticeText(file: File): Promise<string> {
  if (file.type === "application/pdf" || file.name.toLowerCase().endsWith(".pdf")) {
    return pdfText(file);
  }
  return ocr(await fileToCanvas(file, 2000));
}
