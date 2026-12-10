import React, {useState} from "react";
import SelectField from "../../presentation/components/common/SelectField";
import OptionSheet from "../../presentation/components/common/OptionSheet";

function LeaveTypeField(props) {
  const [showSheet, setShowSheet] = useState(false);
  return (
    <>
      <SelectField
        ref={props.fieldRef}
        label="Leave type"
        required
        value={props.typeName}
        placeholder="Choose a leave type"
        error={props.error}
        disabled={props.isSending}
        expanded={showSheet}
        onPress={() => setShowSheet(true)}
      />
      <OptionSheet
        visible={showSheet && !props.isSending}
        title="Leave type"
        options={props.leaveTypes.map(type => ({
          key: type.id,
          label: type.name,
        }))}
        selected={props.typeId}
        disabled={props.isSending}
        onSelect={key =>
          props.onChoose(props.leaveTypes.find(type => type.id === key))
        }
        onClose={() => setShowSheet(false)}
      />
    </>
  );
}
export default LeaveTypeField;
