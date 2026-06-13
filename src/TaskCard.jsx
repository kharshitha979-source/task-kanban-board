import { Draggable } from 'react-beautiful-dnd'

function TaskCard({ task, index, onEdit, onDelete }) {
  return (
    <Draggable draggableId={task.id} index={index}>
      {(provided, snapshot) => (
        <article
          ref={provided.innerRef}
          {...provided.draggableProps}
          {...provided.dragHandleProps}
          className={snapshot.isDragging ? 'task-card dragging' : 'task-card'}
        >
          <div className="card-content">
            <h3>{task.title}</h3>
            <p>{task.description}</p>
          </div>
          <div className="card-actions">
            <button type="button" className="action edit" onClick={onEdit}>
              Edit
            </button>
            <button type="button" className="action delete" onClick={onDelete}>
              Delete
            </button>
          </div>
        </article>
      )}
    </Draggable>
  )
}

export default TaskCard
