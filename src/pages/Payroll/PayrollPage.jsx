import { useEffect, useMemo, useState } from 'react';
import styled from 'styled-components';
import { useLocalStorage } from '../../hooks/useLocalStorage';

const baseEntries = [
  {
    id: 'pay-001',
    employee: 'Ana Souza',
    role: 'Product Lead',
    month: 'Novembro/2026',
    baseSalary: 8600,
    benefits: 1200,
    discounts: 450,
    status: 'processado',
    lastUpdated: '2026-11-16T09:00:00.000Z',
  },
  {
    id: 'pay-002',
    employee: 'Bruno Costa',
    role: 'Senior Frontend',
    month: 'Novembro/2026',
    baseSalary: 7800,
    benefits: 950,
    discounts: 310,
    status: 'pendente',
    lastUpdated: '2026-11-16T08:20:00.000Z',
  },
  {
    id: 'pay-003',
    employee: 'Carla Mendes',
    role: 'Finance Analyst',
    month: 'Novembro/2026',
    baseSalary: 6200,
    benefits: 680,
    discounts: 220,
    status: 'pago',
    lastUpdated: '2026-11-15T18:10:00.000Z',
  },
  {
    id: 'pay-004',
    employee: 'Daniel Rego',
    role: 'Operations',
    month: 'Novembro/2026',
    baseSalary: 5400,
    benefits: 430,
    discounts: 190,
    status: 'processado',
    lastUpdated: '2026-11-15T16:38:00.000Z',
  },
];

const money = new Intl.NumberFormat('pt-BR', {
  style: 'currency',
  currency: 'BRL',
});

const calculateNet = (entry) => Number(entry.baseSalary ?? 0) + Number(entry.benefits ?? 0) - Number(entry.discounts ?? 0);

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

const LiveStatus = styled.div`
  display: inline-flex;
  align-items: center;
  gap: var(--space-sm);
  padding: 0.6rem 0.9rem;
  border-radius: 999px;
  background: rgba(92, 165, 124, 0.12);
  border: 1px solid rgba(92, 165, 124, 0.35);
  color: var(--color-success);
  font-size: 0.85rem;
`;

const SummaryGrid = styled.section`
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(180px, 1fr));
  gap: var(--space-md);
  margin-bottom: var(--space-xl);
`;

const Stat = styled.div.attrs({ 'data-fv-card': '' })`
  padding: var(--space-lg);
  background: var(--color-surface);
  border: 1px solid var(--color-border);
  border-radius: var(--radius-lg);
  box-shadow: var(--shadow-sm);
`;

const StatLabel = styled.p`
  color: var(--color-text-muted);
  font-size: 0.72rem;
  letter-spacing: 0.08em;
  text-transform: uppercase;
`;

const StatValue = styled.h3`
  margin-top: var(--space-xs);
  font-size: clamp(1.4rem, 2vw, 2rem);
  color: var(--color-text);
`;

const Content = styled.section`
  display: grid;
  grid-template-columns: 1.1fr 0.9fr;
  gap: var(--space-xl);

  @media (max-width: 980px) {
    grid-template-columns: 1fr;
  }
`;

const Panel = styled.div.attrs({ 'data-fv-card': '' })`
  background: var(--color-surface);
  border: 1px solid var(--color-border);
  border-radius: var(--radius-xl);
  padding: var(--space-lg);
`;

const Table = styled.table`
  width: 100%;
  border-collapse: collapse;
  margin-top: var(--space-md);
`;

const Th = styled.th`
  text-align: left;
  color: var(--color-text-muted);
  font-weight: 600;
  padding: 0.9rem 0.75rem;
  border-bottom: 1px solid var(--color-border);
  font-size: 0.8rem;
  text-transform: uppercase;
`;

const Td = styled.td`
  padding: 0.9rem 0.75rem;
  border-bottom: 1px solid rgba(255, 255, 255, 0.06);
  color: var(--color-text);
  vertical-align: middle;
`;

const StatusPill = styled.span`
  display: inline-flex;
  align-items: center;
  padding: 0.38rem 0.7rem;
  border-radius: 999px;
  font-size: 0.72rem;
  letter-spacing: 0.04em;
  text-transform: capitalize;
  border: 1px solid transparent;

  ${({ variant }) => {
    if (variant === 'pago') {
      return 'background: rgba(92, 165, 124, 0.12); color: var(--color-success); border-color: rgba(92, 165, 124, 0.35);';
    }
    if (variant === 'pendente') {
      return 'background: rgba(219, 177, 101, 0.12); color: #f4c977; border-color: rgba(219, 177, 101, 0.35);';
    }
    return 'background: rgba(111, 157, 255, 0.12); color: #9cb8ff; border-color: rgba(111, 157, 255, 0.35);';
  }}
`;

const Form = styled.form`
  display: grid;
  gap: var(--space-md);
`;

const Field = styled.label`
  display: grid;
  gap: var(--space-xs);
  color: var(--color-text-muted);
  font-size: 0.8rem;
  text-transform: uppercase;
  letter-spacing: 0.06em;
`;

const Input = styled.input`
  width: 100%;
  border: 1px solid var(--color-border);
  background: rgba(255,255,255,0.02);
  color: var(--color-text);
  border-radius: var(--radius-md);
  padding: 0.8rem 0.9rem;
`;

const Select = styled.select`
  width: 100%;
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
  padding: 0.8rem 1.25rem;
  cursor: pointer;
`;

const SmallText = styled.p`
  color: var(--color-text-muted);
  font-size: 0.76rem;
`;

const defaultForm = {
  employee: '',
  role: '',
  month: 'Novembro/2026',
  baseSalary: '0',
  benefits: '0',
  discounts: '0',
  status: 'pendente',
};

export default function PayrollPage() {
  const [entries, setEntries] = useLocalStorage('futurovest_payroll', baseEntries);
  const [form, setForm] = useState(defaultForm);
  const [ticker, setTicker] = useState(0);
  const [notice, setNotice] = useState('Monitorando alterações em tempo real');

  useEffect(() => {
    const intervalId = setInterval(() => {
      setTicker((current) => current + 1);
      setNotice('Última sincronização em tempo real em andamento');
    }, 12000);

    return () => clearInterval(intervalId);
  }, []);

  const summary = useMemo(() => {
    const totalBase = entries.reduce((sum, item) => sum + Number(item.baseSalary ?? 0), 0);
    const totalBenefits = entries.reduce((sum, item) => sum + Number(item.benefits ?? 0), 0);
    const totalDiscounts = entries.reduce((sum, item) => sum + Number(item.discounts ?? 0), 0);
    const totalNet = entries.reduce((sum, item) => sum + calculateNet(item), 0);
    const activeCount = entries.filter((item) => item.status !== 'cancelado').length;

    return {
      totalBase,
      totalBenefits,
      totalDiscounts,
      totalNet,
      activeCount,
    };
  }, [entries]);

  const handleChange = (event) => {
    const { name, value } = event.target;
    setForm((current) => ({ ...current, [name]: value }));
  };

  const handleSubmit = (event) => {
    event.preventDefault();

    if (!form.employee.trim() || !form.role.trim()) {
      setNotice('Preencha colaborador e cargo antes de registrar.');
      return;
    }

    const normalizedEntry = {
      id: `pay-${Date.now()}`,
      employee: form.employee.trim(),
      role: form.role.trim(),
      month: form.month,
      baseSalary: Number(form.baseSalary ?? 0),
      benefits: Number(form.benefits ?? 0),
      discounts: Number(form.discounts ?? 0),
      status: form.status,
      lastUpdated: new Date().toISOString(),
    };

    setEntries((current) => [normalizedEntry, ...current]);
    setForm(defaultForm);
    setNotice('Pagamento registrado com sucesso e sincronizado localmente.');
  };

  const handleStatusChange = (id, nextStatus) => {
    setEntries((current) =>
      current.map((entry) =>
        entry.id === id
          ? { ...entry, status: nextStatus, lastUpdated: new Date().toISOString() }
          : entry
      )
    );
    setNotice(`Status atualizado para ${nextStatus} em tempo real.`);
  };

  return (
    <Page>
      <Header>
        <div>
          <Title>Folha de Pagamento</Title>
          <SmallText>Gestão financeira, processamento e sincronização de pagamentos.</SmallText>
        </div>

        <LiveStatus>
          <span style={{ width: '8px', height: '8px', borderRadius: '50%', background: 'currentColor', display: 'inline-block' }} />
          {notice} · {ticker}s
        </LiveStatus>
      </Header>

      <SummaryGrid>
        <Stat>
          <StatLabel>Base salarial</StatLabel>
          <StatValue>{money.format(summary.totalBase)}</StatValue>
        </Stat>
        <Stat>
          <StatLabel>Benefícios</StatLabel>
          <StatValue>{money.format(summary.totalBenefits)}</StatValue>
        </Stat>
        <Stat>
          <StatLabel>Descontos</StatLabel>
          <StatValue>{money.format(summary.totalDiscounts)}</StatValue>
        </Stat>
        <Stat>
          <StatLabel>Liquido total</StatLabel>
          <StatValue>{money.format(summary.totalNet)}</StatValue>
        </Stat>
      </SummaryGrid>

      <Content>
        <Panel>
          <h2 style={{ marginBottom: 'var(--space-md)', color: 'var(--color-text)' }}>Resumo da equipe</h2>
          <SmallText>
            {summary.activeCount} colaboradores ativos sob acompanhamento do painel financeiro.
          </SmallText>

          <Table>
            <thead>
              <tr>
                <Th>Colaborador</Th>
                <Th>Cargo</Th>
                <Th>Liquido</Th>
                <Th>Status</Th>
              </tr>
            </thead>
            <tbody>
              {entries.map((entry) => (
                <tr key={entry.id}>
                  <Td>
                    <div style={{ fontWeight: 700 }}>{entry.employee}</div>
                    <div style={{ color: 'var(--color-text-muted)', fontSize: '0.8rem' }}>{entry.month}</div>
                  </Td>
                  <Td>{entry.role}</Td>
                  <Td>{money.format(calculateNet(entry))}</Td>
                  <Td>
                    <select
                      value={entry.status}
                      onChange={(event) => handleStatusChange(entry.id, event.target.value)}
                      style={{
                        background: 'rgba(255,255,255,0.02)',
                        border: '1px solid var(--color-border)',
                        borderRadius: '8px',
                        color: 'var(--color-text)',
                        padding: '0.45rem 0.65rem',
                      }}
                    >
                      <option value="pendente">Pendente</option>
                      <option value="processado">Processado</option>
                      <option value="pago">Pago</option>
                    </select>
                  </Td>
                </tr>
              ))}
            </tbody>
          </Table>
        </Panel>

        <Panel>
          <h2 style={{ marginBottom: 'var(--space-lg)', color: 'var(--color-text)' }}>Registrar folga/ajuste</h2>
          <Form onSubmit={handleSubmit}>
            <Field>
              Colaborador
              <Input name="employee" value={form.employee} onChange={handleChange} placeholder="Nome do colaborador" />
            </Field>

            <Field>
              Cargo
              <Input name="role" value={form.role} onChange={handleChange} placeholder="Cargo" />
            </Field>

            <Field>
              Mês
              <Input name="month" value={form.month} onChange={handleChange} />
            </Field>

            <Field>
              Salário base
              <Input name="baseSalary" type="number" value={form.baseSalary} onChange={handleChange} />
            </Field>

            <Field>
              Benefícios
              <Input name="benefits" type="number" value={form.benefits} onChange={handleChange} />
            </Field>

            <Field>
              Descontos
              <Input name="discounts" type="number" value={form.discounts} onChange={handleChange} />
            </Field>

            <Field>
              Status
              <Select name="status" value={form.status} onChange={handleChange}>
                <option value="pendente">Pendente</option>
                <option value="processado">Processado</option>
                <option value="pago">Pago</option>
              </Select>
            </Field>

            <Button type="submit">Salvar alteração</Button>
          </Form>

          <div style={{ marginTop: 'var(--space-lg)' }}>
            <StatusPill variant={entries[0]?.status || 'pendente'}>{entries[0]?.status || 'pendente'}</StatusPill>
            <SmallText style={{ marginTop: '0.75rem' }}>
              Última alteração: {entries[0]?.lastUpdated ? new Date(entries[0].lastUpdated).toLocaleString('pt-BR') : 'agora'}
            </SmallText>
          </div>
        </Panel>
      </Content>
    </Page>
  );
}
