#!/bin/bash

# Eniolabi Service Hub - Production Deployment Script
# This script deploys the application to production

set -e

echo "🚀 Starting Production Deployment for Eniolabi Service Hub..."

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

# Function to print colored output
print_status() {
    echo -e "${BLUE}[INFO]${NC} $1"
}

print_success() {
    echo -e "${GREEN}[SUCCESS]${NC} $1"
}

print_warning() {
    echo -e "${YELLOW}[WARNING]${NC} $1"
}

print_error() {
    echo -e "${RED}[ERROR]${NC} $1"
}

# Check if running as root
if [ "$EUID" -eq 0 ]; then
    print_error "Please do not run this script as root"
    exit 1
fi

# Check if we're in the right directory
if [ ! -f "package.json" ]; then
    print_error "Please run this script from the project root directory"
    exit 1
fi

print_status "Checking system requirements..."

# Check if PM2 is installed
if ! command -v pm2 &> /dev/null; then
    print_error "PM2 is not installed. Please install it first:"
    echo "npm install -g pm2"
    exit 1
fi

# Check if Node.js is installed
if ! command -v node &> /dev/null; then
    print_error "Node.js is not installed"
    exit 1
fi

# Check if npm is installed
if ! command -v npm &> /dev/null; then
    print_error "npm is not installed"
    exit 1
fi

print_success "System requirements check passed"

# Stop existing PM2 processes
print_status "Stopping existing PM2 processes..."
pm2 stop eniolabi-service-hub 2>/dev/null || true
pm2 delete eniolabi-service-hub 2>/dev/null || true

# Install dependencies
print_status "Installing dependencies..."
npm ci --production

# Build the application
print_status "Building the application..."
npm run build

# Check if build was successful
if [ ! -d ".next" ]; then
    print_error "Build failed - .next directory not found"
    exit 1
fi

print_success "Build completed successfully"

# Check environment variables
print_status "Checking environment variables..."

# Check critical environment variables
if [ -z "$SMTP_PASS" ]; then
    print_warning "SMTP_PASS is not set. Email functionality may not work properly."
    print_warning "Please set your Outlook password in the ecosystem.config.js file"
fi

# Start the application with PM2
print_status "Starting application with PM2..."
pm2 start ecosystem.config.js

# Wait for the application to start
print_status "Waiting for application to start..."
sleep 10

# Check if the application is running
if pm2 list | grep -q "eniolabi-service-hub.*online"; then
    print_success "Application started successfully!"
else
    print_error "Application failed to start"
    pm2 logs eniolabi-service-hub --lines 20
    exit 1
fi

# Test the application
print_status "Testing application..."
if curl -f -s http://localhost:3003 > /dev/null; then
    print_success "Application is responding on localhost:3003"
else
    print_warning "Application is not responding on localhost:3003"
fi

# Test the production domain
print_status "Testing production domain..."
if curl -f -s https://eniolabi.com > /dev/null; then
    print_success "Application is responding on https://eniolabi.com"
else
    print_warning "Application is not responding on https://eniolabi.com"
fi

# Save PM2 configuration
print_status "Saving PM2 configuration..."
pm2 save

# Setup PM2 startup script
print_status "Setting up PM2 startup script..."
pm2 startup | grep -E '^sudo' | bash || true

print_success "Production deployment completed successfully!"
print_status "Application is running on:"
echo "  - Local: http://localhost:3003"
echo "  - Production: https://eniolabi.com"
echo ""
print_status "PM2 Status:"
pm2 list
echo ""
print_status "To view logs:"
echo "  pm2 logs eniolabi-service-hub"
echo ""
print_status "To restart:"
echo "  pm2 restart eniolabi-service-hub"
echo ""
print_status "Email Configuration:"
echo "  - Admin: admin@eniolabi.com"
echo "  - Support: support@eniolabi.com"
echo "  - Request: request@eniolabi.com"
echo "  - Contact: eniolabi@eniolabi.com"
echo ""
print_warning "IMPORTANT: Make sure to set your Outlook password in ecosystem.config.js"
print_warning "Replace 'your-outlook-password' with your actual Outlook password"
print_warning "Make sure SMTP authentication is enabled in your Outlook account"
