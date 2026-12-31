/* ==========================================================================
   Nilgoon Safar - Contact Form Validation & Simulated Submission
   ========================================================================== */
document.addEventListener("DOMContentLoaded", () => {
  const form = document.getElementById("contactForm");
  if (!form) return;

  form.addEventListener("submit", (e) => {
    e.preventDefault();
    const name = document.getElementById("contactName");
    const phone = document.getElementById("contactPhone");
    const email = document.getElementById("contactEmail");
    const subject = document.getElementById("contactSubject");
    const message = document.getElementById("contactMessage");
    const statusBox = document.getElementById("contactFormStatus");

    const fields = [name, phone, email, subject, message];
    fields.forEach((f) => f.classList.remove("is-invalid"));
    statusBox.textContent = "";

    const phoneRegex = /^09\d{9}$/;
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if (name.value.trim().length < 3) {
      name.classList.add("is-invalid");
      statusBox.textContent = "لطفاً نام و نام خانوادگی معتبر (حداقل ۳ کاراکتر) وارد کنید.";
      statusBox.style.color = "var(--color-danger)";
      return;
    }
    if (!phoneRegex.test(phone.value.trim())) {
      phone.classList.add("is-invalid");
      statusBox.textContent = "شماره تماس باید ۱۱ رقم و با ۰۹ شروع شود (مثال: 09123456789).";
      statusBox.style.color = "var(--color-danger)";
      return;
    }
    if (!emailRegex.test(email.value.trim())) {
      email.classList.add("is-invalid");
      statusBox.textContent = "فرمت ایمیل واردشده صحیح نیست.";
      statusBox.style.color = "var(--color-danger)";
      return;
    }
    if (message.value.trim().length < 10) {
      message.classList.add("is-invalid");
      statusBox.textContent = "متن پیام باید حداقل ۱۰ کاراکتر باشد.";
      statusBox.style.color = "var(--color-danger)";
      return;
    }

    statusBox.textContent = "پیام شما با موفقیت ثبت شد (ارسال شبیه‌سازی‌شده در سمت کاربر). کارشناسان ما در کمتر از ۲ ساعت پاسخگو خواهند بود.";
    statusBox.style.color = "var(--color-success)";
    window.TravelApp.showToast("پیام شما با موفقیت ارسال شد!", "success");
    form.reset();
  });
});
