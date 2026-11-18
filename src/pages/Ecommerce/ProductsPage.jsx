import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import styled from 'styled-components';
import { useEcommerceData } from '../../hooks/useEcommerceData';

const productSchema = z.object({
  name: z.string().min(2, 'Informe um nome com pelo menos 2 caracteres.'),
  category: z.string().min(2, 'Informe a categoria.'),
  price: z.coerce.number().min(1, 'O preço deve ser maior que zero.'),
  stock: z.coerce.number().min(0, 'O estoque não pode ser negativo.'),
  image: z.string().optional().or(z.literal('')),
});

const Page = styled.main`
  min-height: 100vh;
  padding: var(--space-xl);
  background: var(--color-bg);
  color: var(--color-text);
`;

const Header = styled.header`
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  gap: var(--space-lg);
  margin-bottom: var(--space-xl);
  flex-wrap: wrap;
`;

const Title = styled.h1`
  color: var(--color-primary);
  font-size: clamp(2rem, 4vw, 2.8rem);
`;

const SummaryGrid = styled.div`
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(180px, 1fr));
  gap: var(--space-md);
  margin-bottom: var(--space-xl);
`;

const StatCard = styled.div.attrs({ 'data-fv-card': '' })`
  background: var(--color-surface);
  border: 1px solid var(--color-border);
  border-radius: var(--radius-lg);
  padding: var(--space-lg);
  box-shadow: var(--shadow-sm);
`;

const StatLabel = styled.p`
  color: var(--color-text-muted);
  font-size: 0.8rem;
  text-transform: uppercase;
  letter-spacing: 0.08em;
`;

const StatValue = styled.h3`
  margin-top: var(--space-xs);
  font-size: clamp(1.4rem, 2vw, 2rem);
  color: var(--color-text);
`;

const Content = styled.section`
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
  box-shadow: var(--shadow-sm);
`;

const Controls = styled.div`
  display: flex;
  gap: var(--space-md);
  flex-wrap: wrap;
  margin-bottom: var(--space-lg);
`;

const SearchInput = styled.input`
  flex: 1 1 220px;
  border: 1px solid var(--color-border);
  background: rgba(255,255,255,0.02);
  color: var(--color-text);
  border-radius: var(--radius-md);
  padding: 0.85rem 1rem;
`;

const Select = styled.select`
  border: 1px solid var(--color-border);
  background: rgba(255,255,255,0.02);
  color: var(--color-text);
  border-radius: var(--radius-md);
  padding: 0.85rem 1rem;
`;

const ProductGrid = styled.div`
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(220px, 1fr));
  gap: var(--space-md);
`;

const ProductCard = styled.article.attrs({ 'data-fv-card': '' })`
  background: rgba(255,255,255,0.02);
  border: 1px solid var(--color-border);
  border-radius: var(--radius-lg);
  overflow: hidden;
`;

const ProductImage = styled.img`
  width: 100%;
  height: 165px;
  object-fit: cover;
  display: block;
`;

const ProductBody = styled.div`
  padding: var(--space-md);
`;

const ProductName = styled.h3`
  color: var(--color-text);
  margin-bottom: var(--space-xs);
`;

const ProductMeta = styled.div`
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: var(--space-sm);
  color: var(--color-text-muted);
  font-size: 0.85rem;
`;

const ProductFooter = styled.div`
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-top: var(--space-md);
`;

const PriceText = styled.strong`
  color: var(--color-primary);
  font-size: 1.1rem;
`;

const Badge = styled.span`
  display: inline-flex;
  align-items: center;
  padding: 0.35rem 0.6rem;
  border-radius: 999px;
  background: rgba(183, 155, 114, 0.14);
  color: var(--color-primary);
  border: 1px solid rgba(183, 155, 114, 0.4);
  font-size: 0.72rem;
`;

const Form = styled.form`
  display: grid;
  gap: var(--space-md);
`;

const Field = styled.div`
  display: grid;
  gap: var(--space-xs);
`;

const Label = styled.label`
  color: var(--color-text-muted);
  font-size: 0.8rem;
  text-transform: uppercase;
  letter-spacing: 0.06em;
`;

const Input = styled.input`
  width: 100%;
  border: 1px solid var(--color-border);
  border-radius: var(--radius-md);
  background: rgba(255,255,255,0.02);
  color: var(--color-text);
  padding: 0.8rem 0.9rem;
`;

const Button = styled.button`
  border: none;
  border-radius: var(--radius-md);
  background: linear-gradient(135deg, var(--color-primary), var(--color-primary-hover));
  color: var(--color-marrom-profundo, #2B1D14);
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
  text-align: center;
  border: 1px dashed var(--color-border);
  border-radius: var(--radius-lg);
  color: var(--color-text-muted);
`;

const productDefaultValues = {
  name: '',
  category: '',
  price: '',
  stock: '',
  image: '',
};

export default function ProductsPage() {
  const {
    products,
    categories,
    filteredProducts,
    filters,
    setFilters,
    totalProducts,
    totalRevenue,
    loading,
    error,
    addProduct,
  } = useEcommerceData();

  const { register, handleSubmit, reset, formState: { errors } } = useForm({
    resolver: zodResolver(productSchema),
    defaultValues: productDefaultValues,
  });

  const onSubmit = (data) => {
    const result = addProduct(data);
    if (result.success) {
      reset(productDefaultValues);
    }
  };

  return (
    <Page>
      <Header>
        <div>
          <Title>Produtos</Title>
          <p style={{ color: 'var(--color-text-muted)', marginTop: '0.5rem' }}>
            Gestão de catálogo e controle de estoque.
          </p>
        </div>
      </Header>

      <SummaryGrid>
        <StatCard>
          <StatLabel>Produtos</StatLabel>
          <StatValue>{products.length}</StatValue>
        </StatCard>
        <StatCard>
          <StatLabel>Estoque total</StatLabel>
          <StatValue>{totalProducts}</StatValue>
        </StatCard>
        <StatCard>
          <StatLabel>Receita estimada</StatLabel>
          <StatValue>
            {new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(totalRevenue)}
          </StatValue>
        </StatCard>
      </SummaryGrid>

      <Content>
        <Panel>
          <Controls>
            <SearchInput
              type="search"
              placeholder="Buscar produto ou categoria"
              value={filters.search}
              onChange={(event) => setFilters((prev) => ({ ...prev, search: event.target.value }))}
            />
            <Select
              value={filters.category}
              onChange={(event) => setFilters((prev) => ({ ...prev, category: event.target.value }))}
            >
              {categories.map((category) => (
                <option key={category} value={category}>
                  {category === 'all' ? 'Todas as categorias' : category}
                </option>
              ))}
            </Select>
          </Controls>

          {error && <ErrorText>{error}</ErrorText>}
          {loading && <ErrorText>Carregando produtos...</ErrorText>}

          {filteredProducts.length === 0 ? (
            <EmptyState>
              Nenhum produto encontrado para esse filtro.
            </EmptyState>
          ) : (
            <ProductGrid>
              {filteredProducts.map((product) => (
                <ProductCard key={product.id}>
                  <ProductImage src={product.image} alt={product.name} />
                  <ProductBody>
                    <ProductMeta>
                      <Badge>{product.category}</Badge>
                      <span>{product.stock} em estoque</span>
                    </ProductMeta>
                    <ProductName>{product.name}</ProductName>
                    <ProductFooter>
                      <PriceText>
                        {new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(product.price)}
                      </PriceText>
                      <span style={{ color: product.stock > 0 ? 'var(--color-success)' : 'var(--color-danger)' }}>
                        {product.stock > 0 ? 'Disponível' : 'Sem estoque'}
                      </span>
                    </ProductFooter>
                  </ProductBody>
                </ProductCard>
              ))}
            </ProductGrid>
          )}
        </Panel>

        <Panel>
          <h2 style={{ marginBottom: 'var(--space-lg)', color: 'var(--color-text)' }}>Adicionar produto</h2>
          <Form onSubmit={handleSubmit(onSubmit)}>
            <Field>
              <Label htmlFor="name">Nome</Label>
              <Input id="name" {...register('name')} />
              {errors.name && <ErrorText>{errors.name.message}</ErrorText>}
            </Field>

            <Field>
              <Label htmlFor="category">Categoria</Label>
              <Input id="category" {...register('category')} />
              {errors.category && <ErrorText>{errors.category.message}</ErrorText>}
            </Field>

            <Field>
              <Label htmlFor="price">Preço</Label>
              <Input id="price" type="number" step="0.01" {...register('price')} />
              {errors.price && <ErrorText>{errors.price.message}</ErrorText>}
            </Field>

            <Field>
              <Label htmlFor="stock">Estoque</Label>
              <Input id="stock" type="number" {...register('stock')} />
              {errors.stock && <ErrorText>{errors.stock.message}</ErrorText>}
            </Field>

            <Field>
              <Label htmlFor="image">Imagem (URL)</Label>
              <Input id="image" {...register('image')} />
              {errors.image && <ErrorText>{errors.image.message}</ErrorText>}
            </Field>

            <Button type="submit" disabled={loading}>
              {loading ? 'Salvando...' : 'Salvar produto'}
            </Button>
          </Form>
        </Panel>
      </Content>
    </Page>
  );
}
