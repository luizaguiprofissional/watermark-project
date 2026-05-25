# WatermarkPro — Guia iOS/iPadOS

Adicione marca d'água e remova áudio de vídeos diretamente no seu iPhone ou iPad.

---

## Opção 1: a-Shell (Recomendada) ✅

### Por que a-Shell?
- Gratuito na App Store
- Tem `ffmpeg` embutido nativamente
- Suporte completo ao script Python do WatermarkPro
- Funciona offline

### Passo a Passo

#### 1. Instalar a-Shell
- App Store → pesquise **"a-Shell"** → Instalar (grátis, por Nicolas Holzschuch)

#### 2. Copiar o Script
- No app **Arquivos**, navegue até a pasta `On My iPhone/a-Shell/`
- Copie o arquivo `watermark_ios.py` para essa pasta
- Copie também seu PNG de marca d'água (ex: `logo.png`) para a mesma pasta

#### 3. Exportar os Vídeos do iPhone
- Abra o app **Fotos** → selecione os clipes
- Compartilhar → **Salvar em Arquivos** → escolha `On My iPhone/a-Shell/`

#### 4. Rodar o Script
Abra o **a-Shell** e execute:

```bash
# Processar um único vídeo
python watermark_ios.py \
  --watermark ~/Documents/logo.png \
  --output ~/Documents/Processados \
  ~/Documents/clip1.mp4

# Processar vários vídeos de uma vez
python watermark_ios.py \
  --watermark ~/Documents/logo.png \
  --output ~/Documents/Processados \
  ~/Documents/*.mp4
```

#### 5. Recuperar os Arquivos
- Os arquivos `_wm.mp4` estarão em `Arquivos > On My iPhone > a-Shell > Processados`
- Para importar de volta ao rolo da câmera: use o app **Arquivos** → pressione longo no arquivo → **Compartilhar** → **Salvar Vídeo**

---

## Opção 2: Apple Shortcuts (Avançada) 🔗

> ⚠️ Mais limitada que a-Shell: processa vídeos sequencialmente e depende do a-Shell instalado.

### Fluxo do Shortcut

```
1. Receber Entrada (Vídeos do app Fotos ou Arquivos)
2. Para cada Vídeo:
   a. "Obter Detalhes de Imagem" → Nome do arquivo
   b. "Salvar em Arquivos" → pasta temporária em a-Shell
   c. "Abrir URL" → a-shell://run?cmd=python%20watermark_ios.py...
      (invoca a-Shell via URL Scheme para rodar o script)
   d. Aguardar 3–5 segundos (delay)
   e. "Pegar Arquivo" da pasta de saída
   f. "Salvar Vídeo" no Rolo da Câmera
3. Mostrar Notificação: "X vídeos processados!"
```

### URL Scheme do a-Shell
```
a-shell://run?cmd=python%20watermark_ios.py%20--watermark%20logo.png%20--output%20Processados%20video.mp4
```

> 💡 **Dica**: Encode os espaços como `%20` na URL. Use "Codificar URL" no Shortcuts.

---

## Limitações iOS vs Desktop

| Feature | Desktop (macOS/Win) | iOS (a-Shell) |
|---|---|---|
| Interface Visual | ✅ Dashboard completo | ❌ Terminal apenas |
| Processamento paralelo | ✅ Até 8 workers | ❌ Sequencial |
| Formatos suportados | ✅ Todos | ✅ Todos (ffmpeg nativo) |
| Codec libx264/yuv420p | ✅ | ✅ |
| Compatível com Rolo da Câmera | ✅ | ✅ |
| Até 90 vídeos em lote | ✅ | ✅ (mais lento) |

---

## Dicas de Performance no iOS

- Para lotes grandes (20+ vídeos), mantenha o iPad conectado ao carregador
- Ative **Não Perturbe** para evitar que o sistema suspenda a-Shell
- No iPad com M-chip, o ffmpeg roda surpreendentemente rápido (clipes de <10s levam 2–5s cada)

---

## Requisitos

- iOS 14+ / iPadOS 14+
- a-Shell instalado (gratuito)
- ~50MB de espaço livre por vídeo processado (temporário)
