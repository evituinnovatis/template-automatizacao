# 📚 Guia de Desenvolvimento e Extensão

Este documento descreve como estender e personalizar a aplicação PDF Form Automation.

## 🏗️ Arquitetura da Aplicação

### Fluxo de Dados

```
User Upload (PDF)
    ↓
extractPDFFields() → PDFFieldInfo[]
    ↓
[Exibir campos no UI]
    ↓
User Upload (Planilha)
    ↓
parseSpreadsheet() → SpreadsheetData
    ↓
autoMapColumns() → mapping
    ↓
[Mapeamento Manual/Ajustes]
    ↓
fillPDFForm() → PDF Buffer
    ↓
generatePDFsInBatch() → PDF[] 
    ↓
createZipFromPDFs() → ZIP Blob
    ↓
downloadFile() → Download
```

## 📁 Estrutura de Pastas

```
src/
├── components/
│   ├── PDFUploadStep.tsx       # Upload e exibição de campos PDF
│   ├── SpreadsheetUploadStep.tsx # Upload de planilha
│   ├── MappingStep.tsx         # Interface de mapeamento
│   └── PreviewStep.tsx         # Preview dos dados preenchidos
├── services/
│   ├── pdfService.ts           # Funções de manipulação de PDF
│   ├── spreadsheetService.ts   # Funções de leitura de planilhas
│   └── downloadService.ts      # Funções de download/ZIP
├── App.tsx                     # Componente principal (orquestração)
├── main.tsx                    # Entrada da aplicação
└── index.css                   # Estilos globais
```

## 🔧 Adicionando Novos Recursos

### Exemplo 1: Adicionar Validação Custom para Campos

**Arquivo**: `src/services/validationService.ts`

```typescript
export interface FieldValidator {
  name: string;
  validate: (value: string) => { valid: boolean; error?: string };
}

export const createEmailValidator = (): FieldValidator => ({
  name: 'email',
  validate: (value: string) => {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return {
      valid: emailRegex.test(value),
      error: value ? 'Email inválido' : undefined,
    };
  },
});

export const createPhoneValidator = (): FieldValidator => ({
  name: 'phone',
  validate: (value: string) => {
    const phoneRegex = /^\d{10,11}$/;
    return {
      valid: phoneRegex.test(value),
      error: value ? 'Telefone inválido' : undefined,
    };
  },
});
```

### Exemplo 2: Adicionar Suporte a Transformação de Dados

**Arquivo**: `src/services/transformService.ts`

```typescript
export type TransformFunction = (value: string) => string;

export const transformers = {
  uppercase: (value: string) => value.toUpperCase(),
  lowercase: (value: string) => value.toLowerCase(),
  capitalize: (value: string) =>
    value.charAt(0).toUpperCase() + value.slice(1).toLowerCase(),
  cpf: (value: string) => {
    // Formata CPF
    const numbers = value.replace(/\D/g, '');
    return numbers.replace(/(\d{3})(\d{3})(\d{3})(\d{2})/, '$1.$2.$3-$4');
  },
  phone: (value: string) => {
    // Formata telefone
    const numbers = value.replace(/\D/g, '');
    return numbers.replace(/(\d{2})(\d{4,5})(\d{4})/, '($1) $2-$3');
  },
};
```

### Exemplo 3: Criar um Componente de Configuração de Mapeamento Avançado

**Arquivo**: `src/components/AdvancedMappingStep.tsx`

```typescript
import React, { useState } from 'react';
import { PDFFieldInfo } from '../services/pdfService';

interface AdvancedMapping {
  pdfField: string;
  sheetColumn: string;
  transformer?: string;
  validator?: string;
  defaultValue?: string;
}

export const AdvancedMappingStep: React.FC<{
  pdfFields: PDFFieldInfo[];
  spreadsheetHeaders: string[];
  onMappingChange: (mappings: AdvancedMapping[]) => void;
}> = ({ pdfFields, spreadsheetHeaders, onMappingChange }) => {
  const [mappings, setMappings] = useState<AdvancedMapping[]>(
    pdfFields.map((f) => ({ pdfField: f.name, sheetColumn: '' }))
  );

  return (
    <div className="step">
      <div className="step-header">
        <h2>Mapeamento Avançado</h2>
      </div>
      {/* Implementar interface de mapeamento avançado */}
    </div>
  );
};
```

## 🧪 Testando a Aplicação

### Criar PDFs de Teste

Use uma ferramenta online como https://www.pdffiller.com ou Adobe Acrobat para criar PDFs com campos de formulário AcroForm.

Ou use este código Node.js para gerar um PDF de teste:

```javascript
// test-pdf-generator.js
const { PDFDocument, PDFForm } = require('pdf-lib');
const fs = require('fs');

async function generateTestPDF() {
  const pdfDoc = await PDFDocument.create();
  const page = pdfDoc.addPage([600, 400]);
  
  const form = pdfDoc.getForm();
  
  // Adiciona campo de texto
  form.createTextField('Nome', {
    x: 150,
    y: 350,
    width: 300,
    height: 30,
  });
  
  // Adiciona campo de checkbox
  form.createCheckBox('Concordo', {
    x: 150,
    y: 300,
    width: 20,
    height: 20,
  });
  
  const pdfBytes = await pdfDoc.save();
  fs.writeFileSync('test.pdf', pdfBytes);
  console.log('PDF de teste criado: test.pdf');
}

generateTestPDF();
```

### Criar Planilhas de Teste

Crie um arquivo CSV simples:

```csv
Nome,Concordo,Email
João Silva,Sim,joao@example.com
Maria Santos,Não,maria@example.com
```

## 🚀 Otimizações Possíveis

### 1. Worker Thread para Processamento de PDFs

```typescript
// processWorker.ts
export interface WorkerMessage {
  type: 'fill-pdf';
  pdfBuffer: ArrayBuffer;
  data: FormData;
}

self.onmessage = async (event: MessageEvent<WorkerMessage>) => {
  const { pdfBuffer, data } = event.data;
  const filled = await fillPDFForm(pdfBuffer, data);
  self.postMessage({ filled });
};
```

### 2. Compressão de PDFs

Integrar `pdfjs-dist` para comprimir PDFs antes de fazer ZIP.

### 3. Processamento em Tempo Real com IndexedDB

Salvar progresso em IndexedDB para retomar gerações interrompidas.

## 🔒 Segurança

### Boas Práticas Implementadas

- ✅ Processamento 100% no cliente (sem envio de dados a servidores)
- ✅ Validação de entrada de usuário
- ✅ Tratamento de erros consistente
- ✅ Sem storage de dados sensíveis

### Recomendações Adicionais

1. **HTTPS**: Sempre use HTTPS se hospedar online
2. **CSP**: Configure Content Security Policy
3. **Rate Limiting**: Se integrar com backend
4. **Encryption**: Para dados sensíveis em trânsito

## 🌐 Integração com Backend

### API REST Sugerida

```typescript
// Exemplo de integração com backend
interface BackendIntegration {
  // Salvar configuração de mapeamento para reutilizar
  saveMapping(name: string, mapping: MappingConfig): Promise<string>;
  
  // Carregar mapeamento salvo
  loadMapping(id: string): Promise<MappingConfig>;
  
  // Registrar geração para histórico
  logGeneration(details: GenerationLog): Promise<void>;
  
  // Validação mais pesada no backend
  validateData(data: FormData[], fieldDefs: PDFFieldInfo[]): Promise<ValidationResult>;
}
```

## 📊 Monitoramento e Logging

### Adicionar Sistema de Logs

```typescript
// src/services/logService.ts
enum LogLevel {
  DEBUG = 'debug',
  INFO = 'info',
  WARN = 'warn',
  ERROR = 'error',
}

class Logger {
  private logs: LogEntry[] = [];

  log(level: LogLevel, message: string, data?: any) {
    const entry = {
      timestamp: new Date(),
      level,
      message,
      data,
    };
    this.logs.push(entry);
    console.log(`[${level.toUpperCase()}] ${message}`, data);
  }

  export() {
    return JSON.stringify(this.logs, null, 2);
  }
}
```

## 🎨 Personalizando Estilos

### Tema Customizável

```typescript
// src/services/themeService.ts
interface Theme {
  primaryColor: string;
  secondaryColor: string;
  backgroundColor: string;
  textColor: string;
}

export const themes = {
  dark: { /* ... */ },
  light: { /* ... */ },
  corporate: { /* ... */ },
};
```

## 🔗 Recursos Úteis

- [pdf-lib Documentation](https://pdf-lib.js.org/)
- [React Documentation](https://react.dev/)
- [TypeScript Handbook](https://www.typescriptlang.org/docs/)
- [Vite Documentation](https://vitejs.dev/)

## ❓ FAQ de Desenvolvimento

**P: Como adicionar suporte a novos formatos de planilha?**
R: Estenda `parseSpreadsheet()` em `spreadsheetService.ts` com novo tipo de parser.

**P: Como melhorar performance para PDFs grandes?**
R: Implemente web workers para paralelizar processamento.

**P: Como integrar com sistema de autenticação?**
R: Adicione middleware de autenticação no backend e integre com a app.

---

**Última atualização**: Março 2026
