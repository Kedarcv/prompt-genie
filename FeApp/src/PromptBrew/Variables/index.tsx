import { CollapseProps, Typography } from "antd";
import { Variable } from "../types";
import { InputVariablesContainer } from "./InputVariablesContainer";

const { Text } = Typography;

export const variablesPanelName = "variables";
const variablePanelLabel = (
  <Typography>
    Advanced
    <Text style={{ marginLeft: 10 }} type="secondary">
      {" "}
      Variable Inputs
    </Text>
  </Typography>
);
export const collapseVariables = (
  inputVariables: Variable[],
  setInputVariables: React.Dispatch<React.SetStateAction<Variable[]>>,
): CollapseProps["items"] => [
  {
    key: variablesPanelName,
    label: variablePanelLabel,
    children: (
      <InputVariablesContainer
        inputVariables={inputVariables}
        setInputVariables={setInputVariables}
      />
    ),
  },
];
