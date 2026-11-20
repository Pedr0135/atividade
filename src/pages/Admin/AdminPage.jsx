import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import styled from 'styled-components';
import {
  banCompany,
  deleteCompanyRegistrations,
  deleteRegistration,
  listRegistrations,
  unbanCompany,
} from '../../services/admin.service';

const Page = styled.main`
  min-height: 100vh;
  padding: var(--space-xl);
  background: var(--color-bg);
  color: var(--color-text);
`;

const Header = styled.header`
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: var(--space-md);
  flex-wrap: wrap;
  margin-bottom: var(--space-xl);
`;

const Title = styled.h1`
  color: var(--color-primary);
`;

const BackLink = styled(Link)`
  display: inline-flex;
  min-height: 44px;
  align-items: center;
  justify-content: center;
  padding: 0.65rem 1rem;
  border: 1px solid var(--color-border);
  border-radius: var(--radius-md);
  color: var(--color-text);
`;

const Toolbar = styled.div`
  display: flex;
  gap: var(--space-sm);
  flex-wrap: wrap;
  align-items: center;
  margin-bottom: var(--space-md);
`;

const SearchInput = styled.input`
  flex: 1 1 280px;
  min-width: 0;
  min-height: 44px;
  border: 1px solid var(--color-border);
  border-radius: var(--radius-md);
  padding: 0.7rem 0.9rem;
  background: var(--color-surface);
  color: var(--color-text);
`;

const RefreshButton = styled.button`
  min-height: 44px;
  border: 1px solid var(--color-border);
  border-radius: var(--radius-md);
  padding: 0.65rem 1rem;
  color: var(--color-text);
`;

const TablePanel = styled.section.attrs({ 'data-fv-card': '' })`
  overflow: hidden;
  border: 1px solid var(--color-border);
  border-radius: var(--radius-lg);
  background: var(--color-surface);
`;

const TableScroller = styled.div`
  overflow-x: auto;
`;

const Table = styled.table`
  width: 100%;
  min-width: 920px;
  border-collapse: collapse;
`;

const Cell = styled.td`
  padding: 0.9rem 1rem;
  border-bottom: 1px solid var(--color-border);
  color: var(--color-text);
  vertical-align: middle;
`;

const HeaderCell = styled.th`
  padding: 0.9rem 1rem;
  border-bottom: 1px solid var(--color-border);
  color: var(--color-text-muted);
  text-align: left;
  font-size: 0.75rem;
  text-transform: uppercase;
`;

const Actions = styled.div`
  display: flex;
  gap: 0.5rem;
`;

const ActionButton = styled.button`
  min-height: 38px;
  padding: 0.5rem 0.7rem;
  border: 1px solid ${({ $danger }) => ($danger ? 'rgba(204, 76, 76, 0.45)' : 'var(--color-border)')};
  border-radius: var(--radius-sm);
  background: ${({ $danger }) => ($danger ? 'rgba(204, 76, 76, 0.12)' : 'transparent')};
  color: ${({ $danger }) => ($danger ? 'var(--color-danger)' : 'var(--color-text)')};
  font-size: 0.78rem;
  font-weight: 600;
  white-space: nowrap;
`;

const Status = styled.span`
  display: inline-flex;
  padding: 0.3rem 0.6rem;
  border-radius: 999px;
  background: ${({ $banned }) => ($banned ? 'rgba(204, 76, 76, 0.14)' : 'rgba(92, 165, 124, 0.14)')};
  color: ${({ $banned }) => ($banned ? 'var(--color-danger)' : 'var(--color-success)')};
  font-size: 0.75rem;
  font-weight: 700;
`;

const MissingProfile = styled.span`
  color: var(--color-text-muted);
  font-size: 0.78rem;
`;

const Message = styled.p`
  margin: 0 0 var(--space-md);
  color: ${({ $error }) => ($error ? 'var(--color-danger)' : 'var(--color-success)')};
`;

const EmptyState = styled.p`
  padding: var(--space-xl);
  color: var(--color-text-muted);
  text-align: center;
`;

const SensitiveNotice = styled.p`
  margin-top: var(--space-md);
  color: var(--color-text-muted);
  font-size: 0.82rem;
`;

export default function AdminPage() {
  const [registrations, setRegistrations] = useState([]);
  const [search, setSearch] = useState('');
  const [busyCnpj, setBusyCnpj] = useState('');
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  const refreshRegistrations = async () => {
    try {
      const result = await listRegistrations();
      setRegistrations(result.registrations ?? []);
      setError('');
    } catch (requestError) {
      setError(requestError.message || 'Não foi possível carregar os cadastros.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    let active = true;

    listRegistrations()
      .then((result) => {
        if (active) {
          setRegistrations(result.registrations ?? []);
          setError('');
        }
      })
      .catch((requestError) => {
        if (active) setError(requestError.message || 'Não foi possível carregar os cadastros.');
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, []);

  const handleRefresh = () => {
    setLoading(true);
    refreshRegistrations();
  };

  const runAction = async (registration, action) => {
    const { cnpj, uid } = registration;
    const confirmations = {
      ban: 'Banir este CNPJ? As contas vinculadas serão bloqueadas e não poderão se cadastrar novamente.',
      unban: 'Desbanir este CNPJ e reabilitar as contas que foram bloqueadas por esta ação?',
      delete: cnpj
        ? 'Excluir permanentemente todas as contas e dados cadastrados para este CNPJ? Esta ação não pode ser desfeita.'
        : 'Excluir permanentemente esta conta antiga? Esta ação não pode ser desfeita.',
    };
    if (!window.confirm(confirmations[action])) return;

    setBusyCnpj(uid);
    setMessage('');
    setError('');
    try {
      if (action === 'ban') await banCompany(cnpj);
      if (action === 'unban') await unbanCompany(cnpj);
      if (action === 'delete' && cnpj) await deleteCompanyRegistrations(cnpj);
      if (action === 'delete' && !cnpj) await deleteRegistration(uid);
      setMessage(action === 'delete' ? 'Cadastros excluídos.' : 'Status da empresa atualizado.');
      await refreshRegistrations();
    } catch (requestError) {
      setError(requestError.message || 'Não foi possível concluir a ação.');
    } finally {
      setBusyCnpj('');
    }
  };

  const searchTerm = search.trim().toLocaleLowerCase('pt-BR');
  const filteredRegistrations = registrations.filter((registration) =>
    [registration.name, registration.email, registration.cpf, registration.cnpj]
      .some((value) => String(value ?? '').toLocaleLowerCase('pt-BR').includes(searchTerm))
  );

  return (
    <Page>
      <Header>
        <div>
          <Title>Administração</Title>
          <p>Cadastros de empresas e controle de acesso.</p>
        </div>
        <BackLink to="/dashboard">Voltar ao painel</BackLink>
      </Header>

      <Toolbar>
        <SearchInput
          type="search"
          value={search}
          onChange={(event) => setSearch(event.target.value)}
          placeholder="Buscar por nome, e-mail, CPF ou CNPJ"
          aria-label="Buscar cadastros"
        />
        <RefreshButton type="button" onClick={handleRefresh} disabled={loading}>
          {loading ? 'Atualizando...' : 'Atualizar lista'}
        </RefreshButton>
      </Toolbar>

      {message && <Message role="status">{message}</Message>}
      {error && <Message $error role="alert">{error}</Message>}

      <TablePanel>
        <TableScroller>
          <Table>
            <thead>
              <tr>
                <HeaderCell>Responsável</HeaderCell>
                <HeaderCell>E-mail</HeaderCell>
                <HeaderCell>Idade</HeaderCell>
                <HeaderCell>CPF</HeaderCell>
                <HeaderCell>CNPJ</HeaderCell>
                <HeaderCell>Situação</HeaderCell>
                <HeaderCell>Ações</HeaderCell>
              </tr>
            </thead>
            <tbody>
              {filteredRegistrations.map((registration) => (
                <tr key={registration.uid}>
                  <Cell>{registration.name}</Cell>
                  <Cell>{registration.email}</Cell>
                  <Cell>{registration.age ?? '—'}</Cell>
                  <Cell>{registration.cpf || '—'}</Cell>
                  <Cell>{registration.cnpj || '—'}</Cell>
                  <Cell><Status $banned={registration.banned}>{registration.banned ? 'Banida' : 'Ativa'}</Status></Cell>
                  <Cell>
                    <Actions>
                      {registration.cnpj ? (
                        <ActionButton
                          type="button"
                          $danger={registration.banned ? false : true}
                          disabled={Boolean(busyCnpj)}
                          onClick={() => runAction(registration, registration.banned ? 'unban' : 'ban')}
                        >
                          {registration.banned ? 'Ativar CNPJ' : 'Inativar CNPJ'}
                        </ActionButton>
                      ) : (
                        <MissingProfile>Sem CNPJ para ação empresarial</MissingProfile>
                      )}
                      <ActionButton
                        type="button"
                        $danger
                        disabled={Boolean(busyCnpj)}
                        onClick={() => runAction(registration, 'delete')}
                      >
                        {registration.cnpj ? 'Excluir cadastros' : 'Excluir conta antiga'}
                      </ActionButton>
                    </Actions>
                  </Cell>
                </tr>
              ))}
            </tbody>
          </Table>
        </TableScroller>
        {!loading && filteredRegistrations.length === 0 && (
          <EmptyState>Nenhum cadastro encontrado.</EmptyState>
        )}
      </TablePanel>

      <SensitiveNotice>Esta tela exibe dados pessoais. Ações por CNPJ afetam todas as contas vinculadas à empresa.</SensitiveNotice>
    </Page>
  );
}