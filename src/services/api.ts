
import axios from 'axios';

const API_URL = 'https://6901e784b208b24affe42fc8.mockapi.io/students';

export const getStudents = async () => {
  const res = await axios.get(API_URL);
  return res.data;
};

export const createStudent = async (payload: any) => {
  const res = await axios.post(API_URL, payload);
  return res.data;
};

export const updateStudent = async (id: string, payload: any) => {
  const res = await axios.put(`${API_URL}/${id}`, payload);
  return res.data;
};

export const deleteStudent = async (id: string) => {
  const res = await axios.delete(`${API_URL}/${id}`);
  return res.data;
};
