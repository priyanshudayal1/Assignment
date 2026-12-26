import multer from "multer";

const memory = (fileSize) =>
  multer({
    storage: multer.memoryStorage(),
    limits: { fileSize, files: 1 },
    defParamCharset: "utf8", // otherwise non-English file names are garbled
  });

export const documentUpload = memory(1024 * 1024).single("file");
export const audioUpload = memory(5_000_000).single("audio");
