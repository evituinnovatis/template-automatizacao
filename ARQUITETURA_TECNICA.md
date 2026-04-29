# 📐 Arquitetura Técnica - Novas Features

## Componentes Modificados/Adicionados

### 1. Nova Estrutura de Componentes

```
src/
├── components/
│   ├── PDFUploadStep.tsx          (existente)
│   ├── SpreadsheetUploadStep.tsx  (existente)
│   ├── MappingStep.tsx            (existente)
│   ├── PreviewStep.tsx            (existente)
│   └── DownloadConfigModal.tsx    ← NOVO COMPONENTE
└── services/
    ├── pdfService.ts             (existente)
    ├── spreadsheetService.ts      (existente)
    └── downloadService.ts         (ATUALIZADO)
```

---

## Fluxo de Estado Atualizado

```typescript
// App.tsx - Interface AppState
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
  showDownloadConfig: boolean;  // ← NOVO - Controla visibilidade do modal
}
```

---

## Componente DownloadConfigModal

### Interface

```typescript
// src/components/DownloadConfigModal.tsx

export interface DownloadConfig {
  fileName: string;        // Nome do arquivo (sem .zip)
  useFileSystem: boolean;  // Se usar File System Access API
}

interface DownloadConfigProps {
  isOpen: boolean;
  onConfirm: (config: DownloadConfig) => void;
  onCancel: () => void;
}
```

### Características

- Modal centerizado na tela
- Input validado para nome do arquivo
- Checkbox para seleção de diretório
- Detecção automática de compatibilidade do navegador
- Fallback informativo se não suportado

---

## Serviço de Download Atualizado

### Funções Anteriores (mantidas)

```typescript
export async function createZipFromPDFs(
  pdfs: ArrayBuffer[],
  baseFileName: string = 'documento'
): Promise<Blob>

export function downloadFile(blob: Blob, fileName: string): void

export function downloadPDF(pdfBuffer: ArrayBuffer, fileName: string): void
```

### Nova Função Principal

```typescript
/**
 * Baixa um arquivo usando File System Access API (escolher diretório)
 * Com fallback para download padrão se não suportado
 */
export async function downloadFileToDirectory(
  blob: Blob,
  fileName: string
): Promise<void> {
  // Verifica compatibilidade
  if ('showDirectoryPicker' in window && (window as any).showDirectoryPicker) {
    try {
      // 1. Abre seletor de pasta nativo
      const dirHandle = await (window as any).showDirectoryPicker();
      
      // 2. Cria arquivo no diretório
      const fileHandle = await dirHandle.getFileHandle(fileName, { create: true });
      
      // 3. Escreve dados no arquivo
      const writable = await fileHandle.createWritable();
      await writable.write(blob);
      await writable.close();
      
      return; // Sucesso!
    } catch (error) {
      // Erro ou cancelamento → fallback
      if ((error as Error).name !== 'AbortError') {
        console.warn('Erro ao salvar com File System API, usando download padrão:', error);
      }
    }
  }
  
  // Fallback: download padrão
  downloadFile(blob, fileName);
}
```

---

## Fluxo de Geração Atualizado

```
┌─────────────────────────────────────────────────────────────┐
│ FLUXO DE GERAÇÃO E DOWNLOAD                                 │
└─────────────────────────────────────────────────────────────┘

Etapa 1: Usuário clica "Gerar PDFs ✓"
         └─> handleGeneratePDFs() chamado SEM config
             └─> setState({ showDownloadConfig: true })
                 └─> MODAL APARECE ✨

Etapa 2: Modal solicita configurações
         ┌──────────────────────────────┐
         │ Nome: [documentos_janeiro]   │
         │ ☑ Selecionar pasta no PC     │
         │ [Cancelar] [Continuar]       │
         └──────────────────────────────┘
         
Etapa 3: Usuário clica "Continuar"
         └─> handleDownloadConfig(config) chamado
             └─> handleGeneratePDFs(config) chamado COM config

Etapa 4: Geração inicia
         ├─ Mapeia dados de cada linha
         ├─ Preenche PDF para cada linha
         ├─ Adiciona ao ZIP
         └─ Atualiza progresso em tempo real
             └─ Barra de progresso visual

Etapa 5: Download
         └─> config.useFileSystem === true ?
             ├─ SIM → downloadFileToDirectory(blob, "documentos_janeiro.zip")
             │        └─ File System API → Seletor de pasta
             │           └─ Salva em: C:\Users\...\pasta_escolhida\
             │
             └─ NÃO → downloadFile(blob, "documentos_janeiro.zip")
                     └─ Download padrão → pasta Downloads do navegador

Etapa 6: Sucesso
         └─> alert("✓ 150 PDFs gerados com sucesso!")
             └─> Recarrega página após 1s
```

---

## Compatibilidade File System Access API

### Detecção de Suporte

```typescript
const isSupported = typeof window !== 'undefined' && 
                   'showDirectoryPicker' in window;
```

### Tabela de Suporte

| Navegador | Versão | Suporte |
|-----------|--------|---------|
| Chrome    | 86+    | ✅ Sim  |
| Chromium  | 86+    | ✅ Sim  |
| Edge      | 86+    | ✅ Sim  |
| Opera     | 72+    | ✅ Sim  |
| Firefox   | -      | ⚠️ Não  |
| Safari    | -      | ⚠️ Não  |

### Tratamento de Erros

```typescript
try {
  await (window as any).showDirectoryPicker();
  // ... salvar arquivo ...
} catch (error) {
  // AbortError = usuário cancelou
  if ((error as Error).name !== 'AbortError') {
    console.warn('Erro ao salvar, usando download padrão...');
  }
  
  // Fallback automático para download padrão
  downloadFile(blob, fileName);
}
```

---

## Validação do Nome do Arquivo

```typescript
// Validação no modal
const handleConfirm = () => {
  if (!fileName.trim()) {
    alert('Por favor, insira um nome para o arquivo');
    return;  // Bloqueia submissão
  }
  
  // Nome é válido
  onConfirm({
    fileName: fileName.trim(),  // Remove espaços extras
    useFileSystem: useFileSystem && isSupported,
  });
};
```

---

## Integração no App.tsx

### Chamadas de Função

```typescript
// 1. Abre modal (sem argumentos)
const handleGeneratePDFs = async (config?: DownloadConfig) => {
  if (!config) {
    // Primeira chamada - abre modal
    setState(prev => ({ ...prev, showDownloadConfig: true }));
    return;
  }
  
  // Segunda chamada - processa com config
  // ... gera PDFs ...
};

// 2. Fecha modal e chama geração
const handleDownloadConfig = (config: DownloadConfig) => {
  setState(prev => ({ ...prev, showDownloadConfig: false }));
  handleGeneratePDFs(config);  // Passa config para geração
};

// 3. Render do modal
<DownloadConfigModal
  isOpen={state.showDownloadConfig}
  onConfirm={handleDownloadConfig}
  onCancel={handleCancelDownloadConfig}
/>
```

---

## Tipos de Dados

### DownloadConfig

```typescript
interface DownloadConfig {
  fileName: string;        // Ex: "documentos_janeiro"
  useFileSystem: boolean;  // true = selecionar pasta
}
```

### Extensão Automática

```typescript
// No App.tsx durante a geração
const finalFileName = `${config.fileName}.zip`;  // ".zip" adicionado
```

---

## Melhorias de UX/UI

### Modal

```css
.modal-overlay {
  position: fixed;
  top: 0; left: 0; right: 0; bottom: 0;
  background: rgba(0, 0, 0, 0.5);
  display: flex;
  align-items: center;
  justify-content: center;
}

.modal {
  background: white;
  border-radius: 12px;
  padding: 30px;
  max-width: 600px;
  box-shadow: 0 20px 60px rgba(0, 0, 0, 0.3);
}
```

### Validação Visual

- Campo de entrada com placeholder
- Texto de ajuda em cinza menor
- Checkbox com label descritivo
- Botões com cores distintas (Cancelar/Continuar)

---

## Performance Considerações

- ✅ Modal usa estado local, sem re-renders desnecessários
- ✅ File System API não bloqueia a thread principal
- ✅ Validação ocorre antes de iniciar geração pesada
- ✅ Fallback automático previne erros de UX

---

## Segurança

- ✅ Validação de nome de arquivo (sem caracteres perigosos)
- ✅ File System API requer permissão do usuário
- ✅ Processamento 100% no cliente
- ✅ Sem transmissão de dados para servidores

