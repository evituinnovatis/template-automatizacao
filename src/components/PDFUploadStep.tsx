import React from 'react';
import { PDFFieldInfo, extractPDFFields } from '../services/pdfService';
import { PDFIcon } from './Icons';

interface PDFUploadStepProps {
  onFieldsExtracted: (fields: PDFFieldInfo[]) => void;
  fileName?: string;
  error?: string;
}

export const PDFUploadStep: React.FC<PDFUploadStepProps> = ({
  onFieldsExtracted,
  fileName,
  error,
}) => {
  const handleFileUpload = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    try {
      const arrayBuffer = await file.arrayBuffer();
      const fields = await extractPDFFields(arrayBuffer);

      if (fields.length === 0) {
        throw new Error('Nenhum campo de formulário encontrado no PDF');
      }

      onFieldsExtracted(fields);
    } catch (err) {
      console.error('Erro ao processar PDF:', err);
    }
  };

  return (
    <div className="step">
      <div className="step-header">
        <div className="step-number">1</div>
        <h2>Upload do PDF Template</h2>
      </div>

      <p style={{ color: '#666', marginBottom: '20px' }}>
        Selecione um PDF com campos de formulário (AcroForm). O sistema identificará
        automaticamente todos os campos disponíveis.
      </p>

      <label htmlFor="pdf-upload" className="file-upload">
        <div className="upload-icon"><PDFIcon size={40} color="#E34234" /></div>
        <div className="upload-text">Clique ou arraste um arquivo PDF aqui</div>
        <div className="upload-subtext">Arquivo deve conter campos de formulário</div>
        <input
          id="pdf-upload"
          type="file"
          accept=".pdf"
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
