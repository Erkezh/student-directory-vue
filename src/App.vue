<template>
  <div :class="['container', darkMode ? 'dark' : '']">
    <header class="header">
      <h1 class="title">Student Directory</h1>
      <div class="controls">
        <input
          v-model="search"
          placeholder="Search by name..."
          class="search-input"
        />
        <select v-model="ageFilter" class="search-input filter">
          <option value="">All ages</option>
          <option value="teen">Teen (13-19)</option>
          <option value="adult">Adult (20-59)</option>
          <option value="senior">Senior (60+)</option>
        </select>
        <button class="add-btn" @click="openAdd">+ Add Student</button>
        <button class="add-btn" @click="toggleDarkMode">
          {{ darkMode ? 'Light Mode' : 'Dark Mode' }}
        </button>
      </div>
    </header>

    <main>
      <div v-if="loading" class="status">Loading...</div>
      <div v-if="error" class="status error">Error loading students</div>

      <div class="student-grid">
        <div
          v-for="student in filteredStudents"
          :key="student.id"
          class="student-card"
          @click="openInfo(student)"
        >
          <img
            :src="avatarUrl(student)"
            class="student-avatar"
            @error="onImgError"
          />
          <h3 class="name">{{ student.name }}</h3>
          <p class="group">{{ student.group }}</p>
          <div class="card-actions" @click.stop>
            <button @click="openEdit(student)" class="btn-small">Edit</button>
            <button @click="onDelete(student.id)" class="btn-small danger">
              Delete
            </button>
          </div>
        </div>
      </div>
    </main>

    <!-- Add / Edit Modal -->
    <Modal :show="showFormModal" @close="closeFormModal" :dark-mode="darkMode">
      <h2 style="margin-bottom: 8px">
        {{ formMode === "edit" ? "Edit Student" : "Add Student" }}
      </h2>
      <StudentForm
        :student="editingStudent"
        @saved="onSaved"
        @cancel="closeFormModal"
      />
    </Modal>

    <!-- Info Modal -->
    <Modal :show="showInfoModal" @close="closeInfoModal" :dark-mode="darkMode">
      <img
        v-if="infoStudent?.avatar"
        :src="infoStudent.avatar"
        alt="Avatar"
        style="width: 120px; height: 120px; border-radius: 50%; margin-top: 8px;object-fit: cover;"
      />
      <h2>{{ infoStudent?.name }}</h2>
      <p>Age: {{ infoStudent?.age }}</p>
      <p>Group: {{ infoStudent?.group }}</p>
      <p>Email: {{ infoStudent?.email }}</p>
    </Modal>

    <!-- Simple toast area -->
    <div v-if="toast" class="toast">{{ toast }}</div>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted, computed } from "vue";
import * as api from "./services/api";
import Modal from "./components/Modal.vue";
import StudentForm from "./components/StudentForm.vue";

const darkMode = ref(false);
function toggleDarkMode() {
  darkMode.value = !darkMode.value;
}
import { watch } from "vue";

watch(darkMode, (val) => {
  if (val) document.body.classList.add("dark");
  else document.body.classList.remove("dark");
});


const ageFilter = ref(""); // teen | adult | senior | ""
const students = ref<any[]>([]);
const loading = ref(false);
const error = ref(false);
const search = ref("");
const toast = ref("");

// Для формы Add/Edit
const showFormModal = ref(false);
const formMode = ref<"add" | "edit">("add");
const editingStudent = ref<any | null>(null);

// Для инфо модалки
const showInfoModal = ref(false);
const infoStudent = ref<any | null>(null);

async function fetchStudents() {
  loading.value = true;
  error.value = false;
  try {
    const data = await api.getStudents();
    students.value = Array.isArray(data) ? data : [];
  } catch (e) {
    console.error(e);
    error.value = true;
  } finally {
    loading.value = false;
  }
}

onMounted(fetchStudents);

function avatarUrl(student: any) {
  return student?.avatar || "https://via.placeholder.com/150?text=No+Image";
}
function onImgError(e: Event) {
  const el = e.target as HTMLImageElement;
  el.src = "https://via.placeholder.com/150?text=No+Image";
}

const filteredStudents = computed(() => {
  const q = search.value.trim().toLowerCase();
  return students.value.filter((s: any) => {
    const matchesSearch =
      !q ||
      (s.name || "").toLowerCase().includes(q) ||
      (s.group || "").toLowerCase().includes(q);

    let matchesAge = true;
    if (ageFilter.value === "teen") matchesAge = s.age >= 13 && s.age <= 19;
    else if (ageFilter.value === "adult") matchesAge = s.age >= 20 && s.age <= 59;
    else if (ageFilter.value === "senior") matchesAge = s.age >= 60;

    return matchesSearch && matchesAge;
  });
});

/* ---------------- Add / Edit ---------------- */
function openAdd() {
  editingStudent.value = null;
  formMode.value = "add";
  showFormModal.value = true;
}
function openEdit(student: any) {
  editingStudent.value = { ...student };
  formMode.value = "edit";
  showFormModal.value = true;
}
function closeFormModal() {
  showFormModal.value = false;
  editingStudent.value = null;
}

/* ---------------- Info Modal ---------------- */
function openInfo(student: any) {
  infoStudent.value = student;
  showInfoModal.value = true;
}
function closeInfoModal() {
  infoStudent.value = null;
  showInfoModal.value = false;
}

/* ---------------- Saved ---------------- */
function onSaved(_payload?: any) {
  fetchStudents();
  showToast(formMode.value === "edit" ? "Updated" : "Added");
  closeFormModal();
}

/* ---------------- Delete ---------------- */
async function onDelete(id: string) {
  const ok = confirm("Удалить этого студента?");
  if (!ok) return;
  try {
    await api.deleteStudent(id);
    await fetchStudents();
    showToast("Deleted");
  } catch (e) {
    console.error(e);
    showToast("Delete failed");
  }
}

/* ---------------- Toast ---------------- */
function showToast(msg: string) {
  toast.value = msg;
  setTimeout(() => (toast.value = ""), 2500);
}
</script>

<style>
body {
  display: block;
}

.container {
  margin: 28px auto;
  padding: 0 16px;
}
.header {
  display: flex;
  flex-direction: column;
  gap: 12px;
  align-items: center;
  margin-bottom: 18px;
}
.title {
  font-size: 26px;
  margin: 0;
}
.controls {
  display: flex;
  gap: 12px;
  align-items: center;
  width: 100%;
  justify-content: center;
}
.search-input {
  padding: 8px 10px;
  border-radius: 8px;
  border: 1px solid #ddd;
  width: 320px;
  max-width: 70%;
}
.filter {
  max-width: 150px;
}
.add-btn {
  padding: 8px 12px;
  border-radius: 8px;
  background: #10b981;
  color: #fff;
  border: none;
  cursor: pointer;
}
.student-grid {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 20px;
  margin-top: 12px;
}
.student-card {
  background: #fff;
  border-radius: 12px;
  padding: 14px;
  box-shadow: 0 6px 18px rgba(2, 6, 23, 0.06);
  text-align: center;
  transition: transform 0.3s ease;
}
.student-card:hover {
  transform: scale(1.09);
}
.student-avatar {
  width: 110px;
  height: 110px;
  border-radius: 50%;
  object-fit: cover;
  display: block;
  margin: 8px auto;
}
.name {
  font-weight: 600;
  margin: 6px 0 2px;
}
.group {
  color: #6b7280;
  font-size: 13px;
  margin-bottom: 8px;
}
.card-actions {
  display: flex;
  gap: 8px;
  justify-content: center;
  margin-top: 8px;
}
.btn-small {
  padding: 6px 8px;
  border-radius: 8px;
  border: none;
  cursor: pointer;
  background: #2563eb;
  color: white;
}
.btn-small.danger {
  background: #ef4444;
}
.status {
  text-align: center;
  margin: 14px 0;
  color: #6b7280;
}
.status.error {
  color: #b91c1c;
}
.toast {
  position: fixed;
  right: 20px;
  bottom: 20px;
  background: #111827;
  color: white;
  padding: 8px 12px;
  border-radius: 10px;
  opacity: 0.92;
}

/* --- Dark Mode --- */
body.dark {
  background-color: #121212;
  color: #e5e5e5;
}

.dark .container {
  background-color: #121212;
  color: #e5e5e5;
}

.dark .student-card {
  background: #1e1e1e;
  box-shadow: 0 6px 18px rgba(0, 0, 0, 0.5);
}

.dark .search-input,
.dark .filter,
.dark select {
  background-color: #2a2a2a;
  color: #fff;
  border: 1px solid #555;
}

.dark .btn-small {
  background: #2563eb;
  color: white;
}

.dark .btn-small.danger {
  background: #ef4444;
}

.dark .add-btn {
  background: #10b981;
  color: #fff;
}

.dark .status.error {
  color: #ff6b6b;
}

.dark .toast {
  background: #222;
  color: #fff;
}

.dark .modal {
  background-color: #1e1e1e;
  color: #e5e5e5;
}
.dark .modal button {
  color: #fff;
}


/* --- Mobile --- */
@media (max-width: 768px) {
  .student-grid {
    grid-template-columns: repeat(2, 1fr);
  }
  .search-input, .filter {
    width: 100%;
  }
  .controls {
    flex-direction: column;
  }
}
</style>
