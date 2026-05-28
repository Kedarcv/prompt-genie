import { Col, Row } from "antd";
import { Input } from "antd";
import { GenerateRefinedPromptResponse } from "src/api/apis";

const { TextArea } = Input;

export const InputVariableInput = ({
  name,
  inputVariableValues,
  modalPrompt,
  setInputVariableValues,
}: {
  name: string;
  inputVariableValues: { [key: string]: string };
  modalPrompt?: GenerateRefinedPromptResponse;
  setInputVariableValues: React.Dispatch<
    React.SetStateAction<{
      [key: string]: string;
    }>
  >;
}) => {
  const handleInputChange = (name: string, value: string) => {
    setInputVariableValues({
      ...inputVariableValues,
      [name]: value,
    });
  };
  return (
    <Row key={name} align="top" gutter={40}>
      <Col span={8}>{name}</Col>
      <Col span={16}>
        <TextArea
          autoSize
          onChange={(e) => handleInputChange(name, e.target.value)}
          placeholder={modalPrompt?.input_variables[name]}
          value={inputVariableValues[name]}
        />
      </Col>
    </Row>
  );
};
