import { Droppable } from 'react-beautiful-dnd'
import TaskCard from './TaskCard.jsx'

function Column({ status, title, tasks, totalCount, onEdit, onDelete }) {
  return (
    <section className="task-column">
      <div className="column-header">
        <div>
          <h2>{title}</h2>
          <span>{totalCount} tasks</span>
        </div>
      </div>

      <Droppable droppableId={status}>
        {(provided, snapshot) => (
          <div
            ref={provided.innerRef}
            {...provided.droppableProps}
            className={snapshot.isDraggingOver ? 'column-body drag-over' : 'column-body'}
          >
            {tasks.length === 0 ? (
              <div className="empty-message">No tasks in this column yet.</div>
            ) : (
              tasks.map((task, index) => (
                <TaskCard
                  key={task.id}
                  task={task}
                  index={index}
                  onEdit={() => onEdit({ ...task, status })}
                  onDelete={() => onDelete(task.id)}
                />
              ))
            )}
            {provided.placeholder}
          </div>
        )}
      </Droppable>
    </section>
  )
}

export default Column
