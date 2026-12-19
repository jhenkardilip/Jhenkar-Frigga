import api from './api';

const taskService = {
  async list(params = {}) {
    const { data } = await api.get('/tasks', { params });
    return data.data;
  },

  async getById(id) {
    const { data } = await api.get(`/tasks/${id}`);
    return data.data;
  },

  async create(payload) {
    const { data } = await api.post('/tasks', payload);
    return data.data;
  },

  async update(id, payload) {
    const { data } = await api.put(`/tasks/${id}`, payload);
    return data.data;
  },

  async remove(id) {
    const { data } = await api.delete(`/tasks/${id}`);
    return data.data;
  },
};

export default taskService;
