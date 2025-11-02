import { Stack, StackProps } from "aws-cdk-lib";
import { AttributeType, ITable, Table } from "aws-cdk-lib/aws-dynamodb";
import { Construct } from "constructs";
import { getSuffixFromStack } from "./utilities";

export class DatabaseStack extends Stack {
  public readonly dataTable: ITable;
  constructor(scope: Construct, id: string, props?: StackProps) {
    super(scope, id, props);

    const uniqueSuffix = getSuffixFromStack(this);
    const ddbTable = new Table(this, "todos-ddb", {
      partitionKey: {
        name: "id",
        type: AttributeType.STRING,
      },
      tableName: `todos-data-table-${uniqueSuffix}`,
    });
    this.dataTable = ddbTable;
  }
}
