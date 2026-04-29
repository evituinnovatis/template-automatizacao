import React from 'react';
import { SpreadsheetData, parseSpreadsheet } from '../services/spreadsheetService';
import { SpreadsheetIcon } from './Icons';

interface SpreadsheetUploadStepProps {
  onSpreadsheetLoaded: (data: SpreadsheetData) => void;
  fileName?: string;
  error?: string;
}

export const SpreadsheetUploadStep: React.FC<SpreadsheetUploadStepProps> = ({
  onSpreadsheetLoaded,
  fileName,
  error,
}) => {
  const handleFileUpload = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    try {
      const data = await parseSpreadsheet(file);
      onSpreadsheetLoaded(data);
    } catch (err) {
      console.error('Erro ao processar planilha:', err);
    }
  };

  return (
    <div className="step">
      <div className="step-header">
        <div className="step-number">2</div>
        <h2>Upload da Planilha</h2>
      </div>

      <p style={{ color: '#666', marginBottom: '20px' }}>
        Selecione uma planilha contendo os dados (CSV ou XLSX). Cada linha será um PDF
        gerado.
      </p>

      <label htmlFor="spreadsheet-upload" className="file-upload">
        <div className="upload-icon"><SpreadsheetIcon size={40} color="#E34234" /></div>
        <div className="upload-text">Clique ou arraste um arquivo CSV/XLSX aqui</div>
        <div className="upload-subtext">Suporta CSV e Excel (.xlsx, .xls)</div>
        <input
          id="spreadsheet-upload"
          type="file"
          accept=".csv,.xlsx,.xls"
          onChange={handleFileUpload}
        />
      </label>

      {error && <div className="error">❌ {error}</div>}

      {fileName && (
        <div className="file-info">
          ✓ Arquivo carregado: <strong>{fileName}</strong>
        </div>
      )}
    </div>
  );
};
