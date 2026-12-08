import Joi from 'joi';
import { email, phoneWa, pageQuery } from '../../utils/joi.js';

const fields = {
  name: Joi.string().trim().min(2).max(120),
  institution_name: Joi.string().trim().max(150).allow('', null),
  phone_wa: phoneWa,
  address: Joi.string().trim().max(1000).allow('', null),
  is_active: Joi.boolean(),
};

// Owner menambahkan pelanggan (mis. pesanan lewat WA/offline).
// Password opsional: jika kosong dibuat acak, pelanggan bisa diberi password nanti.
export const createCustomerSchema = Joi.object({
  ...fields,
  name: fields.name.required(),
  phone_wa: fields.phone_wa.required(),
  email: email.required(),
  password: Joi.string().min(8).max(72),
});

export const updateCustomerSchema = Joi.object(fields).min(1);

export const listCustomersQuery = Joi.object({
  q: Joi.string().trim().max(100).allow(''),   // nama / instansi / no WA / email
  ...pageQuery,
});
