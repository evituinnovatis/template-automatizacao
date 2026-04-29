import React from 'react';
import { PDFFieldInfo, validateDataAgainstFields } from '../services/pdfService';
import { SpreadsheetData } from '../services/spreadsheetService';

interface PreviewStepProps {
  pdfFields: PDFFieldInfo[];
  spreadsheetData: SpreadsheetData;
  mapping: { [key: string]: string };
}

export const PreviewStep: React.FC<PreviewStepProps> = ({
  pdfFields,
  spreadsheetData,
  mapping,
}) => {
  const currentRow = spreadsheetData.rows[0];

  // Constrói os dados que serão usados para preencher o PDF
  const filledData: { [key: string]: string } = {};
  for (const field of pdfFields) {
    const sheetColumn = mapping[field.name];
    if (sheetColumn && currentRow[sheetColumn] !== undefined) {
      filledData[field.name] = currentRow[sheetColumn];
    }
  }

  // Valida os dados
  const validationErrors = validateDataAgainstFields(filledData, pdfFields);

  return (
    <div className="step">
      <div className="step-header">
        <div className="step-number">3</div>
        <h2>Visualizar Preenchimento</h2>
      </div>

      <p style={{ color: '#666', marginBottom: '20px' }}>
        Exemplo de como os dados serão preenchidos no template (primeira linha).
      </p>

      {validationErrors.length > 0 && (
        <div className="validation-list">
          <strong style={{ color: '#f57f17' }}>⚠️ Avisos de validação:</strong>
          {validationErrors.map((error, index) => (
            <div key={index} className="validation-item">
              {error}
            </div>
          ))}
        </div>
      )}

      <div className="preview">
        <div className="preview-title">Dados que serão preenchidos:</div>
        {Object.entries(filledData).map(([fieldName, value]) => (
          <div key={fieldName} className="preview-item">
            <div className="preview-label">{fieldName}:</div>
            <div className="preview-value">{value || '(vazio)'}</div>
          </div>
        ))}
      </div>

      <div style={{ marginTop: '20px', color: '#666', fontSize: '13px' }}>
        <strong>Total de linhas:</strong> {spreadsheetData.rows.length} registros para
        gerar
      </div>
    </div>
  );
};
