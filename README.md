# 🪷 SerenaMente

Aplicativo mobile desenvolvido em **React Native** com **Expo** e **TypeScript**, voltado ao bem-estar, autocuidado e à prática de **Yoga** e **Meditação**.

O **SerenaMente** permite ao usuário explorar práticas organizadas por modalidades e subcategorias, acompanhar conduções em áudio, utilizar um guia visual de respiração interativo, controlar o tempo de execução, montar sessões personalizadas e gerenciar suas próprias práticas diretamente no dispositivo.

---

## Funcionalidades

- **Modalidades e Subcategorias:** Navegação estruturada entre **Yoga** (*Asanas*, *Pranayamas* e Relaxamento) e **Meditação** (*Yoga Nidra*, *Mindfulness*, *Mapeamento Sensorial* e *Metta*).
- **Frase do Dia:** Mensagem inspiradora na tela inicial para acolher o momento da prática.
- **Condução em Áudio Guiado:** Reprodução de narrações locais integradas às práticas de meditação e pranayamas (com suporte nativo para vídeos demonstrativos).
- **Guia Visual de Respiração (*Pranayamas*):** Animação interativa sincronizada com feedback tátil (*Haptics*) e ritmos específicos:
  - **Nadi Shodhana:** Ritmo `4 • 4 • 6` com orientação dinâmica de alternância entre as narinas.
  - **Dirga Pranayama:** Ritmo `6 • 2 • 6` acompanhando a respiração completa em três partes (abdômen, costelas e peito).
- **Temporizador Integrado:** Cronômetro regressivo ajustado à duração de cada prática, com alerta tátil e notificação ao concluir.
- **Orientações Passo a Passo (Accordion):** Instruções escritas organizadas em bloco recolhível para manter a interface limpa durante a prática.
- **Minha Sessão & Gerenciamento (CRUD):** Persistência local com **SQLite** para adicionar práticas à sessão do dia, acompanhar o progresso e cadastrar, editar ou excluir práticas.

---

##  Capturas de Tela


| Tela Inicial | Categoria Yoga | Categoria Meditação |
| :---: | :---: | :---: |
| <img src="screenshots/home.jpg" width="220" alt="Tela Inicial" /> | <img src="screenshots/categoria_yoga.jpg" width="220" alt="Categoria Yoga" /> | <img src="screenshots/categoria_meditacao.jpg" width="220" alt="Categoria Meditação" /> |

| Lista de Práticas | Guia Visual de Respiração | Áudio Guiado |
| :---: | :---: | :---: |
| <img src="screenshots/pratica2.jpg" width="220" alt="Lista de Práticas" /> | <img src="screenshots/pratica.jpg" width="220" alt="Guia Visual de Respiração" /> | <img src="screenshots/pratica_1.jpg" width="220" alt="Áudio Guiado" /> |


##  Funcionamento do aplicativo

O fluxo principal funciona da seguinte maneira:

```text
Aplicativo
    ↓
Home (Frase do dia & Modalidades)
    ↓
Escolha da modalidade (Yoga ou Meditação)
    ↓
Subcategorias
    ↓
Lista de práticas (Cards com duração, nível e imagem)
    ↓
Detalhes da prática (Áudio guiado, Guia visual, Temporizador e Passo a passo)
    ↓
Minha Sessão / Gerenciar Práticas


---

SerenaMente/
│
├── assets/
│   ├── audios/          # Narrações guiadas de meditação e pranayamas
│   ├── banners/         # Banners das categorias (Yoga e Meditação)
│   └── praticas/        # Imagens de referência das posturas e práticas
├── components/          # Componentes reutilizáveis (ex.: PraticaCard)
├── data/                # Mapeamento local de imagens, áudios e vídeos
├── database/            # Configuração, tabelas e inicialização do SQLite
├── screens/             # Telas do aplicativo (Home, Lista, Detalhes, Sessão, Gerenciar)
├── screenshots/         # Capturas de tela do aplicativo
│
├── App.tsx              # Componente principal e configuração de navegação
├── index.ts             # Ponto de entrada do aplicativo
├── metro.config.js      # Configuração do Metro Bundler
├── package.json         # Dependências e scripts
└── README.md            # Documentação do projeto
```

---

##  Tecnologias Utilizadas

- **React Native**
- **Expo**
- **TypeScript**
- **Expo SQLite** (Banco de dados relacional local)
- **Expo Audio & Expo Video** (Reprodução de mídias guiadas)
- **Expo Haptics & Animated API** (Feedback tátil e animações fluidas)
- **React Navigation** (Navegação entre telas)
- **Git & GitHub**

---

## Contexto acadêmico

Projeto acadêmico desenvolvido para aplicação prática dos conhecimentos adquiridos na disciplina de **Programação para Dispositivos Móveis II**.

Durante o desenvolvimento foram aplicados conceitos de:

- Desenvolvimento mobile multiplataforma
- React Native com TypeScript
- Componentização e reutilização de interface
- Navegação entre telas e passagem de parâmetros
- Props e Hooks (`useState`, `useEffect`)
- Animações nativas (`Animated`) e feedback tátil (`Haptics`)
- Reprodução de recursos multimídia locais (áudio, vídeo e imagens)
- Persistência de dados local com SQLite e consultas SQL (CRUD)
- Organização de arquitetura e experiência do usuário (UI/UX)

---

## Desenvolvimento

Projeto desenvolvido como parte da formação em **Desenvolvimento de Software Multiplataforma**.

---

## Licença

Projeto desenvolvido para fins acadêmicos.