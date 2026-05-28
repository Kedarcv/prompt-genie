import { MessageInstance } from "antd/es/message/interface";
import { GenerateDimensionsResponse } from "./apis";

export const onErrorHandler = (error: Error, messageApi: MessageInstance) => {
  messageApi.open({
    type: "error",
    content: error.message,
  });
};

export const transformSuggestedDimensions = (
  result: GenerateDimensionsResponse,
) =>
  Object.entries(result.dimensions).map(([name, values]) => ({
    name,
    values,
    selectedValue: "",
  }));
