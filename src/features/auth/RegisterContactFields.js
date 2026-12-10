import React from "react";
import Input from "../../presentation/components/common/Input";
import {phoneMaxLength} from "../../shared/utils/phone";

// Isian kontak di form daftar: HP, alamat, dan email.
function RegisterContactFields(props) {
  const fieldErrors = props.fieldErrors;
  const isEditable = !props.isLoading;

  return (
    <>
      <Input
        ref={props.fieldRef("UserPhoneNo")}
        label="Phone number"
        placeholder="Enter your phone number"
        value={props.phone}
        onChangeText={props.onChangePhone}
        leftIcon="phone-outline"
        required
        error={fieldErrors.UserPhoneNo}
        keyboardType="phone-pad"
        maxLength={phoneMaxLength(props.phone)}
        editable={isEditable}
      />
      <Input
        ref={props.fieldRef("UserAddress")}
        label="Address"
        placeholder="Enter your address"
        value={props.address}
        onChangeText={props.onChangeAddress}
        leftIcon="map-marker-outline"
        required
        error={fieldErrors.UserAddress}
        multiline
        editable={isEditable}
      />
      <Input
        ref={props.fieldRef("UserEmail")}
        label="Email"
        placeholder="Enter your email"
        value={props.email}
        onChangeText={props.onChangeEmail}
        leftIcon="email-outline"
        required
        error={fieldErrors.UserEmail}
        keyboardType="email-address"
        autoCapitalize="none"
        autoComplete="email"
        editable={isEditable}
      />
    </>
  );
}

export default RegisterContactFields;
