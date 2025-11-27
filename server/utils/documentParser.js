import pdfParse from 'pdf-parse';
import mammoth from 'mammoth';
import fs from 'fs/promises';

export async function parseDocument(filePath, fileType) {
  try {
    const buffer = await fs.readFile(filePath);

    switch (fileType) {
      case 'pdf':
        return await parsePDF(buffer);
      case 'txt':
        return buffer.toString('utf-8');
      case 'doc':
      case 'docx':
        return await parseWord(buffer);
      default:
        throw new Error(`Unsupported file type: ${fileType}`);
    }
  } catch (error) {
    console.error('Document parsing error:', error);
    throw new Error(`Failed to parse document: ${error.message}`);
  }
}

async function parsePDF(buffer) {
  const data = await pdfParse(buffer);
  return data.text;
}

async function parseWord(buffer) {
  const result = await mammoth.extractRawText({ buffer });
  return result.value;
}

export function getFileExtension(filename) {
  return filename.split('.').pop().toLowerCase();
}
