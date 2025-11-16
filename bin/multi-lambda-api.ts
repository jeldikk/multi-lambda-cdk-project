#!/usr/bin/env node
import * as cdk from "aws-cdk-lib";
import { MultiLambdaApiStack } from "../lib/multi-lambda-api-stack";
import { ApiStack } from "../lib/api.stack";
import { DatabaseStack } from "../lib/database.stack";
import { CreateTodosLambdaStack } from "../lib/create-todos-lambda.stack";
import { GetTodosLambdaStack } from "../lib/get-todos-lambda.stack";
import { GetIndiTodoLambdaStack } from "../lib/get-indi-todo-lambda.stack";
import { PatchTodoLambdaStack } from "../lib/patch-todo-lambda.stack";
import { DeleteTodoLambdaStack } from "../lib/delete-todo-lambda.stack";
import { AuthStack } from "../lib/auth.stack";

const app = new cdk.App();
// new MultiLambdaApiStack(app, 'MultiLambdaApiStack', {
//   /* If you don't specify 'env', this stack will be environment-agnostic.
//    * Account/Region-dependent features and context lookups will not work,
//    * but a single synthesized template can be deployed anywhere. */

//   /* Uncomment the next line to specialize this stack for the AWS Account
//    * and Region that are implied by the current CLI configuration. */
//   // env: { account: process.env.CDK_DEFAULT_ACCOUNT, region: process.env.CDK_DEFAULT_REGION },

//   /* Uncomment the next line if you know exactly what Account and Region you
//    * want to deploy the stack to. */
//   // env: { account: '123456789012', region: 'us-east-1' },

//   /* For more information, see https://docs.aws.amazon.com/cdk/latest/guide/environments.html */
// });
const databaseStack = new DatabaseStack(app, "TodoDatabaseStack");
const authStack = new AuthStack(app, "AuthStack");
const createTodoLambda = new CreateTodosLambdaStack(
  app,
  "CreateTodosLambdaStack",
  {
    tableDetails: databaseStack.dataTable,
  }
);
const getTodoLambda = new GetTodosLambdaStack(app, "GetTodosLambdaStack", {
  tableDetails: databaseStack.dataTable,
});
const getIndiTodoLambda = new GetIndiTodoLambdaStack(
  app,
  "GetIndiTodoLambdaStack",
  {
    tableDetails: databaseStack.dataTable,
  }
);
const patchTodoLambda = new PatchTodoLambdaStack(app, "PatchTodoLambdaStack", {
  tableDetails: databaseStack.dataTable,
});
const deleteTodoLambda = new DeleteTodoLambdaStack(
  app,
  "DeleteTodoLambdaStack",
  {
    tableDetails: databaseStack.dataTable,
  }
);
new ApiStack(app, "TodoAPIStack", {
  createTodoLambda: createTodoLambda.lambdaIntegration,
  getTodoLambda: getTodoLambda.lambdaIntegration,
  getIndiTodoLambda: getIndiTodoLambda.lambdaIntegration,
  patchTodoLambda: patchTodoLambda.lambdaIntegration,
  deleteTodoLambda: deleteTodoLambda.lambdaIntegration,
  userPool: authStack.readonlyUserPool,
});
