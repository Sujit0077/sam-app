const AWS = require("aws-sdk");

// Use environment variable or default
const dynamoDb = new AWS.DynamoDB.DocumentClient({
  region: process.env.AWS_REGION || "us-east-1",
  endpoint: process.env.DYNAMODB_ENDPOINT || "http://dynamodb-local:8000"
});

const generateOtp = () => Math.floor(100000 + Math.random() * 900000);

exports.lambdaHandler = async (event) => {
  try {
    const body = JSON.parse(event.body);
    const email = body.email;

    if (!email) {
      return { statusCode: 400, body: JSON.stringify({ message: "Email required" }) };
    }

    const otp = generateOtp();
    const expiresAt = Math.floor(Date.now() / 1000) + 5 * 60;

    console.log(`Attempting to connect to DynamoDB at: ${process.env.DYNAMODB_ENDPOINT}`);

    await dynamoDb.put({
      TableName: process.env.TABLE_NAME || "otp",
      Item: {
        email,
        otp: otp.toString(),
        expiresAt
      }
    }).promise();

    console.log(`OTP for ${email}: ${otp}`);

    return {
      statusCode: 200,
      body: JSON.stringify({ message: "OTP sent successfully" })
    };
  } catch (err) {
    console.error("Error:", err);
    return { statusCode: 500, body: JSON.stringify({ message: "Internal server error", error: err.message }) };
  }
};