#!/bin/bash
# Quick Start Script for Parkir Application

echo "🅿️  Starting Parkir Application..."
echo ""

# Check if Node.js is installed
if ! command -v node &> /dev/null; then
    echo "❌ Node.js tidak terinstal. Silakan install Node.js terlebih dahulu."
    exit 1
fi

echo "✓ Node.js terdeteksi"
echo ""

# Start Backend
echo "🔄 Memulai Backend Server..."
cd backend
npm start &
BACKEND_PID=$!
echo "✓ Backend berjalan (PID: $BACKEND_PID)"
sleep 2

# Start Frontend
echo "🔄 Memulai Frontend Application..."
cd ../parking-frontend
npm run dev &
FRONTEND_PID=$!
echo "✓ Frontend berjalan (PID: $FRONTEND_PID)"
sleep 3

echo ""
echo "=========================================="
echo "✅ Aplikasi Parkir Berhasil Dijalankan!"
echo "=========================================="
echo ""
echo "📱 Akses aplikasi di: http://localhost:3000"
echo ""
echo "🔑 Credentials untuk Login:"
echo "   • Admin:   username: admin    | password: admin123"
echo "   • Owner:   username: owner    | password: owner123"
echo "   • Petugas: username: petugas  | password: petugas123"
echo ""
echo "🛑 Untuk menghentikan aplikasi, tekan Ctrl+C"
echo ""

# Wait for both processes
wait $BACKEND_PID $FRONTEND_PID
