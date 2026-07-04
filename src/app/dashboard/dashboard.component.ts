import { Component } from '@angular/core'; // מייבא את Component מאנגולר

@Component({ // מתחיל הגדרה של קומפוננטה
  selector: 'app-dashboard', // השם שבו אפשר להשתמש בקומפוננטה בתוך HTML
  templateUrl: './dashboard.component.html', // מחבר את קובץ ה HTML של הדשבורד
  styleUrls: ['./dashboard.component.css'] // מחבר את קובץ ה CSS של הדשבורד
}) // סוגר את הגדרת הקומפוננטה
export class DashboardComponent { // מגדיר את מחלקת הדשבורד

} // סוגר את המחלקה