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
    }
    deleteTask(id: number): void {
        this.tasks = this.tasks.filter(task => task.id !== id);
    }
}