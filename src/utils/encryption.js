const bcrypt = require('bcryptjs');

const saltRounds = 12;

/**
 * Criptografa uma senha
 * @param {string} password - Senha em texto plano
 * @returns {Promise<string>} - Senha criptografada
 */
const hashPassword = async (password) => {
  return await bcrypt.hash(password, saltRounds);
};

/**
 * Verifica se a senha corresponde ao hash
 * @param {string} password - Senha em texto plano
 * @param {string} hash - Hash da senha
 * @returns {Promise<boolean>} - True se a senha estiver correta
 */
const comparePassword = async (password, hash) => {
  return await bcrypt.compare(password, hash);
};

/**
 * Gera uma senha aleatória
 * @param {number} length - Tamanho da senha (padrão: 8)
 * @returns {string} - Senha aleatória
 */
const generateRandomPassword = (length = 8) => {
  const charset = 'abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789!@#$%^&*';
  let password = '';
  
  for (let i = 0; i < length; i++) {
    password += charset.charAt(Math.floor(Math.random() * charset.length));
  }
  
  return password;
};

module.exports = {
  hashPassword,
  comparePassword,
  generateRandomPassword,
};
