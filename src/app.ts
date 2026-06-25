type ColumnStatus = 'todo' | 'in-progress' | 'review' | 'done';
interface Task {
    readonly id: number,
    title: string,
    description: string,
    status: ColumnStatus
}

class KanbanBoard {
    private tasks:Task[];
    private idCounter = 1;

    addTask(title: string, description: string): void{
        try {
            if(!title || title.trim() === ''){
                throw new Error("Title must not be empty.");
            }
            const newTask:Task = {
                id: this.idCounter++,
                title: title,
                description: description,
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
}