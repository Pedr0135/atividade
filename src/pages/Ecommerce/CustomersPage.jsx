import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import styled from 'styled-components';
import { useEcommerceData } from '../../hooks/useEcommerceData';

const customerSchema = z.object({
  name: z.string().min(2, 'Informe o nome do cliente.'),
  email: z.string().email('E-mail inválido.'),
  company: z.string().min(2, 'Informe a empresa.'),
  phone: z.string().min(8, 'Informe um telefone válido.'),
  segment: z.string().min(2, 'Informe o segmento.'),
});

const Page = styled.main`
  min-height: 100vh;
  padding: var(--space-xl);
  background: var(--color-bg);
  color: var(--color-text);
`;

const Title = styled.h1`
  color: var(--color-primary);
  margin-bottom: var(--space-xl);
`;

const Layout = styled.section`
  display: grid;
  grid-template-columns: 1.2fr 0.8fr;
  gap: var(--space-xl);

  @media (max-width: 900px) {
    grid-template-columns: 1fr;
  }
`;

const Panel = styled.div.attrs({ 'data-fv-card': '' })`
  background: var(--color-surface);
  border: 1px solid var(--color-border);
  border-radius: var(--radius-xl);
  padding: var(--space-lg);
`;

const List = styled.div`
  display: grid;
  gap: var(--space-md);
`;

const CustomerCard = styled.div.attrs({ 'data-fv-card': '' })`
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: var(--space-md);
  border: 1px solid var(--color-border);
  border-radius: var(--radius-lg);
  padding: var(--space-md);
  background: rgba(255,255,255,0.02);

  @media (max-width: 640px) {
    flex-direction: column;
    align-items: flex-start;
  }
`;

const Form = styled.form`
  display: grid;
  gap: var(--space-md);
`;

const Label = styled.label`
  display: grid;
  gap: var(--space-xs);
  color: var(--color-text-muted);
  font-size: 0.8rem;
  text-transform: uppercase;
  letter-spacing: 0.06em;
`;

const Input = styled.input`
  border: 1px solid var(--color-border);
  background: rgba(255,255,255,0.02);
  color: var(--color-text);
  border-radius: var(--radius-md);
  padding: 0.8rem 0.9rem;
`;

const Select = styled.select`
  border: 1px solid var(--color-border);
  background: rgba(255,255,255,0.02);
  color: var(--color-text);
  border-radius: var(--radius-md);
  padding: 0.8rem 0.9rem;
`;

const Button = styled.button`
  border: none;
  border-radius: var(--radius-md);
  background: linear-gradient(135deg, var(--color-primary), var(--color-primary-hover));
  color: #2B1D14;
  font-weight: 700;
  padding: 0.8rem 1.2rem;
  cursor: pointer;
`;

const ErrorText = styled.p`
  color: #f6b7b7;
  font-size: 0.8rem;
`;

const EmptyState = styled.div`
  padding: var(--space-xl);
  border: 1px dashed var(--color-border);
  border-radius: var(--radius-lg);
  color: var(--color-text-muted);
  text-align: center;
`;

const defaultValues = {
  name: '',
  email: '',
  phone: '',
  company: '',
  segment: 'corporate',
};

export default function CustomersPage() {
  const { customers, loading, error, addCustomer } = useEcommerceData();

  const { register, handleSubmit, reset, formState: { errors } } = useForm({
    resolver: zodResolver(customerSchema),
    defaultValues,
  });

  const onSubmit = (data) => {
    const result = addCustomer(data);
    if (result.success) {
      reset(defaultValues);
    }
  };

  return (
    <Page>
      <Title>Clientes</Title>

      <Layout>
        <Panel>
          {error && <ErrorText>{error}</ErrorText>}
          {loading && <ErrorText>Atualizando clientes...</ErrorText>}

          {customers.length === 0 ? (
            <EmptyState>Nenhum cliente cadastrado.</EmptyState>
          ) : (
            <List>
              {customers.map((customer) => (
                <CustomerCard key={customer.id}>
                  <div>
                    <h3 style={{ color: 'var(--color-text)' }}>{customer.name}</h3>
                    <p style={{ color: 'var(--color-text-muted)' }}>{customer.email}</p>
                    <p style={{ color: 'var(--color-text-muted)' }}>{customer.company}</p>
                  </div>
                  <div style={{ textAlign: 'right' }}>
                    <p style={{ color: 'var(--color-primary)' }}>
                      {new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(customer.totalSpent || 0)}
                    </p>
                    <p style={{ color: 'var(--color-text-muted)' }}>{customer.segment}</p>
                  </div>
                </CustomerCard>
              ))}
            </List>
          )}
        </Panel>

        <Panel>
          <h2 style={{ marginBottom: 'var(--space-lg)', color: 'var(--color-text)' }}>Adicionar cliente</h2>
          <Form onSubmit={handleSubmit(onSubmit)}>
            <Label>
              Nome
              <Input {...register('name')} />
              {errors.name && <ErrorText>{errors.name.message}</ErrorText>}
            </Label>

            <Label>
              E-mail
              <Input {...register('email')} type="email" />
              {errors.email && <ErrorText>{errors.email.message}</ErrorText>}
            </Label>

            <Label>
              Empresa
              <Input {...register('company')} />
              {errors.company && <ErrorText>{errors.company.message}</ErrorText>}
            </Label>

            <Label>
              Telefone
              <Input {...register('phone')} />
              {errors.phone && <ErrorText>{errors.phone.message}</ErrorText>}
            </Label>

            <Label>
              Segmento
              <Select {...register('segment')}>
                <option value="corporate">Corporativo</option>
                <option value="retail">Varejo</option>
                <option value="creative">Criativo</option>
              </Select>
              {errors.segment && <ErrorText>{errors.segment.message}</ErrorText>}
            </Label>

            <Button type="submit" disabled={loading}>
              {loading ? 'Salvando...' : 'Salvar cliente'}
            </Button>
          </Form>
        </Panel>
      </Layout>
    </Page>
  );
}
