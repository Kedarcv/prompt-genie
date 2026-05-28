import { v4 as uuidv4 } from "uuid";
import { Button, Flex, Input, Typography, Col, Row, Tooltip, Form } from "antd";
import { InfoCircleOutlined, PlusOutlined } from "@ant-design/icons";
import { Variable } from "../types";

const { Text } = Typography;

export const InputVariablesInitialState = (): Variable => {
  return {
    name: undefined,
    description: undefined,
    key: uuidv4(),
  };
};

export const InputVariablesContainer = ({
  inputVariables,
  setInputVariables,
}: {
  inputVariables: Variable[];
  setInputVariables: React.Dispatch<React.SetStateAction<Variable[]>>;
}) => {
  const handleAppendVariable = () => {
    setInputVariables([...inputVariables, InputVariablesInitialState()]);
  };
  const handleInputFieldChange = (updatedVariable: Variable) => {
    const variables = inputVariables.map((value) => {
      if (value.key === updatedVariable.key) {
        return updatedVariable;
      }
      return value;
    });
    setInputVariables(variables);
  };
  return (
    <Flex vertical gap={10} align="start">
      <Text type="secondary">
        Include placeholders for inputs that you will manually provide to the
        model (e.g., a blog URL or set of notes){" "}
        <Tooltip title="Both the variable name and description are required.  Prompt Genie will insert these variables as placeholders into the generated prompts">
          <InfoCircleOutlined />
        </Tooltip>
      </Text>
      {inputVariables.map((variable) => {
        return (
          <Row key={variable.key} style={{ width: "100%" }} gutter={20}>
            <Col flex={1}>
              <Form.Item
                name={variable.key}
                rules={[
                  {
                    pattern: /^[a-zA-Z_]+$/g,
                    message: "Only letters and underscores.",
                  },
                ]}
              >
                <Input
                  placeholder="Variable name"
                  onChange={(event) =>
                    handleInputFieldChange({
                      ...variable,
                      name: event.target.value,
                    })
                  }
                  value={variable.name}
                />
              </Form.Item>
            </Col>
            <Col flex={20}>
              <Input
                placeholder="Description"
                style={{ width: "60%" }}
                onChange={(event) =>
                  handleInputFieldChange({
                    ...variable,
                    description: event.target.value,
                  })
                }
                value={variable.description}
              />
            </Col>
          </Row>
        );
      })}
      <Button
        type="default"
        icon={<PlusOutlined />}
        onClick={handleAppendVariable}
      >
        Add Variable
      </Button>
    </Flex>
  );
};
