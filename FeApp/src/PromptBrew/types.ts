export type FieldTypeTaskDescription = {
  taskDescription?: string;
};

export type MappedDimension = {
  name: string;
  values: string[];
  selectedValue: string;
};

export type Variable = {
  name?: string;
  description?: string;
  key: string;
};
