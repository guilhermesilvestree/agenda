document.addEventListener('DOMContentLoaded', function() {
    const calendarEl = document.getElementById('calendar');
    const taskForm = document.getElementById('task-form');
    const noTimeCheckbox = document.getElementById('no-time');
    const timeInputs = document.querySelector('.time-inputs');
    const taskCountEl = document.getElementById('task-count');
    const aiAnalysisBtn = document.getElementById('ai-analysis');
    
    // --- NOVOS ELEMENTOS DO FORMULÁRIO ---
    const iconSelector = document.getElementById('icon-selector');
    const colorSelector = document.getElementById('color-selector');
    const customColorPicker = document.getElementById('custom-color-picker');

    let selectedIcon = '';
    let selectedColor = '#3788d8'; // Cor padrão

    // --- LÓGICA PARA O SELETOR DE ÍCONES ---
    iconSelector.addEventListener('click', (e) => {
        // Procura pelo elemento .icon-option mais próximo, seja ele o clicado ou um pai
        const clickedOption = e.target.closest('.icon-option');

        if (clickedOption) { // Se um .icon-option foi encontrado
            // Remove a seleção anterior
            const prevSelected = iconSelector.querySelector('.selected');
            if (prevSelected) {
                prevSelected.classList.remove('selected');
            }
            // Adiciona a seleção ao ícone clicado
            clickedOption.classList.add('selected');
            // Pega o data-icon do elemento correto
            selectedIcon = clickedOption.dataset.icon;
        }
    });

    // --- LÓGICA PARA O SELETOR DE COR ---
    colorSelector.addEventListener('click', (e) => {
        if (e.target.classList.contains('color-swatch')) {
            // Remove a seleção anterior
            const prevSelected = colorSelector.querySelector('.selected');
            if (prevSelected) {
                prevSelected.classList.remove('selected');
            }
            // Adiciona a seleção à cor clicada
            e.target.classList.add('selected');
            selectedColor = e.target.dataset.color;
        }
    });
    
    // Define a cor selecionada quando o seletor customizado é usado
    customColorPicker.addEventListener('input', (e) => {
        selectedColor = e.target.value;
        const prevSelected = colorSelector.querySelector('.selected');
        if (prevSelected) {
            prevSelected.classList.remove('selected');
        }
    });

    // --- FIM DA NOVA LÓGICA ---

    // Configurações do Toastr para notificações
    toastr.options = {
        "closeButton": true,
        "debug": false,
        "newestOnTop": true,
        "progressBar": true,
        "positionClass": "toast-top-right",
        "preventDuplicates": false,
        "onclick": null,
        "showDuration": "300",
        "hideDuration": "1000",
        "timeOut": "7000",
        "extendedTimeOut": "1000",
        "showEasing": "swing",
        "hideEasing": "linear",
        "showMethod": "fadeIn",
        "hideMethod": "fadeOut"
    }

    // Carrega tarefas do localStorage ou inicializa um array vazio
    let tasks = JSON.parse(localStorage.getItem('tasks')) || [];

    const calendar = new FullCalendar.Calendar(calendarEl, {
        initialView: 'timeGridWeek', // Visão inicial de semana com horários
        headerToolbar: {
            left: 'prev,next today',
            center: 'title',
            right: 'dayGridMonth,timeGridWeek,timeGridDay,listWeek'
        },
        events: tasks.map(task => ({
            id: task.id,
            title: task.name,
            start: task.start,
            end: task.end,
            allDay: task.allDay,
            backgroundColor: task.color,
            borderColor: task.color,
            extendedProps: {
                description: task.description,
                icon: task.icon
            }
        })),
        locale: 'pt-br', // Traduz o calendário para português
        buttonText: {
            today: 'Hoje',
            month: 'Mês',
            week: 'Semana',
            day: 'Dia',
            list: 'Lista'
        },
        allDayText: 'Dia todo',
        slotMinTime: '06:00:00',
        slotMaxTime: '23:00:00',
        editable: true,
        droppable: true,
        eventDrop: (info) => updateTaskTime(info.event),
        eventResize: (info) => updateTaskTime(info.event),
        eventContent: function(arg) {
            let iconHtml = '';
            if (arg.event.extendedProps.icon) {
                iconHtml = `<i class="${arg.event.extendedProps.icon}"></i> `;
            }
            let titleHtml = `<div class="fc-event-main">${iconHtml}<b>${arg.event.title}</b></div>`;
            if (arg.event.extendedProps.description) {
                titleHtml += `<div style="font-size: 0.8em; margin-top: 4px;">${arg.event.extendedProps.description}</div>`;
            }
            return { html: titleHtml };
        }
    });

    calendar.render();
    updateTaskCount();

    noTimeCheckbox.addEventListener('change', function() {
        timeInputs.style.display = this.checked ? 'none' : 'block';
    });

    taskForm.addEventListener('submit', function(e) {
        e.preventDefault();

        const name = document.getElementById('task-name').value;
        const description = document.getElementById('task-desc').value;
        const noTime = document.getElementById('no-time').checked;
        const start = document.getElementById('start-time').value;
        const end = document.getElementById('end-time').value;
        
        // Usa os valores das variáveis de ícone e cor
        const icon = selectedIcon;
        const color = selectedColor;

        if (!name) {
            toastr.error('O nome da tarefa é obrigatório.');
            return;
        }

        const newTask = {
            id: Date.now().toString(),
            name,
            description,
            start: noTime ? new Date().toISOString().split('T')[0] : start,
            end: noTime ? null : end,
            allDay: noTime,
            icon,
            color
        };

        tasks.push(newTask);
        localStorage.setItem('tasks', JSON.stringify(tasks));
        
        calendar.addEvent({
            id: newTask.id,
            title: newTask.name,
            start: newTask.start,
            end: newTask.end,
            allDay: newTask.allDay,
            backgroundColor: newTask.color,
            borderColor: newTask.color,
            extendedProps: {
                description: newTask.description,
                icon: newTask.icon
            }
        });

        taskForm.reset();
        // Reseta a seleção visual após o envio
        const currentSelectedIcon = iconSelector.querySelector('.selected');
        if (currentSelectedIcon) currentSelectedIcon.classList.remove('selected');
        const currentSelectedColor = colorSelector.querySelector('.selected');
        if (currentSelectedColor) currentSelectedColor.classList.remove('selected');
        selectedIcon = '';
        selectedColor = '#3788d8';

        updateTaskCount();
        toastr.success('Tarefa adicionada com sucesso!');
    });
    
    function updateTaskCount() {
        taskCountEl.textContent = tasks.length;
    }
    
    function updateTaskTime(event) {
        const taskIndex = tasks.findIndex(t => t.id === event.id);
        if (taskIndex > -1) {
            tasks[taskIndex].start = event.startStr;
            tasks[taskIndex].end = event.endStr;
            tasks[taskIndex].allDay = event.allDay;
            localStorage.setItem('tasks', JSON.stringify(tasks));
            toastr.info('Tarefa atualizada.');
        }
    }

    aiAnalysisBtn.addEventListener('click', function() {
        const taskCount = tasks.length;
        let message = '';
        let title = 'Análise de Sanidade Semanal da IA 🤖';

        if (taskCount === 0) {
            message = 'Parabéns, guerreiro(a)! Sua semana está mais livre que estrada em feriado. Aproveite a paz... ou o tédio. 🤔😂';
        } else if (taskCount <= 3) {
            message = `Só ${taskCount} tarefinhas? Achei fofo. Parece que alguém vai ter tempo até pra ver a grama crescer. 🌱😌`;
        } else if (taskCount <= 7) {
            message = `${taskCount} tarefas... Tá achando que é o quê, uma pessoa ocupada? Calma, pequeno gafanhoto, ainda dá pra maratonar uma série. 🍿😉`;
        } else if (taskCount <= 12) {
            message = `Olha só, ${taskCount} tarefas! A coisa tá ficando séria. Já preparou o café? E o estoque de paciência? ☕😬`;
        } else {
            message = `${taskCount} TAREFAS?! MEU AMIGO, VOCÊ NÃO ESTÁ FERRADO, VOCÊ É O PRÓPRIO FERRO. Recomendo 1L de café, 2L de lágrimas e uma boa dose de negação. Boa sorte, você vai precisar. 🆘😭🤣`;
        }
        
        toastr.info(message, title);
    });
});