import { Flex, Typography } from "antd";

import PromptGenie from "./PromptBrew";
import InformationSection from "./InformationSection";
import Logo from "./logo.png";

function App() {
  return (
    <>
      <Flex justify="space-between">
        <img src={Logo} style={{ width: 300 }} />
      </Flex>
      <Flex vertical align="center" style={{ width: "100vw" }}>
        <Flex
          gap={20}
          wrap
          vertical
          align="center"
          justify="center"
          style={{ width: "100%", margin: "0 40px" }}
        >
          <Flex align="center" justify="center">
            <Typography.Title
              style={{
                color: "#333e47",
                letterSpacing: "-0.7px",
                fontWeight: "bold",
                marginTop: 20,
              }}
            >
              Prompt Genie
            </Typography.Title>
          </Flex>
          <PromptGenie />
          <InformationSection />
        </Flex>
      </Flex>
    </>
  );
}

export default App;
