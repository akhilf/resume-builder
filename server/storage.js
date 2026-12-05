import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import crypto from 'node:crypto';

import os from 'node:os';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const DATA_DIR = process.env.VERCEL ? os.tmpdir() : path.join(__dirname, 'data');
const DATA_FILE = path.join(DATA_DIR, 'resumes.json');

async function ensureStore() {
  await fs.mkdir(DATA_DIR, { recursive: true });
  try {
    await fs.access(DATA_FILE);
  } catch {
    await fs.writeFile(DATA_FILE, JSON.stringify([], null, 2), 'utf8');
  }
}

async function readAll() {
  await ensureStore();
  const raw = await fs.readFile(DATA_FILE, 'utf8');
  try {
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

async function writeAll(resumes) {
  await ensureStore();
  const tempFile = `${DATA_FILE}.${crypto.randomUUID()}.tmp`;
  await fs.writeFile(tempFile, JSON.stringify(resumes, null, 2), 'utf8');
  await fs.rename(tempFile, DATA_FILE);
}

export async function listResumes() {
  const resumes = await readAll();
  return resumes
    .map(({ id, title, template, updatedAt, createdAt, data }) => ({
      id,
      title: title || data?.personal?.fullName || 'Untitled Resume',
      fullName: data?.personal?.fullName || '',
      jobTitle: data?.personal?.jobTitle || '',
      template: template || 'modern',
      createdAt,
      updatedAt,
    }))
    .sort((a, b) => new Date(b.updatedAt) - new Date(a.updatedAt));
}

export async function getResumeById(id) {
  const resumes = await readAll();
  return resumes.find((item) => item.id === id) || null;
}

export async function createResume(payload) {
  const resumes = await readAll();
  const now = new Date().toISOString();
  const record = {
    id: crypto.randomUUID(),
    title: payload.title || payload.data?.personal?.fullName || 'Untitled Resume',
    template: payload.template || 'modern',
    accentColor: payload.accentColor || '#2563eb',
    fontFamily: payload.fontFamily || 'inter',
    sectionOrder: payload.sectionOrder || ['summary', 'experience', 'projects', 'education', 'skills', 'certifications'],
    data: payload.data || {},
    createdAt: now,
    updatedAt: now,
  };
  resumes.push(record);
  await writeAll(resumes);
  return record;
}

export async function updateResume(id, payload) {
  const resumes = await readAll();
  const index = resumes.findIndex((item) => item.id === id);
  if (index === -1) return null;

  const existing = resumes[index];
  const updated = {
    ...existing,
    title: payload.title ?? existing.title,
    template: payload.template ?? existing.template,
    accentColor: payload.accentColor ?? existing.accentColor,
    fontFamily: payload.fontFamily ?? existing.fontFamily,
    sectionOrder: payload.sectionOrder ?? existing.sectionOrder,
    data: payload.data ?? existing.data,
    updatedAt: new Date().toISOString(),
  };
  resumes[index] = updated;
  await writeAll(resumes);
  return updated;
}

export async function deleteResume(id) {
  const resumes = await readAll();
  const filtered = resumes.filter((item) => item.id !== id);
  if (filtered.length === resumes.length) return false;
  await writeAll(filtered);
  return true;
}
