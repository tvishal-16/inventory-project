Inventory Management System - Quick start

1) Import DB (PowerShell):
   Get-Content .\backend\init.sql | mysql -u inv_user -p inventory_db
   (enter password: inv_pass)

2) Start backend:
   cd backend
   npm install
   npm run dev

3) Start frontend (new terminal):
   cd client
   npm install
   npm start

Frontend: http://localhost:3000
Backend API: http://localhost:5000/api
