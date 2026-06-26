type ColumnStatus = 'todo' | 'in-progress' | 'review' | 'done';
interface Task {
    readonly id: number,
    title: string,
    description: string,
    status: ColumnStatus
}

class KanbanBoard {
    private tasks:Task[] = [];
    private idCounter = 1;
    private readonly STORAGE_KEY = 'kanban_board_tasks';

    constructor(){
        this.loadFromStorage();
    }

    addTask(title: string, description: string): void{
        try {
            if(!title || title.trim() === ''){
                throw new Error("Title must not be empty.");
            }
            const newTask:Task = {
                id: this.idCounter++,
                title: title.trim(),
                description: description.trim(),
                status: 'todo'
            }
            this.tasks.push(newTask);
            this.saveToStorage();
        }catch(error){
            console.error('Error adding task:', (error as Error).message);
            throw error;
        }
    }

    getTasksByStatus(status: ColumnStatus): ReadonlyArray<Task>{
        return this.tasks.filter(task => task.status === status);
    }

    getAllTasks(): ReadonlyArray<Task> {
        return this.tasks
    }

    updateTaskStatus(id: number, newStatus: ColumnStatus): void{
        const task = this.tasks.find(task => task.id === id);
        if(!task){
            throw new Error(`No task found with that id: ${id}`);
        }
        task.status = newStatus;
        this.saveToStorage();
    }

    updateTaskDetails(id: number, updates: Partial<Task>): void{
        const task = this.tasks.find(task => task.id === id);
        if(!task){
            throw new Error(`No task found with id: ${id}`);
        }
        if (updates.id) {
            throw new Error("Cannot modify a task's unique ID");
        }
        Object.assign(task, updates);
        this.saveToStorage();
    }

    deleteTask(id: number): void {
        this.tasks = this.tasks.filter(task => task.id !== id);
        this.saveToStorage();
    }

    //local storage
    private saveToStorage(): void {
        localStorage.setItem(
            this.STORAGE_KEY,
            JSON.stringify(this.tasks)
        );
    }
    private loadFromStorage():void {
        try {
            const saveTasks = localStorage.getItem(this.STORAGE_KEY);
            if(saveTasks){
                this.tasks = JSON.parse(saveTasks);

                if(this.tasks.length > 0){
                    const maxId = Math.max(...this.tasks.map(task => task.id));
                    this.idCounter = maxId + 1;
                }
            }
        }catch (error){
            console.error('Failed to load tasks from localStorage:', error);
            this.tasks = [];
        }
    }
}



//DOM
const board = new KanbanBoard();

const taskForm = document.getElementById('task-form') as HTMLFormElement;
const titleInput = document.getElementById('task-title') as HTMLInputElement;
const descriptionInput = document.getElementById('task-description') as HTMLInputElement;
const searchInput = document.getElementById('board-search') as HTMLInputElement;
let currentSearchQuery = '';

const columns: Record<ColumnStatus, HTMLElement> = {
    'todo': document.getElementById('list-todo')!,
    'in-progress': document.getElementById('list-in-progress')!,
    'review': document.getElementById('list-review')!,
    'done': document.getElementById('list-done')!
};

const counts: Record<ColumnStatus, HTMLElement> = {
    'todo': document.getElementById('count-todo')!,
    'in-progress': document.getElementById('count-in-progress')!,
    'review': document.getElementById('count-review')!,
    'done': document.getElementById('count-done')!
};


// Setup Form Submission Listener
taskForm.addEventListener('submit', (e) => {
  e.preventDefault();
  try {
    board.addTask(titleInput.value, descriptionInput.value);
    closeDrawer();
    renderBoard();
  } catch (err) {
    alert((err as Error).message);
  }
});


// UI display updates 
function renderBoard(): void {
    const statuses: ColumnStatus[] = ['todo', 'in-progress', 'review', 'done'];
    statuses.forEach(status => {
        const columnContainer = columns[status];
        const countBadge = counts[status];
        const columnTasks = board.getTasksByStatus(status);

        const filteredTasks = columnTasks.filter(task => 
            task.title.toLowerCase().includes(currentSearchQuery.toLowerCase())
        );

        columnContainer.innerHTML = '';
        // countBadge.textContent = String(columnTasks.length);
        countBadge.textContent = String(filteredTasks.length);



        filteredTasks.forEach(task => {
            const card = document.createElement('div');
            card.className = 'task-card';
            card.setAttribute('draggable', 'true');
            card.setAttribute('data-id', String(task.id));

            card.innerHTML = `
                <h3>${task.title}</h3>
                <p>${task.description || ':)'}</p>
                <div class="task-action">
                    <button class="btn-edit" data-id="${task.id}">Edit</button>
                    <button class="btn-delete" data-id="${task.id}">Delete</button>
                </div>
            `;
            // Event Hooking for Interactive UI Commands
            card.querySelector('.btn-delete')?.addEventListener('click', () => {
                board.deleteTask(task.id);
                renderBoard();
            });

            card.querySelector('.btn-edit')?.addEventListener('click', () => {
                const newTitle = prompt('Update Task Title:', task.title);
                if (newTitle === null) return; 
                if (newTitle.trim() === '') {
                alert('Task title cannot be empty!');
                return;
                }
                const newDesc = prompt('Update Task Description:', task.description) ?? '';
                board.updateTaskDetails(task.id, { title: newTitle, description: newDesc });
                renderBoard();
            });

            // Bonus Drag Events Initialization
            card.addEventListener('dragstart', (e) => {
                card.classList.add('dragging');
                e.dataTransfer?.setData('text/plain', String(task.id));
            });

            card.addEventListener('dragend', () => {
                card.classList.remove('dragging');
            });

            columnContainer.appendChild(card);
        });
    });
}

// Setup Column Drag & Drop Listeners
Object.keys(columns).forEach(key => {
    const status = key as ColumnStatus;
    const listElement = columns[status];
    const columnWrapper = listElement.parentElement!;

    columnWrapper.addEventListener('dragover', (e) => {
        e.preventDefault();
        columnWrapper.classList.add('drag-over');
    });

    columnWrapper.addEventListener('dragleave', () => {
        columnWrapper.classList.remove('drag-over');
    });

    columnWrapper.addEventListener('drop', (e) => {
        e.preventDefault();
        columnWrapper.classList.remove('drag-over');
        const taskIdStr = e.dataTransfer?.getData('text/plain');
        if (taskIdStr) {
            const id = parseInt(taskIdStr, 10);
            board.updateTaskStatus(id, status);
            renderBoard();
        }
    });
});

searchInput.addEventListener('input', () => {
    currentSearchQuery = searchInput.value;
    renderBoard();
});

// Testing
if(board.getAllTasks().length <= 0){
    board.addTask("review", "testing for review.");
    board.addTask("done", "testing for done collumn.");
    board.addTask("testing description length", "The furthest distance in the world is not the distance between life and death, nor being far apart from each other. It is when I stand right in front of you, yet you don't know that I love you.");

}
renderBoard();


// Add task panel
const drawerOverlay = document.getElementById('task-drawer') as HTMLDivElement;
const openDrawerBtn = document.getElementById('open-drawer-btn') as HTMLButtonElement;
const closeDrawerBtn = document.getElementById('close-drawer-btn') as HTMLButtonElement;
const cancelDrawerBtn = document.getElementById('cancel-drawer-btn') as HTMLButtonElement;
const textareaInput = document.getElementById('task-desc') as HTMLTextAreaElement;

openDrawerBtn.addEventListener('click', () => {
    drawerOverlay.classList.add('open');
    titleInput.focus();
});

function closeDrawer():void {
    drawerOverlay.classList.remove('open');
    taskForm.reset();
}
closeDrawerBtn.addEventListener('click', closeDrawer);
cancelDrawerBtn.addEventListener('click', closeDrawer);

drawerOverlay.addEventListener('click', (e) => {
    if(e.target === drawerOverlay) {
        closeDrawer();
    }
});