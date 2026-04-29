import React, { useState, useEffect } from 'react';
import { SettingsIcon, FolderIcon, InfoIcon } from './Icons';
import { log } from '../services/logService';

interface DownloadConfigProps {
  isOpen: boolean;
  onConfirm: (config: DownloadConfig) => void;
  onCancel: () => void;
}

export type OutputFormat = 'zip' | 'pdf';

export interface DownloadConfig {
  fileName: string;
  useFileSystem: boolean;
  outputFormat: OutputFormat;
}

export const DownloadConfigModal: React.FC<DownloadConfigProps> = ({
  isOpen,
  onConfirm,
  onCancel,
}) => {
  const [fileName, setFileName] = useState('documentos_preenchidos');
  const [useFileSystem, setUseFileSystem] = useState(false);
  const [outputFormat, setOutputFormat] = useState<OutputFormat>('zip');
  const [isSupported, setIsSupported] = useState(
    typeof window !== 'undefined' && 'showDirectoryPicker' in window
  );

  useEffect(() => {
    if (isOpen) {
      log.info('DownloadConfigModal: modal aberto', { isSupported });
    }
  }, [isOpen, isSupported]);

  if (!isOpen) return null;

  const handleConfirm = () => {
    if (!fileName.trim()) {
      log.warn('DownloadConfigModal: confirmação bloqueada - nome do arquivo vazio');
      alert('Por favor, insira um nome para o arquivo');
      return;
    }

    const config = {
      fileName: fileName.trim(),
      useFileSystem: useFileSystem && isSupported,
      outputFormat,
    };
    log.info('DownloadConfigModal: usuário confirmou', config);
    onConfirm(config);
  };

  return (
    <div className="modal-overlay">
      <div className="modal">
        <div className="modal-header"><SettingsIcon size={20} color="#E34234" style={{ display: 'inline-block', marginRight: '8px' }} /> Configurar Download</div>

        <div className="modal-body">
          <div className="form-group">
            <label>Formato de saída:</label>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '10px', marginTop: '8px' }}>
              <label style={{ display: 'flex', alignItems: 'center', cursor: 'pointer' }}>
                <input
                  type="radio"
                  name="outputFormat"
                  checked={outputFormat === 'zip'}
                  onChange={() => setOutputFormat('zip')}
                  style={{ marginRight: '10px', width: 'auto' }}
                />
                <span>Arquivo ZIP</span>
                <small style={{ color: '#999', marginLeft: '8px' }}>(vários PDFs separados)</small>
              </label>
              <label style={{ display: 'flex', alignItems: 'center', cursor: 'pointer' }}>
                <input
                  type="radio"
                  name="outputFormat"
                  checked={outputFormat === 'pdf'}
                  onChange={() => setOutputFormat('pdf')}
                  style={{ marginRight: '10px', width: 'auto' }}
                />
                <span>Um único PDF</span>
                <small style={{ color: '#999', marginLeft: '8px' }}>(todos concatenados em um arquivo)</small>
              </label>
            </div>
          </div>

          <div className="form-group" style={{ marginTop: '20px' }}>
            <label htmlFor="file-name">Nome do arquivo:</label>
            <input
              id="file-name"
              type="text"
              value={fileName}
              onChange={(e) => setFileName(e.target.value)}
              placeholder="Ex: documentos_preenchidos"
              onKeyPress={(e) => e.key === 'Enter' && handleConfirm()}
            />
            <small style={{ color: '#999', marginTop: '5px', display: 'block' }}>
              A extensão .{outputFormat === 'zip' ? 'zip' : 'pdf'} será adicionada automaticamente
            </small>
          </div>

          {isSupported && (
            <div className="form-group" style={{ marginTop: '20px' }}>
              <label style={{ display: 'flex', alignItems: 'center', cursor: 'pointer' }}>
                <input
                  type="checkbox"
                  checked={useFileSystem}
                  onChange={(e) => setUseFileSystem(e.target.checked)}
                  style={{ marginRight: '10px', width: 'auto' }}
                />
                <FolderIcon size={18} color="#E34234" style={{ marginRight: '8px' }} />
                <span>Escolher pasta de destino no meu PC</span>
              </label>
              <small style={{ color: '#999', marginTop: '5px', display: 'block' }}>
                Você poderá selecionar a pasta onde o arquivo será salvo
              </small>
            </div>
          )}

          {!isSupported && (
            <div className="file-info" style={{ marginTop: '20px' }}>
              <InfoIcon size={18} color="#1976d2" style={{ display: 'inline-block', marginRight: '8px' }} />
              Seu navegador não suporta seleção de diretório. Use a opção padrão
              de download.
            </div>
          )}
        </div>

        <div className="modal-footer">
          <button
            className="button button-secondary"
            onClick={() => {
              log.info('DownloadConfigModal: usuário clicou em Cancelar');
              onCancel();
            }}
          >
            Cancelar
          </button>
          <button className="button button-success" onClick={handleConfirm}>
            Continuar
          </button>
        </div>
      </div>
    </div>
  );
};
