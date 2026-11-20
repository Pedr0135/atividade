import { COLLECTIONS } from '../config/collections';
import {
  getAll,
  getById,
  createDoc,
  updateDocument,
  deleteDocument,
  queryDocs,
} from './firestore.service';

export const PORTFOLIO_COLLECTION = COLLECTIONS.portfolio;

export async function listPortfolio(filters = [], sortBy = 'featured', limitTo = null) {
  return queryDocs(PORTFOLIO_COLLECTION, filters, sortBy, limitTo);
}

export async function fetchPortfolio() {
  return getAll(PORTFOLIO_COLLECTION);
}

export async function fetchProjectById(id) {
  return getById(PORTFOLIO_COLLECTION, id);
}

export async function createProject(projectData) {
  return createDoc(PORTFOLIO_COLLECTION, {
    ...projectData,
    featured: Boolean(projectData.featured),
  });
}

export async function updateProject(id, projectData) {
  return updateDocument(PORTFOLIO_COLLECTION, id, {
    ...projectData,
    featured: Boolean(projectData.featured),
  });
}

export async function deleteProject(id) {
  return deleteDocument(PORTFOLIO_COLLECTION, id);
}

export default {
  listPortfolio,
  fetchPortfolio,
  fetchProjectById,
  createProject,
  updateProject,
  deleteProject,
};
