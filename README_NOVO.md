# 📋 Automatizador de Preenchimento de PDFs

Uma aplicação web moderna e intuitiva construída com **React + TypeScript + Vite** que permite automatizar o preenchimento de formulários PDF em lote usando dados de planilhas (CSV ou XLSX).

## ✨ Características

- **Suporte Universal a Formulários PDF**: Funciona com qualquer PDF que contenha campos AcroForm
- **Leitura Automática de Campos**: Extrai automaticamente todos os campos do PDF com seus tipos
- **Suporte a Múltiplos Formatos**: Aceita planilhas em CSV, XLSX e XLS
- **Mapeamento Inteligente**: Mapeia automaticamente colunas de planilhas para campos PDF quando os nomes coincidem
- **Preview em Tempo Real**: Visualize como será preenchido o PDF antes de gerar em lote
- **Validação de Dados**: Verifica inconsistências entre dados e campos do PDF
- **Geração em Lote**: Gera múltiplos PDFs preenchidos automaticamente
- **Download em ZIP**: Todos os PDFs são empacotados em um arquivo ZIP para fácil download
- **Configuração Flexível de Download**: Escolha o nome do arquivo ZIP a ser baixado
- **Salvar em Diretório Customizado**: Selecione onde salvar o arquivo no seu PC (em navegadores suportados)
- **Interface Intuitiva**: Design limpo e responsivo para melhor experiência do usuário

## 🚀 Tecnologias Utilizadas

- **React 18**: Biblioteca para construção da interface
- **TypeScript**: Tipagem estática para maior segurança
- **Vite**: Bundler moderno e rápido
- **pdf-lib**: Manipulação de PDFs e preenchimento de formulários
- **XLSX**: Leitura de arquivos Excel
- **PapaParse**: Leitura de arquivos CSV
- **JSZip**: Criação de arquivos ZIP

## 📦 Pré-requisitos

- Node.js (v16+)
- npm ou yarn

## 🔧 Instalação

```bash
# Clonar o repositório
git clone <seu-repositório>
cd Template_automatizado

# Instalar dependências
npm install
```

## 🏃 Execução

### Modo Desenvolvimento

```bash
npm run dev
```

A aplicação será aberta automaticamente em `http://localhost:3000`

### Build para Produção

```bash
npm run build
```

Os arquivos compilados estarão em `dist/`

### Preview da Build

```bash
npm run preview
```

## 📖 Como Usar

### Passo 1: Upload do PDF Template

1. Clique na área de upload e selecione seu PDF com campos de formulário
2. O sistema automaticamente identificará e exibirá todos os campos encontrados
3. Você verá o nome e o tipo de cada campo (texto, checkbox, dropdown, etc.)

### Passo 2: Upload da Planilha

1. Selecione um arquivo CSV ou XLSX contendo os dados a serem preenchidos
2. A primeira linha deve conter os nomes das colunas
3. Cada linha subsequente representa um PDF que será gerado

### Passo 3: Mapeamento de Campos

1. Configure qual coluna da planilha será usada para cada campo do PDF
2. O sistema tenta mapear automaticamente campos com nomes similares
3. Você pode ajustar manualmente qualquer mapeamento conforme necessário

### Passo 4: Visualizar Preview

1. Selecione uma linha da planilha para visualizar como será preenchido
2. Revise se todos os dados estão sendo preenchidos corretamente
3. O sistema exibirá avisos se houver problemas de validação

### Passo 5: Gerar e Baixar

1. Clique em "Gerar PDFs ✓" para iniciar a geração em lote
2. Uma janela de configuração aparecerá permitindo:
   - **Definir o nome do arquivo ZIP** (ex: "meus_documentos" → será salvo como "meus_documentos.zip")
   - **Escolher o diretório** onde salvar (opcional, requer navegador suportado como Chrome, Edge)
3. Uma barra de progresso mostrará o andamento da geração
4. Após a conclusão, o arquivo ZIP será salvo ou baixado
5. Descompacte o arquivo para acessar todos os PDFs preenchidos

## 📋 Formatos Suportados

### Entrada

- **PDFs**: Qualquer PDF com campos AcroForm (formulários do Adobe)
- **Planilhas**: CSV, XLSX, XLS

### Tipos de Campo PDF Suportados

- ✅ Campos de Texto
- ✅ Checkboxes
- ✅ Radio Buttons
- ✅ Dropdowns
- ✅ Assinaturas digitais (leitura apenas, não preenchimento)

## ⚙️ Estrutura do Projeto

```
src/
├── components/           # Componentes React reutilizáveis
│   ├── PDFUploadStep.tsx
│   ├── SpreadsheetUploadStep.tsx
│   ├── MappingStep.tsx
│   └── PreviewStep.tsx
├── services/            # Lógica de negócio e serviços
│   ├── pdfService.ts    # Manipulação de PDFs
│   ├── spreadsheetService.ts  # Leitura de planilhas
│   └── downloadService.ts     # Geração de downloads
├── App.tsx              # Componente principal
├── main.tsx             # Entrada da aplicação
└── index.css            # Estilos globais
```

## 🔍 Detalhes Técnicos

### Extração de Campos PDF

O serviço `pdfService.ts` utiliza `pdf-lib` para:
- Carregar o documento PDF
- Obter o formulário (form) do PDF
- Iterar sobre cada campo e seus tipos
- Extrair opções para dropdowns e radio buttons

### Preenchimento de PDFs

Para cada linha da planilha:
1. Os dados são mapeados de acordo com a configuração do usuário
2. O PDF é carregado novamente
3. Cada campo é preenchido com o valor correspondente
4. O formulário é "flattenado" (convertido em conteúdo do PDF)
5. O PDF é salvo em memória

### Geração em Lote

- PDFs são gerados em sequência (não em paralelo para evitar problemas de memória)
- O progresso é atualizado em tempo real
- Todos os PDFs são empacotados em um arquivo ZIP

## ⚠️ Limitações Conhecidas

1. **Campos Complexos**: Alguns tipos de campos complexos ou customizados podem não ser totalmente suportados
2. **Performance**: Para grandes volumes (>10.000 linhas), o navegador pode ficar lento
3. **Tamanho de Arquivo**: Limites do navegador podem afetar PDFs muito grandes
4. **Segurança**: Processamento ocorre completamente no cliente (nenhum dado é enviado para servidores)
5. **Seleção de Diretório**: A funcionalidade "Salvar em diretório customizado" requer navegadores modernos com suporte à File System Access API (Chrome 86+, Edge 86+, Opera 72+). Firefox e Safari terão fallback automático para download padrão.

## 🛠️ Desenvolvimento

### Adicionar Novos Recursos

1. **Novo Serviço**: Crie um arquivo em `src/services/`
2. **Novo Componente**: Crie um arquivo em `src/components/`
3. **Estilos**: Atualize `src/index.css`

### Debugging

Erros são logados no console do navegador. Use as developer tools (F12) para investigar problemas.

## 📝 Exemplos de Uso

### Caso 1: Contratos com Dados Variáveis

PDF Template: `contrato_template.pdf` (com campos: Nome, Data, Valor)
Planilha: `clientes.csv` com colunas: Nome, DataContrato, ValorTotal

Resultado: N PDFs preenchidos automaticamente

### Caso 2: Formulários de Inscrição

PDF Template: `inscrição.pdf` (com campos de formulário)
Planilha: `inscrições.xlsx` com dados de participantes

Resultado: Um PDF para cada inscrito

## 🤝 Contribuição

Sugestões e melhorias são bem-vindas! Considere abrir uma issue ou pull request.

## 📄 Licença

Este projeto é fornecido como está, sem garantias específicas.

## 🆘 Suporte

Se encontrar problemas:

1. Verifique se o PDF contém campos de formulário (AcroForm)
2. Confirme que a planilha está no formato correto
3. Teste com um PDF e planilha simples primeiro
4. Verifique o console do navegador para mensagens de erro

## 🎯 Roadmap Futuro

- [ ] Suporte para preenchimento de assinaturas
- [ ] Validação de campos com regex customizado
- [ ] Templates de planilha pré-configuradas
- [ ] Histórico de gerações anteriores
- [ ] Edição de PDFs gerados antes do download
- [ ] Suporte para múltiplos arquivos PDF simultaneamente
- [ ] API REST para integração com outros sistemas

---

**Desenvolvido com ❤️ usando React + TypeScript**
