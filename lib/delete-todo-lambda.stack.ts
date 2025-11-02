import { Stack, StackProps } from "aws-cdk-lib";
import { LambdaIntegration } from "aws-cdk-lib/aws-apigateway";
import path from "path";
import { Runtime } from "aws-cdk-lib/aws-lambda";
import { NodejsFunction } from "aws-cdk-lib/aws-lambda-nodejs";
import { Construct } from "constructs";
import { getSuffixFromStack } from "./utilities";
import { ITable } from "aws-cdk-lib/aws-dynamodb";

interface DeleteTodoLambdaStackProps extends StackProps {
  tableDetails: ITable;
}

export class DeleteTodoLambdaStack extends Stack {
  public readonly lambdaIntegration: LambdaIntegration;
  constructor(scope: Construct, id: string, props: DeleteTodoLambdaStackProps) {
    super(scope, id, props);
    const stackSuffix = getSuffixFromStack(this);

    const lambda = new NodejsFunction(this, "delete-todo-lambda-function", {
      runtime: Runtime.NODEJS_22_X,
      handler: "handler",
      entry: path.join(__dirname, "..", "src", "delete-todo.lambda.ts"),
      functionName: `delete-todo-lambda-function-${stackSuffix}`,
      environment: {
        TABLE_NAME: props.tableDetails.tableName,
      },
    });

    this.lambdaIntegration = new LambdaIntegration(lambda);
  }
}
