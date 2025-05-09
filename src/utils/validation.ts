interface ValidationRule {
  min?: number;
  max?: number;
  required?: boolean;
  pattern?: RegExp;
  message?: string;
}

interface ValidationRules {
  [key: string]: ValidationRule;
}

type FormValues = {
  [key: string]: string | number | undefined;
};

export const validateForm = (values: FormValues, rules: ValidationRules) => {
  const errors: Record<string, string> = {};

  Object.entries(values).forEach(([key, value]) => {
    const rule = rules[key];
    if (!rule) return;

    if (rule.required && !value) {
      errors[key] = rule.message || `${key} alanı zorunludur`;
      return;
    }

    if (typeof value === 'number') {
      if (rule.min !== undefined && value < rule.min) {
        errors[key] = rule.message || `${key} en az ${rule.min} olmalıdır`;
      }
      if (rule.max !== undefined && value > rule.max) {
        errors[key] = rule.message || `${key} en fazla ${rule.max} olmalıdır`;
      }
    }

    if (typeof value === 'string' && rule.pattern && !rule.pattern.test(value)) {
      errors[key] = rule.message || `${key} geçerli bir değer değil`;
    }
  });

  return errors;
};

export const onboardingValidationRules: ValidationRules = {
  height: {
    min: 100,
    max: 250,
    required: true,
    message: 'Boy 100-250 cm arasında olmalıdır'
  },
  weight: {
    min: 30,
    max: 300,
    required: true,
    message: 'Kilo 30-300 kg arasında olmalıdır'
  },
  waterTarget: {
    min: 0,
    max: 5000,
    required: true,
    message: 'Su hedefi 0-5000 ml arasında olmalıdır'
  },
  age: {
    min: 13,
    max: 120,
    required: true,
    message: 'Yaş 13-120 arasında olmalıdır'
  }
}; 