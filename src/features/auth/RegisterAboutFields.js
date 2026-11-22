import React from "react";
import Input from "../../presentation/components/common/Input";

// Isian form daftar.
function RegisterAboutFields(props) {
  const fieldErrors = props.fieldErrors;
  const isEditable = !props.isLoading;

  return (
    <>
      <Input
        label="Full name"
        placeholder="Your full name"
        value={props.name}
        onChangeText={props.onChangeName}
        leftIcon="account-outline"
        required
        error={fieldErrors.UserName}
        autoCapitalize="words"
        editable={isEditable}
      />
      <Input
        label="Email"
        placeholder="name@company.com"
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
      <Input
        label="Phone number"
        placeholder="081234567890"
        value={props.phone}
        onChangeText={props.onChangePhone}
        leftIcon="phone-outline"
        required
        error={fieldErrors.UserPhoneNo}
        keyboardType="phone-pad"
        editable={isEditable}
      />
      <Input
        label="Address"
        placeholder="Where you live"
        value={props.address}
        onChangeText={props.onChangeAddress}
        leftIcon="map-marker-outline"
        required
        error={fieldErrors.UserAddress}
        multiline
        editable={isEditable}
      />
    </>
  );
}

export default RegisterAboutFields;
