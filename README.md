# Blue Day

**Versão oficial atual: 1.0.10 para Android.**

Blue Day é um aplicativo mobile de organização pessoal que ajuda a planejar tarefas, acompanhar hábitos e manter uma rotina consistente. O usuário pode criar tarefas por data, configurar atividades recorrentes, definir horários e prazos, marcar tarefas como concluídas e acompanhar seu progresso.

O projeto foi desenvolvido com HTML, JavaScript e Apache Cordova, utilizando uma interface baseada no Framework7 para oferecer uma experiência semelhante à de um aplicativo nativo no Android.

<div align="center">

## INTERFACES

| | | | |
| :---: | :---: | :---: | :---: |
| <img width="313" height="492" alt="image" src="https://github.com/user-attachments/assets/bd5b908f-eeaf-4f87-9f42-3d6a60594a59" /> | <img width="307" height="488" alt="image" src="https://github.com/user-attachments/assets/41925e1d-6874-4803-93ac-e9cb9205075c" /> | <img width="306" height="484" alt="image" src="https://github.com/user-attachments/assets/4fc1a849-d40e-4f16-a9fb-8c26fbbf9098" /> | <img width="306" height="485" alt="image" src="https://github.com/user-attachments/assets/906eb6a1-afab-41cd-8df9-008eca4b3f34" /> |


</div>

## Visão geral

O Blue Day foi pensado para ajudar o usuário a manter o controle de compromissos e objetivos no dia a dia. A funcionalidade principal é uma agenda de tarefas por data, em que cada dia pode receber uma lista de itens com horários definidos, que o usuário pode concluir ou remover conforme necessário.

Além disso, o app inclui:

- calendário mensal para navegação por datas;
- lista de tarefas por dia, com definição de horários;
- lista de tarefas padrão (rotina), com definição de dias e horários;
- seção de metas com foto, descrição, prazo e progresso de tarefas regulares vinculadas;
- acompanhamento de tarefas pendentes e concluídas;
- relatório semanal com frequência acumulada dos sete dias, disponível durante a semana;
- recompensa de um congelamento de sequência quando a frequência semanal supera 80%;
- destaque vermelho e prioridade alta visual para tarefas incompletas que passaram do prazo;
- temas claro e escuro, com paleta azul;
- alertas sonoros para prazos próximos e notificações gerais;
- perfil personalizado com avatar;
- configurações de notificações;
- backup protegido por senha.

## Funcionalidades

### 1. Gerenciamento de tarefas diárias

Na tela inicial, o usuário visualiza um calendário mensal e pode selecionar um dia para abrir sua lista de tarefas. A partir daí, é possível:

- adicionar novas tarefas, simples ou padrão;
- definir um horário para cada tarefa simples e dias da semana e horários para as tarefas padrão;
- editar o título, o conteúdo e o horário da tarefa;
- marcar tarefas como concluídas;
- remover itens já finalizados ou não desejados;
- visualizar o total de tarefas pendentes do dia selecionado.

As tarefas são salvas localmente no dispositivo, de forma persistente, para que o histórico continue disponível mesmo após o fechamento do app.

### 2. Relatório de desempenho

Na página de relatório, o calendário permite consultar o histórico mensal. O resumo da semana atualiza conforme tarefas e rotinas são planejadas, considerando os sete dias de segunda a domingo. O congelamento por frequência superior a 80% continua sendo concedido somente no domingo. Dias sem planejamento ou com tarefas pendentes contam como não concluídos.

O relatório apresenta:

- dias concluídos na semana;
- percentual de frequência semanal;
- sequência atual de dias com produtividade;
- gráfico diário de tarefas concluídas;
- feedback motivacional e, ao superar 80% de frequência, um congelamento de um dia para proteger a sequência.

O congelamento é concedido uma única vez por semana quando o resultado supera 80% (6 de 7 dias concluídos).

### 3. Metas

Na seção **Metas**, é possível criar objetivos com foto, descrição e prazo e vinculá-los a uma tarefa regular. Ao escolher uma foto, ajuste o enquadramento arrastando a imagem, controle o zoom e selecione o formato quadrado, paisagem ou retrato. O progresso considera as ocorrências regulares previstas até o prazo e as ações pontuais adicionadas à meta; cada item concluído conta imediatamente, sem esperar o fim do dia. Metas, imagens, ações e vínculos são incluídos nos backups locais.

### 4. Perfil e personalização

A área de configurações permite:

- escolher um nome de usuário;
- selecionar um avatar entre opções predefinidas;
- escolher entre os temas claro e escuro;
- controlar as notificações do app.

A personalização torna a experiência mais amigável e mantém a aplicação vinculada ao perfil do usuário.

### 5. Notificações

O aplicativo pode enviar lembretes para reforçar a organização do dia. Nas configurações, é possível ativar:

- lembretes de tarefas;
- resumo diário;
- teste manual de notificação.

Os prazos de tarefas recebem um alerta sonoro 15 minutos antes do término. O Blue Day usa `Red.mp3` para esses alertas e `Msn.mp3` como som padrão das notificações gerais do aplicativo. Esses sons não alteram a configuração global de notificações do Android.

As notificações dependem das permissões concedidas ao aplicativo no sistema operacional e do plugin de notificações do Cordova.

### 6. Backup e restauração de dados

A aplicação oferece proteção para os dados locais por meio de backup criptografado.

O processo de backup inclui:

- exportação de dados em um arquivo seguro;
- criptografia AES-GCM com derivação de chave por meio do PBKDF2;
- validação do arquivo antes da restauração;
- exigência de senha para a importação e a leitura do backup.

Essa funcionalidade é útil quando o usuário troca de aparelho, realiza a manutenção do dispositivo ou deseja preservar registros importantes.

## Tecnologias

- HTML5
- JavaScript
- CSS personalizado
- Framework7
- Apache Cordova
- Plugin de notificações locais
- Web Crypto API para criptografia de backup

## Estrutura do projeto

```text
applist/
├── config.xml                  # Configuração do app Cordova
├── index.html                  # Página principal de redirecionamento
├── package.json                # Dependências e metadados do projeto
├── www/                        # Código do aplicativo
│   ├── css/                    # Estilos personalizados
│   ├── img/                    # Ícones, avatares e recursos visuais
│   ├── js/                     # Lógica principal do app
│   │   ├── routes.js            # Rotas do aplicativo
│   │   ├── tasks.js             # Calendário e tarefas
│   │   ├── report.js            # Relatórios e métricas
│   │   ├── settings.js          # Perfil, notificações e backup
│   ├── index.html              # Tela principal de tarefas
│   ├── outra.html              # Tela de relatório
│   ├── notificacoes.html       # Tela de configurações
│   └── lib/                    # Bibliotecas do Framework7 e jQuery
├── local-plugins/              # Plugins locais do Cordova
├── platforms/                  # Arquivos gerados para Android
├── plugins/                    # Plugins instalados pelo Cordova
└── package-lock.json           # Arquivo de bloqueio de dependências do npm
```

## Pré-requisitos

Para compilar e executar o projeto, você precisará de:

- Node.js
- npm
- Apache Cordova
- Android SDK (para compilação no Android)
- Java JDK
- Emulador Android ou dispositivo físico conectado

## Instalação

1. Clone o repositório:

```bash
git clone https://github.com/hibiscotropical/BlueDay.git
cd BlueDay
```

2. Instale as dependências:

```bash
npm install
```

3. Adicione a plataforma Android:

```bash
npx cordova platform add android
```

4. Compile o app:

```bash
npx cordova build android
```

5. Execute o app em um emulador ou dispositivo:

```bash
npx cordova run android
```

## Como usar

1. Abra o aplicativo.
2. Na tela inicial, escolha o dia desejado no calendário.
3. Adicione suas tarefas e defina os horários de realização. Para tarefas padrão, configure também os dias da semana.
4. Marque cada tarefa como concluída quando necessário.
5. Acesse o painel de relatórios para acompanhar o desempenho.
6. Crie metas e vincule tarefas regulares para acompanhar o progresso de cada ocorrência concluída; ações pontuais também podem ser adicionadas à meta.
7. Configure as notificações e personalize o perfil do usuário na seção de configurações.
8. Faça backup dos dados sempre que quiser preservar informações importantes.

## Segurança e privacidade

O Blue Day armazena os dados localmente no navegador do dispositivo, por meio do Web Storage (`localStorage`). Isso permite que o app funcione sem infraestrutura externa ou backend.

O backup exportado é protegido por criptografia, e a importação exige a senha correta para restaurar o conteúdo. Ainda assim, a aplicação foi projetada para uso local e não depende de um servidor para seu funcionamento principal.

## Observações

- O aplicativo foi pensado como uma ferramenta pessoal de organização e produtividade.
- As tarefas podem ser organizadas por data e horário, enquanto as tarefas padrão permitem configurar dias e horários recorrentes, facilitando o planejamento da rotina.
- O mecanismo de backup foi implementado para reduzir o risco de perda de dados locais.
- A interface foi adaptada ao uso em dispositivos móveis, no formato de um aplicativo híbrido.

## Licença

Este projeto está licenciado sob a Apache License 2.0.

## Autor

Hibisco Tropical
