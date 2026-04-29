import JSZip from 'jszip';
import { PDFDocument } from 'pdf-lib';
import { fillPDFForm, FormData } from './pdfService';
import { log } from './logService';

/**
 * Gera os PDFs preenchidos e os mescla em um único documento PDF.
 * Cada PDF preenchido é adicionado como páginas ao final do documento.
 */
export async function generateMergedPdf(
  pdfBuffer: ArrayBuffer,
  dataRows: FormData[],
  onProgress?: (current: number, total: number) => void
): Promise<Blob> {
  const total = dataRows.length;
  log.info(`generateMergedPdf: iniciando geração e mesclagem de ${total} PDF(s)`);

  const mergedPdf = await PDFDocument.create();

  for (let i = 0; i < dataRows.length; i++) {
    const filledPdfBuffer = await fillPDFForm(pdfBuffer, dataRows[i]);
    const sourcePdf = await PDFDocument.load(filledPdfBuffer);
    const pageIndices = sourcePdf.getPageIndices();
    const copiedPages = await mergedPdf.copyPages(sourcePdf, pageIndices);
    copiedPages.forEach((page) => mergedPdf.addPage(page));

    if (onProgress) {
      onProgress(i + 1, dataRows.length);
    }

    const current = i + 1;
    if (current === 1 || current === total || current % 25 === 0) {
      log.debug(`generateMergedPdf: progresso ${current}/${total} (${Math.round((current / total) * 100)}%)`);
    }

    if ((i + 1) % 10 === 0) {
      await new Promise<void>((resolve) => setTimeout(resolve, 0));
    }
  }

  log.info('generateMergedPdf: mesclagem concluída, salvando PDF...');
  const pdfBytes = await mergedPdf.save();
  const blob = new Blob([new Uint8Array(pdfBytes)], { type: 'application/pdf' });
  log.info(`generateMergedPdf: PDF único pronto (${(blob.size / 1024).toFixed(1)} KB)`);
  return blob;
}

/**
 * Gera os PDFs e os insere no ZIP um a um, sem acumular tudo em memória.
 * Isso evita o erro "Array buffer allocation failed" em lotes grandes.
 */
export async function generateAndZipPDFs(
  pdfBuffer: ArrayBuffer,
  dataRows: FormData[],
  baseFileName: string,
  onProgress?: (current: number, total: number) => void
): Promise<Blob> {
  const total = dataRows.length;
  log.info(`generateAndZipPDFs: iniciando geração de ${total} PDF(s), baseFileName="${baseFileName}"`);

  const zip = new JSZip();

  for (let i = 0; i < dataRows.length; i++) {
    // Gera um PDF e adiciona direto no ZIP — não acumula o array inteiro
    const filledPdf = await fillPDFForm(pdfBuffer, dataRows[i]);
    const fileName = `${baseFileName}_${String(i + 1).padStart(4, '0')}.pdf`;
    zip.file(fileName, filledPdf);

    if (onProgress) {
      onProgress(i + 1, dataRows.length);
    }

    // Log de progresso a cada 25 documentos (ou no primeiro e no último)
    const current = i + 1;
    if (current === 1 || current === total || current % 25 === 0) {
      log.debug(`generateAndZipPDFs: progresso ${current}/${total} (${Math.round((current / total) * 100)}%)`);
    }

    // Cede o controle ao browser a cada 10 documentos,
    // permitindo que o GC libere memória antes de continuar
    if ((i + 1) % 10 === 0) {
      await new Promise<void>((resolve) => setTimeout(resolve, 0));
    }
  }

  log.info('generateAndZipPDFs: todos os PDFs gerados, compactando ZIP...');
  // Compressão leve (nível 3) para equilibrar velocidade e tamanho
  const blob = await zip.generateAsync({
    type: 'blob',
    compression: 'DEFLATE',
    compressionOptions: { level: 3 },
  });
  log.info(`generateAndZipPDFs: ZIP pronto (${(blob.size / 1024).toFixed(1)} KB)`);
  return blob;
}

/**
 * Baixa um arquivo Blob usando a abordagem padrão (navegador)
 */
export function downloadFile(blob: Blob, fileName: string): void {
  log.info(`downloadFile: iniciando download padrão - ${fileName} (${(blob.size / 1024).toFixed(1)} KB)`);
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = fileName;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
  log.info('downloadFile: download disparado (pasta padrão do navegador)');
}

/**
 * Baixa um arquivo usando File System Access API (escolher diretório)
 * Com fallback para download padrão se não suportado
 */
export async function downloadFileToDirectory(
  blob: Blob,
  fileName: string
): Promise<void> {
  if ('showDirectoryPicker' in window && (window as any).showDirectoryPicker) {
    log.info('downloadFileToDirectory: File System API disponível, abrindo seletor de pasta...');
    try {
      const dirHandle = await (window as any).showDirectoryPicker();
      const fileHandle = await dirHandle.getFileHandle(fileName, { create: true });
      const writable = await fileHandle.createWritable();
      await writable.write(blob);
      await writable.close();
      log.info(`downloadFileToDirectory: arquivo salvo com sucesso na pasta escolhida - ${fileName}`);
      return;
    } catch (error) {
      if ((error as Error).name !== 'AbortError') {
        log.warn('downloadFileToDirectory: erro ao salvar com File System API, usando download padrão', error);
      } else {
        log.info('downloadFileToDirectory: usuário cancelou a seleção de pasta, usando download padrão');
      }
    }
  } else {
    log.info('downloadFileToDirectory: File System API não suportada, usando download padrão');
  }
  downloadFile(blob, fileName);
}

/**
 * Baixa um PDF individual
 */
export function downloadPDF(pdfBuffer: ArrayBuffer, fileName: string): void {
  log.info(`downloadPDF: download de PDF individual - ${fileName}`);
  const blob = new Blob([pdfBuffer], { type: 'application/pdf' });
  downloadFile(blob, fileName);
}

