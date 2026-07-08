async function register() {
    let name = document.getElementById("name").value.trim();
    let email = document.getElementById("email").value.trim();
    let password = document.getElementById("password").value.trim();

    if (name === "" || email === "" || password === "") {
        alert("Please fill all fields");
        return;
    }

    try {
        let response = await fetch("http://127.0.0.1:5000/register", {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({
                name: name,
                email: email,
                password: password
            })
        });

        let data = await response.json();

        alert(data.message);

        if (response.ok) {
            window.location.href = "login.html";
        }

    } catch (error) {
        alert("Server connection error. Please check backend is running.");
        console.log(error);
    }
}

async function login() {
    let email = document.getElementById("email").value.trim();
    let password = document.getElementById("password").value.trim();

    if (email === "" || password === "") {
        alert("Please fill all fields");
        return;
    }

    try {
        let response = await fetch("http://127.0.0.1:5000/login", {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({
                email: email,
                password: password
            })
        });

        let data = await response.json();

        if (response.ok) {
            localStorage.setItem("userName", data.user.name);
            localStorage.setItem("userEmail", data.user.email);

            alert(data.message);
            window.location.href = "dashboard.html";
        } else {
            alert(data.message);
        }

    } catch (error) {
        alert("Server connection error. Please check backend is running.");
        console.log(error);
    }
}

function logout() {
    localStorage.removeItem("userName");
    localStorage.removeItem("userEmail");

    alert("Logged out successfully");

    window.location.href = "index.html";
}

function loadUser() {
    let user = localStorage.getItem("userName");
    let welcome = document.getElementById("welcomeUser");

    if (welcome && user) {
        welcome.innerHTML = "Welcome " + user + " 👋";
    }
}
async function uploadCoupon() {

    let brand = document.getElementById("brand").value.trim();
    let title = document.getElementById("title").value.trim();
    let code = document.getElementById("code").value.trim();
    let value = document.getElementById("value").value.trim();
    let category = document.getElementById("category").value.trim();
    let expiryDate = document.getElementById("expiryDate").value;
    let image = document.getElementById("image").value.trim();

    if (
        brand === "" ||
        title === "" ||
        code === "" ||
        value === "" ||
        category === "" ||
        expiryDate === ""
    ) {
        alert("Please fill all coupon details");
        return;
    }

    try {

        let response = await fetch(
            "http://127.0.0.1:5000/coupons",
            {
                method: "POST",

                headers: {
                    "Content-Type": "application/json"
                },

                body: JSON.stringify({
                    brand: brand,
                    title: title,
                    code: code,
                    value: Number(value),
                    category: category,
                    expiryDate: expiryDate,
                    image: image
                })
            }
        );

        let data = await response.json();

        alert(data.message);

        if (response.ok) {
            window.location.href = "coupon.html";
        }

    } catch (error) {
        alert("Server connection error");
        console.log(error);
    }
}

function checkExpiry(coupon) {
    if (!coupon.expiryDate) {
        return coupon.status;
    }

    let today = new Date().toISOString().split("T")[0];

    if (coupon.expiryDate < today && coupon.status !== "Claimed") {
        return "Expired";
    }

    return coupon.status;
}

function getExpiryAlert(expiryDate) {
    if (!expiryDate) return "";

    let today = new Date();
    let expiry = new Date(expiryDate);

    let daysLeft = Math.ceil(
        (expiry - today) / (1000 * 60 * 60 * 24)
    );

    if (daysLeft < 0) {
        return "⚠ Coupon Expired";
    }

    if (daysLeft <= 3) {
        return `⚠ Hurry! Expires in ${daysLeft} day(s)`;
    }

    return "";
}

async function loadCoupons() {
    let couponList = document.getElementById("couponList");

    if (!couponList) return;

    try {
        let response = await fetch("http://127.0.0.1:5000/coupons");
        let coupons = await response.json();

        couponList.innerHTML = "";

        if (coupons.length === 0) {
            couponList.innerHTML =
                "<p>No coupons available. Please upload a coupon first.</p>";
            return;
        }

        coupons.forEach(function (coupon) {
            let status = checkExpiry(coupon);
            let expiryAlert = getExpiryAlert(coupon.expiryDate);

            let statusColor =
                status === "Claimed"
                    ? "#00ff99"
                    : status === "Expired"
                    ? "#ff4d4d"
                    : "#ffffff";

            let buttonHtml = "";

            if (status === "Expired") {
                buttonHtml = `
                    <button class="btn" disabled>
                        Expired
                    </button>
                `;
            } else if (status === "Claimed") {
                buttonHtml = `
                    <button class="btn" disabled>
                        Claimed
                    </button>
                `;
            } else {
                buttonHtml = `
                    <button class="btn" onclick="claimCoupon(${coupon.id})">
                        Claim Coupon
                    </button>
                `;
            }

            couponList.innerHTML += `
                <div class="coupon-card">
                ${coupon.image ? `
    <img src="${coupon.image}" 
         alt="${coupon.brand}" 
         class="coupon-img">
` : ""}
                    <p class="brand">${coupon.brand}</p>

                    <h2 class="discount">${coupon.title}</h2>

                    <p>Value: ₹${coupon.value}</p>

                    <p>Category: ${coupon.category || "General"}</p>

                    <p>Expiry Date: ${coupon.expiryDate || "Not Added"}</p>

                    ${
                        expiryAlert
                            ? `<p style="color:#ffcc00; font-weight:bold;">
                                   ${expiryAlert}
                               </p>`
                            : ""
                    }

                    <div class="code">${coupon.code}</div>

                    <p>
                        Status:
                        <span style="color:${statusColor}">
                            ${status}
                        </span>
                    </p>

                    ${buttonHtml}
                    <button class="btn" onclick="payForCoupon(${coupon.value})">
    Pay ₹${coupon.value}
</button>
                </div>
            `;
        });

        setTimeout(() => {
            applyFilters();
        }, 100);

    } catch (error) {
        alert("Server connection error");
        console.log(error);
    }
}
async function claimCoupon(id) {
    try {
        let response = await fetch(
            `http://127.0.0.1:5000/coupons/${id}/claim`,
            {
                method: "PUT"
            }
        );

        let data = await response.json();

        alert(data.message);

        location.reload();   // Add this line

    } catch (error) {
        console.log(error);
        alert("Server connection error");
    }
}
async function updateDashboard() {
    let cards = document.querySelectorAll(".dashboard-card h3");

    if (cards.length < 4) return;

    try {
        let response = await fetch("http://127.0.0.1:5000/coupons");
        let coupons = await response.json();

        let totalCoupons = coupons.length;

        let claimedCoupons = coupons.filter(
            coupon => coupon.status === "Claimed"
        );

        let claimedCount = claimedCoupons.length;

        let totalSaved = claimedCoupons.reduce((sum, coupon) => {
            return sum + Number(coupon.value || 0);
        }, 0);

        let earnings = totalSaved * 0.90;

        cards[0].innerHTML = totalCoupons;
        cards[1].innerHTML = claimedCount;
        cards[2].innerHTML = "₹" + totalSaved;
        cards[3].innerHTML = "₹" + earnings;

    } catch (error) {
        console.log(error);
    }
}
async function loadAdminPanel() {
    let adminTotal = document.getElementById("adminTotal");
    let adminClaimed = document.getElementById("adminClaimed");
    let adminAvailable = document.getElementById("adminAvailable");
    let adminExpired = document.getElementById("adminExpired");
    let adminCommission = document.getElementById("adminCommission");
    let adminCouponList = document.getElementById("adminCouponList");

    if (!adminTotal || !adminCouponList) return;

    let response = await fetch("http://127.0.0.1:5000/coupons");
    let coupons = await response.json();

    let total = coupons.length;
    let claimed = coupons.filter(coupon => coupon.status === "Claimed").length;
    let available = coupons.filter(coupon => coupon.status === "Available").length;
    let expired = coupons.filter(coupon => coupon.status === "Expired").length;

    let commission = coupons
        .filter(coupon => coupon.status === "Claimed")
        .reduce((sum, coupon) => {
            return sum + Number(coupon.value || 0) * 0.10;
        }, 0);

    adminTotal.innerHTML = total;
    adminClaimed.innerHTML = claimed;
    adminAvailable.innerHTML = available;

    if (adminExpired) {
        adminExpired.innerHTML = expired;
    }

    adminCommission.innerHTML = "₹" + commission.toFixed(2);

    adminCouponList.innerHTML = "";

    coupons.forEach(function (coupon) {
        adminCouponList.innerHTML += `
            <div class="coupon-card">
                <p class="brand">${coupon.brand}</p>

                <h2 class="discount">${coupon.title}</h2>

                <p>Coupon Value: ₹${coupon.value}</p>

                <p>Category: ${coupon.category || "General"}</p>

                <p>Expiry Date: ${coupon.expiryDate || "Not Added"}</p>

                <p>
                    User Gets:
                    <span style="color:#00ff99">
                        ₹${(Number(coupon.value || 0) * 0.90).toFixed(2)}
                    </span>
                </p>

                <p>
                    Admin Commission:
                    <span style="color:#ff4ecd">
                        ₹${(Number(coupon.value || 0) * 0.10).toFixed(2)}
                    </span>
                </p>

                <div class="code">${coupon.code}</div>

                <p>Status: ${checkExpiry(coupon)}</p>

                <button class="btn" onclick="editCoupon(${coupon.id})">
                    Edit
                </button>

                <button class="btn" onclick="deleteCoupon(${coupon.id})">
                    Delete
                </button>
            </div>
        `;
    });
}
async function deleteCoupon(id) {
    if (!confirm("Delete this coupon?")) return;

    await fetch(`http://127.0.0.1:5000/coupons/${id}`, {
        method: "DELETE"
    });

    alert("Coupon deleted successfully");
    loadAdminPanel();
    loadCoupons();
    updateDashboard();
}
async function editCoupon(id) {
    alert("Edit Coupon ID: " + id);
}
async function editCoupon(id) {
    let newBrand = prompt("Enter new brand:");
    let newTitle = prompt("Enter new offer title:");
    let newCode = prompt("Enter new coupon code:");
    let newValue = prompt("Enter new value:");
    let newCategory = prompt("Enter new category:");
    let newExpiryDate = prompt("Enter expiry date YYYY-MM-DD:");

    if (!newBrand || !newTitle || !newCode || !newValue || !newCategory || !newExpiryDate) {
        alert("All fields are required");
        return;
    }

    try {
        let response = await fetch(`http://127.0.0.1:5000/coupons/${id}`, {
            method: "PUT",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({
                brand: newBrand,
                title: newTitle,
                code: newCode,
                value: Number(newValue),
                category: newCategory,
                expiryDate: newExpiryDate
            })
        });

        let data = await response.json();

        alert(data.message);

        loadAdminPanel();
        loadCoupons();

    } catch (error) {
        console.log(error);
        alert("Server connection error");
    }
}
function applyFilters() {

    let searchText = document
        .getElementById("searchInput")
        .value
        .toLowerCase();

    let selectedCategory = document
        .getElementById("categoryFilter")
        .value;

    let cards = document.querySelectorAll(".coupon-card");

    cards.forEach(card => {

        let brand =
            card.querySelector(".brand")
                ?.innerText
                .toLowerCase() || "";

        let code =
            card.querySelector(".code")
                ?.innerText
                .toLowerCase() || "";

        let discount =
            card.querySelector(".discount")
                ?.innerText
                .toLowerCase() || "";

        let categoryText =
            card.innerText.toLowerCase();

        let matchSearch =
            brand.includes(searchText) ||
            code.includes(searchText) ||
            discount.includes(searchText);

        let matchCategory =
            selectedCategory === "All" ||
            categoryText.includes(
                selectedCategory.toLowerCase()
            );

        if (matchSearch && matchCategory) {
            card.style.display = "block";
        } else {
            card.style.display = "none";
        }

    });
}

async function loadClaimHistory() {
    let history = document.getElementById("claimHistory");

    if (!history) return;

    try {
        let response = await fetch("http://127.0.0.1:5000/coupons");
        let coupons = await response.json();

        let claimedCoupons = coupons.filter(
            coupon => coupon.status === "Claimed"
        );

        history.innerHTML = "";

        if (claimedCoupons.length === 0) {
            history.innerHTML = "<p>No claimed coupons yet.</p>";
            return;
        }

        claimedCoupons.forEach(function (coupon) {
            history.innerHTML += `
                <div class="coupon-card">
                    <p class="brand">${coupon.brand}</p>
                    <h2 class="discount">${coupon.title}</h2>
                    <p>Category: ${coupon.category}</p>
                    <p>Expiry Date: ${coupon.expiryDate}</p>
                    <div class="code">${coupon.code}</div>
                    <p>Status: Claimed ✅</p>
                </div>
            `;
        });

    } catch (error) {
        console.log(error);
    }
}



function updateProfile() {
    let newName = document.getElementById("newName").value.trim();
    let newEmail = document.getElementById("newEmail").value.trim();

    if (newName === "" || newEmail === "") {
        alert("Please fill all profile fields");
        return;
    }

    localStorage.setItem("userName", newName);
    localStorage.setItem("userEmail", newEmail);

    alert("Profile updated successfully");
    location.reload();
}

function changePassword() {
    let oldPassword = document.getElementById("oldPassword").value.trim();
    let newPassword = document.getElementById("newPassword").value.trim();

    let savedPassword = localStorage.getItem("userPassword");

    if (oldPassword === "" || newPassword === "") {
        alert("Please fill all password fields");
        return;
    }

    if (oldPassword !== savedPassword) {
        alert("Old password is incorrect");
        return;
    }

    localStorage.setItem("userPassword", newPassword);

    alert("Password changed successfully");
    location.reload();
}


async function loadEarnings() {

    let totalEarned = document.getElementById("totalEarned");
    let claimedCount = document.getElementById("claimedCount");
    let earningHistory = document.getElementById("earningHistory");

    if (!totalEarned) return;

    let response = await fetch("http://127.0.0.1:5000/coupons");
    let coupons = await response.json();

    let claimedCoupons =
        coupons.filter(c => c.status === "Claimed");

    let earnings =
        claimedCoupons.reduce((sum, coupon) => {
            return sum + (Number(coupon.value) * 0.90);
        }, 0);

    totalEarned.innerHTML =
        "₹" + earnings.toFixed(2);

    claimedCount.innerHTML =
        claimedCoupons.length;

    earningHistory.innerHTML = "";

    claimedCoupons.forEach(coupon => {

        earningHistory.innerHTML += `
            <div class="coupon-card">
                <p class="brand">${coupon.brand}</p>

                <h2 class="discount">
                    ₹${(coupon.value * 0.90).toFixed(2)}
                </h2>

                <p>Coupon Code: ${coupon.code}</p>

                <p>Status: Claimed</p>
            </div>
        `;
    });
}
function loadProfile() {
    let name = localStorage.getItem("userName");
    let email = localStorage.getItem("userEmail");

    let profileName = document.getElementById("profileName");
    let profileEmail = document.getElementById("profileEmail");

    if (profileName) {
        profileName.innerHTML = name || "Not Available";
    }

    if (profileEmail) {
        profileEmail.innerHTML = email || "Not Available";
    }
}
window.onload = function () {
    checkLogin();
    loadUser();
    loadCoupons();
    updateDashboard();
    loadAdminPanel();
    loadClaimHistory();
    loadProfile();
    loadEarnings();
    loadRecentCoupons();
    aiRecommendCoupon();
    loadHomeCoupons();
    loadNotifications();

    setTimeout(() => {
        applyFilters();
    }, 500);
};
async function loadAdminCoupons() {

    let response = await fetch(
        "http://127.0.0.1:5000/coupons"
    );

    let coupons = await response.json();

    let list = document.getElementById("adminCoupons");

    if (!list) return;

    list.innerHTML = "";

    coupons.forEach(coupon => {

        list.innerHTML += `
        <div class="coupon-card">

            <h3>${coupon.brand}</h3>

            <p>${coupon.code}</p>

            <p>Status: ${coupon.status}</p>

            <button onclick="deleteCoupon(${coupon.id})">
                Delete
            </button>

        </div>
        `;
    });
}
async function loadDashboard() {

    let response = await fetch(
        "http://127.0.0.1:5000/dashboard"
    );

    let data = await response.json();

    let totalCoupons =
        document.getElementById("totalCoupons");

    let claimedCoupons =
        document.getElementById("claimedCoupons");

    let totalSaved =
        document.getElementById("totalSaved");

    let earnings =
        document.getElementById("earnings");

    if(totalCoupons)
        totalCoupons.innerText =
            data.totalCoupons;

    if(claimedCoupons)
        claimedCoupons.innerText =
            data.claimedCoupons;

    if(totalSaved)
        totalSaved.innerText =
            "₹" + data.totalSaved;

    if(earnings)
        earnings.innerText =
            "₹" + data.earnings;
}
function updateProfile() {

    let newName =
        document.getElementById("newName").value;

    let newEmail =
        document.getElementById("newEmail").value;

    if(newName){
        localStorage.setItem("userName", newName);
    }

    if(newEmail){
        localStorage.setItem("userEmail", newEmail);
    }

    loadProfile();

    alert("Profile Updated Successfully");

}
function changePassword() {

    let oldPassword =
        document.getElementById("oldPassword").value;

    let newPassword =
        document.getElementById("newPassword").value;

    let currentPassword =
        localStorage.getItem("userPassword");

    if(oldPassword !== currentPassword){
        alert("Old Password Incorrect");
        return;
    }

    localStorage.setItem(
        "userPassword",
        newPassword
    );

    alert("Password Changed Successfully");
}

async function loadRecentCoupons() {
    let recentCoupons = document.getElementById("recentCoupons");

    if (!recentCoupons) return;

    try {
        let response = await fetch("http://127.0.0.1:5000/coupons");
        let coupons = await response.json();

        recentCoupons.innerHTML = "";

        if (coupons.length === 0) {
            recentCoupons.innerHTML = "<p>No recent coupons available.</p>";
            return;
        }

        let latestCoupons = coupons.slice(-3).reverse();

        latestCoupons.forEach(function (coupon) {
            recentCoupons.innerHTML += `
                <div class="coupon-card">
                    <p class="brand">${coupon.brand}</p>
                    <h2 class="discount">${coupon.title}</h2>
                    <p>Value: ₹${coupon.value}</p>
                    <p>Category: ${coupon.category}</p>
                    <p>Expiry Date: ${coupon.expiryDate}</p>
                    <p>Status: ${coupon.status}</p>
                    <div class="code">${coupon.code}</div>
                </div>
            `;
        });

    } catch (error) {
        console.log(error);
    }
}
function togglePassword(id) {

    let input = document.getElementById(id);

    if (!input) return;

    if (input.type === "password") {
        input.type = "text";
    } else {
        input.type = "password";
    }
}
function checkLogin() {
    let userEmail = localStorage.getItem("userEmail");

    let protectedPages = [
        "dashboard.html",
        "coupon.html",
        "upload.html",
        "profile.html",
        "admin.html",
        "earnings.html"
    ];

    let currentPage = window.location.pathname.split("/").pop();

    if (protectedPages.includes(currentPage) && !userEmail) {
        alert("Please login first");
        window.location.href = "login.html";
    }
}
function loadUser() {

    let userName = localStorage.getItem("userName");

    let welcomeUser = document.getElementById("welcomeUser");

    if (welcomeUser && userName) {
        welcomeUser.innerHTML =
            "Welcome " + userName + " 👋";
    }
}
async function aiRecommendCoupon() {
    let suggestionBox = document.getElementById("aiSuggestion");

    if (!suggestionBox) return;

    try {
        let response = await fetch("http://127.0.0.1:5000/coupons");
        let coupons = await response.json();

        let today = new Date().toISOString().split("T")[0];

        let availableCoupons = coupons.filter(coupon =>
            coupon.status === "Available" &&
            (!coupon.expiryDate || coupon.expiryDate >= today)
        );

        if (availableCoupons.length === 0) {
            suggestionBox.innerHTML = `
                <h3>🤖 AI Recommendation</h3>
                <p>No available coupons right now.</p>
            `;
            return;
        }

        let bestCoupon = availableCoupons.reduce((best, coupon) => {
            return Number(coupon.value || 0) > Number(best.value || 0)
                ? coupon
                : best;
        });

        suggestionBox.innerHTML = `
            <h3>🤖 AI Recommended Coupon</h3>
            <p class="brand">${bestCoupon.brand}</p>
            <h2 class="discount">${bestCoupon.title}</h2>
            <p>Best Saving: ₹${bestCoupon.value}</p>
            <p>Category: ${bestCoupon.category}</p>
            <div class="code">${bestCoupon.code}</div>
        `;
    } catch (error) {
        console.log(error);
    }
}

async function loadHomeCoupons() {
    let couponList = document.getElementById("homeCouponList");

    if (!couponList) return;

    let response = await fetch("http://127.0.0.1:5000/coupons");
    let coupons = await response.json();

    couponList.innerHTML = "";

    let availableCoupons = coupons.filter(coupon => coupon.status === "Available");

    if (availableCoupons.length === 0) {
        couponList.innerHTML = "<p>No available coupons found.</p>";
        return;
    }

    availableCoupons.forEach(coupon => {
        couponList.innerHTML += `
            <div class="coupon-card">
                <img
                    src="${coupon.image || 'https://via.placeholder.com/300x180'}"
                    class="coupon-img"
                    onclick="notifyAdmin(${coupon.id}, '${coupon.brand}')"
                >

                <p class="brand">${coupon.brand}</p>
                <h2 class="discount">${coupon.title}</h2>
                <p>Value: ₹${coupon.value}</p>
                <p>Category: ${coupon.category}</p>
                <div class="code">${coupon.code}</div>
            </div>
        `;
    });
}

async function notifyAdmin(couponId, brand) {

    await fetch(
        "http://127.0.0.1:5000/notify-view",
        {
            method: "POST",

            headers: {
                "Content-Type":
                "application/json"
            },

            body: JSON.stringify({
                coupon_id: couponId,
                brand: brand
            })
        }
    );

    alert(
        "Coupon Opened Successfully"
    );
}
async function loadNotifications() {

    let box =
        document.getElementById(
            "notificationList"
        );

    if (!box) return;

    let response = await fetch(
        "http://127.0.0.1:5000/notifications"
    );

    let notifications =
        await response.json();

    box.innerHTML = "";

    notifications.forEach(item => {

        box.innerHTML += `
            <div class="coupon-card">
                <p>${item.message}</p>
                <small>
                    ${item.created_at}
                </small>
            </div>
        `;
    });
}
async function payForCoupon(amount) {
    try {
        let response = await fetch("http://127.0.0.1:5000/create-order", {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({
                amount: amount
            })
        });

        let order = await response.json();

        let options = {
            key: order.key,
            amount: order.amount,
            currency: "INR",
            name: "CouponHub",
            description: "Coupon Purchase",
            order_id: order.order_id,

            handler: async function (response) {
                await fetch("http://127.0.0.1:5000/payment-success", {
                    method: "POST",
                    headers: {
                        "Content-Type": "application/json"
                    },
                    body: JSON.stringify(response)
                });

                alert("Payment Successful ✅");
            },

            prefill: {
                name: localStorage.getItem("userName") || "CouponHub User",
                email: localStorage.getItem("userEmail") || ""
            },

            theme: {
                color: "#ff4ecd"
            }
        };

        let rzp = new Razorpay(options);
        rzp.open();

    } catch (error) {
        alert("Payment error. Check backend and Razorpay keys.");
        console.log(error);
    }
}