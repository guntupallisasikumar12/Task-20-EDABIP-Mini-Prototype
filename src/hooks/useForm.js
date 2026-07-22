import { useState } from "react";

export default function useForm(initialValues = {}) {

    const [values, setValues] = useState(initialValues);

    const [errors, setErrors] = useState({});

    // =====================================
    // Handle Input Change
    // =====================================

    const handleChange = (e) => {

        const { name, value } = e.target;

        setValues((prev) => ({
            ...prev,
            [name]: value
        }));

    };

    // =====================================
    // Set Single Field Value
    // =====================================

    const setFieldValue = (field, value) => {

        setValues((prev) => ({
            ...prev,
            [field]: value
        }));

    };

    // =====================================
    // Reset Form
    // =====================================

    const resetForm = () => {

        setValues(initialValues);

        setErrors({});

    };

    // =====================================
    // Validation
    // =====================================

    const validate = (rules = {}) => {

        const newErrors = {};

        Object.keys(rules).forEach((field) => {

            const value = values[field];

            const fieldRules = rules[field];

            // Required
            if (
                fieldRules.required &&
                (!value || value.toString().trim() === "")
            ) {
                newErrors[field] = `${field} is required`;
                return;
            }

            // Minimum Length
            if (
                fieldRules.minLength &&
                value &&
                value.length < fieldRules.minLength
            ) {
                newErrors[field] =
                    `${field} must be at least ${fieldRules.minLength} characters`;
            }

            // Email
            if (
                fieldRules.email &&
                value &&
                !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)
            ) {
                newErrors[field] = "Invalid email address";
            }

            // Number
            if (
                fieldRules.number &&
                value &&
                isNaN(value)
            ) {
                newErrors[field] = `${field} must be a number`;
            }

        });

        setErrors(newErrors);

        return Object.keys(newErrors).length === 0;

    };

    return {

        values,

        errors,

        handleChange,

        setFieldValue,

        resetForm,

        validate

    };

}