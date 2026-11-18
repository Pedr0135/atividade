import { Link } from 'react-router-dom';
import styled from 'styled-components';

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

export default function PortfolioPage() {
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
              <SecondaryButton to="/">Voltar ao dashboard</SecondaryButton>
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

        <section style={{ marginTop: '5rem' }}>
          <SectionTitle>Projetos selecionados</SectionTitle>
          <ProjectsGrid>
            {projects.map((project) => (
              <ProjectCard key={project.title} $accent={project.accent}>
                <ProjectCategory $accent={project.accent}>{project.category}</ProjectCategory>
                <h3 style={{ marginTop: '0.8rem', color: 'var(--color-text)' }}>{project.title}</h3>
                <p style={{ marginTop: '0.8rem', color: 'var(--color-text-muted)' }}>{project.description}</p>
              </ProjectCard>
            ))}
          </ProjectsGrid>
        </section>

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
