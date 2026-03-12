# Bano Qabil Training Management System (TMS) - Documentation

## 🚀 Overview
The **Bano Qabil TMS** is a comprehensive, role-based management platform designed to streamline task allocation, internal communication, and project suggestions. It provides a centralized hub for Admins, Trainers, Staff, and Guests to collaborate effectively within a structured ecosystem.

---

## 🛠 Tech Stack
- **Frontend Framework**: React (Vite)
- **Styling**: Tailwind CSS (Modern, Dark-themed UI)
- **Icons**: Lucide React
- **Date Handling**: date-fns
- **Routing**: React Router DOM
- **Data Persistence**: LocalStorage (Local browser database)

---

## 👤 Role-Based Access Control (RBAC)
The system adapts its interface and capabilities based on the logged-in user's role.

### 1. Admin
*   **Permissions**: Holistic control over the system.
*   **Key Views**: Dashboard (Global Stats), All Tasks, Teams Management, Reports, Activity Logs, Suggestions Management.
*   **Capabilities**: Can assign tasks to any member, manage teams, approve/reject suggestions, and view detailed audit logs.

### 2. Trainer / Staff
*   **Permissions**: Advanced operational access.
*   **Key Views**: Dashboard (Personalized), Create Task, My Tasks, Suggestions, Mail, Calendar.
*   **Capabilities**: Can create tasks, manage their own assignments, and submit suggestions to the administration.

### 3. Guest
*   **Permissions**: Restricted access focused on participation and feedback.
*   **Key Views**: Dashboard (Simplified), My Tasks (Assigned to them), Mail, Calendar.
*   **Capabilities**: Can submit suggestions and work on tasks explicitly assigned to them by higher-ranking users.

---

## 🏗 Core Modules & Workflows

### 1. Task Management System
- **Lifecycle**: Create → Assign → Track → Complete.
- **Priority Levels**: Urgent, High, Medium, Low (color-coded).
- **Status Tracking**: Todo, In Progress, Done, Overdue.
- **Task Detail**: Each task supports subtasks, descriptions, attachments, and due date management.
- **Auto-Generation**: Tasks can be automatically generated when a suggestion is approved by an Admin.

### 2. Suggestion Engine (Incubator)
- **Workflow**: A user "Makes a Suggestion" → Admins receive it in their Dashboard → Admin decides to **Approve**, **Reject**, or **Ignore**.
- **Approved Suggestions**: Instantly convert into a functional Task with assigned defaults, ensuring no good idea is lost.

### 3. Internal Messaging (Mail System)
- **Integrated Inbox**: A dedicated internal mail system for official communication.
- **Compose**: Send detailed messages to specific team members or roles.
- **Categorization**: Includes read/unread indicators and specialized views like "Starred" for important messages.

### 4. Team & People Management
- **Directory**: View all team members with their roles and contact details.
- **Avatar System**: Color-coded initials and avatars for quick visual identification.
- **Profile Management**: Users can update their personal settings, including names and themes.

### 5. Reporting & Audit
- **Analytics**: Visual progress bars showing task completion percentages across the entire system.
- **Activity Log**: A transparent record of system-wide actions (who created what, who approved what, etc.).
- **Deadlines**: A "Coming Up" widget that highlights imminent deadlines for proactive management.

---

## 📅 Calendar & Scheduling
- **Visual Calendar**: Track deadlines and events on a month-by-month view.
- **Integrations**: Syncs directly with task due dates to show pending work as markers on the calendar.

---

## 💾 Data Management & Persistence
- **Mock Authentication**: Uses predefined accounts (`admin1@gmail.com`, `trainer1@gmail.com`, etc.) for session simulation.
- **LocalStorage Storage**:
    - `tasks`: Stores all task objects and subtasks.
    - `emails`: Stores internal messaging data.
    - `suggestions`: Stores user feedback and ideas.
    - `team_members`: Stores the system's user directory.
    - `user_profile`: Maintains the current session state.

---

## 🎨 Theme & UI
- **Aesthetic**: Modern "Navy-Night" dark mode.
- **Responsiveness**: Fully optimized for Desktop, Tablet, and Mobile screens.
- **Micro-Animations**: Uses hover transitions and glassmorphism effects for a premium feel.

---

## 📂 Project Structure
- `/src/pages`: Individual page components (Dashboard, Tasks, Mail, etc.).
- `/src/components`: Reusable UI elements (Layout, Sidebar, Cards).
- `/src/context`: State management (where applicable).
- `/src/assets`: Static assets like logos and background images.
