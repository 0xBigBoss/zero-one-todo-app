import { useState } from 'react'
import { useQuery, zero } from '~/src/zero/client'
import { allTodos } from '~/src/data/queries/todo'

export default function TodoApp() {
  const [newTitle, setNewTitle] = useState('')
  const [todos] = useQuery(allTodos)

  const handleAdd = () => {
    const title = newTitle.trim()
    if (!title) return
    zero.mutate.todo.add({
      id: crypto.randomUUID(),
      title,
    })
    setNewTitle('')
  }

  const handleToggle = (id: string, completed: boolean) => {
    zero.mutate.todo.toggle({ id, completed: !completed })
  }

  const handleDelete = (id: string) => {
    zero.mutate.todo.delete({ id })
  }

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') handleAdd()
  }

  return (
    <div style={styles.container}>
      <h1 style={styles.title}>Todo App</h1>
      <p style={styles.subtitle}>One + Zero + on-zero</p>

      <div style={styles.inputRow}>
        <input
          style={styles.input}
          value={newTitle}
          onChange={(e) => setNewTitle(e.target.value)}
          onKeyDown={handleKeyDown}
          placeholder="What needs to be done?"
          autoFocus
        />
        <button style={styles.addButton} onClick={handleAdd}>
          Add
        </button>
      </div>

      <ul style={styles.list}>
        {todos.map((todo) => (
          <li key={todo.id} style={styles.item}>
            <label style={styles.label}>
              <input
                type="checkbox"
                checked={todo.completed}
                onChange={() => handleToggle(todo.id, todo.completed)}
                style={styles.checkbox}
              />
              <span
                style={{
                  ...styles.text,
                  ...(todo.completed ? styles.completed : {}),
                }}
              >
                {todo.title}
              </span>
            </label>
            <button
              style={styles.deleteButton}
              onClick={() => handleDelete(todo.id)}
            >
              x
            </button>
          </li>
        ))}
      </ul>

      {todos.length === 0 && (
        <p style={styles.empty}>No todos yet. Add one above!</p>
      )}
    </div>
  )
}

const styles: Record<string, React.CSSProperties> = {
  container: {
    maxWidth: 500,
    margin: '40px auto',
    padding: 20,
  },
  title: {
    fontSize: 32,
    fontWeight: 700,
    textAlign: 'center',
    color: '#333',
  },
  subtitle: {
    fontSize: 14,
    textAlign: 'center',
    color: '#999',
    marginBottom: 24,
  },
  inputRow: {
    display: 'flex',
    gap: 8,
    marginBottom: 16,
  },
  input: {
    flex: 1,
    padding: '10px 14px',
    fontSize: 16,
    border: '1px solid #ddd',
    borderRadius: 6,
    outline: 'none',
  },
  addButton: {
    padding: '10px 20px',
    fontSize: 16,
    backgroundColor: '#333',
    color: '#fff',
    border: 'none',
    borderRadius: 6,
    cursor: 'pointer',
  },
  list: {
    listStyle: 'none',
  },
  item: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: '12px 14px',
    backgroundColor: '#fff',
    borderRadius: 6,
    marginBottom: 6,
    border: '1px solid #eee',
  },
  label: {
    display: 'flex',
    alignItems: 'center',
    gap: 10,
    flex: 1,
    cursor: 'pointer',
  },
  checkbox: {
    width: 18,
    height: 18,
    cursor: 'pointer',
  },
  text: {
    fontSize: 16,
    color: '#333',
  },
  completed: {
    textDecoration: 'line-through',
    color: '#aaa',
  },
  deleteButton: {
    background: 'none',
    border: 'none',
    color: '#ccc',
    fontSize: 18,
    cursor: 'pointer',
    padding: '4px 8px',
  },
  empty: {
    textAlign: 'center',
    color: '#999',
    marginTop: 20,
  },
}
