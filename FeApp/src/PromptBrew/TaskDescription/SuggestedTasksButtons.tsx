import { Button, Flex, Typography } from "antd";

const { Text } = Typography;

const SUGGESTED_TASKS = [
  "Write a LinkedIn post from a blog article",
  "Create product announcements from PRDs",
  "Create an email from a set of notes",
];

const SampleTaskButton = ({
  handleSuggestionClick,
  suggestion,
}: {
  handleSuggestionClick: (suggestion: string) => void;
  suggestion: string;
}) => {
  return (
    <Button onClick={() => handleSuggestionClick(suggestion)}>
      <Text type="secondary">{suggestion}</Text>
    </Button>
  );
};

const SampleTasksButtons = ({
  handleSuggestionClick,
}: {
  handleSuggestionClick: (suggestion: string) => void;
}) => {
  return (
    <Flex align="center" style={{ width: 800, marginTop: 5 }} gap={5} wrap>
      {SUGGESTED_TASKS.map((suggestion) => (
        <SampleTaskButton
          key={suggestion}
          handleSuggestionClick={handleSuggestionClick}
          suggestion={suggestion}
        />
      ))}
    </Flex>
  );
};

export default SampleTasksButtons;
