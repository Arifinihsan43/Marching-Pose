import Joi from 'joi';
import { id, money } from '../../utils/joi.js';

const fields = {
  category_id: id,
  name: Joi.string().trim().max(150),
  description: Joi.string().trim().max(5000).allow('', null),
  base_price: money.allow(null),
  default_material: Joi.string().trim().max(100).allow('', null),
  default_size_info: Joi.string().trim().max(100).allow('', null),
  image_url: Joi.string().uri().allow('', null),
  is_available: Joi.boolean(),
};

export const createProductSchema = Joi.object({
  ...fields,
  category_id: fields.category_id.required(),
  name: fields.name.required(),
});

export const updateProductSchema = Joi.object(fields).min(1);

export const listProductsQuery = Joi.object({
  category_id: id,
  category: Joi.string().trim().max(120),   // slug kategori
  q: Joi.string().trim().max(100).allow(''),
});
