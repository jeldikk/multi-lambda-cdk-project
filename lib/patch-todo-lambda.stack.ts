import { Stack, StackProps } from "aws-cdk-lib";
import { Runtime } from "aws-cdk-lib/aws-lambda";
import { NodejsFunction } from "aws-cdk-lib/aws-lambda-nodejs";
import { Construct } from "constructs";
import path from "path";
import { getSuffixFromStack } from "./utilities";
import { LambdaIntegration } from "aws-cdk-lib/aws-apigateway";
import { ITable } from "aws-cdk-lib/aws-dynamodb";

interface PatchTodoLambdaStackProps extends StackProps {
  tableDetails: ITable;
}

export class PatchTodoLambdaStack extends Stack {
  public readonly lambdaIntegration: LambdaIntegration;
  constructor(scope: Construct, id: string, props: PatchTodoLambdaStackProps) {
    super(scope, id, props);
    const suffix = getSuffixFromStack(this);
    const lambda = new NodejsFunction(this, "patch-todo-lambda-function", {
      runtime: Runtime.NODEJS_22_X,
      handler: "handler",
      entry: path.join(__dirname, "..", "src", "patch-todo.lambda.ts"),
      functionName: `patch-todo-lambda-${suffix}`,
      environment: {
        TABLE_NAME: props.tableDetails.tableName,
      },
    });

    this.lambdaIntegration = new LambdaIntegration(lambda);
  }
}
