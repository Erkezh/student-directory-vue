<template>
  <form @submit.prevent="onSubmit" :class="['form', { dark: isDark }]" novalidate>
    <div class="row">
      <label>Name *</label>
      <input v-model="form.name" type="text" />
    </div>

    <div class="row">
      <label>Age *</label>
      <input v-model.number="form.age" type="number" min="1" />
    </div>

    <div class="row">
      <label>Group *</label>
      <input v-model="form.group" type="text" />
    </div>

    <div class="row">
      <label>Email *</label>
      <input v-model="form.email" type="email" />
    </div>

    <div class="row">
      <label>Avatar URL (or upload file)</label>
      <input v-model="form.avatar" type="url" placeholder="https://..." />
    </div>

    <div class="row">
      <label>Or upload image</label>
      <input
        ref="fileInput"
        type="file"
        accept="image/*"
        @change="onFileChange"
      />
      <small v-if="uploading">Converting image…</small>
    </div>

    <div v-if="preview" class="preview">
      <img :src="preview" alt="preview" />
    </div>

    <div class="actions">
      <button type="submit" :disabled="submitting">
        {{ isEdit ? "Update" : "Add" }}
      </button>
      <button
        type="button"
        class="btn-secondary"
        @click="onCancel"
        :disabled="submitting"
      >
        Cancel
      </button>
    </div>

    <p v-if="errorMsg" class="error">{{ errorMsg }}</p>
    <p v-if="successMsg" class="success">{{ successMsg }}</p>
  </form>
</template>

<script setup lang="ts">
import { ref, watch, computed } from "vue";
import { createStudent, updateStudent } from "../services/api";

import { onMounted } from "vue";

const isDark = ref(false);
onMounted(() => {
  isDark.value = document.body.classList.contains("dark");
});


/* ---------------- Props & Emits ---------------- */
const props = defineProps<{ student?: Record<string, any> | null }>();
const emit = defineEmits<{
  (e: "saved", payload?: any): void;
  (e: "cancel"): void;
}>();

/* ---------------- State ---------------- */
const isEdit = computed(() => !!props.student);
const fileInput = ref<HTMLInputElement | null>(null);

const form = ref({
  name: "",
  age: null as number | null,
  group: "",
  email: "",
  avatar: "",
});

const preview = ref<string | null>(null);
const uploading = ref(false);
const submitting = ref(false);
const errorMsg = ref("");
const successMsg = ref("");

/* --------------- Watch for edit ---------------- */
watch(
  () => props.student,
  (s) => {
    if (s) {
      form.value = {
        name: s.name ?? "",
        age: s.age ?? null,
        group: s.group ?? "",
        email: s.email ?? "",
        avatar: s.avatar ?? "",
      };
      preview.value = form.value.avatar || null;
    } else {
      resetForm();
    }
  },
  { immediate: true }
);

/* ---------------- Helpers ---------------- */
function resetForm() {
  form.value = { name: "", age: null, group: "", email: "", avatar: "" };
  preview.value = null;
  errorMsg.value = "";
  successMsg.value = "";
  if (fileInput.value) fileInput.value.value = "";
}

function onCancel() {
  emit("cancel");
}

/* ---------------- File -> imgbb upload ---------------- */
async function onFileChange(e: Event) {
  const input = e.target as HTMLInputElement;
  const file = input.files?.[0];
  if (!file) return;

  uploading.value = true;
  errorMsg.value = "";
  successMsg.value = "";

  try {
    const base64 = await fileToBase64(file);
    const base64Data = base64.split(",")[1] || "";

    const formData = new FormData();
    formData.append("image", base64Data);

    const apiKey = "f64087d03bdf17828eb3e273d8bab9cd";

    if (!apiKey || apiKey.includes("YOUR_")) {
      throw new Error("Missing imgbb API key — замените apiKey в коде");
    }

    const res = await fetch(`https://api.imgbb.com/1/upload?key=${apiKey}`, {
      method: "POST",
      body: formData,
    });

    // if error
    if (!res.ok) {
      const text = await res.text();
      throw new Error(`imgbb upload failed: ${res.status} ${text}`);
    }

    const data = await res.json();
    if (!data || !data.success) {
      throw new Error("imgbb returned unsuccessful response");
    }

    form.value.avatar = data.data.url;
    preview.value = data.data.url;
    successMsg.value = "Image uploaded";
  } catch (err: any) {
    console.error("onFileChange error:", err);
    errorMsg.value = err.message || "Не удалось загрузить фото 😢";
  } finally {
    uploading.value = false;
    // allow re-upload same file if needed
    if (fileInput.value) fileInput.value.value = "";
  }
}

function fileToBase64(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result as string);
    reader.onerror = (e) => reject(e);
    reader.readAsDataURL(file);
  });
}

/* ---------------- Validation ---------------- */
function validate() {
  errorMsg.value = "";
  if (!form.value.name.trim())
    return (errorMsg.value = "Name is required"), false;
  if (!form.value.age || isNaN(Number(form.value.age)))
    return (errorMsg.value = "Valid age is required"), false;
  if (!form.value.group.trim())
    return (errorMsg.value = "Group is required"), false;
  const email = form.value.email || "";
  const re = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!re.test(email))
    return (errorMsg.value = "Valid email is required"), false;
  return true;
}

/* ---------------- Submit ---------------- */
async function onSubmit() {
  if (!validate()) return;

  submitting.value = true;
  errorMsg.value = "";
  successMsg.value = "";

  try {
    const defaultAvatar = "https://placehold.co/150x150?text=No+Image";
    const payload = {
      name: form.value.name.trim(),
      age: Number(form.value.age),
      group: form.value.group.trim(),
      email: form.value.email.trim(),
      avatar: form.value.avatar || defaultAvatar,
    };

    let res;
    if (isEdit.value && props.student?.id) {
      // update
      res = await updateStudent(props.student.id, payload);
    } else {
      // create
      res = await createStudent(payload);
    }

    successMsg.value = isEdit.value
      ? "Updated successfully"
      : "Added successfully";
    emit("saved", res);
  } catch (err: any) {
    console.error("onSubmit error:", err);

    if (err.response) {
      errorMsg.value = `Ошибка: ${err.response.status} ${
        err.response.data?.message || ""
      }`;
    } else {
      errorMsg.value = err.message || "Ошибка при сохранении";
    }
  } finally {
    submitting.value = false;
  }
}
</script>

<style scoped>
.form {
  display: flex;
  flex-direction: column;
  gap: 10px;
}
.row {
  display: flex;
  flex-direction: column;
  gap: 6px;
  text-align: left;
}
.row label {
  font-weight: 600;
  font-size: 14px;
  color: #333;
}
.row input {
  padding: 8px 10px;
  border-radius: 8px;
  border: 1px solid #ddd;
}
.preview img {
  width: 96px;
  height: 96px;
  object-fit: cover;
  border-radius: 50%;
  margin-top: 6px;
}
.actions {
  display: flex;
  gap: 10px;
  margin-top: 6px;
}
button {
  padding: 8px 12px;
  border-radius: 8px;
  cursor: pointer;
  background: #2563eb;
  color: white;
  border: none;
}
.btn-secondary {
  background: #f3f4f6;
  color: #111;
  border: 1px solid #e5e7eb;
}
.error {
  color: #b91c1c;
  font-size: 13px;
}
.success {
  color: #16a34a;
  font-size: 13px;
}
/* dark mode */
.form.dark {
  background: #1e1e1e;
  color: #fff;
}
.form.dark .row label {
  color: #fff;
}
.form.dark input {
  background: #2c2c2c;
  color: #fff;
  border: 1px solid #444;
}

.form.dark input::placeholder {
  color: #ccc;
  opacity: 1;
}

.form.dark .btn-secondary {
  background: #3c3c3c;
  color: #fff;
  border: 1px solid #555;
}
.form.dark button {
  background: #2563eb;
  color: #fff;
}
.form.dark .error {
  color: #f87171;
}
.form.dark .success {
  color: #34d399;
}

</style>
