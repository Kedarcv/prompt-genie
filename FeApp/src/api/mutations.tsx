import { useMutation } from "@tanstack/react-query";
import {
  FieldTypeTaskDescription,
  GenerateDimensionsResponse,
  GenerateRefinedPromptPayload,
  GenerateRefinedPromptResponse,
  PromptStyleType,
  QueryKeys,
  TestPromptPayload,
  generateDimensionsMutationFn,
  generateRefinedPrompts,
  testPromptMutationFn,
} from "./apis";

export const useGenerateDimensionsMutation = ({
  onSuccess,
  onError,
}: {
  onSuccess:
    | ((
        data: GenerateDimensionsResponse,
        variables: FieldTypeTaskDescription,
        context: unknown,
      ) => unknown)
    | undefined;
  onError?: (error: Error) => void;
}) => {
  return useMutation({
    mutationKey: [QueryKeys.generateDimensions],
    mutationFn: generateDimensionsMutationFn,
    onSuccess,
    onError,
  });
};

export const useRefinePromptMutation = ({
  onSuccess,
  onError,
}: {
  onSuccess?: (
    data: GenerateRefinedPromptResponse[],
    variables: {
      promptStyles: PromptStyleType[];
      inputs: GenerateRefinedPromptPayload;
    },
    context: unknown,
  ) => unknown;
  onError?: (error: Error) => void;
}) => {
  return useMutation({
    mutationKey: [QueryKeys.generateRefinedPrompt],
    mutationFn: generateRefinedPrompts,
    onSuccess,
    onError,
  });
};

export const useTestPromptMutation = ({
  onSuccess,
  onError,
}: {
  onSuccess?: (
    data: string,
    variables: TestPromptPayload,
    context: unknown,
  ) => unknown;
  onError?: (error: Error) => void;
}) => {
  return useMutation({
    mutationKey: [QueryKeys.testPrompt],
    mutationFn: testPromptMutationFn,
    onSuccess,
    onError,
  });
};
