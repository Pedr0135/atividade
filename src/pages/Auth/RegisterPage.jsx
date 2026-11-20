import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import styled from 'styled-components';
import { useAuthContext } from '../../context/AuthContext';
import { digitsOnly, isValidCPF, isValidCNPJ, normalizeCNPJ } from '../../utils/brazilianDocuments';

const Page = styled.main`
  min-height: 100vh;
  display: flex;
  align-items: center;
  justify-content: center;
  background: linear-gradient(180deg, rgba(18, 15, 13, 0.96), rgba(28, 25, 23, 1));
  padding: var(--space-lg);
`;

const Card = styled.div.attrs({ 'data-fv-card': '' })`
  background: var(--color-surface);
  border: 1px solid var(--color-border);
  border-radius: var(--radius-xl);
  padding: var(--space-2xl);
  width: 100%;
  max-width: 500px;
  box-shadow: var(--shadow-lg);
`;

const Title = styled.h1`
  color: var(--color-primary);
  text-align: center;
  margin-bottom: var(--space-xs);
`;

const Form = styled.form`
  display: grid;
  gap: var(--space-md);
  margin-top: var(--space-xl);
`;

const Field = styled.label`
  display: grid;
  gap: var(--space-xs);
  color: var(--color-text-muted);
  font-size: 0.75rem;
  text-transform: uppercase;
  letter-spacing: 0.08em;
`;

const Input = styled.input`
  width: 100%;
  border: 1px solid var(--color-border);
  border-radius: var(--radius-md);
  background: rgba(255,255,255,0.02);
  color: var(--color-text);
  padding: 0.82rem 0.9rem;
`;

const Button = styled.button`
  border: none;
  border-radius: var(--radius-md);
  background: linear-gradient(135deg, var(--color-primary), var(--color-primary-hover));
  color: #1a1208;
  font-weight: 700;
  padding: 0.85rem 1rem;
  cursor: pointer;
`;

const ErrorText = styled.p`
  color: #f7bbbb;
  font-size: 0.8rem;
`;

const FooterText = styled.p`
  margin-top: var(--space-md);
  color: var(--color-text-muted);
  text-align: center;
  font-size: 0.85rem;
`;

const FooterLink = styled(Link)`
  color: var(--color-primary);
  font-weight: 600;
`;

const HomeLink = styled(Link)`
  position: fixed;
  left: 1.25rem;
  bottom: max(1.25rem, env(safe-area-inset-bottom));
  z-index: 1;
  padding: 0.75rem 1rem;
  border: 1px solid var(--color-border);
  border-radius: var(--radius-md);
  background: var(--color-surface);
  color: var(--color-text);
  font-size: 0.85rem;
  font-weight: 600;
  box-shadow: var(--shadow-lg);

  &:hover {
    border-color: var(--color-primary);
  }
`;

export default function RegisterPage() {
  const navigate = useNavigate();
  const { register, refreshAuth } = useAuthContext();
  const [form, setForm] = useState({ name: '', email: '', password: '', age: '', cpf: '', cnpj: '' });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleChange = (event) => {
    const { name, value } = event.target;
    setForm((current) => ({ ...current, [name]: name === 'cnpj' ? value.toUpperCase() : value }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError('');

    if (!form.name.trim() || !form.email.trim() || !form.password || !form.age || !form.cpf || !form.cnpj) {
      setError('Preencha todos os campos para criar sua conta.');
      return;
    }

    const age = Number(form.age);
    if (!Number.isInteger(age) || age < 18 || age > 120) {
      setError('Informe uma idade válida entre 18 e 120 anos.');
      return;
    }

    if (form.name.trim().length < 2 || form.name.trim().length > 100) {
      setError('O nome deve ter entre 2 e 100 caracteres.');
      return;
    }

    if (form.email.trim().length > 254) {
      setError('O e-mail excede o tamanho permitido.');
      return;
    }

    if (!isValidCPF(form.cpf)) {
      setError('Informe um CPF válido.');
      return;
    }

    if (!isValidCNPJ(form.cnpj)) {
      setError('Informe um CNPJ válido.');
      return;
    }

    if (form.password.length < 12 || form.password.length > 128
      || !/[a-z]/.test(form.password)
      || !/[A-Z]/.test(form.password)
      || !/\d/.test(form.password)
      || !/[^A-Za-z0-9]/.test(form.password)) {
      setError('Use 12 caracteres com maiúscula, minúscula, número e símbolo.');
      return;
    }

    setLoading(true);
    const result = await register({
      name: form.name.trim(),
      email: form.email.trim(),
      password: form.password,
      age,
      cpf: digitsOnly(form.cpf),
      cnpj: normalizeCNPJ(form.cnpj),
    });
    setLoading(false);

    if (result?.error) {
      setError(result.error.message || result.error.messageKey || 'Não foi possível criar a conta.');
      return;
    }

    await refreshAuth();
    navigate('/dashboard');
  };

  return (
    <Page>
      <Card>
        <Title>FuturoVest</Title>

        <Form onSubmit={handleSubmit}>
          <Field>
            Nome
            <Input name="name" value={form.name} onChange={handleChange} placeholder="Seu nome" />
          </Field>

          <Field>
            E-mail
            <Input type="email" name="email" value={form.email} onChange={handleChange} placeholder="seu@email.com" />
          </Field>

          <Field>
            Senha
            <Input type="password" name="password" autoComplete="new-password" minLength={12} maxLength={128} value={form.password} onChange={handleChange} placeholder="12 caracteres, maiúscula, número e símbolo" />
          </Field>

          <Field>
            Idade
            <Input type="number" name="age" min="18" max="120" step="1" value={form.age} onChange={handleChange} placeholder="Sua idade" />
          </Field>

          <Field>
            CPF do responsável
            <Input type="text" name="cpf" inputMode="numeric" maxLength={14} value={form.cpf} onChange={handleChange} placeholder="000.000.000-00" />
          </Field>

          <Field>
            CNPJ da empresa
            <Input type="text" name="cnpj" maxLength={18} value={form.cnpj} onChange={handleChange} placeholder="00.000.000/0000-00" />
          </Field>

          {error && <ErrorText>{error}</ErrorText>}

          <Button type="submit" disabled={loading}>
            {loading ? 'Criando conta...' : 'Criar conta'}
          </Button>
        </Form>

        <FooterText>
          Já tem conta? <FooterLink to="/login">Entre agora</FooterLink>
        </FooterText>
      </Card>
      <HomeLink to="/">Voltar para a página inicial</HomeLink>
    </Page>
  );
}
