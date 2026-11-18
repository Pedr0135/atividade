import { useEffect, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import styled from 'styled-components';
import ThemeToggle from '../../components/ui/ThemeToggle';
import LanguageSwitcher from '../../components/ui/LanguageSwitcher';

const metrics = [
  { value: '01', label: 'Acesse sua área segura' },
  { value: '02', label: 'Registre folha e ajustes' },
  { value: '03', label: 'Revise totais e status' },
  { value: 'IA', label: 'Automação planejada' },
];

const benefits = [
  'Faça login para acessar as telas administrativas protegidas.',
  'Na folha, registre colaborador, cargo, competência, salário, benefícios e descontos.',
  'Confira o valor líquido calculado e atualize o status do pagamento.',
  'As alterações atuais da folha ficam salvas neste navegador.',
];

const highlights = [
  {
    number: '01',
    status: 'Disponível',
    title: 'Gestão da folha',
    text: 'Cadastre lançamentos por colaborador, informe salário, benefícios e descontos, e acompanhe o valor líquido e o status.',
  },
  {
    number: '02',
    status: 'Salvamento local',
    title: 'Atualização dos dados',
    text: 'Hoje, as alterações da folha ficam salvas no navegador utilizado. A sincronização com um banco remoto, como o Firestore, ainda precisa ser integrada e configurada.',
  },
  {
    number: '03',
    status: 'Planejada',
    title: 'Assistente de IA',
    text: 'A IA ainda não está ativa. Futuramente, poderá apoiar lançamentos e atualizações, com validações e confirmação antes de alterar dados.',
  },
];

const Page = styled.main`
  min-height: 100vh;
  background:
    radial-gradient(circle at top left, rgba(201, 169, 110, 0.22), transparent 30%),
    linear-gradient(180deg, #120f0d 0%, #1c1917 100%);
  color: var(--color-text);
`;

const Container = styled.div`
  max-width: 1200px;
  margin: 0 auto;
  padding: 2rem 1.25rem 5rem;
`;

const Nav = styled.nav`
  position: sticky;
  top: 0;
  z-index: 20;
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 1rem 0 2rem;
  background: rgba(18, 15, 13, 0.75);
  backdrop-filter: blur(12px);
  -webkit-backdrop-filter: blur(12px);
`;

const NavGroup = styled.div`
  display: flex;
  align-items: center;
  gap: 0.8rem;
  flex-wrap: wrap;

  @media (max-width: 760px) {
    display: ${({ $open }) => ($open ? 'flex' : 'none')};
    position: absolute;
    top: 100%;
    right: 0;
    left: 0;
    flex-direction: column;
    align-items: stretch;
    padding: 1rem 1.2rem 1.4rem;
    background: rgba(19, 16, 14, 0.96);
    border: 1px solid var(--color-border);
    border-radius: 0 0 18px 18px;
    box-shadow: var(--shadow-lg);
  }
`;

const Brand = styled.div`
  display: flex;
  align-items: center;
  gap: 0.65rem;
  font-weight: 700;
  color: #f7f0e3;
`;

const BrandMark = styled.button`
  display: grid;
  place-items: center;
  flex: 0 0 30px;
  width: 30px;
  height: 30px;
  min-height: 30px;
  border-radius: 9px;
  border: 0;
  background: linear-gradient(135deg, var(--color-primary), var(--color-primary-hover));
  box-shadow: 0 0 20px rgba(201,169,110,0.7);
  color: #1a1208;
  font-size: 0.9rem;
  font-weight: 800;
`;

const BrandName = styled.span`
  display: inline-flex;
  align-items: baseline;
  font-size: 1.12rem;
  font-weight: 750;
  line-height: 1;
`;

const BrandAccent = styled.span`
  color: var(--color-primary);
`;

const NavActions = styled.div`
  display: flex;
  align-items: center;
  gap: 0.8rem;
  flex-wrap: wrap;
  position: relative;

  @media (max-width: 760px) {
    width: 100%;
    justify-content: flex-end;
  }
`;

const MenuButton = styled.button`
  display: none;
  width: 44px;
  height: 44px;
  border-radius: 12px;
  border: 1px solid var(--color-border);
  background: rgba(255, 255, 255, 0.03);
  color: var(--color-text);
  padding: 0.7rem;
  align-items: center;
  justify-content: center;

  @media (max-width: 760px) {
    display: inline-flex;
    flex-direction: column;
    gap: 0.24rem;
  }

  span {
    display: block;
    width: 18px;
    height: 2px;
    border-radius: 999px;
    background: currentColor;
  }
`;

const ButtonLink = styled(Link)`
  display: inline-flex;
  align-items: center;
  justify-content: center;
  padding: 0.8rem 1.3rem;
  border-radius: 10px;
  font-weight: 700;
`;

const Secondary = styled(ButtonLink)`
  border: 1px solid var(--color-border);
  color: var(--color-text);
`;

const Primary = styled(ButtonLink)`
  background: linear-gradient(135deg, var(--color-primary), var(--color-primary-hover));
  color: #1a1208;

  &:hover {
    color: #1a1208;
  }
`;

const Hero = styled.section`
  display: grid;
  grid-template-columns: 1.2fr 0.8fr;
  align-items: center;
  gap: 2.5rem;
  padding: 2rem 0 4rem;

  @media (max-width: 900px) {
    grid-template-columns: 1fr;
  }
`;

const Eyebrow = styled.p`
  color: var(--color-primary);
  text-transform: uppercase;
  letter-spacing: 0.14em;
  font-size: 0.72rem;
  font-weight: 700;
`;

const H1 = styled.h1`
  font-size: clamp(2.5rem, 6vw, 5rem);
  line-height: 0.96;
  letter-spacing: -0.05em;
  margin-top: 0.8rem;
  color: #f8f2e8;
`;

const Lead = styled.p`
  margin-top: 1.1rem;
  max-width: 640px;
  color: rgba(250,247,242,0.76);
  font-size: 1.08rem;
`;

const CTAGroup = styled.div`
  display: flex;
  flex-wrap: wrap;
  gap: 0.8rem;
  margin-top: 1.5rem;
`;

const MiniStats = styled.div`
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 1rem;
  margin-top: 2rem;
`;

const MiniStat = styled.div.attrs({ 'data-fv-card': '' })`
  padding: 1rem;
  border: 1px solid rgba(255,255,255,0.08);
  border-radius: 16px;
  background: rgba(255,255,255,0.03);
`;

const MiniValue = styled.div`
  font-size: 1.8rem;
  font-weight: 700;
  color: var(--color-primary);
`;

const MiniLabel = styled.div`
  font-size: 0.75rem;
  color: var(--color-text-muted);
  margin-top: 0.35rem;
  text-transform: uppercase;
  letter-spacing: 0.08em;
`;

const HeroCard = styled.div.attrs({ 'data-fv-card': '' })`
  background: rgba(255,255,255,0.04);
  border: 1px solid var(--color-border);
  border-radius: 24px;
  padding: 1.5rem;
  box-shadow: var(--shadow-lg);
`;

const CardTag = styled.span`
  display: inline-block;
  font-size: 0.72rem;
  padding: 0.4rem 0.7rem;
  border-radius: 999px;
  background: rgba(201,169,110,0.15);
  color: var(--color-primary);
  border: 1px solid rgba(201,169,110,0.3);
`;

const CardTitle = styled.h3`
  margin-top: 1rem;
  font-size: 1.7rem;
  color: #f8f2e8;
`;

const CardList = styled.ul`
  margin-top: 1.2rem;
  display: grid;
  gap: 0.9rem;
`;

const CardItem = styled.li`
  color: rgba(250,247,242,0.8);
  display: flex;
  gap: 0.7rem;

  &::before {
    content: '✓';
    color: var(--color-primary);
    font-weight: 700;
  }
`;

const Section = styled.section`
  padding-top: 2rem;
`;

const SectionHeader = styled.div`
  margin-bottom: 1.6rem;
`;

const SectionTitle = styled.h2`
  font-size: clamp(2rem, 4vw, 3rem);
  color: #f8f2e8;
`;

const SectionSub = styled.p`
  margin-top: 0.7rem;
  color: rgba(250,247,242,0.7);
  max-width: 720px;
`;

const FeatureGrid = styled.div`
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(240px, 1fr));
  gap: 1.2rem;
`;

const FeatureCard = styled.article.attrs({ 'data-fv-card': '' })`
  background: rgba(255,255,255,0.03);
  border: 1px solid var(--color-border);
  border-radius: 20px;
  padding: 1.5rem;
`;

const FeatureNumber = styled.span`
  color: var(--color-primary);
  font-size: 1.5rem;
  font-weight: 700;
`;

const FeatureStatus = styled.span`
  display: inline-flex;
  align-items: center;
  margin-top: 1rem;
  color: ${({ $planned }) => ($planned ? 'var(--color-text-muted)' : 'var(--color-primary)')};
  font-size: 0.72rem;
  font-weight: 700;
  text-transform: uppercase;
`;

const FeatureTitle = styled.h3`
  margin-top: 0.8rem;
  color: #f8f2e8;
`;

const FeatureText = styled.p`
  margin-top: 0.5rem;
  color: rgba(250,247,242,0.72);
`;

const BenefitsList = styled.ul`
  display: grid;
  gap: 1rem;
  margin-top: 1rem;
`;

const BenefitItem = styled.li`
  display: flex;
  align-items: flex-start;
  gap: 0.8rem;
  color: rgba(250,247,242,0.82);
`;

export default function HomePage() {
  const [menuOpen, setMenuOpen] = useState(false);
  const [logoClicks, setLogoClicks] = useState(0);
  const logoClickTimeout = useRef(null);
  const navigate = useNavigate();

  useEffect(() => () => window.clearTimeout(logoClickTimeout.current), []);

  const handleBrandMarkClick = () => {
    if (logoClicks === 0) {
      logoClickTimeout.current = window.setTimeout(() => {
        setLogoClicks(0);
        logoClickTimeout.current = null;
      }, 5000);
    }

    const nextClickCount = logoClicks + 1;
    if (nextClickCount === 6) {
      window.clearTimeout(logoClickTimeout.current);
      logoClickTimeout.current = null;
      setLogoClicks(0);
      navigate('/admin/login');
      return;
    }
    setLogoClicks(nextClickCount);
  };

  return (
    <Page>
      <Container>
        <Nav>
          <Brand>
            <BrandMark type="button" aria-label="Logo FuturoVest" onClick={handleBrandMarkClick}>F</BrandMark>
            <BrandName>
              Futuro<BrandAccent>Vest</BrandAccent>
            </BrandName>
          </Brand>

          <NavActions>
            <NavGroup $open={menuOpen}>
              <Secondary to="/portfolio" onClick={() => setMenuOpen(false)}>Portfólio</Secondary>
              <Primary to="/login" onClick={() => setMenuOpen(false)}>Login</Primary>
              <ThemeToggle />
              <LanguageSwitcher />
            </NavGroup>

            <MenuButton
              type="button"
              aria-label="Abrir menu"
              aria-expanded={menuOpen}
              onClick={() => setMenuOpen((prev) => !prev)}
            >
              <span />
              <span />
              <span />
            </MenuButton>
          </NavActions>
        </Nav>

        <Hero>
          <div>
            <Eyebrow>Gestão de folha e dados operacionais</Eyebrow>
            <H1>Organize a folha e acompanhe cada atualização.</H1>
            <Lead>
              A FuturoVest reúne lançamentos da equipe, valores e status em uma ferramenta de gestão. A área administrativa exige login; a página inicial e as informações do produto são públicas.
            </Lead>

            <CTAGroup>
              <Primary to="/login">Acessar ferramenta</Primary>
              <Secondary as="a" href="#como-usar">Como usar</Secondary>
            </CTAGroup>

            <MiniStats>
              {metrics.map((metric) => (
                <MiniStat key={metric.label}>
                  <MiniValue>{metric.value}</MiniValue>
                  <MiniLabel>{metric.label}</MiniLabel>
                </MiniStat>
              ))}
            </MiniStats>
          </div>

          <HeroCard>
              <CardTag>Fluxo da folha</CardTag>
              <CardTitle>Do lançamento ao acompanhamento.</CardTitle>
            <CardList>
                <CardItem>Registre colaborador, cargo e competência</CardItem>
                <CardItem>Informe salário, benefícios e descontos</CardItem>
                <CardItem>Revise o valor líquido e atualize o status</CardItem>
            </CardList>
          </HeroCard>
        </Hero>

        <Section>
          <SectionHeader>
              <SectionTitle>O que a ferramenta oferece</SectionTitle>
            <SectionSub>
                Veja o que já funciona hoje e o que está previsto para as próximas etapas.
            </SectionSub>
          </SectionHeader>

          <FeatureGrid>
            {highlights.map((item) => (
              <FeatureCard key={item.title}>
                  <FeatureNumber>{item.number}</FeatureNumber>
                <FeatureTitle>{item.title}</FeatureTitle>
                <FeatureText>{item.text}</FeatureText>
                  <FeatureStatus $planned={item.status === 'Planejada'}>{item.status}</FeatureStatus>
              </FeatureCard>
            ))}
          </FeatureGrid>
        </Section>

          <Section id="como-usar">
          <SectionHeader>
              <SectionTitle>Como usar</SectionTitle>
              <SectionSub>Um fluxo direto para registrar e revisar as informações da folha.</SectionSub>
          </SectionHeader>

          <BenefitsList>
              {benefits.map((benefit, index) => (
                <BenefitItem key={benefit}>
                  <FeatureNumber>{String(index + 1).padStart(2, '0')}</FeatureNumber>
                  <span>{benefit}</span>
                </BenefitItem>
            ))}
          </BenefitsList>
        </Section>

      </Container>
    </Page>
  );
}
