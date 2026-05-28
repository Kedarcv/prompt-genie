import {
  Button,
  Collapse,
  CollapseProps,
  Divider,
  Flex,
  Modal,
  Typography,
  message,
} from "antd";
import { GenerateRefinedPromptResponse } from "src/api/apis";
import { useState } from "react";
import _ from "lodash";
import { InputVariableInput } from "./InputVariableInput";
import { onErrorHandler } from "src/api/utils";
import { useTestPromptMutation } from "src/api/mutations";

const { Paragraph, Text } = Typography;

const ModelResponse = ({ modelResponse }: { modelResponse?: string }) => {
  return (
    <div style={{ marginBottom: 20 }}>
      <Divider>
        <Typography>Response</Typography>
      </Divider>
      {modelResponse ? (
        <Paragraph copyable style={{ whiteSpace: "pre-wrap" }}>
          {modelResponse}
        </Paragraph>
      ) : (
        <Text type="secondary">Run test to generate response!</Text>
      )}
    </div>
  );
};

export const TestPromptModal = ({
  modalPrompt,
  setModalPrompt,
}: {
  modalPrompt?: GenerateRefinedPromptResponse;
  setModalPrompt: React.Dispatch<
    React.SetStateAction<GenerateRefinedPromptResponse | undefined>
  >;
}) => {
  const [messageApi, contextHolder] = message.useMessage();
  const [inputVariableValues, setInputVariableValues] = useState<{
    [key: string]: string;
  }>(() => {
    const initialValue = Object.assign({}, modalPrompt?.input_variables);
    Object.keys(initialValue).forEach((key) => (initialValue[key] = ""));
    return modalPrompt?.input_variables || {};
  });
  const [modelResponse, setModelResponse] = useState("");
  const { mutate: testPromptMutate, isPending: isTestPromptPending } =
    useTestPromptMutation({
      onSuccess: setModelResponse,
      onError: (error: Error) => onErrorHandler(error, messageApi),
    });

  const handlePromptTest = () => {
    testPromptMutate({
      input_variables: inputVariableValues,
      prompt: modalPrompt?.refined_prompt || "",
    });
  };

  const handleModalClose = () => {
    setModalPrompt(undefined);
    setModelResponse("");
    setInputVariableValues({});
  };

  const items: CollapseProps["items"] = [
    {
      key: "1",
      label: "Test Prompt",
      children: (
        <Typography style={{ whiteSpace: "pre-wrap" }}>
          {modalPrompt?.refined_prompt}
        </Typography>
      ),
    },
  ];

  return (
    <Modal
      title={`${_.startCase(
        modalPrompt?.prompt_style.toLowerCase().replace(/_/g, " "),
      )} Prompt`}
      open={Boolean(modalPrompt)}
      onCancel={handleModalClose}
      onOk={handleModalClose}
      destroyOnClose
      width={800}
      footer={null}
    >
      {contextHolder}
      <Flex gap={20} vertical>
        <Collapse style={{ marginTop: 20 }} items={items} />
        {Object.keys(modalPrompt?.input_variables || {}).length > 0 ? (
          <Divider>
            <Typography>Variables</Typography>
          </Divider>
        ) : null}
        {Object.keys(modalPrompt?.input_variables || {}).map((name) => (
          <InputVariableInput
            name={name}
            key={name}
            inputVariableValues={inputVariableValues}
            modalPrompt={modalPrompt}
            setInputVariableValues={setInputVariableValues}
          />
        ))}
        <div>
          <Button
            type="primary"
            loading={isTestPromptPending}
            onClick={handlePromptTest}
          >
            Test Prompt
          </Button>
        </div>
        <ModelResponse modelResponse={modelResponse} />
      </Flex>
    </Modal>
  );
};
