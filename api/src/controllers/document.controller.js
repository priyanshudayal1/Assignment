import { documentId } from "../schemas/document.schema.js";
import * as documentService from "../services/document.service.js";

export const list = async (req, res) => res.json(await documentService.list(req.userId));

export const get = async (req, res) =>
  res.json(await documentService.get(req.userId, documentId.parse(req.params.id)));

export const upload = async (req, res) =>
  res.status(201).json(await documentService.upload(req.userId, req.file));

export async function remove(req, res) {
  await documentService.remove(req.userId, documentId.parse(req.params.id));
  res.status(204).end();
}
