# 🎬 Cinema Reservation System

A cinema ticket reservation system built with **Django** and **Django REST Framework** with **JWT** authentication.

---

## 🚀 Features

- ✅ Movie Management (Full CRUD)
- ✅ Cinema Hall Management (Full CRUD)
- ✅ Showtime Management (Full CRUD)
- ✅ User Registration & Login with JWT
- ✅ Ticket Reservation by users
- ✅ View Available Seats for each showtime
- ✅ Cancel Reservation before payment
- ✅ Auto-generated API Documentation with Swagger
- ✅ JWT Authentication System
- ✅ Role-based Permissions (Admin / Regular User)

---

## 🛠️ Technologies

| Component | Technology |
|-----------|------------|
| Backend | Django 5.x |
| API | Django REST Framework |
| Authentication | JWT (Simple JWT) |
| Database | SQLite (default) / PostgreSQL |
| API Documentation | drf-spectacular (Swagger) |
| Image Handling | Pillow |

---

## 📁 Project Structure

```
CINEMAPROJECT/
├── CINEMA/                 # Project settings
│   ├── settings.py
│   ├── urls.py
│   └── wsgi.py
├── movies/                 # Main app
│   ├── models.py
│   ├── serializers.py
│   ├── api_views.py
│   └── urls.py
├── users/                  # Authentication app
│   ├── serializers.py
│   ├── api_views.py
│   └── urls.py
├── reservations/           # Reservation app
│   ├── models.py
│   ├── serializers.py
│   └── api_views.py
├── media/                  # Uploaded images
├── static/                 # Static files
├── manage.py
└── requirements.txt
```

---

## 🔧 Installation

### 1. Clone the repository
```bash
git clone https://github.com/yourusername/cinema-project.git
cd cinema-project
```

### 2. Create virtual environment
```bash
python -m venv venv
source venv/bin/activate  # On Windows: venv\Scripts\activate
```

### 3. Install dependencies
```bash
pip install -r requirements.txt
```

### 4. Configure environment variables
Create a `.env` file:
```env
SECRET_KEY=your-secret-key
DEBUG=True
DATABASE_URL=sqlite:///db.sqlite3
```

### 5. Run migrations
```bash
python manage.py makemigrations
python manage.py migrate
```

### 6. Create superuser
```bash
python manage.py createsuperuser
```

### 7. Run the server
```bash
python manage.py runserver
```

---
## 🧪 Testing with Postman

### 1. Register a new user
```http
POST http://127.0.0.1:8000/api/users/register/
{
    "username": "amir",
    "email": "amir@example.com",
    "password": "123456",
    "confirm_password": "123456"
}
```

### 2. Login to get JWT tokens
```http
POST http://127.0.0.1:8000/api/users/login/
{
    "username": "amir",
    "password": "123456"
}
```

**Response:**
```json
{
    "access": "eyJhbGciOiJIUzI1NiIs...",
    "refresh": "eyJhbGciOiJIUzI1NiIs..."
}
```

### 3. Access protected endpoints
```http
GET http://127.0.0.1:8000/api/movies/movies/
Authorization: Bearer eyJhbGciOiJIUzI1NiIs...
```

---

## 🗄️ Database Models

### CinemaHall
- `name`: Hall name
- `rows`: Number of rows
- `columns`: Seats per row

### Movie
- `title`: Movie title
- `description`: Movie description
- `duration`: Duration in minutes
- `poster`: Movie poster image
- `release`: Release date

### ShowTime
- `movie`: ForeignKey to Movie
- `hall`: ForeignKey to CinemaHall
- `start_time`: Showtime
- `price`: Ticket price

### Reservation
- `user`: ForeignKey to User
- `showtime`: ForeignKey to ShowTime
- `seat_number`: Seat identifier (e.g., A12)
- `status`: pending / paid / cancelled / expired
- `created_at`: Reservation timestamp
- `expires_at`: Expiration time (15 minutes)

---

## 🔐 Permissions

| User Type | Permissions |
|-----------|-------------|
| **Anonymous** | Can view movies, showtimes, and halls |
| **Authenticated** | Can create reservations, view own bookings |
| **Admin** | Full CRUD access to all models |

---

## 📦 Requirements

```txt
Django>=5.0
djangorestframework>=3.14
djangorestframework-simplejwt>=5.3
drf-spectacular>=0.27
Pillow>=10.0
python-dotenv>=1.0
```

---

## 🤝 Contributing

1. Fork the repository
2. Create your feature branch (`git checkout -b feature/AmazingFeature`)
3. Commit your changes (`git commit -m 'Add some AmazingFeature'`)
4. Push to the branch (`git push origin feature/AmazingFeature`)
5. Open a Pull Request

---


## 👨‍💻 Author

**Your Name**
- GitHub: [@iamirrd](https://github.com/iamirrd)
- Email: amirkakavand82@gmail.com

---

## 🙏 Acknowledgments

- Django Framework
- Django REST Framework
- Simple JWT
- drf-spectacular

---
## 📚 API Documentation

After running the server, access the interactive API documentation:

| **Documentation** | **URL** |
|-------------------|---------|
| **Swagger UI** (Interactive) | `http://127.0.0.1:8000/schema/swagger-ui/` |
| **ReDoc** (Readable) | `http://127.0.0.1:8000/schema/redoc/` |
| **OpenAPI Schema** (JSON) | `http://127.0.0.1:8000/schema/` |


## ⭐ Show Your Support

If you found this project helpful, please give it a ⭐ on GitHub!

---

**Happy Coding! 🚀**