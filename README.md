# Bug Tracker – Full Stack Application

A full-stack bug tracking system built with **React + TypeScript** on the frontend and **Node.js + Express + TypeScript** on the backend. The application uses **MySQL** for persistent storage and **JWT-based authentication** for secure access.

This project demonstrates real-world full-stack development patterns including authentication, protected routes, REST APIs, database integration, and modern frontend tooling.

---

## Why I Built This

I built this project after graduating to keep my development skills sharp while actively searching for my first full-time software engineering role. I wanted a project that went beyond isolated examples and reflected the kind of systems junior engineers work on in real teams.

This application allowed me to practice designing a complete workflow from backend to frontend, including authentication, database modeling, API development, and a typed React interface. Building and iterating on this project helped me stay hands-on with modern tools and reinforced core concepts that are directly applicable to professional software development.

---

## Features

### Authentication & Authorization
- User registration and login
- JWT-based authentication
- Protected API routes
- Authorization enforced on both backend and frontend

### Ticket Management
- Create and view tickets
- Ticket priority and status tracking
- View individual ticket details

### Comments
- Add comments to tickets
- View comment history per ticket

### Frontend
- React + TypeScript
- Vite development environment
- Global auth state using React Context
- Protected routes
- Axios API client with auth interceptor

### Backend
- Node.js + Express + TypeScript
- RESTful API design
- MySQL database
- Environment-based configuration
- CORS configured for local development
- Docker support

---

## Getting Started

### Prerequisites
- Node.js 20+
- npm
- MySQL (running locally)
- Docker (optional)

---

## Backend Setup

### 1. Navigate to the backend directory
Open cmd (Command Prompt)
cd backend

### 2. Install dependencies
npm install 

### 3. Create .env file
PORT=3000

DB_HOST=127.0.0.1
DB_PORT=3306
DB_USER=root
DB_PASSWORD=your_mysql_password
DB_NAME=bugtracker

JWT_SECRET=your_jwt_secret

### 4. Start the backend server
npm run dev

---

## Frontend Setup

### 1. Navigate to the frontend directory
cd frontend

### 2. Install dependencies
npm install

### 3. Start the frontend
npm run dev

### 4. Open the application 
http://localhost:5173

---

## Docker Setup (Optional, Backend Only)

### 1. Build the image
docker  build -t bug-tracker-api . 

### 2. Run the container
docker run -p 3000:3000 --env-file .env bug-tracker-api

---

## Screenshots


### Login 
![Login Screen](screenshots/login_page.jpg)

### Tickets List
![Create Ticket](screenshots/create_ticket.jpg)
![Display Ticket](screenshots/ticket_display.jpg)

### Ticket Detail
![Ticket Display](screenshots/ticket_comments.jpg)

---

## Possible Future Improvements
- Ticket status updates
- Admin-only actions
- Pagination and search
- Cloud deployment using AWS
- UI enhancements



