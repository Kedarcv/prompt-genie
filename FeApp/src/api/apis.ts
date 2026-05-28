import { v4 as uuidv4 } from "uuid";

export enum QueryKeys {
  "testPrompt",
  "generateRefinedPrompt",
  "generateDimensions",
}

type DimensionsType = { [key: string]: string };
type InputVariablesType = { [key: string]: string };
export type PromptStyleType =
  | "SIMPLE"
  | "ZERO_SHOT_CHAIN_OF_THOUGHT"
  | "FEW_SHOT_CHAIN_OF_THOUGHT"
  | "ASSUMED_EXPERTISE";

export type FieldTypeTaskDescription = {
  taskDescription?: string;
};
export type GenerateDimensionsResponse = {
  prompt: string;
  dimensions: { [key: string]: string[] };
};

export type GenerateRefinedPromptPayload = {
  prompt: string;
  dimensions: DimensionsType;
  input_variables: InputVariablesType;
  prompt_style?: PromptStyleType;
};

export type GenerateRefinedPromptResponse = {
  refined_prompt: string;
  input_variables: InputVariablesType;
  key: string;
  prompt_style: PromptStyleType;
};

export type TestPromptPayload = {
  prompt: string;
  input_variables: InputVariablesType;
};

const promptBrewPath = "promptbrew";

const commonHeaders = {
  "Content-type": "application/json",
};

const baseUrl: string = import.meta.env.DEV
  ? `http://localhost:8000/${promptBrewPath}`
  : `/${promptBrewPath}`;

export const generateDimensionsMutationFn = async (
  inputs: FieldTypeTaskDescription,
): Promise<GenerateDimensionsResponse> => {
  const response = await fetch(`${baseUrl}/generate-dimensions`, {
    body: JSON.stringify({ prompt: inputs.taskDescription }),
    method: "POST",
    headers: commonHeaders,
  });
  return await response.json();
};

export const generateRefinedPrompt = async (
  inputs: GenerateRefinedPromptPayload,
): Promise<GenerateRefinedPromptResponse> => {
  const response = await fetch(`${baseUrl}/generate-refined-prompt`, {
    body: JSON.stringify(inputs),
    method: "POST",
    headers: commonHeaders,
  });
  const res = await response.json();
  return { ...res, key: uuidv4() };
};

export const generateRefinedPrompts = async ({
  inputs,
  promptStyles,
}: {
  promptStyles: PromptStyleType[];
  inputs: GenerateRefinedPromptPayload;
}): Promise<GenerateRefinedPromptResponse[]> => {
  const promises = promptStyles.map((promptStyle) =>
    generateRefinedPrompt({
      ...inputs,
      prompt_style: promptStyle,
    }),
  );
  return await Promise.all(promises);
};

export const testPromptMutationFn = async (
  inputs: TestPromptPayload,
): Promise<string> => {
  const response = await fetch(`${baseUrl}/test-prompt`, {
    body: JSON.stringify(inputs),
    method: "POST",
    headers: commonHeaders,
  });
  return await response.json();
};
