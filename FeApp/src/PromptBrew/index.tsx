import { useEffect, useState } from "react";
import { Button, Collapse, Flex, Form, message } from "antd";
import { GenerateRefinedPromptResponse } from "../api/apis";
import { InputVariablesInitialState } from "./Variables/InputVariablesContainer.tsx";
import { GeneratedPromptsContainer } from "./GeneratedPrompts/GeneratePromptsContainer.tsx";
import {
  useGenerateDimensionsMutation,
  useRefinePromptMutation,
} from "src/api/mutations.tsx";

import { translateInputVariables } from "./utils.ts";
import {
  FieldTypeTaskDescription,
  MappedDimension,
  Variable,
} from "./types.ts";
import { onErrorHandler, transformSuggestedDimensions } from "src/api/utils.ts";
import { TaskDescription } from "./TaskDescription/index.tsx";
import { collapseDimensions, dimensionPanelName } from "./Dimensions/index.tsx";
import { collapseVariables, variablesPanelName } from "./Variables/index.tsx";

const PromptGenie = () => {
  const [messageApi, contextHolder] = message.useMessage();
  const [selectedDimensions, setSelectedDimensions] = useState<
    MappedDimension[]
  >([]);
  const [inputVariables, setInputVariables] = useState<Variable[]>([
    InputVariablesInitialState(),
  ]);
  const [form] = Form.useForm();
  const [canGeneratePrompts, setCanGeneratePrompts] = useState(false);
  const [selectPrompt, setRequestedPrompt] = useState("");
  const [generatedPrompts, setGeneratedPrompts] = useState<
    GenerateRefinedPromptResponse[]
  >([]);

  const {
    mutate: generateDimensionsMutate,
    isPending: generateDimensionsPending,
  } = useGenerateDimensionsMutation({
    onSuccess: (result) => {
      const suggestedDimensions = transformSuggestedDimensions(result);
      setSelectedDimensions(suggestedDimensions);
      setRequestedPrompt(result.prompt);
    },
    onError: (error: Error) => onErrorHandler(error, messageApi),
  });

  const { mutate: refinePromptMutate, isPending: isRefinePromptPending } =
    useRefinePromptMutation({
      onSuccess: (result) => setGeneratedPrompts(result),
      onError: (error: Error) => onErrorHandler(error, messageApi),
    });

  const values = Form.useWatch([], form);

  useEffect(() => {
    form
      .validateFields({ validateOnly: true })
      .then(() => setCanGeneratePrompts(true))
      .catch(() => setCanGeneratePrompts(false));
  }, [form, values]);

  const handleGenerateDimensions = (
    taskDescription: FieldTypeTaskDescription,
  ) => {
    setSelectedDimensions([]);
    setInputVariables([InputVariablesInitialState()]);
    setGeneratedPrompts([]);
    generateDimensionsMutate(taskDescription);
  };

  const handleGenerateRefinedPrompt = () => {
    setGeneratedPrompts([]);
    const dimensions = {};
    selectedDimensions.forEach((dim) => {
      if (dim.selectedValue !== "") {
        Object.assign(dimensions, { [dim.name]: dim.selectedValue });
      }
    });

    refinePromptMutate({
      promptStyles: [
        "SIMPLE",
        "ZERO_SHOT_CHAIN_OF_THOUGHT",
        "FEW_SHOT_CHAIN_OF_THOUGHT",
        "ASSUMED_EXPERTISE",
      ],
      inputs: {
        prompt: selectPrompt,
        dimensions: dimensions,
        input_variables: translateInputVariables(inputVariables),
      },
    });
  };

  const [dimensionsVisiblePane, setDimensionsVisiblePane] = useState([
    dimensionPanelName,
  ]);
  const [variablesVisiblePane, setVariablesVisiblePane] = useState([
    variablesPanelName,
  ]);
  const collapseBothPanels = () => {
    setDimensionsVisiblePane([]);
    setVariablesVisiblePane([]);
  };

  return (
    <Flex vertical align="center" justify="center" gap={30}>
      {contextHolder}
      <TaskDescription
        handleGenerateDimensions={handleGenerateDimensions}
        generateDimensionsPending={generateDimensionsPending}
      />
      {/* 2nd form starts here  TODO: break into separate components */}
      {selectedDimensions.length > 0 ? (
        <>
          <Form form={form}>
            <Flex align="center" vertical gap={30}>
              <Collapse
                style={{ width: 800 }}
                items={collapseDimensions(
                  selectedDimensions,
                  setSelectedDimensions,
                )}
                defaultActiveKey={[dimensionPanelName]}
                activeKey={dimensionsVisiblePane}
                onChange={() =>
                  setDimensionsVisiblePane(
                    dimensionsVisiblePane.length == 1
                      ? []
                      : [dimensionPanelName],
                  )
                }
              />
              <Collapse
                style={{ width: 800 }}
                items={collapseVariables(inputVariables, setInputVariables)}
                defaultActiveKey={[variablesPanelName]}
                activeKey={variablesVisiblePane}
                onChange={() =>
                  setVariablesVisiblePane(
                    variablesVisiblePane.length == 1
                      ? []
                      : [variablesPanelName],
                  )
                }
              />
              <Form.Item style={{ marginBottom: 0 }}>
                <Button
                  type="primary"
                  htmlType="submit"
                  disabled={!canGeneratePrompts}
                  onClick={() => {
                    collapseBothPanels();
                    handleGenerateRefinedPrompt();
                  }}
                  loading={isRefinePromptPending}
                >
                  Generate Prompts
                </Button>
              </Form.Item>
            </Flex>
          </Form>
          <GeneratedPromptsContainer generatedPrompts={generatedPrompts} />
        </>
      ) : null}
    </Flex>
  );
};

export default PromptGenie;
