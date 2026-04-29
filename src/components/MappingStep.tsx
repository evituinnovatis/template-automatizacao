import React, { useState } from 'react';
import { PDFFieldInfo, FormData } from '../services/pdfService';
import { SpreadsheetData } from '../services/spreadsheetService';

interface MappingStep {
  pdfFields: PDFFieldInfo[];
  spreadsheetHeaders: string[];
  initialMapping: { [key: string]: string };
  onMappingChange: (mapping: { [key: string]: string }) => void;
}

export const MappingStep: React.FC<MappingStep> = ({
  pdfFields,
  spreadsheetHeaders,
  initialMapping,
  onMappingChange,
}) => {
  const [mapping, setMapping] = useState<{ [key: string]: string }>(initialMapping);

  const handleMappingChange = (pdfFieldName: string, sheetColumn: string) => {
    const newMapping = { ...mapping, [pdfFieldName]: sheetColumn };
    setMapping(newMapping);
    onMappingChange(newMapping);
  };

  return (
    <div className="step">
      <div className="step-header">
        <div className="step-number">2</div>
        <h2>Mapear Colunas para Campos</h2>
      </div>

      <p style={{ color: '#666', marginBottom: '20px' }}>
        Configure qual coluna da planilha será usada para preencher cada campo do PDF.
      </p>

      <div className="mapping-grid">
        {pdfFields.map((field) => (
          <div key={field.name} className="mapping-row">
            <div>
              <div className="field-name">{field.name}</div>
              <div style={{ fontSize: '12px', color: '#999' }}>({field.type})</div>
            </div>
            <div className="mapping-arrow">→</div>
            <select
              value={mapping[field.name] || ''}
              onChange={(e) => handleMappingChange(field.name, e.target.value)}
              style={{ width: '100%' }}
            >
              <option value="">-- Selecione --</option>
              {spreadsheetHeaders.map((header) => (
                <option key={header} value={header}>
                  {header}
                </option>
              ))}
            </select>
          </div>
        ))}
      </div>

      <div style={{ marginTop: '20px', color: '#666', fontSize: '13px' }}>
        <strong>Dica:</strong> O mapeamento automático tentou associar os campos com nomes
        semelhantes.
      </div>
    </div>
  );
};
