# CouponHub – Coupon Sharing Platform

## Overview

CouponHub is a Full Stack Coupon Sharing Platform that allows users to upload, browse, claim, and manage discount coupons. The platform provides separate dashboards for users and administrators, making coupon management simple and efficient.

## Features

### User Features

* User Registration and Login
* Profile Management
* Upload Coupons
* Browse Available Coupons
* Search Coupons
* Filter Coupons by Category
* Claim Coupons
* View Claim History
* Track Savings and Earnings

### Admin Features

* View All Coupons
* Edit Coupons
* Delete Coupons
* Track Total Coupons
* Track Claimed Coupons
* Track Available Coupons
* Monitor Admin Commission

## Tech Stack

### Frontend

* HTML5
* CSS3
* JavaScript

### Backend

* Python
* Flask

### Database

* SQLite

## Project Structure

CouponHub/

├── backend/

│ ├── app.py

│ └── couponhub.db

├── frontend/

│ ├── index.html

│ ├── login.html

│ ├── register.html

│ ├── dashboard.html

│ ├── coupon.html

│ ├── upload.html

│ ├── profile.html

│ ├── admin.html

│ ├── earnings.html

│ ├── coupon.css

│ └── coupon.js

## Installation

1. Clone the repository

```bash
git clone <repository-link>
```

2. Navigate to backend folder

```bash
cd backend
```

3. Install dependencies

```bash
pip install flask flask-cors
```

4. Run the server

```bash
python app.py
```

5. Open frontend files in browser

## API Endpoints

### User APIs

* POST /register
* POST /login

### Coupon APIs

* GET /coupons
* POST /upload_coupon
* PUT /claim_coupon/<id>
* PUT /update_coupon/<id>
* DELETE /delete_coupon/<id>

## Key Functionalities

* User Authentication
* Coupon Upload & Management
* Coupon Claim System
* Admin Dashboard
* Profile Update
* Password Change
* Earnings Calculation
* Search & Category Filter
* Expiry Status Management

## Future Enhancements

* JWT Authentication
* Email Verification
* Coupon Image Upload
* Payment Integration
* Analytics Dashboard
* Dark/Light Theme Toggle

## Author

Anshika Tripathi

B.Tech CSE (Artificial Intelligence)

Pranveer Singh Institute of Technology (PSIT), Kanpur

