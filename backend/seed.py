import random
from datetime import date, timedelta

import mysql.connector
from flask_bcrypt import Bcrypt

bcrypt = Bcrypt()

db = mysql.connector.connect(
    host="localhost",
    user="root",
    password="Sasi@418",     
    database="edabip_mini"
)

cursor = db.cursor()

# ---------------------------------------------------
# USERS
# ---------------------------------------------------

password = bcrypt.generate_password_hash("123456").decode()

users = [

    ("Admin User",
     "admin@test.com",
     password,
     "admin"),

    ("Analyst User",
     "analyst@test.com",
     password,
     "analyst"),

    ("Viewer User",
     "viewer@test.com",
     password,
     "viewer")

]

cursor.execute("DELETE FROM activity_log")
cursor.execute("DELETE FROM metrics")
cursor.execute("DELETE FROM users")

db.commit()

cursor.executemany("""
INSERT INTO users(name,email,password,role)
VALUES(%s,%s,%s,%s)
""", users)

db.commit()

print("Users inserted.")

# ---------------------------------------------------
# DEPARTMENTS
# ---------------------------------------------------

cursor.execute("DELETE FROM departments")

departments = [

("Sales",),

("Marketing",),

("HR",),

("Finance",),

("Operations",)

]

cursor.executemany(
"INSERT INTO departments(name) VALUES(%s)",
departments
)

db.commit()

print("Departments inserted.")

# ---------------------------------------------------
# GET IDS
# ---------------------------------------------------

cursor.execute("SELECT id FROM departments")
department_ids = [x[0] for x in cursor.fetchall()]

cursor.execute("SELECT id FROM users")
user_ids = [x[0] for x in cursor.fetchall()]

# ---------------------------------------------------
# METRIC NAMES
# ---------------------------------------------------

metric_names = [

"Revenue",

"Expenses",

"Profit",

"Customer Count",

"Orders",

"Website Visits",

"Employee Satisfaction",

"Marketing Spend",

"Conversion Rate",

"Operating Cost"

]

# ---------------------------------------------------
# RANDOM DATE
# ---------------------------------------------------

today = date.today()

metrics = []

for _ in range(220):

    dept = random.choice(department_ids)

    metric = random.choice(metric_names)

    value = round(random.uniform(1000,90000),2)

    days = random.randint(0,365)

    recorded = today - timedelta(days=days)

    uploader = random.choice(user_ids)

    metrics.append(

        (
            dept,
            metric,
            value,
            recorded,
            uploader
        )

    )

cursor.executemany("""

INSERT INTO metrics(

department_id,

metric_name,

metric_value,

recorded_on,

uploaded_by

)

VALUES(%s,%s,%s,%s,%s)

""", metrics)

db.commit()

print("220 metrics inserted.")

# ---------------------------------------------------
# ACTIVITY LOGS
# ---------------------------------------------------

activities=[]

actions=[

"uploaded CSV",

"added metric",

"updated dashboard",

"deleted metric",

"logged in"

]

for _ in range(40):

    activities.append(

        (

            random.choice(user_ids),

            random.choice(actions)

        )

    )

cursor.executemany("""

INSERT INTO activity_log(user_id,action)

VALUES(%s,%s)

""",activities)

db.commit()

print("Activity log inserted.")

print()

print("Database Ready!")

print()

print("Users")

print("------------------------")

print("admin@test.com / 123456")

print("analyst@test.com / 123456")

print("viewer@test.com / 123456")

cursor.close()

db.close()