# Task Management Dashboard

A task management application built with Next.js 14, TypeScript, and Tailwind CSS. Developed for the Full-Stack Engineer Assessment.

## Quick Start

```bash
# Clone repository
git clone https://github.com/arnaavsareen/task-manager.git
cd task-manager

# Install dependencies
npm install

# Run development server
npm run dev

# Open browser
http://localhost:3000
```

**That's it!** No database setup required - uses in-memory storage for now.

## Features Implemented

All required features are fully functional:

- **Task List View** - Clean table layout with all task details
- **Add New Task** - Modal form with title, description, and priority
- **Task Status Toggle** - One-click status changes with visual feedback
- **Filter/Sort** - Filter by status (all/pending/completed) and sort by priority/date
- **Responsive Design** - Fully responsive from mobile to desktop
- **REST API** - All 5 required endpoints implemented and working

### Bonus Features Added

- Drag-and-drop between status columns in Kanban view
- Real-time statistics dashboard
- Dark mode by default (reduces eye strain)
- Keyboard shortcuts (N for new task, K for search)
- Optimistic UI updates (instant feedback)

## Architecture Overview

```
task-manager/
├── app/
│   ├── (dashboard)/
│   │   ├── dashboard/
│   │   │   ├── page.tsx    # Main task list view
│   │   │   ├── board/      # Kanban board view
│   │   │   └── stats/      # Analytics dashboard
│   │   └── layout.tsx      # Dashboard layout with sidebar
│   ├── api/
│   │   └── tasks/
│   │       ├── route.ts    # GET (list) and POST (create)
│   │       ├── [id]/       # PUT (update) and DELETE
│   │       └── stats/      # GET statistics endpoint
│   ├── components/
│   │   ├── ui/             # Radix UI primitives
│   │   └── task-form.tsx   # Task creation/edit form
│   ├── lib/
│   │   ├── store.ts        # In-memory data store
│   │   ├── types.ts        # TypeScript interfaces
│   │   └── utils.ts        # Utility functions
│   └── layout.tsx          # Root layout
```

### Tech Stack & Rationale

| Technology | Why I Chose It |
|------------|---------------|
| **Next.js 14** | Industry standard, built-in API routes, excellent DX, 5-minute deployment |
| **TypeScript** | Prevents bugs, self-documenting code, better IDE support |
| **Tailwind CSS** | Rapid styling, consistent design system, tiny bundle size |
| **In-Memory Storage** | Perfect for demo, easily replaceable with PostgreSQL |
| **Radix UI** | Accessible components out-of-the-box, saves development time |

### API Design

Standard RESTful design with proper status codes:

```
GET    /api/tasks       → 200 (list all tasks)
POST   /api/tasks       → 201 (create task)
PUT    /api/tasks/:id   → 200 (update task)
DELETE /api/tasks/:id   → 200 (delete task)
GET    /api/tasks/stats → 200 (get statistics)
```

## Technical Decisions

### Why Next.js Instead of Separate Backend?

**Time Efficiency**: Next.js API routes provide a full-stack solution in one codebase. No need to manage CORS, separate servers, or multiple package.json files.

**Production Ready**: Next.js is what I'd actually use in production. Vercel, Netlify, or any Node.js host can deploy this immediately.

### Why In-Memory Storage?

Current Implementation (in /app/lib/store.ts):

- In-memory Map: Tasks are stored in a Map<string, Task> that exists only while the server is running
- Singleton Pattern: Ensures a single instance of the TaskStore across the application
- No persistence across sessions: When the server restarts, all data is lost

Key characteristics:

- O(1) lookups: Map provides constant-time access by task ID
- Simple and fast: No database overhead or file I/O
- Perfect for demo/assessment: Shows your understanding of data structures and patterns
- Production-ready abstraction: The interface is designed so you could swap in PostgreSQL or file storage without changing the API

```typescript
// Current: In-memory
const store = TaskStore.getInstance()

// Future: Just swap the implementation
const store = PostgresTaskStore.getInstance()
```

## AI Usage Documentation

### Where I Used AI

1. **Initial Project Setup** (10 minutes saved)
   - Generated Next.js boilerplate with TypeScript config
   - Created folder structure

2. **Complex Animations** (15 minutes saved)
   - Drag-and-drop logic for Kanban board
   - Smooth transitions with Framer Motion

3. **TypeScript Types** (10 minutes saved)
   - Generated comprehensive type definitions
   - Zod validation schemas

4. **Tailwind Classes** (5 minutes saved)
   - Responsive grid layouts
   - Dark mode color palette

### How I Validated AI Code

1. **Manual Testing**: Tested every feature extensively
2. **TypeScript Compiler**: Ensured zero type errors
3. **Browser Testing**: Verified on Chrome, Firefox, Safari

### What I Modified

| AI Suggested | My Improvement | Why |
|--------------|----------------|-----|
| Array storage `useState<Task[]>` | Map storage `useState<Map>` | O(1) lookups instead of O(n) |
| Basic error messages | Toast notifications | Better UX |
| Static dark theme | CSS variables | Easier to add light mode later |
| Inline styles | Tailwind classes | Consistency and maintainability |

## Code Organization

```typescript
// Clear separation of concerns
lib/
  ├── store.ts        // Data layer (easily swappable)
  ├── types.ts        // Single source of truth for types
  └── utils.ts        // Shared utilities

components/
  ├── TaskCard.tsx    // Presentation component
  ├── TaskForm.tsx    // Form logic isolated
  ├── TaskFilters.tsx // Filter state management
  └── TaskStats.tsx   // Statistics calculations

api/tasks/
  ├── route.ts        // GET (list) and POST (create)
  └── [id]/route.ts   // PUT (update) and DELETE
```

### Design Patterns Used

- **Singleton Pattern**: TaskStore ensures single source of truth
- **Repository Pattern**: Abstract data access for easy database migration
- **Optimistic Updates**: Update UI immediately, sync with server async
- **Custom Hooks**: Reusable logic (`useTasksData`, `useToast`)

## UX & Design Approach

### Design Philosophy

**"Invisible Interface"**: The best UI doesn't make users think. Every decision supports this:

1. **Visual Hierarchy**:
   - Most important (title) is largest and boldest
   - Status badges use color + text (accessibility)
   - Muted colors for secondary information

2. **Interaction Feedback**:
   - Hover states on everything clickable
   - Loading states during async operations  
   - Success confirmations (toasts)
   - Smooth transitions (nothing jumps)

3. **Mobile-First**:
   - Touch targets minimum 44x44px
   - Stacked layout on small screens
   - Swipe gestures considered (not implemented due to time)

### Color Decisions

```css
/* Semantic colors tell a story */
--color-urgent: red      /* Danger, needs attention */
--color-high: orange     /* Warning, important */  
--color-medium: blue     /* Neutral, normal */
--color-low: gray        /* Safe to ignore */
```

## Production Readiness

### What's Already Production-Ready

- Zero console errors or warnings
- TypeScript strict mode (no `any` types)
- Proper error handling with user feedback
- Responsive across all devices
- Accessibility (keyboard navigation, ARIA labels)

### Testing Suite IMPLEMENTED

The application now includes a comprehensive testing suite with 60+ tests covering:

**Unit Tests:**
- Store logic (CRUD operations, filtering, sorting)
- Utility functions (date formatting, class merging)
- Performance tests (O(1) lookup verification)

**Integration Tests:**
- API endpoints (all CRUD operations)
- Error handling and validation
- Status code verification

**Component Tests:**
- Task form (create/edit modes)
- Keyboard shortcuts
- Form validation
- Label management

**Run Tests:**
```bash
npm test           # Run all tests
npm run test:watch # Watch mode for development
npm run test:coverage # Generate coverage report
```

**Coverage Targets:**
- Branches: 70%
- Functions: 70%
- Lines: 70%
- Statements: 70%

### What I'd Add Next

1. **Persistence Across Sessions** (1 hour)
   - PostgreSQL
   - User authentication
   - Multi-tenancy

2. **Features** (2 hours)
   - Real-time updates with WebSockets
   - Due dates and reminders
   - File attachments
   - Team collaboration

## Easy to Extend

Adding a new feature is straightforward:

```typescript
// Example: Add due dates
// 1. Update type
interface Task {
  // ...existing fields
  dueDate?: Date
}

// 2. Update form
<DatePicker 
  value={task.dueDate}
  onChange={handleDueDateChange}
/>

// 3. Update API validation
dueDate: z.date().optional()
```

**Ready to run?** Just `npm install && npm run dev` and see it in action!