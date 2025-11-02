import * as dynamoose from "dynamoose";
import { Item } from "dynamoose/dist/Item";
import { v4 as uuidV4 } from "uuid";
import { config } from "../config";

export class TodoItem extends Item {
  id: string;
  title: string;
  description?: string;
  completed: boolean;
}

const todoSchema = new dynamoose.Schema(
  {
    id: {
      type: String,
      hashKey: true,
      required: true,
      default: () => uuidV4(),
    },
    title: {
      type: String,
      required: true,
    },
    description: String,
    completed: {
      type: Boolean,
      required: true,
    },
  },
  {
    timestamps: true,
  }
);

export const TodoModel = dynamoose.model<TodoItem>("Todo", todoSchema, {
  create: false,
  tableName: config.get("TABLE_NAME"),
});
