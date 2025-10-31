<template>
  <div
   
  >
    <div class="student-card"
      v-for="student in students"
      :key="student.id"
      @click="openModal(student)"
    >
      <div>
        <img
          :src="student.avatar"
          alt="Avatar"
          
        />
      </div>
      <h2>{{ student.name }}</h2>
      <p>{{ student.group }}</p>
    </div>

    <div
      v-if="selectedStudent"
      @click.self="closeModal"
    >
      <div >
        <img
          :src="selectedStudent.avatar"
          alt="Avatar"
          
        />
        <h2 >
          {{ selectedStudent.name }}
        </h2>
        <p >
          Группа: {{ selectedStudent.group }}
        </p>
        <p >
          Email: {{ selectedStudent.email }}
        </p>
        <button
          @click="closeModal"
        >
          Закрыть
        </button>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted } from "vue";
import { getStudents } from "../services/api";

const students = ref<any[]>([]);
const selectedStudent = ref<any | null>(null);

onMounted(async () => {
  const response = await getStudents();
  students.value = response.data;
});

function openModal(student: any) {
  selectedStudent.value = student;
}

function closeModal() {
  selectedStudent.value = null;
}
</script>