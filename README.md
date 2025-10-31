# Student Directory

A simple **Student Directory web app** built with **Vue 3** and **TypeScript**. This app allows you to **add, edit, view, and delete students** with dark mode support and image upload functionality.

## Features

- Add new students with name, age, group, email, and avatar  
- Edit existing student details  
- View student information in a modal  
- Delete students  
- Search by name or group  
- Filter students by age group: Teen (13-19), Adult (20-59), Senior (60+)  
- Dark mode toggle  
- Image upload support (via URL or file upload)  
- Responsive design for both mobile and desktop

## Technologies Used

- Vue 3  
- TypeScript  
- CSS (plain)  
- Vite  
- ImgBB API for avatar uploads

## Installation

Clone the repository and install dependencies:  

```bash
git clone https://github.com/your-username/student-directory.git
cd student-directory
npm install
```
Run the development server:
npm run dev


## Folder Structure

src/
├─ components/       # Vue components (Modals, Forms, etc.)
├─ services/         # API calls
├─ assets/           # Images, icons, etc.
├─ App.vue           # Main app component
├─ main.ts           # Entry point

## How it Works

The main page lists all students in a grid view. You can search and filter students. Click on a student card to view detailed info in a modal. Use the Add Student button to create a new student. Click Edit on a student card to open the edit modal. Upload an avatar via URL or by selecting a file. Dark mode can be toggled with the button in the header. Deleting a student requires confirmation.

## Screenshots

![Скрин 1](./screens/screen%201.png)
![Скрин 1](./screens/screen%202.png)
![Скрин 1](./screens/screen%203.png)
![Скрин 1](./screens/screen%204.png)
![Скрин 1](./screens/screen%205.png)