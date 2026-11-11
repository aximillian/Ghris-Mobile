import {useState, useCallback, useEffect} from "react";
import {Logger} from "../../../../infrastructure/logger/Logger";
import {AppError} from "../../../../infrastructure/error/AppError";
import {APP_CONSTANTS} from "../../../../shared/constants/AppConstants";

export const useRegisterViewModel = (registerUseCase, getRolesUseCase) => {
  const [state, setState] = useState({
    email: "",
    password: "",
    confirmPassword: "",
    name: "",
    phone: "",
    address: "",
    roleId: "",
    gender: true,
    signature: null,
    showPassword: false,
    showConfirmPassword: false,
    isLoading: false,
    roles: [],
    rolesLoading: true,
    rolesError: "",
    emailError: "",
    passwordError: "",
    confirmPasswordError: "",
    nameError: "",
    phoneError: "",
    addressError: "",
    roleError: "",
    signatureError: "",
    registerError: "",
  });

  // Load roles on mount
  useEffect(() => {
    loadRoles();
  }, []);

  const loadRoles = useCallback(async () => {
    Logger.info("📋 Loading roles...");
    setState(prev => ({...prev, rolesLoading: true, rolesError: ""}));

    try {
      const roles = await getRolesUseCase.execute();
      Logger.info("✅ Roles loaded:", roles.length);
      setState(prev => ({...prev, roles, rolesLoading: false}));
    } catch (error) {
      Logger.error("❌ Error loading roles:", error);
      const errorMessage =
        error instanceof AppError
          ? error.message
          : error instanceof Error
          ? error.message
          : "Failed to load role list";
      setState(prev => ({
        ...prev,
        rolesLoading: false,
        rolesError: errorMessage,
      }));
    }
  }, [getRolesUseCase]);

  const setEmail = useCallback(email => {
    setState(prev => ({...prev, email, emailError: "", registerError: ""}));
  }, []);

  const setPassword = useCallback(password => {
    setState(prev => ({
      ...prev,
      password,
      passwordError: "",
      registerError: "",
    }));
  }, []);

  const setConfirmPassword = useCallback(confirmPassword => {
    setState(prev => ({
      ...prev,
      confirmPassword,
      confirmPasswordError: "",
      registerError: "",
    }));
  }, []);

  const setName = useCallback(name => {
    setState(prev => ({...prev, name, nameError: "", registerError: ""}));
  }, []);

  const setPhone = useCallback(phone => {
    // Allow only numbers and limit to reasonable phone number length
    const cleaned = phone.replace(/[^0-9]/g, "");
    if (cleaned.length <= 15) {
      setState(prev => ({
        ...prev,
        phone: cleaned,
        phoneError: "",
        registerError: "",
      }));
    }
  }, []);

  const setAddress = useCallback(address => {
    setState(prev => ({...prev, address, addressError: "", registerError: ""}));
  }, []);

  const setRoleId = useCallback(roleId => {
    Logger.debug("👤 Role selected:", roleId);
    setState(prev => ({...prev, roleId, roleError: "", registerError: ""}));
  }, []);

  const setGender = useCallback(gender => {
    Logger.debug("⚧ Gender selected:", gender ? "Male" : "Female");
    setState(prev => ({...prev, gender, registerError: ""}));
  }, []);

  const setSignature = useCallback(base64 => {
    setState(prev => ({
      ...prev,
      signature: base64,
      signatureError: "",
      registerError: "",
    }));
  }, []);

  const clearSignature = useCallback(() => {
    setState(prev => ({...prev, signature: null, signatureError: ""}));
  }, []);

  const toggleShowPassword = useCallback(() => {
    setState(prev => ({...prev, showPassword: !prev.showPassword}));
  }, []);

  const toggleShowConfirmPassword = useCallback(() => {
    setState(prev => ({
      ...prev,
      showConfirmPassword: !prev.showConfirmPassword,
    }));
  }, []);

  const validateEmail = email => {
    if (!email.trim()) {
      setState(prev => ({...prev, emailError: "*Email is required"}));
      return false;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      setState(prev => ({...prev, emailError: "*Invalid email format"}));
      return false;
    }
    return true;
  };

  const validatePassword = password => {
    if (!password) {
      setState(prev => ({...prev, passwordError: "*Password is required"}));
      return false;
    }
    if (password.length < APP_CONSTANTS.MIN_PASSWORD_LENGTH) {
      setState(prev => ({
        ...prev,
        passwordError: `*Password must be at least ${APP_CONSTANTS.MIN_PASSWORD_LENGTH} characters`,
      }));
      return false;
    }
    return true;
  };

  const validateConfirmPassword = (password, confirmPassword) => {
    if (!confirmPassword) {
      setState(prev => ({
        ...prev,
        confirmPasswordError: "*Confirm password is required",
      }));
      return false;
    }
    if (password !== confirmPassword) {
      setState(prev => ({
        ...prev,
        confirmPasswordError: "*Passwords do not match",
      }));
      return false;
    }
    return true;
  };

  const validateName = name => {
    if (!name.trim()) {
      setState(prev => ({...prev, nameError: "*Name is required"}));
      return false;
    }
    if (name.trim().length < 3) {
      setState(prev => ({
        ...prev,
        nameError: "*Name must be at least 3 characters",
      }));
      return false;
    }
    return true;
  };

  const validatePhone = phone => {
    if (!phone.trim()) {
      setState(prev => ({...prev, phoneError: "*Phone number is required"}));
      return false;
    }
    if (phone.length < 10) {
      setState(prev => ({
        ...prev,
        phoneError: "*Phone number must be at least 10 digits",
      }));
      return false;
    }
    return true;
  };

  const validateAddress = address => {
    if (!address.trim()) {
      setState(prev => ({...prev, addressError: "*Address is required"}));
      return false;
    }
    return true;
  };

  const validateRole = roleId => {
    if (!roleId) {
      setState(prev => ({...prev, roleError: "*Role must be selected"}));
      return false;
    }
    return true;
  };

  const validateSignature = signature => {
    if (!signature) {
      setState(prev => ({...prev, signatureError: "*Signature is required"}));
      return false;
    }
    return true;
  };

  const validate = () => {
    Logger.debug("🔍 Validating registration form...");

    setState(prev => ({
      ...prev,
      emailError: "",
      passwordError: "",
      confirmPasswordError: "",
      nameError: "",
      phoneError: "",
      addressError: "",
      roleError: "",
      signatureError: "",
      registerError: "",
    }));

    const emailValid = validateEmail(state.email);
    const passwordValid = validatePassword(state.password);
    const confirmPasswordValid = validateConfirmPassword(
      state.password,
      state.confirmPassword,
    );
    const nameValid = validateName(state.name);
    const phoneValid = validatePhone(state.phone);
    const addressValid = validateAddress(state.address);
    const roleValid = validateRole(state.roleId);
    const signatureValid = validateSignature(state.signature);

    const isValid =
      emailValid &&
      passwordValid &&
      confirmPasswordValid &&
      nameValid &&
      phoneValid &&
      addressValid &&
      roleValid &&
      signatureValid;
    Logger.debug("🔍 Validation result:", isValid);
    return isValid;
  };

  const register = useCallback(async () => {
    Logger.info("📝 Register attempt for:", state.email);

    if (!validate()) {
      Logger.warn("❌ Validation failed");
      return false;
    }

    setState(prev => ({...prev, isLoading: true, registerError: ""}));

    try {
      const data = {
        email: state.email.trim().toLowerCase(),
        password: state.password,
        name: state.name.trim(),
        phone: state.phone || undefined,
        address: state.address.trim(),
        roleId: state.roleId,
        gender: state.gender,
      };

      Logger.debug("📝 Registering with data:", {
        email: data.email,
        name: data.name,
        phone: data.phone,
        address: data.address,
        roleId: data.roleId,
      });

      const result = await registerUseCase.execute(data);
      Logger.info("✅ Register success:", result.user.email);
      return true;
    } catch (error) {
      Logger.error("❌ Register error:", error);
      const errorMessage =
        error instanceof AppError
          ? error.message
          : error instanceof Error
          ? error.message
          : "An error occurred during registration";
      setState(prev => ({...prev, registerError: errorMessage}));
      return false;
    } finally {
      setState(prev => ({...prev, isLoading: false}));
    }
  }, [state, registerUseCase]);

  const resetForm = useCallback(() => {
    Logger.info("🔄 Resetting registration form");
    setState({
      email: "",
      password: "",
      confirmPassword: "",
      name: "",
      phone: "",
      address: "",
      roleId: "",
      gender: true,
      signature: null,
      showPassword: false,
      showConfirmPassword: false,
      isLoading: false,
      roles: state.roles,
      rolesLoading: false,
      rolesError: "",
      emailError: "",
      passwordError: "",
      confirmPasswordError: "",
      nameError: "",
      phoneError: "",
      addressError: "",
      roleError: "",
      signatureError: "",
      registerError: "",
    });
  }, [state.roles]);

  return {
    state,
    setEmail,
    setPassword,
    setConfirmPassword,
    setName,
    setPhone,
    setAddress,
    setRoleId,
    setGender,
    setSignature,
    clearSignature,
    toggleShowPassword,
    toggleShowConfirmPassword,
    validate,
    register,
    loadRoles,
    resetForm,
  };
};
