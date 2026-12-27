# Mobiliti

🚀 A powerful mobile code editor built with React Native and Expo, featuring Git integration, AI assistance, and remote terminal access.

## Features

- 📝 **Code Editor** - Syntax highlighting for multiple languages
- 🔄 **Git Integration** - Clone, commit, push, and pull repositories
- 🤖 **AI Assistant** - Code suggestions and explanations powered by AI
- 💻 **Remote Terminal** - Execute commands on your development server
- 📁 **File Management** - Browse and edit project files
- 🎨 **Modern UI** - Clean, intuitive interface optimized for mobile

## Tech Stack

### Mobile App (React Native + Expo)
- **Framework**: React Native with Expo SDK
- **Navigation**: React Navigation
- **State Management**: Zustand
- **Storage**: Expo SecureStore, AsyncStorage
- **File System**: Expo FileSystem
- **Styling**: React Native StyleSheet

### Backend Server (Python + FastAPI)
- **Framework**: FastAPI
- **WebSockets**: For real-time terminal communication
- **Git Operations**: GitPython
- **AI Integration**: OpenAI API

## Getting Started

### Prerequisites
- Node.js 18+ and npm
- Python 3.8+
- Expo CLI (`npm install -g expo-cli`)
- iOS Simulator (Mac) or Android Emulator

### Installation

1. Clone the repository:
```bash
git clone https://github.com/yourusername/mobiliti.git
cd mobiliti
```

2. Install mobile app dependencies:
```bash
cd MobilitiExpo
npm install
```

3. Install backend dependencies:
```bash
cd ../backend
pip install -r requirements.txt
```

### Running the App

1. Start the backend server:
```bash
cd backend
python src/main.py
```

2. Start the Expo development server:
```bash
cd ../MobilitiExpo
npx expo start
```

3. Run on your device:
- **iOS**: Press `i` to open iOS Simulator
- **Android**: Press `a` to open Android Emulator
- **Physical Device**: Scan QR code with Expo Go app

## Project Structure

```
mobiliti/
├── MobilitiExpo/          # React Native mobile app
│   ├── src/
│   │   ├── components/    # Reusable UI components
│   │   ├── screens/       # App screens
│   │   ├── services/      # API and service layers
│   │   ├── stores/        # Zustand state stores
│   │   └── utils/         # Utility functions
│   ├── App.tsx           # Main app component
│   └── package.json      # Dependencies
│
└── backend/              # FastAPI backend server
    ├── src/main.py      # The whole server: files, terminal, Git
    └── requirements.txt # Python dependencies
```

## Configuration

### Backend Server
Update `backend/src/main.py` with your configuration:
- `HOST`: Server host (default: 127.0.0.1, this computer only. The server runs commands with no sign-in, so do not open it to the network)
- `PORT`: Server port (default: 3001)

### AI Integration
Set your OpenAI API key in the app settings or environment variables.

## Contributing

Contributions are welcome! Please feel free to submit a Pull Request.

## License

This project is licensed under the MIT License - see the LICENSE file for details.

## Acknowledgments

- Built with ❤️ using React Native and Expo
- Powered by FastAPI for backend services
- AI capabilities provided by OpenAI
