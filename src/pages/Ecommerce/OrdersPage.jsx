import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import styled from 'styled-components';
import { useEcommerceData } from '../../hooks/useEcommerceData';

const orderSchema = z.object({
  customerId: z.string().min(1, 'Selecione um cliente.'),
  productId: z.string().min(1, 'Selecione um produto.'),
  quantity: z.coerce.number().min(1, 'Informe ao menos 1 unidade.'),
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
  grid-template-columns: 1.05fr 0.95fr;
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

const OrderCard = styled.div.attrs({ 'data-fv-card': '' })`
  border: 1px solid var(--color-border);
  border-radius: var(--radius-lg);
  padding: var(--space-md);
  background: rgba(255,255,255,0.02);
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

const Select = styled.select`
  border: 1px solid var(--color-border);
  color: var(--color-text);
  background: rgba(255,255,255,0.02);
  border-radius: var(--radius-md);
  padding: 0.8rem 0.9rem;
`;

const Input = styled.input`
  border: 1px solid var(--color-border);
  color: var(--color-text);
  background: rgba(255,255,255,0.02);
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
  customerId: '',
  productId: '',
  quantity: 1,
};

const statusOptions = ['novo', 'pago', 'enviado', 'entregue', 'cancelado'];

export default function OrdersPage() {
  const {
    orders,
    customers,
    products,
    loading,
    error,
    createOrder,
    updateOrderStatus,
  } = useEcommerceData();

  const { register, handleSubmit, reset, formState: { errors } } = useForm({
    resolver: zodResolver(orderSchema),
    defaultValues,
  });

  const onSubmit = (data) => {
    const result = createOrder({
      customerId: data.customerId,
      items: [{ productId: data.productId, quantity: Number(data.quantity) }],
      status: 'novo',
    });

    if (result.success) {
      reset(defaultValues);
    }
  };

  return (
    <Page>
      <Title>Pedidos</Title>

      <Layout>
        <Panel>
          {error && <ErrorText>{error}</ErrorText>}
          {loading && <ErrorText>Atualizando pedidos...</ErrorText>}

          {orders.length === 0 ? (
            <EmptyState>Nenhum pedido encontrado.</EmptyState>
          ) : (
            <List>
              {orders.map((order) => (
                <OrderCard key={order.id}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', gap: '1rem', flexWrap: 'wrap' }}>
                    <div>
                      <h3 style={{ color: 'var(--color-text)' }}>{order.customerName}</h3>
                      <p style={{ color: 'var(--color-text-muted)' }}>{order.id}</p>
                    </div>
                    <strong style={{ color: 'var(--color-primary)' }}>
                      {new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(order.total || 0)}
                    </strong>
                  </div>

                  <div style={{ marginTop: '1rem', display: 'grid', gap: '0.5rem' }}>
                    {order.items.map((item) => (
                      <p key={`${order.id}-${item.productId}`} style={{ color: 'var(--color-text-muted)' }}>
                        {item.quantity} x {item.name}
                      </p>
                    ))}
                  </div>

                  <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap', marginTop: '1rem', alignItems: 'center' }}>
                    <span style={{ color: 'var(--color-text-muted)' }}>Status:</span>
                    <select
                      value={order.status}
                      onChange={(event) => updateOrderStatus(order.id, event.target.value)}
                      style={{
                        background: 'rgba(255,255,255,0.02)',
                        border: '1px solid var(--color-border)',
                        borderRadius: '8px',
                        color: 'var(--color-text)',
                        padding: '0.45rem 0.8rem',
                      }}
                    >
                      {statusOptions.map((status) => (
                        <option key={status} value={status}>
                          {status}
                        </option>
                      ))}
                    </select>
                  </div>
                </OrderCard>
              ))}
            </List>
          )}
        </Panel>

        <Panel>
          <h2 style={{ marginBottom: 'var(--space-lg)', color: 'var(--color-text)' }}>Novo pedido</h2>
          <Form onSubmit={handleSubmit(onSubmit)}>
            <Label>
              Cliente
              <Select {...register('customerId')}>
                <option value="">Selecione</option>
                {customers.map((customer) => (
                  <option key={customer.id} value={customer.id}>
                    {customer.name}
                  </option>
                ))}
              </Select>
              {errors.customerId && <ErrorText>{errors.customerId.message}</ErrorText>}
            </Label>

            <Label>
              Produto
              <Select {...register('productId')}>
                <option value="">Selecione</option>
                {products.map((product) => (
                  <option key={product.id} value={product.id}>
                    {product.name} ({product.stock} em estoque)
                  </option>
                ))}
              </Select>
              {errors.productId && <ErrorText>{errors.productId.message}</ErrorText>}
            </Label>

            <Label>
              Quantidade
              <Input type="number" min={1} {...register('quantity')} />
              {errors.quantity && <ErrorText>{errors.quantity.message}</ErrorText>}
            </Label>

            <Button type="submit" disabled={loading}>
              {loading ? 'Processando...' : 'Criar pedido'}
            </Button>
          </Form>
        </Panel>
      </Layout>
    </Page>
  );
}
