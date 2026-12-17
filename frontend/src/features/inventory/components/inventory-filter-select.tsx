"use client";

import { useId } from "react";

import { Label } from "@/components/ui/label";

import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

interface InventoryFilterSelectProps<T extends string> {
  label: string;

  value: T;

  options: {
    label: string;
    value: T;
  }[];

  onValueChange: (value: T) => void;
}

export default function InventoryFilterSelect<T extends string>({
  label,
  value,
  options,
  onValueChange,
}: InventoryFilterSelectProps<T>) {
  const id = useId();

  return (
    <div className="min-w-0 space-y-2">
      <Label htmlFor={id} className="text-xs font-medium">
        {label}
      </Label>

      <Select
        value={value}
        onValueChange={(nextValue) => {
          const option = options.find((item) => item.value === nextValue);

          if (option) {
            onValueChange(option.value);
          }
        }}
      >
        <SelectTrigger id={id} className="w-full min-w-0">
          <SelectValue />
        </SelectTrigger>

        <SelectContent
          position="popper"
          className="
            max-w-[calc(100vw-2rem)]
          "
        >
          {options.map((option) => (
            <SelectItem key={option.value} value={option.value}>
              {option.label}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    </div>
  );
}
