import { Dispatch, SetStateAction } from "react";
import { Flex, Select, Typography } from "antd";
import { MappedDimension } from "../types";
import _ from "lodash";

export const SelectableDimension = ({
  dim,
  setSelectedDimensions,
  selectedDimensions,
}: {
  dim: MappedDimension;
  setSelectedDimensions: Dispatch<SetStateAction<MappedDimension[]>>;
  selectedDimensions: MappedDimension[];
}) => {
  const { values, name } = dim;
  const items = _.sortBy(
    values.map((value) => ({
      value,
      label: value,
    })),
    ["label"],
  );

  const handleSelect = (selectedValue: string) => {
    const updatedDimensions = selectedDimensions.map((d) => {
      if (d.name === dim.name) {
        return {
          ...d,
          selectedValue: selectedValue,
        };
      } else {
        return d;
      }
    });
    setSelectedDimensions(updatedDimensions);
  };

  return (
    <Flex gap={7} style={{ marginBottom: 20 }}>
      <Typography style={{ width: 220 }}>{name}</Typography>
      <Select
        allowClear
        style={{ width: 400 }}
        onChange={handleSelect}
        options={items}
        placeholder={`Select ${name}...`}
      />
    </Flex>
  );
};
