import { useEffect, useMemo, useState } from 'react'
import { DragDropContext } from 'react-beautiful-dnd'
import Column from './Column.jsx'
import TaskForm from './TaskForm.jsx'
import './App.css'

const columnConfig = [
  { id: 'todo', title: 'To Do' },
  { id: 'inprogress', title: 'In Progress' },
  { id: 'done', title: 'Done' },
]

const sampleTasks = {
  todo: [
    {
      id: 'task-1',
      title: 'Plan new sprint',
      description: 'Define goals, prioritize backlog, and assign developers.',
    },
  ],
  inprogress: [
    {
      id: 'task-2',
      title: 'Design board layout',
      description: 'Create mockups and finalize visual styling for the Kanban app.',
    },
  ],
  done: [
    {
      id: 'task-3',
      title: 'Install React and Vite',
      description: 'Set up the project with React, Vite, and ESLint.',
    },
  ],
}

const STORAGE_KEY = 'kanban_tasks_v1'

function KanbanBoard() {
  const [columns, setColumns] = useState(() => {
    try {
      const saved = window.localStorage.getItem(STORAGE_KEY)
      return saved ? JSON.parse(saved) : sampleTasks
    } catch (error) {
      return sampleTasks
    }
  })
  const [search, setSearch] = useState('')
  const [filterStatus, setFilterStatus] = useState('all')
  const [editingTask, setEditingTask] = useState(null)

  useEffect(() => {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(columns))
  }, [columns])

  const filteredColumns = useMemo(() => {
    const query = search.trim().toLowerCase()
    const matchesTask = (task) => {
      if (!query) return true
      return (
        task.title.toLowerCase().includes(query) ||
        task.description.toLowerCase().includes(query)
      )
    }

    return {
      todo:
        filterStatus === 'all' || filterStatus === 'todo'
          ? columns.todo.filter(matchesTask)
          : [],
      inprogress:
        filterStatus === 'all' || filterStatus === 'inprogress'
          ? columns.inprogress.filter(matchesTask)
          : [],
      done:
        filterStatus === 'all' || filterStatus === 'done'
          ? columns.done.filter(matchesTask)
          : [],
    }
  }, [columns, filterStatus, search])

  const totalCounts = useMemo(
    () => ({
      todo: columns.todo.length,
      inprogress: columns.inprogress.length,
      done: columns.done.length,
    }),
    [columns],
  )

  const handleAddTask = (task) => {
    const newTask = {
      id: `task-${Date.now()}`,
      title: task.title,
      description: task.description,
    }
    setColumns((current) => ({
      ...current,
      [task.status]: [newTask, ...current[task.status]],
    }))
    setEditingTask(null)
  }

  const handleUpdateTask = (task) => {
    setColumns((current) => {
      const sourceStatus = Object.keys(current).find((status) =>
        current[status].some((item) => item.id === task.id),
      )
      if (!sourceStatus) return current

      const updatedColumns = {
        todo: current.todo.filter((item) => item.id !== task.id),
        inprogress: current.inprogress.filter((item) => item.id !== task.id),
        done: current.done.filter((item) => item.id !== task.id),
      }

      const targetList = updatedColumns[task.status]
      updatedColumns[task.status] = [
        { id: task.id, title: task.title, description: task.description },
        ...targetList,
      ]

      return updatedColumns
    })
    setEditingTask(null)
  }

  const handleDeleteTask = (taskId) => {
    setColumns((current) => ({
      todo: current.todo.filter((task) => task.id !== taskId),
      inprogress: current.inprogress.filter((task) => task.id !== taskId),
      done: current.done.filter((task) => task.id !== taskId),
    }))
    if (editingTask?.id === taskId) {
      setEditingTask(null)
    }
  }

  const handleDragEnd = (result) => {
    const { destination, source, draggableId } = result
    if (!destination) return
    if (
      destination.droppableId === source.droppableId &&
      destination.index === source.index
    ) {
      return
    }

    setColumns((current) => {
      const sourceList = Array.from(current[source.droppableId])
      const destinationList = Array.from(current[destination.droppableId])
      const [movedTask] = sourceList.splice(source.index, 1)
      if (!movedTask) {
        return current
      }

      if (source.droppableId === destination.droppableId) {
        sourceList.splice(destination.index, 0, movedTask)
        return {
          ...current,
          [source.droppableId]: sourceList,
        }
      }

      destinationList.splice(destination.index, 0, movedTask)
      return {
        ...current,
        [source.droppableId]: sourceList,
        [destination.droppableId]: destinationList,
      }
    })
  }

  const currentTask = editingTask
    ? {
        ...editingTask,
        status: Object.keys(columns).find((status) =>
          columns[status].some((task) => task.id === editingTask.id),
        ),
      }
    : null

  return (
    <div className="board-shell">
      <div className="board-header">
        <div className="branding">
          <h1>Task Kanban Board</h1>
          <p>
            Manage your workflow with a modern board designed for clarity,
            speed, and responsive collaboration.
          </p>
        </div>

        <div className="stat-grid">
          <div className="stat-card">
            <strong>{totalCounts.todo}</strong>
            <span>To Do</span>
          </div>
          <div className="stat-card">
            <strong>{totalCounts.inprogress}</strong>
            <span>In Progress</span>
          </div>
          <div className="stat-card">
            <strong>{totalCounts.done}</strong>
            <span>Done</span>
          </div>
        </div>
      </div>

      <div className="task-actions">
        <TaskForm
          onSubmit={editingTask ? handleUpdateTask : handleAddTask}
          editingTask={currentTask}
          onCancel={() => setEditingTask(null)}
        />

        <div className="task-actions-panel">
          <div className="filters">
            <label htmlFor="search">Search tasks</label>
            <input
              id="search"
              type="search"
              placeholder="Search by title or description"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
            />
          </div>

          <div className="filters">
            <label htmlFor="statusFilter">Filter by status</label>
            <select
              id="statusFilter"
              value={filterStatus}
              onChange={(event) => setFilterStatus(event.target.value)}
            >
              <option value="all">All statuses</option>
              <option value="todo">To Do</option>
              <option value="inprogress">In Progress</option>
              <option value="done">Done</option>
            </select>
          </div>

          <div className="filters filter-group">
            <p>
              Drag and drop cards between columns to update their progress.
              Tasks are saved automatically in your browser.
            </p>
          </div>
        </div>
      </div>

      <DragDropContext onDragEnd={handleDragEnd}>
        <div className="board-columns">
          {columnConfig.map((column) => (
            <Column
              key={column.id}
              status={column.id}
              title={column.title}
              tasks={filteredColumns[column.id]}
              totalCount={totalCounts[column.id]}
              onEdit={(task) => setEditingTask(task)}
              onDelete={handleDeleteTask}
            />
          ))}
        </div>
      </DragDropContext>
    </div>
  )
}

export default KanbanBoard
