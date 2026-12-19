import api from './api';

const projectService = {
  async list(params = {}) {
    const { data } = await api.get('/projects', { params });
    return data.data;
  },

  async getById(id) {
    const { data } = await api.get(`/projects/${id}`);
    return data.data;
  },

  async create(payload) {
    const { data } = await api.post('/projects', payload);
    return data.data;
  },

  async update(id, payload) {
    const { data } = await api.put(`/projects/${id}`, payload);
    return data.data;
  },

  async remove(id) {
    const { data } = await api.delete(`/projects/${id}`);
    return data.data;
  },
};

export default projectService;
