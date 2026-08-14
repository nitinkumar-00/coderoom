# CodeRoom — Full Development Prompt

You are an experienced full-stack developer.

Build a complete full-stack web application called **CodeRoom**.

The project should be built like a real student/developer project. Keep the implementation clean, practical, understandable, and realistic. Do not over-engineer it.

The main purpose of the project is to demonstrate **real-time collaborative coding using Socket.IO**.

---

# Project Concept

CodeRoom is a real-time collaborative code editor.

A user can create a coding room and invite a friend using a shareable link.

When the friend opens the link and joins the room, both users enter the same coding workspace.

Both users can see the same code and changes should appear in real time.

The room owner should be able to control whether each participant has:

* View Only permission
* Can Edit permission

The application should also have a real-time chat inside the room.

---

# Important Scope

Do NOT add AI, Ollama, ChatGPT API, video calling, voice calling, screen sharing, GitHub integration, or other advanced features in the initial version.

The current version should focus only on:

* Real-time code collaboration
* Socket.IO
* Room creation
* Invite links
* User permissions
* Real-time chat
* Online users
* MongoDB persistence
* Clean UI

AI can be added later as a separate feature.

---

# Technology Stack

## Frontend

Use:

* React
* Vite
* Tailwind CSS
* Monaco Editor
* Socket.IO Client
* Axios
* React Router

## Backend

Use:

* Node.js
* Express.js
* Socket.IO
* MongoDB
* Mongoose

Use JavaScript, not TypeScript.

---

# Core Features

## 1. Home Page

Create a clean landing page.

Show:

```text
CodeRoom

Code together in real time.

[ Create Room ]
[ Join Room ]
```

Keep the design modern but simple.

Do not make the UI unnecessarily complicated.

---

# 2. Create Room

When the user clicks `Create Room`, show a form:

```text
Name
Programming Language

[ Create Room ]
```

Initially support:

* JavaScript
* Java
* C++
* Python

After creating the room:

* Generate a unique room ID
* Save the room in MongoDB
* Make the creator the room owner
* Set the creator permission to OWNER
* Initialize an empty code editor
* Enter the Code Room

Example:

```text
Room ID: CR-7X92K
```

---

# 3. Invite Friend

Inside the Code Room, add:

```text
[ Invite Friend ]
```

When clicked, generate a shareable URL:

```text
/join/:roomId
```

Example:

```text
http://localhost:5173/join/CR-7X92K
```

Show a small modal containing:

```text
Invite Friend

http://localhost:5173/join/CR-7X92K

[ Copy Link ]
[ Close ]
```

The Copy Link button should copy the link to the clipboard.

Show a small success notification after copying.

---

# 4. Join Through Invite Link

When a friend opens:

```text
/join/:roomId
```

show:

```text
You've been invited to a Code Room.

Room: CR-7X92K

Your Name
[________________]

[ Join Room ]
```

After joining:

* Add the user to the room
* Connect their Socket.IO client
* Join the corresponding Socket.IO room
* Send the current room state
* Show the user in the online members list
* Notify existing users that someone joined

---

# 5. Code Room UI

Create the main workspace.

Layout:

```text
┌───────────────────────────────────────────────────────────────┐
│ CodeRoom     Room: CR-7X92K     [Invite Friend]    [Leave]   │
├──────────────┬────────────────────────────────┬───────────────┤
│              │                                │               │
│   Members    │         Code Editor            │     Chat      │
│              │                                │               │
│ 🟢 Nitin     │                                │ Nitin: Hello  │
│   Owner      │                                │               │
│              │                                │ Rahul: Hi     │
│ 🟢 Rahul     │                                │               │
│   Can Edit   │                                │               │
│              │                                │               │
│ 🟢 Aman      │                                │               │
│   View Only  │                                │               │
│              │                                │               │
├──────────────┴────────────────────────────────┼───────────────┤
│ JavaScript ▼                 [Clear] [Save]   │ [Send]        │
└───────────────────────────────────────────────┴───────────────┘
```

Make the layout responsive.

---

# 6. Monaco Editor

Use Monaco Editor for the code editor.

The editor should support:

* Syntax highlighting
* Language selection
* Line numbers
* Basic editor configuration
* Dark theme
* Read-only mode

The editor should occupy most of the screen.

---

# 7. Real-Time Code Synchronization

This is the most important feature.

Use Socket.IO.

When User A changes the code:

```text
Monaco onChange
       ↓
Check permission
       ↓
socket.emit("code-change")
       ↓
Server
       ↓
Validate room and permission
       ↓
Broadcast update
       ↓
Other users
       ↓
Update Monaco Editor
```

The code should update in real time without page refresh.

Do not send unnecessary events repeatedly if avoidable.

Avoid infinite update loops when applying remote code changes.

---

# 8. Room-Based Socket.IO

Each room should have its own Socket.IO room.

Example:

```javascript
socket.join(roomId);
```

When broadcasting code:

```javascript
io.to(roomId).emit(...)
```

Only users inside that room should receive its events.

---

# 9. Online Users

Show currently connected users.

Example:

```text
Online Members

🟢 Nitin
Owner

🟢 Rahul
Can Edit

🟢 Aman
View Only
```

When a user joins:

```text
user-joined
```

When a user disconnects:

```text
user-left
```

Update the online member list in real time.

---

# 10. Permissions

There are three permission levels:

```text
OWNER
EDIT
VIEW
```

## OWNER

The room creator can:

* Edit code
* Clear code
* Save code
* Invite users
* Change member permissions
* Remove members
* Change language

## EDIT

Can:

* View code
* Edit code
* Delete code
* Use chat
* See members

Cannot:

* Change permissions
* Remove members
* Delete room

## VIEW

Can:

* View code
* See code changes
* Use chat
* See members

Cannot:

* Edit code
* Clear code
* Save code
* Change language

---

# 11. Permission Management

Only the room owner can change member permissions.

For every non-owner member show a dropdown:

```text
Rahul
[ Can Edit ▼ ]

Options:

Can Edit
View Only
```

When the owner changes permission:

```text
permission-change
```

should be emitted through Socket.IO.

The affected user's editor should immediately change between:

```text
readOnly: false
```

and:

```text
readOnly: true
```

---

# 12. Backend Permission Validation

Do NOT rely only on frontend permission checks.

The backend/socket server must validate permissions.

For example:

```text
User sends code-change
        ↓
Find room
        ↓
Find member
        ↓
Check permission
        ↓
OWNER or EDIT?
   ┌────┴────┐
  YES        NO
   │          │
Broadcast    Reject
```

If a VIEW user manually sends a `code-change` event, the server must reject it.

Return an appropriate error event/message.

---

# 13. Remove Member

Only the owner can remove members.

Example:

```text
Rahul
Can Edit

[ Remove ]
```

When removed:

* Remove user from room membership
* Disconnect/remove their socket from the room
* Notify the removed user
* Notify remaining users
* Update member list

Show:

```text
You have been removed from this room.
```

---

# 14. Real-Time Chat

Add a chat panel inside the room.

Users can send messages in real time.

Example:

```text
Nitin
Can you check line 20?

Rahul
Yes, checking it.

Nitin
Found it?
```

Use Socket.IO events:

```text
send-message
receive-message
```

Only members of the room should receive room messages.

---

# 15. Join/Leave System Messages

Display simple system messages in chat:

```text
Nitin created the room.

Rahul joined the room.

Aman joined the room.

Rahul left the room.
```

These do not need to look like normal user messages.

---

# 16. Language Selection

Add a language dropdown:

```text
JavaScript
Java
C++
Python
```

When the owner changes the language:

* Update the room
* Emit a Socket.IO event
* Update all connected users

Example:

```text
language-change
language-update
```

For the initial version, changing the language only needs to change the Monaco syntax highlighting. Do not implement multi-language code execution.

---

# 17. Clear Code

Add:

```text
[ Clear ]
```

Only OWNER and EDIT users can clear the code.

When clicked:

```text
code-clear
```

should be emitted.

All users should see the editor become empty.

VIEW users must not be allowed to clear the code.

---

# 18. Save Code

Add:

```text
[ Save ]
```

The current room state should be saved to MongoDB.

Save:

* Code
* Language
* Updated time

Show a small notification:

```text
Code saved successfully.
```

---

# 19. Load Existing Code

When a user enters an existing room:

```text
GET room
       ↓
Load room state
       ↓
Current code
Current language
Current members
       ↓
Initialize editor
```

The user should see the current code immediately.

---

# 20. Leave Room

Add:

```text
[ Leave ]
```

When a user leaves:

* Disconnect from the Socket.IO room
* Notify other members
* Update member list

If the owner leaves, handle it gracefully.

For the first version, either:

1. Transfer ownership to another member, or
2. Close the room if the owner leaves.

Prefer **ownership transfer to the next available member** so the room can continue working.

---

# Database Models

Use Mongoose.

## Room

Create a Room model containing approximately:

```javascript
{
  roomId,
  owner,
  language,
  code,
  members: [
    {
      userId,
      name,
      permission
    }
  ],
  createdAt,
  updatedAt
}
```

Permission should be one of:

```text
OWNER
EDIT
VIEW
```

---

## Message

Create a Message model:

```javascript
{
  roomId,
  senderId,
  senderName,
  message,
  createdAt
}
```

Chat persistence can be implemented, but real-time delivery must use Socket.IO.

---

## User

For the initial version, authentication can remain simple.

If implementing users, create:

```javascript
{
  name,
  email,
  password,
  createdAt
}
```

Do not spend unnecessary time building a complicated authentication system.

---

# REST API

Implement clean APIs.

## Rooms

```text
POST   /api/rooms
GET    /api/rooms/:roomId
PUT    /api/rooms/:roomId
DELETE /api/rooms/:roomId
```

## Join

```text
POST /api/rooms/:roomId/join
```

## Members

```text
PATCH  /api/rooms/:roomId/members/:userId/permission
DELETE /api/rooms/:roomId/members/:userId
```

## Messages

```text
GET /api/rooms/:roomId/messages
```

---

# Socket.IO Events

Implement these events cleanly.

## Room

```text
join-room
leave-room
room-state
```

## Code

```text
code-change
code-update
code-clear
```

## Language

```text
language-change
language-update
```

## Users

```text
user-joined
user-left
users-update
```

## Permissions

```text
permission-change
permission-updated
```

## Chat

```text
send-message
receive-message
system-message
```

## Member

```text
remove-member
member-removed
```

---

# Recommended Folder Structure

Use this structure:

```text
CodeRoom/
│
├── client/
│   ├── src/
│   │   ├── components/
│   │   │   ├── CodeEditor.jsx
│   │   │   ├── Chat.jsx
│   │   │   ├── Members.jsx
│   │   │   ├── MemberItem.jsx
│   │   │   ├── InviteModal.jsx
│   │   │   ├── RoomHeader.jsx
│   │   │   └── LanguageSelector.jsx
│   │   │
│   │   ├── pages/
│   │   │   ├── Home.jsx
│   │   │   ├── CreateRoom.jsx
│   │   │   ├── JoinRoom.jsx
│   │   │   └── CodeRoom.jsx
│   │   │
│   │   ├── services/
│   │   │   ├── socket.js
│   │   │   └── api.js
│   │   │
│   │   ├── hooks/
│   │   │   └── useSocket.js
│   │   │
│   │   ├── App.jsx
│   │   └── main.jsx
│   │
│   └── package.json
│
├── server/
│   ├── controllers/
│   │   └── room.controller.js
│   │
│   ├── models/
│   │   ├── Room.js
│   │   ├── User.js
│   │   └── Message.js
│   │
│   ├── routes/
│   │   └── room.routes.js
│   │
│   ├── sockets/
│   │   └── room.socket.js
│   │
│   ├── middleware/
│   │   └── room.middleware.js
│   │
│   ├── config/
│   │   └── db.js
│   │
│   ├── utils/
│   │   └── generateRoomId.js
│   │
│   ├── server.js
│   └── package.json
│
├── .gitignore
├── README.md
└── docker-compose.yml
```

---

# UI Requirements

Keep the UI clean and professional.

Use:

* Dark coding theme
* Rounded cards
* Good spacing
* Clear buttons
* Small status indicators
* Responsive layout
* Toast notifications
* Loading states
* Empty states

Do not make it look like a generic dashboard.

The main focus should remain on the code editor.

Suggested layout:

```text
Left:
Members + permissions

Center:
Monaco Editor

Right:
Chat
```

On smaller screens, stack these sections appropriately.

---

# Error Handling

Handle at least:

```text
Room not found
Invalid room ID
Room full if a limit is implemented
User already in room
User removed
Permission denied
Socket disconnected
Server unavailable
Invalid message
```

Show user-friendly messages.

Do not expose raw backend errors to users.

---

# Environment Variables

Create:

```text
server/.env
```

Example:

```env
PORT=5000
MONGO_URI=your_mongodb_uri
CLIENT_URL=http://localhost:5173
JWT_SECRET=your_secret
```

Do not commit `.env`.

Create `.env.example`.

---

# Development Requirements

Follow these rules:

1. Use clean component structure.
2. Keep frontend and backend separate.
3. Use reusable components.
4. Keep Socket.IO logic organized in a separate file.
5. Do not put all logic inside one React component.
6. Use async/await.
7. Add proper error handling.
8. Validate important backend requests.
9. Validate Socket.IO events.
10. Never trust frontend permissions.
11. Keep code readable.
12. Add comments only where they are useful.
13. Do not over-engineer the project.

---

# Important Real-Time Requirement

The application must work correctly with at least:

```text
User A
User B
User C
```

inside the same room.

Test using multiple browser tabs/windows.

Test these scenarios:

### Scenario 1

User A creates room.

User B joins.

Both see each other.

### Scenario 2

User A edits code.

User B receives the change instantly.

### Scenario 3

User B edits code.

User A receives the change instantly.

### Scenario 4

User B has VIEW permission.

User B cannot modify the code.

### Scenario 5

User B has EDIT permission.

User B can modify the code.

### Scenario 6

Owner changes B from EDIT to VIEW.

B immediately becomes read-only.

### Scenario 7

Owner removes B.

B leaves the room and can no longer send room events.

### Scenario 8

User sends chat message.

All current room members receive it instantly.

### Scenario 9

A user leaves.

Other users immediately see the user disappear from the member list.

### Scenario 10

Owner saves code.

Reloading the room loads the saved code.

---

# Important Implementation Order

Build the application in this logical order:

```text
1. Project setup
        ↓
2. MongoDB connection
        ↓
3. Room model
        ↓
4. Create Room API
        ↓
5. React Home/Create/Join pages
        ↓
6. Socket.IO server setup
        ↓
7. Join Socket.IO room
        ↓
8. Monaco Editor
        ↓
9. Real-time code synchronization
        ↓
10. Online users
        ↓
11. Chat
        ↓
12. Permissions
        ↓
13. Permission synchronization
        ↓
14. Remove member
        ↓
15. Save/load code
        ↓
16. Language synchronization
        ↓
17. Error handling
        ↓
18. UI polish
        ↓
19. Final testing
```

---

# What NOT to Build

Do not add these features unless explicitly requested later:

```text
AI Assistant
Ollama
ChatGPT API
Video calls
Voice calls
Screen sharing
GitHub integration
Payments
Notifications system
Complex admin dashboard
CRDT
Operational Transformation
Microservices
Redis
Kubernetes
Complex authentication
```

The goal is a focused and working real-time collaborative coding application.

---

# Final Expected Result

The finished application should allow this complete flow:

```text
User opens CodeRoom
        ↓
Creates a room
        ↓
Gets unique room link
        ↓
Clicks "Invite Friend"
        ↓
Copies invite link
        ↓
Sends link to friend
        ↓
Friend opens link
        ↓
Enters name
        ↓
Joins room
        ↓
Both users see same code editor
        ↓
Both see online users
        ↓
Both can chat
        ↓
Owner controls permissions
        ↓
Friend can be VIEW or EDIT
        ↓
EDIT user can modify code
        ↓
VIEW user can only watch
        ↓
All code changes synchronize in real time
        ↓
Code can be saved to MongoDB
```

---

# Final Goal

Build **CodeRoom** as a clean, working, real-time collaborative coding platform.

The most important feature is not the number of features.

The most important feature is that:

> **Two or more users can enter the same room and work on the same code in real time using Socket.IO, while the room owner controls who can view or edit the code.**

Make this feature reliable first, then build the surrounding features around it.

Do not add AI or Ollama in this version.
