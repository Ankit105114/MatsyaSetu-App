#!/bin/bash

# MatsyaSetu Setup Script
# This script sets up the complete MatsyaSetu application with backend and frontend

set -e

echo "🐟 Welcome to MatsyaSetu Setup!"
echo "================================="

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

# Check if Node.js is installed
check_node() {
    print_status "Checking Node.js installation..."
    if command -v node &> /dev/null; then
        NODE_VERSION=$(node --version)
        print_success "Node.js is installed: $NODE_VERSION"
        
        # Check if version is >= 18
        NODE_MAJOR=$(echo $NODE_VERSION | cut -d'.' -f1 | sed 's/v//')
        if [ "$NODE_MAJOR" -lt 18 ]; then
            print_error "Node.js version 18 or higher is required. Current version: $NODE_VERSION"
            exit 1
        fi
    else
        print_error "Node.js is not installed. Please install Node.js 18 or higher."
        exit 1
    fi
}

# Check if npm is installed
check_npm() {
    print_status "Checking npm installation..."
    if command -v npm &> /dev/null; then
        NPM_VERSION=$(npm --version)
        print_success "npm is installed: $NPM_VERSION"
    else
        print_error "npm is not installed. Please install npm."
        exit 1
    fi
}

# Check if MongoDB is installed
check_mongodb() {
    print_status "Checking MongoDB installation..."
    if command -v mongod &> /dev/null; then
        print_success "MongoDB is installed"
    else
        print_warning "MongoDB is not installed. You can install it using:"
        echo "  - macOS: brew install mongodb-community"
        echo "  - Ubuntu: sudo apt-get install mongodb"
        echo "  - Or use Docker: docker run -d -p 27017:27017 --name mongodb mongo:latest"
    fi
}

# Check if Redis is installed
check_redis() {
    print_status "Checking Redis installation..."
    if command -v redis-server &> /dev/null; then
        print_success "Redis is installed"
    else
        print_warning "Redis is not installed. You can install it using:"
        echo "  - macOS: brew install redis"
        echo "  - Ubuntu: sudo apt-get install redis-server"
        echo "  - Or use Docker: docker run -d -p 6379:6379 --name redis redis:latest"
    fi
}

# Install frontend dependencies
install_frontend_deps() {
    print_status "Installing frontend dependencies..."
    cd /Users/sarthakkanade/Downloads/Setu/MSetu/MatsyaSetu
    
    if [ -f "package.json" ]; then
        npm install
        print_success "Frontend dependencies installed successfully"
    else
        print_error "package.json not found in frontend directory"
        exit 1
    fi
}

# Install backend dependencies
install_backend_deps() {
    print_status "Installing backend dependencies..."
    cd /Users/sarthakkanade/Downloads/Setu/MSetu/MatsyaSetu/backend
    
    if [ -f "package.json" ]; then
        npm install
        print_success "Backend dependencies installed successfully"
    else
        print_error "package.json not found in backend directory"
        exit 1
    fi
}

# Setup environment files
setup_env_files() {
    print_status "Setting up environment files..."
    
    # Frontend .env
    cd /Users/sarthakkanade/Downloads/Setu/MSetu/MatsyaSetu
    if [ ! -f ".env" ]; then
        cat > .env << EOF
# Frontend Environment Variables
EXPO_PUBLIC_API_URL=http://localhost:5000/api
EXPO_PUBLIC_WS_URL=http://localhost:5000
EXPO_PUBLIC_GOOGLE_MAPS_API_KEY=AIzaSyDnHQYQFxATtf2rOjnR6CMCxUU87ohrTO4
EXPO_PUBLIC_FIREBASE_API_KEY=your-firebase-api-key
EXPO_PUBLIC_FIREBASE_AUTH_DOMAIN=your-firebase-auth-domain
EXPO_PUBLIC_FIREBASE_PROJECT_ID=your-firebase-project-id
EOF
        print_success "Frontend .env file created"
    else
        print_warning "Frontend .env file already exists"
    fi
    
    # Backend .env
    cd /Users/sarthakkanade/Downloads/Setu/MSetu/MatsyaSetu/backend
    if [ ! -f ".env" ]; then
        cp env.example .env
        print_success "Backend .env file created from template"
        print_warning "Please edit backend/.env file with your API keys and configuration"
    else
        print_warning "Backend .env file already exists"
    fi
}

# Create necessary directories
create_directories() {
    print_status "Creating necessary directories..."
    
    # Backend directories
    cd /Users/sarthakkanade/Downloads/Setu/MSetu/MatsyaSetu/backend
    mkdir -p logs
    mkdir -p uploads
    mkdir -p models
    mkdir -p backups
    mkdir -p temp
    
    print_success "Directories created successfully"
}

# Build backend
build_backend() {
    print_status "Building backend..."
    cd /Users/sarthakkanade/Downloads/Setu/MSetu/MatsyaSetu/backend
    
    if [ -f "tsconfig.json" ]; then
        npm run build
        print_success "Backend built successfully"
    else
        print_warning "tsconfig.json not found, skipping build"
    fi
}

# Seed database with real fish data
seed_database() {
    print_status "Seeding database with real fish species data..."
    cd /Users/sarthakkanade/Downloads/Setu/MSetu/MatsyaSetu/backend
    
    # Check if data.json exists
    if [ -f "../data.json" ]; then
        print_status "Found data.json file, starting database seeding..."
        
        # Check if MongoDB is running
        if pgrep -x "mongod" > /dev/null; then
            npm run seed
            print_success "Database seeded successfully with real fish species data"
        else
            print_warning "MongoDB is not running. Please start MongoDB and run 'npm run seed' manually"
        fi
    else
        print_warning "data.json file not found. Please ensure the fish species dataset is in the project root"
    fi
}

# Start services
start_services() {
    print_status "Starting services..."
    
    # Check if MongoDB is running
    if pgrep -x "mongod" > /dev/null; then
        print_success "MongoDB is already running"
    else
        print_warning "MongoDB is not running. Please start it manually:"
        echo "  - macOS: brew services start mongodb-community"
        echo "  - Ubuntu: sudo systemctl start mongod"
        echo "  - Docker: docker start mongodb"
    fi
    
    # Check if Redis is running
    if pgrep -x "redis-server" > /dev/null; then
        print_success "Redis is already running"
    else
        print_warning "Redis is not running. Please start it manually:"
        echo "  - macOS: brew services start redis"
        echo "  - Ubuntu: sudo systemctl start redis-server"
        echo "  - Docker: docker start redis"
    fi
}

# Display next steps
show_next_steps() {
    echo ""
    echo "🎉 Setup completed successfully!"
    echo "================================="
    echo ""
    echo "Next steps:"
    echo ""
    echo "1. Configure your environment variables:"
    echo "   - Edit backend/.env with your API keys"
    echo "   - Edit .env with your frontend configuration"
    echo ""
    echo "2. Start the backend server:"
    echo "   cd backend && npm run dev"
    echo ""
    echo "3. Start the frontend app:"
    echo "   npm start"
    echo ""
    echo "4. Access the application:"
    echo "   - Frontend: http://localhost:3000"
    echo "   - Backend API: http://localhost:5000/api"
    echo "   - API Documentation: http://localhost:5000/api-docs"
    echo ""
    echo "5. For production deployment:"
    echo "   - See backend/README.md for detailed instructions"
    echo "   - Configure your production environment"
    echo "   - Set up monitoring and logging"
    echo ""
    echo "📚 Documentation:"
    echo "   - Backend: backend/README.md"
    echo "   - API: backend/README.md#api-documentation"
    echo "   - Database: backend/README.md#database-schema"
    echo ""
    echo "🆘 Support:"
    echo "   - Create an issue on GitHub"
    echo "   - Check the documentation"
    echo "   - Contact the development team"
    echo ""
}

# Main execution
main() {
    echo "Starting MatsyaSetu setup..."
    echo ""
    
    # Check prerequisites
    check_node
    check_npm
    check_mongodb
    check_redis
    
    echo ""
    print_status "Installing dependencies..."
    
    # Install dependencies
    install_frontend_deps
    install_backend_deps
    
    echo ""
    print_status "Setting up configuration..."
    
    # Setup configuration
    setup_env_files
    create_directories
    
    echo ""
    print_status "Building application..."
    
    # Build backend
    build_backend
    
    # Seed database with real fish data
    seed_database
    
    echo ""
    print_status "Checking services..."
    
    # Check services
    start_services
    
    # Show next steps
    show_next_steps
}

# Run main function
main "$@"
