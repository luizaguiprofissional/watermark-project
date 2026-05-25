<h1 align="center">
  <br>
  💧 WatermarkPro
  <br>
</h1>

<h4 align="center">Um painel web poderoso e eficiente para processamento em lote de marcas d'água em vídeos.</h4>

<p align="center">
  <img src="https://img.shields.io/badge/Frontend-React%20%7C%20Vite-61DAFB?logo=react&logoColor=black" alt="React">
  <img src="https://img.shields.io/badge/Backend-FastAPI-009688?logo=fastapi&logoColor=white" alt="FastAPI">
  <img src="https://img.shields.io/badge/Processamento-FFmpeg-58B65A?logo=ffmpeg&logoColor=white" alt="FFmpeg">
  <img src="https://img.shields.io/badge/Linguagem-Python%20%7C%20JS-3776AB?logo=python&logoColor=white" alt="Python & JS">
</p>

<p align="center">
  <a href="#-sobre-o-projeto">Sobre</a> •
  <a href="#-tecnologias">Tecnologias</a> •
  <a href="#-funcionalidades">Funcionalidades</a> •
  <a href="#-como-executar">Como Executar</a> •
  <a href="#-estrutura-do-projeto">Estrutura</a>
</p>

---

## 📌 Sobre o Projeto

O **WatermarkPro** é uma aplicação Full-Stack criada para automatizar a inserção de marcas d'água (`.png`) em arquivos de vídeo de forma rápida, rodando múltiplos processos em paralelo. 

O projeto conta com uma interface gráfica (Dashboard) bonita, dinâmica e totalmente responsiva, permitindo que você acompanhe o progresso do processamento em tempo real, seja no seu computador (Desktop) ou através do celular (iPhone/Android) na mesma rede Wi-Fi.

## 🚀 Tecnologias

As seguintes ferramentas foram utilizadas na construção do projeto:

### Frontend
- **[React](https://reactjs.org/)** (com Hooks e componentes funcionais)
- **[Vite](https://vitejs.dev/)** (para build rápido e ambiente de desenvolvimento)
- **Vanilla CSS** (design responsivo, glassmorphism e animações)

### Backend & Core
- **[Python 3](https://www.python.org/)**
- **[FastAPI](https://fastapi.tiangolo.com/)** (APIs RESTful e WebSockets para barra de progresso em tempo real)
- **[Uvicorn](https://www.uvicorn.org/)** (Servidor assíncrono)
- **[FFmpeg](https://ffmpeg.org/)** (Motor principal de compressão e renderização de vídeo)

---

## ✨ Funcionalidades

- **Processamento em Lote (Batch):** Envie múltiplos vídeos de uma vez e deixe a ferramenta processá-los.
- **Multi-Workers Paralelos:** Configure de 1 a 8 _workers_ para renderizar vários vídeos ao mesmo tempo.
- **Progresso em Tempo Real:** Conexão contínua via _WebSockets_ mostrando uma barra de progresso precisa para cada vídeo.
- **Customização de Marca D'água:** Ajuste a escala (tamanho) e a opacidade da imagem diretamente pela interface.
- **Responsividade (Mobile Ready):** Layout adaptado perfeitamente para abrir no Safari do iPhone ou navegador do Android via rede local.
- **Integração com Rolo da Câmera:** Upload de vídeos otimizado para abrir a galeria nativa de fotos do celular.
- **Otimização de Vídeo:** Remove o áudio automaticamente (`-an`) e aplica conversão para o codec H.264 (`libx264`) garantindo compatibilidade com redes sociais.

---

## 💻 Como Executar

### Pré-requisitos

Você vai precisar ter instalado na sua máquina:
1. **[Python 3](https://www.python.org/downloads/)**
2. **[Node.js](https://nodejs.org/en/)** (necessário para compilar o Frontend)
3. **[FFmpeg](https://ffmpeg.org/download.html)**
   * _No macOS:_ `brew install ffmpeg`
   * _No Windows:_ Use `winget install ffmpeg` ou baixe do site oficial.

### Passo a Passo

1. Abra o terminal e navegue até a raiz do projeto.
2. Execute o script de inicialização automático:

```bash
./run.sh
```

**O que o script fará por você:**
- Criará o ambiente virtual Python (`.venv`) automaticamente.
- Instalará todas as dependências do Back-end.
- Verificará a instalação do FFmpeg.
- Construirá (Build) o Frontend em React.
- Subirá o servidor localmente na porta `8000`.

Após rodar, o servidor informará o IP local e o IP de rede. 
* Acesse `http://localhost:8000` no seu PC.
* Acesse `http://192.168.X.X:8000` pelo navegador do seu celular (mesmo Wi-Fi).

---

## 📁 Estrutura do Projeto

```text
watermark-project/
├── backend/                # Servidor FastAPI e Lógica de Processamento
│   ├── core/               # Integração com FFmpeg e Fila de Workers
│   ├── server.py           # Ponto de entrada do Backend (API e WebSocket)
│   └── requirements.txt    # Dependências do Python
├── frontend/               # Dashboard em React + Vite
│   ├── src/
│   │   ├── App.jsx         # Interface e lógica principal
│   │   └── index.css       # Design System (Variáveis e Estilização)
├── design/                 # Protótipos e referências de UI
├── ios/                    # Scripts nativos e documentação para uso no iOS (a-Shell)
├── assets/                 # Imagens gerais do repositório
└── run.sh                  # Script de execução da aplicação (Build + Start)
```

---

<p align="center">
  Feito com dedicação ☕️ para otimizar o fluxo de trabalho de vídeos.
</p>
