import { CfnOutput, Duration, Stack, StackProps } from "aws-cdk-lib";
import {
  CfnUserPoolGroup,
  UserPool,
  UserPoolClient,
} from "aws-cdk-lib/aws-cognito";
import {
  IdentityPool,
  UserPoolAuthenticationProvider,
} from "aws-cdk-lib/aws-cognito-identitypool";
import { PolicyStatement } from "aws-cdk-lib/aws-iam";
import { Construct } from "constructs";

export class AuthStack extends Stack {
  public readonly readonlyUserPool: UserPool;
  private userPool: UserPool;
  private userPoolClient: UserPoolClient;
  private identityPool: IdentityPool;

  constructor(scope: Construct, id: string, props?: StackProps) {
    super(scope, id, props);

    this.createUserPool();
    this.createUserPoolClient();
    this.createAdminsGroup();
    this.createIdentityPool();
    this.readonlyUserPool = this.userPool;
  }

  private createUserPool() {
    this.userPool = new UserPool(this, "UserPool", {
      selfSignUpEnabled: true,
      signInAliases: {
        username: true,
        email: true,
      },
    });

    new CfnOutput(this, "userPoolId", {
      value: this.userPool.userPoolId,
    });
  }

  private createUserPoolClient() {
    this.userPoolClient = this.userPool.addClient("UserPoolClient", {
      accessTokenValidity: Duration.minutes(15),
      idTokenValidity: Duration.minutes(15),
      refreshTokenValidity: Duration.days(1),
      authFlows: {
        adminUserPassword: true,
        custom: true,
        userPassword: true,
        userSrp: true,
      },
    });

    new CfnOutput(this, "userPoolClientId", {
      value: this.userPoolClient.userPoolClientId,
    });
  }

  private createAdminsGroup() {
    new CfnUserPoolGroup(this, "AuthStackAdminUserPoolGroup", {
      userPoolId: this.userPool.userPoolId,
      groupName: "ADMINS",
    });
    new CfnUserPoolGroup(this, "AuthStackReadOnlyUserPoolGroup", {
      userPoolId: this.userPool.userPoolId,
      groupName: "READ_ONLY",
    });
  }

  private createIdentityPool() {
    const userPoolAuthProvider = new UserPoolAuthenticationProvider({
      userPool: this.userPool,
      userPoolClient: this.userPoolClient,
    });
    this.identityPool = new IdentityPool(this, "AuthStackIdentityPool", {
      allowUnauthenticatedIdentities: true,
      authenticationProviders: {
        userPools: [userPoolAuthProvider],
      },
    });

    this.identityPool.authenticatedRole.addToPrincipalPolicy(
      new PolicyStatement({
        actions: ["s3:GetObject"],
        resources: ["arn:aws:s3:::my-bucket/*"],
      })
    );

    this.identityPool.unauthenticatedRole.addToPrincipalPolicy(
      new PolicyStatement({
        actions: ["s3:ListBucket"],
        resources: ["arn:aws:s3:::my-public-bucket"],
      })
    );

    new CfnOutput(this, "AuthStackIdentityPoolId", {
      value: this.identityPool.identityPoolId,
    });
  }
}
