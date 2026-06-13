import { useEffect, useState } from 'react'

const defaultTask = {
  title: '',
  description: '',
  status: 'todo',
}

function TaskForm({ onSubmit, editingTask, onCancel }) {
  const [taskData, setTaskData] = useState(defaultTask)

  useEffect(() => {
    if (editingTask) {
      setTaskData({
        title: editingTask.title || '',
        description: editingTask.description || '',
        status: editingTask.status || 'todo',
        id: editingTask.id,
      })
    } else {
      setTaskData(defaultTask)
    }
  }, [editingTask])

  const handleChange = (field) => (event) => {
    setTaskData((current) => ({ ...current, [field]: event.target.value }))
  }

  const handleSubmit = (event) => {
    event.preventDefault()
    if (!taskData.title.trim()) {
      return
    }
    onSubmit(taskData)
    setTaskData(defaultTask)
  }

  return (
    <form className="task-form" onSubmit={handleSubmit}>
      <h2>{editingTask ? 'Edit task' : 'Create new task'}</h2>

      <div className="field">
        <label htmlFor="title">Task title</label>
        <input
          id="title"
          type="text"
          value={taskData.title}
          onChange={handleChange('title')}
          placeholder="Enter a title"
          required
        />
      </div>

      <div className="field">
        <label htmlFor="description">Description</label>
        <textarea
          id="description"
          value={taskData.description}
          onChange={handleChange('description')}
          placeholder="Add details about the task"
        />
      </div>

      <div className="field">
        <label htmlFor="status">Status</label>
        <select
          id="status"
          value={taskData.status}
          onChange={handleChange('status')}
        >
          <option value="todo">To Do</option>
          <option value="inprogress">In Progress</option>
          <option value="done">Done</option>
        </select>
      </div>

      <div className="task-form-actions">
        <button type="submit" className="button">
          {editingTask ? 'Save changes' : 'Add task'}
        </button>
        {editingTask && (
          <button type="button" className="button secondary" onClick={onCancel}>
            Cancel
          </button>
        )}
      </div>
    </form>
  )
}

export default TaskForm
