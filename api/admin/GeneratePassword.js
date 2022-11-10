const bcrypt = require("bcrypt");
const args = process.argv.slice(2);
const password = args[0];

async function main(){
    const hashedPassword = await bcrypt.hash(password, 10);
    console.log(hashedPassword);
}

main()