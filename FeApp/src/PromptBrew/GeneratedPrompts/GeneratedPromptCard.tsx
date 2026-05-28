import { InfoCircleOutlined } from "@ant-design/icons";
import { Button, Card, Col, Flex, Row, Tooltip, Typography } from "antd";
import Paragraph from "antd/es/typography/Paragraph";
import _ from "lodash";
import { useState } from "react";

import { GenerateRefinedPromptResponse } from "src/api/apis";
import { TestPromptModal } from "./TestModalPrompt";

const { Text } = Typography;

const infoText = {
  SIMPLE: "Standard instructional prompt",
  ZERO_SHOT_CHAIN_OF_THOUGHT:
    "Instructional prompt to return complex reasoning steps",
  FEW_SHOT_CHAIN_OF_THOUGHT:
    "Instructional prompt to return complex reasoning steps with reference examples",
  ASSUMED_EXPERTISE:
    "Instructional prompt that constrains the LLM to be an assumed expert",
};

export const GeneratedPromptCard = ({
  prompt,
}: {
  prompt: GenerateRefinedPromptResponse;
}) => {
  const [modalPrompt, setModalPrompt] =
    useState<GenerateRefinedPromptResponse>();
  const handleOpenModal = (prompt: GenerateRefinedPromptResponse) => {
    setModalPrompt(prompt);
  };
  return (
    <Flex key={prompt.key}>
      <TestPromptModal
        modalPrompt={modalPrompt}
        setModalPrompt={setModalPrompt}
      />
      <Card
        style={{ minHeight: 200, width: 800 }}
        title={
          <Row align="middle">
            <Col span={12}>
              <Text style={{ textWrap: "pretty" }}>
                {_.startCase(
                  prompt.prompt_style.toLowerCase().replace(/_/g, " "),
                )}{" "}
                Prompt
                {infoText[prompt.prompt_style] ? (
                  <Tooltip title={infoText[prompt.prompt_style]}>
                    <InfoCircleOutlined style={{ marginLeft: 4 }} />
                  </Tooltip>
                ) : null}
              </Text>
            </Col>
            <Col span={8} offset={4}>
              <Flex justify="end">
                <Button onClick={() => handleOpenModal(prompt)}>
                  Test Prompt
                </Button>
              </Flex>
            </Col>
          </Row>
        }
      >
        <Paragraph
          style={{ whiteSpace: "pre-wrap" }}
          ellipsis={{ rows: 8, expandable: true }}
          copyable
        >
          {prompt.refined_prompt}
        </Paragraph>
      </Card>
    </Flex>
  );
};
