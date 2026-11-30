export const findOne = async ({ model, filter = {}, select = "" } = {}) => {
  return await model.findOne(filter).select(select);
}
export const findById = async ({ model, id, select = "" } = {}) => {
  return await model.findById(id).select(select);
}


export const create = async ({ model, data = {} } = {}) => {
  return await model.create(data);
}
export const find = async ({
  model,
  filter = {},
  select = "",
  sort = {},
  populate = null
} = {}) => {

  let query = model.find(filter)
    .select(select)
    .sort(sort);

  if (populate) {
    query = query.populate(populate);
  }

  return await query;
};

export const findByIdAndUpdate = async ({
  model,
  id,
  data = {}
} = {}) => {
  return await model.findByIdAndUpdate(id, data, {
    new: true,
    runValidators: true
  });
};


export const findByIdAndDelete = async ({
  model,
  id
} = {}) => {
  return await model.findByIdAndDelete(id);
};

export const deleteMany = async ({
  model,
  filter = {}
} = {}) => {
  return await model.deleteMany(filter);
};