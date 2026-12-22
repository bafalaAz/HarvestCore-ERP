#!/usr/bin/env python3
"""HarvestCore ERP — Zero-Dependency Real-Time Multi-Device Sync Server (Python 3 + SQLite + SSE)."""
import argparse
import json
import os
import queue
import socket
import sqlite3
import threading
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer

ROOT = os.path.dirname(os.path.abspath(__file__))
DB_PATH = os.environ.get("HARVESTCORE_DB", os.path.join(ROOT, "data", "harvestcore.db"))

SSE_CLIENTS = set()
SSE_LOCK = threading.Lock()


def init_db():
    os.makedirs(os.path.dirname(DB_PATH), exist_ok=True)
    conn = sqlite3.connect(DB_PATH)
    conn.execute(
        """
        CREATE TABLE IF NOT EXISTS erp_state (
            id INTEGER PRIMARY KEY CHECK (id = 1),
            payload TEXT NOT NULL,
            updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
        )
        """
    )
    conn.commit()
    conn.close()


def read_state():
    conn = sqlite3.connect(DB_PATH)
    row = conn.execute("SELECT payload FROM erp_state WHERE id = 1").fetchone()
    conn.close()
    return json.loads(row[0]) if row else None


def write_state(payload: dict):
    conn = sqlite3.connect(DB_PATH)
    conn.execute(
        """
        INSERT INTO erp_state (id, payload, updated_at)
        VALUES (1, ?, CURRENT_TIMESTAMP)
        ON CONFLICT(id) DO UPDATE SET payload = excluded.payload, updated_at = CURRENT_TIMESTAMP
        """,
        (json.dumps(payload),),
    )
    conn.commit()
    conn.close()
    broadcast_state(payload)


def broadcast_state(payload: dict):
    msg = f"data: {json.dumps({'state': payload})}\n\n".encode("utf-8")
    with SSE_LOCK:
        dead = []
        for q in SSE_CLIENTS:
            try:
                q.put_nowait(msg)
            except Exception:
                dead.append(q)
        for q in dead:
            SSE_CLIENTS.discard(q)


def get_lan_ip():
    try:
        s = socket.socket(socket.AF_INET, socket.SOCK_DGRAM)
        s.connect(("8.8.8.8", 80))
        ip = s.getsockname()[0]
        s.close()
        return ip
    except Exception:
        return "127.0.0.1"


SERVER_PORT = 8765


class HarvestCoreHandler(SimpleHTTPRequestHandler):
    def __init__(self, *args, **kwargs):
        super().__init__(*args, directory=ROOT, **kwargs)

    def end_headers(self):
        self.send_header("Cache-Control", "no-cache")
        self.send_header("Access-Control-Allow-Origin", "*")
        self.send_header("Access-Control-Allow-Methods", "GET, POST, OPTIONS")
        self.send_header("Access-Control-Allow-Headers", "Content-Type")
        super().end_headers()

    def do_OPTIONS(self):
        self.send_response(204)
        self.end_headers()

    def _send_json(self, code: int, obj: dict):
        body = json.dumps(obj).encode("utf-8")
        self.send_response(code)
        self.send_header("Content-Type", "application/json; charset=utf-8")
        self.send_header("Content-Length", str(len(body)))
        self.end_headers()
        self.wfile.write(body)

    def do_GET(self):
        path = self.path.split("?")[0]
        if path == "/api/health":
            lan = get_lan_ip()
            self._send_json(200, {
                "status": "ok",
                "app": "HarvestCore ERP",
                "version": "1.1.0",
                "realtime": "sse",
                "lanUrl": f"http://{lan}:{SERVER_PORT}"
            })
            return
        if path == "/api/state":
            self._send_json(200, {"state": read_state()})
            return
        if path == "/api/stream":
            self.send_response(200)
            self.send_header("Content-Type", "text/event-stream; charset=utf-8")
            self.send_header("Cache-Control", "no-cache")
            self.send_header("Connection", "keep-alive")
            self.end_headers()
            q = queue.Queue(maxsize=16)
            with SSE_LOCK:
                SSE_CLIENTS.add(q)
            try:
                self.wfile.write(b": connected\n\n")
                self.wfile.flush()
                while True:
                    try:
                        chunk = q.get(timeout=20)
                        self.wfile.write(chunk)
                        self.wfile.flush()
                    except queue.Empty:
                        self.wfile.write(b": ping\n\n")
                        self.wfile.flush()
            except Exception:
                pass
            finally:
                with SSE_LOCK:
                    SSE_CLIENTS.discard(q)
            return
        super().do_GET()

    def do_POST(self):
        if self.path.split("?")[0] == "/api/state":
            length = int(self.headers.get("Content-Length", "0"))
            raw = self.rfile.read(length)
            try:
                data = json.loads(raw.decode("utf-8"))
                write_state(data)
                self._send_json(200, {"ok": True})
            except Exception as exc:
                self._send_json(400, {"ok": False, "error": str(exc)})
            return
        self._send_json(404, {"error": "Not found"})

    def log_message(self, fmt, *args):
        pass


def main():
    global SERVER_PORT
    parser = argparse.ArgumentParser(description="HarvestCore ERP Real-Time Sync Server")
    parser.add_argument("--host", default=os.environ.get("HARVESTCORE_HOST", "127.0.0.1"))
    parser.add_argument("--port", type=int, default=int(os.environ.get("PORT", os.environ.get("HARVESTCORE_PORT", "8765"))))
    args = parser.parse_args()
    SERVER_PORT = args.port

    init_db()
    server = ThreadingHTTPServer((args.host, args.port), HarvestCoreHandler)
    print(f"HarvestCore ERP running on http://{args.host}:{args.port} (SSE Live Sync enabled)")
    if args.host == "0.0.0.0":
        print(f"LAN access for iPhone / Android / Windows / Linux: http://{get_lan_ip()}:{args.port}")
    try:
        server.serve_forever()
    except KeyboardInterrupt:
        print("\nShutting down HarvestCore ERP server.")


if __name__ == "__main__":
    main()
