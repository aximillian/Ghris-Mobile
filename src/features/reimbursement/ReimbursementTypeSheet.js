import React from "react";
import OptionSheet from "../../presentation/components/common/OptionSheet";

export default function ReimbursementTypeSheet(props) {
  return (
    <OptionSheet
      visible={props.visible}
      title="Type"
      options={props.types.map(type => ({key: type.id, label: type.name}))}
      selected={props.selectedId}
      disabled={props.disabled}
      onSelect={key =>
        props.onChoose(props.types.find(type => type.id === key))
      }
      onClose={props.onClose}
    />
  );
}
