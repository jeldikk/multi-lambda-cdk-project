import { Stack, StackProps } from "aws-cdk-lib";
import { LambdaIntegration } from "aws-cdk-lib/aws-apigateway";
import { Runtime, Tracing } from "aws-cdk-lib/aws-lambda";
import { NodejsFunction } from "aws-cdk-lib/aws-lambda-nodejs";
import { Construct } from "constructs";
import path from "path";
import { getSuffixFromStack } from "./utilities";
import { ITable } from "aws-cdk-lib/aws-dynamodb";

interface CreateTodosLambdaStackProps extends StackProps {
  tableDetails: ITable;
}

export class CreateTodosLambdaStack extends Stack {
  public readonly lambdaIntegration: LambdaIntegration;
  constructor(
    scope: Construct,
    id: string,
    props: CreateTodosLambdaStackProps
  ) {
    super(scope, id, props);

    const stackSuffix = getSuffixFromStack(this);

    const lambda = new NodejsFunction(this, "create-todo-lambda-function", {
      runtime: Runtime.NODEJS_22_X,
      handler: "handler",
      entry: path.join(__dirname, "..", "src", "create-todo.lambda.ts"),
      tracing: Tracing.ACTIVE,
      functionName: `create-todo-lambda-function-${stackSuffix}`,
      environment: {
        TABLE_NAME: props.tableDetails.tableName,
      },
      bundling: {
        nodeModules: ["@smithy/service-error-classification"],
      },
    });
    this.lambdaIntegration = new LambdaIntegration(lambda);
    props.tableDetails.grantWriteData(lambda);
    props.tableDetails.grantReadData(lambda);
  }
}
