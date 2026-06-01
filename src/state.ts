export interface Card {
  id: string
  title: string
  description: string
  columnId: 'new' | 'doing' | 'done'
  priority: string
  category: string
  createdAt: string
  assignee: string[]
}

export interface Column {
  id: string
  name: string
  position: number
}

export interface AppState {
  cards: Card[]
  addingCard: Record<string, boolean>
  people: string[]
  loading: boolean
  error: string | null
}

export interface User {
  id: string
  name: string
  role: string
}

interface ApiResponse<T> {
  success: boolean
  data: T
}

async function getCards(): Promise<Card[]> {
  try {
    const response = await fetch("http://localhost:3000/api/cards")
    const result = await response.json()
    
    if (!result.success) {
      throw new Error('Failed to fetch cards')
    }
    
    return result.data
  } catch (error) {
    console.error('Error fetching cards:', error)
    return []
  }
}

async function getPeople(): Promise<string[]> {
  try {
    const response = await fetch("http://localhost:3000/api/users")
    const result = await response.json() as ApiResponse<User[]>
    
    if (!result.success) {
      throw new Error('Failed to fetch users')
    }
    
    return result.data.map((user: User) => user.name)
  } catch (error) {
    console.error('Error fetching users:', error)
    return []
  }
}

export async function initializeState(): Promise<AppState> {
  const [cards, people] = await Promise.all([
    getCards(),
    getPeople()
  ])

  return {
    cards,
    addingCard: { 'new': false, 'doing': false, 'done': false },
    people,
    loading: false,
    error: null
  }
}

export async function addCard(
  state: AppState,
  columnId: string,
  title: string,
  description: string,
  category: string,
  priority: 'low' | 'medium' | 'high',
  assignee: string[] = []
): Promise<Card | null> {
  try {
    const response = await fetch("http://localhost:3000/api/cards", {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        title,
        description,
        category,
        priority,
        columnId,
        userId: assignee[0] || null,
      })
    })

    const result = await response.json()

    if (!result.success) {
      throw new Error('Failed to add card')
    }

    const newCard: Card = {
      id: result.data.id,
      title: result.data.title,
      description: result.data.description,
      category,
      columnId: columnId as 'new' | 'doing' | 'done',
      priority,
      assignee,
      createdAt: ""
    }

    state.cards.push(newCard)
    return newCard
  } catch (error) {
    console.error('Error adding card:', error)
    state.error = 'Failed to add card'
    return null
  }
}

export async function deleteCard(state: AppState, id: string): Promise<boolean> {
  try {
    const response = await fetch(`http://localhost:3000/api/cards/${id}`, {
      method: 'DELETE'
    })

    const result = await response.json()

    if (!result.success) {
      throw new Error('Failed to delete card')
    }

    state.cards = state.cards.filter(card => card.id !== id)
    return true
  } catch (error) {
    console.error('Error deleting card:', error)
    state.error = 'Failed to delete card'
    return false
  }
}

export async function getCardsByStatus(state: AppState, columnId: string): Promise<Card[]> {
  return state.cards.filter(card => card.columnId === columnId)
}

export async function updateCardAssignees(
  state: AppState,
  id: string,
  assignee: string[]
): Promise<boolean> {
  try {
    const response = await fetch(`http://localhost:3000/api/cards/${id}`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        assignee: assignee[0] || null,
      })
    })

    const result = await response.json()

    if (!result.success) {
      throw new Error('Failed to update card')
    }

    const card = state.cards.find(c => c.id === id)
    if (card) {
      card.assignee = assignee
    }
    return true
  } catch (error) {
    console.error('Error updating card:', error)
    state.error = 'Failed to update card'
    return false
  }
}

export async function updateCard(
  state: AppState,
  id: string,
  updates: Partial<Omit<Card, 'id'>>
): Promise<Card | null> {
  try {
    const response = await fetch(`http://localhost:3000/api/cards/${id}`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(updates)
    })

    const result = await response.json()

    if (!result.success) {
      throw new Error('Failed to update card')
    }

    const card = state.cards.find(c => c.id === id)
    if (card) {
      Object.assign(card, updates)
    }
    return card || null
  } catch (error) {
    console.error('Error updating card:', error)
    state.error = 'Failed to update card'
    return null
  }
}

export async function refreshCards(state: AppState): Promise<Card[]> {
  try {
    const freshCards = await getCards()
    state.cards = freshCards
    return freshCards
  } catch (error) {
    console.error('Error refreshing cards:', error)
    return state.cards
  }
}
