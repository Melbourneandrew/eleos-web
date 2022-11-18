module.exports = function generateCode() {
  const size = 6; //in bytes
  let code = ""
  for(var i = 0; i < size; i++)
    code += Math.floor(Math.random() * 10)

  return code;
};
