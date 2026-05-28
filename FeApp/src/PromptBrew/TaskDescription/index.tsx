import { Button, Flex, Form } from "antd";
import { FieldTypeTaskDescription } from "../types";
import TextArea from "antd/es/input/TextArea";
import SampleTasksButtons from "./SuggestedTasksButtons";

export const TaskDescription = ({
  handleGenerateDimensions,
  generateDimensionsPending,
}: {
  handleGenerateDimensions: (taskDescription: FieldTypeTaskDescription) => void;
  generateDimensionsPending: boolean;
}) => {
  const [form] = Form.useForm();

  const handleSuggestionClick = (suggestion: string) => {
    form.setFieldValue("taskDescription", suggestion);
    form.validateFields();
    handleGenerateDimensions({
      taskDescription: form.getFieldValue("taskDescription"),
    });
  };

  return (
    <Form
      name="attributes-gen"
      form={form}
      initialValues={{ remember: true }}
      onFinish={(values: FieldTypeTaskDescription) => {
        handleGenerateDimensions(values);
      }}
      autoComplete="off"
    >
      <Flex align="center" vertical>
        <div style={{ width: 800 }}>
          <Form.Item
            name="taskDescription"
            style={{ marginBottom: 0 }}
            hasFeedback
            rules={[{ required: true, message: <></> }]}
          >
            <TextArea
              style={{ padding: 10 }}
              placeholder='Task description (eg. "I want to write short stories..")'
              autoSize={{ minRows: 4, maxRows: 6 }}
            />
          </Form.Item>
        </div>
        <Form.Item>
          <SampleTasksButtons handleSuggestionClick={handleSuggestionClick} />
        </Form.Item>
        <Form.Item>
          <Button
            type="primary"
            htmlType="submit"
            loading={generateDimensionsPending}
          >
            Generate Attributes
          </Button>
        </Form.Item>
      </Flex>
    </Form>
  );
};
