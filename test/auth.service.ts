import dotenv from "dotenv";
dotenv.config({
  path: ".env",
});
import { Amplify } from "aws-amplify";
import { SignInOutput, fetchAuthSession, signIn } from "@aws-amplify/auth";
import { CognitoIdentityClient } from "@aws-sdk/client-cognito-identity";
import { fromCognitoIdentityPool } from "@aws-sdk/credential-providers";

const AWS_REGION = "ap-south-1";

console.dir({
  AWS_COGNITO_USER_POOL_ID: process.env.AWS_COGNITO_USER_POOL_ID,
  AWS_COGNITO_USER_POOL_CLIENT_ID: process.env.AWS_COGNITO_USER_POOL_CLIENT_ID,
});

Amplify.configure({
  Auth: {
    Cognito: {
      userPoolId: process.env.AWS_COGNITO_USER_POOL_ID || "",
      userPoolClientId: process.env.AWS_COGNITO_USER_POOL_CLIENT_ID || "",
      identityPoolId: process.env.AWS_COGNITO_IDENTITY_POOL_ID || "",
    },
  },
});

export class AuthService {
  public async login(userName: string, password: string) {
    const signInOutput: SignInOutput = await signIn({
      username: userName,
      password,
      options: {
        authFlowType: "USER_PASSWORD_AUTH",
      },
    });
    return signInOutput;
  }

  // call after login
  public async getIdToken() {
    const authSession = await fetchAuthSession();
    console.dir({ authSession }, { depth: null });
    return authSession.tokens?.idToken?.toString()!;
  }

  public async generateTemporaryCredentials() {
    const idToken = await this.getIdToken();
    const cognitoIdentityPool =
      `cognito-idp.${AWS_REGION}.amazonaws.com/${process.env.AWS_COGNITO_USER_POOL_ID}` as string;
    const cognitoIdentity = new CognitoIdentityClient({
      region: AWS_REGION,
      credentials: fromCognitoIdentityPool({
        identityPoolId: process.env.AWS_COGNITO_IDENTITY_POOL_ID as string,
        logins: {
          [cognitoIdentityPool]: idToken,
        },
      }),
    });
    const credentials = await cognitoIdentity.config.credentials();

    return credentials;
  }

  public async generateUnauthenticatedTemporaryCredentials() {
    const cognitoIdentity = new CognitoIdentityClient({
      region: AWS_REGION,
      credentials: fromCognitoIdentityPool({
        identityPoolId: process.env.AWS_COGNITO_IDENTITY_POOL_ID as string,
      }),
    });
    const tempCredentials = await cognitoIdentity.config.credentials();
    // cognitoIdentity.config.r;
    return tempCredentials;
  }
}
