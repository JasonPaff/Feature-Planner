# UI/UX Design Specifications

## Document Information
- **Project Name**: Feature Planning Assistant
- **Version**: 1.0.0
- **Last Updated**: 2025-10-26
- **Document Type**: User Interface & Experience Design

---

## 1. Design System Overview

### 1.1 Design Principles

1. **Clarity**: Every action and state should be immediately clear
2. **Efficiency**: Minimize clicks and cognitive load
3. **Consistency**: Consistent patterns throughout the application
4. **Feedback**: Provide immediate feedback for all actions
5. **Progressive Disclosure**: Show information as needed, not all at once
6. **Forgiving**: Allow users to undo/rollback actions

### 1.2 Technology Stack

- **UI Framework**: React with Next.js
- **Component Library**: ShadCN UI
- **Styling**: Tailwind CSS
- **AI Components**: AI Elements library
- **Icons**: Lucide React

### 1.3 Color Palette

```css
/* Primary Colors */
--primary: 222.2 47.4% 11.2%;      /* Dark blue-gray */
--primary-foreground: 210 40% 98%; /* Light text */

/* Secondary Colors */
--secondary: 210 40% 96.1%;        /* Light gray */
--secondary-foreground: 222.2 47.4% 11.2%; /* Dark text */

/* Accent Colors */
--accent: 210 40% 96.1%;
--accent-foreground: 222.2 47.4% 11.2%;

/* Status Colors */
--success: 142 76% 36%;    /* Green */
--warning: 38 92% 50%;     /* Orange */
--error: 0 84% 60%;        /* Red */
--info: 221 83% 53%;       /* Blue */

/* Neutral Colors */
--background: 0 0% 100%;
--foreground: 222.2 84% 4.9%;
--muted: 210 40% 96.1%;
--muted-foreground: 215.4 16.3% 46.9%;
--border: 214.3 31.8% 91.4%;

/* Priority Colors */
--critical: 0 84% 60%;     /* Red */
--high: 38 92% 50%;        /* Orange */
--medium: 45 93% 47%;      /* Yellow */
--low: 142 76% 36%;        /* Green */
```

### 1.4 Typography

```css
/* Font Families */
--font-sans: 'Inter', system-ui, sans-serif;
--font-mono: 'JetBrains Mono', 'Fira Code', monospace;

/* Font Sizes */
--text-xs: 0.75rem;    /* 12px */
--text-sm: 0.875rem;   /* 14px */
--text-base: 1rem;     /* 16px */
--text-lg: 1.125rem;   /* 18px */
--text-xl: 1.25rem;    /* 20px */
--text-2xl: 1.5rem;    /* 24px */
--text-3xl: 1.875rem;  /* 30px */
--text-4xl: 2.25rem;   /* 36px */

/* Font Weights */
--font-normal: 400;
--font-medium: 500;
--font-semibold: 600;
--font-bold: 700;
```

### 1.5 Spacing System

```css
/* Spacing Scale (Tailwind default) */
--spacing-1: 0.25rem;  /* 4px */
--spacing-2: 0.5rem;   /* 8px */
--spacing-3: 0.75rem;  /* 12px */
--spacing-4: 1rem;     /* 16px */
--spacing-6: 1.5rem;   /* 24px */
--spacing-8: 2rem;     /* 32px */
--spacing-12: 3rem;    /* 48px */
--spacing-16: 4rem;    /* 64px */
```

---

## 2. Application Layout

### 2.1 Main Layout Structure

```
┌─────────────────────────────────────────────────────────────┐
│ Title Bar (Electron Native)                                │
├─────────────────────────────────────────────────────────────┤
│                                                             │
│ ┌─────────────┬─────────────────────────────────────────┐ │
│ │             │                                         │ │
│ │  Sidebar    │          Main Content Area              │ │
│ │  (240px)    │                                         │ │
│ │             │                                         │ │
│ │  - Projects │                                         │ │
│ │  - Settings │                                         │ │
│ │  - Help     │                                         │ │
│ │             │                                         │ │
│ │             │                                         │ │
│ │             │                                         │ │
│ │             │                                         │ │
│ └─────────────┴─────────────────────────────────────────┘ │
│                                                             │
└─────────────────────────────────────────────────────────────┘
```

### 2.2 Sidebar Component

```
┌───────────────────┐
│  App Logo/Name    │
├───────────────────┤
│                   │
│  Projects         │
│  ├─ Project 1     │
│  ├─ Project 2     │
│  └─ + New         │
│                   │
├───────────────────┤
│                   │
│  ⚙️ Settings      │
│  ❓ Help          │
│  📊 Usage         │
│                   │
└───────────────────┘
```

**Component Breakdown**:
- Collapsible sections
- Active project highlighted
- Quick project switcher
- Global actions at bottom

---

## 3. Screen-by-Screen Breakdown

### 3.1 Home/Project List Screen

**Purpose**: Entry point, shows all projects

**Layout**:
```
┌─────────────────────────────────────────────────────────────┐
│ Projects                                    [+ New Project] │
├─────────────────────────────────────────────────────────────┤
│                                                             │
│  ┌────────────────────────────────────────────────────┐    │
│  │ 🗂️ E-Commerce Platform                            │    │
│  │ /Users/name/projects/ecommerce                     │    │
│  │ 12 feature plans • Updated 2 hours ago             │    │
│  │                                        [Open] [⋮]  │    │
│  └────────────────────────────────────────────────────┘    │
│                                                             │
│  ┌────────────────────────────────────────────────────┐    │
│  │ 🗂️ API Gateway Service                            │    │
│  │ /Users/name/projects/api-gateway                   │    │
│  │ 5 feature plans • Updated yesterday                │    │
│  │                                        [Open] [⋮]  │    │
│  └────────────────────────────────────────────────────┘    │
│                                                             │
│  ┌────────────────────────────────────────────────────┐    │
│  │ 🗂️ Mobile App                                     │    │
│  │ /Users/name/projects/mobile-app                    │    │
│  │ 8 feature plans • Updated last week                │    │
│  │                                        [Open] [⋮]  │    │
│  └────────────────────────────────────────────────────┘    │
│                                                             │
└─────────────────────────────────────────────────────────────┘
```

**Components Used**:
- Card (ShadCN)
- Button (ShadCN)
- DropdownMenu (ShadCN) for overflow menu

**Interactions**:
- Click card to open project
- Click "New Project" to open creation dialog
- Click overflow menu for delete/settings

---

### 3.2 New Project Dialog

**Purpose**: Create a new project

**Layout**:
```
┌───────────────────────────────────────────┐
│ Create New Project              [✕]      │
├───────────────────────────────────────────┤
│                                           │
│  Project Name                             │
│  ┌────────────────────────────────────┐  │
│  │ My Awesome Project                 │  │
│  └────────────────────────────────────┘  │
│                                           │
│  Description (Optional)                   │
│  ┌────────────────────────────────────┐  │
│  │                                    │  │
│  │                                    │  │
│  └────────────────────────────────────┘  │
│                                           │
│  Project Root Directory *                 │
│  ┌────────────────────────┐ [Browse...]  │
│  │ /Users/name/projects/  │              │
│  └────────────────────────┘              │
│                                           │
│  ✓ Git repository detected                │
│                                           │
├───────────────────────────────────────────┤
│                      [Cancel] [Create]    │
└───────────────────────────────────────────┘
```

**Components Used**:
- Dialog (ShadCN)
- Input (ShadCN)
- Textarea (ShadCN)
- Button (ShadCN)
- File picker (Electron API)

**Validation**:
- Project name required
- Valid directory path required
- Path must exist and be a directory

---

### 3.3 Project Detail Screen

**Purpose**: Shows project overview and feature plans

**Layout**:
```
┌─────────────────────────────────────────────────────────────┐
│ ← Back to Projects                                          │
├─────────────────────────────────────────────────────────────┤
│ 🗂️ E-Commerce Platform                                     │
│ /Users/name/projects/ecommerce                              │
│                                                             │
│ [⚙️ Settings] [📁 Browse Files] [+ New Feature Plan]       │
├─────────────────────────────────────────────────────────────┤
│                                                             │
│  Feature Plans (12)              [🔍 Search] [⚡ Sort]      │
│                                                             │
│  ┌────────────────────────────────────────────────────┐    │
│  │ Add User Authentication                            │    │
│  │ Step 3/3: Implementation Planning                  │    │
│  │ Last modified: 2 hours ago                         │    │
│  │                              [Open] [Export] [⋮]   │    │
│  └────────────────────────────────────────────────────┘    │
│                                                             │
│  ┌────────────────────────────────────────────────────┐    │
│  │ Payment Integration                                │    │
│  │ Step 2/3: File Discovery                           │    │
│  │ Last modified: Yesterday                           │    │
│  │                              [Open] [Export] [⋮]   │    │
│  └────────────────────────────────────────────────────┘    │
│                                                             │
│  ┌────────────────────────────────────────────────────┐    │
│  │ Shopping Cart Feature                              │    │
│  │ ✓ Completed • 3 days ago                           │    │
│  │ Last modified: 3 days ago                          │    │
│  │                              [Open] [Export] [⋮]   │    │
│  └────────────────────────────────────────────────────┘    │
│                                                             │
└─────────────────────────────────────────────────────────────┘
```

**Components Used**:
- Card (ShadCN)
- Button (ShadCN)
- Input (ShadCN) for search
- Badge (ShadCN) for status
- DropdownMenu (ShadCN)

**Status Indicators**:
- Step 1/3, 2/3, 3/3 with progress indicator
- ✓ Completed badge

---

### 3.4 Project Settings Dialog

**Purpose**: Configure project context files and settings

**Layout**:
```
┌───────────────────────────────────────────────────────┐
│ Project Settings                            [✕]      │
├───────────────────────────────────────────────────────┤
│                                                       │
│  Project Context Files                                │
│  These files will be included when refining requests  │
│                                                       │
│  Available Files              Selected Files          │
│  ┌────────────────────┐      ┌────────────────────┐ │
│  │ □ README.md        │      │ ☑ package.json     │ │
│  │ □ CLAUDE.md        │      │ ☑ tsconfig.json    │ │
│  │ □ .env.example     │      │                    │ │
│  │ □ docs/api.md      │      │                    │ │
│  │                    │      │                    │ │
│  └────────────────────┘      └────────────────────┘ │
│                                                       │
│  Common Context Files:                                │
│  [+ README] [+ Package.json] [+ TypeScript Config]   │
│                                                       │
├───────────────────────────────────────────────────────┤
│                                [Cancel] [Save]        │
└───────────────────────────────────────────────────────┘
```

**Components Used**:
- Dialog (ShadCN)
- Checkbox (ShadCN)
- Button (ShadCN)
- Dual-list selector pattern

---

### 3.5 Feature Plan Workspace (Tabbed Interface)

**Purpose**: Main workspace for working on feature plans

**Layout**:
```
┌─────────────────────────────────────────────────────────────┐
│ ← E-Commerce Platform                                       │
├─────────────────────────────────────────────────────────────┤
│                                                             │
│ [Tab: User Auth ✕] [Tab: Payment ✕] [Tab: Cart ✕] [+]     │
│                                                             │
├─────────────────────────────────────────────────────────────┤
│                                                             │
│            Active Tab Content (Wizard)                      │
│                                                             │
└─────────────────────────────────────────────────────────────┘
```

**Components Used**:
- Tabs (ShadCN)
- Custom tab component with close button

**Tab Behavior**:
- Multiple plans can be open simultaneously
- Click [+] to create new plan
- Click [✕] to close tab (with unsaved changes warning)
- Tabs persist across sessions (saved to database)

---

### 3.6 Step 1: Feature Refinement

**Purpose**: Refine the feature request with AI

**Layout**:
```
┌─────────────────────────────────────────────────────────────┐
│ Add User Authentication              Agent: [Default ▼]     │
├─────────────────────────────────────────────────────────────┤
│                                                             │
│ ┌───────────────────────────────────────────────────────┐ │
│ │ ●━━━━━━━━━━━━ ○━━━━━━━━━━━━ ○━━━━━━━━━━━━           │ │
│ │ Step 1: Refinement  Step 2: Discovery  Step 3: Plan  │ │
│ └───────────────────────────────────────────────────────┘ │
│                                                             │
│ Original Feature Request                                    │
│ ┌─────────────────────────────────────────────────────┐   │
│ │ Add user authentication with email and password.    │   │
│ │ Users should be able to sign up, log in, and       │   │
│ │ reset their passwords.                              │   │
│ │                                                     │   │
│ └─────────────────────────────────────────────────────┘   │
│                                                             │
│ [🤖 Refine with AI]                                        │
│                                                             │
│ ┌─────────────────────────────────────────────────────┐   │
│ │ 💡 Tip: AI will enhance your request with:         │   │
│ │ • Technical implementation details                   │   │
│ │ • Relevant project context                          │   │
│ │ • Potential edge cases and considerations           │   │
│ └─────────────────────────────────────────────────────┘   │
│                                                             │
│                                                             │
├─────────────────────────────────────────────────────────────┤
│                                         [Cancel] [Next →]   │
└─────────────────────────────────────────────────────────────┘
```

**After AI Refinement**:
```
┌─────────────────────────────────────────────────────────────┐
│ Add User Authentication              Agent: [Default ▼]     │
├─────────────────────────────────────────────────────────────┤
│ ●━━━━━━━━━━━━ ○━━━━━━━━━━━━ ○━━━━━━━━━━━━                │
│ Step 1: Refinement  Step 2: Discovery  Step 3: Plan        │
│                                                             │
│ Original Request                                            │
│ ┌─────────────────────────────────────────────────────┐   │
│ │ Add user authentication with email and password...  │   │
│ └─────────────────────────────────────────────────────┘   │
│                                                             │
│ Refined Request                             [Edit] [Revert]│
│ ┌─────────────────────────────────────────────────────┐   │
│ │ ✨ Implement a comprehensive authentication system  │   │
│ │    with the following features:                     │   │
│ │                                                     │   │
│ │ **Core Authentication:**                            │   │
│ │ - Email/password sign up with validation           │   │
│ │ - Secure login with JWT tokens                     │   │
│ │ - Password reset via email with token expiration   │   │
│ │ - Session management                                │   │
│ │                                                     │   │
│ │ **Technical Implementation:**                       │   │
│ │ - Use bcrypt for password hashing                  │   │
│ │ - Implement rate limiting for auth endpoints       │   │
│ │ - Add CSRF protection                              │   │
│ │ - Store sessions in Redis                          │   │
│ │                                                     │   │
│ │ **Edge Cases:**                                     │   │
│ │ - Handle duplicate email registration attempts     │   │
│ │ - Implement account lockout after failed attempts  │   │
│ │ - Email verification for new accounts              │   │
│ └─────────────────────────────────────────────────────┘   │
│                                                             │
│ [🔄 Regenerate]                                            │
│                                                             │
├─────────────────────────────────────────────────────────────┤
│                                         [← Back] [Next →]   │
└─────────────────────────────────────────────────────────────┘
```

**Components Used**:
- Textarea (ShadCN)
- Button (ShadCN)
- Select (ShadCN) for agent selection
- Card (ShadCN) for tips
- Progress indicator (custom or ShadCN Steps)

**States**:
1. **Initial**: Empty refined request field, "Refine with AI" button enabled
2. **Generating**: Loading spinner, streaming text appears
3. **Complete**: Refined request shown, edit/revert/regenerate buttons available
4. **Edited**: User can manually edit refined request

---

### 3.7 Step 2: File Discovery

**Purpose**: Discover relevant files with AI assistance

**Layout**:
```
┌─────────────────────────────────────────────────────────────┐
│ Add User Authentication              Agent: [Default ▼]     │
├─────────────────────────────────────────────────────────────┤
│ ●━━━━━━━━━━━━ ●━━━━━━━━━━━━ ○━━━━━━━━━━━━                │
│ Step 1: Refinement  Step 2: Discovery  Step 3: Plan        │
│                                                             │
│ Discovering Relevant Files...                               │
│ ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━ 85%                       │
│ Analyzing: src/services/auth.service.ts                     │
│                                                             │
└─────────────────────────────────────────────────────────────┘
```

**After Discovery**:
```
┌─────────────────────────────────────────────────────────────┐
│ Add User Authentication              Agent: [Default ▼]     │
├─────────────────────────────────────────────────────────────┤
│ ●━━━━━━━━━━━━ ●━━━━━━━━━━━━ ○━━━━━━━━━━━━                │
│                                                             │
│ Relevant Files (15)        [🔍 Search] [+ Add] [🔄 Rescan] │
│                                                             │
│ ┌─────────────────────────────────────────────────────┐   │
│ │ ☑ src/services/auth.service.ts            🔴 CRITICAL │   │
│ │ Role: Authentication Service                          │   │
│ │ Core authentication logic - handles login, signup,    │   │
│ │ and token generation                                  │   │
│ │ [View Details ▼]                                      │   │
│ └─────────────────────────────────────────────────────┘   │
│                                                             │
│ ┌─────────────────────────────────────────────────────┐   │
│ │ ☑ src/models/user.model.ts                   🟠 HIGH │   │
│ │ Role: Data Model                                      │   │
│ │ User schema definition with email, password fields    │   │
│ │ [View Details ▼]                                      │   │
│ └─────────────────────────────────────────────────────┘   │
│                                                             │
│ ┌─────────────────────────────────────────────────────┐   │
│ │ ☑ src/routes/auth.routes.ts              🟡 MEDIUM  │   │
│ │ Role: API Endpoints                                   │   │
│ │ Defines routes for /login, /signup, /reset           │   │
│ │ [View Details ▼]                                      │   │
│ └─────────────────────────────────────────────────────┘   │
│                                                             │
│ [Show 12 more files...]                                    │
│                                                             │
├─────────────────────────────────────────────────────────────┤
│                                         [← Back] [Next →]   │
└─────────────────────────────────────────────────────────────┘
```

**With Details Expanded**:
```
┌─────────────────────────────────────────────────────────┐
│ ☑ src/services/auth.service.ts            🔴 CRITICAL  │
│ Role: Authentication Service                            │
│                                                         │
│ Relevance: Core authentication logic - handles login,  │
│ signup, and token generation                           │
│                                                         │
│ Current Functionality:                                  │
│ • Basic email/password authentication                   │
│ • JWT token generation                                  │
│                                                         │
│ Key Exports:                                            │
│ • AuthService class                                     │
│ • validateCredentials()                                 │
│ • generateToken()                                       │
│                                                         │
│ Integration Points:                                     │
│ • UserModel for database access                         │
│ • EmailService for notifications                        │
│                                                         │
│ Relationship to Feature:                                │
│ Will need significant modifications to add password     │
│ reset functionality and improve security measures       │
│                                                         │
│ [View File] [Remove from List]                          │
└─────────────────────────────────────────────────────────┘
```

**Components Used**:
- Card (ShadCN)
- Checkbox (ShadCN)
- Badge (ShadCN) for priority
- Accordion (ShadCN) for details
- Button (ShadCN)
- Progress (ShadCN)
- Input (ShadCN) for search

**Priority Colors**:
- 🔴 Critical: Red
- 🟠 High: Orange
- 🟡 Medium: Yellow
- 🟢 Low: Green

**Interactions**:
- Check/uncheck files to include/exclude
- Expand details for more information
- Click "Add" to manually add files
- Click "Rescan" to regenerate with different settings
- Search to filter files

---

### 3.8 Step 3: Implementation Planning

**Purpose**: Generate and edit detailed implementation steps

**Loading State**:
```
┌─────────────────────────────────────────────────────────────┐
│ Add User Authentication              Agent: [Default ▼]     │
├─────────────────────────────────────────────────────────────┤
│ ●━━━━━━━━━━━━ ●━━━━━━━━━━━━ ●━━━━━━━━━━━━                │
│ Step 1: Refinement  Step 2: Discovery  Step 3: Plan        │
│                                                             │
│ Generating Implementation Plan...                           │
│ ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━ 45%                       │
│                                                             │
│ ✓ Step 1: Update User Model                                │
│ ✓ Step 2: Create Auth Service Methods                      │
│ ✓ Step 3: Add Password Reset Endpoints                     │
│ ⏳ Step 4: Implement Email Verification...                 │
│                                                             │
└─────────────────────────────────────────────────────────────┘
```

**Complete State**:
```
┌─────────────────────────────────────────────────────────────┐
│ Add User Authentication              Agent: [Default ▼]     │
├─────────────────────────────────────────────────────────────┤
│ ●━━━━━━━━━━━━ ●━━━━━━━━━━━━ ●━━━━━━━━━━━━                │
│                                                             │
│ Implementation Plan (8 steps)    [Export ▼] [🔄 Regenerate]│
│                                                             │
│ ┌─────────────────────────────────────────────────────┐   │
│ │ ⋮⋮ Step 1: Update User Model                       │   │
│ │    Complexity: MEDIUM • Confidence: HIGH • ~1 hour  │   │
│ │    Files: 1 to modify                              │   │
│ │    [View Details ▼]                    [Edit] [⋮]  │   │
│ └─────────────────────────────────────────────────────┘   │
│                                                             │
│ ┌─────────────────────────────────────────────────────┐   │
│ │ ⋮⋮ Step 2: Implement Password Hashing              │   │
│ │    Complexity: LOW • Confidence: HIGH • ~30 min     │   │
│ │    Files: 1 to modify                              │   │
│ │    Depends on: Step 1                              │   │
│ │    [View Details ▼]                    [Edit] [⋮]  │   │
│ └─────────────────────────────────────────────────────┘   │
│                                                             │
│ ┌─────────────────────────────────────────────────────┐   │
│ │ ⋮⋮ Step 3: Create Password Reset Token Generator   │   │
│ │    Complexity: MEDIUM • Confidence: MEDIUM • ~2 hrs │   │
│ │    Files: 1 to create, 1 to modify                 │   │
│ │    Depends on: Step 2                              │   │
│ │    [View Details ▼]                    [Edit] [⋮]  │   │
│ └─────────────────────────────────────────────────────┘   │
│                                                             │
│ [Show 5 more steps...]                                     │
│                                                             │
│ [+ Add Step]                                               │
│                                                             │
├─────────────────────────────────────────────────────────────┤
│                      [← Back] [Export] [Complete ✓]        │
└─────────────────────────────────────────────────────────────┘
```

**Step Details Expanded**:
```
┌───────────────────────────────────────────────────────────┐
│ ⋮⋮ Step 1: Update User Model                             │
│    Complexity: MEDIUM • Confidence: HIGH • ~1 hour        │
│                                                           │
│ Description:                                              │
│ Add password reset token and expiry fields to User model │
│                                                           │
│ Detailed Instructions:                                    │
│ 1. Add resetPasswordToken: string (nullable)              │
│ 2. Add resetPasswordExpires: Date (nullable)              │
│ 3. Update TypeScript interface                            │
│ 4. Run database migration                                 │
│                                                           │
│ Files to Modify (1):                                      │
│ ┌─────────────────────────────────────────────────────┐ │
│ │ 🔧 MODIFY: src/models/user.model.ts                 │ │
│ │ • Add resetPasswordToken field                      │ │
│ │ • Add resetPasswordExpires field                    │ │
│ │ • Update type definitions                           │ │
│ └─────────────────────────────────────────────────────┘ │
│                                                           │
│ Success Criteria:                                         │
│ ☑ Fields added to schema                                 │
│ ☑ Migration runs successfully                            │
│ ☑ TypeScript types updated without errors                │
│                                                           │
│ Quality Gates:                                            │
│ ☑ Schema matches specifications                          │
│ ☑ Database migration tested                              │
│ ☑ No TypeScript errors                                   │
│                                                           │
│ Considerations:                                           │
│ ⚠️ Existing users will have null reset tokens            │
│ 💡 Consider indexing resetPasswordToken for performance  │
│                                                           │
│ Dependencies:                                             │
│ None (first step)                                         │
│                                                           │
│ [Close Details]                           [Edit] [⋮]      │
└───────────────────────────────────────────────────────────┘
```

**Components Used**:
- Accordion (ShadCN) or custom collapsible cards
- Badge (ShadCN) for complexity/confidence
- Button (ShadCN)
- Drag handle for reordering (⋮⋮)
- DropdownMenu (ShadCN) for step actions

**Interactions**:
- Drag to reorder steps
- Click "Edit" to manually edit step
- Click overflow menu to delete/duplicate step
- Click "+ Add Step" to manually add step
- Click "Export" to export plan
- Click "Regenerate" to regenerate entire plan
- Click "Complete" to mark plan as finished

---

### 3.9 Edit Step Dialog

**Purpose**: Manually edit implementation step details

**Layout**:
```
┌───────────────────────────────────────────────────────────┐
│ Edit Step                                       [✕]       │
├───────────────────────────────────────────────────────────┤
│                                                           │
│ Step Number                                               │
│ ┌──────┐                                                  │
│ │  1   │                                                  │
│ └──────┘                                                  │
│                                                           │
│ Title *                                                   │
│ ┌─────────────────────────────────────────────────────┐ │
│ │ Update User Model                                   │ │
│ └─────────────────────────────────────────────────────┘ │
│                                                           │
│ Description *                                             │
│ ┌─────────────────────────────────────────────────────┐ │
│ │ Add password reset token and expiry fields...      │ │
│ │                                                     │ │
│ └─────────────────────────────────────────────────────┘ │
│                                                           │
│ Detailed Instructions *                                   │
│ ┌─────────────────────────────────────────────────────┐ │
│ │ 1. Add resetPasswordToken: string (nullable)        │ │
│ │ 2. Add resetPasswordExpires: Date (nullable)        │ │
│ │ ...                                                 │ │
│ └─────────────────────────────────────────────────────┘ │
│                                                           │
│ Complexity    Confidence   Est. Time                      │
│ [Medium ▼]    [High ▼]     ┌────────────┐               │
│                            │ 1 hour     │               │
│                            └────────────┘               │
│                                                           │
│ [View Advanced Options ▼]                                 │
│                                                           │
├───────────────────────────────────────────────────────────┤
│                                    [Cancel] [Save]        │
└───────────────────────────────────────────────────────────┘
```

**Advanced Options Expanded**:
```
│ Success Criteria (one per line)                           │
│ ┌─────────────────────────────────────────────────────┐ │
│ │ Fields added to schema                              │ │
│ │ Migration runs successfully                         │ │
│ │ TypeScript types updated without errors             │ │
│ └─────────────────────────────────────────────────────┘ │
│                                                           │
│ Quality Gates (one per line)                              │
│ ┌─────────────────────────────────────────────────────┐ │
│ │ Schema matches specifications                       │ │
│ │ Database migration tested                           │ │
│ └─────────────────────────────────────────────────────┘ │
│                                                           │
│ Considerations                                            │
│ ┌─────────────────────────────────────────────────────┐ │
│ │ Existing users will have null reset tokens          │ │
│ │ Consider indexing resetPasswordToken                │ │
│ └─────────────────────────────────────────────────────┘ │
│                                                           │
│ Assumptions                                               │
│ ┌─────────────────────────────────────────────────────┐ │
│ │                                                     │ │
│ └─────────────────────────────────────────────────────┘ │
│                                                           │
│ Warnings                                                  │
│ ┌─────────────────────────────────────────────────────┐ │
│ │                                                     │ │
│ └─────────────────────────────────────────────────────┘ │
```

**Components Used**:
- Dialog (ShadCN)
- Input (ShadCN)
- Textarea (ShadCN)
- Select (ShadCN)
- Accordion (ShadCN) for advanced options

---

### 3.10 Export Dialog

**Purpose**: Export implementation plan to various formats

**Layout**:
```
┌───────────────────────────────────────────────┐
│ Export Implementation Plan          [✕]      │
├───────────────────────────────────────────────┤
│                                               │
│ Format                                        │
│ ┌───────────────────────────────────────┐   │
│ │ ● Markdown (.md)                      │   │
│ │ ○ JSON (.json)                        │   │
│ │ ○ Plain Text (.txt)                   │   │
│ │ ○ PDF (.pdf)                          │   │
│ └───────────────────────────────────────┘   │
│                                               │
│ Include                                       │
│ ☑ Feature request                             │
│ ☑ Discovered files                            │
│ ☑ Implementation steps                        │
│ ☑ Success criteria                            │
│ ☑ Dependencies                                │
│                                               │
│ File Name                                     │
│ ┌───────────────────────────────────────┐   │
│ │ user-authentication-plan.md           │   │
│ └───────────────────────────────────────┘   │
│                                               │
│ [📁 Choose Location...]                       │
│ ~/Documents/feature-plans/                    │
│                                               │
├───────────────────────────────────────────────┤
│                        [Cancel] [Export]      │
└───────────────────────────────────────────────┘
```

**Components Used**:
- Dialog (ShadCN)
- RadioGroup (ShadCN) for format
- Checkbox (ShadCN) for include options
- Input (ShadCN) for filename
- Button (ShadCN)

---

### 3.11 Settings Screen

**Purpose**: Configure global application settings

**Layout**:
```
┌─────────────────────────────────────────────────────────────┐
│ Settings                                                    │
├─────────────────────────────────────────────────────────────┤
│                                                             │
│ ┌─────────────────┬───────────────────────────────────┐   │
│ │                 │                                   │   │
│ │  General        │  API Keys                         │   │
│ │  API Keys       │                                   │   │
│ │  Agent Configs  │  Configure your AI provider keys  │   │
│ │  About          │                                   │   │
│ │                 │  Anthropic                        │   │
│ │                 │  ┌──────────────────────────┐    │   │
│ │                 │  │ sk-ant-...             ● │    │   │
│ │                 │  └──────────────────────────┘    │   │
│ │                 │  [Update]                         │   │
│ │                 │                                   │   │
│ │                 │  OpenAI                           │   │
│ │                 │  ┌──────────────────────────┐    │   │
│ │                 │  │ sk-...                   ● │    │   │
│ │                 │  └──────────────────────────┘    │   │
│ │                 │  [Update]                         │   │
│ │                 │                                   │   │
│ │                 │  Google                           │   │
│ │                 │  ┌──────────────────────────┐    │   │
│ │                 │  │ Not configured           ○ │    │   │
│ │                 │  └──────────────────────────┘    │   │
│ │                 │  [Add Key]                        │   │
│ │                 │                                   │   │
│ └─────────────────┴───────────────────────────────────┘   │
│                                                             │
└─────────────────────────────────────────────────────────────┘
```

**Components Used**:
- Tabs (ShadCN) or custom sidebar navigation
- Input (ShadCN) with password type
- Button (ShadCN)
- Badge (ShadCN) for status indicators

---

### 3.12 Agent Configuration Screen

**Purpose**: Manage AI agent presets

**Layout**:
```
┌─────────────────────────────────────────────────────────────┐
│ Agent Configurations                      [+ New Config]    │
├─────────────────────────────────────────────────────────────┤
│                                                             │
│ Refinement Agents (3)                                       │
│                                                             │
│ ┌─────────────────────────────────────────────────────┐   │
│ │ Default Refinement Agent                   ⭐       │   │
│ │ Claude 3.5 Sonnet • Temp: 0.7 • 4000 tokens        │   │
│ │                                  [Edit] [Duplicate] │   │
│ └─────────────────────────────────────────────────────┘   │
│                                                             │
│ ┌─────────────────────────────────────────────────────┐   │
│ │ Conservative Refinement                             │   │
│ │ Claude 3.5 Sonnet • Temp: 0.3 • 2000 tokens        │   │
│ │                                  [Edit] [Delete]    │   │
│ └─────────────────────────────────────────────────────┘   │
│                                                             │
│ File Discovery Agents (2)                                   │
│                                                             │
│ ┌─────────────────────────────────────────────────────┐   │
│ │ Default Discovery Agent                    ⭐       │   │
│ │ GPT-4 Turbo • Temp: 0.5 • 8000 tokens              │   │
│ │                                  [Edit] [Duplicate] │   │
│ └─────────────────────────────────────────────────────┘   │
│                                                             │
│ Implementation Planning Agents (2)                          │
│                                                             │
│ ┌─────────────────────────────────────────────────────┐   │
│ │ Default Implementation Planner             ⭐       │   │
│ │ Claude 3.5 Sonnet • Temp: 0.7 • 8000 tokens        │   │
│ │                                  [Edit] [Duplicate] │   │
│ └─────────────────────────────────────────────────────┘   │
│                                                             │
└─────────────────────────────────────────────────────────────┘
```

**Components Used**:
- Card (ShadCN)
- Button (ShadCN)
- Badge (ShadCN) for default indicator (⭐)

---

## 4. Component Library Usage

### 4.1 ShadCN Components

| Component | Usage |
|-----------|-------|
| Accordion | File discovery details, advanced step options |
| Badge | Priority indicators, status badges, complexity |
| Button | All action buttons throughout |
| Card | Project cards, plan cards, step cards |
| Checkbox | File selection, include options |
| Dialog | Create project, edit steps, export, settings |
| DropdownMenu | Overflow menus, context actions |
| Input | Text inputs throughout |
| Label | Form labels |
| Progress | Loading states, generation progress |
| RadioGroup | Export format selection |
| ScrollArea | Long lists, file trees |
| Select | Agent selection, dropdowns |
| Separator | Visual separation |
| Tabs | Feature plan tabs, settings tabs |
| Textarea | Multi-line text inputs |
| Toast | Success/error notifications |

### 4.2 AI Elements Components

| Component | Usage |
|-----------|-------|
| StreamingText | Display streaming AI responses |
| TokenCounter | Show token usage for requests |
| ModelSelector | Select AI model/provider |
| GenerationProgress | Show AI generation progress |

---

## 5. Interaction Patterns

### 5.1 Loading States

**Pattern**: Show progress with descriptive text
```
Generating Implementation Plan...
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━ 65%
Analyzing file dependencies...
```

### 5.2 Success Feedback

**Pattern**: Toast notification + updated UI
```
✓ Implementation plan generated successfully!
```

### 5.3 Error Handling

**Pattern**: Toast notification with action
```
❌ Failed to generate plan: API rate limit exceeded
[Retry] [View Details]
```

### 5.4 Unsaved Changes Warning

**Pattern**: Dialog confirmation
```
You have unsaved changes. Do you want to save before closing?
[Don't Save] [Cancel] [Save]
```

### 5.5 Drag and Drop

**Pattern**: Visual feedback during drag
```
┌─────────────────────────────┐
│ ⋮⋮ Step 3 (being dragged)   │ ← Semi-transparent
└─────────────────────────────┘

┌─────────────────────────────┐
│ Step 1                      │
├─────────────────────────────┤ ← Drop indicator (blue line)
│ Step 2                      │
│ [Drop zone]                 │ ← Highlighted drop zone
│ Step 4                      │
└─────────────────────────────┘
```

---

## 6. Responsive Behavior

### 6.1 Minimum Window Size

- Minimum width: 1024px
- Minimum height: 768px

### 6.2 Window Resizing

- Sidebar: Fixed width (240px), collapsible
- Main content: Flexible, scrollable
- Dialogs: Centered, max-width constraints

---

## 7. Keyboard Shortcuts

| Shortcut | Action |
|----------|--------|
| Cmd/Ctrl + N | New project |
| Cmd/Ctrl + Shift + N | New feature plan |
| Cmd/Ctrl + S | Save current plan |
| Cmd/Ctrl + E | Export current plan |
| Cmd/Ctrl + W | Close current tab |
| Cmd/Ctrl + Tab | Next tab |
| Cmd/Ctrl + Shift + Tab | Previous tab |
| Cmd/Ctrl + , | Open settings |
| Esc | Close dialog/cancel |

---

## 8. Accessibility Considerations

1. **Keyboard Navigation**: All interactive elements accessible via keyboard
2. **Focus Indicators**: Clear focus states on all focusable elements
3. **Screen Reader Support**: Proper ARIA labels and roles
4. **Color Contrast**: WCAG AA compliant contrast ratios
5. **Text Sizing**: Respects system text size preferences

---

**End of UI/UX Design Specifications Document**
