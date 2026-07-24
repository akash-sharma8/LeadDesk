'use client';

import { useState } from 'react';
import Link from 'next/link';
import styles from './page.module.css';

export default function Home() {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    budgetRange: '',
    message: '',
  });

  const [errors, setErrors] = useState({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);
  const [submitError, setSubmitError] = useState('');

  // Individual client-side validation logic
  const validateField = (name, value) => {
    let error = '';
    
    if (name === 'name') {
      if (!value.trim()) {
        error = 'Name is required';
      } else if (value.trim().length < 2) {
        error = 'Name must be at least 2 characters';
      } else if (value.trim().length > 100) {
        error = 'Name cannot exceed 100 characters';
      }
    }
    
    if (name === 'email') {
      const emailRegex = /^\w+([\.-]?\w+)*@\w+([\.-]?\w+)*(\.\w{2,3})+$/;
      if (!value.trim()) {
        error = 'Email is required';
      } else if (!emailRegex.test(value.trim())) {
        error = 'Please enter a valid email address';
      }
    }
    
    if (name === 'budgetRange') {
      if (!value) {
        error = 'Please select a budget range';
      }
    }
    
    if (name === 'message') {
      if (!value.trim()) {
        error = 'Message is required';
      } else if (value.trim().length < 10) {
        error = 'Message must be at least 10 characters';
      } else if (value.trim().length > 2000) {
        error = 'Message cannot exceed 2000 characters';
      }
    }

    setErrors((prev) => ({
      ...prev,
      [name]: error,
    }));

    return error;
  };

  const handleBlur = (e) => {
    const { name, value } = e.target;
    validateField(name, value);
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
    
    // Clear errors when user types or corrects
    if (errors[name]) {
      setErrors((prev) => ({
        ...prev,
        [name]: '',
      }));
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitError('');

    // Run client side validation for all fields
    const newErrors = {};
    Object.keys(formData).forEach((key) => {
      const error = validateField(key, formData[key]);
      if (error) {
        newErrors[key] = error;
      }
    });

    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      return;
    }

    setIsSubmitting(true);

    try {
      const res = await fetch('/api/leads', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(formData),
      });

      const data = await res.json();

      if (!res.ok) {
        // Map backend validation errors directly to fields if available
        if (data.errors) {
          setErrors(data.errors);
        } else {
          setSubmitError(data.error || 'Something went wrong. Please try again.');
        }
      } else {
        setIsSuccess(true);
        setFormData({
          name: '',
          email: '',
          budgetRange: '',
          message: '',
        });
      }
    } catch (err) {
      console.error('Submission failed:', err);
      setSubmitError('Connection failed. Please check if database is running.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleReset = () => {
    setIsSuccess(false);
    setErrors({});
    setSubmitError('');
  };

  return (
    <div className={styles.wrapper}>
      <div className={styles.container}>
        {/* Left Side: Marketing Pitch */}
        <div className={styles.hero}>
          <span className={styles.badge}>LEADDESK MINI</span>
          <h1 className={styles.title}>
            Grow your pipeline <br />
            <span className={styles.titleHighlight}>in real-time.</span>
          </h1>
          <p className={styles.subtitle}>
            Capture high-intent leads instantly. Design customized client inquiries, validate entries, and view submissions from our premium dashboard.
          </p>
          <ul className={styles.features}>
            <li className={styles.featureItem}>
              <span className={styles.featureIcon}>✓</span>
              <span>Client & server-side validation layers</span>
            </li>
            <li className={styles.featureItem}>
              <span className={styles.featureIcon}>✓</span>
              <span>Postgres / MongoDB integration</span>
            </li>
            <li className={styles.featureItem}>
              <span className={styles.featureIcon}>✓</span>
              <span>Instant admin pipeline toggles</span>
            </li>
          </ul>
          <Link href="/admin" className={styles.navLink}>
            Go to Admin Dashboard →
          </Link>
        </div>

        {/* Right Side: Lead Capture Form */}
        <div className={styles.formContainer}>
          <div className={styles.formCard}>
            {!isSuccess ? (
              <>
                <h2 className={styles.formTitle}>Get in Touch</h2>
                <p className={styles.formSubtitle}>Submit your project requirements to get started.</p>
                
                {submitError && (
                  <div className={`${styles.formAlert} ${styles.alertError}`}>
                    <span>⚠️</span> {submitError}
                  </div>
                )}

                <form onSubmit={handleSubmit} className={styles.form} noValidate>
                  {/* Name field */}
                  <div className={styles.formGroup}>
                    <label htmlFor="name" className={styles.label}>Full Name</label>
                    <input
                      type="text"
                      id="name"
                      name="name"
                      value={formData.name}
                      onChange={handleChange}
                      onBlur={handleBlur}
                      className={`${styles.input} ${errors.name ? styles.inputError : ''}`}
                      placeholder="Jane Doe"
                      disabled={isSubmitting}
                      required
                    />
                    {errors.name && <span className={styles.errorLabel}>{errors.name}</span>}
                  </div>

                  {/* Email field */}
                  <div className={styles.formGroup}>
                    <label htmlFor="email" className={styles.label}>Email Address</label>
                    <input
                      type="email"
                      id="email"
                      name="email"
                      value={formData.email}
                      onChange={handleChange}
                      onBlur={handleBlur}
                      className={`${styles.input} ${errors.email ? styles.inputError : ''}`}
                      placeholder="jane@example.com"
                      disabled={isSubmitting}
                      required
                    />
                    {errors.email && <span className={styles.errorLabel}>{errors.email}</span>}
                  </div>

                  {/* Budget range field */}
                  <div className={styles.formGroup}>
                    <label htmlFor="budgetRange" className={styles.label}>Budget Range</label>
                    <select
                      id="budgetRange"
                      name="budgetRange"
                      value={formData.budgetRange}
                      onChange={handleChange}
                      onBlur={handleBlur}
                      className={`${styles.select} ${errors.budgetRange ? styles.inputError : ''}`}
                      disabled={isSubmitting}
                      required
                    >
                      <option value="" disabled hidden>Select budget...</option>
                      <option value="< $5k">&lt; $5k</option>
                      <option value="$5k - $10k">$5k - $10k</option>
                      <option value="$10k - $20k">$10k - $20k</option>
                      <option value="$20k+">$20k+</option>
                    </select>
                    {errors.budgetRange && <span className={styles.errorLabel}>{errors.budgetRange}</span>}
                  </div>

                  {/* Message field */}
                  <div className={styles.formGroup}>
                    <label htmlFor="message" className={styles.label}>Project details</label>
                    <textarea
                      id="message"
                      name="message"
                      value={formData.message}
                      onChange={handleChange}
                      onBlur={handleBlur}
                      className={`${styles.textarea} ${errors.message ? styles.inputError : ''}`}
                      placeholder="Tell us about your project requirements..."
                      disabled={isSubmitting}
                      required
                    ></textarea>
                    {errors.message && <span className={styles.errorLabel}>{errors.message}</span>}
                  </div>

                  {/* Submit Button */}
                  <button
                    type="submit"
                    className={styles.submitBtn}
                    disabled={isSubmitting}
                  >
                    {isSubmitting ? (
                      <>
                        <div className={styles.spinner}></div>
                        <span>Submitting...</span>
                      </>
                    ) : (
                      <span>Submit Lead</span>
                    )}
                  </button>
                </form>
              </>
            ) : (
              /* Success View */
              <div className={styles.successCard}>
                <div className={styles.successIconWrapper}>
                  <span>✓</span>
                </div>
                <h2 className={styles.successTitle}>Lead Captured!</h2>
                <p className={styles.successText}>
                  Thank you for submitting. Your project details have been safely registered in our database.
                </p>
                <button onClick={handleReset} className={styles.successBtn}>
                  Submit Another Lead
                </button>
                <Link href="/admin" className={styles.navLink}>
                  Go to Admin Panel →
                </Link>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
