import { Stack, StackProps } from "aws-cdk-lib";
import { LambdaIntegration } from "aws-cdk-lib/aws-apigateway";
import { Runtime } from "aws-cdk-lib/aws-lambda";
import { NodejsFunction } from "aws-cdk-lib/aws-lambda-nodejs";
import { Construct } from "constructs";
import path from "path";
import { getSuffixFromStack } from "./utilities";
import { ITable } from "aws-cdk-lib/aws-dynamodb";

interface GetIndiTodoLambdaStackProps extends StackProps {
  tableDetails: ITable;
}

export class GetIndiTodoLambdaStack extends Stack {
  public readonly lambdaIntegration: LambdaIntegration;
  constructor(
    scope: Construct,
    id: string,
    props: GetIndiTodoLambdaStackProps
  ) {
    super(scope, id, props);
    const stackSuffix = getSuffixFromStack(this);
    const lambda = new NodejsFunction(this, "get-indi-todo-lambda-function", {
      runtime: Runtime.NODEJS_22_X,
      handler: "handler",
      entry: path.join(__dirname, "..", "src", "get-indi-todo.lambda.ts"),
      functionName: `get-indi-todo-lambda-${stackSuffix}`,
      environment: {
        TABLE_NAME: props.tableDetails.tableName,
      },
    });

    this.lambdaIntegration = new LambdaIntegration(lambda);
  }
}
