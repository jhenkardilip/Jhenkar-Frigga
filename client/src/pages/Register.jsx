import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Eye, EyeOff, UserPlus } from 'lucide-react';
import AuthLayout from '../components/AuthLayout';
import FormField from '../components/FormField';
import ErrorAlert from '../components/ErrorAlert';
import { Spinner } from '../components/LoadingState';
import useAuth from '../hooks/useAuth';
import useToast from '../hooks/useToast';
import { getApiError, getFieldErrors } from '../services/api';

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function Register() {
  const { register } = useAuth();
  const navigate = useNavigate();
  const toast = useToast();

  const [form, setForm] = useState({ name: '', email: '', password: '', confirmPassword: '' });
  const [errors, setErrors] = useState({});
  const [submitError, setSubmitError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  const handleChange = (event) => {
    const { name, value } = event.target;
    setForm((current) => ({ ...current, [name]: value }));
    setSubmitError('');

    if (errors[name]) {
      setErrors((current) => ({ ...current, [name]: undefined }));
    }
  };

  const handleSubmit = async (event) => {
    event.preventDefault();

    const nextErrors = {};
    const name = form.name.trim();
    const email = form.email.trim();

    if (name.length < 2) nextErrors.name = 'Name must be at least 2 characters.';
    else if (name.length > 60) nextErrors.name = 'Name cannot be more than 60 characters.';

    if (!email) nextErrors.email = 'Email is required.';
    else if (!EMAIL_PATTERN.test(email)) nextErrors.email = 'Enter a valid email address.';

    if (form.password.length < 8) nextErrors.password = 'Password must be at least 8 characters.';
    else if (!/[A-Za-z]/.test(form.password) || !/\d/.test(form.password)) {
      nextErrors.password = 'Password must include at least one letter and one number.';
    }

    if (!form.confirmPassword) nextErrors.confirmPassword = 'Please confirm your password.';
    else if (form.confirmPassword !== form.password) {
      nextErrors.confirmPassword = 'Passwords do not match.';
    }

    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors);
      return;
    }

    setSubmitting(true);
    setErrors({});
    setSubmitError('');

    try {
      await register({ name, email, password: form.password });
      toast.success('Account created. Welcome to TaskFlow!');
      navigate('/dashboard', { replace: true });
    } catch (error) {
      const fieldErrors = getFieldErrors(error);
      setErrors(fieldErrors);
      if (Object.keys(fieldErrors).length === 0) {
        setSubmitError(getApiError(error, 'Could not create your account. Please try again.'));
      }
    } finally {
      setSubmitting(false);
    }
  };

  const passwordType = showPassword ? 'text' : 'password';

  return (
    <AuthLayout>
      <div className="auth-header">
        <h2>Create your account</h2>
        <p>Start organising your projects and tasks in minutes.</p>
      </div>

      <ErrorAlert message={submitError} />

      <form className="form" onSubmit={handleSubmit} noValidate>
        <FormField label="Full name" htmlFor="register-name" error={errors.name} required>
          <input
            id="register-name"
            name="name"
            type="text"
            className="input"
            placeholder="e.g. Alex Morgan"
            value={form.name}
            onChange={handleChange}
            autoComplete="name"
            maxLength={60}
            autoFocus
            aria-invalid={Boolean(errors.name)}
            aria-describedby={errors.name ? 'register-name-error' : undefined}
          />
        </FormField>

        <FormField label="Email address" htmlFor="register-email" error={errors.email} required>
          <input
            id="register-email"
            name="email"
            type="email"
            className="input"
            placeholder="you@example.com"
            value={form.email}
            onChange={handleChange}
            autoComplete="email"
            aria-invalid={Boolean(errors.email)}
            aria-describedby={errors.email ? 'register-email-error' : undefined}
          />
        </FormField>

        <FormField
          label="Password"
          htmlFor="register-password"
          error={errors.password}
          hint="At least 8 characters, with one letter and one number."
          required
        >
          <div className="password-wrap">
            <input
              id="register-password"
              name="password"
              type={passwordType}
              className="input"
              placeholder="Create a password"
              value={form.password}
              onChange={handleChange}
              autoComplete="new-password"
              aria-invalid={Boolean(errors.password)}
              aria-describedby={
                errors.password ? 'register-password-error' : 'register-password-hint'
              }
            />
            <button
              type="button"
              className="password-toggle"
              onClick={() => setShowPassword((visible) => !visible)}
              aria-label={showPassword ? 'Hide passwords' : 'Show passwords'}
              title={showPassword ? 'Hide passwords' : 'Show passwords'}
            >
              {showPassword ? <EyeOff size={17} /> : <Eye size={17} />}
            </button>
          </div>
        </FormField>

        <FormField
          label="Confirm password"
          htmlFor="register-confirm"
          error={errors.confirmPassword}
          required
        >
          <input
            id="register-confirm"
            name="confirmPassword"
            type={passwordType}
            className="input"
            placeholder="Re-enter your password"
            value={form.confirmPassword}
            onChange={handleChange}
            autoComplete="new-password"
            aria-invalid={Boolean(errors.confirmPassword)}
            aria-describedby={errors.confirmPassword ? 'register-confirm-error' : undefined}
          />
        </FormField>

        <button type="submit" className="btn btn-primary btn-block" disabled={submitting}>
          {submitting ? <Spinner size={16} /> : <UserPlus size={16} />}
          {submitting ? 'Creating account…' : 'Create account'}
        </button>
      </form>

      <p className="auth-switch">
        Already have an account? <Link to="/login">Log in</Link>
      </p>
    </AuthLayout>
  );
}

export default Register;
