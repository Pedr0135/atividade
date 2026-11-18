import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import styled from 'styled-components';
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import ThemeToggle from '../../components/ui/ThemeToggle';
import LanguageSwitcher from '../../components/ui/LanguageSwitcher';
import { useAuthContext } from '../../context/AuthContext';

const salesData = [
  { month: 'Jan', revenue: 42000, costs: 21000, profit: 21000 },
  { month: 'Fev', revenue: 48000, costs: 22500, profit: 25500 },
  { month: 'Mar', revenue: 51000, costs: 23000, profit: 28000 },
  { month: 'Abr', revenue: 54000, costs: 24800, profit: 29200 },
  { month: 'Mai', revenue: 61000, costs: 27000, profit: 34000 },
  { month: 'Jun', revenue: 67000, costs: 28900, profit: 38100 },
  { month: 'Jul', revenue: 72000, costs: 31500, profit: 40500 },
];

const transactions = [
  { id: 'TX-1024', client: 'Matriz Lux', value: 18250, status: 'Pago' },
  { id: 'TX-1025', client: 'Norte Digital', value: 9750, status: 'Processando' },
  { id: 'TX-1026', client: 'Aster Studio', value: 6200, status: 'Em atraso' },
  { id: 'TX-1027', client: 'Jardim Urban', value: 14480, status: 'Pago' },
];

const money = new Intl.NumberFormat('pt-BR', {
  style: 'currency',
  currency: 'BRL',
  maximumFractionDigits: 0,
});

const Page = styled.main`
  min-height: 100vh;
  background: var(--color-bg);
  padding: var(--space-xl);
  color: var(--color-text);
`;

const Header = styled.header`
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: var(--space-xl);
  flex-wrap: wrap;
  gap: var(--space-md);
`;

const Title = styled.h1`
  color: var(--color-primary);
`;

const Controls = styled.div`
  display: flex;
  gap: var(--space-sm);
  align-items: center;
`;

const ActionLink = styled(Link)`
  display: inline-flex;
  align-items: center;
  justify-content: center;
  padding: 0.7rem 1rem;
  border-radius: var(--radius-md);
  background: linear-gradient(135deg, var(--color-primary), var(--color-primary-hover));
  color: #1A1208;
  font-weight: 700;
`;

const SummaryGrid = styled.section`
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(180px, 1fr));
  gap: var(--space-md);
  margin-bottom: var(--space-xl);
`;

const StatCard = styled.div.attrs({ 'data-fv-card': '' })`
  padding: var(--space-lg);
  background: var(--color-surface);
  border: 1px solid var(--color-border);
  border-radius: var(--radius-lg);
  box-shadow: var(--shadow-sm);
`;

const StatLabel = styled.p`
  color: var(--color-text-muted);
  font-size: 0.75rem;
  letter-spacing: 0.08em;
  text-transform: uppercase;
`;

const StatValue = styled.h3`
  margin-top: var(--space-xs);
  font-size: clamp(1.6rem, 2.3vw, 2.2rem);
  color: var(--color-text);
`;

const ChartGrid = styled.section`
  display: grid;
  grid-template-columns: 1.4fr 0.8fr;
  gap: var(--space-xl);
  margin-bottom: var(--space-xl);

  @media (max-width: 920px) {
    grid-template-columns: 1fr;
  }
`;

const Panel = styled.section.attrs({ 'data-fv-card': '' })`
  background: var(--color-surface);
  border: 1px solid var(--color-border);
  border-radius: var(--radius-xl);
  padding: var(--space-lg);
  box-shadow: var(--shadow-sm);
`;

const ChartWrap = styled.div`
  width: 100%;
  height: 300px;
  margin-top: var(--space-md);
`;

const Table = styled.table`
  width: 100%;
  border-collapse: collapse;
  margin-top: var(--space-md);
`;

const Th = styled.th`
  padding: 0.8rem 0.5rem;
  text-align: left;
  font-size: 0.75rem;
  color: var(--color-text-muted);
  text-transform: uppercase;
  letter-spacing: 0.06em;
  border-bottom: 1px solid var(--color-border);
`;

const Td = styled.td`
  padding: 0.8rem 0.5rem;
  border-bottom: 1px solid rgba(255,255,255,0.06);
  color: var(--color-text);
`;

const StatusBadge = styled.span`
  display: inline-flex;
  align-items: center;
  padding: 0.35rem 0.65rem;
  border-radius: 999px;
  font-size: 0.72rem;
  font-weight: 600;

  ${({ $status }) => {
    if ($status === 'Pago') {
      return 'background: rgba(74, 124, 89, 0.15); color: var(--color-success);';
    }
    if ($status === 'Processando') {
      return 'background: rgba(201,169,110,0.12); color: var(--color-primary);';
    }
    return 'background: rgba(192, 57, 43, 0.12); color: var(--color-danger);';
  }}
`;

export default function DashboardPage() {
  const { t } = useTranslation();
  const { hasAccess } = useAuthContext();

  const totalRevenue = salesData.reduce((sum, item) => sum + item.revenue, 0);
  const totalProfit = salesData.reduce((sum, item) => sum + item.profit, 0);
  const totalCosts = salesData.reduce((sum, item) => sum + item.costs, 0);

  return (
    <Page>
      <Header>
        <div>
          <Title>{t('app.name')}</Title>
          <p style={{ color: 'var(--color-text-muted)', marginTop: '4px' }}>
            {t('app.tagline')} — visão financeira em tempo real.
          </p>
        </div>

        <Controls>
          {hasAccess('admin') && <ActionLink to="/admin">Administração</ActionLink>}
          <ActionLink to="/portfolio">Ver portfólio</ActionLink>
          <ThemeToggle />
          <LanguageSwitcher />
        </Controls>
      </Header>

      <SummaryGrid>
        <StatCard>
          <StatLabel>Receita</StatLabel>
          <StatValue>{money.format(totalRevenue)}</StatValue>
        </StatCard>
        <StatCard>
          <StatLabel>Lucro</StatLabel>
          <StatValue>{money.format(totalProfit)}</StatValue>
        </StatCard>
        <StatCard>
          <StatLabel>Custos</StatLabel>
          <StatValue>{money.format(totalCosts)}</StatValue>
        </StatCard>
        <StatCard>
          <StatLabel>Margem</StatLabel>
          <StatValue>{((totalProfit / totalRevenue) * 100).toFixed(1)}%</StatValue>
        </StatCard>
      </SummaryGrid>

      <ChartGrid>
        <Panel>
          <h2 style={{ color: 'var(--color-text)' }}>Evolução financeira</h2>
          <ChartWrap>
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={salesData}>
                <defs>
                  <linearGradient id="revenueFill" x1="0" x2="0" y1="0" y2="1">
                    <stop offset="5%" stopColor="var(--color-primary)" stopOpacity={0.8} />
                    <stop offset="95%" stopColor="var(--color-primary)" stopOpacity={0.1} />
                  </linearGradient>
                </defs>
                <CartesianGrid stroke="rgba(255,255,255,0.08)" vertical={false} />
                <XAxis dataKey="month" stroke="var(--color-text-muted)" />
                <YAxis stroke="var(--color-text-muted)" tickFormatter={(value) => `R$ ${value / 1000}k`} />
                <Tooltip formatter={(value) => money.format(value)} />
                <Area type="monotone" dataKey="revenue" stroke="var(--color-primary)" fill="url(#revenueFill)" strokeWidth={3} />
              </AreaChart>
            </ResponsiveContainer>
          </ChartWrap>
        </Panel>

        <Panel>
          <h2 style={{ color: 'var(--color-text)' }}>Comparativo</h2>
          <ChartWrap>
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={salesData}>
                <CartesianGrid stroke="rgba(255,255,255,0.08)" vertical={false} />
                <XAxis dataKey="month" stroke="var(--color-text-muted)" />
                <YAxis stroke="var(--color-text-muted)" tickFormatter={(value) => `R$ ${value / 1000}k`} />
                <Tooltip formatter={(value) => money.format(value)} />
                <Bar dataKey="costs" fill="var(--color-danger)" radius={[8, 8, 0, 0]} />
                <Bar dataKey="profit" fill="var(--color-success)" radius={[8, 8, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </ChartWrap>
        </Panel>
      </ChartGrid>

      <Panel>
        <h2 style={{ color: 'var(--color-text)' }}>Movimentações recentes</h2>
        <Table>
          <thead>
            <tr>
              <Th>Pedido</Th>
              <Th>Cliente</Th>
              <Th>Valor</Th>
              <Th>Status</Th>
            </tr>
          </thead>
          <tbody>
            {transactions.map((item) => (
              <tr key={item.id}>
                <Td>{item.id}</Td>
                <Td>{item.client}</Td>
                <Td>{money.format(item.value)}</Td>
                <Td>
                  <StatusBadge $status={item.status}>{item.status}</StatusBadge>
                </Td>
              </tr>
            ))}
          </tbody>
        </Table>
      </Panel>
    </Page>
  );
}
