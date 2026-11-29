"""Demo local de CRUD Python + SQLite. Use apenas com dados fictícios."""
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from contextlib import contextmanager
import json
import sqlite3
import tempfile
import uuid

ROOT = Path(__file__).resolve().parent
DB = Path(tempfile.gettempdir()) / "moneyia-crud-workana-demo.sqlite3"
MAX_BODY = 64 * 1024


def connect():
    db = sqlite3.connect(DB)
    db.row_factory = sqlite3.Row
    db.execute("""CREATE TABLE IF NOT EXISTS items (
        id TEXT PRIMARY KEY,
        name TEXT NOT NULL CHECK(length(name) BETWEEN 1 AND 70),
        sku TEXT NOT NULL UNIQUE CHECK(length(sku) BETWEEN 1 AND 20),
        category TEXT NOT NULL CHECK(length(category) BETWEEN 1 AND 40),
        stock INTEGER NOT NULL CHECK(stock BETWEEN 0 AND 99999),
        price REAL NOT NULL CHECK(price BETWEEN 0 AND 1000000),
        active INTEGER NOT NULL DEFAULT 1 CHECK(active IN (0,1))
    )""")
    if db.execute("SELECT COUNT(*) FROM items").fetchone()[0] == 0:
        demo = [
            ("Caneca Horizonte", "CER-042", "Cerâmica", 18, 68, 1),
            ("Jarra Brisa", "CER-038", "Cerâmica", 4, 124.9, 1),
            ("Guardanapo Linho", "TEX-017", "Têxtil", 32, 29.9, 1),
            ("Bandeja Areia", "MES-009", "Mesa posta", 7, 89, 1),
            ("Vaso Duna", "DEC-024", "Decoração", 3, 145, 1),
            ("Prato Maré", "CER-031", "Cerâmica", 11, 54, 0),
        ]
        db.executemany("INSERT INTO items(id,name,sku,category,stock,price,active) VALUES(?,?,?,?,?,?,?)",
                       [(str(uuid.uuid4()), *row) for row in demo])
    db.commit()
    return db


@contextmanager
def database():
    db = connect()
    try:
        yield db
        db.commit()
    finally:
        db.close()


class Handler(SimpleHTTPRequestHandler):
    def __init__(self, *args, **kwargs):
        super().__init__(*args, directory=str(ROOT), **kwargs)

    def log_message(self, fmt, *args):
        # Não registrar dados de formulário nem valores enviados pelo usuário.
        print(f"{self.client_address[0]} {self.command} {self.path.split('?')[0]}")

    def send_json(self, status, value=None):
        body = b"" if value is None else json.dumps(value, ensure_ascii=False).encode("utf-8")
        self.send_response(status)
        self.send_header("Content-Type", "application/json; charset=utf-8")
        self.send_header("Cache-Control", "no-store")
        self.send_header("Content-Length", str(len(body)))
        self.end_headers()
        if body:
            self.wfile.write(body)

    def read_json(self):
        try:
            size = int(self.headers.get("Content-Length", "0"))
        except ValueError:
            raise ValueError("Tamanho de requisição inválido")
        if size > MAX_BODY:
            raise ValueError("Requisição excede o limite da demonstração")
        value = json.loads(self.rfile.read(size) or b"{}")
        if not isinstance(value, dict):
            raise ValueError("Envie um objeto JSON")
        return value

    def normalize(self, data):
        name = str(data.get("name", "")).strip()
        sku = str(data.get("sku", "")).strip().upper()
        category = str(data.get("category", "")).strip()
        stock = data.get("stock")
        price = data.get("price")
        active = data.get("active", True)
        if not name or len(name) > 70 or not sku or len(sku) > 20 or not category or len(category) > 40:
            raise ValueError("Nome, código e categoria precisam estar preenchidos e dentro do limite")
        if isinstance(stock, bool) or not isinstance(stock, int) or not 0 <= stock <= 99999:
            raise ValueError("Estoque deve ser um número inteiro entre 0 e 99.999")
        if isinstance(price, bool) or not isinstance(price, (float, int)) or not 0 <= price <= 1000000:
            raise ValueError("Preço deve estar entre 0 e 1.000.000")
        if not isinstance(active, bool):
            raise ValueError("Situação inválida")
        return {"name": name, "sku": sku, "category": category, "stock": stock,
                "price": round(float(price), 2), "active": int(active)}

    def do_GET(self):
        if self.path == "/api/items":
            with database() as db:
                rows = db.execute("SELECT * FROM items ORDER BY name COLLATE NOCASE").fetchall()
            self.send_json(200, [dict(id=r["id"], name=r["name"], sku=r["sku"],
                                     category=r["category"], stock=r["stock"], price=r["price"],
                                     active=bool(r["active"])) for r in rows])
            return
        super().do_GET()

    def do_POST(self):
        if self.path == "/api/reset":
            with database() as db:
                db.execute("DELETE FROM items")
            self.send_json(200, {"ok": True})
            return
        if self.path != "/api/items":
            self.send_json(404, {"error": "Rota não encontrada"})
            return
        try:
            item = self.normalize(self.read_json())
            item_id = str(uuid.uuid4())
            with database() as db:
                db.execute("INSERT INTO items(id,name,sku,category,stock,price,active) VALUES(?,?,?,?,?,?,?)",
                           (item_id, item["name"], item["sku"], item["category"], item["stock"], item["price"], item["active"]))
            self.send_json(201, {"id": item_id, **item, "active": bool(item["active"])})
        except sqlite3.IntegrityError:
            self.send_json(409, {"error": "Este código já existe no catálogo"})
        except (ValueError, json.JSONDecodeError) as exc:
            self.send_json(400, {"error": str(exc) or "JSON inválido"})

    def do_PUT(self):
        prefix = "/api/items/"
        if not self.path.startswith(prefix):
            self.send_json(404, {"error": "Rota não encontrada"})
            return
        item_id = self.path[len(prefix):]
        try:
            item = self.normalize(self.read_json())
            with database() as db:
                cur = db.execute("UPDATE items SET name=?,sku=?,category=?,stock=?,price=?,active=? WHERE id=?",
                                 (item["name"], item["sku"], item["category"], item["stock"], item["price"], item["active"], item_id))
            if not cur.rowcount:
                self.send_json(404, {"error": "Produto não encontrado"})
                return
            self.send_json(200, {"id": item_id, **item, "active": bool(item["active"])})
        except sqlite3.IntegrityError:
            self.send_json(409, {"error": "Este código já existe em outro produto"})
        except (ValueError, json.JSONDecodeError) as exc:
            self.send_json(400, {"error": str(exc) or "JSON inválido"})

    def do_DELETE(self):
        prefix = "/api/items/"
        if not self.path.startswith(prefix):
            self.send_json(404, {"error": "Rota não encontrada"})
            return
        with database() as db:
            cur = db.execute("DELETE FROM items WHERE id=?", (self.path[len(prefix):],))
        self.send_json(204 if cur.rowcount else 404, None if cur.rowcount else {"error": "Produto não encontrado"})


if __name__ == "__main__":
    print("Demo local: http://127.0.0.1:8765/ — use somente dados fictícios.")
    ThreadingHTTPServer(("127.0.0.1", 8765), Handler).serve_forever()
