import { APIGatewayProxyEvent, APIGatewayProxyResult } from "aws-lambda";
import middy from "@middy/core";
import { config } from "./config";
import { logger } from "./logger";
import inputOutputLogger from "@middy/input-output-logger";
import httpHeaderNormalizer from "@middy/http-header-normalizer";
import httpJsonBodyParser from "@middy/http-json-body-parser";
import { TodoModel } from "./models";

export const handler = middy<APIGatewayProxyEvent, APIGatewayProxyResult>()
  .use(
    inputOutputLogger({
      logger: logger.info.bind(logger),
    })
  )
  .use(httpHeaderNormalizer())
  .use(httpJsonBodyParser())
  .handler(async (event, context) => {
    const { body, httpMethod, path } = event;
    const newTodo = new TodoModel(body as any);
    const savedTodo = await newTodo.save();
    return {
      statusCode: 200,
      body: JSON.stringify(savedTodo),
    };
  });
