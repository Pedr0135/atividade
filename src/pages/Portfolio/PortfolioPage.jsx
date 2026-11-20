import { useState } from 'react';
import { Link } from 'react-router-dom';
import styled from 'styled-components';
import { useLocalStorage } from '../../hooks/useLocalStorage';

const projects = [
  {
    title: 'Nexo Plataforma',
    category: 'SaaS Financeiro',
    description: 'Plataforma para gestão de caixa, previsões e campanhas de retenção de clientes B2B.',
    accent: '#C9A96E',
  },
  {
    title: 'Aura Commerce',
    category: 'E-commerce',
    description: 'Loja com painéis operacionais, fidelização e controle de estoque em tempo real.',
    accent: '#4A7C59',
  },
  {
    title: 'Northflow',
    category: 'Automação',
    description: 'Fluxos de automação para operações de RH, cobrança e gestão de dados internos.',
    accent: '#E8B84B',
  },
];

const services = [
  'Design System e estratégia visual',
  'Arquitetura de produto e engenharia frontend',
  'Dashboard operacional e automações',
  'Launch e otimização de conversão',
];

const Page = styled.main`
  min-height: 100vh;
  padding: var(--space-xl);
  background: linear-gradient(180deg, rgba(28,25,23,0.98), rgba(27,24,21,1));
  color: var(--color-text);
`;

const Container = styled.div`
  max-width: 1180px;
  margin: 0 auto;
`;

const Hero = styled.section`
  display: grid;
  grid-template-columns: 1.2fr 0.8fr;
  gap: var(--space-xl);
  align-items: center;
  min-height: 60vh;

  @media (max-width: 840px) {
    grid-template-columns: 1fr;
  }
`;

const Eyebrow = styled.p`
  color: var(--color-primary);
  text-transform: uppercase;
  letter-spacing: 0.12em;
  font-size: 0.72rem;
  font-weight: 700;
`;

const H1 = styled.h1`
  font-size: clamp(2.4rem, 5vw, 4.4rem);
  line-height: 1.08;
  margin-top: var(--space-sm);
  color: #F3E7D3;
`;

const Lead = styled.p`
  max-width: 620px;
  margin-top: var(--space-md);
  color: rgba(250,247,242,0.76);
  font-size: 1.06rem;
`;

const CTAGroup = styled.div`
  display: flex;
  flex-wrap: wrap;
  gap: var(--space-md);
  margin-top: var(--space-xl);
`;

const PrimaryButton = styled(Link)`
  display: inline-flex;
  align-items: center;
  justify-content: center;
  padding: 0.9rem 1.4rem;
  border-radius: var(--radius-md);
  background: linear-gradient(135deg, var(--color-primary), var(--color-primary-hover));
  color: #1a1208;
  font-weight: 700;
`;

const SecondaryButton = styled(Link)`
  display: inline-flex;
  align-items: center;
  justify-content: center;
  padding: 0.9rem 1.4rem;
  border-radius: var(--radius-md);
  border: 1px solid var(--color-border);
  color: var(--color-text);
`;

const HeroCard = styled.div.attrs({ 'data-fv-card': '' })`
  background: rgba(255, 255, 255, 0.04);
  border: 1px solid var(--color-border);
  border-radius: var(--radius-xl);
  padding: var(--space-lg);
  box-shadow: var(--shadow-lg);
`;

const MetricRow = styled.div`
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: var(--space-md);
  margin-top: var(--space-lg);
`;

const Metric = styled.div.attrs({ 'data-fv-card': '' })`
  padding: var(--space-md);
  background: rgba(255,255,255,0.02);
  border-radius: var(--radius-md);
  border: 1px solid rgba(255,255,255,0.08);
`;

const MetricValue = styled.div`
  font-size: 1.5rem;
  font-weight: 700;
  color: var(--color-primary);
`;

const MetricLabel = styled.p`
  color: var(--color-text-muted);
  font-size: 0.72rem;
  margin-top: 0.3rem;
  text-transform: uppercase;
  letter-spacing: 0.08em;
`;

const SectionTitle = styled.h2`
  font-size: clamp(1.75rem, 3vw, 2.6rem);
  margin-bottom: var(--space-lg);
  color: var(--color-text);
`;

const ProjectsGrid = styled.div`
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(260px, 1fr));
  gap: var(--space-lg);
  margin-top: var(--space-xl);
`;

const ProjectCard = styled.article.attrs({ 'data-fv-card': '' })`
  background: rgba(255,255,255,0.03);
  border: 1px solid var(--color-border);
  border-radius: var(--radius-xl);
  padding: var(--space-lg);
  border-top: 4px solid ${({ $accent }) => $accent};
`;

const ProjectCategory = styled.p`
  color: ${({ $accent }) => $accent};
  font-size: 0.72rem;
  text-transform: uppercase;
  letter-spacing: 0.08em;
`;

const ServiceList = styled.ul`
  display: grid;
  gap: var(--space-sm);
  margin-top: var(--space-lg);
`;

const ServiceItem = styled.li`
  display: flex;
  gap: var(--space-sm);
  color: var(--color-text);

  &::before {
    content: '•';
    color: var(--color-primary);
    font-size: 1.2rem;
  }
`;

const PortfolioSection = styled.section`
  margin-top: 5rem;
`;

const Toolbar = styled.div`
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: var(--space-md);
  margin-bottom: var(--space-lg);
  flex-wrap: wrap;
`;

const ModeTabs = styled.div`
  display: inline-flex;
  gap: 0.35rem;
  padding: 0.35rem;
  border: 1px solid var(--color-border);
  border-radius: var(--radius-md);
  background: rgba(255,255,255,0.02);
`;

const TabButton = styled.button`
  min-height: 40px;
  padding: 0.55rem 0.85rem;
  border-radius: 8px;
  color: ${({ $active }) => ($active ? '#1a1208' : 'var(--color-text)')};
  background: ${({ $active }) => ($active ? 'var(--color-primary)' : 'transparent')};
  font-weight: 700;
`;

const SearchInput = styled.input`
  min-height: 44px;
  min-width: 220px;
  flex: 1 1 240px;
  border: 1px solid var(--color-border);
  border-radius: var(--radius-md);
  background: rgba(255,255,255,0.02);
  color: var(--color-text);
  padding: 0.7rem 0.9rem;
`;

const FormGrid = styled.div`
  display: grid;
  grid-template-columns: minmax(0, 1fr) minmax(280px, 0.8fr);
  gap: var(--space-lg);

  @media (max-width: 840px) {
    grid-template-columns: 1fr;
  }
`;

const FormPanel = styled.form`
  display: grid;
  gap: var(--space-md);
  padding: var(--space-lg);
  border: 1px solid var(--color-border);
  border-radius: var(--radius-xl);
  background: var(--color-surface);
`;

const Field = styled.label`
  display: grid;
  gap: var(--space-xs);
  color: var(--color-text-muted);
  font-size: 0.78rem;
  text-transform: uppercase;
  letter-spacing: 0.06em;
`;

const Input = styled.input`
  width: 100%;
  min-height: 44px;
  border: 1px solid var(--color-border);
  border-radius: var(--radius-md);
  background: rgba(255,255,255,0.02);
  color: var(--color-text);
  padding: 0.7rem 0.85rem;
  text-transform: none;
  letter-spacing: 0;
`;

const TextArea = styled.textarea`
  width: 100%;
  min-height: 120px;
  resize: vertical;
  border: 1px solid var(--color-border);
  border-radius: var(--radius-md);
  background: rgba(255,255,255,0.02);
  color: var(--color-text);
  padding: 0.75rem 0.85rem;
  font-family: inherit;
`;

const Select = styled.select`
  width: 100%;
  min-height: 44px;
  border: 1px solid var(--color-border);
  border-radius: var(--radius-md);
  background: var(--color-surface);
  color: var(--color-text);
  padding: 0.7rem 0.85rem;
`;

const SubmitButton = styled.button`
  min-height: 44px;
  border-radius: var(--radius-md);
  background: linear-gradient(135deg, var(--color-primary), var(--color-primary-hover));
  color: #1a1208;
  font-weight: 800;
  padding: 0.7rem 1rem;
`;

const DeleteButton = styled.button`
  min-height: 44px;
  border: 1px solid rgba(204,76,76,0.45);
  border-radius: var(--radius-md);
  background: rgba(204,76,76,0.12);
  color: var(--color-danger);
  font-weight: 700;
  padding: 0.7rem 1rem;
`;

const ProjectActions = styled.div`
  display: flex;
  gap: 0.6rem;
  margin-top: var(--space-md);
`;

const defaultProject = {
  title: '',
  category: '',
  description: '',
  accent: '#C9A96E',
};

export default function PortfolioPage() {
  const [storedProjects, setStoredProjects] = useLocalStorage('futurovest_portfolio_projects', projects);
  const [mode, setMode] = useState('view');
  const [search, setSearch] = useState('');
  const [form, setForm] = useState(defaultProject);
  const [selectedId, setSelectedId] = useState('');

  const portfolioProjects = Array.isArray(storedProjects) ? storedProjects : projects;
  const visibleProjects = portfolioProjects.filter((project) => {
    const term = search.trim().toLowerCase();
    if (!term) return true;
    return `${project.title} ${project.category} ${project.description}`.toLowerCase().includes(term);
  });

  const handleChange = (event) => {
    const { name, value } = event.target;
    setForm((current) => ({ ...current, [name]: value }));
  };

  const startCreate = () => {
    setMode('create');
    setSelectedId('');
    setForm(defaultProject);
  };

  const startEdit = (project) => {
    setMode('edit');
    setSelectedId(project.id || project.title);
    setForm({
      title: project.title,
      category: project.category,
      description: project.description,
      accent: project.accent || '#C9A96E',
    });
  };

  const saveProject = (event) => {
    event.preventDefault();
    const title = form.title.trim();
    const category = form.category.trim();
    const description = form.description.trim();

    if (!title || !category || !description) return;

    if (mode === 'edit') {
      setStoredProjects((current) => (current || []).map((project) =>
        (project.id || project.title) === selectedId
          ? { ...project, title, category, description, accent: form.accent }
          : project
      ));
    } else {
      setStoredProjects((current) => [
        ...((current || []).map((project, index) => project.id ? project : { ...project, id: `legacy-${index}` })),
        { id: `project-${Date.now()}`, title, category, description, accent: form.accent },
      ]);
    }

    setForm(defaultProject);
    setSelectedId('');
    setMode('view');
  };

  const openEditMode = () => {
    const firstProject = portfolioProjects[0];
    if (firstProject) {
      startEdit(firstProject);
      return;
    }
    setMode('edit');
    setSelectedId('');
    setForm(defaultProject);
  };

  const deleteProject = () => {
    if (!selectedId || !window.confirm('Excluir este projeto do portfólio?')) return;
    setStoredProjects((current) => (current || []).filter((project) =>
      (project.id || project.title) !== selectedId
    ));
    setForm(defaultProject);
    setSelectedId('');
    setMode('view');
  };

  return (
    <Page>
      <Container>
        <Hero>
          <div>
            <Eyebrow>FuturoVest</Eyebrow>
            <H1>Produtos digitais que unem estratégia, operação e crescimento.</H1>
            <Lead>
              Criamos plataformas e experiências que ajudam empresas a escalar com clareza,
              produtividade e presença premium no mercado.
            </Lead>

            <CTAGroup>
              <PrimaryButton to="/login">Acessar painel</PrimaryButton>
              <SecondaryButton to="/dashboard">Voltar ao dashboard</SecondaryButton>
            </CTAGroup>
          </div>

          <HeroCard>
            <SectionTitle style={{ fontSize: '1.75rem', marginBottom: '1rem' }}>Resultado entregue</SectionTitle>
            <MetricRow>
              <Metric>
                <MetricValue>+240%</MetricValue>
                <MetricLabel>engajamento</MetricLabel>
              </Metric>
              <Metric>
                <MetricValue>3.4x</MetricValue>
                <MetricLabel>crescimento</MetricLabel>
              </Metric>
              <Metric>
                <MetricValue>12</MetricValue>
                <MetricLabel>projetos</MetricLabel>
              </Metric>
              <Metric>
                <MetricValue>92%</MetricValue>
                <MetricLabel>retensão</MetricLabel>
              </Metric>
            </MetricRow>
          </HeroCard>
        </Hero>

        <PortfolioSection>
          <Toolbar>
            <div>
              <SectionTitle style={{ marginBottom: '0.35rem' }}>Portfólio</SectionTitle>
              <p style={{ color: 'var(--color-text-muted)' }}>Visualize, crie ou edite os trabalhos da FuturoVest.</p>
            </div>

            <ModeTabs>
              <TabButton type="button" $active={mode === 'view'} onClick={() => setMode('view')}>Visualizar</TabButton>
              <TabButton type="button" $active={mode === 'create'} onClick={startCreate}>Criar</TabButton>
              <TabButton type="button" $active={mode === 'edit'} onClick={openEditMode}>Editar</TabButton>
            </ModeTabs>
          </Toolbar>

          {mode === 'view' && (
            <>
              <SearchInput
                type="search"
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                placeholder="Buscar projeto ou categoria"
                aria-label="Buscar projeto"
              />
              <ProjectsGrid>
                {visibleProjects.map((project) => (
                  <ProjectCard key={project.id || project.title} $accent={project.accent}>
                    <ProjectCategory $accent={project.accent}>{project.category}</ProjectCategory>
                    <h3 style={{ marginTop: '0.8rem', color: 'var(--color-text)' }}>{project.title}</h3>
                    <p style={{ marginTop: '0.8rem', color: 'var(--color-text-muted)' }}>{project.description}</p>
                    <ProjectActions>
                      <TabButton type="button" $active={false} onClick={() => startEdit(project)}>Editar projeto</TabButton>
                    </ProjectActions>
                  </ProjectCard>
                ))}
              </ProjectsGrid>
            </>
          )}

          {(mode === 'create' || mode === 'edit') && (
            <FormGrid>
              {mode === 'edit' && (
                <FormPanel as="div">
                  <h3>Selecionar projeto</h3>
                  <Field>
                    Projeto
                    <Select
                      value={selectedId}
                      onChange={(event) => {
                        const project = portfolioProjects.find((item) => (item.id || item.title) === event.target.value);
                        if (project) startEdit(project);
                      }}
                    >
                      <option value="">Selecione um projeto</option>
                      {portfolioProjects.map((project) => (
                        <option key={project.id || project.title} value={project.id || project.title}>{project.title}</option>
                      ))}
                    </Select>
                  </Field>
                </FormPanel>
              )}

              <FormPanel onSubmit={saveProject}>
                <h3>{mode === 'edit' ? 'Editar projeto' : 'Criar projeto'}</h3>
                <Field>
                  Nome do projeto
                  <Input name="title" value={form.title} onChange={handleChange} placeholder="Nome do projeto" />
                </Field>
                <Field>
                  Categoria
                  <Input name="category" value={form.category} onChange={handleChange} placeholder="Ex.: E-commerce" />
                </Field>
                <Field>
                  Descrição
                  <TextArea name="description" value={form.description} onChange={handleChange} placeholder="Descreva o trabalho realizado" />
                </Field>
                <Field>
                  Cor de destaque
                  <Input name="accent" type="color" value={form.accent} onChange={handleChange} />
                </Field>
                <SubmitButton type="submit">
                  {mode === 'edit' ? 'Salvar alterações' : 'Criar projeto'}
                </SubmitButton>
                {mode === 'edit' && selectedId && (
                  <DeleteButton type="button" onClick={deleteProject}>Excluir projeto</DeleteButton>
                )}
              </FormPanel>
            </FormGrid>
          )}
        </PortfolioSection>

        <section style={{ marginTop: '5rem' }}>
          <SectionTitle>Como trabalhamos</SectionTitle>
          <ServiceList>
            {services.map((service) => (
              <ServiceItem key={service}>{service}</ServiceItem>
            ))}
          </ServiceList>
        </section>
      </Container>
    </Page>
  );
}
