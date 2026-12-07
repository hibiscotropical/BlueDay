(function () {
  var languageStorageKey = 'day-list-settings';
  var textOriginals = new WeakMap();
  var attributeOriginals = new WeakMap();
  var translations = {
    'Inicial': 'Home',
    'Relatório': 'Report',
    'Metas': 'Goals',
    'Configurações': 'Settings',
    'Lista de Tarefas': 'Task List',
    'Pesquisar tarefas': 'Search tasks',
    'Calendário de tarefas': 'Task calendar',
    'Mês anterior': 'Previous month',
    'Próximo mês': 'Next month',
    'Dias do mês': 'Days of the month',
    'Tarefas do dia': 'Tasks for the day',
    'Terça-feira, 24': 'Tuesday, 24',
    'Você tem 0 tarefas pendentes': 'You have 0 pending tasks',
    'Tudo limpo por aqui!': 'All clear!',
    'Nenhuma tarefa para hoje.': 'No tasks for today.',
    'Aproveite seu dia livre ou planeje': 'Enjoy your day off or plan',
    'algo novo.': 'something new.',
    'Seja honesto consigo mesmo ao marcar suas tarefas diárias como concluídas.': 'Be honest with yourself when marking your daily tasks as complete.',
    'Adicionar tarefa': 'Add task',
    'Relatório mensal': 'Monthly report',
    'Dias do mês. Deslize para os lados para mudar o mês.': 'Days of the month. Swipe to change the month.',
    'Congelamentos disponíveis': 'Available streak freezes',
    'Congelamentos:': 'Streak freezes:',
    'Resumo de atividade': 'Activity summary',
    'Dias concluídos na semana': 'Days completed this week',
    'Série Atual': 'Current streak',
    'Frequência semanal por dia': 'Weekly frequency by day',
    'Os sete dias entram no cálculo; o número sob cada coluna indica tarefas concluídas/previstas. Dias sem planejamento ou com tarefas pendentes contam como não concluídos.': 'All seven days count toward the total; the number below each column shows completed/planned tasks. Unplanned days and days with pending tasks count as incomplete.',
    'Gráfico de frequência de cada dia da semana': 'Frequency chart for each day of the week',
    'Mensagem motivacional': 'Motivational message',
    'Seus próximos passos': 'Your next steps',
    'Defina o que deseja alcançar e acompanhe seu progresso.': 'Set a goal and track your progress.',
    'Suas metas': 'Your goals',
    'Você ainda não tem metas': 'You have no goals yet',
    'Crie uma meta, vincule tarefas regulares e acompanhe cada ocorrência concluída.': 'Create a goal, link recurring tasks, and track each completed occurrence.',
    'Nova meta': 'New goal',
    'Conta': 'Account',
    'Nome do Usuário': 'User Name',
    'Editar Perfil': 'Edit Profile',
    'Nome de usuário': 'Username',
    'Escolha um avatar': 'Choose an avatar',
    'Salvar perfil': 'Save profile',
    'Excluir dados da conta': 'Delete account data',
    'Opções de configuração': 'Settings options',
    'Aparência': 'Appearance',
    'Tema do aplicativo': 'App theme',
    'Claro': 'Light',
    'Escuro': 'Dark',
    'Idioma': 'Language',
    'Idioma da interface': 'Interface language',
    'Português': 'Portuguese',
    'Notificações': 'Notifications',
    'Lembretes de tarefas': 'Task reminders',
    'Enviado todos os dias às 9h.': 'Sent every day at 9:00 AM.',
    'Tarefas com prazo recebem um alerta sonoro 15 minutos antes do término.': 'Tasks with a deadline receive a sound alert 15 minutes before they are due.',
    'Resumo diário': 'Daily summary',
    'Enviado todos os dias às 20h. Abra o app para consultar as tarefas concluídas e pendentes.': 'Sent every day at 8:00 PM. Open the app to review completed and pending tasks.',
    'Testar notificação': 'Test notification',
    'Sincronização & Backup': 'Sync & Backup',
    'Novos backups são exportados como arquivos .enc e protegidos com AES-GCM; qualquer alteração no conteúdo será detectada na restauração.': 'New backups are exported as .enc files and protected with AES-GCM; any changes to the contents will be detected during restore.',
    'Senha obrigatória para exportar': 'Password required to export',
    'Backups .enc precisam da senha. Backups JSON de versões anteriores, sem criptografia, continuam compatíveis: deixe a senha em branco. Avatares antigos fora da galeria serão substituídos pelo avatar padrão. Arquivos de backup devem ter até 10 MB.': 'The password is required for .enc backups. Unencrypted JSON backups from older versions are still supported; leave the password blank. Old avatars not in the gallery will be replaced with the default avatar. Backup files must be 10 MB or smaller.',
    'Exportar backup': 'Export backup',
    'Restaurar backup': 'Restore backup',
    'Sobre o aplicativo': 'About the app',
    'Como utilizar:': 'How to use:',
    'Criar tarefas:': 'Create tasks:',
    'Toque no botão': 'Tap the',
    'flutuante no canto inferior. Escolha entre': 'floating button at the bottom. Choose between',
    'Diária': 'Daily',
    '(tarefa pontual para o dia) ou': '(a one-time task for the day) or',
    '(tarefa recorrente).': '(a recurring task).',
    'Tarefas Recorrentes:': 'Recurring tasks:',
    'Ao escolher a opção': 'When you choose',
    'você pode configurar a repetição por dias da semana, dias do mês (1 a 31) ou meses específicos.': 'you can repeat it on days of the week, days of the month (1–31), or specific months.',
    'Metas:': 'Goals:',
    'Vincule uma tarefa regular a uma meta ou adicione ações em datas escolhidas. Ao selecionar a foto, escolha o formato, ajuste o zoom e arraste para definir o enquadramento. O progresso aumenta assim que uma ocorrência prevista até o prazo é concluída.': 'Link a recurring task to a goal or add actions on selected dates. When choosing a photo, select its aspect ratio, adjust the zoom, and drag to frame it. Progress updates as soon as a planned occurrence is completed.',
    'Lembretes Automáticos:': 'Automatic reminders:',
    'Ao definir um horário ou prazo de término, o aplicativo envia uma notificação com som 15 minutos antes.': 'When you set a start time or deadline, the app sends a sound notification 15 minutes beforehand.',
    'Marcar Conclusão:': 'Marking tasks complete:',
    'Para manter a precisão do seu histórico, tarefas só podem ser marcadas como concluídas no dia atual.': 'To keep your history accurate, tasks can only be marked complete on the current day.',
    'Editar e Excluir:': 'Edit and delete:',
    'Toque sobre a tarefa para editá-la ou no ícone da lixeira para remover. Para tarefas padrão, você escolhe se deseja remover apenas daquele dia ou apagar todas as repetições futuras.': 'Tap a task to edit it or the trash icon to delete it. For recurring tasks, choose whether to remove only that day or all future occurrences.',
    'Abrir menu': 'Open menu',
    'Fotos de perfil': 'Profile photos',
    'Escolha uma foto': 'Choose a photo',
    'Editar perfil': 'Edit profile',
    'Cancelar': 'Cancel',
    'Salvar': 'Save',
    'Foto de {name}': 'Photo of {name}',
    'Avatar de gato': 'Cat avatar',
    'Avatar de raposa': 'Fox avatar',
    'Avatar de robô verde': 'Green robot avatar',
    'Avatar de pinguim': 'Penguin avatar',
    'Avatar de panda': 'Panda avatar',
    'Avatar de robô roxo': 'Purple robot avatar',
    'Avatar de coruja': 'Owl avatar',
    'Avatar de hipopótamo': 'Hippopotamus avatar',
    'O título da tarefa': 'Task title',
    'O título da tarefa padrão': 'Recurring task title',
    'O título da meta': 'Goal title',
    'O nome do perfil': 'The profile name',
    '{label} não pode ficar vazio.': '{label} cannot be empty.',
    '{label} deve ter no máximo {maxLength} caracteres.': '{label} must be no more than {maxLength} characters.',
    'Lembrete de tarefas': 'Task reminder',
    'Confira as tarefas planejadas para hoje.': 'Check the tasks planned for today.',
    'Seu resumo de hoje está pronto. Abra o Blue Day para conferir suas tarefas concluídas e pendentes.': 'Your daily summary is ready. Open Blue Day to review completed and pending tasks.',
    'Notificações do Blue Day': 'Blue Day notifications',
    'Teste do Blue Day': 'Blue Day test',
    'Excluir dados da conta?': 'Delete account data?',
    'Esta ação apagará permanentemente as tarefas, o perfil e as configurações salvas neste dispositivo. Não é possível desfazê-la.': 'This will permanently delete the tasks, profile, and settings saved on this device. This cannot be undone.',
    'Você tem {count} tarefa pendente': 'You have {count} pending task',
    'Você tem {count} tarefas pendentes': 'You have {count} pending tasks',
    'Você pode planejar tarefas para este dia, mas só poderá marcá-las como concluídas quando ele chegar.': 'You can plan tasks for this day, but you can only mark them complete when the day arrives.',
    'Tarefas de dias anteriores não podem ser marcadas como concluídas.': 'Tasks from previous days cannot be marked complete.',
    'Escolha como deseja planejar sua tarefa.': 'Choose how you want to plan your task.',
    'Regular': 'Recurring',
    'Tarefa de meta': 'Goal task',
    'Não foi possível carregar suas metas salvas.': 'Could not load your saved goals.',
    'Crie uma meta antes de adicionar uma tarefa de meta.': 'Create a goal before adding a goal task.',
    'Escolha a meta desta ação.': 'Choose a goal for this action.',
    'Dom': 'Sun',
    'Seg': 'Mon',
    'Ter': 'Tue',
    'Qua': 'Wed',
    'Qui': 'Thu',
    'Sex': 'Fri',
    'Sáb': 'Sat',
    'Jan': 'Jan',
    'Fev': 'Feb',
    'Mar': 'Mar',
    'Abr': 'Apr',
    'Mai': 'May',
    'Jun': 'Jun',
    'Jul': 'Jul',
    'Ago': 'Aug',
    'Set': 'Sep',
    'Out': 'Oct',
    'Nov': 'Nov',
    'Dez': 'Dec',
    'Data planejada da ação': 'Planned action date',
    'Tarefa': 'Task',
    'Digite o nome da tarefa': 'Enter a task name',
    'Descrição': 'Description',
    'Notas ou detalhes da tarefa': 'Notes or task details',
    'Início (Horário)': 'Start time',
    'Prazo (Término)': 'Deadline (end time)',
    'Prioridade': 'Priority',
    'Baixa (Verde)': 'Low (Green)',
    'Média (Amarelo)': 'Medium (Yellow)',
    'Alta (Vermelho)': 'High (Red)',
    'Frequência da Repetição': 'Repeat frequency',
    'Dias da semana': 'Days of the week',
    'Meses do ano': 'Months of the year',
    'Editar tarefa': 'Edit task',
    'Nova tarefa de meta': 'New goal task',
    'Nova tarefa padrão': 'New recurring task',
    'Nova tarefa': 'New task',
    'Digite o nome da tarefa antes de salvar.': 'Enter a task name before saving.',
    'Escolha uma data entre hoje e o prazo da meta.': 'Choose a date between today and the goal deadline.',
    'Não foi possível identificar a meta desta tarefa.': 'Could not identify the goal for this task.',
    'Selecione pelo menos um dia da semana.': 'Select at least one day of the week.',
    'Selecione pelo menos um dia do mês.': 'Select at least one day of the month.',
    'Selecione pelo menos um mês do ano.': 'Select at least one month of the year.',
    'Digite o nome ou parte da tarefa:': 'Enter all or part of the task name:',
    'Pesquisa': 'Search',
    'Nenhuma tarefa encontrada.': 'No tasks found.',
    'Resultados da pesquisa': 'Search results',
    'As tarefas só podem ser marcadas como concluídas no dia atual.': 'Tasks can only be marked complete on the current day.',
    'Tarefas de dias anteriores não podem ser editadas.': 'Tasks from previous days cannot be edited.',
    'Excluir ou Editar': 'Delete or edit',
    'O que deseja fazer com a tarefa padrão "{title}"?': 'What would you like to do with the recurring task "{title}"?',
    'Somente deste dia': 'This day only',
    'Todas as repetições': 'All occurrences',
    'Tem certeza de que deseja excluir a tarefa "{title}"?': 'Are you sure you want to delete the task "{title}"?',
    'Atualize o prazo da meta antes de planejar novas ações.': 'Update the goal deadline before planning new actions.',
    'AÇÃO DE META': 'GOAL ACTION',
    'Ação que conta para o progresso da meta': 'Action that counts toward goal progress',
    'Tarefa regular vinculada a uma meta; esta ocorrência conta para o progresso': 'Recurring task linked to a goal; this occurrence counts toward progress',
    'REGULAR': 'RECURRING',
    'Tarefa regular': 'Recurring task',
    'BAIXA': 'LOW',
    'MEDIA': 'MEDIUM',
    'MÉDIA': 'MEDIUM',
    'ALTA': 'HIGH',
    'Até': 'Until',
    'Day List - Planejamento Diário': 'Day List - Daily Planner',
    'Bom dia! Abra o aplicativo para consultar suas tarefas de hoje.': 'Good morning! Open the app to check today’s tasks.',
    'Day List - Resumo do Dia': 'Day List - Daily Summary',
    'Boa noite! Abra o aplicativo para conferir suas tarefas concluídas e pendentes.': 'Good evening! Open the app to review your completed and pending tasks.',
    'Lembretes e avisos gerais do aplicativo.': 'General app reminders and alerts.',
    'Lembrete de tarefa: {title}': 'Task reminder: {title}',
    'Atenção! O prazo encerra às {time}.': 'Heads up! The deadline is at {time}.',
    'Sua tarefa começa às {time}.': 'Your task starts at {time}.',
    'Alertas de prazo': 'Deadline alerts',
    'Avisos sonoros antes do término das tarefas.': 'Sound alerts before tasks are due.',
    'Não foi possível salvar a tarefa padrão.': 'Could not save the recurring task.',
    'Não é possível adicionar tarefas a dias anteriores.': 'Tasks cannot be added to past days.',
    'Ex.: 08:00': 'e.g. 8:00 AM',
    'Ex.: 13:00': 'e.g. 1:00 PM',
    'Feito': 'Done',
    'Pendente': 'Pending',
    'Futuro': 'Upcoming',
    'Sem plano': 'Unplanned',
    'Visão Geral: {month} {year}': 'Overview: {month} {year}',
    'Cada pequeno passo da sua rotina fortalece sua sequência.': 'Every small step in your routine strengthens your streak.',
    'Planeje pequenas metas para sua rotina e cada semana será uma nova oportunidade de avançar.': 'Set small goals for your routine and make each week a new opportunity to move forward.',
    'Parabéns, você concluiu {completed} de {total} dias da semana ({rate}%) e ganhou 1 congelamento para proteger sua sequência!': 'Congratulations! You completed {completed} of {total} days this week ({rate}%) and earned 1 freeze to protect your streak!',
    'Parabéns, você concluiu {completed} de {total} dias da semana ({rate}%) e o congelamento desta semana já foi creditado à sua sequência!': 'Congratulations! You completed {completed} of {total} days this week ({rate}%) and this week’s freeze has already been added to your streak!',
    'Você concluiu {completed} de {total} dias da semana ({rate}%); para ganhar o congelamento, é necessário superar 80% de frequência.': 'You completed {completed} of {total} days this week ({rate}%); you need to exceed 80% attendance to earn a freeze.',
    'Nenhuma atividade neste mês': 'No activity this month',
    'Seu relatório começa com uma tarefa': 'Your report starts with a task',
    'Escolha outro mês no calendário ou adicione uma tarefa.': 'Choose another month on the calendar or add a task.',
    'Adicione uma tarefa para começar a acompanhar seu progresso.': 'Add a task to start tracking your progress.',
    'Digite a tarefa para este dia:': 'Enter a task for this day:',
    'A tarefa deve ter no máximo {max} caracteres.': 'The task must be no more than {max} characters.',
    'Não foi possível salvar a tarefa.': 'Could not save the task.',
    'Não foi possível carregar os dados do relatório salvos neste dispositivo.': 'Could not load the report data saved on this device.',
    'Não foi possível calcular a frequência da sua rotina.': 'Could not calculate your routine frequency.',
    'Não é possível inicializar os componentes do relatório.': 'Could not initialize the report components.',
    'Não foi possível inicializar os componentes do relatório.': 'Could not initialize the report components.',
    'Dia planejado e concluído.': 'Planned and completed day.',
    'Dia planejado, mas não concluído.': 'Planned but incomplete day.',
    'Dia futuro planejado.': 'Future day is planned.',
    'Dia futuro.': 'Future day.',
    'Dia não planejado; conta como não concluído.': 'Unplanned day; counts as incomplete.',
    '{completed} de {total} tarefas concluídas.': '{completed} of {total} tasks completed.',
    'Nenhuma tarefa planejada': 'No tasks planned',
    '0 de 0 tarefas concluídas.': '0 of 0 tasks completed.',
    '{count} de {total} tarefas concluídas.': '{count} of {total} tasks completed.',
    'Prazo: {date}': 'Deadline: {date}',
    '{completed} de {total} tarefa prevista concluída': '{completed} of {total} planned task completed',
    '{completed} de {total} tarefas previstas concluídas': '{completed} of {total} planned tasks completed',
    'Nenhuma tarefa prevista até o prazo. Vincule uma tarefa regular ou adicione ações à meta.': 'No tasks planned before the deadline. Link a recurring task or add goal actions.',
    'Tarefa regular: {title}': 'Recurring task: {title}',
    'Criar tarefa regular': 'Create recurring task',
    'Adicionar ação à meta': 'Add goal action',
    'Editar': 'Edit',
    'Excluir': 'Delete',
    'Excluir tarefa': 'Delete task',
    'Baixa': 'Low',
    'Média': 'Medium',
    'Alta': 'High',
    'Nome da meta': 'Goal name',
    'Ex.: Correr minha primeira prova': 'e.g. Run my first race',
    'O que você quer alcançar?': 'What do you want to achieve?',
    'Quero alcançar até': 'I want to achieve this by',
    'Foto da meta (opcional)': 'Goal photo (optional)',
    'Escolha o formato e ajuste o enquadramento antes de salvar.': 'Choose a format and adjust the framing before saving.',
    'Formato do recorte': 'Crop format',
    'Quadrado (1:1)': 'Square (1:1)',
    'Paisagem (4:3)': 'Landscape (4:3)',
    'Retrato (3:4)': 'Portrait (3:4)',
    'Área do recorte. Arraste a foto ou use as setas do teclado para ajustar.': 'Crop area. Drag the photo or use the arrow keys to adjust it.',
    'Zoom': 'Zoom',
    'Arraste a foto para escolher o enquadramento. O recorte será salvo com até 640 px.': 'Drag the photo to frame it. The crop will be saved at up to 640 px.',
    'Cancelar ajuste': 'Cancel adjustment',
    'Remover foto': 'Remove photo',
    'Editar meta': 'Edit goal',
    'Prévia da foto da meta': 'Goal photo preview',
    'Foto da meta: {title}': 'Goal photo: {title}',
    'Progresso da meta': 'Goal progress',
    'Não foi possível carregar suas metas e tarefas regulares salvas.': 'Could not load your saved goals and recurring tasks.',
    'Abra a tela de tarefas e tente novamente.': 'Open the tasks screen and try again.',
    'Digite o nome da meta antes de salvar.': 'Enter a goal name before saving.',
    'Aguarde o carregamento da foto antes de salvar.': 'Wait for the photo to finish loading before saving.',
    'Escolha um prazo válido, igual ou posterior à criação da meta.': 'Choose a valid deadline on or after the goal creation date.',
    'A foto ajustada ficou muito grande. Reduza o zoom e tente novamente.': 'The adjusted photo is too large. Reduce the zoom and try again.',
    'Não foi possível ajustar esta foto. Escolha outra imagem e tente novamente.': 'Could not adjust this photo. Choose another image and try again.',
    'Escolha uma imagem válida de até 8 MB.': 'Choose a valid image up to 8 MB.',
    'Não foi possível abrir esta imagem.': 'Could not open this image.',
    'Não foi possível ler o arquivo da imagem.': 'Could not read the image file.',
    'Deseja excluir a meta "{title}" e todas as ações e tarefas regulares vinculadas?': 'Delete the goal "{title}" and all linked actions and recurring tasks?',
    'Excluir meta': 'Delete goal',
    'Sem descrição.': 'No description.',
    'Não foi possível salvar a meta. Verifique o espaço disponível no dispositivo.': 'Could not save the goal. Check the available space on your device.',
    'Não foi possível concluir a exclusão da meta e das tarefas relacionadas.': 'Could not delete the goal and its related tasks.',
    'é um gerenciador de tarefas diárias focado em produtividade e organização pessoal. Com ele, você planeja suas rotinas diárias e acompanha o progresso em um calendário dinâmico.': 'is a daily task manager focused on productivity and personal organization. Plan your daily routines and track your progress with a dynamic calendar.',
    'Uma palavra-passe será solicitada ao exportar. Crie uma senha de pelo menos 8 caracteres.': 'You will be prompted for a password when exporting. Create a password with at least 8 characters.',
    'Escolher foto de perfil {number}': 'Choose profile photo {number}',
    'Não foi possível ler as configurações salvas neste dispositivo.': 'Could not read the settings saved on this device.',
    'Não foi possível salvar as configurações. Verifique o espaço disponível no dispositivo.': 'Could not save the settings. Check the available space on your device.',
    'Não foi possível salvar o perfil. Verifique o espaço disponível no dispositivo.': 'Could not save the profile. Check the available space on your device.',
    'Uma tarefa no backup está inválida.': 'A task in the backup is invalid.',
    'Uma tarefa de meta no backup está inválida.': 'A goal task in the backup is invalid.',
    'O horário de uma tarefa no backup está inválido.': 'A task time in the backup is invalid.',
    'As tarefas padrão no backup estão inválidas.': 'The recurring tasks in the backup are invalid.',
    'Uma tarefa padrão no backup está inválida.': 'A recurring task in the backup is invalid.',
    'Uma tarefa padrão precisa ter pelo menos um dia válido.': 'A recurring task must have at least one valid day.',
    'Uma tarefa padrão precisa ter pelo menos um dia do mês válido.': 'A recurring task must have at least one valid day of the month.',
    'O período de uma tarefa padrão no backup está inválido.': 'The date range for a recurring task in the backup is invalid.',
    'O perfil no backup está inválido.': 'The profile in the backup is invalid.',
    'Este dispositivo não oferece suporte à Web Crypto API necessária para proteger o backup.': 'This device does not support the Web Crypto API required to protect the backup.',
    'O arquivo de backup criptografado está inválido.': 'The encrypted backup file is invalid.',
    'O arquivo selecionado não é um backup criptografado compatível.': 'The selected file is not a compatible encrypted backup.',
    'Digite a senha escolhida ao exportar este backup.': 'Enter the password chosen when exporting this backup.',
    'Senha incorreta ou arquivo de backup danificado.': 'Incorrect password or damaged backup file.',
    'Não foi possível abrir o campo da senha do backup neste dispositivo.': 'Could not open the backup password field on this device.',
    'O Android não conseguiu agendar a notificação de teste.': 'Android could not schedule the test notification.',
    'O Android não confirmou o agendamento da notificação de teste.': 'Android did not confirm the test notification schedule.',
    'As notificações só podem ser ativadas no aplicativo instalado, pois é necessário solicitar permissão ao dispositivo.': 'Notifications can only be enabled in the installed app because permission must be requested from the device.',
    'A permissão para notificações não foi concedida. Você pode autorizá-la nas configurações do dispositivo.': 'Notification permission was not granted. You can allow it in your device settings.',
    'Não foi possível acessar os dados atuais para restaurar o backup.': 'Could not access the current data to restore the backup.',
    'Não foi possível descriptografar ou validar o backup.': 'Could not decrypt or validate the backup.',
    'Não foi possível inicializar as configurações da conta.': 'Could not initialize the account settings.',
    'Uma data de tarefa no backup está inválida.': 'A task date in the backup is invalid.',
    'As tarefas antigas no backup estão inválidas.': 'The legacy tasks in the backup are invalid.',
    'As metas no backup estão inválidas.': 'The goals in the backup are invalid.',
    'Uma meta no backup está inválida.': 'A goal in the backup is invalid.',
    'Backup salvo em {path}.': 'Backup saved to {path}.',
    'Não foi possível apagar os dados da conta.': 'Could not delete the account data.',
    'Os dados locais da conta foram apagados.': 'The account data was deleted from this device.',
    'A restauração substituirá tarefas, configurações e perfil salvos neste dispositivo.': 'Restoring will replace the tasks, settings, and profile saved on this device.',
    'O backup foi restaurado.': 'The backup was restored.',
    'Digite a senha usada ao exportar este backup.': 'Enter the password used to export this backup.',
    'Senha do backup': 'Backup password',
    'Não foi possível ler o arquivo de backup.': 'Could not read the backup file.',
    'O arquivo de backup é inválido.': 'The backup file is invalid.',
    'O arquivo de backup deve ter no máximo 10 MB.': 'The backup file must be no larger than 10 MB.',
    'Não foi possível restaurar o backup. Os dados anteriores foram preservados quando possível.': 'Could not restore the backup. Previous data was preserved where possible.',
    'O arquivo selecionado não é um backup compatível.': 'The selected file is not a compatible backup.',
    'As configurações no backup estão inválidas.': 'The settings in the backup are invalid.',
    'Crie uma palavra-passe forte para proteger este backup. Precisará dela para restaurar os dados.': 'Create a strong password to protect this backup. You will need it to restore your data.',
    'Proteger Backup': 'Protect backup',
    'A palavra-passe deve ter pelo menos 8 caracteres.': 'The password must be at least 8 characters long.',
    'Não foi possível aceder aos dados para criar o backup.': 'Could not access the data to create the backup.',
    'O backup gerado excede o limite de 10 MB. Reduza os dados salvos e tente novamente.': 'The backup exceeds the 10 MB limit. Reduce the saved data and try again.',
    'Não foi possível encriptar o backup.': 'Could not encrypt the backup.',
    'O teste de notificações só funciona no aplicativo Android instalado.': 'Notification testing is only available in the installed Android app.',
    'A permissão para notificações não foi concedida. Autorize-a nas configurações do dispositivo e tente novamente.': 'Notification permission was not granted. Allow it in your device settings and try again.',
    'As notificações do aplicativo estão funcionando.': 'App notifications are working.',
    'Teste agendado. A notificação deve aparecer em até 5 segundos.': 'Test scheduled. The notification should appear within 5 seconds.',
    'Não foi possível agendar a notificação de teste neste dispositivo.': 'Could not schedule a test notification on this device.',
    'Não foi possível desativar a notificação neste dispositivo.': 'Could not turn off the notification on this device.',
    'Não foi possível agendar a notificação neste dispositivo.': 'Could not schedule the notification on this device.',
    'Idioma atualizado.': 'Language updated.'
  };

  function getLanguage() {
    try {
      var stored = window.localStorage.getItem(languageStorageKey);
      var settings = stored ? JSON.parse(stored) : null;
      return settings && settings.language === 'pt' ? 'pt' : 'en';
    } catch (error) {
      return 'en';
    }
  }

  function translate(key, values) {
    var message = getLanguage() === 'en' ? (translations[key] || key) : key;
    if (!values) return message;
    return message.replace(/\{([a-z]+)\}/gi, function (match, name) {
      return Object.prototype.hasOwnProperty.call(values, name) ? String(values[name]) : match;
    });
  }

  function translateNode(node, language) {
    if (!textOriginals.has(node)) textOriginals.set(node, node.nodeValue);
    var original = textOriginals.get(node);
    var trimmed = original.trim();
    var replacement = language === 'en' ? translations[trimmed] : trimmed;
    if (!replacement) return;
    var leading = original.match(/^\s*/)[0];
    var trailing = original.match(/\s*$/)[0];
    node.nodeValue = leading + replacement + trailing;
  }

  function translateAttribute(element, attribute, language) {
    if (!attributeOriginals.has(element)) attributeOriginals.set(element, {});
    var originals = attributeOriginals.get(element);
    if (!Object.prototype.hasOwnProperty.call(originals, attribute)) {
      originals[attribute] = element.getAttribute(attribute);
    }
    var original = originals[attribute];
    var replacement = language === 'en' ? translations[original] : original;
    if (replacement && replacement !== element.getAttribute(attribute)) {
      element.setAttribute(attribute, replacement);
    }
  }

  function skipTextNode(node) {
    var parent = node.parentElement;
    if (!parent || /^(SCRIPT|STYLE|TEXTAREA|INPUT)$/.test(parent.tagName)) return true;
    return !!parent.closest('.task-title, .task-description, .goal-title, .goal-description, .goal-routine-name, [data-profile-name]');
  }

  window.getAppLanguage = getLanguage;
  window.getAppLocale = function () {
    return getLanguage() === 'en' ? 'en-US' : 'pt-BR';
  };
  window.t = translate;
  window.applyAppLanguage = function (root) {
    var language = getLanguage();
    var scope = root && root.querySelectorAll ? root : document;
    document.documentElement.lang = language === 'en' ? 'en' : 'pt-BR';

    var walker = document.createTreeWalker(scope, 4);
    var node;
    while ((node = walker.nextNode())) {
      if (!skipTextNode(node)) translateNode(node, language);
    }

    var elements = scope.querySelectorAll('*');
    if (scope.nodeType === 1) {
      translateAttribute(scope, 'aria-label', language);
      translateAttribute(scope, 'placeholder', language);
      translateAttribute(scope, 'title', language);
      translateAttribute(scope, 'alt', language);
    }
    elements.forEach(function (element) {
      ['aria-label', 'placeholder', 'title', 'alt'].forEach(function (attribute) {
        if (element.hasAttribute(attribute)) translateAttribute(element, attribute, language);
      });
    });
  };

  window.applyAppLanguage();
})();
