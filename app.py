"""
Fox's Shop — Flask backend (PythonAnywhere free tier).
Serves the static store from ./public, stores orders + transfer screenshots in SQLite / disk.
"""
import os
import re
import sqlite3
import secrets
import time
from datetime import datetime, timezone

from flask import Flask, request, jsonify, send_from_directory, abort, g

BASE = os.path.dirname(os.path.abspath(__file__))
PUBLIC = os.path.join(BASE, "public")
DB_PATH = os.environ.get("FOXSHOP_DB", os.path.join(BASE, "orders.db"))
UPLOAD_DIR = os.environ.get("FOXSHOP_UPLOADS", os.path.join(BASE, "uploads"))
def _load_pin():
    pin = os.environ.get("ADMIN_PIN", "").strip()
    if pin:
        return pin
    f = os.path.join(BASE, "admin_pin.txt")
    if os.path.exists(f):
        with open(f) as fh:
            return fh.read().strip()
    return ""


ADMIN_PIN = _load_pin()

app = Flask(__name__, static_folder=None)
os.makedirs(UPLOAD_DIR, exist_ok=True)

ALPHABET = "23456789ABCDEFGHJKLMNPQRSTUVWXYZ"


def db():
    if "db" not in g:
        g.db = sqlite3.connect(DB_PATH)
        g.db.row_factory = sqlite3.Row
        g.db.execute("PRAGMA journal_mode=WAL")
    return g.db


@app.teardown_appcontext
def close_db(exc):
    d = g.pop("db", None)
    if d is not None:
        d.close()


def init_db():
    con = sqlite3.connect(DB_PATH)
    con.execute(
        """
        create table if not exists orders (
          id           text primary key,
          created_at   text not null,
          game_id      text not null,
          game_name    text not null,
          pkg_label    text not null,
          qty          integer not null default 1,
          unit         integer not null,
          total        integer not null,
          player_id    text not null,
          server       text,
          method       text,
          sender       text not null,
          contact      text,
          status       text not null default 'new',
          receipt_name text,
          receipt_mime text,
          receipt_size integer,
          receipt_path text
        )
        """
    )
    con.execute("create index if not exists orders_created_idx on orders (created_at desc)")
    con.commit()
    con.close()


def new_order_id():
    while True:
        oid = "FX-" + "".join(secrets.choice(ALPHABET) for _ in range(6))
        con = sqlite3.connect(DB_PATH)
        row = con.execute("select 1 from orders where id = ?", (oid,)).fetchone()
        con.close()
        if not row:
            return oid


def clean(v, n=120):
    return re.sub(r"\s+", " ", str(v or "")).strip()[:n]


def pin_ok():
    pin = request.headers.get("x-admin-pin") or request.args.get("pin") or ""
    if not ADMIN_PIN or not pin:
        return False
    return secrets.compare_digest(pin.encode(), ADMIN_PIN.encode())


# ---------------- api ----------------
@app.get("/api/health")
def health():
    try:
        db().execute("select 1").fetchone()
        return jsonify(ok=True, db="up")
    except Exception:
        return jsonify(ok=False, error="db error"), 500


@app.post("/api/orders")
def create_order():
    f = request.form
    game_id = clean(f.get("gameId"), 40)
    game_name = clean(f.get("gameName"), 80)
    pkg = clean(f.get("pkgLabel"), 80)
    try:
        qty = max(1, min(99, int(f.get("qty") or 1)))
        unit = int(f.get("unit") or 0)
        total = int(f.get("total") or 0)
    except ValueError:
        return jsonify(error="بيانات الطلب غير صحيحة"), 400

    player_id = clean(f.get("playerId"), 80)
    server = clean(f.get("server"), 40)
    method = clean(f.get("method"), 40)
    sender = clean(f.get("sender"), 20)
    contact = clean(f.get("contact"), 20)

    if not (game_id and game_name and pkg):
        return jsonify(error="بيانات الطلب ناقصة"), 400
    if unit <= 0 or total <= 0:
        return jsonify(error="سعر الطلب غير صحيح"), 400
    if not player_id:
        return jsonify(error="اكتب ايدي اللاعب"), 400
    if not re.match(r"^01\d{9}$", sender):
        return jsonify(error="رقم التحويل غير صحيح"), 400

    file = request.files.get("receipt")
    if not file or not file.filename:
        return jsonify(error="ارفع صورة التحويل"), 400
    mime = (file.mimetype or "").lower()
    if not mime.startswith("image/"):
        return jsonify(error="الملف لازم يكون صورة"), 400
    data = file.read()
    if not data:
        return jsonify(error="الصورة فاضية"), 400
    if len(data) > 6 * 1024 * 1024:
        return jsonify(error="الصورة كبيرة، خليها أقل من ٦ ميجا"), 400

    oid = new_order_id()
    ext = {"image/png": "png", "image/webp": "webp", "image/gif": "gif"}.get(mime, "jpg")
    path = os.path.join(UPLOAD_DIR, oid + "." + ext)
    with open(path, "wb") as fh:
        fh.write(data)

    created = datetime.now(timezone.utc).isoformat()
    db().execute(
        """insert into orders (id, created_at, game_id, game_name, pkg_label, qty, unit, total,
                               player_id, server, method, sender, contact, status,
                               receipt_name, receipt_mime, receipt_size, receipt_path)
           values (?,?,?,?,?,?,?,?,?,?,?,?,?,'new',?,?,?,?)""",
        (oid, created, game_id, game_name, pkg, qty, unit, total, player_id, server,
         method, sender, contact, clean(file.filename, 120), mime, len(data), path),
    )
    db().commit()
    return jsonify(ok=True, id=oid, status="new"), 201


@app.get("/api/orders/<oid>")
def get_order(oid):
    row = db().execute(
        "select id, created_at, game_name, pkg_label, qty, total, player_id, status from orders where id = ?",
        (clean(oid, 20).upper(),),
    ).fetchone()
    if not row:
        return jsonify(error="الطلب مش موجود"), 404
    return jsonify(
        id=row["id"], createdAt=row["created_at"], gameName=row["game_name"],
        pkgLabel=row["pkg_label"], qty=row["qty"], total=row["total"],
        playerId=row["player_id"], status=row["status"],
    )


# ---------------- admin ----------------
@app.get("/api/admin/orders")
def admin_orders():
    if not pin_ok():
        return jsonify(error="PIN غلط"), 401
    rows = db().execute(
        """select id, created_at, game_name, pkg_label, qty, total, player_id, server,
                  method, sender, contact, status, receipt_mime, receipt_size
           from orders order by created_at desc limit 200"""
    ).fetchall()
    return jsonify([dict(r) for r in rows])


@app.get("/api/admin/orders/<oid>/receipt")
def admin_receipt(oid):
    if not pin_ok():
        abort(401)
    row = db().execute("select receipt_path, receipt_mime from orders where id = ?",
                       (clean(oid, 20).upper(),)).fetchone()
    if not row or not row["receipt_path"] or not os.path.exists(row["receipt_path"]):
        abort(404)
    with open(row["receipt_path"], "rb") as fh:
        data = fh.read()
    resp = app.response_class(data, mimetype=row["receipt_mime"] or "image/jpeg")
    resp.headers["Cache-Control"] = "private, max-age=600"
    return resp


@app.post("/api/admin/orders/<oid>/status")
def admin_status(oid):
    if not pin_ok():
        return jsonify(error="PIN غلط"), 401
    body = request.get_json(silent=True) or {}
    status = clean(body.get("status"), 20)
    if status not in ("new", "confirmed", "delivered", "cancelled"):
        return jsonify(error="status غير صحيح"), 400
    cur = db().execute("update orders set status = ? where id = ?", (status, clean(oid, 20).upper()))
    db().commit()
    if cur.rowcount == 0:
        return jsonify(error="not found"), 404
    return jsonify(ok=True)


# ---------------- static ----------------
@app.get("/")
def index():
    return send_from_directory(PUBLIC, "index.html")


@app.get("/<path:path>")
def static_files(path):
    full = os.path.join(PUBLIC, path)
    if os.path.isfile(full):
        return send_from_directory(PUBLIC, path)
    # SPA fallback for app routes
    if "." not in os.path.basename(path):
        return send_from_directory(PUBLIC, "index.html")
    abort(404)


init_db()

if __name__ == "__main__":
    app.run(port=int(os.environ.get("PORT", 5000)), debug=False)
