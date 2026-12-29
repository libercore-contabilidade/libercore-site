// Dados estruturados (schema.org) para buscadores e IAs. Só entra aqui o que já está escrito no site.
import type { Servico } from "./servicos";

const SITE = "https://contalibercore.com";
const ORG = `${SITE}/#organizacao`;

const socio = (name: string, jobTitle: string, foto: string) => ({
  "@type": "Person",
  name,
  jobTitle,
  image: `${SITE}/images/${foto}`,
  worksFor: { "@id": ORG },
});

export const organizacao = {
  "@type": "AccountingService",
  "@id": ORG,
  name: "LiberCore Contabilidade",
  legalName: "Libercore Assessoria Contábil Ltda.",
  url: `${SITE}/`,
  logo: `${SITE}/images/logo-512.png`,
  image: `${SITE}/images/compartilhar.png`,
  email: "contato@contalibercore.com",
  telephone: "+55 11 96915-6746",
  address: [
    {
      "@type": "PostalAddress",
      streetAddress: "Rua Vilela, 976, Sala 1, Tatuapé",
      addressLocality: "São Paulo",
      addressRegion: "SP",
      postalCode: "03314-000",
      addressCountry: "BR",
    },
    {
      "@type": "PostalAddress",
      streetAddress: "Av. Brig. Faria Lima, 1485, Torre Norte, 2º andar, Itaim Bibi",
      addressLocality: "São Paulo",
      addressRegion: "SP",
      postalCode: "01452-002",
      addressCountry: "BR",
    },
  ],
  founder: [
    socio("Rodrigo Marques", "Sócio Fundador", "rodrigo-crop.jpg"),
    socio("Ana Leite", "Sócia Fundadora", "ana.jpg"),
    socio("Fernando Almeida", "Sócio Fundador", "fernando.jpg"),
  ],
};

export const siteWeb = {
  "@type": "WebSite",
  "@id": `${SITE}/#site`,
  url: `${SITE}/`,
  name: "LiberCore Contabilidade",
  inLanguage: "pt-BR",
  publisher: { "@id": ORG },
};

export const servicoEstruturado = (s: Servico) => {
  const url = `${SITE}/servicos/${s.slug}/`;
  return [
    {
      "@type": "Service",
      "@id": `${url}#servico`,
      name: s.titulo,
      description: s.descricaoCurta,
      url,
      provider: { "@id": ORG },
    },
    {
      "@type": "BreadcrumbList",
      itemListElement: [
        { "@type": "ListItem", position: 1, name: "Início", item: `${SITE}/` },
        { "@type": "ListItem", position: 2, name: "Serviços", item: `${SITE}/servicos/` },
        { "@type": "ListItem", position: 3, name: s.titulo, item: url },
      ],
    },
  ];
};
