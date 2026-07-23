const { v4: uuidv4 } = require('uuid');

const store = {
  users: [],
  profiles: [],
  opportunities: [],
  recommendations: [],
  applications: [],
  resumeAnalyses: [],
  notificationLogs: [],
};

const generateId = () => uuidv4();

const getCollection = (collectionName) => {
  if (!store[collectionName]) {
    throw new Error(`Collection ${collectionName} does not exist`);
  }
  return store[collectionName];
};

const getAll = (collectionName) => {
  return [...getCollection(collectionName)];
};

const getById = (collectionName, id) => {
  const item = getCollection(collectionName).find(item => item._id === id || item.id === id);
  return item ? { ...item } : null;
};

const findByField = (collectionName, field, value) => {
  const items = getCollection(collectionName).filter(item => item[field] === value);
  return items.map(item => ({ ...item }));
};

const findOneByField = (collectionName, field, value) => {
  const item = getCollection(collectionName).find(item => item[field] === value);
  return item ? { ...item } : null;
};

const create = (collectionName, data) => {
  const newItem = {
    _id: data._id || generateId(),
    ...data,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString()
  };
  getCollection(collectionName).push(newItem);
  return { ...newItem };
};

const update = (collectionName, id, data) => {
  const collection = getCollection(collectionName);
  const index = collection.findIndex(item => item._id === id || item.id === id);
  
  if (index === -1) return null;
  
  const updatedItem = {
    ...collection[index],
    ...data,
    updatedAt: new Date().toISOString()
  };
  
  collection[index] = updatedItem;
  return { ...updatedItem };
};

const remove = (collectionName, id) => {
  const collection = getCollection(collectionName);
  const index = collection.findIndex(item => item._id === id || item.id === id);
  
  if (index === -1) return false;
  
  collection.splice(index, 1);
  return true;
};

module.exports = {
  store,
  generateId,
  getAll,
  getById,
  findByField,
  findOneByField,
  create,
  update,
  delete: remove,
  getCollection
};
