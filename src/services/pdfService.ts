import { PDFDocument, PDFField, PDFCheckBox, PDFRadioGroup, PDFTextField, PDFDropdown } from 'pdf-lib';
import { log } from './logService';

export interface PDFFieldInfo {
  name: string;
  type: string;
  value?: string | boolean;
  options?: string[];
}

export interface FormData {
  [key: string]: string | boolean;
}

/**
 * Extrai todos os campos de formulário de um PDF
 */
export async function extractPDFFields(pdfBuffer: ArrayBuffer): Promise<PDFFieldInfo[]> {
  log.info('extractPDFFields: carregando PDF e extraindo campos...');
  try {
    const pdfDoc = await PDFDocument.load(pdfBuffer);
    const form = pdfDoc.getForm();
    
    const fields: PDFFieldInfo[] = [];
    const fieldNames = form.getFields();
    
    for (const field of fieldNames) {
      const fieldName = field.getName();
      const fieldType = getFieldType(field);
      
      const fieldInfo: PDFFieldInfo = {
        name: fieldName,
        type: fieldType,
      };
      
      // Adiciona opções para dropdowns e radio buttons
      if (fieldType === 'dropdown' || fieldType === 'radio') {
        fieldInfo.options = getFieldOptions(field);
      }
      
      fields.push(fieldInfo);
    }
    
    log.info(`extractPDFFields: ${fields.length} campo(s) extraído(s)`, fields.map((f) => ({ name: f.name, type: f.type })));
    return fields;
  } catch (error) {
    log.error('extractPDFFields: falha ao extrair campos do PDF', error);
    throw new Error('Não foi possível ler o PDF. Verifique se o arquivo é válido.');
  }
}

/**
 * Retorna o tipo de um campo PDF
 */
function getFieldType(field: PDFField): string {
  if (field instanceof PDFCheckBox) {
    return 'checkbox';
  } else if (field instanceof PDFRadioGroup) {
    return 'radio';
  } else if (field instanceof PDFDropdown) {
    return 'dropdown';
  } else if (field instanceof PDFTextField) {
    return 'text';
  }
  return 'unknown';
}

/**
 * Retorna as opções de um campo (para dropdowns e radio buttons)
 */
function getFieldOptions(field: PDFField): string[] {
  if (field instanceof PDFDropdown) {
    return field.getOptions();
  } else if (field instanceof PDFRadioGroup) {
    return field.getOptions();
  }
  return [];
}

/**
 * Preenche um PDF com dados.
 * Carrega uma cópia isolada do template a cada chamada para evitar
 * contaminação entre documentos e permitir que o GC libere memória.
 */
export async function fillPDFForm(
  pdfBuffer: ArrayBuffer,
  data: FormData
): Promise<ArrayBuffer> {
  // Cria uma cópia do buffer para isolar cada documento
  const bufferCopy = pdfBuffer.slice(0);
  const pdfDoc = await PDFDocument.load(bufferCopy, {
    // Ignora objetos inválidos para maior robustez com templates reais
    ignoreEncryption: false,
  });
  const form = pdfDoc.getForm();

  for (const [fieldName, fieldValue] of Object.entries(data)) {
    try {
      const field = form.getField(fieldName);

      if (field instanceof PDFCheckBox) {
        if (fieldValue === true || fieldValue === 'on' || fieldValue === 'true') {
          field.check();
        } else {
          field.uncheck();
        }
      } else if (field instanceof PDFRadioGroup) {
        if (fieldValue !== null && fieldValue !== undefined && fieldValue !== '') {
          try {
            field.select(String(fieldValue));
          } catch {
            log.warn(`Opção '${fieldValue}' não encontrada no campo radio '${fieldName}'`);
          }
        }
      } else if (field instanceof PDFDropdown) {
        if (fieldValue !== null && fieldValue !== undefined && fieldValue !== '') {
          try {
            field.select(String(fieldValue));
          } catch {
            log.warn(`Opção '${fieldValue}' não encontrada no dropdown '${fieldName}'`);
          }
        }
      } else if (field instanceof PDFTextField) {
        field.setText(String(fieldValue || ''));
      }
    } catch (error) {
      log.warn(`Erro ao preencher campo '${fieldName}'`, error);
    }
  }

  form.flatten();
  const pdfBytes = await pdfDoc.save();
  // Retorna somente os bytes — o PDFDocument é descartado pelo GC
  return pdfBytes.buffer as ArrayBuffer;
}

/**
 * Validação de dados contra os campos do PDF
 */
export function validateDataAgainstFields(
  data: FormData,
  fields: PDFFieldInfo[]
): string[] {
  const errors: string[] = [];
  const fieldMap = new Map(fields.map(f => [f.name, f]));
  
  for (const [fieldName, fieldValue] of Object.entries(data)) {
    const field = fieldMap.get(fieldName);
    
    if (!field) {
      errors.push(`Campo '${fieldName}' não encontrado no PDF`);
      continue;
    }
    
    if ((field.type === 'dropdown' || field.type === 'radio') && field.options) {
      const stringValue = String(fieldValue || '');
      if (stringValue && !field.options.includes(stringValue)) {
        errors.push(
          `Valor '${stringValue}' não é uma opção válida para o campo '${fieldName}'. Opções: ${field.options.join(', ')}`
        );
      }
    }
  }
  
  return errors;
}
