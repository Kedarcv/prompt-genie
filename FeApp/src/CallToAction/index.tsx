import { Button, Card, Flex } from "antd";

const CallToAction = () => {
  return (
    <Card style={{ backgroundColor: "#F2F2F2", width: 800, padding: 0 }}>
      <Flex vertical align="center" justify="center">
        <p style={{ color: "#00828c", marginTop: 0 }}>
          Building with GenAI? Contact Ritchie to learn how Prompt Genie can help you generate better prompts and achieve your goals faster.
        </p>
        <Button href="mailto:chidhanda@gmail.com">
          Contact Us
        </Button>
      </Flex>
    </Card>
  );
};

export default CallToAction;
