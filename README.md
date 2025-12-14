# Sweet Shop E-commerce

A full-stack e-commerce application for a sweet shop built with React, TypeScript, Node.js, and SQLite.

## 🚀 Getting Started

### Prerequisites
- Node.js (v16 or higher)
- npm or yarn
- Git

### Installation

1. **Clone the repository**
   ```bash
   git clone https://github.com/Aayushkhatiyan/sweet-shop.git
   cd sweet-shop
   ```

2. **Install dependencies**
   ```bash
   # Install server dependencies
   npm install
   
   # Install client dependencies
   cd client
   npm install
   cd ..
   ```

3. **Set up environment variables**
   Create a `.env` file in the root directory:
   ```env
   PORT=5001
   JWT_SECRET=your_jwt_secret_here
   DATABASE_URL=file:./dev.db
   ```

4. **Initialize the database**
   ```bash
   npx tsx scripts/init-db.ts
   ```

5. **Populate with sample data**
   ```bash
   npx tsx scripts/populate-sweets.ts
   npx tsx scripts/update-sweet-images-unique.ts
   ```

6. **Run the application**
   ```bash
   # Start the backend server
   npm run dev:server
   
   # In a new terminal, start the frontend
   cd client
   npm run dev
   ```

7. **Access the application**
   - Frontend: http://localhost:5175
   - Backend API: http://localhost:5001

## 🔧 Common Issues & Solutions

### 1. Database Connection Issues
**Error:** `Error: SQLITE_CANTOPEN: unable to open database file`  
**Solution:** Ensure the `dev.db` file has proper write permissions and the directory exists.

### 2. Missing Dependencies
**Error:** `Cannot find module 'module-name'`  
**Solution:** Run `npm install` in both root and client directories.

### 3. Port Already in Use
**Error:** `EADDRINUSE: address already in use :::5001`  
**Solution:** Change the port in `.env` or terminate the process using the port:
```bash
# On macOS/Linux
lsof -i :5001
kill -9 <PID>
```

### 4. React Query Errors
**Error:** `No QueryClient set, use QueryClientProvider to set one`  
**Solution:** Ensure your app is wrapped with `QueryClientProvider` in `main.tsx`.

### 5. Image Upload Issues
**Error:** `Failed to load resource: 404`  
**Solution:** Ensure the server is running and the image directory exists.

## 🛠️ Project Structure

```
sweet-shop/
├── client/                 # Frontend React application
├── server/                 # Backend Node.js server
├── scripts/               # Database scripts
│   ├── init-db.ts         # Initialize database
│   ├── populate-sweets.ts # Add sample sweets
│   └── update-sweet-images-unique.ts # Update sweet images
├── .env                  # Environment variables
└── README.md             # This file
```

## 📝 Features

- User authentication (register/login)
- Role-based access control (Admin/User)
- Sweet product catalog with categories
- Shopping cart functionality
- Checkout process
- Order history
- Admin dashboard for inventory management

## 🔒 Security

- JWT authentication
- Input validation
- SQL injection protection
- Environment variables for sensitive data

## 🤝 Contributing

1. Fork the repository
2. Create your feature branch (`git checkout -b feature/AmazingFeature`)
3. Commit your changes (`git commit -m 'Add some AmazingFeature'`)
4. Push to the branch (`git push origin feature/AmazingFeature`)
5. Open a Pull Request

## 📄 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## 🙏 Acknowledgments

- [React](https://reactjs.org/)
- [TypeScript](https://www.typescriptlang.org/)
- [Node.js](https://nodejs.org/)
- [SQLite](https://www.sqlite.org/)
- And all other open-source libraries used in this project.
