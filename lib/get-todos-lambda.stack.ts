import { Stack, StackProps } from "aws-cdk-lib";
import { Runtime } from "aws-cdk-lib/aws-lambda";
import path from "path";
import { NodejsFunction } from "aws-cdk-lib/aws-lambda-nodejs";
import { Construct } from "constructs";
import { LambdaIntegration } from "aws-cdk-lib/aws-apigateway";
import { getSuffixFromStack } from "./utilities";
import { ITable } from "aws-cdk-lib/aws-dynamodb";

interface GetTodosLambdaStackProps extends StackProps {
  tableDetails: ITable;
}

export class GetTodosLambdaStack extends Stack {
  public readonly lambdaIntegration: LambdaIntegration;
  constructor(scope: Construct, id: string, props: GetTodosLambdaStackProps) {
    super(scope, id, props);
    const stackSuffix = getSuffixFromStack(this);
    const lambda = new NodejsFunction(this, "get-todos-lambda-function", {
      runtime: Runtime.NODEJS_22_X,
      handler: "handler",
      entry: path.join(__dirname, "..", "src", "get-todos.lambda.ts"),
      functionName: `get-todos-lambda-function-${stackSuffix}`,
      environment: {
        TABLE_NAME: props.tableDetails.tableName,
      },
    });

    this.lambdaIntegration = new LambdaIntegration(lambda);
  }
}
