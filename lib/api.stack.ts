import { Stack, StackProps } from "aws-cdk-lib";
import {
  Integration,
  LambdaIntegration,
  RestApi,
} from "aws-cdk-lib/aws-apigateway";
import { Construct } from "constructs";

interface ApiStackProps extends StackProps {
  createTodoLambda: LambdaIntegration;
  getTodoLambda: LambdaIntegration;
  getIndiTodoLambda: LambdaIntegration;
  patchTodoLambda: LambdaIntegration;
  deleteTodoLambda: LambdaIntegration;
}

export class ApiStack extends Stack {
  constructor(scope: Construct, id: string, props: ApiStackProps) {
    super(scope, id, props);

    const api = new RestApi(this, "todos-api", {
      restApiName: "Todos API Service",
    });

    const todosResource = api.root.addResource("todos");
    todosResource.addMethod("GET", props.getTodoLambda);

    // const createResource = api.root.addResource("todos");
    todosResource.addMethod("POST", props.createTodoLambda);

    const indiTodoResource = todosResource.addResource("{id}");
    indiTodoResource.addMethod("GET", props.getIndiTodoLambda);
    indiTodoResource.addMethod("PATCH", props.patchTodoLambda);
    indiTodoResource.addMethod("DELETE", props.deleteTodoLambda);
  }
}
