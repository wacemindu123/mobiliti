from fastapi import FastAPI, WebSocket, WebSocketDisconnect, HTTPException
from fastapi.middleware.cors import CORSMiddleware
import asyncio
import json
import os
import psutil
from typing import List, Dict, Any
import logging

# Configure logging
logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

app = FastAPI(title="Mobiliti Backend", version="1.0.0")

# CORS middleware
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],  # In production, specify exact origins
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# WebSocket connection manager
class ConnectionManager:
    def __init__(self):
        self.active_connections: List[WebSocket] = []

    async def connect(self, websocket: WebSocket):
        await websocket.accept()
        self.active_connections.append(websocket)
        logger.info(f"WebSocket connected. Total connections: {len(self.active_connections)}")

    def disconnect(self, websocket: WebSocket):
        self.active_connections.remove(websocket)
        logger.info(f"WebSocket disconnected. Total connections: {len(self.active_connections)}")

    async def send_personal_message(self, message: str, websocket: WebSocket):
        await websocket.send_text(message)

    async def broadcast(self, message: str):
        for connection in list(self.active_connections):
            try:
                await connection.send_text(message)
            except Exception:
                # Remove dead connections
                self.active_connections.remove(connection)

manager = ConnectionManager()

@app.get("/")
async def root():
    return {"message": "Mobiliti Backend API", "version": "1.0.0"}

@app.get("/health")
async def health_check():
    return {"status": "healthy", "timestamp": asyncio.get_event_loop().time()}

@app.get("/system-info")
async def get_system_info():
    """Get system information"""
    try:
        # Takes a full second, so run it off the event loop: on it, every other
        # request and open terminal froze meanwhile.
        cpu_percent = await asyncio.to_thread(psutil.cpu_percent, interval=1)
        memory = psutil.virtual_memory()
        disk = psutil.disk_usage('/')
        
        return {
            "cpu_percent": cpu_percent,
            "memory": {
                "total": memory.total,
                "available": memory.available,
                "percent": memory.percent
            },
            "disk": {
                "total": disk.total,
                "used": disk.used,
                "free": disk.free,
                "percent": (disk.used / disk.total) * 100
            },
            "platform": os.name
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@app.get("/files")
def list_files(path: str = "."):
    """List files in a directory"""
    try:
        if not os.path.exists(path):
            raise HTTPException(status_code=404, detail="Path not found")
        
        files = []
        for item in os.listdir(path):
            item_path = os.path.join(path, item)
            stat = os.stat(item_path)
            files.append({
                "name": item,
                "path": item_path,
                "is_directory": os.path.isdir(item_path),
                "size": stat.st_size,
                "modified": stat.st_mtime
            })
        
        return files
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@app.post("/execute")
async def execute_command(command: Dict[str, Any]):
    """Execute a command and return the result"""
    try:
        cmd = command.get("command", "")
        if not cmd:
            raise HTTPException(status_code=400, detail="Command is required")
        
        # Security: Only allow certain commands in production
        allowed_commands = ["ls", "pwd", "echo", "cat", "npm", "node", "python", "git"]
        cmd_parts = cmd.split()
        if cmd_parts and cmd_parts[0] not in allowed_commands:
            raise HTTPException(status_code=403, detail="Command not allowed")
        
        process = await asyncio.create_subprocess_shell(
            cmd,
            stdout=asyncio.subprocess.PIPE,
            stderr=asyncio.subprocess.PIPE
        )
        
        stdout, stderr = await process.communicate()
        
        return {
            "command": cmd,
            "stdout": stdout.decode(),
            "stderr": stderr.decode(),
            "return_code": process.returncode
        }
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@app.websocket("/ws")
async def websocket_endpoint(websocket: WebSocket):
    await manager.connect(websocket)
    try:
        while True:
            data = await websocket.receive_text()
            message = json.loads(data)
            
            if message.get("type") == "command":
                command = message.get("content", "")
                await execute_command_websocket(command, websocket)
            else:
                # Echo back for testing
                await manager.send_personal_message(
                    json.dumps({"type": "echo", "content": message}),
                    websocket
                )
    except WebSocketDisconnect:
        manager.disconnect(websocket)

async def execute_command_websocket(command: str, websocket: WebSocket):
    """Execute command and stream output via WebSocket"""
    try:
        # Security check
        cmd_parts = command.split()
        allowed_commands = ["ls", "pwd", "echo", "cat", "npm", "node", "python", "git", "cd"]
        if cmd_parts and cmd_parts[0] not in allowed_commands:
            await manager.send_personal_message(
                json.dumps({"type": "error", "content": "Command not allowed"}),
                websocket
            )
            return
        
        process = await asyncio.create_subprocess_shell(
            command,
            stdout=asyncio.subprocess.PIPE,
            stderr=asyncio.subprocess.PIPE
        )
        
        # Stream stdout
        async def read_stream(stream, stream_type):
            while True:
                line = await stream.readline()
                if not line:
                    break
                await manager.send_personal_message(
                    json.dumps({
                        "type": stream_type,
                        "content": line.decode().rstrip()
                    }),
                    websocket
                )
        
        # Start reading both streams concurrently
        await asyncio.gather(
            read_stream(process.stdout, "output"),
            read_stream(process.stderr, "error")
        )
        
        # Wait for process to complete
        await process.wait()
        
        await manager.send_personal_message(
            json.dumps({
                "type": "complete",
                "content": f"Command completed with exit code: {process.returncode}"
            }),
            websocket
        )
        
    except Exception as e:
        await manager.send_personal_message(
            json.dumps({"type": "error", "content": str(e)}),
            websocket
        )

@app.post("/deploy")
async def trigger_deploy(deploy_config: Dict[str, Any]):
    """Trigger deployment"""
    try:
        command = deploy_config.get("command", "")
        if not command:
            raise HTTPException(status_code=400, detail="Deploy command is required")
        
        # Execute deployment command
        process = await asyncio.create_subprocess_shell(
            command,
            stdout=asyncio.subprocess.PIPE,
            stderr=asyncio.subprocess.PIPE
        )
        
        stdout, stderr = await process.communicate()
        
        # Broadcast deployment status to all connected clients
        await manager.broadcast(json.dumps({
            "type": "deployment",
            "status": "completed" if process.returncode == 0 else "failed",
            "output": stdout.decode(),
            "error": stderr.decode()
        }))
        
        return {
            "status": "completed" if process.returncode == 0 else "failed",
            "output": stdout.decode(),
            "error": stderr.decode(),
            "return_code": process.returncode
        }
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@app.get("/git/status")
async def git_status():
    """Get git status"""
    try:
        process = await asyncio.create_subprocess_shell(
            "git status --porcelain",
            stdout=asyncio.subprocess.PIPE,
            stderr=asyncio.subprocess.PIPE
        )
        
        stdout, stderr = await process.communicate()
        
        if process.returncode != 0:
            raise HTTPException(status_code=400, detail=stderr.decode())
        
        # Parse git status output
        files = []
        for line in stdout.decode().splitlines():
            if line:
                status = line[:2]
                path = line[3:]
                files.append({
                    "path": path,
                    "status": status.strip(),
                    "staged": status[0] != ' ' and status[0] != '?'
                })
        
        return files
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

if __name__ == "__main__":
    import uvicorn
    # This computer only. The routes above run commands with no sign-in, so do
    # not open this to the network until they have one.
    uvicorn.run(app, host="127.0.0.1", port=3001)
