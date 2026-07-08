from flask import Flask, request, jsonify
from flask_cors import CORS
import sqlite3
import razorpay

app = Flask(__name__)
CORS(app)
# Razorpay Test Keys

RAZORPAY_KEY_ID = "rzp_test_xxxxxxxxxxxx"
RAZORPAY_KEY_SECRET = "xxxxxxxxxxxxxx"

razorpay_client = razorpay.Client(
    auth=(RAZORPAY_KEY_ID, RAZORPAY_KEY_SECRET)
)




def db():
    conn = sqlite3.connect("couponhub.db")
    conn.row_factory = sqlite3.Row
    return conn


def create_tables():
    conn = db()

    conn.execute("""
        CREATE TABLE IF NOT EXISTS users (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            name TEXT NOT NULL,
            email TEXT UNIQUE NOT NULL,
            password TEXT NOT NULL
        )
    """)

    conn.execute("""
        CREATE TABLE IF NOT EXISTS coupons (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            brand TEXT NOT NULL,
            title TEXT NOT NULL,
            code TEXT NOT NULL,
            value INTEGER NOT NULL,
            category TEXT NOT NULL,
            expiryDate TEXT NOT NULL,
            image TEXT,
            status TEXT DEFAULT 'Available'
        )
    """)

    conn.execute("""
        CREATE TABLE IF NOT EXISTS notifications (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            coupon_id INTEGER,
            message TEXT,
            created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
        )
    """)

    conn.execute("""
        CREATE TABLE IF NOT EXISTS payments (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            order_id TEXT,
            payment_id TEXT,
            amount INTEGER,
            status TEXT,
            created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
        )
    """)

    conn.commit()
    conn.close()


@app.route("/")
def home():
    return "CouponHub Backend Running"


@app.route("/register", methods=["POST"])
def register():
    data = request.json

    name = data.get("name")
    email = data.get("email")
    password = data.get("password")

    if not name or not email or not password:
        return jsonify({"message": "All fields are required"}), 400

    try:
        conn = db()
        conn.execute(
            "INSERT INTO users(name, email, password) VALUES (?, ?, ?)",
            (name, email, password)
        )
        conn.commit()
        conn.close()

        return jsonify({"message": "Registration successful"})

    except sqlite3.IntegrityError:
        return jsonify({"message": "Email already exists"}), 409


@app.route("/login", methods=["POST"])
def login():
    data = request.json

    email = data.get("email")
    password = data.get("password")

    conn = db()
    user = conn.execute(
        "SELECT * FROM users WHERE email=? AND password=?",
        (email, password)
    ).fetchone()
    conn.close()

    if user:
        return jsonify({
            "message": "Login successful",
            "user": dict(user)
        })

    return jsonify({"message": "Invalid email or password"}), 401


@app.route("/coupons", methods=["POST"])
def add_coupon():
    data = request.json

    brand = data.get("brand")
    title = data.get("title")
    code = data.get("code")
    value = data.get("value")
    category = data.get("category")
    expiryDate = data.get("expiryDate")
    image = data.get("image")

    if not brand or not title or not code or not value or not category or not expiryDate:
        return jsonify({"message": "All coupon details are required"}), 400

    conn = db()
    conn.execute(
        """
        INSERT INTO coupons
        (brand, title, code, value, category, expiryDate, image, status)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?)
        """,
        (brand, title, code, value, category, expiryDate, image, "Available")
    )
    conn.commit()
    conn.close()

    return jsonify({"message": "Coupon uploaded successfully"})


@app.route("/coupons", methods=["GET"])
def get_coupons():
    conn = db()
    coupons = conn.execute("SELECT * FROM coupons").fetchall()
    conn.close()

    return jsonify([dict(coupon) for coupon in coupons])


@app.route("/coupons/<int:coupon_id>/claim", methods=["PUT"])
def claim_coupon(coupon_id):
    conn = db()

    coupon = conn.execute(
        "SELECT * FROM coupons WHERE id=?",
        (coupon_id,)
    ).fetchone()

    if not coupon:
        conn.close()
        return jsonify({"message": "Coupon not found"}), 404

    if coupon["status"] == "Claimed":
        conn.close()
        return jsonify({"message": "This coupon is already claimed"}), 400

    if coupon["status"] == "Expired":
        conn.close()
        return jsonify({"message": "This coupon has expired"}), 400

    conn.execute(
        "UPDATE coupons SET status='Claimed' WHERE id=?",
        (coupon_id,)
    )
    conn.commit()
    conn.close()

    return jsonify({"message": "Coupon claimed successfully"})


@app.route("/coupons/<int:coupon_id>/expire", methods=["PUT"])
def expire_coupon(coupon_id):
    conn = db()

    conn.execute(
        "UPDATE coupons SET status='Expired' WHERE id=?",
        (coupon_id,)
    )
    conn.commit()
    conn.close()

    return jsonify({"message": "Coupon expired"})


@app.route("/coupons/<int:coupon_id>", methods=["PUT"])
def update_coupon(coupon_id):
    data = request.json

    brand = data.get("brand")
    title = data.get("title")
    code = data.get("code")
    value = data.get("value")
    category = data.get("category")
    expiryDate = data.get("expiryDate")
    image = data.get("image")

    if not brand or not title or not code or not value or not category or not expiryDate:
        return jsonify({"message": "All fields are required"}), 400

    conn = db()
    conn.execute(
        """
        UPDATE coupons
        SET brand=?, title=?, code=?, value=?, category=?, expiryDate=?, image=?
        WHERE id=?
        """,
        (brand, title, code, value, category, expiryDate, image, coupon_id)
    )
    conn.commit()
    conn.close()

    return jsonify({"message": "Coupon updated successfully"})


@app.route("/coupons/<int:coupon_id>", methods=["DELETE"])
def delete_coupon(coupon_id):
    conn = db()

    conn.execute(
        "DELETE FROM coupons WHERE id=?",
        (coupon_id,)
    )
    conn.commit()
    conn.close()

    return jsonify({"message": "Coupon deleted successfully"})


@app.route("/dashboard", methods=["GET"])
def dashboard():
    conn = db()

    total = conn.execute(
        "SELECT COUNT(*) FROM coupons"
    ).fetchone()[0]

    claimed = conn.execute(
        "SELECT COUNT(*) FROM coupons WHERE status='Claimed'"
    ).fetchone()[0]

    saved = conn.execute(
        "SELECT SUM(value) FROM coupons WHERE status='Claimed'"
    ).fetchone()[0]

    if saved is None:
        saved = 0

    earnings = round(saved * 0.10, 2)

    conn.close()

    return jsonify({
        "totalCoupons": total,
        "claimedCoupons": claimed,
        "totalSaved": saved,
        "earnings": earnings
    })


@app.route("/notify-view", methods=["POST"])
def notify_view():
    data = request.json

    coupon_id = data.get("coupon_id")
    brand = data.get("brand")

    conn = db()
    conn.execute(
        """
        INSERT INTO notifications(coupon_id, message)
        VALUES (?, ?)
        """,
        (
            coupon_id,
            f"User viewed coupon: {brand}"
        )
    )
    conn.commit()
    conn.close()

    return jsonify({"message": "Notification sent"})


@app.route("/notifications", methods=["GET"])
def get_notifications():
    conn = db()

    notifications = conn.execute(
        """
        SELECT * FROM notifications
        ORDER BY id DESC
        """
    ).fetchall()

    conn.close()

    return jsonify([dict(n) for n in notifications])


@app.route("/create-order", methods=["POST"])
def create_order():
    data = request.json

    amount = data.get("amount")

    if not amount:
        return jsonify({"message": "Amount is required"}), 400

    order = razorpay_client.order.create({
        "amount": int(amount) * 100,
        "currency": "INR",
        "payment_capture": 1
    })

    conn = db()
    conn.execute(
        """
        INSERT INTO payments(order_id, amount, status)
        VALUES (?, ?, ?)
        """,
        (order["id"], amount, "created")
    )
    conn.commit()
    conn.close()

    return jsonify({
        "order_id": order["id"],
        "amount": order["amount"],
        "key": RAZORPAY_KEY_ID
    })


@app.route("/payment-success", methods=["POST"])
def payment_success():
    data = request.json

    order_id = data.get("razorpay_order_id")
    payment_id = data.get("razorpay_payment_id")

    conn = db()
    conn.execute(
        """
        UPDATE payments
        SET payment_id=?, status=?
        WHERE order_id=?
        """,
        (payment_id, "success", order_id)
    )
    conn.commit()
    conn.close()

    return jsonify({"message": "Payment saved successfully"})


if __name__ == "__main__":
    create_tables()
    app.run(debug=True)