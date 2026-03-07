# Setup

## Requirements

- Node.js 20+
- Python 3.9+
- (Optional) Ollama for local LLM responses

## Backend Setup

```bash
cd /Users/kellianmpiryswenko/Documents/aethos-io/backend
python3 -m pip install -r requirements.txt
cp .env.example .env
python3 -m uvicorn main:app --host 127.0.0.1 --port 8000
```

Optional Ollama environment values:

```env
OLLAMA_BASE_URL=http://127.0.0.1:11434
OLLAMA_MODEL=phi3:mini
AETHOS_ENABLE_OLLAMA=true
```

## Frontend Setup

```bash
cd /Users/kellianmpiryswenko/Documents/aethos-io/frontend
npm install
npm run dev -- --host 127.0.0.1 --port 5173
```

Optional frontend env:

```env
VITE_API_BASE_URL=http://127.0.0.1:8000
```

## Run Tests

Frontend:
```bash
cd /Users/kellianmpiryswenko/Documents/aethos-io/frontend
npm run test
```

Backend:
```bash
cd /Users/kellianmpiryswenko/Documents/aethos-io/backend
python3 -m pytest
```

## Build Frontend

```bash
cd /Users/kellianmpiryswenko/Documents/aethos-io/frontend
npm run build
```

