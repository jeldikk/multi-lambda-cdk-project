import { APIGatewayProxyEvent, APIGatewayProxyResult } from "aws-lambda";
import { Tracer } from "@aws-lambda-powertools/tracer";
import middy from "@middy/core";
import { config } from "./config";
import { logger } from "./logger";
import inputOutputLogger from "@middy/input-output-logger";
import httpHeaderNormalizer from "@middy/http-header-normalizer";
import httpJsonBodyParser from "@middy/http-json-body-parser";
import { TodoModel } from "./models";

const tracer = new Tracer();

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
    const segment = tracer.getSegment();

    const handlerSegment = segment?.addNewSubsegment("create-todo-handler");
    tracer.setSegment(handlerSegment!);

    tracer.annotateColdStart();
    tracer.addServiceNameAnnotation();

    tracer.putAnnotation("AWS Request ID", context.awsRequestId);

    const newTodo = new TodoModel(body as any);
    const savedTodo = await newTodo.save();
    let response = {
      statusCode: 200,
      body: JSON.stringify(savedTodo),
    };

    handlerSegment?.close();

    return response;
  });
