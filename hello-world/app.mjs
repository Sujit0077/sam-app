export const lambdaHandler = async (event) => {
  return {
    statusCode: 200,
    body: JSON.stringify({ message: "hello world" }),
  };
};
