import { AuthService } from "./auth.service";
import { AwsCredentialIdentity } from "@aws-sdk/types";

const USERNAME = "apurupa";
const PASSWORD = "Apurupa@123";

console.dir({
  AWS_COGNITO_USER_POOL_ID: process.env.AWS_COGNITO_USER_POOL_ID,
  AWS_COGNITO_USER_POOL_CLIENT_ID: process.env.AWS_COGNITO_USER_POOL_CLIENT_ID,
});

async function testAuth() {
  const service = new AuthService();
  const loginResult = await service.login(USERNAME, PASSWORD);
  const idToken = await service.getIdToken();
  console.dir({ loginResult, idToken });
  const credentials = await service.generateTemporaryCredentials();
  // console.dir({ credentials }, { depth: null });
  for (let i = 0; i < 10; i++) {
    // add some delay
    await new Promise((resolve) => setTimeout(resolve, 10000));
    const unauthCredentials =
      (await service.generateUnauthenticatedTemporaryCredentials()) as AwsCredentialIdentity & {
        identityId: string;
      };
    console.dir({ identityId: unauthCredentials.identityId }, { depth: null });
  }

  // console.dir({ unauthCredentials }, { depth: null });
}

testAuth()
  .then(() => {
    console.log("then block");
  })
  .catch((err) => {
    console.log("catch block", err);
  });
