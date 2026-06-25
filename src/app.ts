type ColumnStatus = 'todo' | 'in-progress' | 'review' | 'done';
interface Task {
    readonly id: string,
    title: string,
    description: string,
    status: ColumnStatus
}

