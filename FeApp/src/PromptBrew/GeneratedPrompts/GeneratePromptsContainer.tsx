import { Divider, Flex } from "antd";
import { GenerateRefinedPromptResponse } from "src/api/apis";
import { GeneratedPromptCard } from "./GeneratedPromptCard";

export const GeneratedPromptsContainer = ({
  generatedPrompts,
}: {
  generatedPrompts: GenerateRefinedPromptResponse[];
}) => {
  return (
    <>
      <Flex vertical gap={30} style={{ maxWidth: 800 }}>
        {generatedPrompts.length > 0 ? (
          <Divider style={{ padding: "0 400px", margin: 0 }} plain />
        ) : null}
        {generatedPrompts.map((prompt) => (
          <GeneratedPromptCard prompt={prompt} key={prompt.key} />
        ))}
      </Flex>
    </>
  );
};
