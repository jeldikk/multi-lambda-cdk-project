import { Stack, StackProps } from "aws-cdk-lib";
import {
  AuthorizationType,
  CognitoUserPoolsAuthorizer,
  Integration,
  LambdaIntegration,
  MethodLoggingLevel,
  MethodOptions,
  RestApi,
} from "aws-cdk-lib/aws-apigateway";
import { IUserPool } from "aws-cdk-lib/aws-cognito";
import { Construct } from "constructs";

interface ApiStackProps extends StackProps {
  createTodoLambda: LambdaIntegration;
  getTodoLambda: LambdaIntegration;
  getIndiTodoLambda: LambdaIntegration;
  patchTodoLambda: LambdaIntegration;
  deleteTodoLambda: LambdaIntegration;
  userPool: IUserPool;
}

export class ApiStack extends Stack {
  constructor(scope: Construct, id: string, props: ApiStackProps) {
    super(scope, id, props);

    const api = new RestApi(this, "todos-api", {
      restApiName: "Todos API Service",
      deployOptions: {
        stageName: "dev",
        metricsEnabled: true,
        loggingLevel: MethodLoggingLevel.INFO,
        dataTraceEnabled: true,
      },
    });

    const authorizer = new CognitoUserPoolsAuthorizer(
      this,
      "TodosAPIAuthorizer",
      {
        cognitoUserPools: [props.userPool],
        identitySource: "method.request.header.Authorization",
      }
    );
    authorizer._attachToApi(api);

    const optionsWithAuth: MethodOptions = {
      authorizationType: AuthorizationType.COGNITO,
      authorizer: {
        authorizerId: authorizer.authorizerId,
      },
    };

    const todosResource = api.root.addResource("todos");
    todosResource.addMethod("GET", props.getTodoLambda, optionsWithAuth);

    // const createResource = api.root.addResource("todos");
    todosResource.addMethod("POST", props.createTodoLambda, optionsWithAuth);

    const indiTodoResource = todosResource.addResource("{id}");
    indiTodoResource.addMethod("GET", props.getIndiTodoLambda, optionsWithAuth);
    indiTodoResource.addMethod("PATCH", props.patchTodoLambda, optionsWithAuth);
    indiTodoResource.addMethod(
      "DELETE",
      props.deleteTodoLambda,
      optionsWithAuth
    );
  }
}
