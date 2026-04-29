import React, { useState, useEffect, useRef } from 'react';
import { PDFUploadStep } from './components/PDFUploadStep';
import { SpreadsheetUploadStep } from './components/SpreadsheetUploadStep';
import { MappingStep } from './components/MappingStep';
import { PreviewStep } from './components/PreviewStep';
import { DownloadConfigModal, DownloadConfig } from './components/DownloadConfigModal';
import { PDFFieldInfo, FormData, extractPDFFields } from './services/pdfService';
import { SpreadsheetData, autoMapColumns, parseSpreadsheet } from './services/spreadsheetService';
import { generateAndZipPDFs, generateMergedPdf, downloadFile, downloadFileToDirectory } from './services/downloadService';
import { log } from './services/logService';
import { PDFIcon, SpreadsheetIcon, DownloadIcon, CheckIcon, InfoIcon } from './components/Icons';

type Step = 'upload' | 'mapping' | 'preview' | 'generation';

interface AppState {
  currentStep: Step;
  pdfBuffer?: ArrayBuffer;
  pdfFileName?: string;
  pdfFields: PDFFieldInfo[];
  spreadsheetData?: SpreadsheetData;
  spreadsheetFileName?: string;
  mapping: { [key: string]: string };
  pdfUploadError?: string;
  spreadsheetUploadError?: string;
  isGenerating: boolean;
  generationProgress: { current: number; total: number };
  showDownloadConfig: boolean;
  successMessage?: {
    count: number;
    fileName: string;
    format: string;
    sizeKB: string;
  };
}

const App: React.FC = () => {
  const [state, setState] = useState<AppState>({
    currentStep: 'upload',
    pdfFields: [],
    mapping: {},
    isGenerating: false,
    generationProgress: { current: 0, total: 0 },
    showDownloadConfig: false,
  });

  const handlePDFUpload = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) {
      log.debug('handlePDFUpload: nenhum arquivo selecionado');
      return;
    }

    log.info(`Upload de PDF iniciado: ${file.name} (${(file.size / 1024).toFixed(1)} KB)`);
    try {
      setState((prev) => ({ ...prev, pdfUploadError: undefined }));
      const arrayBuffer = await file.arrayBuffer();
      log.debug('PDF carregado em ArrayBuffer, extraindo campos...');
      const fields = await extractPDFFields(arrayBuffer);

      if (fields.length === 0) {
        throw new Error('Nenhum campo de formulário encontrado no PDF');
      }

      log.info(`PDF processado com sucesso: ${fields.length} campo(s) encontrado(s)`, fields.map((f) => ({ name: f.name, type: f.type })));
      const nextState: Partial<AppState> = {
        pdfBuffer: arrayBuffer,
        pdfFileName: file.name,
        pdfFields: fields,
      };
      if (state.spreadsheetData) {
        const autoMapping = autoMapColumns(state.spreadsheetData.headers, fields.map((f) => f.name));
        nextState.mapping = autoMapping;
      }
      setState((prev) => ({ ...prev, ...nextState }));
    } catch (err) {
      log.error('Erro no upload do PDF', err);
      setState((prev) => ({
        ...prev,
        pdfUploadError: (err as Error).message,
      }));
    }
  };

  const handleSpreadsheetUpload = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) {
      log.debug('handleSpreadsheetUpload: nenhum arquivo selecionado');
      return;
    }

    log.info(`Upload de planilha iniciado: ${file.name} (${(file.size / 1024).toFixed(1)} KB)`);
    try {
      setState((prev) => ({ ...prev, spreadsheetUploadError: undefined }));
      const data = await parseSpreadsheet(file);

      log.info(`Planilha carregada: ${data.rows.length} linha(s), colunas: ${data.headers.join(', ')}`);

      const nextState: Partial<AppState> = {
        spreadsheetData: data,
        spreadsheetFileName: file.name,
      };
      if (state.pdfFields.length > 0) {
        const autoMapping = autoMapColumns(data.headers, state.pdfFields.map((f) => f.name));
        const mappedCount = Object.values(autoMapping).filter(Boolean).length;
        log.info(`Mapeamento automático: ${mappedCount} de ${state.pdfFields.length} campo(s) mapeado(s)`, autoMapping);
        nextState.mapping = autoMapping;
      }
      setState((prev) => ({ ...prev, ...nextState }));
    } catch (err) {
      log.error('Erro no upload da planilha', err);
      setState((prev) => ({
        ...prev,
        spreadsheetUploadError: (err as Error).message,
      }));
    }
  };

  const handleMappingChange = (newMapping: { [key: string]: string }) => {
    const mappedCount = Object.values(newMapping).filter(Boolean).length;
    log.debug('Mapeamento alterado pelo usuário', { totalCampos: Object.keys(newMapping).length, mapeados: mappedCount, mapping: newMapping });
    setState((prev) => ({
      ...prev,
      mapping: newMapping,
    }));
  };

  const handleGoToPreview = () => {
    log.info('Navegação para Preview');
    setState((prev) => ({
      ...prev,
      currentStep: 'preview',
    }));
  };

  const handleDownloadConfig = (config: DownloadConfig) => {
    log.info('Config de download confirmada', { fileName: config.fileName, useFileSystem: config.useFileSystem, outputFormat: config.outputFormat });
    setState((prev) => ({
      ...prev,
      showDownloadConfig: false,
    }));

    // Inicia a geração com a configuração
    handleGeneratePDFs(config);
  };

  const handleCancelDownloadConfig = () => {
    log.info('Modal de config de download cancelado');
    setState((prev) => ({
      ...prev,
      showDownloadConfig: false,
    }));
  };

  const handleGeneratePDFs = async (config?: DownloadConfig) => {
    if (!state.pdfBuffer || !state.spreadsheetData) {
      log.warn('handleGeneratePDFs chamado sem pdfBuffer ou spreadsheetData', { hasPdf: !!state.pdfBuffer, hasSheet: !!state.spreadsheetData });
      return;
    }

    // Se não tem config, solicita ao usuário
    if (!config) {
      log.info('Abrindo modal de configuração de download (usuário clicou em Gerar PDFs)');
      setState((prev) => ({
        ...prev,
        showDownloadConfig: true,
      }));
      return;
    }

    log.info('Iniciando geração em lote', { totalLinhas: state.spreadsheetData.rows.length, fileName: config.fileName, useFileSystem: config.useFileSystem, outputFormat: config.outputFormat });
    try {
      setState((prev) => ({
        ...prev,
        isGenerating: true,
        currentStep: 'generation',
      }));

      // Mapeia os dados da planilha para o formato esperado pelo fillPDFForm
      const dataRows: FormData[] = state.spreadsheetData.rows.map((row) => {
        const mappedData: FormData = {};
        for (const [fieldName, columnName] of Object.entries(state.mapping)) {
          if (columnName && row[columnName] !== undefined) {
            mappedData[fieldName] = row[columnName];
          }
        }
        return mappedData;
      });
      log.debug('dataRows preparadas para preenchimento', { total: dataRows.length, exemploPrimeiraLinha: dataRows[0] });

      const onProgress = (current: number, total: number) => {
        setState((prev) => ({
          ...prev,
          generationProgress: { current, total },
        }));
      };

      let outputBlob: Blob;
      const extension = config.outputFormat === 'zip' ? 'zip' : 'pdf';

      if (config.outputFormat === 'zip') {
        outputBlob = await generateAndZipPDFs(
          state.pdfBuffer,
          dataRows,
          'documento',
          onProgress
        );
      } else {
        outputBlob = await generateMergedPdf(
          state.pdfBuffer,
          dataRows,
          onProgress
        );
      }

      const finalFileName = `${config.fileName}.${extension}`;
      log.info('Arquivo gerado, iniciando download', { finalFileName, formato: extension, tamanhoKB: (outputBlob.size / 1024).toFixed(1) });

      if (config.useFileSystem) {
        await downloadFileToDirectory(outputBlob, finalFileName);
      } else {
        downloadFile(outputBlob, finalFileName);
      }

      const sizeKB = (outputBlob.size / 1024).toFixed(1);
      setState((prev) => ({
        ...prev,
        isGenerating: false,
        successMessage: {
          count: dataRows.length,
          fileName: finalFileName,
          format: extension === 'zip' ? 'ZIP' : 'PDF único',
          sizeKB,
        },
      }));

      log.info(`Sucesso: ${dataRows.length} PDFs gerados e download iniciado`);
    } catch (err) {
      log.error('Erro ao gerar PDFs', err);
      setState((prev) => ({
        ...prev,
        isGenerating: false,
      }));
      alert(`Erro ao gerar PDFs: ${(err as Error).message}`);
    }
  };

  const successTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    if (state.successMessage) {
      successTimeoutRef.current = setTimeout(() => {
        window.location.reload();
      }, 3000);
    }
    return () => {
      if (successTimeoutRef.current) {
        clearTimeout(successTimeoutRef.current);
      }
    };
  }, [state.successMessage]);

  const handleReset = () => {
    log.info('Reset solicitado: recarregando página');
    window.location.reload();
  };

  const canProceedToMapping =
    state.pdfBuffer &&
    state.spreadsheetData &&
    state.mapping &&
    Object.keys(state.mapping).length > 0;

  return (
    <div className="container">
      <DownloadConfigModal
        isOpen={state.showDownloadConfig}
        onConfirm={handleDownloadConfig}
        onCancel={handleCancelDownloadConfig}
      />

      {state.successMessage && (
        <div className="success-toast">
          <div className="success-toast-icon">✓</div>
          <div className="success-toast-content">
            <strong>Salvo com sucesso!</strong>
            <div className="success-toast-details">
              <span>{state.successMessage.count} PDF{state.successMessage.count !== 1 ? 's' : ''} gerado{state.successMessage.count !== 1 ? 's' : ''}</span>
              <span>Arquivo: {state.successMessage.fileName}</span>
              <span>Formato: {state.successMessage.format}</span>
              <span>Tamanho: {state.successMessage.sizeKB} KB</span>
            </div>
            <small className="success-toast-hint">Esta mensagem desaparecerá em 3 segundos</small>
          </div>
        </div>
      )}

      <div className="card">
        <div className="header">
          <h1>📋 Automatizador de Preenchimento de PDFs</h1>
          <p>
            Preencha múltiplos formulários PDF usando dados de uma planilha
          </p>
        </div>

        <div className="step-container">
          {/* Etapa de Upload: Template (esquerda) e Planilha (direita) lado a lado */}
          {state.currentStep === 'upload' && (
            <>
              <div className="upload-grid">
                <div
                  onClick={() => {
                    const input = document.getElementById('pdf-upload') as HTMLInputElement;
                    input?.click();
                  }}
                  className={`file-upload file-upload-cell ${state.pdfFileName ? 'file-upload-filled' : ''}`}
                  style={{ cursor: 'pointer' }}
                >
                  <input
                    id="pdf-upload"
                    type="file"
                    accept=".pdf"
                    onChange={handlePDFUpload}
                    style={{ display: 'none' }}
                  />
                  {state.pdfFileName ? (
                    <>
                      <div className="upload-icon"><CheckIcon size={48} color="#4caf50" /></div>
                      <div className="upload-text">Template carregado</div>
                      <div className="upload-subtext">{state.pdfFileName}</div>
                      <div className="upload-subtext">{state.pdfFields.length} campo(s) encontrado(s)</div>
                    </>
                  ) : (
                    <>
                      <div className="upload-icon"><PDFIcon size={40} color="#E34234" /></div>
                      <div className="upload-text">Template PDF</div>
                      <div className="upload-subtext">Clique para selecionar</div>
                      <div className="upload-subtext">Arquivo com campos de formulário</div>
                    </>
                  )}
                </div>

                <div
                  onClick={() => {
                    const input = document.getElementById('spreadsheet-upload') as HTMLInputElement;
                    input?.click();
                  }}
                  className={`file-upload file-upload-cell ${state.spreadsheetFileName ? 'file-upload-filled' : ''}`}
                  style={{ cursor: 'pointer' }}
                >
                  <input
                    id="spreadsheet-upload"
                    type="file"
                    accept=".csv,.xlsx,.xls"
                    onChange={handleSpreadsheetUpload}
                    style={{ display: 'none' }}
                  />
                  {state.spreadsheetFileName ? (
                    <>
                      <div className="upload-icon"><CheckIcon size={48} color="#4caf50" /></div>
                      <div className="upload-text">Planilha carregada</div>
                      <div className="upload-subtext">{state.spreadsheetFileName}</div>
                      <div className="upload-subtext">{state.spreadsheetData?.rows.length ?? 0} linha(s)</div>
                    </>
                  ) : (
                    <>
                      <div className="upload-icon"><SpreadsheetIcon size={40} color="#E34234" /></div>
                      <div className="upload-text">Planilha CSV/XLSX</div>
                      <div className="upload-subtext">Clique para selecionar</div>
                      <div className="upload-subtext">Suporta .csv, .xlsx, .xls</div>
                    </>
                  )}
                </div>
              </div>

              {state.pdfUploadError && (
                <div className="error"><span style={{marginRight: '8px'}}>✕</span> {state.pdfUploadError}</div>
              )}
              {state.spreadsheetUploadError && (
                <div className="error"><span style={{marginRight: '8px'}}>✕</span> {state.spreadsheetUploadError}</div>
              )}

              {state.pdfFileName && state.pdfFields.length > 0 && (
                <div className="fields-list" style={{ marginTop: '20px' }}>
                  <strong>Campos do formulário:</strong>
                  {state.pdfFields.map((field) => (
                    <div key={field.name} className="field-item">
                      <div>
                        <div className="field-name">{field.name}</div>
                      </div>
                      <span className="field-type">{field.type}</span>
                    </div>
                  ))}
                </div>
              )}
            </>
          )}

          {/* Etapa 3: Mapeamento */}
          {state.currentStep === 'mapping' && state.spreadsheetData && (
            <>
              <MappingStep
                pdfFields={state.pdfFields}
                spreadsheetHeaders={state.spreadsheetData.headers}
                initialMapping={state.mapping}
                onMappingChange={handleMappingChange}
              />
            </>
          )}

          {/* Etapa 4: Preview */}
          {state.currentStep === 'preview' && state.spreadsheetData && (
            <>
              <PreviewStep
                pdfFields={state.pdfFields}
                spreadsheetData={state.spreadsheetData}
                mapping={state.mapping}
              />
            </>
          )}

          {/* Etapa 5: Geração */}
          {state.currentStep === 'generation' && (
            <div className="step">
              <div className="step-header">
                <div className="step-number">4</div>
                <h2>Gerando PDFs...</h2>
              </div>

              <div style={{ textAlign: 'center', marginTop: '30px' }}>
                <div className="spinner"></div>
                <p style={{ marginTop: '20px', color: '#666' }}>
                  Gerando PDFs... {state.generationProgress.current} /{' '}
                  {state.generationProgress.total}
                </p>

                {state.generationProgress.total > 0 && (
                  <div className="progress">
                    <div className="progress-bar">
                      <div
                        className="progress-fill"
                        style={{
                          width: `${
                            (state.generationProgress.current /
                              state.generationProgress.total) *
                            100
                          }%`,
                        }}
                      >
                        {Math.round(
                          (state.generationProgress.current /
                            state.generationProgress.total) *
                            100
                        )}
                        %
                      </div>
                    </div>
                  </div>
                )}
              </div>
            </div>
          )}
        </div>

        {/* Botões de navegação */}
        <div
          style={{
            marginTop: '40px',
            display: 'flex',
            gap: '10px',
            justifyContent: 'flex-end',
          }}
        >
          {(state.currentStep === 'mapping' || state.currentStep === 'preview') && (
            <button
              className="button button-secondary"
              onClick={() => {
                if (state.currentStep === 'mapping') {
                  log.info('Voltar: mapping → upload');
                  setState((prev) => ({ ...prev, currentStep: 'upload' }));
                } else if (state.currentStep === 'preview') {
                  log.info('Voltar: preview → mapping');
                  setState((prev) => ({ ...prev, currentStep: 'mapping' }));
                }
              }}
            >
              ← Voltar
            </button>
          )}

          {state.currentStep === 'mapping' && (
            <button className="button" onClick={handleGoToPreview}>
              Próximo: Preview →
            </button>
          )}

          {state.currentStep === 'preview' && (
            <button
              className="button button-success"
              onClick={() => handleGeneratePDFs()}
              disabled={state.isGenerating}
            >
              {state.isGenerating ? 'Gerando...' : 'Gerar PDFs ✓'}
            </button>
          )}

          {state.currentStep === 'upload' && state.pdfFileName && state.spreadsheetFileName && (
            <button
              className="button"
              onClick={() => setState((prev) => ({ ...prev, currentStep: 'mapping' }))}
            >
              Próximo: Mapeamento →
            </button>
          )}

          {state.currentStep === 'upload' && (
            <button className="button button-secondary" onClick={handleReset}>
              Limpar
            </button>
          )}
        </div>
      </div>
    </div>
  );
};

export default App;
