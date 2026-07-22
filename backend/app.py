import os
import csv
from datetime import datetime, timedelta
from functools import wraps

import mysql.connector
from flask import Flask, request, jsonify
from flask_bcrypt import Bcrypt
from flask_cors import CORS
from flask_jwt_extended import (
    JWTManager,
    create_access_token,
    jwt_required,
    get_jwt_identity
)
from flask_socketio import SocketIO
from werkzeug.utils import secure_filename

# ===========================================
# Flask App
# ===========================================

app = Flask(__name__)

app.config["JWT_SECRET_KEY"] = "edabip-secret-key"
app.config["JWT_ACCESS_TOKEN_EXPIRES"] = timedelta(hours=8)

UPLOAD_FOLDER = "static/uploads"
ALLOWED_EXTENSIONS = {"csv"}

app.config["UPLOAD_FOLDER"] = UPLOAD_FOLDER

os.makedirs(UPLOAD_FOLDER, exist_ok=True)

bcrypt = Bcrypt(app)
jwt = JWTManager(app)

CORS(
    app,
    supports_credentials=True,
    origins=["http://localhost:5173"]
)

socketio = SocketIO(
    app,
    cors_allowed_origins="*"
)

# ===========================================
# Database Connection
# ===========================================

db = mysql.connector.connect(
    host="localhost",
    user="root",
    password="Sasi@418",
    database="edabip_mini"
)

cursor = db.cursor(dictionary=True)

# ===========================================
# Database Helper
# ===========================================

def get_db():
    return db

# ===========================================
# Upload Helper
# ===========================================

def allowed_file(filename):
    return (
        "." in filename and
        filename.rsplit(".", 1)[1].lower() in ALLOWED_EXTENSIONS
    )

# ===========================================
# Department Helper
# ===========================================

def get_department_id(name):
    cur = db.cursor(dictionary=True)

    cur.execute(
        "SELECT id FROM departments WHERE name=%s",
        (name,)
    )

    dept = cur.fetchone()

    cur.close()

    if dept:
        return dept["id"]

    return None

# ===========================================
# Activity Logger
# ===========================================

def log_activity(user_id, action):

    cur = db.cursor()

    cur.execute(
        """
        INSERT INTO activity_log(user_id, action)
        VALUES(%s,%s)
        """,
        (user_id, action)
    )

    db.commit()

    socketio.emit(
        "activity_update",
        {
            "user_id": user_id,
            "action": action,
            "time": datetime.now().strftime("%Y-%m-%d %H:%M:%S")
        }
    )

    cur.close()

# ===========================================
# Current User Helper
# ===========================================

def current_user():

    user_id = get_jwt_identity()

    cur = db.cursor(dictionary=True)

    cur.execute(
        """
        SELECT *
        FROM users
        WHERE id=%s
        """,
        (user_id,)
    )

    user = cur.fetchone()

    cur.close()

    return user

# ===========================================
# Role Decorator
# ===========================================

def role_required(*roles):

    def decorator(func):

        @wraps(func)
        @jwt_required()

        def wrapper(*args, **kwargs):

            user = current_user()

            if not user:

                return jsonify({
                    "message": "User not found"
                }), 404

            if user["role"] not in roles:

                return jsonify({
                    "message": "Access denied"
                }), 403

            return func(*args, **kwargs)

        return wrapper

    return decorator

# ===========================================
# Pagination Helper
# ===========================================

def pagination():

    page = request.args.get(
        "page",
        default=1,
        type=int
    )

    limit = request.args.get(
        "limit",
        default=10,
        type=int
    )

    offset = (page - 1) * limit

    return page, limit, offset

# ===========================================
# Search Helper
# ===========================================

def filters():

    return {

        "department":
        request.args.get("department"),

        "from":
        request.args.get("from"),

        "to":
        request.args.get("to"),

        "search":
        request.args.get("search", "")
    }

# ===========================================
# CSV Parser
# ===========================================

def parse_csv(path):

    rows = []

    with open(path, newline="", encoding="utf-8") as file:

        reader = csv.DictReader(file)

        for row in reader:

            rows.append({

                "department":
                row["department"],

                "metric_name":
                row["metric_name"],

                "metric_value":
                float(row["metric_value"]),

                "recorded_on":
                row["recorded_on"]

            })

    return rows

# ===========================================
# Health Check
# ===========================================

@app.route("/")

def home():

    return jsonify({

        "message":
        "EDABIP Backend Running"

    })

# ===========================================
# REGISTER USER
# POST /api/register
# ===========================================


def register():

    data = request.get_json()

    name = data.get("name", "").strip()
    email = data.get("email", "").strip().lower()
    password = data.get("password", "")
    role = data.get("role", "viewer")

    # -----------------------------
    # Validation
    # -----------------------------

    if not name:
        return jsonify({
            "message": "Name is required"
        }), 400

    if not email:
        return jsonify({
            "message": "Email is required"
        }), 400

    if not password:
        return jsonify({
            "message": "Password is required"
        }), 400

    if len(password) < 6:
        return jsonify({
            "message": "Password must be at least 6 characters"
        }), 400

    if role not in ["admin", "analyst", "viewer"]:
        role = "viewer"

    cur = db.cursor(dictionary=True)

    # -----------------------------
    # Check Existing Email
    # -----------------------------

    cur.execute(
        """
        SELECT id
        FROM users
        WHERE email=%s
        """,
        (email,)
    )

    existing = cur.fetchone()

    if existing:
        cur.close()

        return jsonify({
            "message": "Email already registered"
        }), 409

    # -----------------------------
    # Hash Password
    # -----------------------------

    hashed_password = bcrypt.generate_password_hash(
        password
    ).decode("utf-8")

    # -----------------------------
    # Insert User
    # -----------------------------

    cur.execute(
        """
        INSERT INTO users
        (
            name,
            email,
            password,
            
        )
        VALUES
        (
            %s,
            %s,
            %s,
            %s
        )
        """,
        (
            name,
            email,
            hashed_password,
            role
        )
    )

    db.commit()

    user_id = cur.lastrowid

    cur.close()

    # -----------------------------
    # Activity Log
    # -----------------------------

    log_activity(
        user_id,
        f"{name} registered"
    )

    # -----------------------------
    # Response
    # -----------------------------

    return jsonify({

        "success": True,

        "message": "Registration successful",

        "user": {

            "id": user_id,

            "name": name,

            "email": email,

            "role": role

        }

    }), 201

# ===========================================
# LOGIN USER
# POST /api/login
# ===========================================

def login():

    data = request.get_json()

    email = data.get("email", "").strip().lower()
    password = data.get("password", "")

    # -----------------------------
    # Validation
    # -----------------------------

    if not email:
        return jsonify({
            "message": "Email is required"
        }), 400

    if not password:
        return jsonify({
            "message": "Password is required"
        }), 400

    cur = db.cursor(dictionary=True)

    cur.execute(
        """
        SELECT *
        FROM users
        WHERE email=%s
        """,
        (email,)
    )

    user = cur.fetchone()

    cur.close()

    # -----------------------------
    # User Check
    # -----------------------------

    if not user:
        return jsonify({
            "message": "Invalid email or password"
        }), 401

    # -----------------------------
    # Password Verification
    # -----------------------------

    if not bcrypt.check_password_hash(
        user["password"],
        password
    ):
        return jsonify({
            "message": "Invalid email or password"
        }), 401

    # -----------------------------
    # Generate JWT Token
    # -----------------------------

    access_token = create_access_token(
        identity=str(user["id"])
    )

    # -----------------------------
    # Activity Log
    # -----------------------------

    log_activity(
        user["id"],
        f'{user["name"]} logged in'
    )

    # -----------------------------
    # Success Response
    # -----------------------------

    return jsonify({

        "success": True,

        "message": "Login successful",

        "access_token": access_token,

        "user": {

            "id": user["id"],

            "name": user["name"],

            "email": user["email"],

            "role": user["role"],

            "avatar_url": user["avatar_url"]

        }

    }), 200

# ===========================================
# REGISTER USER
# POST /api/register
# ===========================================

def register():

    data = request.get_json()

    name = data.get("name", "").strip()
    email = data.get("email", "").strip().lower()
    password = data.get("password", "")
    role = data.get("role", "viewer")

    # -----------------------------
    # Validation
    # -----------------------------

    if not name:
        return jsonify({
            "message": "Name is required"
        }), 400

    if not email:
        return jsonify({
            "message": "Email is required"
        }), 400

    if not password:
        return jsonify({
            "message": "Password is required"
        }), 400

    if len(password) < 6:
        return jsonify({
            "message": "Password must be at least 6 characters"
        }), 400

    if role not in ["admin", "analyst", "viewer"]:
        role = "viewer"

    cur = db.cursor(dictionary=True)

    # -----------------------------
    # Check Existing Email
    # -----------------------------

    cur.execute(
        """
        SELECT id
        FROM users
        WHERE email=%s
        """,
        (email,)
    )

    existing = cur.fetchone()

    if existing:
        cur.close()

        return jsonify({
            "message": "Email already registered"
        }), 409

    # -----------------------------
    # Hash Password
    # -----------------------------

    hashed_password = bcrypt.generate_password_hash(
        password
    ).decode("utf-8")

    # -----------------------------
    # Insert User
    # -----------------------------

    cur.execute(
        """
        INSERT INTO users
        (
            name,
            email,
            password,
            role
        )
        VALUES
        (
            %s,
            %s,
            %s,
            %s
        )
        """,
        (
            name,
            email,
            hashed_password,
            role
        )
    )

    db.commit()

    user_id = cur.lastrowid

    cur.close()

    # -----------------------------
    # Activity Log
    # -----------------------------

    log_activity(
        user_id,
        f"{name} registered"
    )

    # -----------------------------
    # Response
    # -----------------------------

    return jsonify({

        "success": True,

        "message": "Registration successful",

        "user": {

            "id": user_id,

            "name": name,

            "email": email,

            "role": role

        }

    }), 201 
# ===========================================
# LOGIN USER
# POST /api/login
# ===========================================

def login():

    data = request.get_json()

    email = data.get("email", "").strip().lower()
    password = data.get("password", "")

    # -----------------------------
    # Validation
    # -----------------------------

    if not email:
        return jsonify({
            "message": "Email is required"
        }), 400

    if not password:
        return jsonify({
            "message": "Password is required"
        }), 400

    cur = db.cursor(dictionary=True)

    cur.execute(
        """
        SELECT *
        FROM users
        WHERE email=%s
        """,
        (email,)
    )

    user = cur.fetchone()

    cur.close()

    # -----------------------------
    # User Check
    # -----------------------------

    if not user:
        return jsonify({
            "message": "Invalid email or password"
        }), 401

    # -----------------------------
    # Password Verification
    # -----------------------------

    if not bcrypt.check_password_hash(
        user["password"],
        password
    ):
        return jsonify({
            "message": "Invalid email or password"
        }), 401

    # -----------------------------
    # Generate JWT Token
    # -----------------------------

    access_token = create_access_token(
        identity=str(user["id"])
    )

    # -----------------------------
    # Activity Log
    # -----------------------------

    log_activity(
        user["id"],
        f'{user["name"]} logged in'
    )

    # -----------------------------
    # Success Response
    # -----------------------------

    return jsonify({

        "success": True,

        "message": "Login successful",

        "access_token": access_token,

        "user": {

            "id": user["id"],

            "name": user["name"],

            "email": user["email"],

            "role": user["role"],

            "avatar_url": user["avatar_url"]

        }

    }), 200

# =====================================================
# GET /api/kpis
# Dashboard KPI Cards
# =====================================================
def get_kpis():

    department = request.args.get("department")
    from_date = request.args.get("from")
    to_date = request.args.get("to")

    cur = db.cursor(dictionary=True)

    where = []
    values = []

    # ----------------------------
    # Department Filter
    # ----------------------------

    if department:
        where.append("d.name=%s")
        values.append(department)

    # ----------------------------
    # Date Filters
    # ----------------------------

    if from_date:
        where.append("m.recorded_on >= %s")
        values.append(from_date)

    if to_date:
        where.append("m.recorded_on <= %s")
        values.append(to_date)

    where_sql = ""

    if where:
        where_sql = " WHERE " + " AND ".join(where)

    # ====================================================
    # Total Metric Value
    # ====================================================

    cur.execute(f"""
        SELECT
        IFNULL(SUM(m.metric_value),0) AS total_value
        FROM metrics m
        JOIN departments d
        ON m.department_id=d.id
        {where_sql}
    """, values)

    total_value = cur.fetchone()["total_value"]

    # ====================================================
    # Total Records
    # ====================================================

    cur.execute(f"""
        SELECT
        COUNT(*) AS total_records
        FROM metrics m
        JOIN departments d
        ON m.department_id=d.id
        {where_sql}
    """, values)

    total_records = cur.fetchone()["total_records"]

    # ====================================================
    # Most Active Department
    # ====================================================

    cur.execute(f"""
        SELECT
        d.name,
        COUNT(*) total
        FROM metrics m
        JOIN departments d
        ON m.department_id=d.id
        {where_sql}
        GROUP BY d.name
        ORDER BY total DESC
        LIMIT 1
    """, values)

    dept = cur.fetchone()

    most_active = dept["name"] if dept else "N/A"

    # ====================================================
    # Month Comparison
    # ====================================================

    cur.execute("""

        SELECT
        IFNULL(SUM(metric_value),0) total

        FROM metrics

        WHERE YEAR(recorded_on)=YEAR(CURDATE())

        AND MONTH(recorded_on)=MONTH(CURDATE())

    """)

    current_month = cur.fetchone()["total"]

    cur.execute("""

        SELECT
        IFNULL(SUM(metric_value),0) total

        FROM metrics

        WHERE YEAR(recorded_on)=YEAR(DATE_SUB(CURDATE(),INTERVAL 1 MONTH))

        AND MONTH(recorded_on)=MONTH(DATE_SUB(CURDATE(),INTERVAL 1 MONTH))

    """)

    previous_month = cur.fetchone()["total"]

    if previous_month == 0:

        percent_change = 100 if current_month > 0 else 0

    else:

        percent_change = round(

            ((current_month - previous_month)
            / previous_month) * 100,

            2

        )

    cur.close()

    return jsonify({

        "total_metric_value": float(total_value),

        "total_records": total_records,

        "most_active_department": most_active,

        "current_month_total": float(current_month),

        "previous_month_total": float(previous_month),

        "month_change_percent": percent_change

    })

# ======================================================
# GET /api/metrics/trend
# Monthly Trend (Last 12 Months)
# ======================================================

@jwt_required()
def metrics_trend():

    department = request.args.get("department")
    metric_name = request.args.get("metric_name")

    cur = db.cursor(dictionary=True)

    where = []
    values = []

    # -----------------------------------
    # Department Filter
    # -----------------------------------

    if department:
        where.append("d.name=%s")
        values.append(department)

    # -----------------------------------
    # Metric Name Filter
    # -----------------------------------

    if metric_name:
        where.append("m.metric_name=%s")
        values.append(metric_name)

    # -----------------------------------
    # Last 12 Months Only
    # -----------------------------------

    where.append(
        "m.recorded_on >= DATE_SUB(CURDATE(), INTERVAL 12 MONTH)"
    )

    where_sql = ""

    if where:
        where_sql = "WHERE " + " AND ".join(where)

    # -----------------------------------
    # Aggregate by Month
    # -----------------------------------

    query = f"""

        SELECT

            DATE_FORMAT(m.recorded_on,'%Y-%m') AS month,

            ROUND(SUM(m.metric_value),2) AS total

        FROM metrics m

        JOIN departments d

        ON m.department_id=d.id

        {where_sql}

        GROUP BY DATE_FORMAT(m.recorded_on,'%Y-%m')

        ORDER BY month

    """

    cur.execute(query, values)

    rows = cur.fetchall()

    cur.close()

    result = []

    for row in rows:

        result.append({

            "month": row["month"],

            "total": float(row["total"])

        })

    return jsonify(result)

# =====================================================
# GET /api/metrics/top
# Top 5 Metrics Leaderboard
# =====================================================


@jwt_required()
def top_metrics():

    department = request.args.get("department")
    from_date = request.args.get("from")
    to_date = request.args.get("to")

    cur = db.cursor(dictionary=True)

    where = []
    values = []

    # ------------------------------------
    # Department Filter
    # ------------------------------------

    if department:
        where.append("d.name=%s")
        values.append(department)

    # ------------------------------------
    # Date Filters
    # ------------------------------------

    if from_date:
        where.append("m.recorded_on >= %s")
        values.append(from_date)

    if to_date:
        where.append("m.recorded_on <= %s")
        values.append(to_date)

    where_sql = ""

    if where:
        where_sql = "WHERE " + " AND ".join(where)

    query = f"""

        SELECT

            m.metric_name,

            ROUND(SUM(m.metric_value),2) AS total_value,

            COUNT(*) AS total_records,

            ROUND(AVG(m.metric_value),2) AS average_value

        FROM metrics m

        JOIN departments d

            ON m.department_id = d.id

        {where_sql}

        GROUP BY m.metric_name

        ORDER BY total_value DESC

        LIMIT 5

    """

    cur.execute(query, values)

    rows = cur.fetchall()

    cur.close()

    result = []

    rank = 1

    for row in rows:

        result.append({

            "rank": rank,

            "metric_name": row["metric_name"],

            "total_value": float(row["total_value"]),

            "total_records": row["total_records"],

            "average_value": float(row["average_value"])

        })

        rank += 1

    return jsonify(result)

# =====================================================
# GET /api/metrics
# Pagination + Search + Filters
# =====================================================


@jwt_required()
def get_metrics():

    page = request.args.get("page", default=1, type=int)
    limit = request.args.get("limit", default=10, type=int)

    department = request.args.get("department")
    from_date = request.args.get("from")
    to_date = request.args.get("to")
    search = request.args.get("search", "").strip()

    offset = (page - 1) * limit

    cur = db.cursor(dictionary=True)

    where = []
    values = []

    # ---------------------------------------
    # Search Filter
    # ---------------------------------------

    if search:
        where.append("m.metric_name LIKE %s")
        values.append(f"%{search}%")

    # ---------------------------------------
    # Department Filter
    # ---------------------------------------

    if department:
        where.append("d.name=%s")
        values.append(department)

    # ---------------------------------------
    # Date Filters
    # ---------------------------------------

    if from_date:
        where.append("m.recorded_on >= %s")
        values.append(from_date)

    if to_date:
        where.append("m.recorded_on <= %s")
        values.append(to_date)

    where_sql = ""

    if where:
        where_sql = "WHERE " + " AND ".join(where)

    # ======================================
    # Total Records
    # ======================================

    count_query = f"""
        SELECT COUNT(*) AS total
        FROM metrics m
        JOIN departments d
            ON m.department_id = d.id
        JOIN users u
            ON m.uploaded_by = u.id
        {where_sql}
    """

    cur.execute(count_query, values)

    total_records = cur.fetchone()["total"]

    total_pages = (total_records + limit - 1) // limit

    # ======================================
    # Fetch Records
    # ======================================

    query = f"""
        SELECT

            m.id,

            d.name AS department,

            m.metric_name,

            m.metric_value,

            m.recorded_on,

            u.name AS uploaded_by,

            m.created_at

        FROM metrics m

        JOIN departments d

            ON m.department_id = d.id

        JOIN users u

            ON m.uploaded_by = u.id

        {where_sql}

        ORDER BY m.recorded_on DESC,
                 m.id DESC

        LIMIT %s OFFSET %s
    """

    query_values = values + [limit, offset]

    cur.execute(query, query_values)

    rows = cur.fetchall()

    cur.close()

    metrics = []

    for row in rows:

        metrics.append({

            "id": row["id"],

            "department": row["department"],

            "metric_name": row["metric_name"],

            "metric_value": float(row["metric_value"]),

            "recorded_on": row["recorded_on"].strftime("%Y-%m-%d"),

            "uploaded_by": row["uploaded_by"],

            "created_at": row["created_at"].strftime("%Y-%m-%d %H:%M:%S")

        })

    return jsonify({

        "page": page,

        "limit": limit,

        "total_records": total_records,

        "total_pages": total_pages,

        "records": metrics

    }), 200

# =====================================================
# POST /api/metrics
# Add Single Metric Record
# =====================================================

@role_required("admin", "analyst")
def add_metric():

    data = request.get_json()

    department = data.get("department", "").strip()
    metric_name = data.get("metric_name", "").strip()
    metric_value = data.get("metric_value")
    recorded_on = data.get("recorded_on")

    # ---------------------------------------
    # Current User
    # ---------------------------------------

    user = current_user()

    # ---------------------------------------
    # Validation
    # ---------------------------------------

    if not department:
        return jsonify({
            "message": "Department is required"
        }), 400

    if not metric_name:
        return jsonify({
            "message": "Metric name is required"
        }), 400

    if metric_value is None:
        return jsonify({
            "message": "Metric value is required"
        }), 400

    if not recorded_on:
        return jsonify({
            "message": "Recorded date is required"
        }), 400

    try:
        metric_value = float(metric_value)
    except ValueError:
        return jsonify({
            "message": "Metric value must be numeric"
        }), 400

    # ---------------------------------------
    # Department ID
    # ---------------------------------------

    department_id = get_department_id(department)

    if not department_id:
        return jsonify({
            "message": "Invalid department"
        }), 404

    cur = db.cursor()

    # ---------------------------------------
    # Insert Metric
    # ---------------------------------------

    cur.execute(
        """
        INSERT INTO metrics
        (
            department_id,
            metric_name,
            metric_value,
            recorded_on,
            uploaded_by
        )
        VALUES
        (
            %s,
            %s,
            %s,
            %s,
            %s
        )
        """,
        (
            department_id,
            metric_name,
            metric_value,
            recorded_on,
            user["id"]
        )
    )

    db.commit()

    metric_id = cur.lastrowid

    cur.close()

    # ---------------------------------------
    # Activity Log
    # ---------------------------------------

    log_activity(
        user["id"],
        f'{user["name"]} added metric "{metric_name}"'
    )

    # ---------------------------------------
    # Response
    # ---------------------------------------

    return jsonify({

        "success": True,

        "message": "Metric added successfully",

        "metric": {

            "id": metric_id,

            "department": department,

            "metric_name": metric_name,

            "metric_value": metric_value,

            "recorded_on": recorded_on,

            "uploaded_by": user["name"]

        }

    }), 201

# =====================================================
# POST /api/metrics/upload
# Upload CSV
# =====================================================

@role_required("admin", "analyst")
def upload_metrics():

    user = current_user()

    # --------------------------------------
    # File Validation
    # --------------------------------------

    if "file" not in request.files:
        return jsonify({
            "message": "No file selected"
        }), 400

    file = request.files["file"]

    if file.filename == "":
        return jsonify({
            "message": "Please select a CSV file"
        }), 400

    if not allowed_file(file.filename):
        return jsonify({
            "message": "Only CSV files are allowed"
        }), 400

    filename = secure_filename(file.filename)

    filepath = os.path.join(
        app.config["UPLOAD_FOLDER"],
        filename
    )

    file.save(filepath)

    # --------------------------------------
    # Parse CSV
    # --------------------------------------

    rows = parse_csv(filepath)

    if len(rows) == 0:

        return jsonify({
            "message": "CSV contains no data"
        }), 400

    cur = db.cursor()

    inserted = 0
    skipped = 0

    # --------------------------------------
    # Insert Records
    # --------------------------------------

    for row in rows:

        department_id = get_department_id(
            row["department"]
        )

        if department_id is None:
            skipped += 1
            continue

        try:

            cur.execute(
                """
                INSERT INTO metrics
                (
                    department_id,
                    metric_name,
                    metric_value,
                    recorded_on,
                    uploaded_by
                )

                VALUES
                (
                    %s,
                    %s,
                    %s,
                    %s,
                    %s
                )
                """,
                (
                    department_id,
                    row["metric_name"],
                    row["metric_value"],
                    row["recorded_on"],
                    user["id"]
                )
            )

            inserted += 1

        except Exception:
            skipped += 1

    db.commit()

    cur.close()

    # --------------------------------------
    # Activity Log
    # --------------------------------------

    log_activity(

        user["id"],

        f'{user["name"]} uploaded {inserted} metric records'

    )

    # --------------------------------------
    # Delete Uploaded File (Optional)
    # --------------------------------------

    if os.path.exists(filepath):
        os.remove(filepath)

    # --------------------------------------
    # Response
    # --------------------------------------

    return jsonify({

        "success": True,

        "message":
        f"{inserted} records uploaded successfully.",

        "uploaded": inserted,

        "skipped": skipped

    }), 201

# =====================================================
# DELETE /api/metrics/<id>
# Delete Metric (Admin Only)
# =====================================================

@role_required("admin")
def delete_metric(metric_id):

    user = current_user()

    cur = db.cursor(dictionary=True)

    # --------------------------------------
    # Check Metric Exists
    # --------------------------------------

    cur.execute(
        """
        SELECT
            m.id,
            m.metric_name,
            d.name AS department
        FROM metrics m
        JOIN departments d
            ON m.department_id = d.id
        WHERE m.id=%s
        """,
        (metric_id,)
    )

    metric = cur.fetchone()

    if not metric:

        cur.close()

        return jsonify({

            "success": False,

            "message": "Metric not found"

        }), 404

    # --------------------------------------
    # Delete Metric
    # --------------------------------------

    cur.execute(

        """
        DELETE FROM metrics
        WHERE id=%s
        """,

        (metric_id,)

    )

    db.commit()

    cur.close()

    # --------------------------------------
    # Activity Log
    # --------------------------------------

    log_activity(

        user["id"],

        f'{user["name"]} deleted metric #{metric_id} ({metric["metric_name"]})'

    )

    # --------------------------------------
    # Response
    # --------------------------------------

    return jsonify({

        "success": True,

        "message": "Metric deleted successfully",

        "deleted_metric": {

            "id": metric_id,

            "department": metric["department"],

            "metric_name": metric["metric_name"]

        }

    }), 200

# =====================================================
# GET /api/activity
# Last 20 Activity Logs (Admin Only)
# =====================================================


@role_required("admin")
def get_activity():

    cur = db.cursor(dictionary=True)

    cur.execute("""
        SELECT

            activity_log.id,

            users.id AS user_id,

            users.name,

            users.role,

            users.avatar_url,

            activity_log.action,

            activity_log.created_at

        FROM activity_log

        JOIN users

            ON activity_log.user_id = users.id

        ORDER BY activity_log.created_at DESC

        LIMIT 20

    """)

    rows = cur.fetchall()

    cur.close()

    activity = []

    for row in rows:

        activity.append({

            "id": row["id"],

            "user_id": row["user_id"],

            "name": row["name"],

            "role": row["role"],

            "avatar_url": row["avatar_url"],

            "action": row["action"],

            "created_at": row["created_at"].strftime("%Y-%m-%d %H:%M:%S")

        })

    return jsonify({

        "success": True,

        "count": len(activity),

        "activity": activity

    }), 200

# =====================================================
# Socket.IO Events
# =====================================================

@socketio.on("connect")
def handle_connect():
    print("Client connected")


@socketio.on("disconnect")
def handle_disconnect():
    print("Client disconnected")


# =====================================================
# Run Application
# =====================================================

if __name__ == "__main__":
    socketio.run(
        app,
        host="0.0.0.0",
        port=5000,
        debug=True
    )