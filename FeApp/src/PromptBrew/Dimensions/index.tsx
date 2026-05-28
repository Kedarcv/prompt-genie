import { CollapseProps, Tooltip, Typography } from "antd";
import { MappedDimension } from "../types";
import { InfoCircleOutlined } from "@ant-design/icons";
import { SelectableDimension } from "./SelectableDimension";

const { Text } = Typography;

export const dimensionPanelName = "dimensions";
const dimensionsPanelLabel = (
  <Typography>
    Customize
    <Text style={{ marginLeft: 10 }} type="secondary">
      {" "}
      Prompt Attributes
    </Text>
  </Typography>
);
export const collapseDimensions = (
  selectedDimensions: MappedDimension[],
  setSelectedDimensions: React.Dispatch<
    React.SetStateAction<MappedDimension[]>
  >,
): CollapseProps["items"] => [
  {
    key: dimensionPanelName,
    label: dimensionsPanelLabel,
    children: (
      <>
        <div style={{ marginBottom: 20 }}>
          <Text type="secondary">
            Here's some AI suggestions for attributes to constrain your
            generated prompt. Please select any values you would like included.{" "}
            <Tooltip title="These optional attributes help fine-tune the generated prompts to align with your custom use case.">
              <InfoCircleOutlined />
            </Tooltip>
          </Text>
        </div>
        {selectedDimensions.map((dim: MappedDimension) => (
          <SelectableDimension
            key={dim.name}
            dim={dim}
            selectedDimensions={selectedDimensions}
            setSelectedDimensions={setSelectedDimensions}
          />
        ))}
      </>
    ),
  },
];
