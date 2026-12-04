import workerPath from "tesseract.js/dist/worker.min.js?url";
import corePath from "tesseract.js-core/tesseract-core-lstm.wasm.js?url";
import { wordsToTable } from "./builderData";

export async function readScreenshot(file, onProgress) {
  const { createWorker, PSM } = await import("tesseract.js");
  const worker = await createWorker("eng", 1, {
    workerPath,
    corePath,
    langPath: `${import.meta.env.BASE_URL}ocr`,
    cacheMethod: "none",
    logger: ({ status, progress }) => onProgress(`${status}: ${Math.round(progress * 100)}%`),
  });
  try {
    await worker.setParameters({ tessedit_pageseg_mode: PSM.SPARSE_TEXT });
    const result = await worker.recognize(file, {}, { blocks: true });
    const words = (result.data.blocks ?? []).flatMap((block) =>
      block.paragraphs.flatMap((paragraph) => paragraph.lines.flatMap((line) => line.words)));
    return wordsToTable(words);
  } finally {
    await worker.terminate();
  }
}
