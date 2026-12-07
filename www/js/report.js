(function () {
  function t(message, values) {
    return window.t ? window.t(message, values) : message;
  }

  function appLocale() {
    return window.getAppLocale ? window.getAppLocale() : 'pt-BR';
  }

  window.initializeReport = function (pageElement) {
    var page = pageElement && pageElement.el ? pageElement.el : pageElement;
    var pageRoot = page && page.matches && page.matches('.report-page')
      ? page
      : page && page.querySelector('.report-page');

    if (!pageRoot || pageRoot.dataset.reportInitialized === 'true') {
      return;
    }

    var monthTitle = pageRoot.querySelector('.report-month-title');
    var calendarGrid = pageRoot.querySelector('.report-calendar-grid');
    var emptyState = pageRoot.querySelector('.report-empty-state');
    var emptyTitle = pageRoot.querySelector('.report-empty-title');
    var emptyMessage = pageRoot.querySelector('.report-empty-message');
    var emptyAddButton = pageRoot.querySelector('.report-empty-add-button');
    var stats = pageRoot.querySelector('.report-stats');
    var feedback = pageRoot.querySelector('.report-feedback');
    var completedCount = pageRoot.querySelector('.report-completed-count');
    var completedTotal = pageRoot.querySelector('.report-completed-total');
    var progressRing = pageRoot.querySelector('.report-progress-ring');
    var streakCount = pageRoot.querySelector('.report-streak-count');
    var weekChart = pageRoot.querySelector('.report-week-chart');
    var weekChartGrid = pageRoot.querySelector('.report-week-chart-grid');
    var performanceMessage = pageRoot.querySelector('.report-performance-message');
    var freezeCountElement = pageRoot.querySelector('.report-freeze-count');
    var freezesContainer = pageRoot.querySelector('.report-freezes'); // NOVO ELEMENTO HTML

    if (!monthTitle || !calendarGrid || !emptyState || !emptyTitle ||
        !emptyMessage || !emptyAddButton || !stats || !feedback || !completedCount ||
        !completedTotal || !progressRing || !streakCount || !weekChart || !weekChartGrid ||
        !performanceMessage) {
      throw new Error(t('Não foi possível inicializar os componentes do relatório.'));
    }

    pageRoot.dataset.reportInitialized = 'true';
    var storagePrefix = 'day-list-tasks:';
    var recurringStorageKey = 'day-list-recurring-tasks';
    var freezeStorageKey = 'day-list-freezes'; // CHAVE DE CONGELAMENTOS
    var freezeAwardLogKey = 'day-list-freeze-awards'; // Evitar dar 2 congelamentos na mesma semana
    var maxTaskTitleLength = 200;
    var today = new Date();
    today.setHours(0, 0, 0, 0);
    var dayRolloverTimer = null;
    var visibleMonth = new Date(today.getFullYear(), today.getMonth(), 1);
    var selectedDate = new Date(today);
    var tasksByDate = loadReportTasks();
    var activityStartDate = getActivityStartDate();
    var routineLoadErrorShown = false;

    function padNumber(number) {
      return String(number).padStart(2, '0');
    }

    function getDateKey(date) {
      return date.getFullYear() + '-' + padNumber(date.getMonth() + 1) + '-' + padNumber(date.getDate());
    }

    function getActivityStartDate() {
      var firstDateKey = Object.keys(tasksByDate).filter(function (dateKey) {
        if (dateKey > getDateKey(today) || !tasksByDate[dateKey].length) {
          return false;
        }
        var parts = dateKey.split('-').map(Number);
        var date = new Date(parts[0], parts[1] - 1, parts[2]);
        return getDateKey(date) === dateKey;
      }).sort()[0];

      if (!firstDateKey) {
        return new Date(today);
      }
      var parts = firstDateKey.split('-').map(Number);
      return new Date(parts[0], parts[1] - 1, parts[2]);
    }

    function getMonthTitle(date) {
      var month = new Intl.DateTimeFormat(appLocale(), { month: 'long' }).format(date);
      return t('Visão Geral: {month} {year}', {
        month: month.charAt(0).toLocaleUpperCase(appLocale()) + month.slice(1),
        year: date.getFullYear()
      });
    }

    function sanitizeTaskTitle(title) {
      return title.replace(/[\u0000-\u001f\u007f-\u009f]/g, '').trim().slice(0, maxTaskTitleLength);
    }

    function loadReportTasks() {
      var tasks = {};
      var changedFutureTasks = false;
      var todayKey = getDateKey(today);

      try {
        for (var index = 0; index < window.localStorage.length; index += 1) {
          var key = window.localStorage.key(index);
          if (!key || key.indexOf(storagePrefix) !== 0) continue;

          var dateKey = key.slice(storagePrefix.length);
          var entries = JSON.parse(window.localStorage.getItem(key));
          if (!/^\d{4}-\d{2}-\d{2}$/.test(dateKey) || !Array.isArray(entries)) continue;

          var changedDay = false;
          tasks[dateKey] = entries.map(function (entry) {
            if (typeof entry === 'string') return { title: sanitizeTaskTitle(entry), completed: false };
            if (!entry || typeof entry.title !== 'string' || typeof entry.completed !== 'boolean') {
              throw new Error('Os dados de uma tarefa não são válidos.');
            }
            var completed = entry.completed && dateKey <= todayKey;
            if (entry.completed && !completed) {
              changedFutureTasks = true;
              changedDay = true;
            }
            var task = { title: sanitizeTaskTitle(entry.title), completed: completed };
            if (typeof entry.routineId === 'string') {
              task.routineId = entry.routineId;
            }
            return task;
          });
          if (changedDay) window.localStorage.setItem(key, JSON.stringify(tasks[dateKey]));
        }
      } catch (error) {
        app.dialog.alert(t('Não foi possível carregar os dados do relatório salvos neste dispositivo.'));
      }

      if (changedFutureTasks) {
        window.document.querySelectorAll('.task-page').forEach(function (taskPage) {
          taskPage.dispatchEvent(new Event('tasks:refresh'));
        });
      }
      return tasks;
    }

    function loadRecurringRoutines() {
      try {
        var stored = window.localStorage.getItem(recurringStorageKey);
        if (!stored) return [];
        var routines = JSON.parse(stored);
        if (!Array.isArray(routines)) {
          throw new Error('A lista de rotinas salvas não é válida.');
        }
        return routines.filter(function (routine) {
          return routine && typeof routine === 'object' &&
            typeof routine.startDate === 'string';
        });
      } catch (error) {
        console.error('Não foi possível carregar as rotinas para o relatório.', error);
        if (!routineLoadErrorShown) {
          routineLoadErrorShown = true;
          app.dialog.alert(t('Não foi possível calcular a frequência da sua rotina.'));
        }
        return [];
      }
    }

    // --- SISTEMA DE CONGELAMENTO ---
    function getFreezes() {
      return parseInt(window.localStorage.getItem(freezeStorageKey) || '0', 10);
    }

    function setFreezes(count) {
      window.localStorage.setItem(freezeStorageKey, String(count));
      if (freezeCountElement) freezeCountElement.textContent = String(count);
    }

    function hasAwardedFreezeThisWeek(saturdayDateKey) {
      var log = JSON.parse(window.localStorage.getItem(freezeAwardLogKey) || '[]');
      return log.indexOf(saturdayDateKey) !== -1;
    }

    function logFreezeAward(saturdayDateKey) {
      var log = JSON.parse(window.localStorage.getItem(freezeAwardLogKey) || '[]');
      log.push(saturdayDateKey);
      window.localStorage.setItem(freezeAwardLogKey, JSON.stringify(log));
    }
    // --------------------------------

    function isDayComplete(date) {
      var dateKey = getDateKey(date);
      if (dateKey < getDateKey(activityStartDate) || dateKey > getDateKey(today)) return false;
      var dayTasks = tasksByDate[dateKey] || [];
      return dayTasks.length > 0 && dayTasks.every(function (task) { return task.completed; });
    }

    function getMondayOfWeek(date) {
      var monday = new Date(date);
      var daysSinceMonday = (date.getDay() + 6) % 7;
      monday.setDate(date.getDate() - daysSinceMonday);
      return monday;
    }

    function isRoutineScheduledOnDate(routine, date) {
      var dateKey = getDateKey(date);
      if (dateKey < routine.startDate ||
          (routine.endDate && dateKey > routine.endDate) ||
          (Array.isArray(routine.skippedDates) && routine.skippedDates.indexOf(dateKey) !== -1)) {
        return false;
      }

      var months = Array.isArray(routine.months) && routine.months.length
        ? routine.months
        : [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11];
      if (months.indexOf(date.getMonth()) === -1) return false;

      if (routine.repeatType === 'monthday') {
        return Array.isArray(routine.monthdays) &&
          routine.monthdays.indexOf(date.getDate()) !== -1;
      }
      return Array.isArray(routine.weekdays) &&
        routine.weekdays.indexOf(date.getDay()) !== -1;
    }

    function getWeekDays(monday) {
      var weekDays = [];
      for (var day = 0; day < 7; day += 1) {
        var date = new Date(monday);
        date.setDate(monday.getDate() + day);
        if (date.getTime() > today.getTime()) continue;
        weekDays.push(date);
      }
      return weekDays;
    }

    function getFullWeekDays(monday) {
      var weekDays = [];
      for (var day = 0; day < 7; day += 1) {
        var date = new Date(monday);
        date.setDate(monday.getDate() + day);
        weekDays.push(date);
      }
      return weekDays;
    }

    function getWeekAwardKey(date) {
      var saturday = new Date(getMondayOfWeek(date));
      saturday.setDate(saturday.getDate() + 5);
      return getDateKey(saturday);
    }

    function getPlannedDays(weekDays, routines) {
      return weekDays.filter(function (date) {
        var dateKey = getDateKey(date);
        var hasTasks = (tasksByDate[dateKey] || []).length > 0;
        var hasScheduledRoutine = routines.some(function (routine) {
          return isRoutineScheduledOnDate(routine, date);
        });
        return hasTasks || hasScheduledRoutine;
      });
    }

    function getCompletedDays(weekDays) {
      return weekDays.filter(isDayComplete).length;
    }

    function exceedsWeeklyFrequencyThreshold(weekDays, completedDays) {
      return weekDays.length > 0 && completedDays * 100 > weekDays.length * 80;
    }

    function awardFreezeIfEligible(weekDays, completedDays) {
      if (today.getDay() !== 0 || !exceedsWeeklyFrequencyThreshold(weekDays, completedDays)) {
        return false;
      }

      var saturdayKey = getWeekAwardKey(today);
      if (hasAwardedFreezeThisWeek(saturdayKey)) return false;

      setFreezes(getFreezes() + 1);
      logFreezeAward(saturdayKey);
      return true;
    }

    function getCurrentStreak() {
      var streak = 0;
      var date = new Date(today);
      if (!isDayComplete(date)) {
         date.setDate(date.getDate() - 1);
      }
      
      var virtualFreezes = getFreezes();

      while (date.getTime() >= activityStartDate.getTime()) {
        if (!isDayComplete(date)) {
           if (virtualFreezes > 0) {
             virtualFreezes -= 1; // Usa o congelamento
             // O dia é perdoado, streak não aumenta, mas a contagem não zera.
           } else {
             break; // Quebra a sequência
           }
        } else {
          streak += 1;
        }
        date.setDate(date.getDate() - 1);
      }
      return streak;
    }

    function getDayStatus(date) {
      var dateKey = getDateKey(date);
      if (dateKey > getDateKey(today)) return '';
      var dayTasks = tasksByDate[dateKey] || [];
      if (isDayComplete(date)) return 'is-completed';
      if (dayTasks.length > 0) return 'has-pending';
      return '';
    }

    function createDayButton(date) {
      var button = document.createElement('button');
      var isCurrentDay = getDateKey(date) === getDateKey(today);
      var isSelected = getDateKey(date) === getDateKey(selectedDate);

      button.type = 'button';
      button.className = 'report-day ' + getDayStatus(date);
      button.dataset.date = getDateKey(date);
      button.setAttribute('aria-label', new Intl.DateTimeFormat(appLocale(), {
        weekday: 'long', day: 'numeric', month: 'long', year: 'numeric'
      }).format(date));
      button.setAttribute('aria-pressed', String(isSelected));
      if (isCurrentDay) button.classList.add('is-today');
      if (isSelected) button.classList.add('is-selected');
      if (date.getTime() < today.getTime()) button.classList.add('is-elapsed');
      button.textContent = String(date.getDate());

      if (isDayComplete(date)) {
        var fireIcon = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
        fireIcon.setAttribute('class', 'report-day-streak-icon');
        fireIcon.setAttribute('viewBox', '0 0 24 24');
        var iconBacking = document.createElementNS('http://www.w3.org/2000/svg', 'circle');
        iconBacking.setAttribute('cx', '12'); iconBacking.setAttribute('cy', '12'); iconBacking.setAttribute('r', '11');
        iconBacking.setAttribute('fill', '#123b46'); iconBacking.setAttribute('stroke', '#ffffff'); iconBacking.setAttribute('stroke-width', '1.25');
        fireIcon.appendChild(iconBacking);

        var flame = document.createElementNS('http://www.w3.org/2000/svg', 'path');
        flame.setAttribute('fill', '#ff6b1a'); flame.setAttribute('stroke', '#762900'); flame.setAttribute('stroke-width', '0.7'); flame.setAttribute('stroke-linejoin', 'round');
        flame.setAttribute('d', 'M12 3c.55 3.1-.62 5.28-2.44 7.42C8.18 12.05 7 13.5 7 15.2a5 5 0 0 0 10 0c0-2.56-1.36-4.57-3.34-6.82C13.37 8.06 12.44 5.06 12 3Z');
        fireIcon.appendChild(flame);

        var innerFlame = document.createElementNS('http://www.w3.org/2000/svg', 'path');
        innerFlame.setAttribute('fill', '#ffd166');
        innerFlame.setAttribute('d', 'M12.12 12.1c-.12 1.45-.7 2.37-1.45 3.28-.44.54-.67.99-.67 1.47a2.02 2.02 0 0 0 4.04 0c0-.97-.48-1.77-1.27-2.68-.36-.42-.56-1.2-.65-2.07Z');
        fireIcon.appendChild(innerFlame);
        button.appendChild(fireIcon);
      }
      return button;
    }

    function createWeek(dates) {
      var week = document.createElement('div');
      week.className = 'report-week';
      dates.forEach(function (date) {
        if (date) {
          week.appendChild(createDayButton(date));
        } else {
          var emptyCell = document.createElement('span');
          emptyCell.className = 'report-day-placeholder';
          week.appendChild(emptyCell);
        }
      });
      for (var day = 0; day < dates.length - 1; day += 1) {
        if (dates[day] && dates[day + 1] &&
            isDayComplete(dates[day]) && isDayComplete(dates[day + 1])) {
          var streakConnector = document.createElement('span');
          streakConnector.className = 'report-day-streak-connector';
          streakConnector.dataset.startDate = getDateKey(dates[day]);
          streakConnector.dataset.endDate = getDateKey(dates[day + 1]);
          week.appendChild(streakConnector);
        }
      }
      return week;
    }

    function positionStreakConnectors() {
      pageRoot.querySelectorAll('.report-week').forEach(function (week) {
        var weekRect = week.getBoundingClientRect();
        week.querySelectorAll('.report-day-streak-connector').forEach(function (connector) {
          var startButton = week.querySelector('[data-date="' + connector.dataset.startDate + '"]');
          var endButton = week.querySelector('[data-date="' + connector.dataset.endDate + '"]');
          if (!startButton || !endButton || !weekRect.width) {
            connector.hidden = true;
            return;
          }

          var startRect = startButton.getBoundingClientRect();
          var endRect = endButton.getBoundingClientRect();
          var startCenter = startRect.left + startRect.width / 2;
          var endCenter = endRect.left + endRect.width / 2;
          connector.hidden = false;
          connector.style.left = (startCenter - weekRect.left) + 'px';
          connector.style.top = (startRect.top + startRect.height / 2 - weekRect.top) + 'px';
          connector.style.width = (endCenter - startCenter) + 'px';
        });
      });
    }

    function renderWeekChart(monday, routines, plannedDays) {
      weekChartGrid.replaceChildren();

      for (var day = 0; day < 7; day += 1) {
        var date = new Date(monday);
        date.setDate(monday.getDate() + day);
        var dateKey = getDateKey(date);
        var dayTasks = tasksByDate[dateKey] || [];
        var recurringTasks = dayTasks.filter(function (task) { return !!task.routineId; });
        var individualTasks = dayTasks.filter(function (task) { return !task.routineId; });
        var scheduledRoutines = routines.filter(function (routine) {
          return isRoutineScheduledOnDate(routine, date);
        });
        var plannedRecurringCount = Math.max(scheduledRoutines.length, recurringTasks.length);
        var completedRecurringCount = Math.min(plannedRecurringCount, recurringTasks.filter(function (task) {
          return task.completed;
        }).length);
        var totalTaskCount = plannedRecurringCount + individualTasks.length;
        var completedTaskCount = completedRecurringCount + individualTasks.filter(function (task) {
          return task.completed;
        }).length;
        var isPlanned = plannedDays.some(function (plannedDate) {
          return getDateKey(plannedDate) === dateKey;
        });
        var isUpcoming = date.getTime() > today.getTime();
        var isComplete = isDayComplete(date);
        var completionRate = totalTaskCount > 0
          ? Math.round((completedTaskCount / totalTaskCount) * 100)
          : 0;
        var weekday = new Intl.DateTimeFormat(appLocale(), { weekday: 'long' }).format(date);
        var dayDescription = isUpcoming
          ? (isPlanned ? t('Dia futuro planejado.') : t('Dia futuro.'))
          : (isPlanned
            ? (isComplete ? t('Dia planejado e concluído.') : t('Dia planejado, mas não concluído.'))
            : t('Dia não planejado; conta como não concluído.'));
        var taskDescription = t('{completed} de {total} tarefas concluídas.', {
          completed: completedTaskCount, total: totalTaskCount
        });
        var description = taskDescription + ' ' + dayDescription;

        var dayColumn = document.createElement('div');
        dayColumn.className = 'report-week-chart-day';
        dayColumn.setAttribute('role', 'group');
        dayColumn.setAttribute('aria-label', weekday + ': ' + description);
        if (isComplete) {
          dayColumn.classList.add('is-complete');
        } else if (isPlanned) {
          dayColumn.classList.add('has-pending');
        } else {
          dayColumn.classList.add('is-unplanned');
        }
        if (isUpcoming) dayColumn.classList.add('is-upcoming');

        var dayLabel = document.createElement('span');
        dayLabel.className = 'report-week-chart-label';
        dayLabel.setAttribute('aria-hidden', 'true');
        dayLabel.textContent = weekday.slice(0, 3).replace('.', '');

        var bar = document.createElement('div');
        bar.className = 'report-week-chart-bar';
        bar.setAttribute('role', 'progressbar');
        bar.setAttribute('aria-label', weekday);
        bar.setAttribute('aria-valuemin', '0');
        bar.setAttribute('aria-valuemax', '100');
        bar.setAttribute('aria-valuenow', String(completionRate));
        bar.setAttribute('aria-valuetext', description);
        var fill = document.createElement('span');
        fill.className = 'report-week-chart-fill';
        fill.style.height = completionRate + '%';
        bar.appendChild(fill);

        var value = document.createElement('span');
        value.className = 'report-week-chart-value';
        value.setAttribute('aria-hidden', 'true');
        value.textContent = completedTaskCount + '/' + totalTaskCount;

        var status = document.createElement('span');
        status.className = 'report-week-chart-status';
        status.setAttribute('aria-hidden', 'true');
        status.textContent = isUpcoming
          ? t('Futuro')
          : (isComplete ? t('Feito') : (isPlanned ? t('Pendente') : t('Sem plano')));

        dayColumn.appendChild(dayLabel);
        dayColumn.appendChild(bar);
        dayColumn.appendChild(value);
        dayColumn.appendChild(status);
        weekChartGrid.appendChild(dayColumn);
      }
    }

    function updateSummary() {
      var visibleMonthPrefix = visibleMonth.getFullYear() + '-' + padNumber(visibleMonth.getMonth() + 1) + '-';
      var hasMonthTasks = Object.keys(tasksByDate).some(function (key) { return key.indexOf(visibleMonthPrefix) === 0 && tasksByDate[key].length > 0; });
      var hasAnyTasks = Object.keys(tasksByDate).some(function (key) { return tasksByDate[key].length > 0; });
      var routines = loadRecurringRoutines();
      var monday = getMondayOfWeek(today);
      var weekDays = getWeekDays(monday);
      var plannedWeekDays = getPlannedDays(getFullWeekDays(monday), routines);
      var completedDays = getCompletedDays(weekDays);
      var isSunday = today.getDay() === 0;
      var hasRoutineHistory = plannedWeekDays.length > 0;
      var completionRate = hasRoutineHistory
        ? Math.round((completedDays / weekDays.length) * 100)
        : 0;
      var qualifiesForFreeze = exceedsWeeklyFrequencyThreshold(weekDays, completedDays);
      var freezeAwarded = awardFreezeIfEligible(weekDays, completedDays);
      var freezeAlreadyAwarded = isSunday && hasAwardedFreezeThisWeek(getWeekAwardKey(today));
      var showWeeklyReport = hasRoutineHistory;

      emptyState.hidden = hasMonthTasks;
      emptyAddButton.hidden = hasMonthTasks;
      stats.hidden = !showWeeklyReport;
      weekChart.hidden = !showWeeklyReport;
      feedback.hidden = !hasMonthTasks;
      if (freezesContainer) freezesContainer.style.display = hasMonthTasks ? 'flex' : 'none';
      if (showWeeklyReport) {
        renderWeekChart(monday, routines, plannedWeekDays);
      } else {
        weekChartGrid.replaceChildren();
      }

      completedCount.textContent = String(completedDays);
      completedTotal.textContent = '/ ' + weekDays.length;
      progressRing.style.setProperty('--report-progress', completionRate + '%');
      streakCount.textContent = String(getCurrentStreak());
      if (freezeCountElement) freezeCountElement.textContent = String(getFreezes());

      if (!isSunday) {
        performanceMessage.textContent = t('Cada pequeno passo da sua rotina fortalece sua sequência.');
      } else if (!hasRoutineHistory) {
        performanceMessage.textContent = t('Planeje pequenas metas para sua rotina e cada semana será uma nova oportunidade de avançar.');
      } else if (qualifiesForFreeze && freezeAwarded) {
        performanceMessage.textContent = t('Parabéns, você concluiu {completed} de {total} dias da semana ({rate}%) e ganhou 1 congelamento para proteger sua sequência!', {
          completed: completedDays, total: weekDays.length, rate: completionRate
        });
      } else if (qualifiesForFreeze && freezeAlreadyAwarded) {
        performanceMessage.textContent = t('Parabéns, você concluiu {completed} de {total} dias da semana ({rate}%) e o congelamento desta semana já foi creditado à sua sequência!', {
          completed: completedDays, total: weekDays.length, rate: completionRate
        });
      } else {
        performanceMessage.textContent = t('Você concluiu {completed} de {total} dias da semana ({rate}%); para ganhar o congelamento, é necessário superar 80% de frequência.', {
          completed: completedDays, total: weekDays.length, rate: completionRate
        });
      }

      if (!hasMonthTasks) {
        emptyTitle.textContent = hasAnyTasks ? t('Nenhuma atividade neste mês') : t('Seu relatório começa com uma tarefa');
        emptyMessage.textContent = hasAnyTasks
          ? t('Escolha outro mês no calendário ou adicione uma tarefa.')
          : t('Adicione uma tarefa para começar a acompanhar seu progresso.');
      }
    }

    function refreshToday() {
      var currentDate = new Date();
      currentDate.setHours(0, 0, 0, 0);
      if (currentDate.getTime() === today.getTime()) return;
      var previousToday = today;
      today = currentDate;
      if (selectedDate.getTime() === previousToday.getTime()) selectedDate = new Date(today);
      if (visibleMonth.getFullYear() === previousToday.getFullYear() && visibleMonth.getMonth() === previousToday.getMonth()) {
        visibleMonth = new Date(today.getFullYear(), today.getMonth(), 1);
      }
    }

    function scheduleDayRollover() {
      if (dayRolloverTimer !== null) window.clearTimeout(dayRolloverTimer);
      var nextDay = new Date();
      nextDay.setHours(24, 0, 0, 50);
      dayRolloverTimer = window.setTimeout(function () {
        dayRolloverTimer = null;
        renderReport();
      }, nextDay.getTime() - Date.now());
    }

    function changeMonth(offset) {
      visibleMonth.setMonth(visibleMonth.getMonth() + offset);
      var targetDay = Math.min(selectedDate.getDate(), new Date(visibleMonth.getFullYear(), visibleMonth.getMonth() + 1, 0).getDate());
      selectedDate = new Date(visibleMonth.getFullYear(), visibleMonth.getMonth(), targetDay);
      renderReport(offset);
    }

    function renderReport(animationDirection) {
      refreshToday();
      tasksByDate = loadReportTasks();
      activityStartDate = getActivityStartDate();

      monthTitle.textContent = getMonthTitle(visibleMonth);
      calendarGrid.replaceChildren();

      var daysInMonth = new Date(visibleMonth.getFullYear(), visibleMonth.getMonth() + 1, 0).getDate();
      var firstWeekday = new Date(visibleMonth.getFullYear(), visibleMonth.getMonth(), 1).getDay();
      var weekDates = [];

      for (var blank = 0; blank < firstWeekday; blank += 1) weekDates.push(null);

      for (var day = 1; day <= daysInMonth; day += 1) {
        weekDates.push(new Date(visibleMonth.getFullYear(), visibleMonth.getMonth(), day));
        if (weekDates.length === 7) {
          calendarGrid.appendChild(createWeek(weekDates));
          weekDates = [];
        }
      }

      if (weekDates.length > 0) {
        while (weekDates.length < 7) weekDates.push(null);
        calendarGrid.appendChild(createWeek(weekDates));
      }

      window.requestAnimationFrame(positionStreakConnectors);
      updateSummary();
      scheduleDayRollover();

      if (animationDirection) {
        calendarGrid.classList.remove('report-month-enter-next', 'report-month-enter-previous');
        void calendarGrid.offsetWidth;
        calendarGrid.classList.add(animationDirection > 0 ? 'report-month-enter-next' : 'report-month-enter-previous');
      }
    }

    pageRoot.addEventListener('report:refresh', renderReport);
    window.addEventListener('resize', positionStreakConnectors);
    document.addEventListener('visibilitychange', function () { if (document.visibilityState === 'visible') renderReport(); });
    window.addEventListener('focus', renderReport);
    document.addEventListener('resume', renderReport);
    window.addEventListener('storage', function (event) { if (event.key && event.key.indexOf(storagePrefix) === 0) renderReport(); });

    // Lógica de swiping do calendário mantida idêntica...
    var pointerStart = null;
    var suppressCalendarClick = false;

    calendarGrid.addEventListener('pointerdown', function (event) {
      if (event.isPrimary && event.pointerType !== 'touch') pointerStart = { x: event.clientX, y: event.clientY, pointerId: event.pointerId };
    });

    calendarGrid.addEventListener('pointerup', function (event) {
      if (event.pointerType === 'touch' || !pointerStart || event.pointerId !== pointerStart.pointerId) return;
      handleCalendarSwipe(pointerStart.x, pointerStart.y, event.clientX, event.clientY);
      pointerStart = null;
    });

    calendarGrid.addEventListener('pointercancel', function () { pointerStart = null; });
    calendarGrid.addEventListener('touchstart', function (event) {
      if (event.touches.length === 1) pointerStart = { x: event.touches[0].clientX, y: event.touches[0].clientY, pointerId: 'touch' };
      else pointerStart = null;
    }, { passive: true });
    calendarGrid.addEventListener('touchend', function (event) {
      if (!pointerStart || pointerStart.pointerId !== 'touch' || event.changedTouches.length !== 1) return;
      handleCalendarSwipe(pointerStart.x, pointerStart.y, event.changedTouches[0].clientX, event.changedTouches[0].clientY);
      pointerStart = null;
    }, { passive: true });
    calendarGrid.addEventListener('touchcancel', function () { pointerStart = null; }, { passive: true });

    function handleCalendarSwipe(startX, startY, endX, endY) {
      var horizontalDistance = endX - startX;
      var verticalDistance = endY - startY;
      if (Math.abs(horizontalDistance) < 50 || Math.abs(horizontalDistance) < Math.abs(verticalDistance) * 1.25) return;
      suppressCalendarClick = true;
      window.setTimeout(function () { suppressCalendarClick = false; }, 500);
      changeMonth(horizontalDistance < 0 ? 1 : -1);
    }

    calendarGrid.addEventListener('click', function (event) {
      if (suppressCalendarClick) {
        suppressCalendarClick = false;
        event.preventDefault();
        event.stopImmediatePropagation();
      }
    }, true);

    calendarGrid.addEventListener('keydown', function (event) {
      if (event.key === 'PageUp' || event.key === 'PageDown') {
        event.preventDefault();
        changeMonth(event.key === 'PageDown' ? 1 : -1);
      }
    });

    calendarGrid.addEventListener('click', function (event) {
      var button = event.target.closest('.report-day');
      if (!button || !calendarGrid.contains(button)) return;
      var parts = button.dataset.date.split('-').map(Number);
      selectedDate = new Date(parts[0], parts[1] - 1, parts[2]);
      renderReport();
    });

    function openAddTaskDialog(event) {
      event.preventDefault();
      var taskDateKey = getDateKey(selectedDate);
      if (taskDateKey < getDateKey(today)) {
        app.dialog.alert(t('Não é possível adicionar tarefas a dias anteriores.'));
        return;
      }
      app.dialog.prompt(t('Digite a tarefa para este dia:'), t('Nova tarefa'), function (value) {
        var title = typeof value === 'string' ? value.replace(/[\u0000-\u001f\u007f-\u009f]/g, '').trim() : '';
        if (!title) return;
        if (title.length > maxTaskTitleLength) {
          app.dialog.alert(t('A tarefa deve ter no máximo {max} caracteres.', { max: maxTaskTitleLength }));
          return;
        }

        var currentDate = new Date();
        currentDate.setHours(0, 0, 0, 0);
        if (taskDateKey < getDateKey(currentDate)) {
          app.dialog.alert(t('Não é possível adicionar tarefas a dias anteriores.'));
          return;
        }

        var dayStorageKey = storagePrefix + taskDateKey;
        var previousTasks = tasksByDate[taskDateKey] || [];
        var nextTasks = previousTasks.concat({ title: title, completed: false });

        try {
          window.localStorage.setItem(dayStorageKey, JSON.stringify(nextTasks));
        } catch (error) {
          app.dialog.alert(t('Não foi possível salvar a tarefa.'));
          return;
        }

        tasksByDate[taskDateKey] = nextTasks;
        renderReport();
      });
    }

    emptyAddButton.addEventListener('click', openAddTaskDialog);
    renderReport();
  };

  window.refreshReport = function (pageElement) {
    var page = pageElement && pageElement.el ? pageElement.el : pageElement;
    var pageRoot = page && page.matches && page.matches('.report-page') ? page : page && page.querySelector('.report-page');
    if (pageRoot && pageRoot.dataset.reportInitialized === 'true') {
      pageRoot.dispatchEvent(new Event('report:refresh'));
    }
  };
})();