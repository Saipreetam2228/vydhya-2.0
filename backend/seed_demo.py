"""
Fills the database with demo data (fictional people, Visakhapatnam localities).
Run once from the backend folder:   python seed_demo.py
Safe to re-run: it does nothing if doctors already exist.
"""
from datetime import date, time, datetime, timedelta
from app.core.database import SessionLocal, engine, Base
from app.models.admin import AdminUser
from app.models.doctor import Doctor
from app.models.patient import Patient
from app.models.appointment import Appointment

Base.metadata.create_all(bind=engine)
db = SessionLocal()

if db.query(Doctor).count() > 0:
    print("Doctors already exist - nothing added.")
    db.close()
    raise SystemExit

# (first, last, specialty, experience, status)
DOCTORS = [
    ("Ravi", "Teja", "Cardiology", 22, "Active"),
    ("Sunitha", "Varma", "Obstetrics & Gynaecology", 16, "Active"),
    ("Krishna", "Murthy", "Neurology", 20, "Active"),
    ("Anil", "Kumar", "Orthopedics", 18, "Active"),
    ("Lakshmi", "Prasanna", "Pediatrics", 14, "Active"),
    ("Srinivas", "Rao", "General Surgery", 24, "On Leave"),
    ("Madhavi", "Latha", "Nephrology", 12, "Active"),
    ("Venkat", "Ramana", "Gastroenterology", 19, "Active"),
    ("Swathi", "Reddy", "Dermatology", 9, "Active"),
    ("Harsha", "Vardhan", "Oncology", 26, "Active"),
    ("Padma", "Kumari", "Dental", 11, "Inactive"),
    ("Naresh", "Babu", "General Medicine", 15, "Active"),
]
docs = []
for i, (f, l, sp, exp, st) in enumerate(DOCTORS, start=1):
    d = Doctor(doctor_id=f"DOC-{i:05d}", first_name=f, last_name=l, specialty=sp,
               experience_years=exp, contact=f"90000000{i:02d}",
               email=f"{f.lower()}.{l.lower()}@vydhya-hospital.example", status=st)
    db.add(d); docs.append(d)
db.flush()

# (first, last, gender, dob, area, doctor index, status, days_ago_registered)
PATIENTS = [
    ("Lakshman", "Rao", "Male", date(1966, 3, 14), "Dwaraka Nagar", 0, "Active", 0),
    ("Padmavathi", "Raju", "Female", date(1980, 7, 22), "MVP Colony", 1, "Active", 0),
    ("Venkata", "Mantha", "Male", date(1952, 11, 5), "Seethammadhara", 2, "Under Observation", 0),
    ("Sai", "Srinivas", "Male", date(1989, 4, 18), "Steel Plant", 3, "Active", 1),
    ("Radha", "Devi", "Female", date(1963, 9, 30), "Waltair Uplands", 0, "Discharged", 1),
    ("Ajay", "Varma", "Male", date(1996, 1, 12), "Gajuwaka", 5, "Active", 1),
    ("Bhavani", "Lakshmi", "Female", date(1985, 6, 25), "Pendurthi", 1, "Under Observation", 1),
    ("Narasimha", "Prasad", "Male", date(1970, 12, 8), "Rushikonda", 2, "Active", 2),
    ("Suneetha", "Kumari", "Female", date(1977, 3, 15), "Madhurawada", 6, "Active", 2),
    ("Rajesh", "Babu", "Male", date(1982, 8, 20), "Kommadi", 3, "Discharged", 3),
    ("Leela", "Prasanna", "Female", date(2016, 10, 2), "Arilova", 4, "Active", 3),
    ("Murali", "Dharan", "Male", date(1958, 5, 17), "Bheemunipatnam", 2, "Under Observation", 3),
    ("Anjali", "Devi", "Female", date(1991, 2, 9), "Akkayyapalem", 8, "Active", 3),
    ("Kiran", "Kumar", "Male", date(1975, 10, 27), "Maddilapalem", 7, "Active", 4),
    ("Sravani", "Reddy", "Female", date(1999, 12, 3), "Siripuram", 8, "Active", 4),
    ("Gopal", "Krishna", "Male", date(1948, 1, 19), "Old Town", 9, "Under Observation", 5),
    ("Manasa", "Chowdary", "Female", date(2010, 6, 6), "Murali Nagar", 4, "Active", 5),
    ("Prakash", "Rao", "Male", date(1968, 9, 14), "Gopalapatnam", 11, "Active", 5),
    ("Divya", "Sri", "Female", date(1994, 4, 21), "NAD Junction", 1, "Active", 6),
    ("Chandra", "Sekhar", "Male", date(1955, 8, 11), "Anakapalle", 0, "Active", 6),
]
today = date.today()
pats = []
for i, (f, l, g, dob, area, di, st, ago) in enumerate(PATIENTS, start=1):
    age = today.year - dob.year - ((today.month, today.day) < (dob.month, dob.day))
    p = Patient(patient_id=f"PAT-{i:05d}", first_name=f, last_name=l, age=age, gender=g, dob=dob,
                contact=f"91000000{i:02d}", email=None, address=f"{area}, Visakhapatnam",
                doctor_id=docs[di].id, department=docs[di].specialty, status=st,
                created_at=datetime.combine(today - timedelta(days=ago), time(9 + i % 8, 15)))
    db.add(p); pats.append(p)
db.flush()

# (patient index, doctor index, days from today, hour, minute, reason, status)
APPTS = [
    (0, 0, -4, 10, 0, "Chest pain follow-up", "Completed"),
    (1, 1, -3, 11, 30, "Routine antenatal checkup", "Completed"),
    (2, 2, -2, 9, 30, "Memory and dizziness review", "Completed"),
    (3, 3, -1, 15, 0, "Knee pain assessment", "Cancelled"),
    (4, 0, 0, 10, 30, "Post-discharge review", "Scheduled"),
    (5, 5, 0, 14, 0, "Surgical consultation", "Scheduled"),
    (6, 1, 1, 11, 0, "Ultrasound review", "Scheduled"),
    (7, 2, 1, 16, 30, "Migraine consultation", "Scheduled"),
    (10, 4, 2, 9, 0, "Child vaccination", "Scheduled"),
    (12, 8, 2, 12, 0, "Skin allergy treatment", "Scheduled"),
    (13, 7, 3, 10, 0, "Acidity and gastric pain", "Scheduled"),
    (15, 9, 4, 15, 30, "Oncology follow-up", "Scheduled"),
    (16, 4, 5, 11, 30, "Fever and cough", "Scheduled"),
    (19, 0, 6, 9, 30, "ECG and blood pressure check", "Scheduled"),
]
for i, (pi, di, dd, h, m, reason, st) in enumerate(APPTS, start=1):
    db.add(Appointment(appointment_id=f"APT-{i:05d}", patient_id=pats[pi].id, doctor_id=docs[di].id,
                       appointment_date=today + timedelta(days=dd), appointment_time=time(h, m),
                       reason=reason, status=st))
db.commit()
print(f"Added {len(DOCTORS)} doctors, {len(PATIENTS)} patients, {len(APPTS)} appointments.")
db.close()