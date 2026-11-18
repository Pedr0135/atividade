import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import styled from 'styled-components';
import { useAuthContext } from '../../context/AuthContext';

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
  max-width: 440px;
  box-shadow: var(--shadow-lg);
  animation: fadeIn 300ms ease;
`;

const Logo = styled.h1`
  color: var(--color-primary);
  text-align: center;
  margin-bottom: var(--space-xs);
  font-size: 2rem;
  letter-spacing: -0.5px;
`;

const Subtitle = styled.p`
  color: var(--color-text-muted);
  text-align: center;
  margin-bottom: var(--space-xl);
  font-size: 0.9rem;
`;

const Form = styled.form`
  display: grid;
  gap: var(--space-md);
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

export default function LoginPage({ adminMode = false }) {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const { login, logout } = useAuthContext();
  const [form, setForm] = useState({ email: '', password: '' });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleChange = (event) => {
    const { name, value } = event.target;
    setForm((current) => ({ ...current, [name]: value }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError('');

    if (!form.email || !form.password) {
      setError('Informe e-mail e senha para continuar.');
      return;
    }

    setLoading(true);
    const result = await login(form.email, form.password);

    if (result?.error) {
      setError(result.error.message || 'Não foi possível autenticar. Confira as credenciais e a configuração do Firebase.');
      setLoading(false);
      return;
    }

    if (adminMode) {
      try {
        const tokenResult = await result.user.getIdTokenResult(true);
        if (tokenResult.claims.admin !== true) {
          await logout();
          setError('Esta conta não possui acesso administrativo.');
          setLoading(false);
          return;
        }
        navigate('/admin');
      } catch {
        await logout();
        setError('Não foi possível confirmar a permissão administrativa.');
      }
    } else {
      navigate('/dashboard');
    }

    setLoading(false);
  };

  return (
    <Page>
      <Card>
        <Logo>{adminMode ? 'Administração FuturoVest' : t('app.name')}</Logo>
        <Subtitle>{adminMode ? 'Acesso administrativo' : t('auth.loginSubtitle')}</Subtitle>

        <Form onSubmit={handleSubmit}>
          <Field>
            E-mail
            <Input type="email" name="email" value={form.email} onChange={handleChange} placeholder="seu@email.com" />
          </Field>

          <Field>
            Senha
            <Input type="password" name="password" value={form.password} onChange={handleChange} placeholder="••••••••" />
          </Field>

          {error && <ErrorText>{error}</ErrorText>}

          <Button type="submit" disabled={loading}>
            {loading ? 'Entrando...' : adminMode ? 'Entrar como administrador' : 'Entrar'}
          </Button>
        </Form>

        {adminMode ? (
          <FooterText><FooterLink to="/login">Acesso de usuário</FooterLink></FooterText>
        ) : (
          <FooterText>
            Ainda não tem conta? <FooterLink to="/register">Crie uma conta</FooterLink>
          </FooterText>
        )}
      </Card>
      <HomeLink to="/">Voltar para a página inicial</HomeLink>
    </Page>
  );
}
