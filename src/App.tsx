import type { FormEvent } from 'react'
import { useState } from 'react'
import { ListTodo, PencilLine, Trash2, X } from 'lucide-react'

import { ThemeToggle } from './components/theme-toggle'
import { Button } from '@/components/ui/button'
import { ButtonGroup, ButtonGroupSeparator } from '@/components/ui/button-group'
import { Checkbox } from '@/components/ui/checkbox'
import {
  Empty,
  EmptyContent,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from '@/components/ui/empty'
import { Input } from '@/components/ui/input'
import { Item, ItemActions, ItemContent, ItemTitle } from '@/components/ui/item'
import { cn } from '@/lib/utils'


// Type that represents our todo model
type Todo = {
  id: string
  text: string
  completed: boolean
}


// Type for todo filter status's
type TodoFilter = 'all' | 'active' | 'completed'


// Tailwind styles to programmactially change the button style when active
const activeFilterButtonClass =
  'bg-muted text-foreground dark:border-white/10 dark:bg-black/30'


const App = () => {
  const [todo, setTodo] = useState('')
  const [todos, setTodos] = useState<Todo[]>([])
  const [editingId, setEditingId] = useState<string | null>(null)
  const [editingText, setEditingText] = useState('')
  const [filter, setFilter] = useState<TodoFilter>('all')

  // Returns the filtered list of todos based on the type of filter 
  // the user selected
  const filteredTodos = todos.filter((item) => {
    if (filter === 'active') {
      return !item.completed
    }

    if (filter === 'completed') {
      return item.completed
    }

    return true
  });


  return (
    <main className="min-h-screen bg-background text-foreground transition-colors">
      <div className="mx-auto flex max-w-3xl flex-col gap-8 p-6">
        <div className="flex justify-end">
          <ThemeToggle />
        </div>

        <header className="flex w-full flex-col gap-2">
          <h1 className="scroll-m-20 text-4xl font-extrabold tracking-tight text-balance lg:text-5xl">
            Todo List
          </h1>
          <p className="text-muted-foreground">
            Add tasks below and keep track of what needs to get done.
          </p>
        </header>

        <section className="flex w-full flex-col gap-4">
          <form onSubmit={handleSubmit} className="flex w-full mb-[20%]">
            <div className="relative w-full">
              <Input
                type="text"
                value={todo}
                onChange={(event) => setTodo(event.target.value)}
                placeholder="Enter a todo item and press Enter"
                aria-label="Todo item"
                className="h-auto w-full rounded-lg bg-background px-4 py-3 pr-12 text-foreground shadow-sm"
              />

              {todo && (
                <Button
                  type="button"
                  variant="ghost"
                  size="icon-sm"
                  onMouseDown={(event) => {
                    event.preventDefault()
                    setTodo('')
                  }}
                  aria-label="Clear todo input"
                  className="absolute top-1/2 right-2 z-10 -translate-y-1/2 text-muted-foreground hover:text-foreground"
                >
                  <X />
                </Button>
              )}
            </div>
          </form>

          <div className="flex justify-end">
            <ButtonGroup className={cn(todos.length === 0 && 'opacity-60')}>
              <Button
                type="button"
                variant="outline"
                size="sm"
                disabled={todos.length === 0}
                onClick={() => setFilter('all')}
                  className={cn(
                    filter === 'all' && todos.length > 0 && activeFilterButtonClass,
                  )}
              >
                All
              </Button>
              <ButtonGroupSeparator />
              <Button
                type="button"
                variant="outline"
                size="sm"
                disabled={todos.length === 0}
                onClick={() => setFilter('active')}
                  className={cn(
                    filter === 'active' && todos.length > 0 && activeFilterButtonClass,
                  )}
              >
                Active
              </Button>
              <ButtonGroupSeparator />
              <Button
                type="button"
                variant="outline"
                size="sm"
                disabled={todos.length === 0}
                onClick={() => setFilter('completed')}
                  className={cn(
                    filter === 'completed' && todos.length > 0 && activeFilterButtonClass,
                  )}
              >
                Completed
              </Button>
            </ButtonGroup>
          </div>

          <div className="flex w-full flex-col gap-6">
            {todos.length === 0 ? (
              <Empty className="rounded-xl border border-dashed border-border bg-card/40 py-10">
                <EmptyHeader>
                  <EmptyMedia variant="icon">
                    <ListTodo />
                  </EmptyMedia>
                  <EmptyTitle>No todos yet</EmptyTitle>
                  <EmptyDescription>
                    Start by typing a task above and pressing Enter. Your active and completed items will appear here.
                  </EmptyDescription>
                </EmptyHeader>
                <EmptyContent className="text-muted-foreground">
                  Try adding something small like “Review notes” or “Reply to email”.
                </EmptyContent>
              </Empty>
            ) : (
              filteredTodos.map((item, index) => (
                <Item
                  key={item.id}
                  className={cn(
                    editingId === item.id
                      ? 'rounded-b-lg items-center'
                      : 'rounded-b-lg items-start gap-3 sm:items-center',
                    item.completed &&
                      'bg-zinc-100 dark:border-white/10 dark:bg-black/20',
                  )}
                >
                  <Checkbox
                    checked={item.completed}
                    onCheckedChange={() => handleToggleComplete(item.id)}
                    aria-label={`Mark todo ${index + 1} as ${item.completed ? 'incomplete' : 'complete'}`}
                    className="mt-0.5 sm:mt-0"
                  />

                  <ItemContent>
                    {editingId === item.id ? (
                      <Input
                        type="text"
                        value={editingText}
                        onChange={(event) => setEditingText(event.target.value)}
                        aria-label={`Edit todo ${index + 1}`}
                        className="h-9 w-full rounded-lg bg-background/80 px-3 py-2 text-sm text-foreground shadow-none"
                        autoFocus
                        onKeyDown={(event) => {
                          if (event.key === 'Enter') {
                            event.preventDefault()
                            handleSaveEdit(item.id)
                          }

                          if (event.key === 'Escape') {
                            handleCancelEdit()
                          }
                        }}
                      />
                    ) : (
                      <ItemTitle
                        className={cn(
                          'truncate whitespace-normal wrap-break-word transition-colors',
                          item.completed && 'text-muted-foreground line-through',
                        )}
                      >
                        {item.text}
                      </ItemTitle>
                    )}
                  </ItemContent>

                  <ItemActions className="self-center">
                    {editingId === item.id ? (
                      <>
                        <Button size="sm" onClick={() => handleSaveEdit(item.id)}>
                          Save
                        </Button>
                        <Button size="sm" variant="outline" onClick={handleCancelEdit}>
                          Cancel
                        </Button>
                      </>
                    ) : (
                      <>
                        <Button size="sm" variant="outline" onClick={() => handleStartEdit(item)}>
                          <PencilLine />
                          Edit
                        </Button>
                        <Button size="sm" variant="purple" onClick={() => handleDelete(item.id)}>
                          <Trash2 />
                          Delete
                        </Button>
                      </>
                    )}
                  </ItemActions>
                </Item>
              ))
            )}
          </div>
        </section>
      </div>
    </main>
  )

  // Adds a new todo item when the user hits the enter button
  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    // Prevent the default browser behavior so the page doesn't refresh on enter click
    event.preventDefault()

    // Remove whitespaces from the users todo text
    const trimmedTodo = todo.trim()

    // If the user didn't enter any text, then we just leave
    if (!trimmedTodo) {
      return
    }

    // Add the new item to the list of todos
    setTodos((currentTodos) => [
      ...currentTodos,
      { id: crypto.randomUUID(), text: trimmedTodo, completed: false },
    ])

    // Now that we are done adding the new item, clear the input text for the next item
    setTodo('')
  }


  function handleToggleComplete(id: Todo['id']) {
    // Update the list of todos marking them complete
    setTodos((currentTodos) => {
      // Map over the list of todos and change the completed status
      const updatedTodos = currentTodos.map((item) =>
        item.id === id ? { ...item, completed: !item.completed } : item,
      )

      // The following lines of code keep completed todos visually at the bottom of the list automatically. 
      // Without it, todos would stay in the order they were added regardless of their status — so checking off item #1 would leave it sitting at the top with a strikethrough, 
      // mixed in with active items.
      // By splitting and recombining on every toggle, the state array is always [...active, ...completed],
      // so the UI naturally shows active work first without any extra sorting logic elsewhere.
      const incompleteTodos = updatedTodos.filter((item) => !item.completed)
      const completedTodos = updatedTodos.filter((item) => item.completed)

      // Combine them and return them with incomplete todos being first (at the top of the list)
      return [...incompleteTodos, ...completedTodos]
    })
  }


  function handleDelete(id: Todo['id']) {
    // Remove the todo we want to delete when we find it in the list of todos
    setTodos((currentTodos) => currentTodos.filter((item) => item.id !== id))

    // Get out of "edit mode" now that we are done
    if (editingId === id) {
      setEditingId(null)
      setEditingText('')
    }
  }


  function handleStartEdit(item: Todo) {
    setEditingId(item.id)
    setEditingText(item.text)
  }


  function handleCancelEdit() {
    setEditingId(null)
    setEditingText('')
  }


  function handleSaveEdit(id: Todo['id']) {
    // Get rid of whitespace
    const trimmedTodo = editingText.trim()

    // If the user didn't enter any text, then leave
    if (!trimmedTodo) {
      return
    }

    // Find the item we want to edit in the list of todos and update the text
    setTodos((currentTodos) =>
      currentTodos.map((item) =>
        item.id === id ? { ...item, text: trimmedTodo } : item,
      ),
    )
    
    // Get out of edit mode now that we are done
    handleCancelEdit()
  }
};


export default App
