# 🚀 Guia Rápido - Novas Features

## Como Usar as Novas Funcionalidades

### Feature 1: Personalizar Nome do Arquivo ZIP

Quando você clica em **"Gerar PDFs ✓"**, uma janela modal aparecerá:

```
┌─────────────────────────────────────────┐
│     ⚙️ Configurar Download              │
├─────────────────────────────────────────┤
│                                         │
│ Nome do arquivo ZIP:                    │
│ [documentos_preenchidos              ]  │
│                                         │
│ A extensão .zip será adicionada        │
│ automaticamente                         │
│                                         │
│             [Cancelar] [Continuar]      │
└─────────────────────────────────────────┘
```

**Passos:**
1. Altere o nome do arquivo (ex: `meus_formularios_janeiro`)
2. Deixe em branco para usar o padrão
3. Clique em "Continuar"
4. O arquivo será salvo como `meus_formularios_janeiro.zip`

---

### Feature 2: Escolher Pasta de Destino

No mesmo modal, você encontrará a opção:

```
☐ Escolher pasta de destino no meu PC
  Você poderá selecionar a pasta onde o arquivo será salvo
```

**Passos:**
1. Marque o checkbox
2. Clique em "Continuar"
3. Uma janela do seu sistema operacional aparecerá
4. Selecione a pasta desejada
5. Confirme a seleção
6. O arquivo será salvo naquela pasta automaticamente

---

## Exemplos Práticos

### Exemplo 1: Salvar com Nome Customizado

```
Etapa Atual: Preview
✓ PDF: formulario_template.pdf (5 campos)
✓ Planilha: clientes.xlsx (150 linhas)
✓ Mapeamento: Configurado

Botão: [Gerar PDFs ✓]
        ↓
Modal aparece com:
Nome do arquivo: [formularios_clientes_2026]

Resultado: formularios_clientes_2026.zip (150 PDFs dentro)
```

### Exemplo 2: Salvar em Pasta Específica

```
Nome: [documentos]
☑ Escolher pasta de destino no meu PC

Resultado:
→ Seletor de pasta aparece
→ Escolhe: C:\Users\Você\Documents\Projetos\Clientes
→ Arquivo é salvo direto lá: C:\Users\Você\Documents\Projetos\Clientes\documentos.zip
```

---

## Compatibilidade

| O que funciona | Navegador |
|---|---|
| **Nomes personalizados** | ✅ Todos |
| **Selecionar pasta** | ✅ Chrome 86+ |
| **Selecionar pasta** | ✅ Edge 86+ |
| **Selecionar pasta** | ✅ Opera 72+ |
| **Selecionar pasta** | ⚠️ Firefox (fallback) |
| **Selecionar pasta** | ⚠️ Safari (fallback) |

**Fallback**: Se seu navegador não suporta seleção de pasta, o sistema automaticamente faz o download normal (você escolhe a pasta no diálogo padrão do navegador).

---

## Dicas Úteis

✅ **Nome do arquivo pode conter:**
- Letras (maiúsculas e minúsculas)
- Números
- Sublinhados `_`
- Hífens `-`

❌ **Não use no nome do arquivo:**
- Barra `/` ou `\`
- Asterisco `*`
- Pontuação como `:` `;` `?` `"`

✅ **Nomes bons:**
- `formularios_janeiro_2026`
- `clientes_contratos_2026-01`
- `inscricoes_evento_2026`

---

## Processo Completo (Passo a Passo)

1. **Upload PDF** → Clique e selecione seu template
2. **Upload Planilha** → Clique e selecione seus dados
3. **Mapeamento** → Configure os campos automaticamente
4. **Preview** → Verifique um exemplo
5. **Clique em "Gerar PDFs ✓"**
6. **Modal aparece:**
   - Digite o nome que deseja (ou deixe o padrão)
   - Escolha se quer selecionar a pasta
7. **Confirmação:**
   - Se marcou "pasta customizada": seletor aparece
   - Se não: download automático
8. **Geração:**
   - Barra de progresso mostra %
   - Mensagem de sucesso aparece
9. **Resultado:**
   - Na pasta escolhida (ou downloads padrão)
   - Arquivo ZIP com todos os PDFs

---

## Troubleshooting

**P: O seletor de pasta não aparece**
R: Seu navegador pode não suportar. Use Chrome, Edge ou Opera para essa funcionalidade.

**P: Quero resetar para o nome padrão**
R: Clique no campo e apague tudo, ou recarregue a página.

**P: Posso mudar o nome depois do download?**
R: Sim, renomeie o arquivo normalmente via explorador de arquivos.

**P: Qual é a pasta padrão se não selecionar nenhuma?**
R: Será a pasta "Downloads" do seu navegador (padrão do navegador).

---

## Próximos Passos

Sugestões para versões futuras:
- Lembrar última pasta selecionada
- Permitir extrair PDFs individuais sem ZIP
- Salvar configurações de mapeamento para reuso
- Gerar relatório de erros durante a geração

