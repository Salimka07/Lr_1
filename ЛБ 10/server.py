#!/usr/bin/env python3
"""Local Food Construct API emulator implementing the supplied api.json contract.

This is a demonstration server for local coursework testing. It is not the
university's production API.
"""
from __future__ import annotations

import argparse
import hashlib
import json
import mimetypes
import re
from datetime import datetime
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from urllib.parse import parse_qs, unquote, urlparse

ROOT = Path(__file__).resolve().parent
DATA_DIR = ROOT / "data"
DISHES_FILE = DATA_DIR / "dishes.json"
ORDERS_FILE = DATA_DIR / "orders.json"
MAX_ORDERS_PER_USER = 10

VALID_COMBOS = [
    {"soup", "main", "salad", "drink"},
    {"soup", "main", "drink"},
    {"soup", "salad", "drink"},
    {"main", "salad", "drink"},
    {"main", "drink"},
]

def read_json(path: Path, default):
    try:
        return json.loads(path.read_text(encoding="utf-8"))
    except (FileNotFoundError, json.JSONDecodeError):
        return default

def write_json(path: Path, value):
    path.parent.mkdir(parents=True, exist_ok=True)
    path.write_text(json.dumps(value, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")

def dishes():
    return read_json(DISHES_FILE, [])

def orders():
    return read_json(ORDERS_FILE, [])

def now_iso():
    return datetime.now().astimezone().isoformat(timespec="seconds")

def api_error(handler, status, message):
    handler.send_json(status, {"error": message})

def validate_delivery_time(value):
    if not isinstance(value, str) or not re.fullmatch(r"\d{2}:\d{2}", value):
        return "Время доставки должно быть в формате HH:MM."
    hour, minute = map(int, value.split(":"))
    if hour < 7 or hour > 23 or minute < 0 or minute > 59 or minute % 5:
        return "Время доставки должно быть с 07:00 до 23:00 с шагом 5 минут."
    now = datetime.now().astimezone()
    requested = now.replace(hour=hour, minute=minute, second=0, microsecond=0)
    if requested < now:
        return "Время доставки не должно быть раньше текущего времени."
    return None

def validate_order(payload, all_dishes):
    required = ["full_name", "email", "phone", "delivery_address", "delivery_type", "drink_id"]
    for field in required:
        if payload.get(field) in (None, ""):
            return f"Не заполнено обязательное поле {field}."

    if payload.get("delivery_type") not in ("now", "by_time"):
        return "delivery_type должен быть now или by_time."

    if payload.get("delivery_type") == "by_time":
        error = validate_delivery_time(payload.get("delivery_time"))
        if error:
            return error

    if payload.get("subscribe", 0) not in (0, 1, False, True):
        return "Поле subscribe должно иметь значение 0 или 1."

    id_to_dish = {int(d["id"]): d for d in all_dishes}
    selected = {}
    id_fields = {
        "soup_id": "soup",
        "main_course_id": "main",
        "salad_id": "salad",
        "drink_id": "drink",
        "dessert_id": "dessert",
    }

    for field, category in id_fields.items():
        raw_id = payload.get(field)
        if raw_id in (None, ""):
            continue
        try:
            dish_id = int(raw_id)
        except (TypeError, ValueError):
            return f"Поле {field} должно содержать целое число."
        dish = id_to_dish.get(dish_id)
        if not dish:
            return f"Блюдо с ID {dish_id} не найдено."
        if dish["category"] != category:
            return f"Блюдо с ID {dish_id} не относится к категории {category}."
        selected[category] = dish_id

    selected_categories = set(selected)
    if not any(combo == selected_categories for combo in VALID_COMBOS):
        return "Состав заказа не соответствует ни одному допустимому комбо."

    return None

class FoodConstructHandler(SimpleHTTPRequestHandler):
    server_version = "FoodConstructLocalAPI/1.1"

    def __init__(self, *args, **kwargs):
        super().__init__(*args, directory=str(ROOT), **kwargs)

    def end_headers(self):
        self.send_header("Access-Control-Allow-Origin", "*")
        self.send_header("Access-Control-Allow-Methods", "GET, POST, PUT, DELETE, OPTIONS")
        self.send_header("Access-Control-Allow-Headers", "Content-Type, Accept")
        self.send_header("Cache-Control", "no-store")
        super().end_headers()

    def send_json(self, status, value):
        raw = json.dumps(value, ensure_ascii=False).encode("utf-8")
        self.send_response(status)
        self.send_header("Content-Type", "application/json; charset=utf-8")
        self.send_header("Content-Length", str(len(raw)))
        self.end_headers()
        self.wfile.write(raw)

    def parse_url_and_query(self):
        parsed = urlparse(self.path)
        query = parse_qs(parsed.query)
        return unquote(parsed.path), query

    def get_api_key(self, query):
        values = query.get("api_key", [])
        key = values[0].strip() if values else ""
        if not key:
            return None
        required_key = getattr(self.server, "required_key", None)
        if required_key and key != required_key:
            return None
        return key

    def read_body(self):
        length = int(self.headers.get("Content-Length", "0"))
        raw = self.rfile.read(length) if length else b"{}"
        content_type = self.headers.get("Content-Type", "")
        if "application/json" in content_type:
            try:
                value = json.loads(raw.decode("utf-8"))
                return value if isinstance(value, dict) else {}
            except (UnicodeDecodeError, json.JSONDecodeError):
                return None
        return None

    def serve_image(self, path):
        relative = path[len("/images/"):].strip("/")
        # In api.json the image path may include category folders, e.g.
        # /images/soups/gazpacho. The demo menu stores image files in one
        # local folder, so the final path component is used as the filename.
        filename = Path(relative).name
        dishes_root = (ROOT / "assets" / "dishes").resolve()
        candidate = (dishes_root / filename).resolve()

        # The API contract allows omitting the image extension.
        if not candidate.is_file() and not Path(filename).suffix:
            for extension in (".jpg", ".jpeg", ".png", ".webp"):
                trial = (dishes_root / f"{filename}{extension}").resolve()
                if trial.is_file():
                    candidate = trial
                    break

        if not candidate.is_file() or dishes_root not in candidate.parents:
            self.send_error(404, "Image not found")
            return

        content_type = mimetypes.guess_type(candidate.name)[0] or "application/octet-stream"
        data = candidate.read_bytes()
        self.send_response(200)
        self.send_header("Content-Type", content_type)
        self.send_header("Content-Length", str(len(data)))
        self.end_headers()
        self.wfile.write(data)

    def do_OPTIONS(self):
        self.send_response(204)
        self.send_header("Access-Control-Allow-Origin", "*")
        self.send_header("Access-Control-Allow-Methods", "GET, POST, PUT, DELETE, OPTIONS")
        self.send_header("Access-Control-Allow-Headers", "Content-Type, Accept")
        self.send_header("Access-Control-Max-Age", "86400")
        self.end_headers()

    def do_GET(self):
        path, query = self.parse_url_and_query()

        if path == "/health":
            self.send_json(200, {"status": "ok", "name": "Food Construct API", "version": "1.1", "mode": "local-demo"})
            return

        if path == "/labs/api/dishes":
            self.send_json(200, dishes())
            return

        if path.startswith("/labs/api/dishes/"):
            try:
                dish_id = int(path.rsplit("/", 1)[1])
            except ValueError:
                api_error(self, 400, "ID блюда должен быть целым числом.")
                return
            dish = next((item for item in dishes() if int(item["id"]) == dish_id), None)
            if not dish:
                api_error(self, 404, "Блюдо не найдено.")
                return
            self.send_json(200, dish)
            return

        if path == "/labs/api/orders":
            key = self.get_api_key(query)
            if not key:
                api_error(self, 401, "Для получения доступа к API необходимо передать непустой api_key.")
                return
            result = [o for o in orders() if o.get("_api_key") == key]
            result.sort(key=lambda o: o.get("created_at", ""), reverse=True)
            self.send_json(200, [{k: v for k, v in o.items() if k != "_api_key"} for o in result])
            return

        if path.startswith("/labs/api/orders/"):
            key = self.get_api_key(query)
            if not key:
                api_error(self, 401, "Для получения доступа к API необходимо передать непустой api_key.")
                return
            try:
                order_id = int(path.rsplit("/", 1)[1])
            except ValueError:
                api_error(self, 400, "ID заказа должен быть целым числом.")
                return
            order = next((o for o in orders() if int(o["id"]) == order_id and o.get("_api_key") == key), None)
            if not order:
                api_error(self, 404, "Заказ не найден.")
                return
            self.send_json(200, {k: v for k, v in order.items() if k != "_api_key"})
            return

        if path.startswith("/images/"):
            self.serve_image(path)
            return

        if path.startswith("/data/") or path in ("/server.py", "/start-local.bat"):
            self.send_error(404)
            return

        if path == "/":
            self.path = "/index.html"
        super().do_GET()

    def do_POST(self):
        path, query = self.parse_url_and_query()
        if path != "/labs/api/orders":
            api_error(self, 404, "Маршрут не найден.")
            return

        key = self.get_api_key(query)
        if not key:
            api_error(self, 401, "Для создания заказа необходимо передать непустой api_key.")
            return

        payload = self.read_body()
        if payload is None:
            api_error(self, 400, "Тело запроса должно быть корректным JSON.")
            return

        all_dishes = dishes()
        error = validate_order(payload, all_dishes)
        if error:
            api_error(self, 400, error)
            return

        current_orders = orders()
        user_orders = [o for o in current_orders if o.get("_api_key") == key]
        if len(user_orders) >= MAX_ORDERS_PER_USER:
            api_error(self, 429, "Достигнут лимит: не более 10 заказов на одного пользователя.")
            return

        next_id = max([int(o["id"]) for o in current_orders] + [0]) + 1
        timestamp = now_iso()
        record = {
            "id": next_id,
            "full_name": str(payload["full_name"]).strip(),
            "email": str(payload["email"]).strip(),
            "subscribe": int(bool(payload.get("subscribe", 0))),
            "phone": str(payload["phone"]).strip(),
            "delivery_address": str(payload["delivery_address"]).strip(),
            "delivery_type": payload["delivery_type"],
            "comment": str(payload.get("comment", "")),
            "created_at": timestamp,
            "updated_at": timestamp,
            "student_id": int(hashlib.sha256(key.encode("utf-8")).hexdigest()[:6], 16) % 100000 + 1,
            "_api_key": key
        }

        for field in ("delivery_time", "soup_id", "main_course_id", "salad_id", "drink_id", "dessert_id"):
            if field in payload and payload[field] not in (None, ""):
                record[field] = payload[field]

        current_orders.append(record)
        write_json(ORDERS_FILE, current_orders)
        self.send_json(201, {k: v for k, v in record.items() if k != "_api_key"})

    def do_PUT(self):
        path, query = self.parse_url_and_query()
        if not path.startswith("/labs/api/orders/"):
            api_error(self, 404, "Маршрут не найден.")
            return

        key = self.get_api_key(query)
        if not key:
            api_error(self, 401, "Для изменения заказа необходимо передать непустой api_key.")
            return

        try:
            order_id = int(path.rsplit("/", 1)[1])
        except ValueError:
            api_error(self, 400, "ID заказа должен быть целым числом.")
            return

        payload = self.read_body()
        if payload is None:
            api_error(self, 400, "Тело запроса должно быть корректным JSON.")
            return

        all_orders = orders()
        order = next((o for o in all_orders if int(o["id"]) == order_id and o.get("_api_key") == key), None)
        if not order:
            api_error(self, 404, "Заказ не найден.")
            return

        allowed = {
            "full_name", "email", "subscribe", "phone", "delivery_address",
            "delivery_type", "delivery_time", "comment",
            "soup_id", "main_course_id", "salad_id", "drink_id", "dessert_id"
        }
        for field, value in payload.items():
            if field in allowed:
                order[field] = value
        order["updated_at"] = now_iso()
        write_json(ORDERS_FILE, all_orders)
        self.send_json(200, {k: v for k, v in order.items() if k != "_api_key"})

    def do_DELETE(self):
        path, query = self.parse_url_and_query()
        if not path.startswith("/labs/api/orders/"):
            api_error(self, 404, "Маршрут не найден.")
            return

        key = self.get_api_key(query)
        if not key:
            api_error(self, 401, "Для удаления заказа необходимо передать непустой api_key.")
            return

        try:
            order_id = int(path.rsplit("/", 1)[1])
        except ValueError:
            api_error(self, 400, "ID заказа должен быть целым числом.")
            return

        all_orders = orders()
        order = next((o for o in all_orders if int(o["id"]) == order_id and o.get("_api_key") == key), None)
        if not order:
            api_error(self, 404, "Заказ не найден.")
            return

        all_orders = [o for o in all_orders if not (int(o["id"]) == order_id and o.get("_api_key") == key)]
        write_json(ORDERS_FILE, all_orders)
        self.send_json(200, {k: v for k, v in order.items() if k != "_api_key"})

    def translate_path(self, path):
        translated = super().translate_path(path)
        candidate = Path(translated).resolve()
        if candidate == DATA_DIR.resolve() or DATA_DIR.resolve() in candidate.parents:
            return str(ROOT / "__blocked__")
        return str(candidate)

    def log_message(self, fmt, *args):
        print(f"[{self.log_date_time_string()}] {self.address_string()} - {fmt % args}")

def main():
    parser = argparse.ArgumentParser(description="Локальный эмулятор Food Construct API 1.1")
    parser.add_argument("--host", default="127.0.0.1")
    parser.add_argument("--port", type=int, default=8000)
    parser.add_argument("--key", default="", help="Необязательный ключ, если нужно включить строгую проверку.")
    args = parser.parse_args()

    DATA_DIR.mkdir(exist_ok=True)
    if not ORDERS_FILE.exists():
        write_json(ORDERS_FILE, [])

    server = ThreadingHTTPServer((args.host, args.port), FoodConstructHandler)
    server.required_key = args.key or None

    print("=" * 62)
    print("Food Construct API emulator 1.1 — ЛОКАЛЬНАЯ ДЕМОНСТРАЦИЯ")
    print(f"Сайт:  http://{args.host}:{args.port}/")
    print(f"Меню:  http://{args.host}:{args.port}/labs/api/dishes")
    print(f"Health: http://{args.host}:{args.port}/health")
    print("Остановить сервер: Ctrl+C")
    print("=" * 62)

    try:
        server.serve_forever()
    except KeyboardInterrupt:
        print("\nСервер остановлен.")
    finally:
        server.server_close()

if __name__ == "__main__":
    main()
