const twilio_accountSid = process.env.TWILIO_ACCOUNT_SID;
const twilio_authToken = process.env.TWILIO_AUTH_TOKEN;
const twilio_number = process.env.TWILIO_NUMBER;
const client = require("twilio")(
  twilio_accountSid,
  twilio_authToken
);

module.exports = async function sendTextCode(
  client_number,
  code
) {
  console.log("Sending code " + code + " to " + client_number)
  return new Promise((resolve) => {
    client.messages
      .create({
        body: `Your Eleos signup code is: ${code}`,
        from: twilio_number,
        to: client_number,
      })
      .then(() => resolve());
  });
};
