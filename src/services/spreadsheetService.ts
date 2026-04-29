import Papa from 'papaparse';
import * as XLSX from 'xlsx';
import { log } from './logService';

export interface SpreadsheetData {
  headers: string[];
  rows: { [key: string]: string }[];
}

/**
 * Lê arquivo CSV
 */
export function parseCSV(file: File): Promise<SpreadsheetData> {
  log.info(`parseCSV: lendo arquivo ${file.name}`);
  return new Promise((resolve, reject) => {
    Papa.parse(file, {
      header: true,
      skipEmptyLines: true,
      complete: (results) => {
        if (results.data.length === 0) {
          log.warn('parseCSV: arquivo vazio');
          reject(new Error('O arquivo CSV está vazio'));
          return;
        }

        const headers = results.meta.fields || [];
        const rows = results.data as Array<{ [key: string]: string }>;
        log.info(`parseCSV: sucesso - ${rows.length} linha(s), ${headers.length} coluna(s)`, { headers });

        resolve({
          headers,
          rows,
        });
      },
      error: (error) => {
        log.error('parseCSV: erro ao ler', error);
        reject(new Error(`Erro ao ler CSV: ${error.message}`));
      },
    });
  });
}

/**
 * Lê arquivo XLSX
 */
export function parseXLSX(file: File): Promise<SpreadsheetData> {
  log.info(`parseXLSX: lendo arquivo ${file.name}`);
  return new Promise((resolve, reject) => {
    const reader = new FileReader();

    reader.onload = (event) => {
      try {
        const data = event.target?.result as ArrayBuffer;
        const workbook = XLSX.read(data, { type: 'array' });
        const sheetName = workbook.SheetNames[0];
        const worksheet = workbook.Sheets[sheetName];

        if (!worksheet) {
          log.warn('parseXLSX: nenhuma planilha encontrada');
          reject(new Error('Nenhuma planilha encontrada'));
          return;
        }

        const jsonData = XLSX.utils.sheet_to_json<{ [key: string]: string }>(worksheet);

        if (jsonData.length === 0) {
          log.warn('parseXLSX: planilha vazia');
          reject(new Error('A planilha está vazia'));
          return;
        }

        const headers = Object.keys(jsonData[0]);
        log.info(`parseXLSX: sucesso - planilha "${sheetName}", ${jsonData.length} linha(s), ${headers.length} coluna(s)`, { headers });

        resolve({
          headers,
          rows: jsonData,
        });
      } catch (error) {
        log.error('parseXLSX: erro ao ler', error);
        reject(new Error(`Erro ao ler XLSX: ${(error as Error).message}`));
      }
    };

    reader.onerror = () => {
      log.error('parseXLSX: FileReader falhou');
      reject(new Error('Erro ao ler arquivo'));
    };

    reader.readAsArrayBuffer(file);
  });
}

/**
 * Lê arquivo de planilha (CSV ou XLSX)
 */
export async function parseSpreadsheet(file: File): Promise<SpreadsheetData> {
  const fileName = file.name.toLowerCase();
  log.info(`parseSpreadsheet: detectando formato para ${file.name}`);

  if (fileName.endsWith('.csv')) {
    return parseCSV(file);
  } else if (fileName.endsWith('.xlsx') || fileName.endsWith('.xls')) {
    return parseXLSX(file);
  } else {
    log.error('parseSpreadsheet: formato não suportado', { fileName });
    throw new Error('Formato de arquivo não suportado. Use CSV ou XLSX.');
  }
}

/**
 * Realiza mapeamento automático entre colunas e campos PDF
 */
export function autoMapColumns(
  sheetHeaders: string[],
  pdfFieldNames: string[]
): { [key: string]: string } {
  log.info('autoMapColumns: mapeando colunas da planilha para campos PDF', { sheetHeaders, pdfFieldNames });
  const mapping: { [key: string]: string } = {};

  // Conversão simples para comparação (lowercase, remove espaços)
  const normalize = (str: string) => str.toLowerCase().trim().replace(/\s+/g, '');

  for (const pdfField of pdfFieldNames) {
    const normalizedField = normalize(pdfField);

    const matchedHeader = sheetHeaders.find(
      (header) => normalize(header) === normalizedField
    );

    if (matchedHeader) {
      mapping[pdfField] = matchedHeader;
    }
  }

  const mappedCount = Object.keys(mapping).length;
  log.info(`autoMapColumns: ${mappedCount} de ${pdfFieldNames.length} campo(s) mapeado(s) automaticamente`, mapping);
  return mapping;
}
