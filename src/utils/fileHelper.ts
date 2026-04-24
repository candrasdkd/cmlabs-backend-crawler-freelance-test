import fs from 'fs/promises';
import path from 'path';
import { Page } from 'playwright';

/**
 * FILE HELPER
 * Kumpulan fungsi pembantu untuk urusan simpan-menyimpan file.
 */

/**
 * Memastikan sebuah folder ada. 
 * Jika belum ada, maka folder tersebut akan dibuat secara otomatis.
 */
export async function ensureDir(dir: string): Promise<void> {
  await fs.mkdir(dir, { recursive: true });
}

/**
 * Menyimpan konten teks HTML ke dalam sebuah file .html.
 * @returns Nama filenya saja (tanpa path lengkap).
 */
export async function saveHtml(dir: string, name: string, content: string): Promise<string> {
  const filename = `${name}.html`;
  await fs.writeFile(path.join(dir, filename), content, 'utf8');
  return filename;
}

/**
 * Mengambil foto (screenshot) dari halaman browser yang sedang aktif.
 * @returns Nama filenya saja.
 */
export async function saveScreenshot(page: Page, dir: string, name: string): Promise<string> {
  const filename = `${name}.png`;
  // fullPage: false artinya kita cuma ambil area yang terlihat di layar saja
  await page.screenshot({ path: path.join(dir, filename), fullPage: false });
  return filename;
}

/**
 * Menyimpan objek data (JavaScript Object) ke dalam file format .json.
 * Sangat berguna untuk menyimpan ringkasan hasil crawl agar bisa dibaca aplikasi lain.
 */
export async function saveJson(dir: string, name: string, data: unknown): Promise<string> {
  const filename = `${name}.json`;
  // JSON.stringify(..., null, 2) supaya format teks JSON-nya rapi (ada spasi/indentasi)
  await fs.writeFile(path.join(dir, filename), JSON.stringify(data, null, 2), 'utf8');
  return filename;
}

/**
 * Mencari dan mengambil daftar semua file yang berakhiran .html di sebuah folder.
 * Digunakan oleh API untuk menampilkan daftar hasil crawl.
 */
export async function listHtmlFiles(dir: string): Promise<string[]> {
  try {
    const files = await fs.readdir(dir);
    return files.filter((f) => f.endsWith('.html'));
  } catch {
    // Jika folder tidak ditemukan atau error, kembalikan array kosong
    return [];
  }
}

