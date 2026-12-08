import Joi from 'joi';
import { email, phoneWa } from '../../utils/joi.js';

const profileFields = {
  name: Joi.string().trim().min(2).max(120),
  institution_name: Joi.string().trim().max(150).allow('', null),
  phone_wa: phoneWa,
  address: Joi.string().trim().max(1000).allow('', null),
  avatar_url: Joi.string().uri().allow('', null),
};

export const registerSchema = Joi.object({
  ...profileFields,
  name: profileFields.name.required(),
  phone_wa: profileFields.phone_wa.required(),
  email: email.required(),
  password: Joi.string().min(8).max(72).required(),
});

export const loginSchema = Joi.object({
  email: email.required(),
  password: Joi.string().required(),
});

// Email sengaja tidak bisa diubah (terkunci di pengaturan profil).
export const updateProfileSchema = Joi.object(profileFields).min(1);

export const changePasswordSchema = Joi.object({
  current_password: Joi.string().required(),
  new_password: Joi.string().min(8).max(72).required(),
});
