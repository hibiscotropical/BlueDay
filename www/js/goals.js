(function () {
  var goalsStorageKey = 'day-list-goals';
  var tasksStoragePrefix = 'day-list-tasks:';
  var recurringStorageKey = 'day-list-recurring-tasks';
  var maxImageSize = 700000;

  function t(message, values) {
    return window.t ? window.t(message, values) : message;
  }

  function appLocale() {
    return window.getAppLocale ? window.getAppLocale() : 'pt-BR';
  }

  function padNumber(number) {
    return String(number).padStart(2, '0');
  }

  function dateKey(date) {
    return date.getFullYear() + '-' + padNumber(date.getMonth() + 1) + '-' + padNumber(date.getDate());
  }

  function parseDate(value) {
    if (typeof value !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return null;
    var parts = value.split('-').map(Number);
    var parsed = new Date(parts[0], parts[1] - 1, parts[2]);
    if (dateKey(parsed) !== value) return null;
    return parsed;
  }

  function escapeHtml(value) {
    return String(value || '').replace(/[&<>"']/g, function (character) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[character];
    });
  }

  function readGoals() {
    var stored = window.localStorage.getItem(goalsStorageKey);
    if (!stored) return [];
    var parsed = JSON.parse(stored);
    if (!Array.isArray(parsed)) throw new Error('O formato das metas salvas é inválido.');
    return parsed.filter(function (goal) {
      return goal && typeof goal.id === 'string' && typeof goal.title === 'string' &&
        typeof goal.description === 'string' && parseDate(goal.targetDate) &&
        parseDate(goal.createdDate);
    });
  }

  function readRoutines() {
    var value = window.localStorage.getItem(recurringStorageKey);
    if (!value) return [];
    var parsed = JSON.parse(value);
    return Array.isArray(parsed) ? parsed : [];
  }

  function findLinkedRoutine(goalId, routines) {
    return routines.find(function (routine) { return routine.goalId === goalId; }) || null;
  }

  function getGoalProgress(goal, routines) {
    var actions = Object.create(null);
    var linkedRoutines = routines.filter(function (routine) { return routine.goalId === goal.id; });
    var linkedRoutineIds = Object.create(null);
    var completedRoutineOccurrences = Object.create(null);
    var today = new Date();
    today.setHours(0, 0, 0, 0);
    var todayKey = dateKey(today);
    linkedRoutines.forEach(function (routine) {
      if (typeof routine.id === 'string') linkedRoutineIds[routine.id] = true;
    });

    for (var index = 0; index < window.localStorage.length; index += 1) {
      var key = window.localStorage.key(index);
      if (!key || key.indexOf(tasksStoragePrefix) !== 0) continue;
      var taskDate = key.slice(tasksStoragePrefix.length);
      if (!parseDate(taskDate) || taskDate > goal.targetDate) continue;
      try {
        var tasks = JSON.parse(window.localStorage.getItem(key));
        if (!Array.isArray(tasks)) continue;
        tasks.forEach(function (task, taskIndex) {
          if (!task) return;
          if (typeof task.routineId === 'string' && linkedRoutineIds[task.routineId] &&
              task.completed === true && taskDate <= todayKey) {
            completedRoutineOccurrences[task.routineId + ':' + taskDate] = true;
          }
          if (task.goalTask === true && task.goalId === goal.id) {
            var actionId = typeof task.goalTaskId === 'string'
              ? task.goalTaskId
              : taskDate + ':' + taskIndex;
            if (!actions[actionId]) actions[actionId] = { completed: false };
            if (task.completed === true && taskDate <= todayKey) {
              actions[actionId].completed = true;
            }
          }
        });
      } catch (error) {
        console.error('Não foi possível ler as tarefas da meta em ' + taskDate + ':', error);
      }
    }

    var total = 0;
    var completed = 0;
    linkedRoutines.forEach(function (routine) {
      var goalStart = parseDate(goal.createdDate);
      var routineStart = parseDate(routine.startDate) || goalStart;
      var start = routineStart > goalStart ? routineStart : goalStart;
      var end = parseDate(goal.targetDate);
      var routineEnd = parseDate(routine.endDate);
      if (routineEnd && routineEnd < end) end = routineEnd;
      if (!start || !end || start > end || typeof routine.id !== 'string') return;

      var startKey = dateKey(start);
      var endKey = dateKey(end);
      var months = Array.isArray(routine.months) && routine.months.length
        ? routine.months.map(Number)
        : [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11];
      var skippedDates = Array.isArray(routine.skippedDates) ? routine.skippedDates : [];
      var scheduledOccurrences = Object.create(null);

      function addOccurrence(dayOfMonth, monthDate) {
        var occurrenceDate = new Date(monthDate.getFullYear(), monthDate.getMonth(), dayOfMonth);
        var occurrenceKey = dateKey(occurrenceDate);
        if (occurrenceKey < startKey || occurrenceKey > endKey ||
            skippedDates.indexOf(occurrenceKey) !== -1) return;
        var occurrenceId = routine.id + ':' + occurrenceKey;
        if (scheduledOccurrences[occurrenceId]) return;
        scheduledOccurrences[occurrenceId] = true;
        if (completedRoutineOccurrences[occurrenceId]) completed += 1;
        total += 1;
      }

      var monthDate = new Date(start.getFullYear(), start.getMonth(), 1);
      var lastMonth = new Date(end.getFullYear(), end.getMonth(), 1);
      while (monthDate <= lastMonth) {
        if (months.indexOf(monthDate.getMonth()) !== -1) {
          var daysInMonth = new Date(monthDate.getFullYear(), monthDate.getMonth() + 1, 0).getDate();
          if (routine.repeatType === 'monthday') {
            (Array.isArray(routine.monthdays) ? routine.monthdays : []).forEach(function (value) {
              var dayOfMonth = Number(value);
              if (Number.isInteger(dayOfMonth) && dayOfMonth >= 1 && dayOfMonth <= daysInMonth) {
                addOccurrence(dayOfMonth, monthDate);
              }
            });
          } else {
            (Array.isArray(routine.weekdays) ? routine.weekdays : []).forEach(function (value) {
              var weekday = Number(value);
              if (!Number.isInteger(weekday) || weekday < 0 || weekday > 6) return;
              var firstOccurrence = 1 + (weekday - monthDate.getDay() + 7) % 7;
              for (var day = firstOccurrence; day <= daysInMonth; day += 7) {
                addOccurrence(day, monthDate);
              }
            });
          }
        }
        monthDate.setMonth(monthDate.getMonth() + 1);
      }
    });

    var actionIds = Object.keys(actions);
    return {
      total: total + actionIds.length,
      completed: completed + actionIds.filter(function (actionId) { return actions[actionId].completed; }).length
    };
  }

  function formatDate(value) {
    var parsed = parseDate(value);
    return parsed ? new Intl.DateTimeFormat(appLocale(), { day: 'numeric', month: 'long', year: 'numeric' }).format(parsed) : '';
  }

  function createElement(tag, className, text) {
    var element = document.createElement(tag);
    if (className) element.className = className;
    if (text !== undefined) element.textContent = text;
    return element;
  }

  function renderGoals(root) {
    var page = root && root.matches && root.matches('.goals-page') ? root :
      (root && root.querySelector ? root.querySelector('.goals-page') : document.querySelector('.goals-page'));
    if (!page) return;
    var list = page.querySelector('.goals-list');
    var empty = page.querySelector('.goals-empty');
    if (!list || !empty) return;

    var goals;
    var routines;
    try {
      goals = readGoals();
      routines = readRoutines();
    } catch (error) {
      console.error('Não foi possível carregar metas e tarefas regulares:', error);
      window.app.dialog.alert(t('Não foi possível carregar suas metas e tarefas regulares salvas.'));
      return;
    }

    list.replaceChildren();
    empty.hidden = goals.length > 0;
    goals.forEach(function (goal) {
      var routine = findLinkedRoutine(goal.id, routines);
      var progress = getGoalProgress(goal, routines);
      var total = progress.total;
      var completed = progress.completed;
      var percentage = total > 0 ? Math.min(100, Math.round(completed / total * 100)) : 0;
      var card = createElement('article', 'goal-card');
      var image = createElement('img', 'goal-photo');
      var body = createElement('div', 'goal-card-body');
      var title = createElement('h2', 'goal-title', goal.title);
      var description = createElement('p', 'goal-description', goal.description || t('Sem descrição.'));
      var deadline = createElement('p', 'goal-deadline', t('Prazo: {date}', { date: formatDate(goal.targetDate) }));
      var progressLabel = createElement('div', 'goal-progress-label');
      var progressText = createElement('span', '', total > 0
        ? t(total === 1 ? '{completed} de {total} tarefa prevista concluída' : '{completed} de {total} tarefas previstas concluídas', {
          completed: completed, total: total
        })
        : t('Nenhuma tarefa prevista até o prazo. Vincule uma tarefa regular ou adicione ações à meta.'));
      var progressPercent = createElement('strong', '', percentage + '%');
      var progressTrack = createElement('div', 'goal-progress-track');
      var progressBar = createElement('span', 'goal-progress-bar');
      var actions = createElement('div', 'goal-actions');
      var editButton = createElement('button', 'goal-edit-button', t('Editar'));
      var deleteButton = createElement('button', 'goal-delete-button', t('Excluir'));
      var regularButton = null;

      if (goal.image) {
        image.src = goal.image;
        image.alt = t('Foto da meta: {title}', { title: goal.title });
      } else {
        image.hidden = true;
      }
      progressBar.style.width = percentage + '%';
      progressTrack.setAttribute('role', 'progressbar');
      progressTrack.setAttribute('aria-valuemin', '0');
      progressTrack.setAttribute('aria-valuemax', '100');
      progressTrack.setAttribute('aria-valuenow', String(percentage));
      progressTrack.setAttribute('aria-label', t('Progresso da meta'));
      progressTrack.appendChild(progressBar);
      progressLabel.appendChild(progressText);
      progressLabel.appendChild(progressPercent);

      if (routine) {
        var routineName = createElement('p', 'goal-routine-name', t('Tarefa regular: {title}', { title: routine.title }));
      } else {
        regularButton = createElement('button', 'goal-link-button', t('Criar tarefa regular'));
        regularButton.type = 'button';
        regularButton.addEventListener('click', function () {
          if (typeof window.openGoalRoutine !== 'function') {
            window.app.dialog.alert(t('Abra a tela de tarefas e tente novamente.'));
            return;
          }
          window.openGoalRoutine({
            id: goal.id,
            title: goal.title,
            description: goal.description,
            targetDate: goal.targetDate
          });
        });
      }
      var addActionButton = createElement('button', 'goal-link-button', t('Adicionar ação à meta'));
      addActionButton.type = 'button';
      addActionButton.addEventListener('click', function () {
        if (typeof window.openGoalAction !== 'function') {
          window.app.dialog.alert(t('Abra a tela de tarefas e tente novamente.'));
          return;
        }
        window.openGoalAction({
          id: goal.id,
          title: goal.title,
          description: goal.description,
          targetDate: goal.targetDate
        });
      });

      editButton.type = 'button';
      editButton.addEventListener('click', function () { openGoalDialog(page, goal); });
      deleteButton.type = 'button';
      deleteButton.addEventListener('click', function () { deleteGoal(page, goal); });
      actions.appendChild(editButton);
      actions.appendChild(deleteButton);
      body.appendChild(title);
      body.appendChild(description);
      body.appendChild(deadline);
      if (routine) body.appendChild(routineName);
      else body.appendChild(regularButton);
      body.appendChild(addActionButton);
      body.appendChild(progressLabel);
      body.appendChild(progressTrack);
      body.appendChild(actions);
      card.appendChild(image);
      card.appendChild(body);
      list.appendChild(card);
    });
  }

  function saveGoal(goal, page) {
    var goals = readGoals();
    var index = goals.findIndex(function (item) { return item.id === goal.id; });
    if (index === -1) goals.push(goal);
    else goals[index] = goal;
    var previousRoutineValue = window.localStorage.getItem(recurringStorageKey);
    var routinesChanged = false;
    try {
      if (previousRoutineValue) {
        var routines = JSON.parse(previousRoutineValue);
        if (Array.isArray(routines)) {
          var hasLinkedRoutine = routines.some(function (routine) { return routine.goalId === goal.id; });
          if (hasLinkedRoutine) {
            routines = routines.map(function (routine) {
              if (routine.goalId !== goal.id) return routine;
              return Object.assign({}, routine, { endDate: goal.targetDate });
            });
            window.localStorage.setItem(recurringStorageKey, JSON.stringify(routines));
            routinesChanged = true;
          }
        }
      }
      window.localStorage.setItem(goalsStorageKey, JSON.stringify(goals));
      if (window.refreshTaskCalendar) window.refreshTaskCalendar();
      renderGoals(page);
      return true;
    } catch (error) {
      if (routinesChanged) {
        try {
          window.localStorage.setItem(recurringStorageKey, previousRoutineValue);
        } catch (restoreError) {
          console.error('Não foi possível restaurar o prazo da tarefa regular:', restoreError);
        }
      }
      console.error('Não foi possível salvar a meta:', error);
      window.app.dialog.alert(t('Não foi possível salvar a meta. Verifique o espaço disponível no dispositivo.'));
      return false;
    }
  }

  function openGoalDialog(page, existingGoal) {
    var today = new Date();
    today.setHours(0, 0, 0, 0);
    var todayKey = dateKey(today);
    var goal = existingGoal || null;
    var imageData = goal ? goal.image || '' : '';
    var imageLimit = maxImageSize;
    var cropFrame = null;
    var cropSourceImage = null;
    var aspectInput = null;
    var cropOffsetX = 0;
    var cropOffsetY = 0;
    var cropScale = 0;
    var isImageLoading = false;

    function createCroppedImage() {
      var frameWidth = cropFrame.clientWidth;
      var frameHeight = cropFrame.clientHeight;
      if (!cropSourceImage || !frameWidth || !frameHeight || !cropScale) {
        throw new Error('A área de recorte ainda não está pronta.');
      }
      var parts = aspectInput.value.split('/').map(Number);
      var aspect = parts[0] / parts[1] || 1;
      var outputWidth = aspect >= 1 ? 640 : Math.round(640 * aspect);
      var outputHeight = Math.round(outputWidth / aspect);
      var sourceX = Math.max(0, -cropOffsetX / cropScale);
      var sourceY = Math.max(0, -cropOffsetY / cropScale);
      var sourceWidth = frameWidth / cropScale;
      var sourceHeight = frameHeight / cropScale;
      var canvas = document.createElement('canvas');
      canvas.width = outputWidth;
      canvas.height = outputHeight;
      var context = canvas.getContext('2d');
      if (!context) throw new Error('Não foi possível preparar a área de recorte.');
      context.drawImage(
        cropSourceImage,
        sourceX,
        sourceY,
        sourceWidth,
        sourceHeight,
        0,
        0,
        outputWidth,
        outputHeight
      );
      return canvas.toDataURL('image/jpeg', 0.78);
    }

    var previewMarkup = imageData
      ? '<img class="goal-form-preview" src="' + escapeHtml(imageData) + '" alt="' + t('Prévia da foto da meta') + '">'
      : '<img class="goal-form-preview" alt="' + t('Prévia da foto da meta') + '" hidden>';
    var cropMarkup = '<div class="goal-image-editor" hidden>' +
      '<label for="goal-image-aspect">' + t('Formato do recorte') + '</label>' +
      '<select id="goal-image-aspect">' +
      '<option value="1/1">' + t('Quadrado (1:1)') + '</option>' +
      '<option value="4/3">' + t('Paisagem (4:3)') + '</option>' +
      '<option value="3/4">' + t('Retrato (3:4)') + '</option>' +
      '</select>' +
      '<div class="goal-image-crop-frame" role="img" tabindex="0" aria-label="' + t('Área do recorte. Arraste a foto ou use as setas do teclado para ajustar.') + '">' +
      '<img class="goal-image-crop-source" alt="" draggable="false">' +
      '</div>' +
      '<label for="goal-image-zoom">' + t('Zoom') + ' <span class="goal-image-zoom-value">1.0x</span></label>' +
      '<input id="goal-image-zoom" type="range" min="1" max="3" step="0.01" value="1">' +
      '<small>' + t('Arraste a foto para escolher o enquadramento. O recorte será salvo com até 640 px.') + '</small>' +
      '<button class="goal-crop-cancel" type="button">' + t('Cancelar ajuste') + '</button>' +
      '</div>';
    var content = '<div class="goal-form">' +
      '<div class="goal-form-field"><label for="goal-form-title">' + t('Nome da meta') + '</label>' +
      '<input id="goal-form-title" type="text" maxlength="100" value="' + escapeHtml(goal ? goal.title : '') +
      '" placeholder="' + t('Ex.: Correr minha primeira prova') + '"></div>' +
      '<div class="goal-form-field"><label for="goal-form-description">' + t('Descrição') + '</label>' +
      '<textarea id="goal-form-description" rows="3" maxlength="1000" placeholder="' + t('O que você quer alcançar?') + '">' +
      escapeHtml(goal ? goal.description : '') + '</textarea></div>' +
      '<div class="goal-form-field"><label for="goal-form-date">' + t('Quero alcançar até') + '</label>' +
      '<input id="goal-form-date" type="date" min="' + escapeHtml(goal ? goal.createdDate : todayKey) +
      '" value="' + escapeHtml(goal ? goal.targetDate : '') + '"></div>' +
      '<div class="goal-form-field"><label for="goal-form-image">' + t('Foto da meta (opcional)') + '</label>' +
      '<input id="goal-form-image" type="file" accept="image/*">' +
      '<small>' + t('Escolha o formato e ajuste o enquadramento antes de salvar.') + '</small>' +
      '<div class="goal-form-image-preview">' + previewMarkup + '</div>' +
      cropMarkup +
      '<button class="goal-remove-image" type="button"' + (imageData ? '' : ' hidden') + '>Remover foto</button></div>' +
      '</div>';

    var dialog = window.app.dialog.create({
      title: goal ? t('Editar meta') : t('Nova meta'),
      content: content,
      buttons: [
        { text: t('Cancelar') },
        {
          text: t('Salvar'),
          bold: true,
          onClick: function (dialogInstance) {
            var dialogElement = dialogInstance.$el ? dialogInstance.$el[0] : dialogInstance.el;
            var title = dialogElement.querySelector('#goal-form-title').value.trim();
            var description = dialogElement.querySelector('#goal-form-description').value.trim();
            var targetDate = dialogElement.querySelector('#goal-form-date').value;
            var parsedTarget = parseDate(targetDate);
            var createdDate = goal ? goal.createdDate : todayKey;
            if (!title) {
              window.app.dialog.alert(t('Digite o nome da meta antes de salvar.'));
              return;
            }
            if (!parsedTarget || targetDate < createdDate) {
              window.app.dialog.alert(t('Escolha um prazo válido, igual ou posterior à criação da meta.'));
              return;
            }
            if (isImageLoading) {
              window.app.dialog.alert(t('Aguarde o carregamento da foto antes de salvar.'));
              return;
            }
            if (cropSourceImage) {
              try {
                var croppedImage = createCroppedImage();
                if (croppedImage.length > imageLimit) {
                  window.app.dialog.alert(t('A foto ajustada ficou muito grande. Reduza o zoom e tente novamente.'));
                  return;
                }
                imageData = croppedImage;
              } catch (error) {
                console.error('Não foi possível ajustar a foto da meta:', error);
                window.app.dialog.alert(t('Não foi possível ajustar esta foto. Escolha outra imagem e tente novamente.'));
                return;
              }
            }
            saveGoal({
              id: goal ? goal.id : Date.now().toString(36) + Math.random().toString(36).slice(2, 10),
              title: title.slice(0, 100),
              description: description.slice(0, 1000),
              targetDate: targetDate,
              createdDate: createdDate,
              image: imageData
            }, page);
          }
        }
      ]
    });

    dialog.open();
    window.setTimeout(function () {
      var dialogElement = dialog.$el ? dialog.$el[0] : dialog.el;
      if (!dialogElement) return;
      var fileInput = dialogElement.querySelector('#goal-form-image');
      var preview = dialogElement.querySelector('.goal-form-preview');
      var cropEditor = dialogElement.querySelector('.goal-image-editor');
      cropFrame = dialogElement.querySelector('.goal-image-crop-frame');
      var cropPreviewImage = dialogElement.querySelector('.goal-image-crop-source');
      aspectInput = dialogElement.querySelector('#goal-image-aspect');
      var zoomInput = dialogElement.querySelector('#goal-image-zoom');
      var zoomValue = dialogElement.querySelector('.goal-image-zoom-value');
      var removeButton = dialogElement.querySelector('.goal-remove-image');
      var cancelCropButton = dialogElement.querySelector('.goal-crop-cancel');
      var cropDisplayWidth = 0;
      var cropDragging = null;
      var imageSelectionId = 0;

      function updateCropImage(centerImage) {
        if (!cropSourceImage) return;
        var frameWidth = cropFrame.clientWidth;
        var frameHeight = cropFrame.clientHeight;
        if (!frameWidth || !frameHeight) return;
        var previousScale = cropScale;
        var previousOffsetX = cropOffsetX;
        var previousOffsetY = cropOffsetY;
        cropScale = Math.max(
          frameWidth / cropSourceImage.naturalWidth,
          frameHeight / cropSourceImage.naturalHeight
        ) * Number(zoomInput.value);
        cropDisplayWidth = cropSourceImage.naturalWidth * cropScale;
        var displayHeight = cropSourceImage.naturalHeight * cropScale;
        if (centerImage === true) {
          cropOffsetX = (frameWidth - cropDisplayWidth) / 2;
          cropOffsetY = (frameHeight - displayHeight) / 2;
        } else if (centerImage === 'preserve' && previousScale) {
          cropOffsetX = frameWidth / 2 - (frameWidth / 2 - previousOffsetX) * cropScale / previousScale;
          cropOffsetY = frameHeight / 2 - (frameHeight / 2 - previousOffsetY) * cropScale / previousScale;
        }
        cropOffsetX = Math.min(0, Math.max(frameWidth - cropDisplayWidth, cropOffsetX));
        cropOffsetY = Math.min(0, Math.max(frameHeight - displayHeight, cropOffsetY));
        cropPreviewImage.style.width = cropDisplayWidth + 'px';
        cropPreviewImage.style.height = displayHeight + 'px';
        cropPreviewImage.style.left = cropOffsetX + 'px';
        cropPreviewImage.style.top = cropOffsetY + 'px';
        zoomValue.textContent = Number(zoomInput.value).toFixed(1) + 'x';
      }

      function cancelImageAdjustment() {
        imageSelectionId += 1;
        isImageLoading = false;
        cropSourceImage = null;
        cropEditor.hidden = true;
        preview.hidden = !imageData;
        removeButton.hidden = !imageData;
        fileInput.value = '';
      }

      fileInput.addEventListener('change', function () {
        var file = fileInput.files && fileInput.files[0];
        if (!file) return;
        if (!/^image\//.test(file.type) || file.size > 8000000) {
          window.app.dialog.alert(t('Escolha uma imagem válida de até 8 MB.'));
          fileInput.value = '';
          return;
        }
        var selectionId = imageSelectionId + 1;
        imageSelectionId = selectionId;
        isImageLoading = true;
        fileInput.value = '';
        var reader = new FileReader();
        reader.onload = function () {
          if (selectionId !== imageSelectionId) return;
          var sourceImage = new Image();
          sourceImage.onload = function () {
            if (selectionId !== imageSelectionId) return;
            cropSourceImage = sourceImage;
            cropPreviewImage.src = reader.result;
            cropEditor.hidden = false;
            preview.hidden = true;
            aspectInput.value = '1/1';
            cropFrame.style.aspectRatio = '1 / 1';
            zoomInput.value = '1';
            window.requestAnimationFrame(function () {
              updateCropImage(true);
              isImageLoading = false;
            });
            removeButton.hidden = false;
          };
          sourceImage.onerror = function () {
            if (selectionId !== imageSelectionId) return;
            isImageLoading = false;
            window.app.dialog.alert(t('Não foi possível abrir esta imagem.'));
          };
          sourceImage.src = reader.result;
        };
        reader.onerror = function () {
          if (selectionId !== imageSelectionId) return;
          isImageLoading = false;
          window.app.dialog.alert(t('Não foi possível ler o arquivo da imagem.'));
        };
        reader.readAsDataURL(file);
      });
      aspectInput.addEventListener('change', function () {
        cropFrame.style.aspectRatio = aspectInput.value.replace('/', ' / ');
        updateCropImage(true);
      });
      zoomInput.addEventListener('input', function () { updateCropImage('preserve'); });
      cropFrame.addEventListener('pointerdown', function (event) {
        if (!cropSourceImage) return;
        event.preventDefault();
        cropDragging = {
          x: event.clientX,
          y: event.clientY,
          left: cropOffsetX,
          top: cropOffsetY
        };
        if (cropFrame.setPointerCapture) cropFrame.setPointerCapture(event.pointerId);
      });
      cropFrame.addEventListener('pointermove', function (event) {
        if (!cropDragging) return;
        cropOffsetX = cropDragging.left + event.clientX - cropDragging.x;
        cropOffsetY = cropDragging.top + event.clientY - cropDragging.y;
        updateCropImage(false);
      });
      cropFrame.addEventListener('pointerup', function () { cropDragging = null; });
      cropFrame.addEventListener('pointercancel', function () { cropDragging = null; });
      cropFrame.addEventListener('keydown', function (event) {
        var movement = 10;
        if (event.key === 'ArrowLeft') cropOffsetX -= movement;
        else if (event.key === 'ArrowRight') cropOffsetX += movement;
        else if (event.key === 'ArrowUp') cropOffsetY -= movement;
        else if (event.key === 'ArrowDown') cropOffsetY += movement;
        else return;
        event.preventDefault();
        updateCropImage(false);
      });
      cancelCropButton.addEventListener('click', cancelImageAdjustment);
      removeButton.addEventListener('click', function () {
        imageSelectionId += 1;
        isImageLoading = false;
        cropSourceImage = null;
        imageData = '';
        preview.removeAttribute('src');
        preview.hidden = true;
        cropEditor.hidden = true;
        removeButton.hidden = true;
        fileInput.value = '';
      });
    }, 100);
  }

  function deleteGoal(page, goal) {
    window.app.dialog.confirm(
      t('Deseja excluir a meta "{title}" e todas as ações e tarefas regulares vinculadas?', {
        title: escapeHtml(goal.title)
      }),
      t('Excluir meta'),
      function () {
        var changes = [];
        var removedTasks = [];
        try {
          var goals = readGoals().filter(function (item) { return item.id !== goal.id; });
          var recurringValue = window.localStorage.getItem(recurringStorageKey);
          var routines = recurringValue ? JSON.parse(recurringValue) : [];
          if (!Array.isArray(routines)) throw new Error('A lista de tarefas regulares está inválida.');
          var linkedRoutines = routines.filter(function (routine) { return routine.goalId === goal.id; });
          var linkedRoutineIds = linkedRoutines.map(function (routine) { return routine.id; });
          var nextRoutines = routines.filter(function (routine) { return routine.goalId !== goal.id; });
          var taskChanges = [];

          for (var index = 0; index < window.localStorage.length; index += 1) {
            var key = window.localStorage.key(index);
            if (!key || key.indexOf(tasksStoragePrefix) !== 0) continue;
            var taskDate = key.slice(tasksStoragePrefix.length);
            if (!parseDate(taskDate)) continue;
            var rawTasks = window.localStorage.getItem(key);
            var dayTasks = JSON.parse(rawTasks);
            if (!Array.isArray(dayTasks)) {
              throw new Error('A lista de tarefas de ' + taskDate + ' está inválida.');
            }
            var keptTasks = dayTasks.filter(function (task) {
              var belongsToGoal = task && (task.goalId === goal.id ||
                (typeof task.routineId === 'string' && linkedRoutineIds.indexOf(task.routineId) !== -1));
              if (belongsToGoal) removedTasks.push({ task: task, dateKey: taskDate });
              return !belongsToGoal;
            });
            if (keptTasks.length !== dayTasks.length) {
              taskChanges.push({ key: key, value: keptTasks.length ? JSON.stringify(keptTasks) : null });
            }
          }

          function writeStorage(key, value) {
            var oldValue = window.localStorage.getItem(key);
            if (oldValue === value) return;
            changes.push({ key: key, oldValue: oldValue });
            if (value === null) window.localStorage.removeItem(key);
            else window.localStorage.setItem(key, value);
          }

          if (linkedRoutines.length) writeStorage(recurringStorageKey, JSON.stringify(nextRoutines));
          taskChanges.forEach(function (change) { writeStorage(change.key, change.value); });
          writeStorage(goalsStorageKey, goals.length ? JSON.stringify(goals) : null);
        } catch (error) {
          for (var rollbackIndex = changes.length - 1; rollbackIndex >= 0; rollbackIndex -= 1) {
            try {
              var change = changes[rollbackIndex];
              if (change.oldValue === null) window.localStorage.removeItem(change.key);
              else window.localStorage.setItem(change.key, change.oldValue);
            } catch (restoreError) {
              console.error('Não foi possível restaurar os dados durante a exclusão da meta:', restoreError);
            }
          }
          console.error('Não foi possível excluir a meta e as tarefas relacionadas:', error);
          window.app.dialog.alert(t('Não foi possível concluir a exclusão da meta e das tarefas relacionadas.'));
          return;
        }
        removedTasks.forEach(function (entry) {
          if (window.cancelGoalTaskNotification) {
            window.cancelGoalTaskNotification(entry.task, entry.dateKey);
          }
        });
        if (window.refreshTaskCalendar) window.refreshTaskCalendar();
        renderGoals(page);
      }
    );
  }

  window.initializeGoals = function (pageElement) {
    var page = pageElement && pageElement.el ? pageElement.el : pageElement;
    var root = page && page.matches && page.matches('.goals-page') ? page :
      (page && page.querySelector ? page.querySelector('.goals-page') : null);
    if (!root || root.dataset.goalsInitialized === 'true') return;
    root.dataset.goalsInitialized = 'true';
    var addButton = root.querySelector('.goals-add-button');
    if (!addButton) {
      delete root.dataset.goalsInitialized;
      throw new Error('O botão para adicionar metas não foi encontrado.');
    }
    addButton.addEventListener('click', function () { openGoalDialog(root, null); });
    root.addEventListener('goals:refresh', function () { renderGoals(root); });
    renderGoals(root);
  };

  window.refreshGoals = renderGoals;
})();
