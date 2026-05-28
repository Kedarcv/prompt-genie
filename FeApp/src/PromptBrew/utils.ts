import _ from "lodash";

import { GenerateRefinedPromptPayload } from "src/api/apis";
import { Variable } from "./types";

export const translateInputVariables = (
  userData: Variable[],
): GenerateRefinedPromptPayload["input_variables"] => {
  const nonEmptyVariables = userData.filter(
    (value) => !_.isEmpty(value.name) && !_.isEmpty(value.description),
  );
  const apiVariables = {};
  nonEmptyVariables.forEach((variable) =>
    Object.assign(apiVariables, {
      [variable.name || ""]: variable.description,
    }),
  );
  return apiVariables;
};
