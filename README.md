# Templo de Hermes — App Nativo Android (.APK)

Aplicativo Android nativo (empacotado via **Capacitor 6**) com:
- **Motor Astronômico Real Offline** (`astronomy-engine`) calibrado para **Irecê, BA** e **Barra, BA** (fases exatas da Lua, nascer/pôr do Sol, 24 Horas Planetárias reais, Solstícios/Equinócios, Superluas e Eclipses).
- **Matriz Hermética & Cabalística com Tradução Prática** (7 Sefirot, 7 Princípios Herméticos, 8 Ferramentas Maçônicas e 4 Fases Alquímicas sincronizadas à Lua).
- **Relógio Automático da Linhagem (Léo)** adaptando a Coluna da Sabedoria conforme o avanço da idade.
- **Notificações Nativas Android (Offline)** com texto expansível (`BigTextStyle`), 4 gatilhos diários configuráveis, alertas astronômicos prioritários e **botões diretos na barra de notificações** (`✓ Força`, `✓ Beleza`, `✓ Sabedoria`).

---

## Como gerar e instalar o seu `.APK` em 5 minutos (sem instalar Android Studio)

1. Crie uma conta gratuita (ou entre) em **[github.com](https://github.com)**.
2. Crie um **Novo Repositório** (pode ser **Privado**), chamado por exemplo `templo-de-hermes`.
3. Extraia este arquivo `.zip` e envie **todos os arquivos e pastas** (incluindo a pasta oculta `.github/workflows/build-apk.yml`) para o repositório.
   - *Dica no PC:* Se enviar pelo navegador em **Add file -> Upload files**, lembre-se de marcar para mostrar arquivos ocultos para garantir que a pasta `.github` suba junto (ou use `git push` pelo terminal / GitHub Desktop).
4. No GitHub, clique na aba **Actions** no topo do repositório.
5. Você verá o fluxo **"Compilar APK Templo de Hermes"** rodando automaticamente (leva cerca de 3 a 4 minutos). Se não começar sozinho, clique em **Run workflow**.
6. Quando ficar verde (✓), clique no workflow concluído, role até **Artifacts** e baixe **`TemploDeHermes-Android-APK`**.
7. Descompacte no seu Samsung Android, toque em **`app-debug.apk`** e instale (autorizando "Instalar apps desconhecidos" se o Android pedir).
8. Ao abrir o app pela primeira vez, vá na aba **Alertas** e toque em **"Ativar e Sincronizar 7 Dias de Alertas"** (e teste imediatamente no botão **"Testar Alerta (5s)"**).

### Dica para Samsung Galaxy (One UI)
Para garantir que o Android nunca atrase as notificações matinais:
- Vá em **Configurações -> Aplicativos -> Templo de Hermes -> Bateria** e selecione **Não restrito**.
